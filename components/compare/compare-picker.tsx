"use client";

import { useRouter } from "next/navigation";
import { ArrowLeftRight } from "lucide-react";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ROLES } from "@/lib/skills/roles";

export function ComparePicker({ a, b }: { a: string; b: string }) {
  const router = useRouter();

  const go = (nextA: string, nextB: string) => {
    router.replace(`/compare?a=${nextA}&b=${nextB}`, { scroll: false });
  };

  return (
    <div className="flex flex-col items-end gap-4 rounded-lg border bg-card p-4 sm:flex-row">
      <div className="w-full space-y-1.5">
        <Label htmlFor="roleA">Role A</Label>
        <Select id="roleA" value={a} onChange={(e) => go(e.target.value, b)}>
          {ROLES.map((r) => (
            <option key={r.slug} value={r.slug}>
              {r.name}
            </option>
          ))}
        </Select>
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="shrink-0"
        aria-label="Swap roles"
        onClick={() => go(b, a)}
      >
        <ArrowLeftRight className="size-4" />
      </Button>

      <div className="w-full space-y-1.5">
        <Label htmlFor="roleB">Role B</Label>
        <Select id="roleB" value={b} onChange={(e) => go(a, e.target.value)}>
          {ROLES.map((r) => (
            <option key={r.slug} value={r.slug}>
              {r.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
