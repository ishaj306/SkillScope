import { describe, it, expect } from "vitest";
import type { JobPosting } from "@/lib/data/types";
import { skillDemand, categoryDemand } from "@/lib/analysis/frequency";
import { skillPairs, relatedSkills } from "@/lib/analysis/cooccurrence";
import { skillTrends } from "@/lib/analysis/trends";
import { applyFilter } from "@/lib/analysis/filters";

function posting(overrides: Partial<JobPosting>): JobPosting {
  return {
    id: Math.random().toString(36).slice(2),
    job_title: "Intern",
    company: "Demo",
    location: "Pune",
    work_mode: "Hybrid",
    salary_min: null,
    salary_max: null,
    currency: "INR",
    experience: 0,
    education: "B.Tech",
    description: "demo posting description here",
    skills: [],
    posted_date: "2025-01-01",
    source: "S",
    role_category: "java-backend",
    ...overrides,
  };
}

describe("skill demand", () => {
  const postings = [
    posting({ skills: ["Java", "SQL"] }),
    posting({ skills: ["Java", "Git"] }),
    posting({ skills: ["Java", "SQL", "Docker"] }),
    posting({ skills: ["Python"] }),
  ];

  it("ranks skills by frequency with correct percentages", () => {
    const demand = skillDemand(postings);
    expect(demand[0]).toMatchObject({ skill: "Java", count: 3, demand: 75 });
    const sql = demand.find((d) => d.skill === "SQL");
    expect(sql).toMatchObject({ count: 2, demand: 50 });
  });

  it("attaches the correct category", () => {
    const demand = skillDemand(postings);
    expect(demand.find((d) => d.skill === "Docker")?.category).toBe("DevOps / Cloud");
  });

  it("categoryDemand counts each category once per posting", () => {
    const cats = categoryDemand([posting({ skills: ["Java", "Python"] })]);
    // Java and Python are both Programming -> counted once.
    expect(cats.find((c) => c.category === "Programming")?.count).toBe(1);
  });
});

describe("co-occurrence", () => {
  const postings = [
    posting({ skills: ["Spring Boot", "REST API", "SQL"] }),
    posting({ skills: ["Spring Boot", "REST API"] }),
    posting({ skills: ["Spring Boot", "SQL"] }),
  ];

  it("finds the strongest skill pair", () => {
    const pairs = skillPairs(postings, 5);
    expect(pairs[0].count).toBe(2);
    expect([pairs[0].a, pairs[0].b].sort()).toEqual(["REST API", "Spring Boot"]);
  });

  it("relatedSkills ranks partners of a target skill", () => {
    const related = relatedSkills(postings, "Spring Boot", 5);
    expect(related[0].skill).toMatch(/REST API|SQL/);
    expect(related[0].share).toBeGreaterThan(0);
  });
});

describe("trends", () => {
  it("detects an increasing skill across periods", () => {
    const postings = [
      posting({ posted_date: "2024-02-01", skills: ["Java"] }),
      posting({ posted_date: "2024-03-01", skills: ["Java"] }),
      posting({ posted_date: "2026-02-01", skills: ["Java", "Docker"] }),
      posting({ posted_date: "2026-03-01", skills: ["Java", "Docker"] }),
    ];
    const { series } = skillTrends(postings, ["Docker"]);
    expect(series[0].direction).toBe("increasing");
    expect(series[0].change).toBeGreaterThan(0);
  });
});

describe("filters", () => {
  const postings = [
    posting({ role_category: "java-backend", location: "Pune", experience: 0 }),
    posting({ role_category: "frontend", location: "Pune", experience: 1 }),
    posting({ role_category: "java-backend", location: "Bengaluru", experience: 2 }),
  ];

  it("filters by role and location", () => {
    expect(applyFilter(postings, { role: "java-backend" })).toHaveLength(2);
    expect(applyFilter(postings, { location: "Pune" })).toHaveLength(2);
    expect(applyFilter(postings, { role: "java-backend", location: "Pune" })).toHaveLength(1);
  });

  it("filters by experience bounds and required skills", () => {
    expect(applyFilter(postings, { maxExperience: 0 })).toHaveLength(1);
    const withSkill = [posting({ skills: ["Java", "SQL"] }), posting({ skills: ["Java"] })];
    expect(applyFilter(withSkill, { requiredSkills: ["SQL"] })).toHaveLength(1);
  });
});
