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
import { Entry, projectForward, sortByYear } from "@/lib/stats";

type ChartPoint = {
  year: number;
  actual?: number;
  projected?: number;
};

type SalaryChartProps = {
  entries: Entry[];
  projectionGrowthPct: number;
  projectionYears: number;
};

export function SalaryChart({
  entries,
  projectionGrowthPct,
  projectionYears,
}: SalaryChartProps) {
  if (entries.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-500">
        Add your first paycheck to see your curve.
      </div>
    );
  }

  const sorted = sortByYear(entries);
  const actualPoints: ChartPoint[] = sorted.map((e) => ({
    year: e.year,
    actual: e.amount,
  }));

  const projection = projectForward(entries, projectionGrowthPct, projectionYears);
  const bridgePoint: ChartPoint = {
    year: sorted[sorted.length - 1].year,
    projected: sorted[sorted.length - 1].amount,
  };
  const projectedPoints: ChartPoint[] = [
    bridgePoint,
    ...projection.map((p) => ({ year: p.year, projected: p.amount })),
  ];

  const byYear = new Map<number, ChartPoint>();
  for (const point of [...actualPoints, ...projectedPoints]) {
    const existing = byYear.get(point.year) ?? { year: point.year };
    byYear.set(point.year, { ...existing, ...point });
  }
  const data = Array.from(byYear.values()).sort((a, b) => a.year - b.year);

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="actual"
            name="Salary"
            stroke="#2563eb"
            strokeWidth={2}
            dot
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="projected"
            name="Projection"
            stroke="#9ca3af"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
