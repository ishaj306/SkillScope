/**
 * SkillScope — Insight generation.
 * Turns computed numbers into plain-language statements. Every
 * insight is derived from the dataset at call time; none are
 * hardcoded. Language stays descriptive/associative, never causal.
 */

import type { JobPosting } from "@/lib/data/types";
import { skillDemand } from "./frequency";
import { skillPairs } from "./cooccurrence";
import { trendMovers } from "./trends";
import { salaryByRole } from "./salary";
import { getRoleBySlug } from "@/lib/skills/roles";

export interface Insight {
  text: string;
  kind: "demand" | "cooccurrence" | "trend" | "salary" | "location";
}

function formatINR(n: number): string {
  return "₹" + n.toLocaleString("en-IN");
}

/** A handful of headline insights for the market dashboard. */
export function marketInsights(postings: JobPosting[]): Insight[] {
  const insights: Insight[] = [];
  const demand = skillDemand(postings);

  if (demand[0]) {
    insights.push({
      kind: "demand",
      text: `${demand[0].skill} is the most-requested skill, appearing in ${demand[0].demand}% of the ${postings.length} analyzed postings.`,
    });
  }

  const pairs = skillPairs(postings, 1);
  if (pairs[0]) {
    insights.push({
      kind: "cooccurrence",
      text: `${pairs[0].a} and ${pairs[0].b} frequently appear together, co-occurring in ${pairs[0].count} postings.`,
    });
  }

  const candidateSkills = demand.slice(0, 20).map((d) => d.skill);
  const { rising, declining } = trendMovers(postings, candidateSkills, 4);
  if (rising[0]) {
    insights.push({
      kind: "trend",
      text: `${rising[0].skill} demand increased across the window, from ${rising[0].start}% to ${rising[0].end}% of postings.`,
    });
  }
  if (declining[0]) {
    insights.push({
      kind: "trend",
      text: `${declining[0].skill} demand decreased over the same period, from ${declining[0].start}% to ${declining[0].end}%.`,
    });
  }

  const bySalary = salaryByRole(postings, 8);
  if (bySalary[0]) {
    insights.push({
      kind: "salary",
      text: `Among roles with sufficient data, ${bySalary[0].key} shows the highest median stipend (${formatINR(bySalary[0].distribution.median)}/month) in the analyzed dataset.`,
    });
  }

  return insights;
}

/** Role-specific headline insight, e.g. for a role page hero. */
export function roleHeadline(postings: JobPosting[], slug: string): string | null {
  const role = getRoleBySlug(slug);
  if (!role) return null;
  const subset = postings.filter((p) => p.role_category === slug);
  const demand = skillDemand(subset);
  if (demand.length < 2) return null;
  return `For ${role.name} postings, ${demand[0].skill} (${demand[0].demand}%) and ${demand[1].skill} (${demand[1].demand}%) are the most common requirements.`;
}
