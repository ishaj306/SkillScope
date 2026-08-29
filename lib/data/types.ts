/**
 * SkillScope — Core data types shared across the app.
 */

export type WorkMode = "On-site" | "Hybrid" | "Remote";

/** A single cleaned job/internship posting. */
export interface JobPosting {
  id: string;
  job_title: string;
  company: string;
  location: string;
  work_mode: WorkMode;
  /** Monthly stipend/salary in INR. Null when the posting omitted it. */
  salary_min: number | null;
  salary_max: number | null;
  currency: "INR";
  /** Experience in years (0 for internships / entry-level). */
  experience: number;
  education: string;
  /** Short description text (demo data — clearly synthetic). */
  description: string;
  /** Normalized, canonical skill names (from the taxonomy). */
  skills: string[];
  /** ISO date string, YYYY-MM-DD. */
  posted_date: string;
  source: string;
  /** Canonical role slug (see lib/skills/roles.ts). */
  role_category: string;
}

/** Metadata describing the dataset, generated alongside it. */
export interface DatasetMetadata {
  generatedAt: string;
  /** true for the synthetic demo set, false for imported real data. */
  isDemo: boolean;
  /** Human-readable provenance, e.g. "Synthetic demo" or "Arbeitnow API". */
  source: string;
  totalPostings: number;
  roles: number;
  skillsTracked: number;
  locations: number;
  dateRange: { start: string; end: string };
  /** Present only for the deterministic demo generator. */
  seed?: number;
  note: string;
}
