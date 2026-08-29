import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { DemoBadge } from "@/components/demo-badge";
import { SkillDirectory } from "@/components/skills/skill-directory";
import { POSTINGS } from "@/lib/data/dataset";
import { skillDemand } from "@/lib/analysis/frequency";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Browse every tracked skill by demand and category. Open a skill to see the roles, locations, trend and related skills.",
};

export default function SkillsPage() {
  const items = skillDemand(POSTINGS).map((s) => ({
    skill: s.skill,
    category: s.category,
    demand: s.demand,
    count: s.count,
  }));

  return (
    <>
      <PageHeader
        eyebrow="Skill explorer"
        title="Skills"
        description="Search and filter every tracked skill. Demand is the share of analyzed postings that list the skill."
        actions={<DemoBadge />}
      />
      <div className="container py-8">
        <SkillDirectory items={items} />
      </div>
    </>
  );
}
