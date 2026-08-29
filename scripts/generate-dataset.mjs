/**
 * SkillScope — Demo Dataset Generator
 * ============================================================
 * Produces a CLEARLY-LABELLED SYNTHETIC dataset of internship /
 * entry-level tech postings for the Indian market.
 *
 *   - Deterministic: a fixed seed makes output reproducible.
 *   - Realistic structure: role-specific skill distributions,
 *     location + salary variation, and genuine time trends
 *     (some skills rise, some decline across 2024 -> 2026) so the
 *     trend analysis computes real movement rather than noise.
 *
 * THIS IS DEMO DATA. Companies, salaries and postings are invented.
 * No real-world statistics are represented. See docs/data-pipeline.md.
 *
 * Output:
 *   data/processed/postings.json   (cleaned, canonical records)
 *   data/metadata/dataset.json     (dataset metadata)
 *
 * Run: npm run data:generate
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

// ------------------------------------------------------------
// Deterministic RNG (mulberry32)
// ------------------------------------------------------------
const SEED = 20260823;
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(SEED);
const rand = () => rng();
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const chance = (p) => rand() < p;
function weightedPick(entries) {
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [value, w] of entries) {
    if ((r -= w) <= 0) return value;
  }
  return entries[entries.length - 1][0];
}

// ------------------------------------------------------------
// Reference data (mirrors lib/skills/roles.ts + locations.ts).
// Kept inline so the generator has zero TypeScript import needs.
// ------------------------------------------------------------
const ROLES = [
  { slug: "java-backend", weight: 16,
    core: ["Java", "Spring Boot", "REST API", "SQL", "Git", "OOP"],
    support: ["MySQL", "PostgreSQL", "Docker", "Testing", "Microservices", "Redis", "Data Structures"] },
  { slug: "python-developer", weight: 12,
    core: ["Python", "REST API", "SQL", "Git", "Django"],
    support: ["Flask", "FastAPI", "PostgreSQL", "Docker", "Pandas", "Testing", "Linux"] },
  { slug: "full-stack", weight: 15,
    core: ["JavaScript", "React", "Node.js", "REST API", "SQL", "Git"],
    support: ["TypeScript", "Next.js", "MongoDB", "Express", "HTML", "CSS", "Docker", "PostgreSQL"] },
  { slug: "frontend", weight: 12,
    core: ["JavaScript", "React", "HTML", "CSS", "Git"],
    support: ["TypeScript", "Next.js", "Tailwind CSS", "Angular", "Vue.js", "REST API", "Testing"] },
  { slug: "data-analyst", weight: 12,
    core: ["SQL", "Excel", "Python", "Statistics", "Power BI"],
    support: ["Pandas", "Tableau", "NumPy", "MySQL", "Git"] },
  { slug: "data-scientist", weight: 8,
    core: ["Python", "Machine Learning", "Statistics", "Pandas", "SQL"],
    support: ["NumPy", "Scikit-learn", "TensorFlow", "Deep Learning", "NLP", "Git"] },
  { slug: "ml-engineer", weight: 6,
    core: ["Python", "Machine Learning", "Deep Learning", "PyTorch", "TensorFlow"],
    support: ["Docker", "AWS", "Scikit-learn", "NumPy", "Pandas", "NLP", "SQL"] },
  { slug: "devops", weight: 7,
    core: ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux"],
    support: ["Azure", "GCP", "Git", "Python", "PostgreSQL", "Testing"] },
  { slug: "software-developer", weight: 12,
    core: ["Java", "Data Structures", "Algorithms", "OOP", "Git", "SQL"],
    support: ["Python", "C++", "System Design", "Testing", "REST API", "Agile"] },
];

const LOCATIONS = [
  ["Bengaluru", 30],
  ["Pune", 18],
  ["Hyderabad", 15],
  ["Mumbai", 12],
  ["Delhi NCR", 12],
  ["Chennai", 8],
  ["Remote", 5],
];

// Invented company names — clearly synthetic, no real organizations.
const COMPANIES = [
  "NimbusStack", "DataForge Labs", "CodeHarbor", "QuantLeap", "ByteBridge",
  "Finlytic", "Meshwork Systems", "PixelPeak", "Cloudspire", "Corecraft",
  "Streamline AI", "Vertexa", "Loopwork", "Brightmesh", "Craftbyte",
  "Signalworks", "Novadesk", "Trailhead Tech", "Orbital Labs", "Keystone Digital",
  "Foundry42", "Cortexa", "Stackmint", "Hexaline", "Zephyr Systems",
];

const EDUCATION = [
  "B.Tech / B.E. (CSE/IT)",
  "BCA / B.Sc. Computer Science",
  "MCA",
  "Any graduate with relevant skills",
  "B.Tech (any branch) with strong fundamentals",
];

const SOURCES = ["Demo Source A", "Demo Source B", "Demo Source C"];

// Skills whose demand TRENDS over the time window. Value is the
// relative probability multiplier at the *end* of the window vs start.
// >1 => rising, <1 => declining. Applied smoothly by posting date.
const TREND_MULTIPLIERS = {
  Docker: 1.9,
  Kubernetes: 1.8,
  "Next.js": 2.2,
  TypeScript: 1.7,
  FastAPI: 1.8,
  "Machine Learning": 1.5,
  AWS: 1.4,
  "Tailwind CSS": 1.9,
  Angular: 0.55,
  "Vue.js": 0.7,
  jQuery: 0.4, // not in taxonomy; ignored on normalization if it slips
  // AI skills — rising sharply across the window (still lower absolute
  // demand than fundamentals, which is the point of the AI Advantage view).
  "LLM APIs": 3.0,
  RAG: 3.4,
  "AI Agents": 3.6,
  "Generative AI": 3.0,
  "Prompt Engineering": 2.6,
  "AI-assisted Coding": 2.8,
  Embeddings: 2.8,
  "Vector Databases": 3.0,
  LangChain: 3.0,
  "Fine-tuning": 2.2,
  MLOps: 1.9,
  "Model Evaluation": 1.7,
};

// AI skills each role may list — appear at LOW base rates (see buildSkills)
// and grow over time via the trend multipliers above.
const ROLE_AI = {
  "java-backend": ["AI-assisted Coding", "LLM APIs", "RAG"],
  "python-developer": ["AI-assisted Coding", "LLM APIs", "Prompt Engineering", "Machine Learning"],
  "full-stack": ["AI-assisted Coding", "LLM APIs", "RAG", "Vector Databases", "AI Agents"],
  frontend: ["AI-assisted Coding", "LLM APIs", "Generative AI"],
  "data-analyst": ["Prompt Engineering", "LLM APIs", "Generative AI"],
  "data-scientist": ["Machine Learning", "LLM APIs", "Prompt Engineering", "Model Evaluation", "Deep Learning", "NLP", "RAG"],
  "ml-engineer": ["Machine Learning", "Deep Learning", "MLOps", "Fine-tuning", "Model Evaluation", "LLM APIs", "RAG", "Embeddings", "AI Agents"],
  devops: ["AI-assisted Coding", "MLOps"],
  "software-developer": ["AI-assisted Coding", "LLM APIs"],
};

// ------------------------------------------------------------
// Date handling — window from 2024-01-01 to 2026-08-15
// ------------------------------------------------------------
const START = new Date("2024-01-01T00:00:00Z").getTime();
const END = new Date("2026-08-15T00:00:00Z").getTime();
const SPAN = END - START;

function randomDate() {
  // Skew slightly toward more recent postings (market growing).
  const skew = Math.pow(rand(), 0.8);
  const t = START + skew * SPAN;
  return new Date(t);
}
function progress(dateMs) {
  return (dateMs - START) / SPAN; // 0 at start, 1 at end
}
function trendProb(skill, baseP, dateMs) {
  const mult = TREND_MULTIPLIERS[skill];
  if (!mult) return baseP;
  const f = 1 + (mult - 1) * progress(dateMs);
  return Math.min(0.98, baseP * f);
}

// ------------------------------------------------------------
// Salary model (monthly INR). Internships lower; entry-level higher.
// Some postings omit salary (realistic missingness ~ 38%).
// ------------------------------------------------------------
const ROLE_SALARY_BASE = {
  "java-backend": 28000,
  "python-developer": 26000,
  "full-stack": 30000,
  frontend: 24000,
  "data-analyst": 22000,
  "data-scientist": 34000,
  "ml-engineer": 38000,
  devops: 32000,
  "software-developer": 27000,
};
const LOCATION_SALARY_FACTOR = {
  Bengaluru: 1.15,
  Pune: 1.0,
  Hyderabad: 1.05,
  Mumbai: 1.1,
  "Delhi NCR": 1.05,
  Chennai: 0.95,
  Remote: 1.0,
};

function makeSalary(roleSlug, location, experience, skills) {
  if (chance(0.38)) return { min: null, max: null }; // missing
  let base = ROLE_SALARY_BASE[roleSlug] * (LOCATION_SALARY_FACTOR[location] ?? 1);
  base *= 1 + experience * 0.25;
  // Cloud/ML skills nudge compensation up (association, not causation).
  const premiumSkills = ["AWS", "Kubernetes", "Machine Learning", "Deep Learning", "Docker"];
  const premiums = skills.filter((s) => premiumSkills.includes(s)).length;
  base *= 1 + premiums * 0.04;
  base *= 0.9 + rand() * 0.2; // ±10% noise
  const min = Math.round((base * 0.85) / 1000) * 1000;
  const max = Math.round((base * 1.2) / 1000) * 1000;
  return { min, max };
}

// ------------------------------------------------------------
// Skill selection for a posting
// ------------------------------------------------------------
// A few cross-cutting skills that occasionally appear in any role.
const COMMON_EXTRAS = ["Git", "SQL", "Docker", "Linux", "Agile", "Testing", "REST API"];

function buildSkills(role, dateMs) {
  const chosen = new Set();
  // Core skills: high probability, trend-adjusted.
  for (const s of role.core) {
    if (chance(trendProb(s, 0.82, dateMs))) chosen.add(s);
  }
  // Guarantee at least the top 2 core skills so postings are meaningful.
  chosen.add(role.core[0]);
  if (role.core[1]) chosen.add(role.core[1]);

  // Supporting skills: medium probability, trend-adjusted.
  for (const s of role.support) {
    if (chance(trendProb(s, 0.34, dateMs))) chosen.add(s);
  }
  // Occasional cross-domain extra.
  for (const s of COMMON_EXTRAS) {
    if (chance(trendProb(s, 0.08, dateMs))) chosen.add(s);
  }
  // AI skills: low base rate, rising over time (AI Advantage signal).
  for (const s of ROLE_AI[role.slug] ?? []) {
    if (chance(trendProb(s, 0.1, dateMs))) chosen.add(s);
  }
  return [...chosen];
}

function buildDescription(role, skills, location, workMode) {
  const top = skills.slice(0, 4).join(", ");
  return (
    `[DEMO] We are hiring a ${role.slug.replace(/-/g, " ")} intern (${workMode}, ${location}). ` +
    `You will work with ${top} and collaborate with the engineering team. ` +
    `This is synthetic sample text generated for the SkillScope demo dataset.`
  );
}

// ------------------------------------------------------------
// Generate
// ------------------------------------------------------------
const TARGET_COUNT = 720;
const postings = [];
let idCounter = 1;

const roleEntries = ROLES.map((r) => [r, r.weight]);

for (let i = 0; i < TARGET_COUNT; i++) {
  const role = weightedPick(roleEntries);
  const location = weightedPick(LOCATIONS);
  const date = randomDate();
  const dateMs = date.getTime();
  const workMode =
    location === "Remote"
      ? "Remote"
      : weightedPick([
          ["On-site", 50],
          ["Hybrid", 38],
          ["Remote", 12],
        ]);
  const experience = weightedPick([
    [0, 62],
    [1, 26],
    [2, 12],
  ]);
  const skills = buildSkills(role, dateMs).sort();
  const salary = makeSalary(role.slug, location, experience, skills);

  postings.push({
    id: `demo-${String(idCounter++).padStart(4, "0")}`,
    job_title: `${role.slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")} Intern`,
    company: pick(COMPANIES),
    location,
    work_mode: workMode,
    salary_min: salary.min,
    salary_max: salary.max,
    currency: "INR",
    experience,
    education: pick(EDUCATION),
    description: buildDescription(role, skills, location, workMode),
    skills,
    posted_date: date.toISOString().slice(0, 10),
    source: pick(SOURCES),
    role_category: role.slug,
  });
}

// Sort by date for stable, readable output.
postings.sort((a, b) => a.posted_date.localeCompare(b.posted_date));

// Collect metadata.
const allSkills = new Set();
postings.forEach((p) => p.skills.forEach((s) => allSkills.add(s)));
const dates = postings.map((p) => p.posted_date).sort();

const metadata = {
  generatedAt: new Date().toISOString(),
  isDemo: true,
  source: "Synthetic demo",
  totalPostings: postings.length,
  roles: ROLES.length,
  skillsTracked: allSkills.size,
  locations: LOCATIONS.length,
  dateRange: { start: dates[0], end: dates[dates.length - 1] },
  seed: SEED,
  note:
    "SYNTHETIC DEMO DATASET. Companies, salaries and postings are invented for demonstration. " +
    "No real-world statistics are represented.",
};

// ------------------------------------------------------------
// Write output
// ------------------------------------------------------------
mkdirSync(join(ROOT, "data/processed"), { recursive: true });
mkdirSync(join(ROOT, "data/metadata"), { recursive: true });

writeFileSync(
  join(ROOT, "data/processed/postings.json"),
  JSON.stringify(postings, null, 2) + "\n",
);
writeFileSync(
  join(ROOT, "data/metadata/dataset.json"),
  JSON.stringify(metadata, null, 2) + "\n",
);

console.log(`Generated ${postings.length} demo postings.`);
console.log(`  Skills tracked: ${allSkills.size}`);
console.log(`  Date range: ${metadata.dateRange.start} -> ${metadata.dateRange.end}`);
console.log(`  Seed: ${SEED}`);
console.log("Wrote data/processed/postings.json and data/metadata/dataset.json");
