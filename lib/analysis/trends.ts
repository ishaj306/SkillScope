/**
 * SkillScope — Trend analysis over time.
 * Buckets postings by period and tracks how each skill's demand
 * (share of postings) moves. Reports movement descriptively only —
 * "increased" / "decreased" — never causally.
 */

import type { JobPosting } from "@/lib/data/types";
import { pct, round } from "@/lib/utils/stats";

export type Period = string; // e.g. "2024-H1"

/** Half-year bucket label for an ISO date. */
export function halfYearBucket(isoDate: string): Period {
  const [y, m] = isoDate.split("-");
  const half = parseInt(m, 10) <= 6 ? "H1" : "H2";
  return `${y}-${half}`;
}

/** Ordered list of period buckets present in the data. */
export function periods(postings: JobPosting[]): Period[] {
  const set = new Set(postings.map((p) => halfYearBucket(p.posted_date)));
  return [...set].sort();
}

export interface SkillTrendSeries {
  skill: string;
  /** demand (%) per period, aligned to the returned `periods`. */
  points: { period: Period; demand: number; count: number }[];
  /** First-period demand. */
  start: number;
  /** Last-period demand. */
  end: number;
  /** end - start (percentage points). */
  change: number;
  direction: "increasing" | "decreasing" | "stable";
}

/**
 * Demand-over-time series for the given skills. A skill is "stable"
 * when the absolute change is under `stableBand` percentage points.
 */
export function skillTrends(
  postings: JobPosting[],
  skills: string[],
  stableBand = 3,
): { periods: Period[]; series: SkillTrendSeries[] } {
  const buckets = periods(postings);
  const byPeriodTotals = new Map<Period, number>();
  for (const period of buckets) byPeriodTotals.set(period, 0);
  for (const p of postings) {
    const period = halfYearBucket(p.posted_date);
    byPeriodTotals.set(period, (byPeriodTotals.get(period) ?? 0) + 1);
  }

  const series: SkillTrendSeries[] = skills.map((skill) => {
    const perPeriodCount = new Map<Period, number>();
    for (const period of buckets) perPeriodCount.set(period, 0);
    for (const p of postings) {
      if (p.skills.includes(skill)) {
        const period = halfYearBucket(p.posted_date);
        perPeriodCount.set(period, (perPeriodCount.get(period) ?? 0) + 1);
      }
    }
    const points = buckets.map((period) => {
      const count = perPeriodCount.get(period) ?? 0;
      return { period, count, demand: pct(count, byPeriodTotals.get(period) ?? 0) };
    });
    const start = points[0]?.demand ?? 0;
    const end = points[points.length - 1]?.demand ?? 0;
    const change = round(end - start);
    const direction =
      Math.abs(change) < stableBand
        ? "stable"
        : change > 0
          ? "increasing"
          : "decreasing";
    return { skill, points, start, end, change, direction };
  });

  return { periods: buckets, series };
}

/**
 * Skills with the largest positive / negative demand movement across
 * the full window — the "rising" and "declining" lists.
 */
export function trendMovers(
  postings: JobPosting[],
  candidateSkills: string[],
  limit = 6,
): { rising: SkillTrendSeries[]; declining: SkillTrendSeries[] } {
  const { series } = skillTrends(postings, candidateSkills);
  // Require a minimum presence so tiny-sample noise doesn't dominate.
  const meaningful = series.filter((s) => s.end >= 4 || s.start >= 4);
  const sorted = [...meaningful].sort((a, b) => b.change - a.change);
  return {
    rising: sorted.filter((s) => s.change > 0).slice(0, limit),
    declining: sorted
      .filter((s) => s.change < 0)
      .sort((a, b) => a.change - b.change)
      .slice(0, limit),
  };
}
