/**
 * SkillScope — Role classification.
 * -------------------------------------------------------------
 * Real postings don't carry a `role_category`. `classifyRole` infers
 * one from the job title (primary signal) with the extracted skills
 * as a tie-breaker. Deterministic and rule-based — every mapping is
 * inspectable. Returns null when nothing matches confidently, so the
 * importer can drop non-tech / unclassifiable postings.
 */

import { ROLE_SLUGS } from "./roles";

interface RoleRule {
  slug: string;
  /** Title keywords (lowercased). Any match scores the role. */
  titleKeywords: string[];
  /** Skills that nudge toward this role when titles are ambiguous. */
  skillHints: string[];
}

// Ordered by specificity — more specific roles first.
const RULES: RoleRule[] = [
  { slug: "ml-engineer", titleKeywords: ["machine learning engineer", "ml engineer", "mlops", "ai engineer"], skillHints: ["PyTorch", "TensorFlow", "Deep Learning"] },
  { slug: "data-scientist", titleKeywords: ["data scientist", "data science", "research scientist"], skillHints: ["Machine Learning", "Statistics", "Pandas"] },
  { slug: "data-analyst", titleKeywords: ["data analyst", "business analyst", "bi analyst", "analytics"], skillHints: ["Excel", "Power BI", "Tableau", "SQL"] },
  { slug: "devops", titleKeywords: ["devops", "site reliability", "sre", "cloud engineer", "platform engineer", "infrastructure"], skillHints: ["Kubernetes", "Docker", "AWS", "CI/CD"] },
  { slug: "frontend", titleKeywords: ["frontend", "front end", "front-end", "ui engineer", "ui developer", "web designer"], skillHints: ["React", "CSS", "HTML", "Angular"] },
  { slug: "full-stack", titleKeywords: ["full stack", "full-stack", "fullstack", "mern", "mean"], skillHints: ["React", "Node.js", "Express"] },
  { slug: "java-backend", titleKeywords: ["java", "spring", "backend java"], skillHints: ["Spring Boot", "Java"] },
  { slug: "python-developer", titleKeywords: ["python", "django", "flask developer"], skillHints: ["Django", "Flask", "FastAPI"] },
  { slug: "software-developer", titleKeywords: ["software engineer", "software developer", "sde", "backend", "back end", "back-end", "developer", "programmer", "engineer"], skillHints: ["Data Structures", "Algorithms", "OOP"] },
];

const KNOWN = new Set(ROLE_SLUGS);

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole-word keyword test so "java" doesn't match "javascript". */
function titleHasKeyword(title: string, keyword: string): boolean {
  return new RegExp(`\\b${escapeRegExp(keyword)}\\b`, "i").test(title);
}

/**
 * Classify by title, checking rules in SPECIFICITY ORDER (most
 * specific first) and returning the first whose title keyword matches.
 * If no title keyword matches, fall back to the best skill-hint score.
 * Returns null when nothing is confident enough.
 */
export function classifyRole(title: string, skills: string[] = []): string | null {
  const t = title ?? "";

  for (const rule of RULES) {
    if (!KNOWN.has(rule.slug)) continue;
    if (rule.titleKeywords.some((kw) => titleHasKeyword(t, kw))) {
      return rule.slug;
    }
  }

  // Title gave nothing — infer from skills.
  const skillSet = new Set(skills);
  let best: { slug: string; score: number } | null = null;
  for (const rule of RULES) {
    if (!KNOWN.has(rule.slug)) continue;
    let score = 0;
    for (const hint of rule.skillHints) if (skillSet.has(hint)) score += 1;
    if (score > 0 && (!best || score > best.score)) best = { slug: rule.slug, score };
  }
  return best?.slug ?? null;
}
