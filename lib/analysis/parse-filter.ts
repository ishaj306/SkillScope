/** Parse URL search params into a PostingFilter (used by pages). */
import type { PostingFilter } from "./filters";
import type { WorkMode } from "@/lib/data/types";

type Params = Record<string, string | string[] | undefined>;

function str(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s && s.length ? s : undefined;
}

export function parseFilter(params: Params): PostingFilter {
  const filter: PostingFilter = {};
  const role = str(params.role);
  const location = str(params.location);
  const workMode = str(params.workMode);
  const maxExp = str(params.maxExp);
  const since = str(params.since);

  if (role) filter.role = role;
  if (location) filter.location = location;
  if (workMode && ["On-site", "Hybrid", "Remote"].includes(workMode)) {
    filter.workMode = workMode as WorkMode;
  }
  if (maxExp && !Number.isNaN(Number(maxExp))) filter.maxExperience = Number(maxExp);
  if (since && /^\d{4}-\d{2}-\d{2}$/.test(since)) filter.dateFrom = since;

  return filter;
}

/** Human-readable summary of active filters, for display. */
export function describeFilter(filter: PostingFilter): string[] {
  const parts: string[] = [];
  if (filter.role) parts.push(`role: ${filter.role}`);
  if (filter.location) parts.push(`location: ${filter.location}`);
  if (filter.workMode) parts.push(`mode: ${filter.workMode}`);
  if (filter.maxExperience !== undefined) parts.push(`≤ ${filter.maxExperience} yrs`);
  if (filter.dateFrom) parts.push(`since ${filter.dateFrom}`);
  return parts;
}
