/**
 * SkillScope — Foundations model
 * -------------------------------------------------------------
 * The "AI Advantage" thesis: AI multiplies fundamentals, it does not
 * replace them. This file encodes the foundational skills that make
 * AI tools genuinely useful.
 *
 * A fundamental is a piece of durable understanding. Some map to a
 * taxonomy skill that appears in job postings (`marketSkill`), so we
 * can show REAL demand for it; others are conceptual (Linear Algebra,
 * Operating Systems) and are marked as knowledge, not line-items —
 * we never invent demand numbers for those.
 */

export type FoundationGroup =
  | "Programming"
  | "CS Fundamentals"
  | "Software Engineering"
  | "Data"
  | "AI/ML Math";

export interface Foundation {
  name: string;
  group: FoundationGroup;
  /** Canonical taxonomy skill whose market demand represents this
   *  foundation, when one exists. Undefined = conceptual only. */
  marketSkill?: string;
  blurb: string;
}

export const FOUNDATIONS: Foundation[] = [
  // Programming
  { name: "Programming", group: "Programming", marketSkill: "Python", blurb: "Variables, control flow, functions — the ability to express logic." },
  { name: "OOP", group: "Programming", marketSkill: "OOP", blurb: "Modelling problems as objects and responsibilities." },
  { name: "Debugging", group: "Programming", blurb: "Reading errors and reasoning about why code behaves as it does." },

  // CS Fundamentals
  { name: "Data Structures", group: "CS Fundamentals", marketSkill: "Data Structures", blurb: "Choosing the right structure for the data and access pattern." },
  { name: "Algorithms", group: "CS Fundamentals", marketSkill: "Algorithms", blurb: "Complexity, trade-offs, and correctness of approaches." },
  { name: "Operating Systems", group: "CS Fundamentals", blurb: "Processes, memory, concurrency — how software actually runs." },
  { name: "Computer Networks", group: "CS Fundamentals", blurb: "How systems talk: protocols, latency, reliability." },
  { name: "Databases", group: "CS Fundamentals", marketSkill: "SQL", blurb: "Modelling, querying and reasoning about persistent data." },

  // Software Engineering
  { name: "Version Control", group: "Software Engineering", marketSkill: "Git", blurb: "Tracking, reviewing and collaborating on change safely." },
  { name: "Testing", group: "Software Engineering", marketSkill: "Testing", blurb: "Knowing whether code — including AI-generated code — is correct." },
  { name: "APIs", group: "Software Engineering", marketSkill: "REST API", blurb: "Designing and consuming the interfaces AI systems are built on." },
  { name: "System Design", group: "Software Engineering", marketSkill: "System Design", blurb: "Choosing architectures — a judgement AI can suggest but not own." },

  // Data
  { name: "SQL", group: "Data", marketSkill: "SQL", blurb: "The lingua franca of data access and analysis." },
  { name: "Statistics", group: "Data", marketSkill: "Statistics", blurb: "Knowing whether an analysis or model result is actually valid." },
  { name: "Data Cleaning", group: "Data", blurb: "Real-world data is messy; understanding it precedes trusting it." },
  { name: "Data Modeling", group: "Data", blurb: "Structuring information so systems and models can use it." },

  // AI/ML Math
  { name: "Probability", group: "AI/ML Math", blurb: "The language of uncertainty that ML models speak." },
  { name: "Linear Algebra", group: "AI/ML Math", blurb: "Vectors and matrices — the math under embeddings and models." },
  { name: "Feature Engineering", group: "AI/ML Math", blurb: "Turning raw data into signal a model can learn from." },
];

export const FOUNDATION_GROUPS: FoundationGroup[] = [
  "Programming",
  "CS Fundamentals",
  "Software Engineering",
  "Data",
  "AI/ML Math",
];

const NAME_TO_FOUNDATION = new Map(FOUNDATIONS.map((f) => [f.name, f]));

export function getFoundation(name: string): Foundation | undefined {
  return NAME_TO_FOUNDATION.get(name);
}

/** Foundations that DO appear in job postings (have a market skill). */
export const MARKET_FOUNDATIONS = FOUNDATIONS.filter((f) => f.marketSkill);

/** Set of taxonomy skill names that represent a foundation. */
export const FOUNDATION_MARKET_SKILLS = new Set(
  MARKET_FOUNDATIONS.map((f) => f.marketSkill as string),
);

export function isFoundationSkill(skillName: string): boolean {
  return FOUNDATION_MARKET_SKILLS.has(skillName);
}
