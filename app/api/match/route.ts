import { NextResponse } from "next/server";
import { POSTINGS } from "@/lib/data/dataset";
import { computeMatch } from "@/lib/matching/match";
import { computeAIReadiness } from "@/lib/matching/ai-readiness";
import { predictSalary } from "@/lib/ml/salary-model";
import { getRoleBySlug } from "@/lib/skills/roles";
import { LOCATIONS } from "@/lib/data/locations";

/**
 * POST /api/match
 * Body: { roleSlug: string, skills: string[], location?: string }
 * Returns a MatchResult computed from the committed dataset.
 * The scoring runs server-side so the large dataset never ships to
 * the client; only the compact result does.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { roleSlug, skills, location } = (body ?? {}) as {
    roleSlug?: unknown;
    skills?: unknown;
    location?: unknown;
  };

  if (typeof roleSlug !== "string" || !getRoleBySlug(roleSlug)) {
    return NextResponse.json({ error: "Unknown or missing roleSlug." }, { status: 400 });
  }
  if (!Array.isArray(skills) || !skills.every((s) => typeof s === "string")) {
    return NextResponse.json({ error: "skills must be an array of strings." }, { status: 400 });
  }
  if (skills.length > 100) {
    return NextResponse.json({ error: "Too many skills." }, { status: 400 });
  }
  let loc: string | undefined;
  if (typeof location === "string" && location.length) {
    if (!LOCATIONS.includes(location)) {
      return NextResponse.json({ error: "Unknown location." }, { status: 400 });
    }
    loc = location;
  }

  const result = computeMatch(POSTINGS, { roleSlug, skills, location: loc });
  if (!result) {
    return NextResponse.json({ error: "Could not compute match." }, { status: 400 });
  }

  // Optional ML layer: estimate a monthly stipend for this profile.
  // Uses the user's normalized skills so it reflects what they'd bring.
  result.salaryEstimate = predictSalary({
    role: roleSlug,
    location: loc ?? "",
    experience: 0,
    skills: result.userSkills,
  });

  // AI readiness: explainable foundation / engineering / AI / alignment.
  const readiness = computeAIReadiness(POSTINGS, { roleSlug, skills, location: loc });
  if (readiness) result.aiReadiness = readiness;

  return NextResponse.json(result);
}
