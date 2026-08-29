import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Database,
  GitCompareArrows,
  LineChart,
  ListChecks,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DemoBadge } from "@/components/demo-badge";
import { BarDemand } from "@/components/charts/bar-demand";
import { ChartCard } from "@/components/charts/chart-card";
import { Logo } from "@/components/layout/logo";
import { POSTINGS, METADATA } from "@/lib/data/dataset";
import { marketOverview } from "@/lib/analysis/overview";
import { topSkills } from "@/lib/analysis/frequency";
import { marketInsights } from "@/lib/analysis/insights";
import { aiMarketOverview } from "@/lib/analysis/ai-advantage";
import { formatINR } from "@/lib/utils/format";

export default function HomePage() {
  const overview = marketOverview(POSTINGS);
  const top = topSkills(POSTINGS, 8);
  const insights = marketInsights(POSTINGS).slice(0, 3);
  const ai = aiMarketOverview(POSTINGS);

  const stats = [
    { label: "Postings analyzed", value: overview.totalPostings.toLocaleString("en-IN") },
    { label: "Roles", value: overview.rolesAnalyzed },
    { label: "Skills tracked", value: overview.skillsTracked },
    { label: "Locations", value: overview.locationsAnalyzed },
  ];

  const steps = [
    { icon: Database, title: "Job data", body: "Cleaned, normalized internship & entry-level postings." },
    { icon: LineChart, title: "Analysis", body: "Demand, co-occurrence, trends and salary — computed, not guessed." },
    { icon: Compass, title: "Market insights", body: "Role-specific skill requirements and combinations." },
    { icon: Target, title: "Your skills", body: "Enter what you know and pick a target role." },
    { icon: ListChecks, title: "Skill gap", body: "A transparent match score and a prioritized learning path." },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div className="container flex flex-col items-center gap-6 py-20 text-center md:py-28">
          <DemoBadge />
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
            Know what the market wants.{" "}
            <span className="text-primary">Know what you&apos;re missing.</span>
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Analyze internship and entry-level tech job data to discover the skills companies demand
            — then compare your profile against the market to find your skill gaps.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/market">
                Explore the Market <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/profile">Analyze My Skills</Link>
            </Button>
          </div>

          {/* Live stat strip */}
          <dl className="mt-8 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-lg border bg-card/60 p-4">
                <dt className="text-xs text-muted-foreground">{s.label}</dt>
                <dd className="text-2xl font-bold tabular">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-muted-foreground">
            {METADATA.isDemo ? "Demo dataset" : METADATA.source} · {METADATA.dateRange.start} to{" "}
            {METADATA.dateRange.end}
          </p>
        </div>
      </section>

      {/* The problem */}
      <section className="container grid gap-8 py-16 md:grid-cols-2 md:items-center">
        <div className="space-y-4">
          <Badge variant="secondary">The problem</Badge>
          <h2 className="text-3xl font-bold tracking-tight">
            Students learn skills based on advice, trends, and curriculum — not evidence.
          </h2>
          <p className="text-muted-foreground">
            &ldquo;I know Java, so I&apos;m ready for a backend internship.&rdquo; But real postings
            often also ask for Spring Boot, REST APIs, SQL, Git, testing and Docker. SkillScope turns
            job-market data into evidence-based guidance, so you can see the gap before an interviewer
            does.
          </p>
          <Button asChild variant="link" className="px-0">
            <Link href="/methodology">
              How we analyze the data <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <ChartCard
          title="Most in-demand skills"
          question="Which skills appear most across all analyzed postings?"
        >
          <BarDemand data={top} height={320} colorByIndex />
        </ChartCard>
      </section>

      {/* How it works */}
      <section className="border-y bg-card/30">
        <div className="container py-16">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary">How it works</Badge>
            <h2 className="mt-3 text-3xl font-bold tracking-tight">
              Data → Analysis → Evidence → Your skill gap
            </h2>
          </div>
          <ol className="mt-10 grid gap-4 md:grid-cols-5">
            {steps.map((step, i) => (
              <li key={step.title}>
                <Card className="h-full">
                  <CardContent className="space-y-3 p-5">
                    <div className="flex items-center justify-between">
                      <div className="rounded-lg bg-primary/10 p-2 text-primary">
                        <step.icon className="size-5" />
                      </div>
                      <span className="text-sm font-semibold text-muted-foreground">
                        0{i + 1}
                      </span>
                    </div>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.body}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Insights preview */}
      <section className="container py-16">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <div className="space-y-4">
            <Badge variant="secondary">Market intelligence</Badge>
            <h2 className="text-3xl font-bold tracking-tight">Every insight comes from the data.</h2>
            <p className="text-muted-foreground">
              No hardcoded claims. Each statement below is computed from the {overview.totalPostings}{" "}
              analyzed postings the moment this page renders.
            </p>
            <ul className="space-y-3">
              {insights.map((insight, i) => (
                <li key={i} className="flex gap-3 rounded-lg border bg-card p-4">
                  <TrendingUp className="mt-0.5 size-5 shrink-0 text-primary" />
                  <p className="text-sm">{insight.text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="space-y-1 p-5">
                <p className="text-sm text-muted-foreground">Median stipend</p>
                <p className="text-3xl font-bold tabular">{formatINR(overview.medianSalary)}</p>
                <p className="text-xs text-muted-foreground">
                  per month · {overview.salaryCoverage}% of postings report pay
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1 p-5">
                <p className="text-sm text-muted-foreground">Remote share</p>
                <p className="text-3xl font-bold tabular">{overview.remoteShare}%</p>
                <p className="text-xs text-muted-foreground">of analyzed postings</p>
              </CardContent>
            </Card>
            <Card className="sm:col-span-2">
              <CardContent className="flex items-center justify-between gap-4 p-5">
                <div>
                  <p className="font-semibold">Compare two career paths</p>
                  <p className="text-sm text-muted-foreground">
                    See how roles differ in skills, salary and location.
                  </p>
                </div>
                <Button asChild variant="secondary" size="icon">
                  <Link href="/compare" aria-label="Compare roles">
                    <GitCompareArrows className="size-5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* AI Advantage */}
      <section className="border-y bg-card/30">
        <div className="container grid gap-8 py-16 md:grid-cols-2 md:items-center">
          <div className="space-y-4">
            <Badge variant="default" className="gap-1.5">
              <Sparkles className="size-3" /> AI Advantage
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight">
              AI changes the tools. Fundamentals change what you can do with them.
            </h2>
            <p className="text-muted-foreground">
              SkillScope shows where AI is entering the market — and which foundational skills still
              power the work behind it. AI-related skills appear in{" "}
              <strong className="text-foreground">{ai.anyAIShare}%</strong> of analyzed postings,
              while fundamentals remain present in{" "}
              <strong className="text-foreground">{ai.foundationShare}%</strong>.
            </p>
            <Button asChild>
              <Link href="/ai-advantage">
                Explore AI Advantage <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Card>
              <CardContent className="space-y-1 p-5">
                <p className="text-sm text-muted-foreground">AI is the multiplier</p>
                <p className="text-2xl font-bold tabular">{ai.anyAIShare}%</p>
                <p className="text-xs text-muted-foreground">postings mention an AI skill</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1 p-5">
                <p className="text-sm text-muted-foreground">Fundamentals are the foundation</p>
                <p className="text-2xl font-bold tabular">{ai.foundationShare}%</p>
                <p className="text-xs text-muted-foreground">postings need a fundamental</p>
              </CardContent>
            </Card>
            {ai.topAISkill && (
              <Card className="sm:col-span-2">
                <CardContent className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-semibold">Fastest-growing AI skill: {ai.topAISkill.skill}</p>
                    <p className="text-sm text-muted-foreground">
                      In {ai.topAISkill.demand}% of postings — still built on programming and APIs.
                    </p>
                  </div>
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    <Sparkles className="size-5" />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Skill gap CTA */}
      <section className="border-t bg-card/30">
        <div className="container flex flex-col items-center gap-6 py-16 text-center">
          <Logo className="scale-110" />
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight">
            Where do you stand against the market?
          </h2>
          <p className="max-w-xl text-muted-foreground">
            Enter your skills, pick a target role, and get a transparent match score with a
            prioritized list of what to learn next.
          </p>
          <Button asChild size="lg">
            <Link href="/profile">
              Analyze my skills <ArrowRight className="size-4" />
            </Link>
          </Button>
          <p className="max-w-xl text-xs text-muted-foreground">
            SkillScope provides market insights based on the analyzed dataset. Recommendations are
            informational rather than guarantees of employment.
          </p>
        </div>
      </section>
    </>
  );
}
