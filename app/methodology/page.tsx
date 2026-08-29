import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Database, Calculator, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { DemoBadge } from "@/components/demo-badge";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { POSTINGS, METADATA } from "@/lib/data/dataset";
import { salaryCoverage } from "@/lib/analysis/salary";
import { SKILL_NAMES } from "@/lib/skills/taxonomy";
import { ROLES } from "@/lib/skills/roles";

export const metadata: Metadata = {
  title: "Methodology",
  description:
    "How SkillScope collects, cleans and analyzes data, and exactly how the transparent Market Match score is calculated.",
};

export default function MethodologyPage() {
  const coverage = salaryCoverage(POSTINGS);
  const missingSalary = 100 - coverage.share;

  return (
    <>
      <PageHeader
        eyebrow="Transparency"
        title="Methodology"
        description="Every number in SkillScope traces back to a dataset calculation. Here's exactly how it works — including what it can't tell you."
        actions={<DemoBadge />}
      />

      <div className="container max-w-4xl space-y-10 py-8">
        {/* Dataset */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Database className="size-5 text-primary" /> The dataset
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Postings" value={METADATA.totalPostings} />
            <StatCard label="Roles" value={ROLES.length} />
            <StatCard label="Skills tracked" value={SKILL_NAMES.length} />
            <StatCard label="Missing salary" value={`${missingSalary.toFixed(0)}%`} hint="realistic incompleteness" />
          </div>
          <Card className="border-warning/40 bg-warning/5">
            <CardContent className="flex gap-3 p-4 text-sm">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" />
              {METADATA.isDemo ? (
                <p>
                  <strong>This is a synthetic demo dataset</strong> ({METADATA.dateRange.start} to{" "}
                  {METADATA.dateRange.end}). Companies, salaries and postings are invented and clearly
                  labelled. No real-world statistics are represented. The pipeline is built to ingest
                  real, legally-obtained data by replacing the processed dataset.
                </p>
              ) : (
                <p>
                  <strong>Live data from {METADATA.source}</strong> ({METADATA.dateRange.start} to{" "}
                  {METADATA.dateRange.end}). Postings were fetched from a permitted source, then
                  cleaned, skill-extracted and role-classified by the pipeline below. Job postings do
                  not represent the entire market, and salary data is incomplete — figures describe
                  only this analyzed sample.
                </p>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Pipeline */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold">Cleaning &amp; normalization</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <PipelineCard title="Skill normalization" body='Aliases collapse to canonical names — "springboot", "Spring-Boot" → "Spring Boot"; "postgres", "PostgreSQL DB" → "PostgreSQL". Unknown tokens are dropped, never guessed.' />
            <PipelineCard title="Location normalization" body='City variants unify — "Bangalore" → "Bengaluru"; "gurgaon", "noida" → "Delhi NCR".' />
            <PipelineCard title="Salary normalization" body="Currency strings like ₹25,000 and 25k parse to monthly INR; implausible values (outside ₹3k–₹300k) become null rather than skewing stats." />
            <PipelineCard title="Deduplication" body="Repeated ids and same company/role/location/title collapse to a single posting." />
          </div>
        </section>

        {/* Scoring */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Calculator className="size-5 text-primary" /> The Market Match score
          </h2>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Demand-weighted coverage — no black box, no LLM</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <ol className="list-decimal space-y-2 pl-5">
                <li>Take the target role&apos;s postings (optionally within a city).</li>
                <li>
                  For each skill, <strong>demand</strong> = the share of those postings that list it.
                </li>
                <li>
                  Keep skills with demand ≥ 8% as the role&apos;s relevant set. Each skill&apos;s
                  <strong> weight is its demand</strong>.
                </li>
                <li>
                  <strong>Market Match</strong> = 100 × (sum of weights of skills you have) ÷ (sum of
                  weights of all considered skills).
                </li>
              </ol>
              <div className="rounded-md border bg-muted/40 p-3 font-mono text-xs">
                score = 100 × Σ(weight of held skills) / Σ(weight of all considered skills)
              </div>
              <p className="text-muted-foreground">
                Gaps are then ordered by <code>0.7 × demand + 0.3 × adjacency</code>, where adjacency
                is how often a missing skill appears alongside skills you already have. This produces a
                learning path, not a random list.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI Readiness — foundation-first, no LLM</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>
                The AI Readiness score is a documented weighted blend, computed from your skills and
                the analyzed postings — never generated by an AI model:
              </p>
              <code className="block rounded-md bg-muted px-3 py-2 text-xs text-foreground">
                readiness = 0.35·Foundation + 0.25·Engineering + 0.20·AI&nbsp;Skills + 0.20·Role&nbsp;Alignment
              </code>
              <p>
                Each component is a demand-weighted coverage ratio. Foundation excludes
                engineering-practice skills so nothing is double-counted, and the guidance is chosen
                from your <em>weakest</em> component — a strong AI score never hides a shaky
                foundation.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Limitations */}
        <section className="space-y-4">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <ShieldCheck className="size-5 text-primary" /> What it can&apos;t tell you
          </h2>
          <ul className="space-y-2 text-sm">
            {[
              "Job postings are a sample, not the entire job market.",
              "Some postings omit skills, or list nice-to-haves as requirements.",
              "Salary/co-occurrence relationships are associative, never causal.",
              "Trend directions describe the analyzed window — they are not forecasts.",
              "The match score is a coverage ratio, not a probability of being hired.",
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-muted-foreground" />
                {t}
              </li>
            ))}
          </ul>
          <Card className="bg-card/60">
            <CardContent className="p-4 text-sm text-muted-foreground">
              SkillScope provides market insights based on the analyzed dataset. Job postings do not
              represent the entire technology job market, and recommendations are informational rather
              than guarantees of employment.
            </CardContent>
          </Card>
          <p className="text-sm text-muted-foreground">
            Read more in <Link href="/roles" className="text-primary hover:underline">role analyses</Link>{" "}
            or start your <Link href="/profile" className="text-primary hover:underline">skill match</Link>.
          </p>
        </section>
      </div>
    </>
  );
}

function PipelineCard({ title, body }: { title: string; body: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{body}</p>
      </CardContent>
    </Card>
  );
}

/** Links to the markdown docs in the repo (rendered on GitHub). */
