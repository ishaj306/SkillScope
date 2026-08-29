import { describe, it, expect } from "vitest";
import { POSTINGS, METADATA } from "@/lib/data/dataset";
import { normalizeSkill } from "@/lib/skills/taxonomy";
import { ROLE_SLUGS } from "@/lib/skills/roles";
import { LOCATIONS } from "@/lib/data/locations";
import { marketOverview } from "@/lib/analysis/overview";

// Integration tests against the COMMITTED dataset. These assert
// structural invariants that must hold whether the committed data is
// the synthetic demo set or a real imported one (Adzuna/ATS/Arbeitnow),
// so switching data sources never silently breaks the app.
describe("committed dataset integrity", () => {
  it("is non-empty with unique ids and consistent metadata", () => {
    expect(POSTINGS.length).toBeGreaterThan(0);
    const ids = new Set(POSTINGS.map((p) => p.id));
    expect(ids.size).toBe(POSTINGS.length);
    expect(METADATA.totalPostings).toBe(POSTINGS.length);
    expect(typeof METADATA.isDemo).toBe("boolean");
    expect(METADATA.source).toBeTruthy();
  });

  it("only contains canonical skills from the taxonomy", () => {
    for (const p of POSTINGS) {
      for (const skill of p.skills) {
        expect(normalizeSkill(skill)).toBe(skill);
      }
    }
  });

  it("only contains known roles and locations", () => {
    for (const p of POSTINGS) {
      expect(ROLE_SLUGS).toContain(p.role_category);
      expect(LOCATIONS).toContain(p.location);
    }
  });

  it("every posting lists at least one skill", () => {
    expect(POSTINGS.every((p) => p.skills.length > 0)).toBe(true);
  });

  it("salary ranges are ordered when present", () => {
    for (const p of POSTINGS) {
      if (p.salary_min != null && p.salary_max != null) {
        expect(p.salary_min).toBeLessThanOrEqual(p.salary_max);
      }
    }
  });

  it("marketOverview reports consistent aggregates", () => {
    const o = marketOverview(POSTINGS);
    expect(o.totalPostings).toBe(POSTINGS.length);
    // Roles present must be a non-empty subset of the known roles.
    expect(o.rolesAnalyzed).toBeGreaterThan(0);
    expect(o.rolesAnalyzed).toBeLessThanOrEqual(ROLE_SLUGS.length);
    expect(o.skillsTracked).toBeGreaterThan(0);
    expect(o.locationsAnalyzed).toBeGreaterThan(0);
  });
});
