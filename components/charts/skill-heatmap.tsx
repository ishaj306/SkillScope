import { cn } from "@/lib/utils/cn";

interface HeatmapProps {
  /** Column headers (roles). */
  columns: { key: string; label: string }[];
  /** Rows: skill name + demand per column key (0-100). */
  rows: { skill: string; values: Record<string, number> }[];
}

/** RGBA fill from an indigo base, intensity scaled by demand. */
function cellStyle(demand: number): { backgroundColor: string; color: string } {
  const alpha = 0.08 + (Math.min(100, demand) / 100) * 0.92;
  return {
    backgroundColor: `rgba(82, 97, 190, ${alpha.toFixed(3)})`,
    color: alpha > 0.55 ? "white" : "hsl(var(--foreground))",
  };
}

/**
 * Skill × role heatmap. Colour encodes demand; the number is always
 * printed too, so information is never conveyed by colour alone.
 */
export function SkillHeatmap({ columns, rows }: HeatmapProps) {
  return (
    <div className="scroll-x">
      <table className="w-full border-separate border-spacing-1 text-sm">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-card p-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Skill
            </th>
            {columns.map((c) => (
              <th
                key={c.key}
                className="p-2 text-center text-xs font-medium text-muted-foreground"
                title={c.label}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.skill}>
              <th className="sticky left-0 z-10 bg-card p-2 text-left font-medium">
                {row.skill}
              </th>
              {columns.map((c) => {
                const demand = row.values[c.key] ?? 0;
                return (
                  <td
                    key={c.key}
                    className={cn(
                      "h-9 min-w-[54px] rounded-md text-center tabular text-xs font-medium",
                    )}
                    style={cellStyle(demand)}
                    title={`${row.skill} · ${c.label}: ${demand}%`}
                  >
                    {demand > 0 ? `${demand}%` : "·"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <span>Lower demand</span>
        <div className="h-2 w-32 rounded-full" style={{
          background: "linear-gradient(to right, rgba(82,97,190,0.08), rgba(82,97,190,1))",
        }} />
        <span>Higher demand</span>
      </div>
    </div>
  );
}
