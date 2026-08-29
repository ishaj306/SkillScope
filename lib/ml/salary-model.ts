/**
 * SkillScope — Salary prediction (optional ML layer, inference)
 * -------------------------------------------------------------
 * Loads the committed model artifact (trained offline by
 * scripts/ml/train-salary.mjs) and predicts a monthly stipend in
 * pure TypeScript — no Python, no ML server. The feature vector is
 * rebuilt from the artifact's `featureNames`, so inference can never
 * drift from training.
 *
 * The estimate is ASSOCIATIVE and dataset-bound, not a guarantee.
 */

import modelJson from "@/data/ml/salary-model.json";

export interface SalaryModel {
  version: number;
  model: string;
  target: string;
  trainedAt: string;
  trainedOn: { source: string; isDemo: boolean; totalPostings: number };
  lambda: number;
  sampleSize: number;
  split: { train: number; test: number };
  metrics: { rmse: number; mae: number; r2: number };
  featureNames: string[];
  weights: number[];
}

export const SALARY_MODEL = modelJson as SalaryModel;

export interface SalaryFeatures {
  role: string; // role_category slug
  location: string;
  experience: number;
  skills: string[];
}

/** Rebuild the feature vector aligned to the artifact's featureNames. */
function vectorize(f: SalaryFeatures, featureNames: string[]): number[] {
  const skillSet = new Set(f.skills);
  return featureNames.map((name) => {
    if (name === "bias") return 1;
    if (name === "exp") return f.experience ?? 0;
    if (name === "nskills") return f.skills.length;
    if (name.startsWith("role:")) return f.role === name.slice(5) ? 1 : 0;
    if (name.startsWith("loc:")) return f.location === name.slice(4) ? 1 : 0;
    if (name.startsWith("skill:")) return skillSet.has(name.slice(6)) ? 1 : 0;
    return 0;
  });
}

/** Minimum held-out R² for the estimate to be worth showing as a number. */
export const MIN_RELIABLE_R2 = 0.1;

export interface SalaryPrediction {
  /** Point estimate, monthly INR (clamped to a sane floor). */
  estimate: number;
  /** ± band from the model's test MAE. */
  low: number;
  high: number;
  /** Model quality on held-out data. */
  metrics: SalaryModel["metrics"];
  trainedOnDemo: boolean;
  /**
   * Whether the model has enough held-out signal (R² ≥ threshold) to
   * present a point estimate. When false, the UI shows an honest
   * "not enough signal" message instead of a misleading number.
   */
  reliable: boolean;
}

/**
 * Predict a monthly stipend for a role/location/experience/skill set.
 * Returns a point estimate plus a ±MAE band and the model's metrics
 * so the UI can show honest uncertainty.
 */
export function predictSalary(features: SalaryFeatures): SalaryPrediction {
  const { featureNames, weights, metrics } = SALARY_MODEL;
  const x = vectorize(features, featureNames);
  const raw = x.reduce((sum, v, i) => sum + v * weights[i], 0);
  const estimate = Math.max(3000, Math.round(raw / 100) * 100);
  return {
    estimate,
    low: Math.max(3000, estimate - metrics.mae),
    high: estimate + metrics.mae,
    metrics,
    trainedOnDemo: SALARY_MODEL.trainedOn.isDemo,
    reliable: metrics.r2 >= MIN_RELIABLE_R2,
  };
}
