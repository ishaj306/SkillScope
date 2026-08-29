"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { chartColor } from "./palette";

export interface RoleSlice {
  role: string;
  count: number;
}

/** Donut of posting volume by role. */
export function RoleDonut({ data, height = 300 }: { data: RoleSlice[]; height?: number }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="role"
          innerRadius="55%"
          outerRadius="82%"
          paddingAngle={1.5}
          strokeWidth={0}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={chartColor(i)} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number, name: string) => [
            `${value} postings (${Math.round((value / total) * 100)}%)`,
            name,
          ]}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
