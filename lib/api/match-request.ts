import { getRoleBySlug } from "@/lib/skills/roles";
import { LOCATIONS } from "@/lib/data/locations";

/** Most skills a single request may carry. */
export const MAX_SKILLS = 100;
/** Longest accepted skill string; real taxonomy names and aliases are far shorter. */
export const MAX_SKILL_LENGTH = 80;
/** Largest accepted request body, in bytes (100 skills x 80 chars fits comfortably). */
export const MAX_BODY_BYTES = 16 * 1024;

export interface MatchRequest {
  roleSlug: string;
  skills: string[];
  location?: string;
}

export type ParseResult = { ok: true; value: MatchRequest } | { ok: false; error: string };

/**
 * Validates the JSON body of POST /api/match. Kept separate from the route so
 * every rule can be unit-tested without a server.
 */
export function parseMatchRequest(body: unknown): ParseResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, error: "Body must be a JSON object." };
  }
  const { roleSlug, skills, location } = body as Record<string, unknown>;

  if (typeof roleSlug !== "string" || !getRoleBySlug(roleSlug)) {
    return { ok: false, error: "Unknown or missing roleSlug." };
  }
  if (!Array.isArray(skills) || !skills.every((s) => typeof s === "string")) {
    return { ok: false, error: "skills must be an array of strings." };
  }
  if (skills.length > MAX_SKILLS) {
    return { ok: false, error: "Too many skills." };
  }
  if (skills.some((s) => s.length > MAX_SKILL_LENGTH)) {
    return { ok: false, error: `Each skill must be at most ${MAX_SKILL_LENGTH} characters.` };
  }

  let loc: string | undefined;
  // A missing, empty or non-string location means "anywhere" (unchanged behaviour).
  if (typeof location === "string" && location.length > 0) {
    if (!LOCATIONS.includes(location)) {
      return { ok: false, error: "Unknown location." };
    }
    loc = location;
  }

  return { ok: true, value: { roleSlug, skills, location: loc } };
}
