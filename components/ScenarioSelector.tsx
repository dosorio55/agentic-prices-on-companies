"use client";

import type { Scenario } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ScenarioSelectorProps = {
  scenarios: Scenario[];
  selectedScenarioId: string;
  onChange: (scenarioId: string) => void;
};

export function ScenarioSelector({ scenarios, selectedScenarioId, onChange }: ScenarioSelectorProps) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-medium">Scenario</span>
      <Select value={selectedScenarioId} onValueChange={onChange}>
        <SelectTrigger className="h-10 w-full rounded-xl border-indigo-200 bg-white/80 text-sm">
          <SelectValue placeholder="Select scenario" />
        </SelectTrigger>
        <SelectContent>
          {scenarios.map((scenario) => (
            <SelectItem key={scenario.id} value={scenario.id}>
              {scenario.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}
