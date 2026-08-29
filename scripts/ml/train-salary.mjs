/**
 * SkillScope — Salary model trainer (optional ML layer)
 * ============================================================
 * Trains a ridge-regularized linear regression to estimate monthly
 * stipend from a posting's role, location, experience and skills.
 * Runs OFFLINE and commits a small JSON artifact; inference happens
 * in pure TypeScript at runtime (lib/ml/salary-model.ts), so the
 * deployed app needs no Python and no ML server.
 *
 * Honest ML practice: a seeded train/test split and reported metrics
 * (RMSE, MAE, R²). Linear regression keeps the model inspectable —
 * each weight is a rupee contribution. Relationships are associative,
 * not causal (see docs/limitations.md).
 *
 * Run:  node scripts/ml/train-salary.mjs
 *   or: npm run ml:train-salary
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const postings = JSON.parse(readFileSync(join(ROOT, "data/processed/postings.json"), "utf8"));
const meta = JSON.parse(readFileSync(join(ROOT, "data/metadata/dataset.json"), "utf8"));

// ---- Deterministic RNG for the split ----
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);

// ---- Samples: postings with a usable salary midpoint ----
function midpoint(p) {
  if (p.salary_min == null && p.salary_max == null) return null;
  if (p.salary_min != null && p.salary_max != null) return (p.salary_min + p.salary_max) / 2;
  return p.salary_min ?? p.salary_max;
}
const samples = postings
  .map((p) => ({ p, y: midpoint(p) }))
  .filter((s) => s.y != null);

if (samples.length < 40) {
  console.error(`Only ${samples.length} salaried postings — too few to train. Import more data.`);
  process.exit(1);
}

// ---- Feature schema (reconstructable at inference from names) ----
const roles = [...new Set(postings.map((p) => p.role_category))].sort();
const locations = [...new Set(postings.map((p) => p.location))].sort();
// Top skills by frequency among salaried postings.
const skillFreq = new Map();
for (const { p } of samples) for (const s of p.skills) skillFreq.set(s, (skillFreq.get(s) ?? 0) + 1);
const topSkills = [...skillFreq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([s]) => s);

const featureNames = [
  "bias",
  "exp",
  "nskills",
  ...roles.map((r) => `role:${r}`),
  ...locations.map((l) => `loc:${l}`),
  ...topSkills.map((s) => `skill:${s}`),
];

function vectorize(p) {
  const skillSet = new Set(p.skills);
  return featureNames.map((f) => {
    if (f === "bias") return 1;
    if (f === "exp") return p.experience ?? 0;
    if (f === "nskills") return p.skills.length;
    if (f.startsWith("role:")) return p.role_category === f.slice(5) ? 1 : 0;
    if (f.startsWith("loc:")) return p.location === f.slice(4) ? 1 : 0;
    if (f.startsWith("skill:")) return skillSet.has(f.slice(6)) ? 1 : 0;
    return 0;
  });
}

// ---- Shuffle + 80/20 split ----
const rows = samples.map((s) => ({ x: vectorize(s.p), y: s.y }));
for (let i = rows.length - 1; i > 0; i--) {
  const j = Math.floor(rand() * (i + 1));
  [rows[i], rows[j]] = [rows[j], rows[i]];
}
const cut = Math.floor(rows.length * 0.8);
const train = rows.slice(0, cut);
const test = rows.slice(cut);

// ---- Ridge regression via normal equations ----
// w = (XᵀX + λI)⁻¹ Xᵀy   (bias column not penalized)
const d = featureNames.length;
const LAMBDA = 5;

function solveRidge(data, dim, lambda) {
  const A = Array.from({ length: dim }, () => new Array(dim).fill(0));
  const b = new Array(dim).fill(0);
  for (const { x, y } of data) {
    for (let i = 0; i < dim; i++) {
      b[i] += x[i] * y;
      for (let j = 0; j < dim; j++) A[i][j] += x[i] * x[j];
    }
  }
  for (let i = 1; i < dim; i++) A[i][i] += lambda; // skip bias (i=0)
  return gaussianSolve(A, b);
}

function gaussianSolve(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    [M[col], M[piv]] = [M[piv], M[col]];
    const d0 = M[col][col] || 1e-9;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col] / d0;
      for (let c = col; c <= n; c++) M[r][c] -= factor * M[col][c];
    }
  }
  return M.map((row, i) => row[n] / (row[i] || 1e-9));
}

const weights = solveRidge(train, d, LAMBDA);

// ---- Metrics on the held-out test set ----
const dot = (x) => x.reduce((s, v, i) => s + v * weights[i], 0);
const yMean = test.reduce((s, r) => s + r.y, 0) / test.length;
let sse = 0, sae = 0, sst = 0;
for (const { x, y } of test) {
  const pred = dot(x);
  sse += (pred - y) ** 2;
  sae += Math.abs(pred - y);
  sst += (y - yMean) ** 2;
}
const rmse = Math.sqrt(sse / test.length);
const mae = sae / test.length;
const r2 = sst > 0 ? 1 - sse / sst : 0;

// ---- Write artifact ----
const artifact = {
  version: 1,
  model: "ridge-linear-regression",
  target: "monthly_stipend_inr",
  trainedAt: new Date().toISOString(),
  trainedOn: { source: meta.source, isDemo: meta.isDemo, totalPostings: meta.totalPostings },
  lambda: LAMBDA,
  sampleSize: rows.length,
  split: { train: train.length, test: test.length },
  metrics: {
    rmse: Math.round(rmse),
    mae: Math.round(mae),
    r2: Math.round(r2 * 1000) / 1000,
  },
  featureNames,
  weights: weights.map((w) => Math.round(w * 100) / 100),
};

mkdirSync(join(ROOT, "data/ml"), { recursive: true });
writeFileSync(join(ROOT, "data/ml/salary-model.json"), JSON.stringify(artifact, null, 2) + "\n");

console.log("SkillScope — Salary model trained");
console.log("=================================");
console.log(`Trained on:  ${meta.source}${meta.isDemo ? " (demo)" : ""} · ${rows.length} salaried postings`);
console.log(`Features:    ${featureNames.length}`);
console.log(`Split:       ${train.length} train / ${test.length} test`);
console.log(`Test RMSE:   ₹${Math.round(rmse).toLocaleString("en-IN")}/mo`);
console.log(`Test MAE:    ₹${Math.round(mae).toLocaleString("en-IN")}/mo`);
console.log(`Test R²:     ${(Math.round(r2 * 1000) / 1000).toFixed(3)}`);
console.log("Wrote data/ml/salary-model.json");
