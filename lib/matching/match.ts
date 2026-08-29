/**
 * SkillScope — Market Match & Skill Gap Engine
 * =============================================================
 * A fully deterministic, documented scoring method. NO LLM, no
 * hidden weights. The score answers:
 *
 *   "Weighted by how often each skill is demanded for the target
 *    role, what share of that demand does the user already cover?"
 *
 * Methodology (see docs/scoring.md):
 *   1. Take the target role's postings (optionally within a city).
 *   2. Compute each skill's demand = share of those postings listing it.
 *   3. Consider skills with demand >= CONSIDER_FLOOR as the role's
 *      relevant skill set. Each skill's WEIGHT is its demand.
 *   4. Market Match = 100 * (sum of weights of skills the user has)
 *                          / (sum of weights of all considered skills).
 *   5. Missing skills become gaps, prioritized by demand and by how
 *      naturally they fit alongside the user's current skills
 *      (adjacency), producing an ordered learning path.
 */

import type { JobPosting } from "@/lib/data/types";
import type { SalaryPrediction } from "@/lib/ml/salary-model";
import type { AIReadiness } from "./ai-readiness";
import { getRoleBySlug } from "@/lib/skills/roles";
import { normalizeSkill } from "@/lib/skills/taxonomy";
import { skillDemand } from "@/lib/analysis/frequency";
import { pct, round } from "@/lib/utils/stats";
import { postingSalary } from "@/lib/analysis/salary";
import { median } from "@/lib/utils/stats";

/** Minimum demand (%) for a skill to be considered role-relevant. */
export const CONSIDER_FLOOR = 8;
/** Demand (%) at/above which a skill is "high demand". */
export const HIGH_DEMAND = 40;
/** Demand (%) at/above which a skill is "medium demand". */
export const MEDIUM_DEMAND = 20;
/** Weighting split between raw demand and adjacency in priority. */
const DEMAND_WEIGHT = 0.7;
const ADJACENCY_WEIGHT = 0.3;

export type MatchStatus = "strong" | "have" | "missing";
export type Priority = "high" | "medium" | "optional";

export interface SkillMatchRow {
  skill: string;
  demand: number;
  weight: number;
  status: MatchStatus;
}

export interface SkillGap {
  skill: string;
  demand: number;
  priority: Priority;
  /** Composite priority score used for ordering (higher = learn first). */
  priorityScore: number;
  /** Share (%) of role postings listing this gap that also list a
   *  skill the user already has — how well it fits their profile. */
  adjacency: number;
  reason: string;
}

export interface MatchInput {
  roleSlug: string;
  skills: string[]; // raw or canonical; will be normalized
  location?: string;
}

export interface MatchResult {
  roleSlug: string;
  roleName: string;
  location?: string;
  /** 0-100 market match. */
  score: number;
  sampleSize: number;
  /** True when a location filter was requested but had too little data. */
  locationFellBack: boolean;
  userSkills: string[];
  matched: SkillMatchRow[];
  /** User's skills that aren't role-relevant (transferable extras). */
  additionalSkills: string[];
  strong: string[];
  breakdown: SkillMatchRow[];
  gaps: SkillGap[];
  gapsByPriority: { high: SkillGap[]; medium: SkillGap[]; optional: SkillGap[] };
  /** Ordered learning path (highest priority first). */
  learningPath: SkillGap[];
  salaryContext: { median: number | null; sample: number };
  /**
   * Optional ML estimate of the monthly stipend for THIS profile,
   * attached by the API route. Associative, not a guarantee.
   */
  salaryEstimate?: SalaryPrediction;
  /** Optional AI-readiness breakdown, attached by the API route. */
  aiReadiness?: AIReadiness;
}

const MIN_ROLE_SAMPLE = 12;

/** Normalize and de-duplicate a user's raw skill input. */
export function normalizeUserSkills(raw: string[]): string[] {
  const out = new Set<string>();
  for (const token of raw) {
    const canonical = normalizeSkill(token);
    if (canonical) out.add(canonical);
  }
  return [...out];
}

export function computeMatch(
  allPostings: JobPosting[],
  input: MatchInput,
): MatchResult | null {
  const role = getRoleBySlug(input.roleSlug);
  if (!role) return null;

  const userSkills = normalizeUserSkills(input.skills);
  const userSet = new Set(userSkills);

  // Role postings, optionally scoped to a location (with fallback).
  let postings = allPostings.filter((p) => p.role_category === input.roleSlug);
  let locationFellBack = false;
  if (input.location) {
    const scoped = postings.filter((p) => p.location === input.location);
    if (scoped.length >= MIN_ROLE_SAMPLE) {
      postings = scoped;
    } else {
      locationFellBack = true;
    }
  }

  const demand = skillDemand(postings);
  const considered = demand.filter((d) => d.demand >= CONSIDER_FLOOR);

  // Weighted match score.
  const totalWeight = considered.reduce((s, d) => s + d.demand, 0);
  const coveredWeight = considered
    .filter((d) => userSet.has(d.skill))
    .reduce((s, d) => s + d.demand, 0);
  const score = totalWeight > 0 ? Math.round((coveredWeight / totalWeight) * 100) : 0;

  // Breakdown rows.
  const breakdown: SkillMatchRow[] = considered.map((d) => {
    const has = userSet.has(d.skill);
    const status: MatchStatus = has
      ? d.demand >= HIGH_DEMAND
        ? "strong"
        : "have"
      : "missing";
    return { skill: d.skill, demand: d.demand, weight: round(d.demand), status };
  });

  const matched = breakdown.filter((r) => r.status !== "missing");
  const strong = breakdown.filter((r) => r.status === "strong").map((r) => r.skill);

  // Gaps with priority + adjacency.
  const missing = considered.filter((d) => !userSet.has(d.skill));
  const gaps: SkillGap[] = missing.map((d) => {
    const withGap = postings.filter((p) => p.skills.includes(d.skill));
    const alsoUser = withGap.filter((p) => p.skills.some((s) => userSet.has(s))).length;
    const adjacency = pct(alsoUser, withGap.length);
    const priorityScore = round(DEMAND_WEIGHT * d.demand + ADJACENCY_WEIGHT * adjacency);
    const priority: Priority =
      d.demand >= HIGH_DEMAND ? "high" : d.demand >= MEDIUM_DEMAND ? "medium" : "optional";

    // Which of the user's skills this gap most often appears with.
    const partnerCounts = new Map<string, number>();
    for (const p of withGap) {
      for (const s of p.skills) if (userSet.has(s)) partnerCounts.set(s, (partnerCounts.get(s) ?? 0) + 1);
    }
    const partners = [...partnerCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([s]) => s);

    const reason = buildReason(role.name, d.skill, d.demand, partners);
    return { skill: d.skill, demand: d.demand, priority, priorityScore, adjacency, reason };
  });

  gaps.sort((a, b) => b.priorityScore - a.priorityScore || b.demand - a.demand);

  const gapsByPriority = {
    high: gaps.filter((g) => g.priority === "high"),
    medium: gaps.filter((g) => g.priority === "medium"),
    optional: gaps.filter((g) => g.priority === "optional"),
  };

  const consideredSet = new Set(considered.map((d) => d.skill));
  const additionalSkills = userSkills.filter((s) => !consideredSet.has(s));

  // Salary context for the (scoped) role.
  const salaryValues = postings.map(postingSalary).filter((v): v is number => v != null);

  return {
    roleSlug: input.roleSlug,
    roleName: role.name,
    location: input.location,
    score,
    sampleSize: postings.length,
    locationFellBack,
    userSkills,
    matched,
    additionalSkills,
    strong,
    breakdown,
    gaps,
    gapsByPriority,
    learningPath: gaps.slice(0, 6),
    salaryContext: {
      median: salaryValues.length >= 8 ? Math.round(median(salaryValues)) : null,
      sample: salaryValues.length,
    },
  };
}

function buildReason(
  roleName: string,
  skill: string,
  demand: number,
  partners: string[],
): string {
  const base = `${skill} appears in ${demand}% of analyzed ${roleName} postings`;
  if (partners.length > 0) {
    return `${base} and commonly appears alongside ${partners.join(" and ")}, which you already list — making it a natural next step.`;
  }
  return `${base}, so it is a common expectation for this role.`;
}
