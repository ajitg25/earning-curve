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
import { buildChartData, Entry } from "@/lib/stats";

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

  const data = buildChartData(entries, projectionGrowthPct, projectionYears);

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
