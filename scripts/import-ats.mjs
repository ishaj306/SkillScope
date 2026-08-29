/**
 * SkillScope — ATS aggregator (Greenhouse + Lever)
 * ============================================================
 * Aggregates real postings from companies' PUBLIC applicant-tracking
 * job boards. These JSON endpoints are published by the ATS vendors
 * for embedding, so this is a legitimate, ToS-friendly source of
 * clean, first-party postings:
 *
 *   Greenhouse: https://boards-api.greenhouse.io/v1/boards/<token>/jobs?content=true
 *   Lever:      https://api.lever.co/v0/postings/<handle>?mode=json
 *
 * Configure which companies to pull in scripts/ats-companies.json.
 *
 * Run:  node scripts/import-ats.mjs
 *   or: npm run data:import:ats
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPosting, writeDataset } from "./lib/ingest.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const UA = "SkillScope/1.0 (+https://github.com/your-username/skillscope)";

/** Decode HTML entities (ATS content is often entity-encoded HTML). */
function decodeEntities(s) {
  return String(s ?? "")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'").replace(/&#x27;/gi, "'");
}

async function fetchJson(url, timeoutMs = 25000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fromGreenhouse(token) {
  const url = `https://boards-api.greenhouse.io/v1/boards/${token}/jobs?content=true`;
  const json = await fetchJson(url);
  return (json?.jobs ?? []).map((j) =>
    buildPosting({
      id: `gh-${token}-${j.id}`,
      title: j.title,
      company: token,
      location: j.location?.name,
      description: decodeEntities(j.content),
      salaryMin: null,
      salaryMax: null,
      workMode: j.location?.name,
      postedDate: j.updated_at,
      source: `Greenhouse (${token})`,
      url: j.absolute_url,
    }),
  );
}

async function fromLever(handle) {
  const url = `https://api.lever.co/v0/postings/${handle}?mode=json`;
  const json = await fetchJson(url);
  return (Array.isArray(json) ? json : []).map((j) =>
    buildPosting({
      id: `lv-${handle}-${j.id}`,
      title: j.text,
      company: handle,
      location: j.categories?.location,
      description: j.descriptionPlain ?? decodeEntities(j.description),
      salaryMin: null,
      salaryMax: null,
      workMode: j.workplaceType ?? j.categories?.location,
      postedDate: j.createdAt,
      source: `Lever (${handle})`,
      url: j.hostedUrl,
    }),
  );
}

async function main() {
  const config = JSON.parse(readFileSync(join(HERE, "ats-companies.json"), "utf8"));
  const greenhouse = config.greenhouse ?? [];
  const lever = config.lever ?? [];

  if (greenhouse.length === 0 && lever.length === 0) {
    console.error("No companies configured. Edit scripts/ats-companies.json.");
    process.exit(1);
  }

  const raw = [];
  let fetched = 0;

  for (const token of greenhouse) {
    try {
      const jobs = await fromGreenhouse(token);
      fetched += jobs.length;
      raw.push(...jobs);
      console.log(`  greenhouse/${token}: ${jobs.length} jobs`);
    } catch (e) {
      console.warn(`  greenhouse/${token}: ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, 300));
  }

  for (const handle of lever) {
    try {
      const jobs = await fromLever(handle);
      fetched += jobs.length;
      raw.push(...jobs);
      console.log(`  lever/${handle}: ${jobs.length} jobs`);
    } catch (e) {
      console.warn(`  lever/${handle}: ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, 300));
  }

  const kept = raw.filter(Boolean);
  console.log(`\nFetched ${fetched} jobs · kept ${kept.length} after cleaning/classification.`);
  writeDataset(kept, {
    source: "Company ATS boards",
    note: "Real first-party postings aggregated from public Greenhouse/Lever job boards, cleaned and skill-extracted by SkillScope. Non-entry-level and unclassifiable roles are dropped; locations are matched to tracked cities or Remote.",
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
