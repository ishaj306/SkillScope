import type { Metadata } from "next";
import { Briefcase, IndianRupee, Layers, MapPin, TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { DemoBadge } from "@/components/demo-badge";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/market/filter-bar";
import { ChartCard } from "@/components/charts/chart-card";
import { BarDemand } from "@/components/charts/bar-demand";
import { RoleDonut } from "@/components/charts/role-donut";
import { TrendLines } from "@/components/charts/trend-lines";
import { LocationBars } from "@/components/charts/location-bars";
import { SalaryScatter } from "@/components/charts/salary-scatter";
import { SkillNetworkGraph } from "@/components/charts/skill-network";
import { Card, CardContent } from "@/components/ui/card";

import { POSTINGS } from "@/lib/data/dataset";
import { applyFilter } from "@/lib/analysis/filters";
import { parseFilter, describeFilter } from "@/lib/analysis/parse-filter";
import { marketOverview, roleDistribution } from "@/lib/analysis/overview";
import { topSkills } from "@/lib/analysis/frequency";
import { trendMovers } from "@/lib/analysis/trends";
import { skillNetwork } from "@/lib/analysis/cooccurrence";
import { skillDemandByLocation } from "@/lib/analysis/location";
import { skillSalaryScatter } from "@/lib/analysis/salary";
import { marketInsights } from "@/lib/analysis/insights";
import { aiMarketOverview } from "@/lib/analysis/ai-advantage";
import { getRoleBySlug } from "@/lib/skills/roles";
import { formatINR } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Market Dashboard",
  description:
    "Explore skill demand, trends, co-occurrence, salary and location analysis across analyzed internship postings.",
};

export default async function MarketPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filter = parseFilter(params);
  const postings = applyFilter(POSTINGS, filter);

  const overview = marketOverview(postings);
  const top = topSkills(postings, 12);
  const topSkillNames = top.slice(0, 4).map((s) => s.skill);
  const roles = roleDistribution(postings).map((r) => ({
    role: getRoleBySlug(r.role)?.shortName ?? r.role,
    count: r.count,
  }));
  const { rising } = trendMovers(postings, topSkills(postings, 20).map((s) => s.skill), 5);
  const network = skillNetwork(postings, 14, 26);
  const locationRows = skillDemandByLocation(postings, topSkillNames);
  const scatter = skillSalaryScatter(postings, topSkills(postings, 16).map((s) => s.skill));
  const insights = marketInsights(postings);
  const ai = aiMarketOverview(postings);
  const activeFilters = describeFilter(filter);

  return (
    <>
      <PageHeader
        eyebrow="Market intelligence"
        title="Market Dashboard"
        description="What does the market want? Every chart is computed from the analyzed postings and responds to the filters below."
        actions={<DemoBadge />}
      />

      <div className="container space-y-8 py-8">
        <FilterBar />

        {postings.length === 0 ? (
          <EmptyState
            title="No postings match these filters"
            description="Try removing a filter — some role/location/date combinations have no postings in the dataset."
          />
        ) : (
          <>
            {activeFilters.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Showing <span className="font-medium text-foreground">{postings.length}</span> postings
                · {activeFilters.join(" · ")}
              </p>
            )}

            {/* Overview cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Postings" value={overview.totalPostings.toLocaleString("en-IN")} icon={Briefcase} />
              <StatCard label="Skills tracked" value={overview.skillsTracked} icon={Layers} />
              <StatCard
                label="Median stipend"
                value={formatINR(overview.medianSalary)}
                hint={`${overview.salaryCoverage}% report pay`}
                icon={IndianRupee}
              />
              <StatCard
                label="Locations"
                value={overview.locationsAnalyzed}
                hint={`${overview.remoteShare}% remote`}
                icon={MapPin}
              />
            </div>

            {/* Insights */}
            {insights.length > 0 && (
              <Card>
                <CardContent className="grid gap-3 p-5 md:grid-cols-2">
                  {insights.map((insight, i) => (
                    <div key={i} className="flex gap-2.5 text-sm">
                      <TrendingUp className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{insight.text}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* AI vs foundation callout for this segment */}
            <Card className="border-primary/30 bg-primary/[0.03]">
              <CardContent className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
                <p className="text-sm">
                  <strong>AI is entering this segment:</strong> {ai.anyAIShare}% of these postings
                  mention an AI skill, while {ai.foundationShare}% still require a fundamental
                  {ai.topAISkill ? ` (top AI skill: ${ai.topAISkill.skill}, ${ai.topAISkill.demand}%)` : ""}.
                </p>
                <a
                  href="/ai-advantage"
                  className="shrink-0 text-sm font-medium text-primary hover:underline"
                >
                  AI Advantage →
                </a>
              </CardContent>
            </Card>

            {/* Row: top skills + role mix */}
            <div className="grid gap-6 lg:grid-cols-3">
              <ChartCard
                title="Top skills by demand"
                question="Which skills appear in the most postings?"
                className="lg:col-span-2"
              >
                <BarDemand data={top} height={420} colorByIndex />
              </ChartCard>
              <ChartCard
                title="Role mix"
                question="How are postings distributed across roles?"
              >
                <RoleDonut data={roles} height={300} />
                <ul className="mt-4 space-y-1.5 text-sm">
                  {roles.slice(0, 5).map((r) => (
                    <li key={r.role} className="flex justify-between">
                      <span className="text-muted-foreground">{r.role}</span>
                      <span className="tabular font-medium">{r.count}</span>
                    </li>
                  ))}
                </ul>
              </ChartCard>
            </div>

            {/* Row: trends + network */}
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard
                title="Rising skills over time"
                question="Which skills are gaining demand across the window?"
                description="Half-year buckets. Movement is descriptive, not a forecast."
              >
                {rising.length > 0 ? (
                  <TrendLines series={rising.map((r) => ({ skill: r.skill, points: r.points }))} height={340} />
                ) : (
                  <EmptyState title="Not enough data" description="Widen the filters to see trends." />
                )}
              </ChartCard>
              <ChartCard
                title="Skill co-occurrence"
                question="Which skills tend to appear together?"
                description="Node size = demand · line thickness = how often the pair co-occurs."
              >
                <SkillNetworkGraph network={network} />
              </ChartCard>
            </div>

            {/* Row: location + salary */}
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard
                title="Demand by location"
                question="How does demand for top skills vary across cities?"
                description={`Top skills: ${topSkillNames.join(", ")}`}
              >
                <LocationBars rows={locationRows} skills={topSkillNames} height={360} />
              </ChartCard>
              <ChartCard
                title="Demand vs compensation"
                question="Do more-demanded skills track higher median stipends?"
                description="Associative only — not causal. Bubble size = sample."
              >
                {scatter.length > 0 ? (
                  <SalaryScatter data={scatter} height={360} />
                ) : (
                  <EmptyState title="Not enough salary data" description="Too few postings report pay under these filters." />
                )}
              </ChartCard>
            </div>
          </>
        )}
      </div>
    </>
  );
}
