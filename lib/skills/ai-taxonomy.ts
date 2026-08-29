/**
 * SkillScope — AI skill taxonomy & the AI↔foundation relationships.
 * -------------------------------------------------------------
 * Encodes which skills are "AI skills", which foundations power each
 * one, the high-level AI capabilities and what powers them, and how
 * relevant AI skills are per role. This is a CURATED KNOWLEDGE model
 * (a defensible recommendation layer) — the market *numbers* layered
 * on top come from the dataset, never invented here.
 */

import { getSkillCategory } from "./taxonomy";

/** Coarse family used to classify any skill for AI-advantage views. */
export type SkillFamily = "fundamental" | "engineering" | "ai" | "tool" | "other";

/** Grouping of AI skills by what kind of AI work they represent. */
export type AIGroup =
  | "Generative AI"
  | "LLM Engineering"
  | "Classic ML"
  | "MLOps"
  | "Productivity";

export interface AISkill {
  name: string;
  group: AIGroup;
  /** Foundation names (see fundamentals.ts) that make this useful. */
  foundations: string[];
  blurb: string;
}

/**
 * AI skills we reason about. Includes modern GenAI skills plus the
 * classic ML skills already in the taxonomy. `name` must match a
 * taxonomy skill so market demand is computable.
 */
export const AI_SKILLS: AISkill[] = [
  { name: "Generative AI", group: "Generative AI", foundations: ["Programming", "Statistics"], blurb: "Using foundation models to generate text, code and media." },
  { name: "LLM APIs", group: "LLM Engineering", foundations: ["APIs", "Programming"], blurb: "Calling and orchestrating large language models in real software." },
  { name: "Prompt Engineering", group: "Generative AI", foundations: ["Programming", "Data Modeling"], blurb: "Structuring inputs so a model reliably produces useful output." },
  { name: "RAG", group: "LLM Engineering", foundations: ["APIs", "Databases", "Data Modeling"], blurb: "Grounding LLMs in your own data via retrieval." },
  { name: "Embeddings", group: "LLM Engineering", foundations: ["Linear Algebra", "Statistics"], blurb: "Representing meaning as vectors for search and retrieval." },
  { name: "Vector Databases", group: "LLM Engineering", foundations: ["Databases", "Data Modeling"], blurb: "Storing and querying embeddings at scale." },
  { name: "AI Agents", group: "Generative AI", foundations: ["APIs", "System Design", "Programming"], blurb: "Letting models call tools and take multi-step actions." },
  { name: "LangChain", group: "LLM Engineering", foundations: ["Programming", "APIs"], blurb: "Frameworks for composing LLM applications." },
  { name: "Fine-tuning", group: "Classic ML", foundations: ["Statistics", "Probability", "Linear Algebra"], blurb: "Adapting a model to a specific task or domain." },
  { name: "Model Evaluation", group: "MLOps", foundations: ["Statistics", "Probability"], blurb: "Measuring whether a model is actually good — beyond vibes." },
  { name: "MLOps", group: "MLOps", foundations: ["System Design", "Testing"], blurb: "Deploying, serving and monitoring models reliably." },
  { name: "AI-assisted Coding", group: "Productivity", foundations: ["Programming", "Debugging", "Testing", "Version Control"], blurb: "Using AI coding tools well — and knowing when they're wrong." },
  { name: "Machine Learning", group: "Classic ML", foundations: ["Statistics", "Probability", "Linear Algebra", "Programming"], blurb: "Training models to learn patterns from data." },
  { name: "Deep Learning", group: "Classic ML", foundations: ["Linear Algebra", "Probability", "Programming"], blurb: "Neural networks for perception and language." },
  { name: "NLP", group: "Classic ML", foundations: ["Statistics", "Programming"], blurb: "Getting structure and meaning out of language." },
];

export const AI_SKILL_NAMES = new Set(AI_SKILLS.map((s) => s.name));
const NAME_TO_AI = new Map(AI_SKILLS.map((s) => [s.name, s]));
export function getAISkill(name: string): AISkill | undefined {
  return NAME_TO_AI.get(name);
}

/** Engineering-practice skills (distinct from pure fundamentals). */
export const ENGINEERING_SKILLS = new Set([
  "Git", "Testing", "REST API", "Docker", "CI/CD", "System Design",
  "Kubernetes", "Microservices", "Linux", "Agile",
]);

/**
 * High-level AI capabilities and the foundations that power them.
 * This is the "AI powered by fundamentals" model (spec §7).
 */
export interface AICapability {
  name: string;
  tagline: string;
  poweredBy: string[]; // foundation names
  aiSkills: string[]; // AI skill names
}

export const AI_CAPABILITIES: AICapability[] = [
  {
    name: "AI Coding",
    tagline: "Generate faster — but you still review, test and debug.",
    poweredBy: ["Programming", "OOP", "Debugging", "Version Control", "Testing"],
    aiSkills: ["AI-assisted Coding", "LLM APIs"],
  },
  {
    name: "AI Data Analysis",
    tagline: "Accelerate analysis — but you decide if it's valid.",
    poweredBy: ["SQL", "Statistics", "Programming", "Data Cleaning"],
    aiSkills: ["LLM APIs", "Prompt Engineering"],
  },
  {
    name: "AI / ML",
    tagline: "Build models — but the math tells you what's real.",
    poweredBy: ["Probability", "Statistics", "Linear Algebra", "Programming"],
    aiSkills: ["Machine Learning", "Deep Learning", "Fine-tuning", "Model Evaluation"],
  },
  {
    name: "AI Agents",
    tagline: "Automate multi-step work — grounded in solid interfaces.",
    poweredBy: ["APIs", "Programming", "System Design", "Databases"],
    aiSkills: ["AI Agents", "RAG", "LangChain", "Vector Databases"],
  },
  {
    name: "AI Security",
    tagline: "Ship AI safely — on classic security foundations.",
    poweredBy: ["Computer Networks", "Operating Systems", "System Design"],
    aiSkills: ["Model Evaluation"],
  },
];

/**
 * Per-role AI relevance (spec §8). `advantage` = AI skills worth
 * learning now for the role; `future` = emerging/forward-facing.
 * Deliberately NOT "every role needs everything".
 */
export const ROLE_AI_RELEVANCE: Record<string, { advantage: string[]; future: string[] }> = {
  "java-backend": { advantage: ["AI-assisted Coding", "LLM APIs", "RAG"], future: ["AI Agents", "Vector Databases"] },
  "python-developer": { advantage: ["AI-assisted Coding", "LLM APIs", "Prompt Engineering"], future: ["RAG", "AI Agents"] },
  "full-stack": { advantage: ["AI-assisted Coding", "LLM APIs", "RAG"], future: ["AI Agents", "Vector Databases"] },
  frontend: { advantage: ["AI-assisted Coding", "LLM APIs", "Prompt Engineering"], future: ["AI Agents"] },
  "data-analyst": { advantage: ["Prompt Engineering", "LLM APIs"], future: ["Embeddings", "RAG"] },
  "data-scientist": { advantage: ["Machine Learning", "LLM APIs", "Prompt Engineering", "Model Evaluation"], future: ["Fine-tuning", "RAG"] },
  "ml-engineer": { advantage: ["Machine Learning", "Deep Learning", "MLOps", "Fine-tuning", "Model Evaluation"], future: ["RAG", "Vector Databases", "AI Agents"] },
  devops: { advantage: ["AI-assisted Coding", "MLOps"], future: ["Model Evaluation"] },
  "software-developer": { advantage: ["AI-assisted Coding", "LLM APIs"], future: ["RAG", "AI Agents"] },
};

export function roleAIRelevance(slug: string) {
  return ROLE_AI_RELEVANCE[slug] ?? { advantage: [], future: [] };
}

/** Classify any skill into a family for AI-advantage grouping. */
export function classifyFamily(skillName: string): SkillFamily {
  if (AI_SKILL_NAMES.has(skillName)) return "ai";
  // Engineering-practice skills (Git, Testing, APIs...) are checked
  // BEFORE pure fundamentals so they aren't double-counted — several
  // are also "foundational" but belong to the engineering family here.
  if (ENGINEERING_SKILLS.has(skillName)) return "engineering";
  if (PURE_FUNDAMENTAL_SKILLS.has(skillName)) return "fundamental";
  const cat = getSkillCategory(skillName);
  if (cat === "Programming" || cat === "Data / AI") return "fundamental";
  return "other";
}

// Pure "understanding" fundamentals (excludes engineering-practice
// skills). Local copy avoids an import cycle with fundamentals.ts.
const PURE_FUNDAMENTAL_SKILLS = new Set([
  "Python", "OOP", "Data Structures", "Algorithms", "SQL", "Statistics",
]);

/**
 * The educational "AI-assisted vs foundation" pairs (spec §11).
 * Evidence-oriented, not fear-based.
 */
export const AI_VS_FOUNDATION: { task: string; aiDoes: string; youNeed: string }[] = [
  { task: "Writing code", aiDoes: "Generates a first draft fast", youNeed: "Understanding what the code does" },
  { task: "Debugging", aiDoes: "Suggests likely fixes", youNeed: "Judging whether the fix is correct" },
  { task: "Designing systems", aiDoes: "Proposes architectures", youNeed: "Choosing the right one for the constraints" },
  { task: "Analyzing data", aiDoes: "Writes the query and the chart", youNeed: "Knowing if the analysis is statistically valid" },
  { task: "Learning a topic", aiDoes: "Explains and summarizes", youNeed: "Verifying against fundamentals" },
];
