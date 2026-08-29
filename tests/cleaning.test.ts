import { describe, it, expect } from "vitest";
import {
  stripHtml,
  normalizeText,
  normalizeSkills,
  normalizeSalary,
  normalizeDate,
  normalizeWorkMode,
  deduplicate,
} from "@/lib/cleaning/clean";
import { normalizeLocation } from "@/lib/data/locations";
import { normalizeSkill } from "@/lib/skills/taxonomy";
import type { JobPosting } from "@/lib/data/types";

describe("skill normalization", () => {
  it("maps aliases to canonical names", () => {
    expect(normalizeSkill("springboot")).toBe("Spring Boot");
    expect(normalizeSkill("Spring-Boot")).toBe("Spring Boot");
    expect(normalizeSkill("SPRING BOOT")).toBe("Spring Boot");
    expect(normalizeSkill("postgres")).toBe("PostgreSQL");
    expect(normalizeSkill("PostgreSQL DB")).toBe("PostgreSQL");
    expect(normalizeSkill("reactjs")).toBe("React");
    expect(normalizeSkill("k8s")).toBe("Kubernetes");
  });

  it("returns undefined for unknown skills", () => {
    expect(normalizeSkill("cobol")).toBeUndefined();
    expect(normalizeSkill("")).toBeUndefined();
  });

  it("normalizes a delimited string of skills, dropping unknowns", () => {
    expect(normalizeSkills("Java, springboot; SQL / cobol")).toEqual([
      "Java",
      "SQL",
      "Spring Boot",
    ]);
  });

  it("de-duplicates skills that map to the same canonical name", () => {
    expect(normalizeSkills(["React", "reactjs", "React.js"])).toEqual(["React"]);
  });
});

describe("location normalization", () => {
  it("maps common variants", () => {
    expect(normalizeLocation("Bangalore")).toBe("Bengaluru");
    expect(normalizeLocation("gurgaon")).toBe("Delhi NCR");
    expect(normalizeLocation("Work From Home")).toBe("Remote");
    expect(normalizeLocation("Bombay")).toBe("Mumbai");
  });
  it("returns undefined for unknown locations", () => {
    expect(normalizeLocation("Atlantis")).toBeUndefined();
  });
});

describe("text cleaning", () => {
  it("strips HTML and decodes entities", () => {
    expect(stripHtml("<p>Java &amp; SQL</p>")).toContain("Java & SQL");
  });
  it("removes emojis and collapses whitespace", () => {
    expect(normalizeText("Hire   Java 🚀  dev")).toBe("Hire Java dev");
  });
});

describe("salary normalization", () => {
  it("parses currency-formatted strings", () => {
    expect(normalizeSalary("₹25,000")).toBe(25000);
    expect(normalizeSalary("25k")).toBe(25000);
    expect(normalizeSalary("30000/month")).toBe(30000);
    expect(normalizeSalary(28000)).toBe(28000);
  });
  it("rejects missing and implausible values", () => {
    expect(normalizeSalary("")).toBeNull();
    expect(normalizeSalary(null)).toBeNull();
    expect(normalizeSalary(50)).toBeNull();
    expect(normalizeSalary(5_000_000)).toBeNull();
  });
});

describe("date & work mode normalization", () => {
  it("normalizes dates to ISO", () => {
    expect(normalizeDate("2025-03-15")).toBe("2025-03-15");
    expect(normalizeDate("garbage")).toBeNull();
  });
  it("classifies work mode", () => {
    expect(normalizeWorkMode("Work from home")).toBe("Remote");
    expect(normalizeWorkMode("Hybrid role")).toBe("Hybrid");
    expect(normalizeWorkMode("in office")).toBe("On-site");
  });
});

describe("deduplication", () => {
  const base: JobPosting = {
    id: "1", job_title: "Java Backend Intern", company: "Acme",
    location: "Pune", work_mode: "Hybrid", salary_min: null, salary_max: null,
    currency: "INR", experience: 0, education: "B.Tech", description: "x".repeat(20),
    skills: ["Java"], posted_date: "2025-01-01", source: "S", role_category: "java-backend",
  };
  it("removes duplicate ids and same company/role/title", () => {
    const dupId = { ...base };
    const dupKey = { ...base, id: "2" };
    const distinct = { ...base, id: "3", company: "Other" };
    const result = deduplicate([base, dupId, dupKey, distinct]);
    expect(result.map((p) => p.id).sort()).toEqual(["1", "3"]);
  });
});
