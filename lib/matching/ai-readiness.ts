/**
 * SkillScope — AI Readiness score (explainable, deterministic).
 * -------------------------------------------------------------
 * NOT an AI-generated number. A documented weighted blend of four
 * components, each computed from the dataset + the user's skills:
 *
 *   Foundation (35%)   weighted coverage of the role's foundational
 *                      skills the user has.
 *   Engineering (25%)  coverage of the role's engineering-practice
 *                      skills (Git, Testing, APIs, System Design...).
 *   AI Skills (20%)    coverage of the AI skills relevant to the role
 *                      (measured demand + curated "learn now" set).
 *   Role Alignment (20%) the existing Market Match score.
 *
 * The message is chosen from the WEAKEST component, so a strong AI
 * score never hides a shaky foundation — the product's core thesis.
 */

import type { JobPosting } from "@/lib/data/types";
import { getRoleBySlug } from "@/lib/skills/roles";
import { skillDemand } from "@/lib/analysis/frequency";
import { FOUNDATION_MARKET_SKILLS } from "@/lib/skills/fundamentals";
import { AI_SKILL_NAMES, ENGINEERING_SKILLS, roleAIRelevance } from "@/lib/skills/ai-taxonomy";
import { computeMatch, normalizeUserSkills, CONSIDER_FLOOR, type MatchInput } from "./match";

export interface ReadinessComponent {
  label: string;
  score: number; // 0-100
  weight: number; // 0-1
  have: string[];
  missing: string[];
}

export interface AIReadiness {
  score: number; // 0-100
  components: ReadinessComponent[];
  /** Guidance derived from the weakest component. */
  message: string;
  headline: string;
}

const WEIGHTS = { foundation: 0.35, engineering: 0.25, ai: 0.2, role: 0.2 };

/** Weighted coverage of a demand-weighted skill set the user has. */
function weightedCoverage(
  entries: { skill: string; weight: number }[],
  userSet: Set<string>,
): { score: number; have: string[]; missing: string[] } {
  if (entries.length === 0) return { score: 0, have: [], missing: [] };
  const total = entries.reduce((s, e) => s + e.weight, 0);
  const covered = entries.filter((e) => userSet.has(e.skill)).reduce((s, e) => s + e.weight, 0);
  return {
    score: total > 0 ? Math.round((covered / total) * 100) : 0,
    have: entries.filter((e) => userSet.has(e.skill)).map((e) => e.skill),
    missing: entries.filter((e) => !userSet.has(e.skill)).map((e) => e.skill),
  };
}

export function computeAIReadiness(
  allPostings: JobPosting[],
  input: MatchInput,
): AIReadiness | null {
  const role = getRoleBySlug(input.roleSlug);
  if (!role) return null;

  const userSet = new Set(normalizeUserSkills(input.skills));
  const rolePostings = allPostings.filter((p) => p.role_category === input.roleSlug);
  const demand = skillDemand(rolePostings);
  const considered = demand.filter((d) => d.demand >= CONSIDER_FLOOR);
  const demandByName = new Map(demand.map((d) => [d.skill, d.demand]));

  // Foundation: role's considered foundation skills, weighted by demand.
  // Exclude engineering-practice skills — they're scored separately, so
  // a skill like Git is never counted in both components.
  const foundationEntries = considered
    .filter((d) => FOUNDATION_MARKET_SKILLS.has(d.skill) && !ENGINEERING_SKILLS.has(d.skill))
    .map((d) => ({ skill: d.skill, weight: d.demand }));
  const foundation = weightedCoverage(foundationEntries, userSet);

  // Engineering practice.
  const engineeringEntries = considered
    .filter((d) => ENGINEERING_SKILLS.has(d.skill))
    .map((d) => ({ skill: d.skill, weight: d.demand }));
  const engineering = weightedCoverage(engineeringEntries, userSet);

  // AI skills: measured demand + curated "learn now" set (nominal floor
  // weight so relevant-but-emerging skills still count).
  const rel = roleAIRelevance(input.roleSlug);
  const aiNames = new Set<string>([
    ...considered.filter((d) => AI_SKILL_NAMES.has(d.skill)).map((d) => d.skill),
    ...rel.advantage,
  ]);
  const aiEntries = [...aiNames].map((skill) => ({
    skill,
    weight: Math.max(demandByName.get(skill) ?? 0, 5),
  }));
  const ai = weightedCoverage(aiEntries, userSet);

  // Role alignment = the existing Market Match score.
  const match = computeMatch(allPostings, input);
  const roleAlignment = match?.score ?? 0;

  const components: ReadinessComponent[] = [
    { label: "Foundation", score: foundation.score, weight: WEIGHTS.foundation, have: foundation.have, missing: foundation.missing },
    { label: "Engineering Practice", score: engineering.score, weight: WEIGHTS.engineering, have: engineering.have, missing: engineering.missing },
    { label: "AI Skills", score: ai.score, weight: WEIGHTS.ai, have: ai.have, missing: ai.missing },
    { label: "Role Alignment", score: roleAlignment, weight: WEIGHTS.role, have: [], missing: [] },
  ];

  const score = Math.round(components.reduce((s, c) => s + c.score * c.weight, 0));

  const weakest = [...components].sort((a, b) => a.score - b.score)[0];
  const { headline, message } = buildGuidance(components, weakest, role.name);

  return { score, components, headline, message };
}

function buildGuidance(
  components: ReadinessComponent[],
  weakest: ReadinessComponent,
  roleName: string,
): { headline: string; message: string } {
  const foundation = components.find((c) => c.label === "Foundation")!;
  const ai = components.find((c) => c.label === "AI Skills")!;

  // The core thesis: a strong AI score can't paper over a weak foundation.
  if (foundation.score < 60 && ai.score >= foundation.score) {
    return {
      headline: "Strengthen your foundation before piling on AI skills",
      message: `Your AI-skill coverage is ahead of your foundation for ${roleName}. Adding more AI tools while ${foundation.missing.slice(0, 3).join(", ")} remain gaps may limit how effectively you can actually use AI in real engineering work.`,
    };
  }
  if (weakest.label === "AI Skills" && foundation.score >= 60) {
    return {
      headline: "Solid foundation — AI skills would multiply it",
      message: `You have a strong base for ${roleName}. The biggest lift now is AI skills the market is starting to ask for: ${ai.missing.slice(0, 3).join(", ")}.`,
    };
  }
  if (weakest.label === "Engineering Practice") {
    return {
      headline: "Shore up engineering practice",
      message: `${weakest.missing.slice(0, 3).join(", ")} are common expectations for ${roleName} and make AI-assisted work far more reliable.`,
    };
  }
  return {
    headline: "Well-rounded for this role",
    message: `Your foundation, engineering practice and AI skills are reasonably balanced for ${roleName}. Keep deepening the highest-demand gaps from your skill report.`,
  };
}
