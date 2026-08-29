/**
 * SkillScope — Data Quality Validation
 * ============================================================
 * Runs integrity checks over the committed dataset and prints a
 * data-quality report. Exits non-zero on hard failures so CI can
 * block a broken dataset. Run: npm run data:validate
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const postings = JSON.parse(
  readFileSync(join(ROOT, "data/processed/postings.json"), "utf8"),
);
const metadata = JSON.parse(
  readFileSync(join(ROOT, "data/metadata/dataset.json"), "utf8"),
);

const errors = [];
const warnings = [];

// --- Duplicate IDs ---
const ids = new Set();
let dupIds = 0;
for (const p of postings) {
  if (ids.has(p.id)) dupIds++;
  ids.add(p.id);
}
if (dupIds > 0) errors.push(`${dupIds} duplicate id(s)`);

// --- Required fields present ---
const required = [
  "id", "job_title", "company", "location", "work_mode",
  "currency", "experience", "education", "description",
  "skills", "posted_date", "source", "role_category",
];
let missingFields = 0;
for (const p of postings) {
  for (const f of required) {
    if (p[f] === undefined || p[f] === null) missingFields++;
  }
}
if (missingFields > 0) errors.push(`${missingFields} missing required field value(s)`);

// --- Dates valid & in range ---
let badDates = 0;
for (const p of postings) {
  const d = new Date(p.posted_date);
  if (Number.isNaN(d.getTime())) badDates++;
}
if (badDates > 0) errors.push(`${badDates} invalid date(s)`);

// --- Salaries plausible (when present) ---
let badSalary = 0;
let missingSalary = 0;
for (const p of postings) {
  if (p.salary_min == null && p.salary_max == null) {
    missingSalary++;
    continue;
  }
  const vals = [p.salary_min, p.salary_max].filter((v) => v != null);
  for (const v of vals) {
    if (v < 3000 || v > 300000) badSalary++;
  }
  if (p.salary_min != null && p.salary_max != null && p.salary_min > p.salary_max) {
    badSalary++;
  }
}
if (badSalary > 0) errors.push(`${badSalary} implausible salary value(s)`);

// --- Empty descriptions / skills ---
let emptyDesc = 0;
let emptySkills = 0;
for (const p of postings) {
  if (!p.description || p.description.trim().length < 10) emptyDesc++;
  if (!Array.isArray(p.skills) || p.skills.length === 0) emptySkills++;
}
if (emptyDesc > 0) warnings.push(`${emptyDesc} very short/empty description(s)`);
if (emptySkills > 0) errors.push(`${emptySkills} posting(s) with no skills`);

// --- Metadata consistency ---
if (metadata.totalPostings !== postings.length) {
  errors.push(
    `metadata.totalPostings (${metadata.totalPostings}) != actual (${postings.length})`,
  );
}

// --- Report ---
const missingSalaryPct = ((missingSalary / postings.length) * 100).toFixed(1);
console.log("SkillScope — Data Quality Report");
console.log("================================");
console.log(
  `Dataset:            ${metadata.isDemo ? "DEMO (synthetic)" : "REAL"}` +
    (metadata.source ? ` — ${metadata.source}` : ""),
);
console.log(`Rows:               ${postings.length}`);
console.log(`Unique IDs:         ${ids.size}`);
console.log(`Duplicate IDs:      ${dupIds}`);
console.log(`Missing salary:     ${missingSalary} (${missingSalaryPct}%)`);
console.log(`Invalid dates:      ${badDates}`);
console.log(`Implausible salary: ${badSalary}`);
console.log(`Empty descriptions: ${emptyDesc}`);
console.log(`Empty skills:       ${emptySkills}`);
console.log(`Date range:         ${metadata.dateRange.start} -> ${metadata.dateRange.end}`);
console.log("");

if (warnings.length) {
  console.log("Warnings:");
  warnings.forEach((w) => console.log(`  - ${w}`));
  console.log("");
}

if (errors.length) {
  console.log("FAILED checks:");
  errors.forEach((e) => console.log(`  - ${e}`));
  process.exit(1);
} else {
  console.log("All hard checks passed.");
}
