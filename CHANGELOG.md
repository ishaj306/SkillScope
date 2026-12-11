# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Security

- `POST /api/match` now rejects bodies over 16 KB (413) and skill strings over
  80 characters; request validation moved to `lib/api/match-request.ts` with
  unit tests and route-level tests.
- Added `Permissions-Policy` and `Strict-Transport-Security` headers; CI runs
  with a read-only `GITHUB_TOKEN`.

### Added

- **AI Advantage** — a data-driven layer built on the thesis *"AI is the
  multiplier; fundamentals are the foundation."* Adds 12 modern AI skills to the
  taxonomy, a foundations model (`lib/skills/fundamentals.ts`), an AI↔foundation
  knowledge model (`lib/skills/ai-taxonomy.ts`), and dataset-computed analysis
  (`lib/analysis/ai-advantage.ts`): AI vs foundation demand, AI trends,
  foundation co-occurrence, and per-role AI intensity.
- **`/ai-advantage` page** — market overview, foundations-vs-AI demand, AI
  trends, "powered by fundamentals" capability cards, the AI-assisted-vs-
  foundation comparison, role AI intensity, and a prerequisite-ordered learning
  path. Plus AI sections on the landing page, market dashboard, and role pages.
- **AI Readiness score** (`lib/matching/ai-readiness.ts`) — an explainable,
  deterministic blend of Foundation (35%), Engineering Practice (25%), AI Skills
  (20%) and Role Alignment (20%); guidance is driven by the weakest component so
  a strong AI score can't hide a weak foundation. Surfaced on the profile.
- Docs: `docs/ai-advantage.md`; tests for AI analysis, family classification and
  readiness (63 total).

### Added (earlier)

- **Real-data ingestion**: `extractSkills` (free-text → taxonomy) and
  `classifyRole` (title/skills → role), a shared offline pipeline
  (`scripts/lib/ingest.mjs`) reading the same `skills.data.json` as the app, and
  three importers — Arbeitnow (`data:import:arbeitnow`), Adzuna IN
  (`data:import:adzuna`), and a Greenhouse/Lever ATS aggregator
  (`data:import:ats`).
- **Provenance-aware badge** driven by `metadata.isDemo`/`source` (demo vs live).
- **Optional ML layer**: an offline-trained ridge-regression salary model
  (`ml:train-salary`) with a seeded train/test split and RMSE/MAE/R² metrics,
  committed as a JSON artifact with pure-TypeScript inference
  (`lib/ml/salary-model.ts`). Docs in `docs/ml.md`.
- Tests for extraction, role classification and the ML model (54 total).
- **Salary estimate surfaced in the UI**: the match report shows an
  "Estimated stipend for your profile" card (ML point estimate + ±MAE range +
  model metrics + honest disclaimer). `/api/match` attaches `salaryEstimate`.
- **ATS aggregator configured** with real Indian tech boards (Postman, PhonePe,
  Groww on Greenhouse; CRED on Lever) in `scripts/ats-companies.json`.

### Fixed

- Importers now apply a per-request abort timeout so a slow ATS/API endpoint
  can't hang the whole run (it warns and continues).
- `normalizeDate` distinguishes unix seconds from milliseconds (Lever uses ms)
  and rejects implausible years, fixing corrupted import dates.

## [1.0.0] — 2026-08-23

### Added

- **Data layer**: controlled skill taxonomy (54 skills, 7 categories, alias
  normalization), 9 role definitions, location normalization.
- **Demo dataset**: deterministic generator producing 720 synthetic,
  clearly-labelled internship postings (2024–2026) with genuine time trends,
  plus a data-quality validation script.
- **Cleaning pipeline**: HTML/text/skill/location/salary/date normalization and
  deduplication, unit-tested.
- **Analysis engine**: skill demand, role-specific demand, co-occurrence &
  network, location analysis, salary (median/quartiles/distributions), trend
  detection, per-skill and per-role analyses, insight generation, role
  comparison.
- **Matching engine**: transparent demand-weighted Market Match score, skill-gap
  classification, adjacency-aware learning-path prioritization (no LLM).
- **UI**: landing page, market dashboard (filterable), role explorer + detail,
  skill explorer + detail, profile/skill-match with a scoring API route,
  role-comparison, and a methodology page. Light/dark mode, responsive,
  accessible.
- **Charts**: bar, trend lines, salary scatter, role donut, location bars,
  skill × role heatmap and a co-occurrence network graph.
- **SEO**: per-page metadata, Open Graph/Twitter tags, `sitemap.xml`, `robots.txt`.
- **Quality**: 41 Vitest tests, strict TypeScript, ESLint (flat config),
  GitHub Actions CI, project documentation under `docs/`.

[1.0.0]: https://github.com/your-username/skillscope/releases/tag/v1.0.0
