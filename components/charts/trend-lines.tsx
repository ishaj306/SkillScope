"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AXIS_COLOR, GRID_COLOR, chartColor } from "./palette";

export interface TrendSeries {
  skill: string;
  points: { period: string; demand: number }[];
}

/**
 * Multi-line skill demand over time. Data is pivoted to one row per
 * period with a column per skill.
 */
export function TrendLines({
  series,
  height = 340,
}: {
  series: TrendSeries[];
  height?: number;
}) {
  const periods = series[0]?.points.map((p) => p.period) ?? [];
  const data = periods.map((period, i) => {
    const row: Record<string, string | number> = { period };
    for (const s of series) row[s.skill] = s.points[i]?.demand ?? 0;
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ left: 4, right: 16, top: 8, bottom: 4 }}>
        <CartesianGrid stroke={GRID_COLOR} strokeDasharray="3 3" />
        <XAxis
          dataKey="period"
          tick={{ fontSize: 12, fill: AXIS_COLOR }}
          tickLine={false}
          axisLine={{ stroke: GRID_COLOR }}
        />
        <YAxis
          unit="%"
          tick={{ fontSize: 12, fill: AXIS_COLOR }}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <Tooltip formatter={(v: number) => [`${v}%`, ""]} />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        {series.map((s, i) => (
          <Line
            key={s.skill}
            type="monotone"
            dataKey={s.skill}
            stroke={chartColor(i)}
            strokeWidth={2}
            dot={{ r: 2 }}
            activeDot={{ r: 4 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
