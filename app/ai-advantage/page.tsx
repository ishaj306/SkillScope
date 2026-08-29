import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  Layers,
  Sparkles,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { DemoBadge } from "@/components/demo-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChartCard } from "@/components/charts/chart-card";
import { BarDemand } from "@/components/charts/bar-demand";
import { TrendLines } from "@/components/charts/trend-lines";
import { SkillBar } from "@/components/skill-bar";

import { POSTINGS } from "@/lib/data/dataset";
import {
  aiMarketOverview,
  aiSkillDemand,
  foundationDemand,
  aiTrends,
  aiFoundationLinks,
  roleAIIntensity,
} from "@/lib/analysis/ai-advantage";
import { AI_CAPABILITIES, AI_VS_FOUNDATION } from "@/lib/skills/ai-taxonomy";

export const metadata: Metadata = {
  title: "AI Advantage",
  description:
    "AI is the multiplier; fundamentals are the foundation. A data-driven look at which technical foundations make AI tools genuinely useful — and how the market is changing around them.",
};

export default function AIAdvantagePage() {
  const overview = aiMarketOverview(POSTINGS);
  const aiDemand = aiSkillDemand(POSTINGS).slice(0, 12);
  const foundDemand = foundationDemand(POSTINGS).slice(0, 10);
  const trends = aiTrends(POSTINGS);
  const links = aiFoundationLinks(POSTINGS, 6);
  const roleIntensity = roleAIIntensity(POSTINGS);

  // Trend lines: "Any AI skill" + the top rising AI skills.
  const rising = [...trends.series].sort((a, b) => b.change - a.change).slice(0, 4);
  const trendSeries = [
    { skill: "Any AI skill", points: trends.anyAI },
    ...rising.map((s) => ({ skill: s.skill, points: s.points.map((p) => ({ period: p.period, demand: p.demand })) })),
  ];

  // Learning path levels (prerequisite order), annotated with real demand.
  const demandOf = new Map<string, number>([
    ...foundDemand.map((f) => [f.foundation, f.demand] as const),
    ...aiSkillDemand(POSTINGS).map((a) => [a.skill, a.demand] as const),
  ]);
  const levels = [
    { level: "1 · Foundation", tone: "bg-success", items: ["Programming", "OOP", "Data Structures", "SQL", "Version Control"] },
    { level: "2 · Engineering", tone: "bg-primary", items: ["APIs", "Testing", "System Design"] },
    { level: "3 · AI Integration", tone: "bg-accent", items: ["LLM APIs", "Prompt Engineering", "Embeddings", "RAG"] },
    { level: "4 · Advanced AI", tone: "bg-warning", items: ["AI Agents", "Vector Databases", "Fine-tuning", "Model Evaluation"] },
  ];

  return (
    <>
      <PageHeader
        eyebrow="AI Advantage"
        title={
          <>
            AI is the multiplier.{" "}
            <span className="text-primary">Fundamentals are the foundation.</span>
          </>
        }
        description="Discover which technical foundations make AI tools genuinely useful — and how the market is changing around them. Every figure below is computed from the analyzed postings."
        actions={<DemoBadge />}
      />

      <div className="container space-y-12 py-10">
        {/* 1. AI Market Overview */}
        <section className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Postings mentioning AI"
              value={`${overview.anyAIShare}%`}
              hint="≥ 1 AI-related skill"
              icon={Sparkles}
            />
            <StatCard
              label="Postings needing fundamentals"
              value={`${overview.foundationShare}%`}
              hint="≥ 1 foundational skill"
              icon={Layers}
            />
            <StatCard label="AI skills in demand" value={overview.aiSkillsPresent} icon={BrainCircuit} />
            <StatCard
              label="Most-demanded AI skill"
              value={overview.topAISkill ? `${overview.topAISkill.demand}%` : "—"}
              hint={overview.topAISkill?.skill ?? ""}
              icon={TrendingUp}
            />
          </div>
          <Card className="border-primary/30 bg-primary/[0.03]">
            <CardContent className="flex items-start gap-3 p-5 text-sm">
              <BrainCircuit className="mt-0.5 size-5 shrink-0 text-primary" />
              <p>
                AI-related skills appear in{" "}
                <strong>{overview.anyAIShare}%</strong> of analyzed postings, while foundational
                skills remain present in <strong>{overview.foundationShare}%</strong>. AI is entering
                the market fast — but the fundamentals behind it are still the more common
                requirement. The point isn&apos;t to chase AI; it&apos;s to build the foundation that
                lets you use it well.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* 2. Foundations vs AI demand */}
        <section className="grid gap-6 lg:grid-cols-2">
          <ChartCard
            title="Foundational skill demand"
            question="How present are fundamentals in the market?"
          >
            <BarDemand data={foundDemand.map((f) => ({ skill: f.foundation, demand: f.demand, count: f.count }))} height={340} />
          </ChartCard>
          <ChartCard
            title="AI skill demand"
            question="Which AI skills is the market actually asking for?"
            description="Note the scale: AI skills are rising but still far below fundamentals."
          >
            <BarDemand data={aiDemand.map((a) => ({ skill: a.skill, demand: a.demand, count: a.count }))} height={340} colorByIndex />
          </ChartCard>
        </section>

        {/* 3. AI Skill Trends */}
        <section className="space-y-4">
          <SectionHeading
            icon={TrendingUp}
            title="AI skill trends"
            subtitle="Observed movement in the analyzed dataset — descriptive, not a forecast."
          />
          <ChartCard title="AI demand over time" question="Is AI demand rising, and which skills lead it?">
            <TrendLines series={trendSeries} height={360} />
          </ChartCard>
          {rising.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {rising.map((s) => (
                <Badge key={s.skill} variant="success" className="gap-1">
                  {s.skill}
                  <span className="tabular">
                    {s.change >= 0 ? "+" : ""}
                    {s.change}pp
                  </span>
                </Badge>
              ))}
            </div>
          )}
        </section>

        {/* 4. AI powered by fundamentals (capabilities) */}
        <section className="space-y-4">
          <SectionHeading
            icon={Wrench}
            title="What makes AI more powerful?"
            subtitle="Each AI capability is only as good as the foundations underneath it."
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {AI_CAPABILITIES.map((cap) => (
              <Card key={cap.name} className="flex flex-col">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">{cap.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{cap.tagline}</p>
                </CardHeader>
                <CardContent className="mt-auto space-y-3">
                  <div>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Powered by
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cap.poweredBy.map((f) => (
                        <Badge key={f} variant="secondary">
                          {f}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      AI skills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cap.aiSkills.map((s) => (
                        <Badge key={s} className="gap-1">
                          <Sparkles className="size-3" />
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 5. Foundations behind AI (data-driven co-occurrence) */}
        <section className="space-y-4">
          <SectionHeading
            icon={Layers}
            title="Foundations behind the AI work"
            subtitle="For the most-demanded AI skills, which foundations most often appear in the same postings."
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {links.filter((l) => l.foundations.length > 0).map((l) => (
              <Card key={l.ai}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-1.5 text-base">
                    <Sparkles className="size-4 text-primary" />
                    {l.ai}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">Most-co-occurring foundations</p>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {l.foundations.map((f) => (
                    <SkillBar key={f.name} skill={f.name} demand={f.share} href={false} intent="success" />
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 6. AI vs Fundamentals (educational) */}
        <section className="space-y-4">
          <SectionHeading
            icon={BrainCircuit}
            title="AI-assisted vs foundation"
            subtitle="Not AI vs humans — where AI accelerates the work, and where your understanding stays essential."
          />
          <Card>
            <CardContent className="divide-y p-0">
              <div className="hidden grid-cols-[1fr,1.2fr,1.2fr] gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:grid">
                <span>Task</span>
                <span>AI can accelerate</span>
                <span>You still need to understand</span>
              </div>
              {AI_VS_FOUNDATION.map((row) => (
                <div key={row.task} className="grid gap-2 px-5 py-4 sm:grid-cols-[1fr,1.2fr,1.2fr] sm:gap-4">
                  <span className="font-medium">{row.task}</span>
                  <span className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                    {row.aiDoes}
                  </span>
                  <span className="flex items-start gap-2 text-sm">
                    <Layers className="mt-0.5 size-4 shrink-0 text-success" />
                    {row.youNeed}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* 7. Role AI analysis */}
        <section className="space-y-4">
          <SectionHeading
            icon={TrendingUp}
            title="Which roles are adopting AI fastest?"
            subtitle="Share of each role's postings that mention at least one AI skill."
          />
          <Card>
            <CardContent className="space-y-3 p-5">
              {roleIntensity.map((r) => (
                <div key={r.slug} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <Link href={`/roles/${r.slug}`} className="font-medium hover:text-primary hover:underline">
                      {r.role}
                    </Link>
                    <span className="tabular text-muted-foreground">
                      {r.anyAIShare}% · {r.postings} postings
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(2, r.anyAIShare)}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* 8. AI learning path */}
        <section className="space-y-4">
          <SectionHeading
            icon={Layers}
            title="A market-informed AI learning path"
            subtitle="Prerequisites first. Don't learn RAG before you understand APIs and basic programming."
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {levels.map((lvl) => (
              <Card key={lvl.level}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">
                    Level {lvl.level}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {lvl.items.map((item) => {
                    const d = demandOf.get(item);
                    return (
                      <div key={item} className="flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-sm">
                        <span>{item}</span>
                        {d != null && d > 0 && (
                          <span className="tabular text-xs text-muted-foreground">{d}%</span>
                        )}
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 9. AI readiness CTA */}
        <section>
          <Card className="border-primary/30 bg-primary/[0.03]">
            <CardContent className="flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <h2 className="text-xl font-bold">How AI-ready is your profile?</h2>
                <p className="max-w-xl text-sm text-muted-foreground">
                  Get an explainable AI Readiness score across Foundation, Engineering Practice, AI
                  Skills and Role Alignment — and see whether your foundation is strong enough to use
                  AI effectively.
                </p>
              </div>
              <Button asChild size="lg">
                <Link href="/profile">
                  Analyze my skills <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof Layers;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="space-y-1">
      <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
        <Icon className="size-5 text-primary" />
        {title}
      </h2>
      <p className="text-muted-foreground">{subtitle}</p>
    </div>
  );
}
