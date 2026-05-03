# Coding Agent Instructions — Agentic AI Cost Simulator v2

## Goal

Build a simple web simulator that estimates company-wide agentic AI token usage and API cost over time.

The app should be a lightweight Next.js app with sliders, presets, and graphs. It should be easy to host on Vercel and easy to update by editing JSON files. No database is required for v1.

## Approved technical direction

- Framework: Next.js
- Hosting: Vercel
- Data source v1: static JSON files
- Database: none for v1
- Auth: none for v1
- Backend: none unless required by the framework
- Charts: Chart.js, Recharts, or equivalent lightweight charting library
- Styling: simple responsive CSS or Tailwind

Suggested file structure:

```text
/app
  page.tsx
  layout.tsx
/components
  SliderControl.tsx
  ScenarioSelector.tsx
  ProviderModelSelector.tsx
  CostCharts.tsx
  ProviderComparison.tsx
  AssumptionPanel.tsx
/data
  pricing.json
  modelSelector.json
  workflows.json
  benchmarks.json
  scenarios.json
/lib
  simulator.ts
  types.ts
```

## Required user experience

The first screen should make the simulator understandable in less than one minute.

Show:

1. Monthly cost estimate
2. Annualized cost estimate
3. Total monthly tokens
4. Cache savings compared with no-cache cost
5. Cost per active user
6. Graph of cost over projected months
7. Graph comparing selected-cache cost vs no-cache cost
8. Provider/model comparison table
9. Selected provider, selected model, and active pricing mode

## Required provider/model behavior

Provider/model selection is mandatory in v1.

Use a two-level selector:

```text
Provider dropdown:
  OpenAI / ChatGPT
  Anthropic Claude
  Google Gemini

Model dropdown:
  Filtered by selected provider
```

Do not use one flat dropdown only. The simulator needs to make provider comparison visible.

The app should support at least these model groups from `pricing.json`:

```text
OpenAI / ChatGPT:
  gpt-5.5
  gpt-5.4
  gpt-5.4-mini
  gpt-5.4-nano
  gpt-5.3-chat-latest
  gpt-5.3-codex

Anthropic Claude:
  Claude Opus 4.7
  Claude Opus 4.6
  Claude Opus 4.5
  Claude Sonnet 4.6
  Claude Sonnet 4.5
  Claude Haiku 4.5
  Claude Haiku 3.5

Google Gemini:
  Gemini 3.1 Pro Preview
  Gemini 3 Flash Preview
  Gemini 3.1 Flash-Lite Preview
  Optional image-preview rows for future image workflows
```

The default v1 model can be `gpt-5.4-mini` or whichever scenario specifies. The Codex benchmark should remain available but should not be the default for non-coding company work.

## Required sliders / controls

Minimum controls:

- Employees
- Adoption percentage
- Tasks per active worker per day
- Workdays per month
- Projection months
- Monthly usage growth percentage
- Workflow profile
- Provider
- Model
- Pricing mode/tier if present
- Cache rate
- Retry/failure rate
- Agentic complexity multiplier
- Output verbosity multiplier

Recommended ranges:

- Employees: 10 to 10,000
- Adoption percentage: 1% to 100%
- Tasks per active worker per day: 0.1 to 10
- Workdays per month: 15 to 23
- Projection months: 1 to 36
- Monthly usage growth: 0% to 25%
- Cache rate: 20% to 95% by default
- Advanced toggle: allow 0% cache stress test
- Retry/failure rate: 0% to 50%
- Agentic complexity multiplier: 1x to 5x
- Output verbosity multiplier: 0.5x to 3x

## Core formula

Use these formulas for v1:

```ts
activeUsers = employees * adoptionRate;

dailyTasks = activeUsers * tasksPerActiveWorkerPerDay;

monthlyTasks = dailyTasks * workdaysPerMonth * Math.pow(1 + monthlyGrowthRate, monthIndex);

inputTokens = monthlyTasks * inputTokensPerTask * agenticMultiplier * (1 + retryRate);

outputTokens = monthlyTasks * outputTokensPerTask * agenticMultiplier * outputVerbosityMultiplier * (1 + retryRate);

cachedInputTokens = inputTokens * cacheRate;

uncachedInputTokens = inputTokens - cachedInputTokens;

monthlyCost =
  (uncachedInputTokens / 1_000_000) * inputPricePer1M +
  (cachedInputTokens / 1_000_000) * cachedInputReadPricePer1M +
  (outputTokens / 1_000_000) * outputPricePer1M;

noCacheCost =
  (inputTokens / 1_000_000) * inputPricePer1M +
  (outputTokens / 1_000_000) * outputPricePer1M;

cacheSavings = noCacheCost - monthlyCost;
```

If `cachedInputReadPricePer1M` is null, use `inputPricePer1M` unless the UI explicitly disables cache for that model. Display a warning: “No cached-input price found for this model; cached input is priced as normal input in this estimate.”

## Provider-specific optional cost logic

Keep this optional in v1, but structure the code so it can be enabled later.

### OpenAI / ChatGPT

OpenAI pricing rows usually include:

```text
inputPricePer1M
cachedInputReadPricePer1M
outputPricePer1M
optional long-context prices
optional batch prices
optional search/tool costs
```

Use the core formula above.

### Anthropic Claude

Anthropic pricing rows include:

```text
inputPricePer1M
cacheWrite5mPricePer1M
cacheWrite1hPricePer1M
cachedInputReadPricePer1M
outputPricePer1M
```

For v1, use `cachedInputReadPricePer1M` for cached tokens. Keep cache write cost hidden unless an advanced toggle is enabled.

Advanced formula:

```ts
anthropicCacheWriteCost =
  (cacheWriteTokens / 1_000_000) * selectedCacheWritePricePer1M;
```

### Google Gemini

Gemini pricing rows may include:

```text
inputPricePer1M
cachedInputReadPricePer1M
cacheStoragePricePer1MTokensHour
outputPricePer1M
optional long-context prices
optional batch prices
optional grounding/search cost
```

For v1, use the core formula and ignore storage unless an advanced toggle is enabled.

Advanced formula:

```ts
geminiCacheStorageCost =
  (storedCachedTokens / 1_000_000) *
  cacheStorageHours *
  cacheStoragePricePer1MTokensHour;
```

## Long-context and batch pricing

Some rows include long-context or batch pricing.

For v1:

- Default to standard pricing.
- Add a small toggle or dropdown only if easy:
  - Standard
  - Batch
  - Long context
- If not implemented, still keep the fields in the TypeScript type and JSON.

## Important benchmark interpretation

The uploaded Codex usage sessions are benchmarks only. Do not treat them as the average company task.

Observed benchmark facts:

- Total observed sessions: 2 main sessions
- Total calls: 75
- Total tokens: 1,722,430
- Final observed cost: $1.0178
- Main model benchmark: gpt-5.3-codex aggregate
- gpt-5.3-codex aggregate input tokens: 1,669,706
- gpt-5.3-codex aggregate output tokens: 26,497
- gpt-5.3-codex aggregate final cost: $1.009
- Implied effective cache rate under OpenAI gpt-5.3-codex pricing: approximately 86.8%

This is an implied effective cache rate, not a known actual cache-token split.

## Required warnings in the UI

Show short notes somewhere in the app:

1. “This simulator estimates API token cost, not subscription cost.”
2. “Cache rate is an assumption. Observed final cost does not reveal exact cached token split.”
3. “Workflow token profiles are estimates and should be adjusted with real company telemetry.”
4. “Coding/repo workflows are usually much more token-heavy than common non-coding office workflows.”
5. “Provider prices change. Re-check pricing JSON before using this for decisions.”

## Data files

The app should consume JSON files. Do not require parsing Excel in the browser.

### pricing.json

```ts
type Provider = {
  id: string;
  name: string;
  models: string[];
};

type ModelPrice = {
  id: string;
  provider: 'OpenAI' | 'Anthropic' | 'Google' | string;
  providerDisplay: string;
  modelId: string;
  modelDisplay: string;
  modelFamily: string;
  mode: string;
  status: string;
  effectiveDateChecked: string;
  contextRule?: string;

  inputPricePer1M: number;
  cachedInputReadPricePer1M?: number | null;
  cacheWrite5mPricePer1M?: number | null;
  cacheWrite1hPricePer1M?: number | null;
  cacheStoragePricePer1MTokensHour?: number | null;
  outputPricePer1M: number;

  longContextInputPricePer1M?: number | null;
  longContextCachedInputPricePer1M?: number | null;
  longContextOutputPricePer1M?: number | null;

  batchInputPricePer1M?: number | null;
  batchCachedInputPricePer1M?: number | null;
  batchOutputPricePer1M?: number | null;

  toolOrSearchCost?: string | null;
  cacheNotes?: string;
  sourceUrl: string;
  notes?: string;
};
```

### modelSelector.json

```ts
type ModelSelectorOption = {
  provider: string;
  modelId: string;
  pricingId: string;
  modelDisplay: string;
  recommendedUse: string;
  defaultCacheRate: number;
  qualityTier: string;
  costTier: string;
  notes?: string;
};
```

### workflows.json

```ts
type WorkflowProfile = {
  id: string;
  name: string;
  description: string;
  inputTokensPerTask: { low: number; base: number; high: number };
  outputTokensPerTask: { low: number; base: number; high: number };
  callsPerTask: { low: number; base: number; high: number };
  defaultCacheRate: number;
  retryRate: number;
  tasksPerActiveWorkerPerDay: number;
  agenticComplexityMultiplier: number;
  confidence: 'low' | 'medium' | 'high';
  notes?: string;
};
```

### benchmarks.json

```ts
type Benchmark = {
  id: string;
  name: string;
  provider: string;
  model: string;
  pricingId?: string;
  workflowType: string;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  finalCostUsd: number;
  estimatedNoCacheCostUsd?: number;
  estimatedFullCacheCostUsd?: number;
  impliedEffectiveCacheRate?: number;
  notes?: string;
};
```

### scenarios.json

```ts
type Scenario = {
  id: string;
  name: string;
  employees: number;
  adoptionRate: number;
  tasksPerActiveWorkerPerDay: number;
  workdaysPerMonth: number;
  projectionMonths: number;
  monthlyUsageGrowthRate: number;
  workflowId: string;
  provider: string;
  modelId: string;
  cacheRate: number;
  retryRate: number;
  agenticMultiplier: number;
  outputVerbosityMultiplier: number;
};
```

## Visual design

Use a clear dashboard layout:

- Top: KPI cards
- Middle-left: provider/model selector and scenario selector
- Middle-right: sliders and assumptions
- Bottom: charts and provider/model comparison table

Use clear labels. Avoid making the app look like a finance platform or enterprise admin panel. The app should feel like a quick planning calculator.
