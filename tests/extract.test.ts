import { describe, it, expect } from "vitest";
import { extractSkills, extractSkillsFrom } from "@/lib/skills/extract";
import { classifyRole } from "@/lib/skills/role-classify";

describe("skill extraction", () => {
  it("pulls canonical skills out of free text", () => {
    const text =
      "We need a backend intern with Java, Spring Boot and REST APIs. Experience with SQL and Git is a plus.";
    const skills = extractSkills(text);
    expect(skills).toEqual(
      expect.arrayContaining(["Java", "Spring Boot", "REST API", "SQL", "Git"]),
    );
  });

  it("respects token boundaries (no false positives)", () => {
    // "java" must NOT be extracted from "javascript".
    expect(extractSkills("Strong JavaScript skills")).toEqual(["JavaScript"]);
    expect(extractSkills("Strong JavaScript skills")).not.toContain("Java");
    // "sql" must NOT be extracted from "mysql".
    const s = extractSkills("We use MySQL in production");
    expect(s).toContain("MySQL");
    expect(s).not.toContain("SQL");
    // "git" must NOT match inside "github" incorrectly — but github maps to Git.
    expect(extractSkills("push to github")).toContain("Git");
  });

  it("matches aliases and symbol-containing skills", () => {
    expect(extractSkills("Experience with springboot and postgres")).toEqual(
      expect.arrayContaining(["Spring Boot", "PostgreSQL"]),
    );
    expect(extractSkills("Proficient in C++ and Node.js")).toEqual(
      expect.arrayContaining(["C++", "Node.js"]),
    );
    expect(extractSkills("CI/CD pipelines with k8s")).toEqual(
      expect.arrayContaining(["CI/CD", "Kubernetes"]),
    );
  });

  it("returns empty for text with no known skills", () => {
    expect(extractSkills("We are hiring a friendly office manager.")).toEqual([]);
    expect(extractSkills("")).toEqual([]);
  });

  it("merges explicit tags with description text", () => {
    const skills = extractSkillsFrom("Backend role using Django.", ["Docker", "AWS"]);
    expect(skills).toEqual(expect.arrayContaining(["Django", "Docker", "AWS"]));
  });
});

describe("role classification", () => {
  it("classifies by title keywords", () => {
    expect(classifyRole("Full Stack Developer Intern", ["React", "Node.js"])).toBe("full-stack");
    expect(classifyRole("Data Analyst", ["SQL", "Excel"])).toBe("data-analyst");
    expect(classifyRole("Frontend Engineer", ["React"])).toBe("frontend");
    expect(classifyRole("DevOps Engineer", ["Docker"])).toBe("devops");
  });

  it("prefers more specific roles over generic ones", () => {
    // "Machine Learning Engineer" should beat generic "engineer".
    expect(classifyRole("Machine Learning Engineer", ["PyTorch"])).toBe("ml-engineer");
    // "Java Developer" should map to java-backend, not generic software-developer.
    expect(classifyRole("Java Developer", ["Spring Boot"])).toBe("java-backend");
  });

  it("falls back to software-developer for generic engineering titles", () => {
    expect(classifyRole("Software Engineer", ["Data Structures"])).toBe("software-developer");
  });

  it("returns null for non-tech / unclassifiable titles", () => {
    expect(classifyRole("Marketing Associate", [])).toBeNull();
    expect(classifyRole("", [])).toBeNull();
  });
});
