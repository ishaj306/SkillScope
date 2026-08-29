/**
 * SkillScope — Adzuna importer (India)
 * ============================================================
 * Fetches real Indian tech postings from the Adzuna Jobs API, which
 * includes salary data. Requires free API credentials:
 *
 *   1. Register at https://developer.adzuna.com/
 *   2. Put ADZUNA_APP_ID and ADZUNA_APP_KEY in .env.local (or export
 *      them in your shell). See .env.example.
 *
 * Adzuna salaries are ANNUAL; we convert to a monthly figure and keep
 * only plausible values. This is monthly compensation, not a stipend
 * — a documented caveat surfaced via dataset metadata.
 *
 * Run:  node scripts/import-adzuna.mjs [pagesPerTerm=1]
 *   or: npm run data:import:adzuna
 */

import { buildPosting, writeDataset } from "./lib/ingest.mjs";

const APP_ID = process.env.ADZUNA_APP_ID;
const APP_KEY = process.env.ADZUNA_APP_KEY;
const PAGES_PER_TERM = Number(process.argv[2] ?? 1);
const RESULTS = 50;

// Search terms shape variety across the tracked roles, including
// AI-oriented queries so the dataset surfaces real AI-skill demand.
const TERMS = [
  "software developer",
  "java developer",
  "python developer",
  "full stack developer",
  "frontend developer",
  "data analyst",
  "data scientist",
  "devops engineer",
  "machine learning engineer",
  "ai engineer",
  "generative ai",
  "data engineer",
];

async function ensureCreds() {
  if (APP_ID && APP_KEY) return;
  // Try to read .env.local for convenience.
  try {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const { fileURLToPath } = await import("node:url");
    const { dirname } = await import("node:path");
    const root = join(dirname(fileURLToPath(import.meta.url)), "..");
    const env = readFileSync(join(root, ".env.local"), "utf8");
    for (const line of env.split("\n")) {
      const m = line.match(/^\s*(ADZUNA_APP_ID|ADZUNA_APP_KEY)\s*=\s*(.+)\s*$/);
      if (m) process.env[m[1]] = m[2].trim();
    }
  } catch {
    /* no .env.local */
  }
  if (!process.env.ADZUNA_APP_ID || !process.env.ADZUNA_APP_KEY) {
    console.error(
      "Missing Adzuna credentials.\n" +
        "  Set ADZUNA_APP_ID and ADZUNA_APP_KEY (get them free at https://developer.adzuna.com/)\n" +
        "  in .env.local or your shell environment, then re-run.",
    );
    process.exit(1);
  }
}

async function fetchTerm(term, page) {
  const id = process.env.ADZUNA_APP_ID;
  const key = process.env.ADZUNA_APP_KEY;
  const url =
    `https://api.adzuna.com/v1/api/jobs/in/search/${page}` +
    `?app_id=${id}&app_key=${key}&results_per_page=${RESULTS}` +
    `&what=${encodeURIComponent(term)}&category=it-jobs&content-type=application/json`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Adzuna returned ${res.status} for "${term}" page ${page}`);
  return res.json();
}

async function main() {
  await ensureCreds();

  const raw = [];
  let fetched = 0;

  for (const term of TERMS) {
    for (let page = 1; page <= PAGES_PER_TERM; page++) {
      let json;
      try {
        json = await fetchTerm(term, page);
      } catch (e) {
        console.warn(`  ${e.message}`);
        continue;
      }
      const results = json?.results ?? [];
      fetched += results.length;
      for (const r of results) {
        const annualMin = r.salary_min ?? null;
        const annualMax = r.salary_max ?? null;
        raw.push(
          buildPosting({
            id: r.id,
            title: r.title,
            company: r.company?.display_name,
            location: r.location?.display_name,
            description: r.description,
            salaryMin: annualMin ? annualMin / 12 : null,
            salaryMax: annualMax ? annualMax / 12 : null,
            workMode: r.contract_time,
            postedDate: r.created,
            source: "Adzuna API (IN)",
            url: r.redirect_url,
          }),
        );
      }
      console.log(`  "${term}" page ${page}: ${results.length} results`);
      await new Promise((res) => setTimeout(res, 400));
    }
  }

  const kept = raw.filter(Boolean);
  console.log(`\nFetched ${fetched} jobs · kept ${kept.length} after cleaning/classification.`);
  writeDataset(kept, {
    source: "Adzuna API (IN)",
    note: "Real Indian tech postings from the Adzuna API, cleaned and skill-extracted by SkillScope. Salaries are annual figures converted to a monthly value (monthly compensation, not a stipend).",
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
