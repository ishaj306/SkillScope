<div align="center">

# SkillScope

### Internship Market Intelligence & Skill Gap Analyzer

**Know what the market wants. Know what you're missing.**

Analyze internship & entry-level tech job data to discover the skills companies demand — then compare your profile against the market to find your skill gaps.

[Architecture](#architecture) · [Getting started](#getting-started) · [Live demo](#deployment)

`Next.js 16` · `TypeScript` · `Tailwind CSS` · `Recharts` · `Vitest` · Vercel-ready

</div>

> [!IMPORTANT]
> The bundled dataset is **real, cleaned job-posting data from the Adzuna (India) API** (~430 postings), aggregated and skill-extracted by the pipeline. A deterministic **synthetic demo** set is also available via `npm run data:generate`. No fabricated statistics — skills absent from the data read 0%, never invented. See the Limitations section below.

---

## The problem

Students choose technologies based on YouTube trends, college curriculum and random advice — not on what companies actually ask for. A student thinks *"I know Java, so I'm ready for a backend internship,"* while real postings also expect Spring Boot, REST APIs, SQL, Git, testing and Docker.

**SkillScope turns job-market data into evidence-based career guidance:** `Data → Analysis → Evidence → Insight → Action`.

## The solution

| Capability | What it does |
| --- | --- |
| **Market dashboard** | Skill demand, role mix, trends, co-occurrence network, location and salary analysis — all filterable. |
| **Role explorer** | Per-role essential skills, common combinations, salary, locations and emerging skills. |
| **Skill explorer** | For any skill: demand, roles, locations, trend, related skills and salary association. |
| **Market Match** | A transparent, demand-weighted score comparing *your* skills to a target role — **no LLM, no black box**. |
| **Skill gap & learning path** | Missing skills prioritized by demand + adjacency, each with a data-derived reason. |
| **Role comparison** | Two career paths side by side — skills, salary and shared foundations. |
| **Methodology page** | Every calculation explained, with honest limitations. |

## Features

- 📊 **Six purposeful visualizations** — bar, line (trends), scatter (demand vs pay), donut, heatmap and a co-occurrence network. Every chart states the question it answers.
- 🎯 **Explainable scoring** — a documented weighted-coverage formula, not an opaque "AI score".
- 🧮 **Real analysis** — demand, role-specific demand, co-occurrence, trends, salary (median/quartiles), location — computed from the data at render time.
- 🌗 **Light & dark mode**, responsive down to mobile, accessible (semantic HTML, keyboard nav, visible focus, no colour-only information).
- ⚡ **Static-first** — no runtime database or Python server; deploys to Vercel as prerendered pages + one API route.
- ✅ **Tested** — 78 unit/integration tests, a data-quality validator, strict TypeScript, ESLint.

## Architecture

```
app/            Next.js App Router — pages, route handler, SEO
components/      UI primitives, layout, charts (Recharts + custom SVG)
lib/matching/    Market match & skill-gap engine  ← deterministic, no LLM
lib/analysis/    Demand, co-occurrence, salary, trends, insights  ← the heart
lib/cleaning/    Reproducible cleaning transforms
lib/skills/      Skill taxonomy + role definitions (single source of truth)
lib/data/        Dataset access, types, locations
data/processed/  Committed cleaned dataset (JSON, bundled at build)
scripts/         Offline dataset generation + validation
tests/           Vitest unit + integration tests
```

The analysis layer is pure and framework-agnostic — it takes `JobPosting[]` and returns plain data, which is why it's fully unit-tested in isolation.

## Data pipeline

```
scripts/generate-dataset.mjs ─▶ data/processed/postings.json ─▶ lib/data/dataset.ts ─▶ app
       (deterministic, seeded)        (validated artifact)          (bundled import)
```

The committed dataset is produced by the importers (Adzuna / ATS / Arbeitnow) through a shared **clean → skill-extract → classify → deduplicate** pipeline. A deterministic, seeded generator also produces a synthetic demo set with genuine time trends for offline development.

## Tech stack

- **Framework** — Next.js 16 (App Router, Server Components), React 19, TypeScript (strict)
- **Styling** — Tailwind CSS v3, a small shadcn-style component set, `next-themes`
- **Charts** — Recharts + hand-built SVG (network graph, heatmap, score gauge)
- **Tooling** — Vitest, ESLint (flat config), GitHub Actions CI

## Getting started

```bash
# 1. Install
npm install

# 2. (Optional) regenerate & validate the demo dataset
npm run data:generate
npm run data:validate

# 3. Develop
npm run dev            # http://localhost:3000
```

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run the test suite |
| `npm run data:generate` | Regenerate the demo dataset (deterministic) |
| `npm run data:validate` | Print a data-quality report (fails CI on hard errors) |
| `npm run data:import:arbeitnow` | Import real postings (free, no key) |
| `npm run data:import:adzuna` | Import real India postings + salaries (Adzuna key) |
| `npm run data:import:ats` | Import from public Greenhouse/Lever boards |
| `npm run ml:train-salary` | Train the offline salary model (optional ML) |

## Using real data

The bundled dataset is real Adzuna (India) data, and three importers can refresh
or replace it — each runs skill-extraction, role-classification and normalization
through a shared pipeline. Arbeitnow needs no key; **Adzuna** adds India salary
data (set `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` in `.env.local`); the ATS aggregator
pulls first-party postings from public Greenhouse/Lever boards. The provenance
badge reflects the active source ("Live data · Adzuna" vs "Demo dataset").

## AI Advantage

SkillScope's differentiator: a data-driven layer on the thesis **"AI is the
multiplier; fundamentals are the foundation."** It quantifies how AI skills are
entering the market (measured live from the data — e.g. AI-related skills in ~31%
of analyzed postings, with fundamentals still the more common requirement), maps
each AI skill to the foundations that make it useful, and scores an explainable
**AI Readiness** (Foundation / Engineering / AI Skills / Role Alignment) that
refuses to let a strong AI score hide a weak foundation. Curated relationships are
cross-checked against computed demand — absent skills read 0%, never a fabricated
number.

## Optional ML

An optional, **offline-trained** salary model (ridge regression) ships as a
committed JSON artifact and runs inference in pure TypeScript — no Python, no ML
server. It reports honest RMSE/MAE/R² on a held-out split, and **hides the
estimate when the model lacks predictive signal** (low R²) rather than showing a
misleading number. This is the template for further models (demand forecasting,
clustering).

## Testing

```bash
npm test
```

78 tests cover the /api/match request validation and route, cleaning/normalization, skill extraction, role classification, statistics, demand & co-occurrence analysis, trend detection, the match score & gap prioritization, AI-advantage analysis & readiness, the salary model, and dataset integrity (every skill canonical, roles/locations valid, salary ranges ordered). See [`tests/`](tests).

## Methodology & transparency

The Market Match score is a **documented, demand-weighted coverage ratio**, and AI Readiness is a documented weighted blend — both deterministic, no LLM. The exact formulas, the analysis choices, and what the data *can't* tell you are all explained on the in-app **`/methodology`** page.

## Deployment

Deploys to **Vercel** with zero configuration (framework auto-detected). No environment variables are required at runtime — the dataset is bundled at build time. See [`.env.example`](.env.example) for the optional site URL and offline importer keys.

```bash
npm run build   # verify the production build locally first
```

## Limitations

Job postings are a sample, not the whole market; some omit skills; salary data is incomplete; relationships are associative, not causal; trends describe the analyzed window, not the future. SkillScope provides **market insights**, not guarantees of employment.

## Contributing

Contributions welcome — new skills, roles, analyses, visualizations and tests. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE).
