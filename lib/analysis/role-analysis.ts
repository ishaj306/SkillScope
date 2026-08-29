/**
 * SkillScope — Role-specific analysis.
 * Produces the full profile shown on each /roles/[slug] page.
 * Everything here is computed from the dataset, not hardcoded.
 */

import type { JobPosting } from "@/lib/data/types";
import { getRoleBySlug, ROLES, type RoleDefinition } from "@/lib/skills/roles";
import { skillDemand, type SkillDemand } from "./frequency";
import { skillPairs, type SkillPair } from "./cooccurrence";
import { salaryDistribution, salaryCoverage } from "./salary";
import { trendMovers } from "./trends";
import { pct } from "@/lib/utils/stats";
import type { Distribution } from "@/lib/utils/stats";

export interface RoleAnalysis {
  role: RoleDefinition;
  postings: number;
  share: number;
  topSkills: SkillDemand[];
  /** Skills appearing in >= essentialThreshold% of the role's postings. */
  essentialSkills: SkillDemand[];
  combinations: SkillPair[];
  salary: { distribution: Distribution; coverage: number };
  locations: { location: string; postings: number; demand: number }[];
  emerging: { skill: string; change: number; end: number }[];
  requirements: {
    experience: { years: number; share: number }[];
    education: { label: string; share: number }[];
    workMode: { mode: string; share: number }[];
  };
}

export function analyzeRole(
  allPostings: JobPosting[],
  slug: string,
  essentialThreshold = 45,
): RoleAnalysis | null {
  const role = getRoleBySlug(slug);
  if (!role) return null;

  const postings = allPostings.filter((p) => p.role_category === slug);
  const total = postings.length;
  const demand = skillDemand(postings);

  // Locations where this role is posted.
  const locCount = new Map<string, number>();
  for (const p of postings) locCount.set(p.location, (locCount.get(p.location) ?? 0) + 1);
  const locations = [...locCount.entries()]
    .map(([location, count]) => ({ location, postings: count, demand: pct(count, total) }))
    .sort((a, b) => b.postings - a.postings);

  // Emerging skills within the role (rising trend among role's demand).
  const candidateSkills = demand.slice(0, 18).map((d) => d.skill);
  const { rising } = trendMovers(postings, candidateSkills, 5);
  const emerging = rising.map((r) => ({ skill: r.skill, change: r.change, end: r.end }));

  // Requirement distributions.
  const expCount = new Map<number, number>();
  const eduCount = new Map<string, number>();
  const modeCount = new Map<string, number>();
  for (const p of postings) {
    expCount.set(p.experience, (expCount.get(p.experience) ?? 0) + 1);
    eduCount.set(p.education, (eduCount.get(p.education) ?? 0) + 1);
    modeCount.set(p.work_mode, (modeCount.get(p.work_mode) ?? 0) + 1);
  }

  return {
    role,
    postings: total,
    share: pct(total, allPostings.length),
    topSkills: demand.slice(0, 12),
    essentialSkills: demand.filter((d) => d.demand >= essentialThreshold),
    combinations: skillPairs(postings, 12),
    salary: {
      distribution: salaryDistribution(postings),
      coverage: salaryCoverage(postings).share,
    },
    locations,
    emerging,
    requirements: {
      experience: [...expCount.entries()]
        .map(([years, count]) => ({ years, share: pct(count, total) }))
        .sort((a, b) => a.years - b.years),
      education: [...eduCount.entries()]
        .map(([label, count]) => ({ label, share: pct(count, total) }))
        .sort((a, b) => b.share - a.share),
      workMode: [...modeCount.entries()]
        .map(([mode, count]) => ({ mode, share: pct(count, total) }))
        .sort((a, b) => b.share - a.share),
    },
  };
}

/** Lightweight per-role summary for the /roles index grid. */
export function roleSummaries(allPostings: JobPosting[]): {
  role: RoleDefinition;
  postings: number;
  topSkills: string[];
  medianSalary: number;
}[] {
  return ROLES.map((role) => {
    const postings = allPostings.filter((p) => p.role_category === role.slug);
    const demand = skillDemand(postings);
    return {
      role,
      postings: postings.length,
      topSkills: demand.slice(0, 4).map((d) => d.skill),
      medianSalary: salaryDistribution(postings).median,
    };
  }).sort((a, b) => b.postings - a.postings);
}
