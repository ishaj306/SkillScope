import { cn } from "@/lib/utils/cn";

/** Circular market-match gauge (0-100). Pure SVG, theme-aware. */
export function ScoreGauge({ score, size = 168 }: { score: number; size?: number }) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = c - (clamped / 100) * c;

  const intent =
    clamped >= 70 ? "text-success" : clamped >= 45 ? "text-primary" : "text-warning";

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          className={cn("transition-all", intent)}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-bold tabular">{clamped}</span>
        <span className="text-xs text-muted-foreground">/ 100 match</span>
      </div>
    </div>
  );
}
