import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Briefcase, IndianRupee, Layers, Sparkles, TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { DemoBadge } from "@/components/demo-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartCard } from "@/components/charts/chart-card";
import { BarDemand } from "@/components/charts/bar-demand";
import { SkillBar } from "@/components/skill-bar";

import { POSTINGS } from "@/lib/data/dataset";
import { ROLES } from "@/lib/skills/roles";
import { analyzeRole } from "@/lib/analysis/role-analysis";
import { analyzeRoleAI } from "@/lib/analysis/ai-advantage";
import { roleHeadline } from "@/lib/analysis/insights";
import { skillSlug } from "@/lib/analysis/skill-analysis";
import { formatINR, formatDelta } from "@/lib/utils/format";

export function generateStaticParams() {
  return ROLES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const analysis = analyzeRole(POSTINGS, slug);
  if (!analysis) return { title: "Role not found" };
  return {
    title: analysis.role.name,
    description: `Skill demand, common combinations, salary and location analysis for ${analysis.role.name} internships — computed from analyzed postings.`,
  };
}

export default async function RoleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = analyzeRole(POSTINGS, slug);
  if (!a) notFound();
  const headline = roleHeadline(POSTINGS, slug);
  const ai = analyzeRoleAI(POSTINGS, slug);
  const dist = a.salary.distribution;

  return (
    <>
      <PageHeader
        eyebrow="Role"
        title={a.role.name}
        description={a.role.description}
        actions={
          <div className="flex flex-col items-end gap-2">
            <DemoBadge />
            <Button asChild size="sm">
              <Link href={`/profile?role=${a.role.slug}`}>
                Match my skills <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        }
      />

      <div className="container space-y-8 py-8">
        {headline && (
          <p className="rounded-lg border bg-card p-4 text-sm">
            <TrendingUp className="mr-2 inline size-4 text-primary" />
            {headline}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Postings" value={a.postings} hint={`${a.share}% of the market`} icon={Briefcase} />
          <StatCard label="Essential skills" value={a.essentialSkills.length} hint="≥ 45% demand" icon={Layers} />
          <StatCard
            label="Median stipend"
            value={formatINR(dist.median)}
            hint={`${a.salary.coverage}% report pay`}
            icon={IndianRupee}
          />
          <StatCard
            label="Stipend range"
            value={dist.count ? `${formatINR(dist.p25)}–${formatINR(dist.p75)}` : "—"}
            hint="25th–75th percentile"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Essential skills */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Essential skills</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {a.essentialSkills.length > 0 ? (
                a.essentialSkills.map((s) => (
                  <SkillBar key={s.skill} skill={s.skill} demand={s.demand} intent="success" />
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No single skill exceeds the 45% essential threshold for this role.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Top skills chart */}
          <ChartCard title="Top skills" question="What are the most-requested skills for this role?">
            <BarDemand data={a.topSkills} height={380} colorByIndex />
          </ChartCard>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Combinations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Common skill combinations</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {a.combinations.slice(0, 8).map((pair) => (
                  <li
                    key={`${pair.a}-${pair.b}`}
                    className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <Link href={`/skills/${skillSlug(pair.a)}`} className="font-medium hover:text-primary hover:underline">
                        {pair.a}
                      </Link>
                      <span className="text-muted-foreground">+</span>
                      <Link href={`/skills/${skillSlug(pair.b)}`} className="font-medium hover:text-primary hover:underline">
                        {pair.b}
                      </Link>
                    </span>
                    <span className="tabular text-muted-foreground">{pair.count} postings</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Locations + emerging */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Where it&apos;s posted</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {a.locations.slice(0, 6).map((l) => (
                  <SkillBar key={l.location} skill={l.location} demand={l.demand} href={false} annotation={`${l.postings} · ${l.demand}%`} intent="primary" />
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Emerging skills</CardTitle>
              </CardHeader>
              <CardContent>
                {a.emerging.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {a.emerging.map((e) => (
                      <Badge key={e.skill} variant="success" className="gap-1">
                        {e.skill} <span className="tabular">{formatDelta(e.change)}</span>
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No clearly rising skill within this role over the window.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* AI Advantage for this role */}
        {ai && (
          <Card className="border-primary/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="size-4 text-primary" />
                AI Advantage · {ai.anyAIShare}% of these postings mention an AI skill
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                AI multiplies this role&apos;s fundamentals — it doesn&apos;t replace them. Learn the
                foundations first, then layer these on.{" "}
                <Link href="/ai-advantage" className="text-primary hover:underline">
                  How this works
                </Link>
                .
              </p>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <p className="text-sm font-semibold">Worth learning now</p>
                {ai.advantage.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {ai.advantage.map((s) => (
                      <Badge key={s.skill} className="gap-1">
                        {s.skill}
                        {s.demand > 0 && <span className="tabular text-xs">{s.demand}%</span>}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No AI skills strongly relevant yet.</p>
                )}
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold">Forward-facing</p>
                <div className="flex flex-wrap gap-2">
                  {ai.future.map((s) => (
                    <Badge key={s.skill} variant="secondary" className="gap-1">
                      {s.skill}
                      {s.demand > 0 && <span className="tabular text-xs">{s.demand}%</span>}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Requirements */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Typical requirements</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-3">
            <RequirementBlock
              title="Experience"
              rows={a.requirements.experience.map((e) => ({
                label: e.years === 0 ? "Internship (0 yrs)" : `${e.years} year${e.years > 1 ? "s" : ""}`,
                share: e.share,
              }))}
            />
            <RequirementBlock
              title="Work mode"
              rows={a.requirements.workMode.map((w) => ({ label: w.mode, share: w.share }))}
            />
            <RequirementBlock
              title="Education"
              rows={a.requirements.education.map((e) => ({ label: e.label, share: e.share }))}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function RequirementBlock({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; share: number }[];
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold">{title}</p>
      {rows.map((r) => (
        <div key={r.label} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{r.label}</span>
            <span className="tabular">{r.share}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${r.share}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
