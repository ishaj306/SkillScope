import { describe, it, expect } from "vitest";
import { predictSalary, SALARY_MODEL } from "@/lib/ml/salary-model";

describe("salary model artifact", () => {
  it("is a well-formed ridge regression artifact", () => {
    expect(SALARY_MODEL.model).toBe("ridge-linear-regression");
    expect(SALARY_MODEL.featureNames.length).toBe(SALARY_MODEL.weights.length);
    expect(SALARY_MODEL.featureNames[0]).toBe("bias");
    // R² can be negative on noisy real data — just assert it's a valid metric.
    expect(Number.isFinite(SALARY_MODEL.metrics.r2)).toBe(true);
    expect(SALARY_MODEL.metrics.r2).toBeLessThanOrEqual(1);
  });
});

describe("salary prediction", () => {
  it("produces a plausible monthly estimate with an uncertainty band", () => {
    const p = predictSalary({
      role: "java-backend",
      location: "Bengaluru",
      experience: 0,
      skills: ["Java", "Spring Boot", "SQL", "Git", "Docker"],
    });
    expect(p.estimate).toBeGreaterThanOrEqual(3000);
    expect(p.estimate).toBeLessThan(300000);
    expect(p.low).toBeLessThanOrEqual(p.estimate);
    expect(p.high).toBeGreaterThanOrEqual(p.estimate);
    expect(typeof p.reliable).toBe("boolean");
  });

  it("reflects experience — more experience predicts at least as much", () => {
    const base = { role: "java-backend", location: "Pune", skills: ["Java", "Spring Boot"] };
    const junior = predictSalary({ ...base, experience: 0 });
    const senior = predictSalary({ ...base, experience: 2 });
    expect(senior.estimate).toBeGreaterThanOrEqual(junior.estimate);
  });

  it("never predicts below the sane floor", () => {
    const p = predictSalary({ role: "frontend", location: "Chennai", experience: 0, skills: [] });
    expect(p.estimate).toBeGreaterThanOrEqual(3000);
  });
});
