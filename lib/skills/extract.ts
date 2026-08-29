/**
 * SkillScope — Skill extraction from free text.
 * -------------------------------------------------------------
 * Real job postings embed skills inside the description rather than
 * a structured list. `extractSkills` scans text for taxonomy aliases
 * using precise token boundaries so that, e.g., "java" is not matched
 * inside "javascript" and "sql" is not matched inside "mysql".
 *
 * Boundaries treat [a-z0-9+#] as "word" characters, which lets
 * aliases like "c++" and "c#" match while still respecting boundaries.
 * "." is deliberately NOT a boundary char, so a trailing period
 * ("Django.") doesn't block a match; dotted names like "node.js"
 * still match via their own alias.
 */

import { SKILLS } from "./taxonomy";

const BOUNDARY = "[a-z0-9+#]";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

interface CompiledSkill {
  name: string;
  patterns: RegExp[];
}

// Precompile one boundary-aware regex per alias, at module load.
const COMPILED: CompiledSkill[] = SKILLS.map((skill) => ({
  name: skill.name,
  patterns: [skill.name, ...skill.aliases].map((alias) => {
    const a = escapeRegExp(alias.toLowerCase());
    return new RegExp(`(?<!${BOUNDARY})${a}(?!${BOUNDARY})`, "i");
  }),
}));

/**
 * Extract the set of canonical skills mentioned in a block of text.
 * Returns a de-duplicated, sorted array of taxonomy names.
 */
export function extractSkills(text: string): string[] {
  if (!text) return [];
  const haystack = text.toLowerCase();
  const found = new Set<string>();
  for (const skill of COMPILED) {
    if (skill.patterns.some((re) => re.test(haystack))) {
      found.add(skill.name);
    }
  }
  return [...found].sort();
}

/**
 * Extract skills from a description, optionally merging any skills a
 * posting already listed explicitly (also normalized via extraction).
 */
export function extractSkillsFrom(
  description: string,
  explicit?: string[] | string,
): string[] {
  const parts = [description];
  if (Array.isArray(explicit)) parts.push(explicit.join(" • "));
  else if (typeof explicit === "string") parts.push(explicit);
  return extractSkills(parts.join(" • "));
}
