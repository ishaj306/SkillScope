/**
 * SkillScope — Controlled Skill Taxonomy
 * -------------------------------------------------------------
 * Single source of truth for skills. Stored separately from
 * application logic so new skills can be added without touching
 * analysis code. Each skill has a canonical name, a category, and
 * a list of aliases used to normalize raw, inconsistent job-posting
 * text (e.g. "springboot", "Spring-Boot" -> "Spring Boot").
 *
 * To add a skill: append an entry here. To add an alias: extend the
 * `aliases` array. Everything downstream (cleaning, analysis,
 * matching) reads from this file.
 *
 * The DATA lives in `skills.data.json` so both this typed module and
 * the offline Node ingestion scripts share one source of truth.
 */

import skillsData from "./skills.data.json";

export type SkillCategory =
  | "Programming"
  | "Backend"
  | "Frontend"
  | "Database"
  | "DevOps / Cloud"
  | "Data / AI"
  | "Software Engineering"
  | "AI / GenAI";

export interface SkillDefinition {
  /** Canonical, display-ready name. Unique across the taxonomy. */
  name: string;
  category: SkillCategory;
  /** Lowercased alternate spellings/abbreviations found in raw data. */
  aliases: string[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  "Programming",
  "Backend",
  "Frontend",
  "Database",
  "DevOps / Cloud",
  "Data / AI",
  "Software Engineering",
  "AI / GenAI",
];

export const SKILLS: SkillDefinition[] = skillsData as SkillDefinition[];

// -------- Derived lookups (built once at module load) --------

/** All canonical skill names. */
export const SKILL_NAMES: string[] = SKILLS.map((s) => s.name);

const NAME_TO_SKILL = new Map<string, SkillDefinition>(
  SKILLS.map((s) => [s.name, s]),
);

/**
 * alias/canonical (lowercased) -> canonical name.
 * Includes the canonical name itself as a match key.
 */
const ALIAS_TO_CANONICAL = new Map<string, string>();
for (const skill of SKILLS) {
  ALIAS_TO_CANONICAL.set(skill.name.toLowerCase(), skill.name);
  for (const alias of skill.aliases) {
    ALIAS_TO_CANONICAL.set(alias.toLowerCase(), skill.name);
  }
}

/** Look up the definition for a canonical skill name. */
export function getSkill(name: string): SkillDefinition | undefined {
  return NAME_TO_SKILL.get(name);
}

/** Get the category for a canonical skill name. */
export function getSkillCategory(name: string): SkillCategory | undefined {
  return NAME_TO_SKILL.get(name)?.category;
}

/**
 * Normalize a raw skill token to its canonical taxonomy name.
 * Returns undefined if the token is not a recognized skill.
 */
export function normalizeSkill(raw: string): string | undefined {
  if (!raw) return undefined;
  const key = raw.trim().toLowerCase();
  return ALIAS_TO_CANONICAL.get(key);
}

/** Skills grouped by category, in taxonomy order. */
export function skillsByCategory(): Record<SkillCategory, string[]> {
  const grouped = {} as Record<SkillCategory, string[]>;
  for (const cat of SKILL_CATEGORIES) grouped[cat] = [];
  for (const skill of SKILLS) grouped[skill.category].push(skill.name);
  return grouped;
}
