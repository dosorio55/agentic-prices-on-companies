"use client";

import type { ModelPrice, SimulationInputs } from "@/lib/types";
import { runSimulation } from "@/lib/simulator";

type ProviderComparisonProps = {
  models: ModelPrice[];
  inputs: SimulationInputs;
};

function asCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(
    value,
  );
}

export function ProviderComparison({ models, inputs }: ProviderComparisonProps) {
  const topModels = [...models]
    .map((model) => ({ model, result: runSimulation(inputs, model) }))
    .sort((a, b) => a.result.monthlyCostEstimate - b.result.monthlyCostEstimate)
    .slice(0, 9);

  return (
    <div className="overflow-hidden rounded-2xl border border-indigo-200/70 bg-white/75">
      <table className="w-full text-left text-sm">
        <thead className="bg-gradient-to-r from-indigo-50 to-sky-50 text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">Provider</th>
            <th className="px-3 py-2 font-medium">Model</th>
            <th className="px-3 py-2 font-medium">Monthly cost</th>
            <th className="px-3 py-2 font-medium">No-cache cost</th>
            <th className="px-3 py-2 font-medium">Savings</th>
          </tr>
        </thead>
        <tbody>
          {topModels.map(({ model, result }) => (
            <tr key={model.id} className="border-t border-border/70 transition-colors hover:bg-indigo-50/50">
              <td className="px-3 py-2">{model.providerDisplay}</td>
              <td className="px-3 py-2">{model.modelDisplay}</td>
              <td className="px-3 py-2">{asCurrency(result.monthlyCostEstimate)}</td>
              <td className="px-3 py-2">{asCurrency(result.noCacheCostEstimate)}</td>
              <td className="px-3 py-2">{asCurrency(result.cacheSavingsEstimate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
