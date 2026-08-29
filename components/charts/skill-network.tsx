import type { SkillNetwork } from "@/lib/analysis/cooccurrence";

/**
 * Co-occurrence network. Nodes are the top skills laid out on a
 * circle; edges connect skills that appear together, with thickness
 * scaled by joint frequency. Deterministic layout (no physics), so it
 * renders identically on server and client.
 */
export function SkillNetworkGraph({
  network,
  size = 460,
}: {
  network: SkillNetwork;
  size?: number;
}) {
  const { nodes, links } = network;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 70;

  const pos = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, i) => {
    const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    pos.set(n.id, { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) });
  });

  const maxLink = Math.max(1, ...links.map((l) => l.value));
  const maxDemand = Math.max(1, ...nodes.map((n) => n.demand));

  return (
    <div className="scroll-x">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="mx-auto h-auto w-full max-w-[480px]"
        role="img"
        aria-label="Skill co-occurrence network graph"
      >
        {/* Edges */}
        <g stroke="hsl(var(--primary))">
          {links.map((l, i) => {
            const a = pos.get(l.source);
            const b = pos.get(l.target);
            if (!a || !b) return null;
            const w = 0.5 + (l.value / maxLink) * 3.5;
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                strokeWidth={w}
                strokeOpacity={0.12 + (l.value / maxLink) * 0.35}
              />
            );
          })}
        </g>
        {/* Nodes */}
        <g>
          {nodes.map((n) => {
            const p = pos.get(n.id)!;
            const r = 5 + (n.demand / maxDemand) * 11;
            const labelRight = p.x >= cx;
            return (
              <g key={n.id}>
                <circle cx={p.x} cy={p.y} r={r} fill="hsl(var(--primary))" fillOpacity={0.85} />
                <text
                  x={labelRight ? p.x + r + 4 : p.x - r - 4}
                  y={p.y}
                  textAnchor={labelRight ? "start" : "end"}
                  dominantBaseline="middle"
                  fontSize={11}
                  fill="hsl(var(--foreground))"
                >
                  {n.id}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
