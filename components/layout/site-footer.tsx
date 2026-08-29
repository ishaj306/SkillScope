import Link from "next/link";
import { Github } from "lucide-react";
import { Logo } from "./logo";
import { SITE, NAV_LINKS } from "@/lib/site";
import { METADATA } from "@/lib/data/dataset";
import { DemoBadge } from "@/components/demo-badge";

export function SiteFooter() {
  return (
    <footer className="border-t bg-card/40">
      <div className="container py-10">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-sm space-y-3">
            <Logo />
            <p className="text-sm text-muted-foreground">{SITE.tagline}</p>
            <DemoBadge />
          </div>

          <nav className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm" aria-label="Footer">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            <a
              href={SITE.github}
              className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
              target="_blank"
              rel="noreferrer noopener"
            >
              <Github className="size-4" /> GitHub
            </a>
          </nav>
        </div>

        <div className="mt-8 border-t pt-6 text-xs text-muted-foreground">
          <p>
            SkillScope provides market insights based on the analyzed dataset. Job postings do not
            represent the entire technology job market, and recommendations are informational rather
            than guarantees of employment.
          </p>
          <p className="mt-2">
            {METADATA.isDemo
              ? `Demo dataset · ${METADATA.totalPostings} synthetic postings`
              : `${METADATA.source} · ${METADATA.totalPostings} postings`}{" "}
            · {METADATA.dateRange.start} to {METADATA.dateRange.end}. Open-source under MIT.
          </p>
          {METADATA.source.includes("Adzuna") && (
            <p className="mt-2">
              Job data provided by{" "}
              <a
                href="https://www.adzuna.com/"
                target="_blank"
                rel="noreferrer noopener"
                className="underline hover:text-foreground"
              >
                Jobs by Adzuna
              </a>
              .
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
