import { describe, it, expect } from "vitest";
import { POSTINGS } from "@/lib/data/dataset";
import {
  aiMarketOverview,
  aiSkillDemand,
  foundationDemand,
  aiTrends,
  analyzeRoleAI,
} from "@/lib/analysis/ai-advantage";
import { classifyFamily, AI_SKILL_NAMES } from "@/lib/skills/ai-taxonomy";
import { computeAIReadiness } from "@/lib/matching/ai-readiness";

describe("AI market analysis (data-driven)", () => {
  it("reports AI and foundation shares, with fundamentals dominating", () => {
    const o = aiMarketOverview(POSTINGS);
    expect(o.anyAIShare).toBeGreaterThan(0);
    expect(o.anyAIShare).toBeLessThanOrEqual(100);
    expect(o.foundationShare).toBeLessThanOrEqual(100);
    // The core thesis: foundations are more prevalent than AI skills.
    expect(o.foundationShare).toBeGreaterThan(o.anyAIShare);
  });

  it("only surfaces real AI skills from the taxonomy", () => {
    const rows = aiSkillDemand(POSTINGS);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(AI_SKILL_NAMES.has(r.skill)).toBe(true);
      expect(r.count).toBeGreaterThan(0);
      expect(r.demand).toBeGreaterThan(0);
    }
  });

  it("foundation demand maps to real market skills", () => {
    const rows = foundationDemand(POSTINGS);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => typeof r.skill === "string")).toBe(true);
  });

  it("computes an any-AI trend over time", () => {
    const t = aiTrends(POSTINGS);
    expect(t.anyAI.length).toBeGreaterThan(1);
    expect(t.anyAI.every((p) => p.demand >= 0 && p.demand <= 100)).toBe(true);
  });

  it("analyzes AI per role with curated relevance", () => {
    const r = analyzeRoleAI(POSTINGS, "java-backend");
    expect(r).not.toBeNull();
    expect(r!.advantage.length).toBeGreaterThan(0);
  });
});

describe("skill family classification", () => {
  it("classifies AI, fundamental and engineering skills", () => {
    expect(classifyFamily("RAG")).toBe("ai");
    expect(classifyFamily("LLM APIs")).toBe("ai");
    expect(classifyFamily("SQL")).toBe("fundamental");
    expect(classifyFamily("Data Structures")).toBe("fundamental");
    expect(classifyFamily("Git")).toBe("engineering");
    expect(classifyFamily("Testing")).toBe("engineering");
  });
});

describe("AI readiness (explainable)", () => {
  it("returns four weighted components that blend to the score", () => {
    const r = computeAIReadiness(POSTINGS, {
      roleSlug: "java-backend",
      skills: ["Java", "Spring Boot", "SQL", "Git", "REST API"],
    })!;
    expect(r).not.toBeNull();
    expect(r.components).toHaveLength(4);
    const totalWeight = r.components.reduce((s, c) => s + c.weight, 0);
    expect(totalWeight).toBeCloseTo(1, 5);
    expect(r.score).toBeGreaterThanOrEqual(0);
    expect(r.score).toBeLessThanOrEqual(100);
  });

  it("warns when AI skills outrun a weak foundation (the core thesis)", () => {
    // Strong on an AI skill, but missing core fundamentals.
    const r = computeAIReadiness(POSTINGS, {
      roleSlug: "java-backend",
      skills: ["LLM APIs", "RAG", "AI-assisted Coding"],
    })!;
    const foundation = r.components.find((c) => c.label === "Foundation")!;
    const ai = r.components.find((c) => c.label === "AI Skills")!;
    expect(ai.score).toBeGreaterThan(foundation.score);
    expect(r.headline.toLowerCase()).toContain("foundation");
  });

  it("returns null for an unknown role", () => {
    expect(computeAIReadiness(POSTINGS, { roleSlug: "nope", skills: [] })).toBeNull();
  });
});
