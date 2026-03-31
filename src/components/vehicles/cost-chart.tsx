"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export interface CostYearRow {
  year: string;
  total: number;
}

export default function CostChart({ data }: { data: CostYearRow[] }) {
  if (!data.length) {
    return (
      <p className="text-sm text-mantto-text-tertiary py-8 text-center">
        No hay costos registrados por año.
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <XAxis
          dataKey="year"
          stroke="rgba(255,255,255,0.32)"
          fontSize={12}
          tickLine={false}
        />
        <YAxis
          stroke="rgba(255,255,255,0.32)"
          fontSize={12}
          tickLine={false}
          tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#1a1a1a",
            border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: "12px",
            color: "rgba(255,255,255,0.92)",
          }}
          formatter={(value: number) => [
            `ARS ${value.toLocaleString("es-AR")}`,
            "Total",
          ]}
        />
        <Bar dataKey="total" fill="#0A84FF" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
