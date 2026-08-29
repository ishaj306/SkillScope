import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, IndianRupee, TrendingDown, TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { DemoBadge } from "@/components/demo-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartCard } from "@/components/charts/chart-card";
import { TrendLines } from "@/components/charts/trend-lines";
import { SkillBar } from "@/components/skill-bar";

import { POSTINGS } from "@/lib/data/dataset";
import { SKILLS } from "@/lib/skills/taxonomy";
import { analyzeSkill, skillSlug, skillFromSlug } from "@/lib/analysis/skill-analysis";
import { formatINR, formatDelta } from "@/lib/utils/format";

export function generateStaticParams() {
  return SKILLS.map((s) => ({ slug: skillSlug(s.name) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const name = skillFromSlug(slug);
  if (!name) return { title: "Skill not found" };
  return {
    title: name,
    description: `Demand, roles, locations, trend and related skills for ${name}, computed from analyzed postings.`,
  };
}

export default async function SkillDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const name = skillFromSlug(slug);
  if (!name) notFound();
  const a = analyzeSkill(POSTINGS, name)!;

  const trendUp = a.trendChange >= 0;

  return (
    <>
      <PageHeader
        eyebrow={a.category}
        title={a.skill}
        description={`Appears in ${a.demand}% of all analyzed postings (${a.count} postings).`}
        actions={<DemoBadge />}
      />

      <div className="container space-y-8 py-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Overall demand" value={`${a.demand}%`} hint={`${a.count} postings`} />
          <StatCard
            label="Trend"
            value={formatDelta(a.trendChange)}
            hint="first vs last period"
            icon={trendUp ? TrendingUp : TrendingDown}
          />
          <StatCard
            label="Median stipend"
            value={a.medianSalary != null ? formatINR(a.medianSalary) : "—"}
            hint={a.medianSalary != null ? "postings listing this skill" : "insufficient salary data"}
            icon={IndianRupee}
          />
          <StatCard
            label="Salary vs market"
            value={a.salaryLift != null ? formatDelta(a.salaryLift).replace("pp", "%") : "—"}
            hint="median difference (associative)"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard
            title="Demand over time"
            question="Is this skill gaining or losing demand?"
            description="Half-year buckets. Descriptive movement, not a forecast."
          >
            <TrendLines series={[{ skill: a.skill, points: a.trend }]} height={320} />
          </ChartCard>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Where it&apos;s most demanded</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="mb-3 text-sm font-medium text-muted-foreground">By role</p>
                <div className="space-y-3">
                  {a.roles.slice(0, 6).map((r) => (
                    <div key={r.slug} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <Link href={`/roles/${r.slug}`} className="font-medium hover:text-primary hover:underline">
                          {r.role}
                        </Link>
                        <span className="tabular text-muted-foreground">{r.demand}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(2, r.demand)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Often appears with</CardTitle>
            </CardHeader>
            <CardContent>
              {a.related.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {a.related.map((r) => (
                    <Link key={r.skill} href={`/skills/${skillSlug(r.skill)}`}>
                      <Badge variant="secondary" className="gap-1 hover:bg-secondary/70">
                        {r.skill} <span className="tabular text-muted-foreground">{r.share}%</span>
                      </Badge>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No strong co-occurring skills.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Demand by location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {a.locations.map((l) => (
                <SkillBar key={l.location} skill={l.location} demand={l.demand} href={false} intent="primary" />
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            See how {a.skill} fits into your target role&apos;s skill gap.
          </p>
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Analyze my skills <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
