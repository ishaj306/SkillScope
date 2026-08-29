/**
 * SkillScope — Small, dependency-free statistics helpers.
 * Used across the analysis layer so summaries rely on robust
 * measures (median / quantiles) rather than only the mean.
 */

/** Round to a fixed number of decimals (default 1). */
export function round(value: number, decimals = 1): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

/** Percentage of `part` out of `total`, rounded to 1 decimal. */
export function pct(part: number, total: number, decimals = 1): number {
  if (total <= 0) return 0;
  return round((part / total) * 100, decimals);
}

export function sum(values: number[]): number {
  return values.reduce((s, v) => s + v, 0);
}

export function mean(values: number[]): number {
  return values.length ? sum(values) / values.length : 0;
}

/**
 * Linear-interpolated quantile (q in [0,1]) over a numeric array.
 * Returns 0 for an empty array. Does not mutate the input.
 */
export function quantile(values: number[], q: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

export function median(values: number[]): number {
  return quantile(values, 0.5);
}

/** Five-number-style summary used by salary distributions. */
export interface Distribution {
  count: number;
  min: number;
  p25: number;
  median: number;
  p75: number;
  max: number;
  mean: number;
}

export function describe(values: number[]): Distribution {
  if (values.length === 0) {
    return { count: 0, min: 0, p25: 0, median: 0, p75: 0, max: 0, mean: 0 };
  }
  const sorted = [...values].sort((a, b) => a - b);
  return {
    count: sorted.length,
    min: sorted[0],
    p25: quantile(sorted, 0.25),
    median: quantile(sorted, 0.5),
    p75: quantile(sorted, 0.75),
    max: sorted[sorted.length - 1],
    mean: round(mean(sorted), 0),
  };
}
