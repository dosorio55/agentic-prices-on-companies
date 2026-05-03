export type Provider = {
  id: string;
  name: string;
  models: string[];
};

export type ModelPrice = {
  id: string;
  provider: string;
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

export type PricingData = {
  providers: Provider[];
  models: ModelPrice[];
};

export type ModelSelectorOption = {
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

export type ModelSelectorData = {
  selectorOptions: ModelSelectorOption[];
};

export type WorkflowProfile = {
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
  confidence: string;
  notes?: string;
};

export type WorkflowsData = {
  workflows: WorkflowProfile[];
};

export type Benchmark = {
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

export type BenchmarksData = {
  benchmarks: Benchmark[];
};

export type Scenario = {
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

export type ScenariosData = {
  scenarios: Scenario[];
};

export type SimulationInputs = {
  employees: number;
  adoptionRate: number;
  tasksPerActiveWorkerPerDay: number;
  workdaysPerMonth: number;
  projectionMonths: number;
  monthlyUsageGrowthRate: number;
  cacheRate: number;
  retryRate: number;
  agenticMultiplier: number;
  outputVerbosityMultiplier: number;
  inputTokensPerTask: number;
  outputTokensPerTask: number;
};

export type SimulationMonth = {
  month: number;
  monthlyTasks: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  monthlyCost: number;
  noCacheCost: number;
  cacheSavings: number;
};

export type SimulationResult = {
  activeUsers: number;
  totalMonthlyTokens: number;
  monthlyCostEstimate: number;
  annualizedCostEstimate: number;
  cacheSavingsEstimate: number;
  noCacheCostEstimate: number;
  costPerActiveUser: number;
  months: SimulationMonth[];
  missingCachedPriceFallback: boolean;
};
