/**
 * SkillScope — Shared offline ingestion core.
 * ============================================================
 * Reused by every real-data importer (Arbeitnow, Adzuna, ATS).
 * Turns a normalized raw posting into a cleaned `JobPosting`, then
 * writes the processed dataset + metadata the app consumes.
 *
 * Skill DATA is read from lib/skills/skills.data.json — the SAME file
 * the TypeScript app uses — so extraction can never drift from the
 * taxonomy. Location aliases and role rules mirror the TS modules
 * (lib/data/locations.ts, lib/skills/role-classify.ts); keep them in
 * sync when you extend those.
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

// ---- Skill taxonomy (shared JSON) -> boundary-aware matchers ------
const SKILLS = JSON.parse(
  readFileSync(join(ROOT, "lib/skills/skills.data.json"), "utf8"),
);
const BOUNDARY = "[a-z0-9+#]";
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const COMPILED = SKILLS.map((skill) => ({
  name: skill.name,
  patterns: [skill.name, ...skill.aliases].map(
    (a) => new RegExp(`(?<!${BOUNDARY})${escapeRe(a.toLowerCase())}(?!${BOUNDARY})`, "i"),
  ),
}));

export function extractSkills(text) {
  if (!text) return [];
  const hay = String(text).toLowerCase();
  const found = new Set();
  for (const s of COMPILED) if (s.patterns.some((re) => re.test(hay))) found.add(s.name);
  return [...found].sort();
}

// ---- Location normalization (mirrors lib/data/locations.ts) -------
const LOCATION_ALIASES = {
  bangalore: "Bengaluru", bengaluru: "Bengaluru", blr: "Bengaluru",
  pune: "Pune", hyderabad: "Hyderabad", hyd: "Hyderabad",
  mumbai: "Mumbai", bombay: "Mumbai", "navi mumbai": "Mumbai",
  delhi: "Delhi NCR", "new delhi": "Delhi NCR", "delhi ncr": "Delhi NCR",
  gurgaon: "Delhi NCR", gurugram: "Delhi NCR", noida: "Delhi NCR",
  chennai: "Chennai", madras: "Chennai",
  remote: "Remote", "work from home": "Remote", wfh: "Remote", anywhere: "Remote",
};
export function normalizeLocation(raw) {
  if (!raw) return undefined;
  const text = String(raw).toLowerCase();
  // Exact alias, else substring scan (raw locations are messy: "Pune, India").
  if (LOCATION_ALIASES[text.trim()]) return LOCATION_ALIASES[text.trim()];
  for (const [alias, canonical] of Object.entries(LOCATION_ALIASES)) {
    if (text.includes(alias)) return canonical;
  }
  return undefined;
}

// ---- Role classification (mirrors lib/skills/role-classify.ts) ----
const ROLE_RULES = [
  { slug: "ml-engineer", kw: ["machine learning engineer", "ml engineer", "mlops", "ai engineer"], hints: ["PyTorch", "TensorFlow", "Deep Learning"] },
  { slug: "data-scientist", kw: ["data scientist", "data science", "research scientist"], hints: ["Machine Learning", "Statistics", "Pandas"] },
  { slug: "data-analyst", kw: ["data analyst", "business analyst", "bi analyst", "analytics"], hints: ["Excel", "Power BI", "Tableau", "SQL"] },
  { slug: "devops", kw: ["devops", "site reliability", "sre", "cloud engineer", "platform engineer", "infrastructure"], hints: ["Kubernetes", "Docker", "AWS", "CI/CD"] },
  { slug: "frontend", kw: ["frontend", "front end", "front-end", "ui engineer", "ui developer"], hints: ["React", "CSS", "HTML", "Angular"] },
  { slug: "full-stack", kw: ["full stack", "full-stack", "fullstack", "mern", "mean"], hints: ["React", "Node.js", "Express"] },
  { slug: "java-backend", kw: ["java", "spring"], hints: ["Spring Boot", "Java"] },
  { slug: "python-developer", kw: ["python", "django", "flask"], hints: ["Django", "Flask", "FastAPI"] },
  { slug: "software-developer", kw: ["software engineer", "software developer", "sde", "backend", "back end", "back-end", "developer", "programmer", "engineer"], hints: ["Data Structures", "Algorithms", "OOP"] },
];
function titleHasKeyword(title, keyword) {
  return new RegExp(`\\b${escapeRe(keyword)}\\b`, "i").test(title);
}
export function classifyRole(title, skills = []) {
  const t = String(title ?? "");
  // Specificity order: first rule with a matching title keyword wins.
  for (const r of ROLE_RULES) {
    if (r.kw.some((kw) => titleHasKeyword(t, kw))) return r.slug;
  }
  // Fall back to skill hints.
  const set = new Set(skills);
  let best = null;
  for (const r of ROLE_RULES) {
    let score = 0;
    for (const h of r.hints) if (set.has(h)) score += 1;
    if (score > 0 && (!best || score > best.score)) best = { slug: r.slug, score };
  }
  return best ? best.slug : null;
}

// ---- Field normalizers --------------------------------------------
export function stripHtml(input) {
  if (!input) return "";
  return String(input)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&#39;/gi, "'").replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}
export function normalizeWorkMode(raw, location) {
  const text = `${raw ?? ""} ${location ?? ""}`.toLowerCase();
  if (/remote|work from home|wfh|anywhere/.test(text)) return "Remote";
  if (/hybrid/.test(text)) return "Hybrid";
  return "On-site";
}
export function normalizeDate(raw) {
  if (!raw) return null;
  let d;
  if (raw instanceof Date) {
    d = raw;
  } else if (typeof raw === "number") {
    // Distinguish unix seconds (~1e9) from milliseconds (~1e12).
    d = new Date(raw < 1e11 ? raw * 1000 : raw);
  } else {
    d = new Date(raw);
  }
  if (Number.isNaN(d.getTime())) return null;
  // Reject implausible dates (bad/garbage timestamps).
  const year = d.getUTCFullYear();
  if (year < 2000 || year > 2100) return null;
  return d.toISOString().slice(0, 10);
}
/** Monthly INR sanity bounds. Returns null if implausible. */
export function plausibleSalary(v) {
  return typeof v === "number" && v >= 3000 && v <= 300000 ? Math.round(v) : null;
}
/** Drop senior/lead roles — SkillScope targets internships/entry-level. */
export function isEntryLevel(title) {
  return !/\b(senior|sr\.?|lead|principal|staff|manager|head|director|architect|iii|iv)\b/i.test(
    String(title ?? ""),
  );
}

/**
 * Build one cleaned JobPosting from a normalized raw record, or null
 * if it should be dropped (non-tech, unclassifiable, no skills, not
 * entry-level, or no usable location).
 *
 * raw: { id, title, company, location, description, salaryMin,
 *        salaryMax, workMode, postedDate, source, url }
 */
export function buildPosting(raw) {
  const title = stripHtml(raw.title);
  if (!title || !isEntryLevel(title)) return null;

  // Extract from the FULL description so nothing (incl. AI skills) is
  // missed; store a truncated preview for display.
  const fullDescription = stripHtml(raw.description);
  const description = fullDescription.slice(0, 600);
  const skills = extractSkills(`${title} • ${fullDescription}`);
  if (skills.length === 0) return null;

  const role = classifyRole(title, skills);
  if (!role) return null;

  const workMode = normalizeWorkMode(raw.workMode, raw.location);
  let location = normalizeLocation(raw.location);
  if (!location) location = workMode === "Remote" ? "Remote" : undefined;
  if (!location) return null; // outside tracked Indian cities

  const salary_min = plausibleSalary(raw.salaryMin);
  const salary_max = plausibleSalary(raw.salaryMax);

  return {
    id: String(raw.id),
    job_title: title.slice(0, 120),
    company: stripHtml(raw.company) || "Unknown",
    location,
    work_mode: workMode,
    salary_min,
    salary_max: salary_max ?? salary_min,
    currency: "INR",
    experience: 0,
    education: raw.education ? stripHtml(raw.education) : "Not specified",
    description: description || `${title} at ${raw.company ?? "a company"}.`,
    skills,
    posted_date: normalizeDate(raw.postedDate) ?? new Date().toISOString().slice(0, 10),
    source: raw.source ?? "Imported",
    role_category: role,
  };
}

/** Remove duplicate postings (by id, then company/role/location/title). */
export function deduplicate(postings) {
  const seenId = new Set();
  const seenKey = new Set();
  const out = [];
  for (const p of postings) {
    if (!p) continue;
    if (seenId.has(p.id)) continue;
    const key = `${p.company}|${p.role_category}|${p.location}|${p.job_title}`.toLowerCase();
    if (seenKey.has(key)) continue;
    seenId.add(p.id);
    seenKey.add(key);
    out.push(p);
  }
  return out;
}

/** Write processed dataset + metadata and print a summary. */
export function writeDataset(rawPostings, { source, note }) {
  const postings = deduplicate(rawPostings).sort((a, b) =>
    a.posted_date.localeCompare(b.posted_date),
  );
  if (postings.length === 0) {
    console.error("No postings survived cleaning/classification. Nothing written.");
    process.exit(1);
  }

  const skills = new Set();
  const locations = new Set();
  postings.forEach((p) => {
    p.skills.forEach((s) => skills.add(s));
    locations.add(p.location);
  });
  const roles = new Set(postings.map((p) => p.role_category));
  const dates = postings.map((p) => p.posted_date).sort();

  const metadata = {
    generatedAt: new Date().toISOString(),
    isDemo: false,
    source,
    totalPostings: postings.length,
    roles: roles.size,
    skillsTracked: skills.size,
    locations: locations.size,
    dateRange: { start: dates[0], end: dates[dates.length - 1] },
    note: note ?? `Imported from ${source}. Cleaned and skill-extracted by SkillScope.`,
  };

  mkdirSync(join(ROOT, "data/processed"), { recursive: true });
  mkdirSync(join(ROOT, "data/metadata"), { recursive: true });
  writeFileSync(join(ROOT, "data/processed/postings.json"), JSON.stringify(postings, null, 2) + "\n");
  writeFileSync(join(ROOT, "data/metadata/dataset.json"), JSON.stringify(metadata, null, 2) + "\n");

  console.log(`\n✓ Wrote ${postings.length} real postings from ${source}.`);
  console.log(`  Roles: ${roles.size} · Skills: ${skills.size} · Locations: ${locations.size}`);
  console.log(`  Date range: ${metadata.dateRange.start} -> ${metadata.dateRange.end}`);
  console.log("  Next: npm run data:validate && npm run build");
}

export { ROOT };
