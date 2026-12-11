import { NextResponse } from "next/server";
import { POSTINGS } from "@/lib/data/dataset";
import { computeMatch } from "@/lib/matching/match";
import { computeAIReadiness } from "@/lib/matching/ai-readiness";
import { predictSalary } from "@/lib/ml/salary-model";
import { MAX_BODY_BYTES, parseMatchRequest } from "@/lib/api/match-request";

/**
 * POST /api/match
 * Body: { roleSlug: string, skills: string[], location?: string }
 * Returns a MatchResult computed from the committed dataset.
 * The scoring runs server-side so the large dataset never ships to
 * the client; only the compact result does.
 */
export async function POST(request: Request) {
  // Read as text first so an oversized body is rejected before JSON parsing.
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request body too large." }, { status: 413 });
  }
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request body too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = parseMatchRequest(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const { roleSlug, skills, location: loc } = parsed.value;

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
