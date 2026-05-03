"use client";

import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { SimulationMonth } from "@/lib/types";

type CostChartsProps = {
  months: SimulationMonth[];
};

export function CostCharts({ months }: CostChartsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="h-72 rounded-2xl border border-sky-200/70 bg-card/90 p-3">
        <p className="mb-2 text-sm font-semibold">Cost over projected months</p>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240}>
          <LineChart data={months}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(56, 126, 255, 0.2)" />
            <XAxis dataKey="month" stroke="rgba(54, 75, 130, 0.65)" />
            <YAxis stroke="rgba(54, 75, 130, 0.65)" />
            <Tooltip formatter={(value) => `$${Number(value ?? 0).toFixed(2)}`} />
            <Legend />
            <Line type="monotone" dataKey="monthlyCost" name="Monthly cost" stroke="#2b6ef2" strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="h-72 rounded-2xl border border-teal-200/70 bg-card/90 p-3">
        <p className="mb-2 text-sm font-semibold">Selected-cache cost vs no-cache</p>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240}>
          <LineChart data={months}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(13, 148, 136, 0.18)" />
            <XAxis dataKey="month" stroke="rgba(37, 94, 89, 0.7)" />
            <YAxis stroke="rgba(37, 94, 89, 0.7)" />
            <Tooltip formatter={(value) => `$${Number(value ?? 0).toFixed(2)}`} />
            <Legend />
            <Line type="monotone" dataKey="monthlyCost" name="With cache" stroke="#0f766e" strokeWidth={3} dot={false} />
            <Line type="monotone" dataKey="noCacheCost" name="No cache" stroke="#f97316" strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
