import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { DemoBadge } from "@/components/demo-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { POSTINGS } from "@/lib/data/dataset";
import { roleSummaries } from "@/lib/analysis/role-analysis";
import { formatINR } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Roles",
  description:
    "Role-specific skill demand for Java Backend, Full Stack, Data Analyst, ML and more. Every ranking is computed from the analyzed postings.",
};

export default function RolesPage() {
  const summaries = roleSummaries(POSTINGS);

  return (
    <>
      <PageHeader
        eyebrow="Role explorer"
        title="Explore roles"
        description="Skill demand is computed per role — because one giant ranking hides what actually matters for the path you're targeting."
        actions={<DemoBadge />}
      />

      <div className="container py-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {summaries.map(({ role, postings, topSkills, medianSalary }) => (
            <Link
              key={role.slug}
              href={`/roles/${role.slug}`}
              className="group focus-ring rounded-lg"
            >
              <Card className="h-full transition-colors group-hover:border-primary/50">
                <CardContent className="flex h-full flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold leading-tight">{role.name}</h2>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                  <div className="mt-auto space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {topSkills.map((s) => (
                        <Badge key={s} variant="secondary">
                          {s}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center justify-between border-t pt-3 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="size-3.5" />
                        {postings} postings
                      </span>
                      <span className="tabular">{formatINR(medianSalary)}/mo median</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
