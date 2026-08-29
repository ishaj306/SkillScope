"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AXIS_COLOR, GRID_COLOR, chartColor } from "./palette";

/**
 * Grouped bars comparing demand for a few skills across locations.
 * `rows` is one entry per location with a `demand` map by skill.
 */
export function LocationBars({
  rows,
  skills,
  height = 360,
}: {
  rows: { location: string; demand: Record<string, number> }[];
  skills: string[];
  height?: number;
}) {
  const data = rows.map((r) => ({ location: r.location, ...r.demand }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ left: 4, right: 16, top: 8, bottom: 4 }}>
        <CartesianGrid vertical={false} stroke={GRID_COLOR} strokeDasharray="3 3" />
        <XAxis
          dataKey="location"
          tick={{ fontSize: 11, fill: AXIS_COLOR }}
          tickLine={false}
          axisLine={{ stroke: GRID_COLOR }}
          interval={0}
        />
        <YAxis
          unit="%"
          tick={{ fontSize: 12, fill: AXIS_COLOR }}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
          formatter={(v: number) => [`${v}%`, ""]}
        />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        {skills.map((skill, i) => (
          <Bar key={skill} dataKey={skill} fill={chartColor(i)} radius={[3, 3, 0, 0]} maxBarSize={26} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
