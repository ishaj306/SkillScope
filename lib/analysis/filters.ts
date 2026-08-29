/**
 * SkillScope — Posting filters.
 * A single, composable filter applied consistently across every
 * analysis so the dashboard's filter bar affects all charts.
 */

import type { JobPosting, WorkMode } from "@/lib/data/types";

export interface PostingFilter {
  role?: string; // role_category slug
  location?: string;
  workMode?: WorkMode;
  minExperience?: number;
  maxExperience?: number;
  /** Inclusive ISO date bounds (YYYY-MM-DD). */
  dateFrom?: string;
  dateTo?: string;
  /** Only postings that list ALL of these canonical skills. */
  requiredSkills?: string[];
}

export function applyFilter(
  postings: JobPosting[],
  filter: PostingFilter = {},
): JobPosting[] {
  return postings.filter((p) => {
    if (filter.role && p.role_category !== filter.role) return false;
    if (filter.location && p.location !== filter.location) return false;
    if (filter.workMode && p.work_mode !== filter.workMode) return false;
    if (filter.minExperience !== undefined && p.experience < filter.minExperience)
      return false;
    if (filter.maxExperience !== undefined && p.experience > filter.maxExperience)
      return false;
    if (filter.dateFrom && p.posted_date < filter.dateFrom) return false;
    if (filter.dateTo && p.posted_date > filter.dateTo) return false;
    if (filter.requiredSkills && filter.requiredSkills.length > 0) {
      const set = new Set(p.skills);
      if (!filter.requiredSkills.every((s) => set.has(s))) return false;
    }
    return true;
  });
}
