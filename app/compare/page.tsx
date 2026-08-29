import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { DemoBadge } from "@/components/demo-badge";
import { ComparePicker } from "@/components/compare/compare-picker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";

import { POSTINGS } from "@/lib/data/dataset";
import { ROLES } from "@/lib/skills/roles";
import { compareRoles } from "@/lib/analysis/compare";
import { skillSlug } from "@/lib/analysis/skill-analysis";
import { formatINR } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Compare Roles",
  description:
    "Compare two tech roles side by side — skill demand, salary, distinctive skills and shared foundations.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const a = (typeof params.a === "string" && params.a) || ROLES[0].slug;
  const b = (typeof params.b === "string" && params.b) || ROLES[2].slug;

  const comparison = compareRoles(POSTINGS, a, b);

  return (
    <>
      <PageHeader
        eyebrow="Compare"
        title="Compare two paths"
        description="Deciding between roles? See how their skill demand, salary and locations differ in the analyzed data."
        actions={<DemoBadge />}
      />

      <div className="container space-y-8 py-8">
        <ComparePicker a={a} b={b} />

        {!comparison || a === b ? (
          <EmptyState
            title={a === b ? "Pick two different roles" : "Roles not found"}
            description="Choose distinct roles above to see the comparison."
          />
        ) : (
          <>
            {/* Headline cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              {comparison.roles.map((r, i) => (
                <Card key={r.slug}>
                  <CardContent className="flex items-center justify-between p-5">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">
                        Role {i === 0 ? "A" : "B"}
                      </p>
                      <Link href={`/roles/${r.slug}`} className="text-lg font-semibold hover:text-primary hover:underline">
                        {r.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">{r.postings} postings</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Median stipend</p>
                      <p className="text-lg font-bold tabular">
                        {formatINR(i === 0 ? comparison.salary.a : comparison.salary.b)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Skill demand comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Skill demand, side by side</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Demand (% of each role&apos;s postings). Bars extend from the centre —{" "}
                  <span className="text-primary">{comparison.roles[0].name}</span> left,{" "}
                  <span className="text-[hsl(200_45%_45%)]">{comparison.roles[1].name}</span> right.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {comparison.skillRows.map((row) => (
                  <div key={row.skill} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-sm">
                    <div className="flex items-center justify-end gap-2">
                      <span className="tabular text-xs text-muted-foreground">{row.a}%</span>
                      <div className="h-2.5 w-full max-w-[160px] overflow-hidden rounded-full bg-muted">
                        <div
                          className="ml-auto h-full rounded-full bg-primary"
                          style={{ width: `${row.a}%` }}
                        />
                      </div>
                    </div>
                    <Link
                      href={`/skills/${skillSlug(row.skill)}`}
                      className="whitespace-nowrap text-center text-xs font-medium hover:text-primary hover:underline"
                    >
                      {row.skill}
                    </Link>
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-full max-w-[160px] overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-[hsl(200_45%_45%)]"
                          style={{ width: `${row.b}%` }}
                        />
                      </div>
                      <span className="tabular text-xs text-muted-foreground">{row.b}%</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Distinctive + shared */}
            <div className="grid gap-4 md:grid-cols-3">
              <DistinctiveCard title={`More for ${comparison.roles[0].name}`} skills={comparison.distinctiveA} variant="default" />
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Shared foundation</CardTitle>
                </CardHeader>
                <CardContent>
                  {comparison.sharedSkills.length ? (
                    <div className="flex flex-wrap gap-2">
                      {comparison.sharedSkills.map((s) => (
                        <Badge key={s} variant="secondary">{s}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Little overlap between these roles.</p>
                  )}
                </CardContent>
              </Card>
              <DistinctiveCard title={`More for ${comparison.roles[1].name}`} skills={comparison.distinctiveB} variant="default" />
            </div>
          </>
        )}
      </div>
    </>
  );
}

function DistinctiveCard({
  title,
  skills,
}: {
  title: string;
  skills: string[];
  variant?: "default";
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {skills.length ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <Badge key={s} variant="default">{s}</Badge>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No strongly distinctive skills.</p>
        )}
      </CardContent>
    </Card>
  );
}
