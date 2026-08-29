/**
 * SkillScope — Salary / stipend analysis.
 * Uses the midpoint of (salary_min, salary_max) as a representative
 * monthly INR figure, and reports MEDIAN and distributions rather
 * than relying on the mean, per the methodology.
 *
 * IMPORTANT: relationships are associative, not causal. A higher
 * median for postings that list a skill does NOT mean the skill
 * causes higher pay.
 */

import type { JobPosting } from "@/lib/data/types";
import { ROLES, getRoleByName } from "@/lib/skills/roles";
import { LOCATIONS } from "@/lib/data/locations";
import { describe, median, type Distribution } from "@/lib/utils/stats";

void getRoleByName;

/** Representative monthly figure for a posting, or null if missing. */
export function postingSalary(p: JobPosting): number | null {
  if (p.salary_min == null && p.salary_max == null) return null;
  if (p.salary_min != null && p.salary_max != null) {
    return Math.round((p.salary_min + p.salary_max) / 2);
  }
  return p.salary_min ?? p.salary_max;
}

/** Coverage: how much of the dataset actually reports salary. */
export function salaryCoverage(postings: JobPosting[]): {
  withSalary: number;
  total: number;
  share: number;
} {
  const withSalary = postings.filter((p) => postingSalary(p) != null).length;
  return {
    withSalary,
    total: postings.length,
    share: postings.length ? Math.round((withSalary / postings.length) * 1000) / 10 : 0,
  };
}

/** Overall salary distribution across postings that report pay. */
export function salaryDistribution(postings: JobPosting[]): Distribution {
  const values = postings
    .map(postingSalary)
    .filter((v): v is number => v != null);
  return describe(values);
}

export interface SalaryGroup {
  key: string;
  distribution: Distribution;
}

/** Median monthly stipend by role (only groups with enough data). */
export function salaryByRole(
  postings: JobPosting[],
  minSample = 8,
): SalaryGroup[] {
  return ROLES.map((role) => {
    const values = postings
      .filter((p) => p.role_category === role.slug)
      .map(postingSalary)
      .filter((v): v is number => v != null);
    return { key: role.name, distribution: describe(values) };
  })
    .filter((g) => g.distribution.count >= minSample)
    .sort((a, b) => b.distribution.median - a.distribution.median);
}

/** Median monthly stipend by location. */
export function salaryByLocation(
  postings: JobPosting[],
  minSample = 8,
): SalaryGroup[] {
  return LOCATIONS.map((location) => {
    const values = postings
      .filter((p) => p.location === location)
      .map(postingSalary)
      .filter((v): v is number => v != null);
    return { key: location, distribution: describe(values) };
  })
    .filter((g) => g.distribution.count >= minSample)
    .sort((a, b) => b.distribution.median - a.distribution.median);
}

export interface SkillSalaryPoint {
  skill: string;
  demand: number;
  medianSalary: number;
  sample: number;
}

/**
 * For each skill with a sufficient salary sample, the median monthly
 * stipend of postings listing it and its overall demand. Used for the
 * "skill demand vs compensation" scatter plot. Associative only.
 */
export function skillSalaryScatter(
  postings: JobPosting[],
  skills: string[],
  minSample = 10,
): SkillSalaryPoint[] {
  const total = postings.length;
  const points: SkillSalaryPoint[] = [];
  for (const skill of skills) {
    const subset = postings.filter((p) => p.skills.includes(skill));
    const values = subset
      .map(postingSalary)
      .filter((v): v is number => v != null);
    if (values.length < minSample) continue;
    points.push({
      skill,
      demand: Math.round((subset.length / total) * 1000) / 10,
      medianSalary: Math.round(median(values)),
      sample: values.length,
    });
  }
  return points.sort((a, b) => b.demand - a.demand);
}
