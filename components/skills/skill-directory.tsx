"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { skillSlug } from "@/lib/analysis/skill-analysis";
import { SKILL_CATEGORIES } from "@/lib/skills/taxonomy";
import { cn } from "@/lib/utils/cn";

export interface DirectoryItem {
  skill: string;
  category: string;
  demand: number;
  count: number;
}

export function SkillDirectory({ items }: { items: DirectoryItem[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (it) =>
        (category === "All" || it.category === category) &&
        (!q || it.skill.toLowerCase().includes(q)),
    );
  }, [items, query, category]);

  const categories = ["All", ...SKILL_CATEGORIES];

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search skills…"
          className="pl-9"
          aria-label="Search skills"
        />
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
        {categories.map((cat) => (
          <button
            key={cat}
            role="tab"
            aria-selected={category === cat}
            onClick={() => setCategory(cat)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors focus-ring",
              category === cat
                ? "border-primary bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No skills found" description="Try a different search term or category." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((it) => (
            <Link
              key={it.skill}
              href={`/skills/${skillSlug(it.skill)}`}
              className="group focus-ring rounded-lg border bg-card p-4 transition-colors hover:border-primary/50"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium group-hover:text-primary">{it.skill}</span>
                <span className="tabular text-sm font-semibold">{it.demand}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(2, it.demand)}%` }} />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Badge variant="secondary">{it.category}</Badge>
                <span className="text-xs text-muted-foreground">{it.count} postings</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
