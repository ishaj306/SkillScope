"use client";

import Link from "next/link";
import { AlertTriangle, BrainCircuit, Check, CircleDot, Minus, Sparkles } from "lucide-react";
import type { MatchResult, MatchStatus, Priority } from "@/lib/matching/match";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreGauge } from "./score-gauge";
import { skillSlug } from "@/lib/analysis/skill-analysis";
import { formatINR } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const STATUS_META: Record<MatchStatus, { label: string; icon: typeof Check; className: string }> = {
  strong: { label: "Strong", icon: Check, className: "text-success" },
  have: { label: "Have", icon: CircleDot, className: "text-primary" },
  missing: { label: "Missing", icon: Minus, className: "text-muted-foreground" },
};

const PRIORITY_META: Record<Priority, { label: string; variant: "destructive" | "warning" | "muted" }> = {
  high: { label: "High priority", variant: "destructive" },
  medium: { label: "Medium priority", variant: "warning" },
  optional: { label: "Optional", variant: "muted" },
};

export function MatchReport({ result }: { result: MatchResult }) {
  return (
    <div className="space-y-6">
      {/* Score summary */}
      <Card>
        <CardContent className="flex flex-col items-center gap-6 p-6 md:flex-row md:items-center md:gap-8">
          <ScoreGauge score={result.score} />
          <div className="flex-1 space-y-2 text-center md:text-left">
            <h2 className="text-xl font-bold">
              Market Match for {result.roleName}
              {result.location ? ` · ${result.location}` : ""}
            </h2>
            <p className="text-sm text-muted-foreground">
              Based on <span className="font-medium text-foreground">{result.sampleSize}</span> analyzed
              postings. The score is a demand-weighted coverage of this role&apos;s skills — see the{" "}
              <Link href="/methodology" className="text-primary hover:underline">
                methodology
              </Link>
              .
            </p>
            {result.locationFellBack && (
              <p className="inline-flex items-center gap-1.5 text-sm text-warning">
                <AlertTriangle className="size-4" />
                Too few postings for that location — showing all-India results instead.
              </p>
            )}
            {result.salaryContext.median != null && (
              <p className="text-sm text-muted-foreground">
                Median stipend for this role:{" "}
                <span className="font-medium text-foreground">
                  {formatINR(result.salaryContext.median)}/mo
                </span>{" "}
                ({result.salaryContext.sample} postings).
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Readiness — foundation-first, explainable */}
      {result.aiReadiness && (
        <Card className="border-primary/30">
          <CardHeader className="pb-3">
            <CardTitle className="flex flex-wrap items-center gap-2 text-base">
              <BrainCircuit className="size-5 text-primary" />
              AI Readiness
              <span className="tabular text-2xl font-bold">{result.aiReadiness.score}</span>
              <span className="text-sm font-normal text-muted-foreground">/ 100</span>
            </CardTitle>
            <p className="text-sm font-medium">{result.aiReadiness.headline}</p>
            <p className="text-sm text-muted-foreground">{result.aiReadiness.message}</p>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {result.aiReadiness.components.map((c) => (
              <div key={c.label} className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium">{c.label}</span>
                  <span className="tabular text-sm">
                    {c.score}
                    <span className="ml-1 text-xs text-muted-foreground">
                      ·{Math.round(c.weight * 100)}%
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      c.score >= 70 ? "bg-success" : c.score >= 45 ? "bg-primary" : "bg-warning",
                    )}
                    style={{ width: `${Math.max(2, c.score)}%` }}
                  />
                </div>
                {c.missing.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Gaps: {c.missing.slice(0, 3).join(", ")}
                  </p>
                )}
              </div>
            ))}
            <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-4">
              Weighted blend of Foundation (35%), Engineering Practice (25%), AI Skills (20%) and
              Role Alignment (20%) — each computed from your skills and the analyzed postings. See the{" "}
              <Link href="/methodology" className="text-primary hover:underline">
                methodology
              </Link>
              .
            </p>
          </CardContent>
        </Card>
      )}

      {/* ML salary estimate for this profile */}
      {result.salaryEstimate && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-primary" />
              Estimated stipend for your profile
              <Badge variant="muted" className="font-normal">ML estimate</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            {result.salaryEstimate.reliable ? (
              <>
                <div>
                  <p className="text-3xl font-bold tabular">
                    {formatINR(result.salaryEstimate.estimate)}
                    <span className="ml-1 text-base font-normal text-muted-foreground">/mo</span>
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Likely range {formatINR(result.salaryEstimate.low)}–
                    {formatINR(result.salaryEstimate.high)} · from your role, location and skills.
                  </p>
                </div>
                <p className="max-w-xs text-xs text-muted-foreground">
                  Ridge-regression model · test R²{" "}
                  <span className="tabular font-medium text-foreground">
                    {result.salaryEstimate.metrics.r2.toFixed(2)}
                  </span>
                  , ±{formatINR(result.salaryEstimate.metrics.mae)} typical error.{" "}
                  {result.salaryEstimate.trainedOnDemo && "Trained on demo data. "}
                  An associative estimate, not a guarantee.
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                The salary model doesn&apos;t have enough signal on the current dataset to give a
                reliable estimate (held-out R²{" "}
                <span className="tabular">{result.salaryEstimate.metrics.r2.toFixed(2)}</span>). Real
                stipend data here is sparse and wide-ranging — we&apos;d rather show nothing than a
                misleading number. See the median for this role above instead.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Learning path — the key output */}
      {result.learningPath.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your learning path</CardTitle>
            <p className="text-sm text-muted-foreground">
              Prioritized by demand and how naturally each skill fits alongside what you already know.
            </p>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3">
              {result.learningPath.map((gap, i) => (
                <li key={gap.skill} className="flex gap-4 rounded-lg border p-4">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {i + 1}
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/skills/${skillSlug(gap.skill)}`}
                        className="font-semibold hover:text-primary hover:underline"
                      >
                        {gap.skill}
                      </Link>
                      <Badge variant={PRIORITY_META[gap.priority].variant}>
                        {PRIORITY_META[gap.priority].label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{gap.demand}% demand</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{gap.reason}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}

      {/* Gaps by priority */}
      <div className="grid gap-4 md:grid-cols-3">
        {(["high", "medium", "optional"] as Priority[]).map((p) => {
          const gaps = result.gapsByPriority[p];
          return (
            <Card key={p}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Badge variant={PRIORITY_META[p].variant}>{PRIORITY_META[p].label}</Badge>
                  <span className="text-muted-foreground">{gaps.length}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {gaps.length > 0 ? (
                  <ul className="space-y-1.5">
                    {gaps.map((g) => (
                      <li key={g.skill} className="flex items-center justify-between text-sm">
                        <Link href={`/skills/${skillSlug(g.skill)}`} className="hover:text-primary hover:underline">
                          {g.skill}
                        </Link>
                        <span className="tabular text-muted-foreground">{g.demand}%</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">None — nicely covered.</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Full breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Skill-by-skill breakdown</CardTitle>
          <p className="text-sm text-muted-foreground">
            Every role-relevant skill (≥ 8% demand), weighted by demand, and whether you have it.
          </p>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 sm:grid-cols-2">
            {result.breakdown.map((row) => {
              const meta = STATUS_META[row.status];
              const Icon = meta.icon;
              return (
                <li
                  key={row.skill}
                  className={cn(
                    "flex items-center justify-between rounded-md border px-3 py-2 text-sm",
                    row.status === "missing" && "border-dashed",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon className={cn("size-4", meta.className)} />
                    <span className={cn(row.status === "missing" && "text-muted-foreground")}>
                      {row.skill}
                    </span>
                  </span>
                  <span className="tabular text-xs text-muted-foreground">{row.demand}%</span>
                </li>
              );
            })}
          </ul>

          {result.additionalSkills.length > 0 && (
            <div className="mt-5 border-t pt-4">
              <p className="mb-2 text-sm font-medium">Transferable skills you listed</p>
              <p className="mb-3 text-xs text-muted-foreground">
                Not part of this role&apos;s core demand, so they don&apos;t affect the score — but still useful.
              </p>
              <div className="flex flex-wrap gap-2">
                {result.additionalSkills.map((s) => (
                  <Badge key={s} variant="outline">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
