import { cn } from "@/lib/utils/cn";

/** SkillScope wordmark with a small radar/scope glyph. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <svg viewBox="0 0 24 24" className="size-6 text-primary" aria-hidden="true" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" opacity="0.35" />
        <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.75" opacity="0.6" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        <path d="M12 12 19 6.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
      <span className="text-lg">
        Skill<span className="text-primary">Scope</span>
      </span>
    </span>
  );
}
