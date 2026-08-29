"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ROLES } from "@/lib/skills/roles";
import { LOCATIONS } from "@/lib/data/locations";

const WORK_MODES = ["On-site", "Hybrid", "Remote"];
const EXPERIENCE = [
  { value: "0", label: "Internship (0 yrs)" },
  { value: "1", label: "≤ 1 year" },
  { value: "2", label: "≤ 2 years" },
];
const SINCE = [
  { value: "", label: "All dates" },
  { value: "2025-01-01", label: "Since 2025" },
  { value: "2026-01-01", label: "Since 2026" },
];

export function FilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router],
  );

  const hasFilters = ["role", "location", "workMode", "maxExp", "since"].some((k) =>
    params.get(k),
  );

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Role">
          <Select value={params.get("role") ?? ""} onChange={(e) => setParam("role", e.target.value)}>
            <option value="">All roles</option>
            {ROLES.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.shortName}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Location">
          <Select
            value={params.get("location") ?? ""}
            onChange={(e) => setParam("location", e.target.value)}
          >
            <option value="">All locations</option>
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Work mode">
          <Select
            value={params.get("workMode") ?? ""}
            onChange={(e) => setParam("workMode", e.target.value)}
          >
            <option value="">Any mode</option>
            {WORK_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Experience">
          <Select value={params.get("maxExp") ?? ""} onChange={(e) => setParam("maxExp", e.target.value)}>
            <option value="">Any experience</option>
            {EXPERIENCE.map((e) => (
              <option key={e.value} value={e.value}>
                {e.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Posted">
          <Select value={params.get("since") ?? ""} onChange={(e) => setParam("since", e.target.value)}>
            {SINCE.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      {hasFilters && (
        <div className="mt-3 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.replace(pathname, { scroll: false })}
          >
            <RotateCcw className="size-3.5" /> Reset filters
          </Button>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
