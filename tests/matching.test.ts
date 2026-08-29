import { describe, it, expect } from "vitest";
import type { JobPosting } from "@/lib/data/types";
import { computeMatch, normalizeUserSkills, HIGH_DEMAND } from "@/lib/matching/match";

function jb(skills: string[], overrides: Partial<JobPosting> = {}): JobPosting {
  return {
    id: Math.random().toString(36).slice(2),
    job_title: "Java Backend Intern",
    company: "Demo",
    location: "Pune",
    work_mode: "Hybrid",
    salary_min: 25000,
    salary_max: 35000,
    currency: "INR",
    experience: 0,
    education: "B.Tech",
    description: "demo posting description text",
    skills,
    posted_date: "2025-06-01",
    source: "S",
    role_category: "java-backend",
    ...overrides,
  };
}

// A small role-specific market: Java + Spring Boot dominate; Docker is
// present but less common; Redis rare.
const market: JobPosting[] = [
  ...Array.from({ length: 10 }, () => jb(["Java", "Spring Boot", "SQL", "Git"])),
  ...Array.from({ length: 6 }, () => jb(["Java", "Spring Boot", "Docker"])),
  ...Array.from({ length: 2 }, () => jb(["Java", "Redis"])),
];

describe("normalizeUserSkills", () => {
  it("normalizes and de-duplicates raw input", () => {
    expect(normalizeUserSkills(["java", "Spring-Boot", "springboot"]).sort()).toEqual([
      "Java",
      "Spring Boot",
    ]);
  });
});

describe("computeMatch", () => {
  it("returns null for an unknown role", () => {
    expect(computeMatch(market, { roleSlug: "nope", skills: [] })).toBeNull();
  });

  it("scores a well-matched profile highly", () => {
    const result = computeMatch(market, {
      roleSlug: "java-backend",
      skills: ["Java", "Spring Boot", "SQL", "Git"],
    })!;
    expect(result.score).toBeGreaterThan(70);
    expect(result.roleName).toBe("Java Backend Developer");
  });

  it("scores a weak profile lower than a strong one", () => {
    const weak = computeMatch(market, { roleSlug: "java-backend", skills: ["Java"] })!;
    const strong = computeMatch(market, {
      roleSlug: "java-backend",
      skills: ["Java", "Spring Boot", "SQL", "Git", "Docker"],
    })!;
    expect(strong.score).toBeGreaterThan(weak.score);
  });

  it("classifies high-demand held skills as strong", () => {
    const result = computeMatch(market, {
      roleSlug: "java-backend",
      skills: ["Java", "Spring Boot"],
    })!;
    for (const s of result.strong) {
      const row = result.breakdown.find((b) => b.skill === s)!;
      expect(row.demand).toBeGreaterThanOrEqual(HIGH_DEMAND);
    }
    expect(result.strong).toContain("Java");
  });

  it("surfaces missing high-demand skills as high-priority gaps", () => {
    const result = computeMatch(market, {
      roleSlug: "java-backend",
      skills: ["Java"],
    })!;
    const gapSkills = result.gaps.map((g) => g.skill);
    expect(gapSkills).toContain("Spring Boot");
    const springGap = result.gaps.find((g) => g.skill === "Spring Boot")!;
    expect(springGap.priority).toBe("high");
    expect(springGap.reason).toContain("Spring Boot");
  });

  it("orders the learning path by priority score", () => {
    const result = computeMatch(market, { roleSlug: "java-backend", skills: ["Java"] })!;
    const scores = result.learningPath.map((g) => g.priorityScore);
    const sorted = [...scores].sort((a, b) => b - a);
    expect(scores).toEqual(sorted);
  });

  it("lists transferable skills not relevant to the role as additional", () => {
    const result = computeMatch(market, {
      roleSlug: "java-backend",
      skills: ["Java", "Photoshop" as string, "TensorFlow"],
    })!;
    // TensorFlow is a real skill but not part of this java market -> additional.
    expect(result.additionalSkills).toContain("TensorFlow");
  });

  it("gives 0 to an empty skill set and 100 to full coverage", () => {
    const empty = computeMatch(market, { roleSlug: "java-backend", skills: [] })!;
    expect(empty.score).toBe(0);
    const allSkills = [...new Set(market.flatMap((p) => p.skills))];
    const full = computeMatch(market, { roleSlug: "java-backend", skills: allSkills })!;
    expect(full.score).toBe(100);
  });
});
