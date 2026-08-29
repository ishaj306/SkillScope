/**
 * SkillScope — Arbeitnow importer
 * ============================================================
 * Fetches real postings from the free, key-less Arbeitnow Job Board
 * API (https://www.arbeitnow.com/api/job-board-api) and runs them
 * through the shared ingestion pipeline.
 *
 * Arbeitnow is global (Europe-heavy) and rarely includes salary, so
 * most kept postings will be Remote or matched to a tracked Indian
 * city; the rest are dropped. This demonstrates real ingestion end
 * to end. Usage permitted for this kind of aggregation.
 *
 * Run:  node scripts/import-arbeitnow.mjs [maxPages=8]
 *   or: npm run data:import:arbeitnow
 */

import { buildPosting, writeDataset } from "./lib/ingest.mjs";

const API = "https://www.arbeitnow.com/api/job-board-api";
const MAX_PAGES = Number(process.argv[2] ?? 8);
const UA = "SkillScope/1.0 (+https://github.com/your-username/skillscope)";

async function fetchPage(page) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${API}?page=${page}`, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`Arbeitnow API returned ${res.status} on page ${page}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  console.log(`Fetching up to ${MAX_PAGES} page(s) from Arbeitnow…`);
  const raw = [];
  let fetched = 0;

  for (let page = 1; page <= MAX_PAGES; page++) {
    let json;
    try {
      json = await fetchPage(page);
    } catch (e) {
      console.warn(`  page ${page}: ${e.message}`);
      break;
    }
    const jobs = json?.data ?? [];
    if (jobs.length === 0) break;
    fetched += jobs.length;

    for (const j of jobs) {
      raw.push(
        buildPosting({
          id: j.slug,
          title: j.title,
          company: j.company_name,
          location: j.location,
          description: j.description,
          salaryMin: null,
          salaryMax: null,
          workMode: j.remote ? "Remote" : j.location,
          postedDate: j.created_at, // unix seconds
          source: "Arbeitnow API",
          url: j.url,
        }),
      );
    }
    process.stdout.write(`  page ${page}: ${jobs.length} jobs\r`);
    await new Promise((r) => setTimeout(r, 300)); // be polite
  }

  const kept = raw.filter(Boolean);
  console.log(`\nFetched ${fetched} jobs · kept ${kept.length} after cleaning/classification.`);
  writeDataset(kept, {
    source: "Arbeitnow API",
    note: "Real postings imported from the Arbeitnow Job Board API, cleaned and skill-extracted by SkillScope. Global source — mostly remote/entry-level tech roles matched to tracked locations.",
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
