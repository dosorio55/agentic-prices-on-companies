"use client";

import type { ModelPrice, Provider } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ProviderModelSelectorProps = {
  providers: Provider[];
  models: ModelPrice[];
  selectedProvider: string;
  selectedModelId: string;
  selectedMode: "Standard" | "Batch" | "Long context";
  onProviderChange: (provider: string) => void;
  onModelChange: (modelId: string) => void;
  onModeChange: (mode: "Standard" | "Batch" | "Long context") => void;
};

export function ProviderModelSelector({
  providers,
  models,
  selectedProvider,
  selectedModelId,
  selectedMode,
  onProviderChange,
  onModelChange,
  onModeChange,
}: ProviderModelSelectorProps) {
  const providerModels = models.filter((model) => model.provider === selectedProvider);

  return (
    <div className="grid gap-3">
      <label className="grid gap-2">
        <span className="text-sm font-medium">Provider</span>
        <Select value={selectedProvider} onValueChange={onProviderChange}>
          <SelectTrigger className="h-10 w-full rounded-xl border-indigo-200 bg-white/80 text-sm">
            <SelectValue placeholder="Select provider" />
          </SelectTrigger>
          <SelectContent>
            {providers.map((provider) => (
              <SelectItem
                key={provider.id}
                value={provider.name.includes("OpenAI") ? "OpenAI" : provider.name.includes("Anthropic") ? "Anthropic" : "Google"}
              >
                {provider.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium">Model</span>
        <Select value={selectedModelId} onValueChange={onModelChange}>
          <SelectTrigger className="h-10 w-full rounded-xl border-indigo-200 bg-white/80 text-sm">
            <SelectValue placeholder="Select model" />
          </SelectTrigger>
          <SelectContent>
            {providerModels.map((model) => (
              <SelectItem key={model.id} value={model.id}>
                {model.modelDisplay}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium">Pricing mode</span>
        <Select value={selectedMode} onValueChange={(value) => onModeChange(value as "Standard" | "Batch" | "Long context")}>
          <SelectTrigger className="h-10 w-full rounded-xl border-indigo-200 bg-white/80 text-sm">
            <SelectValue placeholder="Select pricing mode" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Standard">Standard</SelectItem>
            <SelectItem value="Batch">Batch</SelectItem>
            <SelectItem value="Long context">Long context</SelectItem>
          </SelectContent>
        </Select>
      </label>
    </div>
  );
}
