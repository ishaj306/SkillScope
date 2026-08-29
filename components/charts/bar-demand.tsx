"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AXIS_COLOR, GRID_COLOR, chartColor } from "./palette";

export interface DemandDatum {
  skill: string;
  demand: number;
  count?: number;
}

/** Horizontal bar chart of skill demand (%). */
export function BarDemand({
  data,
  height = 360,
  colorByIndex = false,
}: {
  data: DemandDatum[];
  height?: number;
  colorByIndex?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
        <CartesianGrid horizontal={false} stroke={GRID_COLOR} strokeDasharray="3 3" />
        <XAxis
          type="number"
          domain={[0, 100]}
          unit="%"
          tick={{ fontSize: 12, fill: AXIS_COLOR }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="skill"
          width={110}
          tick={{ fontSize: 12, fill: AXIS_COLOR }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip
          cursor={{ fill: "hsl(var(--muted))", opacity: 0.4 }}
          formatter={(value: number, _n, item) => [
            `${value}%${item?.payload?.count != null ? ` (${item.payload.count} postings)` : ""}`,
            "Demand",
          ]}
        />
        <Bar dataKey="demand" radius={[0, 4, 4, 0]} maxBarSize={22}>
          {data.map((_, i) => (
            <Cell key={i} fill={colorByIndex ? chartColor(i) : chartColor(0)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
