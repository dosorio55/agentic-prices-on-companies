"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";

import { AssumptionPanel } from "@/components/AssumptionPanel";
import { ProviderComparison } from "@/components/ProviderComparison";
import { ProviderModelSelector } from "@/components/ProviderModelSelector";
import { ScenarioSelector } from "@/components/ScenarioSelector";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SliderControl } from "@/components/SliderControl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { runSimulation } from "@/lib/simulator";
import type {
  Benchmark,
  ModelPrice,
  ModelSelectorOption,
  Provider,
  Scenario,
  SimulationInputs,
  WorkflowProfile,
} from "@/lib/types";

type Props = {
  providers: Provider[];
  models: ModelPrice[];
  selectorOptions: ModelSelectorOption[];
  workflows: WorkflowProfile[];
  scenarios: Scenario[];
  benchmarks: Benchmark[];
};

type PricingMode = "Standard" | "Batch" | "Long context";

const CostCharts = dynamic(
  () => import("@/components/CostCharts").then((module) => module.CostCharts),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-72 rounded-2xl border border-border bg-muted/30" />
        <div className="h-72 rounded-2xl border border-border bg-muted/30" />
      </div>
    ),
  },
);

function asCurrency(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(
    value,
  );
}

function asNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

function getEffectiveModelPrice(model: ModelPrice, mode: PricingMode): ModelPrice {
  if (mode === "Batch") {
    return {
      ...model,
      inputPricePer1M: model.batchInputPricePer1M ?? model.inputPricePer1M,
      cachedInputReadPricePer1M: model.batchCachedInputPricePer1M ?? model.cachedInputReadPricePer1M,
      outputPricePer1M: model.batchOutputPricePer1M ?? model.outputPricePer1M,
      mode,
    };
  }

  if (mode === "Long context") {
    return {
      ...model,
      inputPricePer1M: model.longContextInputPricePer1M ?? model.inputPricePer1M,
      cachedInputReadPricePer1M:
        model.longContextCachedInputPricePer1M ?? model.cachedInputReadPricePer1M,
      outputPricePer1M: model.longContextOutputPricePer1M ?? model.outputPricePer1M,
      mode,
    };
  }

  return { ...model, mode: "Standard" };
}

export function SimulatorDashboard({
  providers,
  models,
  selectorOptions,
  workflows,
  scenarios,
  benchmarks,
}: Props) {
  const defaultScenario = scenarios[0];
  const [scenarioId, setScenarioId] = useState(defaultScenario?.id ?? "");
  const [selectedProvider, setSelectedProvider] = useState(defaultScenario?.provider ?? "OpenAI");
  const [selectedModelId, setSelectedModelId] = useState(defaultScenario?.modelId ?? models[0]?.id ?? "");
  const [pricingMode, setPricingMode] = useState<PricingMode>("Standard");

  const [employees, setEmployees] = useState(defaultScenario?.employees ?? 100);
  const [adoptionRatePct, setAdoptionRatePct] = useState((defaultScenario?.adoptionRate ?? 0.4) * 100);
  const [tasksPerDay, setTasksPerDay] = useState(defaultScenario?.tasksPerActiveWorkerPerDay ?? 1);
  const [workdaysPerMonth, setWorkdaysPerMonth] = useState(defaultScenario?.workdaysPerMonth ?? 21);
  const [projectionMonths, setProjectionMonths] = useState(defaultScenario?.projectionMonths ?? 12);
  const [monthlyGrowthPct, setMonthlyGrowthPct] = useState((defaultScenario?.monthlyUsageGrowthRate ?? 0.07) * 100);
  const [cacheRatePct, setCacheRatePct] = useState((defaultScenario?.cacheRate ?? 0.6) * 100);
  const [retryRatePct, setRetryRatePct] = useState((defaultScenario?.retryRate ?? 0.1) * 100);
  const [agenticMultiplier, setAgenticMultiplier] = useState(defaultScenario?.agenticMultiplier ?? 1.6);
  const [outputVerbosityMultiplier, setOutputVerbosityMultiplier] = useState(
    defaultScenario?.outputVerbosityMultiplier ?? 1,
  );
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(defaultScenario?.workflowId ?? workflows[0]?.id ?? "");

  const selectedWorkflow =
    workflows.find((workflow) => workflow.id === selectedWorkflowId) ?? workflows[0];

  const filteredProviderModels = models.filter((model) => model.provider === selectedProvider);

  const selectedModel =
    models.find((model) => model.id === selectedModelId) ?? filteredProviderModels[0] ?? models[0];

  const modeReadyModel = useMemo(
    () => getEffectiveModelPrice(selectedModel, pricingMode),
    [pricingMode, selectedModel],
  );

  const inputs: SimulationInputs = {
    employees,
    adoptionRate: adoptionRatePct / 100,
    tasksPerActiveWorkerPerDay: tasksPerDay,
    workdaysPerMonth,
    projectionMonths,
    monthlyUsageGrowthRate: monthlyGrowthPct / 100,
    cacheRate: cacheRatePct / 100,
    retryRate: retryRatePct / 100,
    agenticMultiplier,
    outputVerbosityMultiplier,
    inputTokensPerTask: selectedWorkflow?.inputTokensPerTask.base ?? 1,
    outputTokensPerTask: selectedWorkflow?.outputTokensPerTask.base ?? 1,
  };

  const result = runSimulation(inputs, modeReadyModel);

  const handleScenarioChange = (nextScenarioId: string) => {
    setScenarioId(nextScenarioId);
    const scenario = scenarios.find((item) => item.id === nextScenarioId);
    if (!scenario) return;

    setEmployees(scenario.employees);
    setAdoptionRatePct(scenario.adoptionRate * 100);
    setTasksPerDay(scenario.tasksPerActiveWorkerPerDay);
    setWorkdaysPerMonth(scenario.workdaysPerMonth);
    setProjectionMonths(scenario.projectionMonths);
    setMonthlyGrowthPct(scenario.monthlyUsageGrowthRate * 100);
    setSelectedWorkflowId(scenario.workflowId);
    setSelectedProvider(scenario.provider);
    setSelectedModelId(scenario.modelId);
    setCacheRatePct(scenario.cacheRate * 100);
    setRetryRatePct(scenario.retryRate * 100);
    setAgenticMultiplier(scenario.agenticMultiplier);
    setOutputVerbosityMultiplier(scenario.outputVerbosityMultiplier);
  };

  const handleProviderChange = (provider: string) => {
    setSelectedProvider(provider);
    const firstModel = models.find((model) => model.provider === provider);
    if (firstModel) {
      setSelectedModelId(firstModel.id);
    }
  };

  const applyWorkflowPreset = () => {
    if (!selectedWorkflow) return;
    setTasksPerDay(selectedWorkflow.tasksPerActiveWorkerPerDay);
    setCacheRatePct(selectedWorkflow.defaultCacheRate * 100);
    setRetryRatePct(selectedWorkflow.retryRate * 100);
    setAgenticMultiplier(selectedWorkflow.agenticComplexityMultiplier);
  };

  const handleWorkflowChange = (workflowId: string) => {
    setSelectedWorkflowId(workflowId);
    const workflow = workflows.find((item) => item.id === workflowId);
    if (!workflow) return;

    setTasksPerDay(workflow.tasksPerActiveWorkerPerDay);
    setCacheRatePct(workflow.defaultCacheRate * 100);
    setRetryRatePct(workflow.retryRate * 100);
    setAgenticMultiplier(workflow.agenticComplexityMultiplier);
  };

  const applyModelPreset = () => {
    const modelOption = selectorOptions.find((option) => option.pricingId === selectedModelId);
    if (!modelOption) return;
    setCacheRatePct(modelOption.defaultCacheRate * 100);
  };

  const benchmark = benchmarks.find((item) => item.id === "codex-aggregate-observed");

  return (
    <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 overflow-hidden px-4 py-8 sm:px-6 lg:px-8">
      <header className="relative grid gap-2">
        <h1 className="bg-gradient-to-r from-sky-700 via-blue-600 to-teal-600 bg-clip-text text-3xl font-semibold tracking-tight text-transparent">
          Agentic AI Cost Simulator
        </h1>
        <p className="text-sm text-muted-foreground">
          Quick planning calculator for company-wide token usage and API cost.
        </p>
      </header>

      <section className="relative grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Card className="border-sky-200/70 bg-card/90">
          <CardHeader><CardTitle>Monthly cost estimate</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{asCurrency(result.monthlyCostEstimate)}</CardContent>
        </Card>
        <Card className="border-violet-200/70 bg-card/90">
          <CardHeader><CardTitle>Annualized cost estimate</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{asCurrency(result.annualizedCostEstimate)}</CardContent>
        </Card>
        <Card className="border-cyan-200/70 bg-card/90">
          <CardHeader><CardTitle>Total monthly tokens</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{asNumber(result.totalMonthlyTokens)}</CardContent>
        </Card>
        <Card className="border-emerald-200/70 bg-card/90">
          <CardHeader><CardTitle>Cache savings</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{asCurrency(result.cacheSavingsEstimate)}</CardContent>
        </Card>
        <Card className="border-amber-200/80 bg-card/90">
          <CardHeader><CardTitle>Cost per active user</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{asCurrency(result.costPerActiveUser)}</CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="border-indigo-200/70 bg-card/90">
          <CardHeader><CardTitle>Scenario and model</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <ScenarioSelector scenarios={scenarios} selectedScenarioId={scenarioId} onChange={handleScenarioChange} />
            <label className="grid gap-2">
              <span className="text-sm font-medium">Workflow profile</span>
              <Select value={selectedWorkflowId} onValueChange={handleWorkflowChange}>
                <SelectTrigger className="h-10 w-full rounded-xl border-indigo-200 bg-white/80 text-sm">
                  <SelectValue placeholder="Select workflow" />
                </SelectTrigger>
                <SelectContent>
                  {workflows.map((workflow) => (
                    <SelectItem key={workflow.id} value={workflow.id}>
                      {workflow.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>

            <ProviderModelSelector
              providers={providers}
              models={models}
              selectedProvider={selectedProvider}
              selectedModelId={selectedModelId}
              selectedMode={pricingMode}
              onProviderChange={handleProviderChange}
              onModelChange={setSelectedModelId}
              onModeChange={setPricingMode}
            />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={applyWorkflowPreset}>Apply workflow defaults</Button>
              <Button variant="outline" onClick={applyModelPreset}>Apply model cache default</Button>
            </div>
            <AssumptionPanel
              selectedProviderLabel={selectedModel.providerDisplay}
              selectedModelLabel={selectedModel.modelDisplay}
              pricingMode={pricingMode}
              showFallbackWarning={result.missingCachedPriceFallback}
              baseModel={selectedModel}
              effectiveModel={modeReadyModel}
            />
          </CardContent>
        </Card>

        <Card className="border-teal-200/70 bg-card/90">
          <CardHeader><CardTitle>Inputs</CardTitle></CardHeader>
          <CardContent className="grid gap-4">
            <SliderControl label="Employees" min={10} max={10000} step={10} value={employees} onChange={setEmployees} />
            <SliderControl label="Adoption percentage" min={1} max={100} value={adoptionRatePct} onChange={setAdoptionRatePct} formatValue={(v) => `${v}%`} />
            <SliderControl label="Tasks per active worker/day" min={0.1} max={10} step={0.1} value={tasksPerDay} onChange={setTasksPerDay} />
            <SliderControl label="Workdays per month" min={15} max={23} value={workdaysPerMonth} onChange={setWorkdaysPerMonth} />
            <SliderControl label="Projection months" min={1} max={36} value={projectionMonths} onChange={setProjectionMonths} />
            <SliderControl
              label="Monthly usage growth"
              min={0}
              max={25}
              step={0.01}
              value={monthlyGrowthPct}
              onChange={setMonthlyGrowthPct}
              formatValue={(v) => `${v.toFixed(2)}%`}
            />
            <SliderControl label="Cache rate" min={0} max={95} value={cacheRatePct} onChange={setCacheRatePct} formatValue={(v) => `${v}%`} />
            <SliderControl label="Retry/failure rate" min={0} max={50} value={retryRatePct} onChange={setRetryRatePct} formatValue={(v) => `${v}%`} />
            <SliderControl label="Agentic complexity multiplier" min={1} max={5} step={0.1} value={agenticMultiplier} onChange={setAgenticMultiplier} formatValue={(v) => `${v.toFixed(1)}x`} />
            <SliderControl label="Output verbosity multiplier" min={0.5} max={3} step={0.1} value={outputVerbosityMultiplier} onChange={setOutputVerbosityMultiplier} formatValue={(v) => `${v.toFixed(1)}x`} />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4">
        <CostCharts months={result.months} />
        <Card className="border-sky-200/70 bg-card/90">
          <CardHeader><CardTitle>Provider/model comparison</CardTitle></CardHeader>
          <CardContent>
            <ProviderComparison models={models} inputs={inputs} />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-2 rounded-2xl border border-indigo-200/70 bg-card/85 p-4 text-xs text-slate-700">
        <p>1. This simulator estimates API token cost, not subscription cost.</p>
        <p>2. Cache rate is an assumption. Observed final cost does not reveal exact cached token split.</p>
        <p>3. Workflow token profiles are estimates and should be adjusted with real company telemetry.</p>
        <p>4. Coding/repo workflows are usually much more token-heavy than common non-coding office workflows.</p>
        <p>5. Provider prices change. Re-check pricing JSON before using this for decisions.</p>
        {benchmark ? (
          <p>
            Codex benchmark reference: {benchmark.totalTokens.toLocaleString()} tokens across {benchmark.calls} calls,
            observed final cost {asCurrency(benchmark.finalCostUsd)}.
          </p>
        ) : null}
      </section>
    </div>
  );
}
