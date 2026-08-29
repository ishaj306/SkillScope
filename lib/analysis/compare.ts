/**
 * SkillScope — Role comparison.
 * Side-by-side skill demand, salary and location profiles for two
 * roles, to help a student choose between paths.
 */

import type { JobPosting } from "@/lib/data/types";
import { getRoleBySlug } from "@/lib/skills/roles";
import { skillDemand } from "./frequency";
import { salaryDistribution } from "./salary";

export interface RoleComparison {
  roles: { slug: string; name: string; postings: number }[];
  /** Union of top skills, with each role's demand for it. */
  skillRows: { skill: string; a: number; b: number; delta: number }[];
  /** Skills strongly favoured by each role (higher demand gap). */
  distinctiveA: string[];
  distinctiveB: string[];
  sharedSkills: string[];
  salary: { a: number; b: number };
}

export function compareRoles(
  allPostings: JobPosting[],
  slugA: string,
  slugB: string,
  topN = 12,
): RoleComparison | null {
  const roleA = getRoleBySlug(slugA);
  const roleB = getRoleBySlug(slugB);
  if (!roleA || !roleB) return null;

  const postingsA = allPostings.filter((p) => p.role_category === slugA);
  const postingsB = allPostings.filter((p) => p.role_category === slugB);

  const demandA = new Map(skillDemand(postingsA).map((d) => [d.skill, d.demand]));
  const demandB = new Map(skillDemand(postingsB).map((d) => [d.skill, d.demand]));

  // Union of each role's top skills.
  const topSkills = new Set<string>();
  skillDemand(postingsA).slice(0, topN).forEach((d) => topSkills.add(d.skill));
  skillDemand(postingsB).slice(0, topN).forEach((d) => topSkills.add(d.skill));

  const skillRows = [...topSkills]
    .map((skill) => {
      const a = demandA.get(skill) ?? 0;
      const b = demandB.get(skill) ?? 0;
      return { skill, a, b, delta: Math.round((a - b) * 10) / 10 };
    })
    .sort((x, y) => Math.max(y.a, y.b) - Math.max(x.a, x.b));

  const distinctiveA = skillRows
    .filter((r) => r.delta >= 15)
    .sort((x, y) => y.delta - x.delta)
    .slice(0, 6)
    .map((r) => r.skill);
  const distinctiveB = skillRows
    .filter((r) => r.delta <= -15)
    .sort((x, y) => x.delta - y.delta)
    .slice(0, 6)
    .map((r) => r.skill);
  const sharedSkills = skillRows
    .filter((r) => r.a >= 30 && r.b >= 30)
    .slice(0, 8)
    .map((r) => r.skill);

  return {
    roles: [
      { slug: slugA, name: roleA.name, postings: postingsA.length },
      { slug: slugB, name: roleB.name, postings: postingsB.length },
    ],
    skillRows,
    distinctiveA,
    distinctiveB,
    sharedSkills,
    salary: {
      a: salaryDistribution(postingsA).median,
      b: salaryDistribution(postingsB).median,
    },
  };
}
