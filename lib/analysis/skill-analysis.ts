/**
 * SkillScope — Per-skill explorer analysis (/skills/[slug]).
 */

import type { JobPosting } from "@/lib/data/types";
import { getSkill, SKILLS } from "@/lib/skills/taxonomy";
import { getRoleBySlug } from "@/lib/skills/roles";
import { relatedSkills } from "./cooccurrence";
import { skillTrends } from "./trends";
import { postingSalary } from "./salary";
import { median, pct } from "@/lib/utils/stats";

/** URL-safe slug for a skill name. */
export function skillSlug(name: string): string {
  return name.toLowerCase().replace(/\+/g, "plus").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

const SLUG_TO_SKILL = new Map(SKILLS.map((s) => [skillSlug(s.name), s.name]));
export function skillFromSlug(slug: string): string | undefined {
  return SLUG_TO_SKILL.get(slug);
}

export interface SkillAnalysis {
  skill: string;
  category: string;
  demand: number;
  count: number;
  roles: { role: string; slug: string; demand: number; count: number }[];
  locations: { location: string; demand: number }[];
  related: { skill: string; share: number }[];
  trend: { period: string; demand: number }[];
  trendChange: number;
  medianSalary: number | null;
  salaryLift: number | null;
}

export function analyzeSkill(
  allPostings: JobPosting[],
  skillName: string,
): SkillAnalysis | null {
  const def = getSkill(skillName);
  if (!def) return null;

  const total = allPostings.length;
  const withSkill = allPostings.filter((p) => p.skills.includes(skillName));

  // Demand by role (share within each role's postings).
  const roleCounts = new Map<string, { total: number; with: number }>();
  for (const p of allPostings) {
    const entry = roleCounts.get(p.role_category) ?? { total: 0, with: 0 };
    entry.total++;
    if (p.skills.includes(skillName)) entry.with++;
    roleCounts.set(p.role_category, entry);
  }
  const roles = [...roleCounts.entries()]
    .map(([slug, c]) => ({
      role: getRoleBySlug(slug)?.name ?? slug,
      slug,
      demand: pct(c.with, c.total),
      count: c.with,
    }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.demand - a.demand);

  // Demand by location.
  const locCounts = new Map<string, { total: number; with: number }>();
  for (const p of allPostings) {
    const entry = locCounts.get(p.location) ?? { total: 0, with: 0 };
    entry.total++;
    if (p.skills.includes(skillName)) entry.with++;
    locCounts.set(p.location, entry);
  }
  const locations = [...locCounts.entries()]
    .map(([location, c]) => ({ location, demand: pct(c.with, c.total) }))
    .sort((a, b) => b.demand - a.demand);

  // Trend for this skill.
  const { series } = skillTrends(allPostings, [skillName]);
  const trendSeries = series[0];

  // Salary association: median for postings with the skill vs overall.
  const withValues = withSkill.map(postingSalary).filter((v): v is number => v != null);
  const overallValues = allPostings.map(postingSalary).filter((v): v is number => v != null);
  const medianSalary = withValues.length >= 10 ? Math.round(median(withValues)) : null;
  const overallMedian = overallValues.length ? median(overallValues) : 0;
  const salaryLift =
    medianSalary != null && overallMedian > 0
      ? Math.round(((medianSalary - overallMedian) / overallMedian) * 1000) / 10
      : null;

  return {
    skill: skillName,
    category: def.category,
    demand: pct(withSkill.length, total),
    count: withSkill.length,
    roles,
    locations,
    related: relatedSkills(allPostings, skillName, 8).map((r) => ({
      skill: r.skill,
      share: r.share,
    })),
    trend: trendSeries.points.map((pt) => ({ period: pt.period, demand: pt.demand })),
    trendChange: trendSeries.change,
    medianSalary,
    salaryLift,
  };
}
