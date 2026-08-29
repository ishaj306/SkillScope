/**
 * SkillScope — Dataset access layer.
 * Loads the committed, cleaned demo dataset and its metadata.
 * The JSON is bundled at build time (no runtime filesystem / DB
 * dependency), which keeps the app deployable on Vercel.
 */

import postingsJson from "@/data/processed/postings.json";
import metadataJson from "@/data/metadata/dataset.json";
import type { JobPosting, DatasetMetadata } from "./types";

/** All cleaned postings. Typed view over the committed JSON. */
export const POSTINGS: JobPosting[] = postingsJson as JobPosting[];

/** Dataset metadata (counts, date range, demo flag). */
export const METADATA: DatasetMetadata = metadataJson as DatasetMetadata;

/** Return a fresh shallow copy so callers can safely filter/sort. */
export function getPostings(): JobPosting[] {
  return POSTINGS.slice();
}
