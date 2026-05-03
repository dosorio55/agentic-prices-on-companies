"use client";

import type { ModelPrice } from "@/lib/types";

type AssumptionPanelProps = {
  selectedProviderLabel: string;
  selectedModelLabel: string;
  pricingMode: string;
  showFallbackWarning: boolean;
  baseModel: ModelPrice;
  effectiveModel: ModelPrice;
};

function asCurrency(value: number | null | undefined) {
  if (value == null) return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 4,
  }).format(value);
}

export function AssumptionPanel({
  selectedProviderLabel,
  selectedModelLabel,
  pricingMode,
  showFallbackWarning,
  baseModel,
  effectiveModel,
}: AssumptionPanelProps) {
  return (
    <div className="grid gap-2 rounded-2xl border border-blue-200/70 bg-card/85 p-4 text-sm">
      <p>
        <span className="font-semibold">Provider:</span> {selectedProviderLabel}
      </p>
      <p>
        <span className="font-semibold">Model:</span> {selectedModelLabel}
      </p>
      <p>
        <span className="font-semibold">Pricing mode:</span> {pricingMode}
      </p>
      <div className="mt-1 rounded-xl border border-border/80 bg-muted/30 p-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Selected pricing
        </p>
        <div className="grid gap-1 text-xs">
          <p>
            <span className="font-semibold">Input / 1M:</span> {asCurrency(effectiveModel.inputPricePer1M)}
          </p>
          <p>
            <span className="font-semibold">Cached input / 1M:</span>{" "}
            {asCurrency(effectiveModel.cachedInputReadPricePer1M ?? effectiveModel.inputPricePer1M)}
          </p>
          <p>
            <span className="font-semibold">Output / 1M:</span> {asCurrency(effectiveModel.outputPricePer1M)}
          </p>
          <p>
            <span className="font-semibold">Cache write 5m / 1M:</span> {asCurrency(baseModel.cacheWrite5mPricePer1M)}
          </p>
          <p>
            <span className="font-semibold">Cache write 1h / 1M:</span> {asCurrency(baseModel.cacheWrite1hPricePer1M)}
          </p>
          <p>
            <span className="font-semibold">Cache storage / 1M tokens-hour:</span>{" "}
            {asCurrency(baseModel.cacheStoragePricePer1MTokensHour)}
          </p>
          <p>
            <span className="font-semibold">Batch mode available:</span>{" "}
            {baseModel.batchInputPricePer1M != null || baseModel.batchOutputPricePer1M != null ? "Yes" : "No"}
          </p>
          <p>
            <span className="font-semibold">Long-context mode available:</span>{" "}
            {baseModel.longContextInputPricePer1M != null || baseModel.longContextOutputPricePer1M != null
              ? "Yes"
              : "No"}
          </p>
        </div>
      </div>
      {showFallbackWarning ? (
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-2 py-1 text-amber-900">
          No cached-input price found for this model; cached input is priced as normal input in this estimate.
        </p>
      ) : null}
    </div>
  );
}
