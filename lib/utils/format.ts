/** Shared display formatters. */

/** Monthly INR, e.g. 28000 -> "₹28,000". */
export function formatINR(value: number | null | undefined): string {
  if (value == null) return "—";
  return "₹" + value.toLocaleString("en-IN");
}

/** Compact INR for axes, e.g. 28000 -> "₹28k". */
export function formatINRCompact(value: number): string {
  if (value >= 100000) return "₹" + (value / 100000).toFixed(1) + "L";
  if (value >= 1000) return "₹" + Math.round(value / 1000) + "k";
  return "₹" + value;
}

/** Percent with a trailing sign kept for deltas, e.g. 12.5 -> "+12.5pp". */
export function formatDelta(value: number): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value}pp`;
}

export function formatPercent(value: number): string {
  return `${value}%`;
}

/** Slugify a role/skill display value into a URL segment. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
