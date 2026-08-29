/**
 * SkillScope — Skill demand / frequency analysis.
 * "In what share of postings does each skill appear?"
 */

import type { JobPosting } from "@/lib/data/types";
import { getSkillCategory } from "@/lib/skills/taxonomy";
import { pct } from "@/lib/utils/stats";

export interface SkillDemand {
  skill: string;
  category: string;
  /** Number of postings that list the skill. */
  count: number;
  /** Share of postings (0-100) that list the skill. */
  demand: number;
}

/**
 * Compute demand for every skill across the given postings, sorted
 * by demand descending. Only skills that appear at least once are
 * returned.
 */
export function skillDemand(postings: JobPosting[]): SkillDemand[] {
  const total = postings.length;
  const counts = new Map<string, number>();
  for (const p of postings) {
    for (const skill of p.skills) {
      counts.set(skill, (counts.get(skill) ?? 0) + 1);
    }
  }
  const result: SkillDemand[] = [];
  for (const [skill, count] of counts) {
    result.push({
      skill,
      category: getSkillCategory(skill) ?? "Other",
      count,
      demand: pct(count, total),
    });
  }
  result.sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill));
  return result;
}

/** Convenience: top-N skills by demand. */
export function topSkills(postings: JobPosting[], n = 10): SkillDemand[] {
  return skillDemand(postings).slice(0, n);
}

/** Demand aggregated by skill category. */
export function categoryDemand(
  postings: JobPosting[],
): { category: string; count: number; demand: number }[] {
  const total = postings.length;
  const counts = new Map<string, number>();
  for (const p of postings) {
    const seen = new Set<string>();
    for (const skill of p.skills) {
      const cat = getSkillCategory(skill);
      if (cat && !seen.has(cat)) {
        // Count each category at most once per posting.
        counts.set(cat, (counts.get(cat) ?? 0) + 1);
        seen.add(cat);
      }
    }
  }
  return [...counts.entries()]
    .map(([category, count]) => ({ category, count, demand: pct(count, total) }))
    .sort((a, b) => b.count - a.count);
}
