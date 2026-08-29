/**
 * SkillScope — Location analysis.
 * "How does skill demand differ across cities?"
 */

import type { JobPosting } from "@/lib/data/types";
import { LOCATIONS } from "@/lib/data/locations";
import { pct } from "@/lib/utils/stats";
import { skillDemand } from "./frequency";

export interface LocationSummary {
  location: string;
  postings: number;
  share: number;
  topSkills: { skill: string; demand: number }[];
}

/** Posting volume and top skills per location. */
export function locationSummaries(
  postings: JobPosting[],
  topSkillsPerLocation = 5,
): LocationSummary[] {
  const total = postings.length;
  return LOCATIONS.map((location) => {
    const subset = postings.filter((p) => p.location === location);
    return {
      location,
      postings: subset.length,
      share: pct(subset.length, total),
      topSkills: skillDemand(subset)
        .slice(0, topSkillsPerLocation)
        .map((s) => ({ skill: s.skill, demand: s.demand })),
    };
  })
    .filter((l) => l.postings > 0)
    .sort((a, b) => b.postings - a.postings);
}

/**
 * Demand for a set of skills across locations — a matrix suitable
 * for a grouped bar chart or heatmap comparing cities.
 */
export function skillDemandByLocation(
  postings: JobPosting[],
  skills: string[],
): { location: string; postings: number; demand: Record<string, number> }[] {
  return LOCATIONS.map((location) => {
    const subset = postings.filter((p) => p.location === location);
    const demand: Record<string, number> = {};
    for (const skill of skills) {
      const count = subset.filter((p) => p.skills.includes(skill)).length;
      demand[skill] = pct(count, subset.length);
    }
    return { location, postings: subset.length, demand };
  }).filter((l) => l.postings > 0);
}
