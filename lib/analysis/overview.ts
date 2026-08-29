/**
 * SkillScope — Market overview aggregates for the dashboard header.
 */

import type { JobPosting } from "@/lib/data/types";
import { salaryCoverage, salaryDistribution } from "./salary";

export interface MarketOverview {
  totalPostings: number;
  rolesAnalyzed: number;
  skillsTracked: number;
  locationsAnalyzed: number;
  dateRange: { start: string; end: string };
  medianSalary: number;
  salaryCoverage: number;
  remoteShare: number;
}

export function marketOverview(postings: JobPosting[]): MarketOverview {
  const roles = new Set(postings.map((p) => p.role_category));
  const skills = new Set<string>();
  const locations = new Set(postings.map((p) => p.location));
  for (const p of postings) p.skills.forEach((s) => skills.add(s));

  const dates = postings.map((p) => p.posted_date).sort();
  const remote = postings.filter((p) => p.work_mode === "Remote").length;

  return {
    totalPostings: postings.length,
    rolesAnalyzed: roles.size,
    skillsTracked: skills.size,
    locationsAnalyzed: locations.size,
    dateRange: { start: dates[0] ?? "", end: dates[dates.length - 1] ?? "" },
    medianSalary: salaryDistribution(postings).median,
    salaryCoverage: salaryCoverage(postings).share,
    remoteShare: postings.length
      ? Math.round((remote / postings.length) * 1000) / 10
      : 0,
  };
}

/** Role distribution for the overview donut/bar. */
export function roleDistribution(
  postings: JobPosting[],
): { role: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of postings) counts.set(p.role_category, (counts.get(p.role_category) ?? 0) + 1);
  return [...counts.entries()]
    .map(([role, count]) => ({ role, count }))
    .sort((a, b) => b.count - a.count);
}
