import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { skillSlug } from "@/lib/analysis/skill-analysis";

interface SkillBarProps {
  skill: string;
  /** 0-100 */
  demand: number;
  /** Optional right-aligned annotation instead of the % (e.g. a status). */
  annotation?: string;
  /** Bar color intent. */
  intent?: "primary" | "success" | "warning" | "muted";
  href?: string | false;
  className?: string;
}

const INTENT: Record<NonNullable<SkillBarProps["intent"]>, string> = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  muted: "bg-muted-foreground/50",
};

/** A labelled horizontal demand bar. Links to the skill page by default. */
export function SkillBar({
  skill,
  demand,
  annotation,
  intent = "primary",
  href,
  className,
}: SkillBarProps) {
  const to = href === false ? null : href ?? `/skills/${skillSlug(skill)}`;
  const Label = to ? (
    <Link href={to} className="font-medium hover:text-primary hover:underline">
      {skill}
    </Link>
  ) : (
    <span className="font-medium">{skill}</span>
  );

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between text-sm">
        {Label}
        <span className="tabular text-muted-foreground">{annotation ?? `${demand}%`}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full", INTENT[intent])}
          style={{ width: `${Math.max(2, Math.min(100, demand))}%` }}
        />
      </div>
    </div>
  );
}
