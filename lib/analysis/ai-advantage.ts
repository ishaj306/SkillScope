/**
 * SkillScope — AI Advantage analysis.
 * -------------------------------------------------------------
 * All numbers here are COMPUTED FROM THE DATASET. The curated model
 * (which foundations power which AI skill) lives in the taxonomy;
 * this module measures how that model shows up in real postings.
 * Nothing is fabricated — skills absent from the data simply read 0%.
 */

import type { JobPosting } from "@/lib/data/types";
import { pct, round } from "@/lib/utils/stats";
import { skillDemand } from "./frequency";
import { skillTrends, halfYearBucket, type Period } from "./trends";
import { AI_SKILLS, AI_SKILL_NAMES, getAISkill } from "@/lib/skills/ai-taxonomy";
import { MARKET_FOUNDATIONS } from "@/lib/skills/fundamentals";
import { getRoleBySlug, ROLES } from "@/lib/skills/roles";
import { roleAIRelevance } from "@/lib/skills/ai-taxonomy";

const AI_NAMES = AI_SKILLS.map((s) => s.name);

export interface AIDemandRow {
  skill: string;
  group: string;
  demand: number;
  count: number;
}

/** Demand for each AI skill that appears in the postings, desc. */
export function aiSkillDemand(postings: JobPosting[]): AIDemandRow[] {
  const all = skillDemand(postings);
  const byName = new Map(all.map((d) => [d.skill, d]));
  return AI_SKILLS.map((s) => {
    const d = byName.get(s.name);
    return { skill: s.name, group: s.group, demand: d?.demand ?? 0, count: d?.count ?? 0 };
  })
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count);
}

export interface FoundationDemandRow {
  foundation: string;
  group: string;
  skill: string;
  demand: number;
  count: number;
}

/** Demand for each foundation that maps to a market skill, desc. */
export function foundationDemand(postings: JobPosting[]): FoundationDemandRow[] {
  const all = skillDemand(postings);
  const byName = new Map(all.map((d) => [d.skill, d]));
  return MARKET_FOUNDATIONS.map((f) => {
    const d = byName.get(f.marketSkill as string);
    return {
      foundation: f.name,
      group: f.group,
      skill: f.marketSkill as string,
      demand: d?.demand ?? 0,
      count: d?.count ?? 0,
    };
  }).sort((a, b) => b.count - a.count);
}

/** Share of postings that list at least one skill from `set`. */
function shareWithAny(postings: JobPosting[], set: Set<string>): number {
  if (postings.length === 0) return 0;
  const n = postings.filter((p) => p.skills.some((s) => set.has(s))).length;
  return pct(n, postings.length);
}

const FOUNDATION_SET = new Set(MARKET_FOUNDATIONS.map((f) => f.marketSkill as string));

export interface AIMarketOverview {
  totalPostings: number;
  anyAIShare: number; // % postings mentioning ≥1 AI skill
  foundationShare: number; // % postings mentioning ≥1 foundation skill
  aiSkillsPresent: number;
  topAISkill: AIDemandRow | null;
  topFoundation: FoundationDemandRow | null;
}

export function aiMarketOverview(postings: JobPosting[]): AIMarketOverview {
  const ai = aiSkillDemand(postings);
  const found = foundationDemand(postings);
  return {
    totalPostings: postings.length,
    anyAIShare: shareWithAny(postings, AI_SKILL_NAMES),
    foundationShare: shareWithAny(postings, FOUNDATION_SET),
    aiSkillsPresent: ai.length,
    topAISkill: ai[0] ?? null,
    topFoundation: found[0] ?? null,
  };
}

/**
 * Trend of "any AI skill" demand over time, plus per-AI-skill series
 * for the skills that actually appear. Descriptive movement only.
 */
export function aiTrends(postings: JobPosting[]) {
  const present = aiSkillDemand(postings).map((r) => r.skill);
  const { periods, series } = skillTrends(postings, present.length ? present : AI_NAMES);

  // any-AI share per period.
  const totals = new Map<Period, number>();
  const aiCounts = new Map<Period, number>();
  for (const p of postings) {
    const b = halfYearBucket(p.posted_date);
    totals.set(b, (totals.get(b) ?? 0) + 1);
    if (p.skills.some((s) => AI_SKILL_NAMES.has(s))) aiCounts.set(b, (aiCounts.get(b) ?? 0) + 1);
  }
  const anyAI = periods.map((period) => ({
    period,
    demand: pct(aiCounts.get(period) ?? 0, totals.get(period) ?? 0),
  }));

  return { periods, series, anyAI };
}

export interface AIFoundationLink {
  ai: string;
  foundations: { name: string; skill: string; share: number }[];
}

/**
 * For each of the top AI skills, which foundations most often appear
 * ALONGSIDE it (share of that AI skill's postings). Answers
 * "which foundations power the AI work the market is asking for?"
 */
export function aiFoundationLinks(postings: JobPosting[], topN = 6): AIFoundationLink[] {
  const topAI = aiSkillDemand(postings).slice(0, topN);
  return topAI.map(({ skill: ai }) => {
    const withAI = postings.filter((p) => p.skills.includes(ai));
    const links = MARKET_FOUNDATIONS.map((f) => {
      const ms = f.marketSkill as string;
      const n = withAI.filter((p) => p.skills.includes(ms)).length;
      return { name: f.name, skill: ms, share: pct(n, withAI.length) };
    })
      .filter((l) => l.share > 0)
      .sort((a, b) => b.share - a.share)
      .slice(0, 4);
    return { ai, foundations: links };
  });
}

/** Share of each role's postings that mention any AI skill, desc. */
export function roleAIIntensity(
  postings: JobPosting[],
): { slug: string; role: string; anyAIShare: number; postings: number }[] {
  return ROLES.map((r) => {
    const rp = postings.filter((p) => p.role_category === r.slug);
    return {
      slug: r.slug,
      role: r.shortName,
      anyAIShare: shareWithAny(rp, AI_SKILL_NAMES),
      postings: rp.length,
    };
  })
    .filter((r) => r.postings > 0)
    .sort((a, b) => b.anyAIShare - a.anyAIShare);
}

export interface RoleAIAnalysis {
  slug: string;
  roleName: string;
  postings: number;
  anyAIShare: number;
  aiSkills: AIDemandRow[];
  foundations: FoundationDemandRow[];
  /** Curated "learn now" AI skills with their measured demand. */
  advantage: { skill: string; group: string; demand: number }[];
  /** Curated forward-facing AI skills with their measured demand. */
  future: { skill: string; group: string; demand: number }[];
}

export function analyzeRoleAI(
  postings: JobPosting[],
  slug: string,
): RoleAIAnalysis | null {
  const role = getRoleBySlug(slug);
  if (!role) return null;
  const rp = postings.filter((p) => p.role_category === slug);
  const demand = new Map(skillDemand(rp).map((d) => [d.skill, d.demand]));
  const rel = roleAIRelevance(slug);

  const attach = (names: string[]) =>
    names.map((skill) => ({
      skill,
      group: getAISkill(skill)?.group ?? "AI",
      demand: round(demand.get(skill) ?? 0),
    }));

  return {
    slug,
    roleName: role.name,
    postings: rp.length,
    anyAIShare: shareWithAny(rp, AI_SKILL_NAMES),
    aiSkills: aiSkillDemand(rp),
    foundations: foundationDemand(rp),
    advantage: attach(rel.advantage),
    future: attach(rel.future),
  };
}
