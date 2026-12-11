import { describe, it, expect } from "vitest";
import { POST } from "@/app/api/match/route";
import {
  MAX_BODY_BYTES,
  MAX_SKILL_LENGTH,
  MAX_SKILLS,
  parseMatchRequest,
} from "@/lib/api/match-request";
import { ROLES } from "@/lib/skills/roles";
import { LOCATIONS } from "@/lib/data/locations";

const role = ROLES[0].slug;

function post(body: string, headers: Record<string, string> = {}) {
  return POST(
    new Request("http://localhost/api/match", {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body,
    }),
  );
}

describe("parseMatchRequest", () => {
  it("accepts a valid request and keeps a known location", () => {
    const r = parseMatchRequest({ roleSlug: role, skills: ["Java", "SQL"], location: LOCATIONS[0] });
    expect(r).toEqual({ ok: true, value: { roleSlug: role, skills: ["Java", "SQL"], location: LOCATIONS[0] } });
  });

  it("treats a missing, empty or non-string location as 'anywhere'", () => {
    for (const location of [undefined, "", null, 42]) {
      const r = parseMatchRequest({ roleSlug: role, skills: [], location });
      expect(r.ok && r.value.location).toBeUndefined();
    }
  });

  it.each([
    ["non-object body", null],
    ["array body", []],
    ["unknown role", { roleSlug: "astronaut", skills: [] }],
    ["missing role", { skills: [] }],
    ["skills not an array", { roleSlug: role, skills: "Java" }],
    ["non-string skill", { roleSlug: role, skills: ["Java", 1] }],
    ["too many skills", { roleSlug: role, skills: Array.from({ length: MAX_SKILLS + 1 }, (_, i) => `s${i}`) }],
    ["over-long skill", { roleSlug: role, skills: ["x".repeat(MAX_SKILL_LENGTH + 1)] }],
    ["unknown location", { roleSlug: role, skills: [], location: "Atlantis" }],
  ])("rejects %s", (_label, body) => {
    expect(parseMatchRequest(body).ok).toBe(false);
  });
});

describe("POST /api/match", () => {
  it("returns a match result for a valid profile", async () => {
    const res = await post(JSON.stringify({ roleSlug: role, skills: ["Java", "Git", "SQL"] }));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(typeof data.score).toBe("number");
    expect(data.score).toBeGreaterThanOrEqual(0);
    expect(data.score).toBeLessThanOrEqual(100);
  });

  it("rejects malformed JSON with 400", async () => {
    const res = await post("{not json");
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/Invalid JSON/);
  });

  it("rejects an invalid body with 400 and a message", async () => {
    const res = await post(JSON.stringify({ roleSlug: "nope", skills: [] }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/roleSlug/);
  });

  it("rejects an oversized body with 413", async () => {
    const big = JSON.stringify({ roleSlug: role, skills: ["x".repeat(MAX_BODY_BYTES)] });
    const res = await post(big);
    expect(res.status).toBe(413);
  });
});
