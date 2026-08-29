"use client";

import {
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { AXIS_COLOR, GRID_COLOR, chartColor } from "./palette";
import { formatINRCompact, formatINR } from "@/lib/utils/format";

export interface SalaryPoint {
  skill: string;
  demand: number;
  medianSalary: number;
  sample: number;
}

/** Scatter of skill demand (x) vs median monthly stipend (y). */
export function SalaryScatter({
  data,
  height = 380,
}: {
  data: SalaryPoint[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ScatterChart margin={{ left: 8, right: 24, top: 8, bottom: 16 }}>
        <CartesianGrid stroke={GRID_COLOR} strokeDasharray="3 3" />
        <XAxis
          type="number"
          dataKey="demand"
          name="Demand"
          unit="%"
          domain={[0, "dataMax + 5"]}
          tick={{ fontSize: 12, fill: AXIS_COLOR }}
          tickLine={false}
          axisLine={{ stroke: GRID_COLOR }}
          label={{ value: "Demand (%)", position: "insideBottom", offset: -8, fontSize: 12, fill: AXIS_COLOR }}
        />
        <YAxis
          type="number"
          dataKey="medianSalary"
          name="Median stipend"
          tickFormatter={formatINRCompact}
          tick={{ fontSize: 12, fill: AXIS_COLOR }}
          tickLine={false}
          axisLine={false}
          width={52}
        />
        <ZAxis type="number" dataKey="sample" range={[60, 400]} name="Sample" />
        <Tooltip
          cursor={{ strokeDasharray: "3 3" }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const p = payload[0].payload as SalaryPoint;
            return (
              <div className="rounded-md border bg-card p-2.5 text-xs shadow-sm">
                <p className="font-semibold">{p.skill}</p>
                <p className="text-muted-foreground">Demand: {p.demand}%</p>
                <p className="text-muted-foreground">Median: {formatINR(p.medianSalary)}/mo</p>
                <p className="text-muted-foreground">Sample: {p.sample} postings</p>
              </div>
            );
          }}
        />
        <Scatter data={data} fillOpacity={0.8}>
          {data.map((_, i) => (
            <Cell key={i} fill={chartColor(i)} />
          ))}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );
}
