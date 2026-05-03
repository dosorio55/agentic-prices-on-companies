import type { ModelPrice, SimulationInputs, SimulationMonth, SimulationResult } from "@/lib/types";

function getMonthlyCost(
  inputTokens: number,
  outputTokens: number,
  cacheRate: number,
  model: ModelPrice,
) {
  const cachedInputTokens = inputTokens * cacheRate;
  const uncachedInputTokens = inputTokens - cachedInputTokens;
  const cachedInputPrice = model.cachedInputReadPricePer1M ?? model.inputPricePer1M;

  const monthlyCost =
    (uncachedInputTokens / 1_000_000) * model.inputPricePer1M +
    (cachedInputTokens / 1_000_000) * cachedInputPrice +
    (outputTokens / 1_000_000) * model.outputPricePer1M;

  const noCacheCost =
    (inputTokens / 1_000_000) * model.inputPricePer1M +
    (outputTokens / 1_000_000) * model.outputPricePer1M;

  return {
    monthlyCost,
    noCacheCost,
    cacheSavings: noCacheCost - monthlyCost,
  };
}

export function runSimulation(inputs: SimulationInputs, model: ModelPrice): SimulationResult {
  const activeUsers = inputs.employees * inputs.adoptionRate;
  const months: SimulationMonth[] = [];

  for (let monthIndex = 0; monthIndex < inputs.projectionMonths; monthIndex += 1) {
    const dailyTasks = activeUsers * inputs.tasksPerActiveWorkerPerDay;
    const monthlyTasks =
      dailyTasks * inputs.workdaysPerMonth * Math.pow(1 + inputs.monthlyUsageGrowthRate, monthIndex);

    const inputTokens =
      monthlyTasks * inputs.inputTokensPerTask * inputs.agenticMultiplier * (1 + inputs.retryRate);
    const outputTokens =
      monthlyTasks *
      inputs.outputTokensPerTask *
      inputs.agenticMultiplier *
      inputs.outputVerbosityMultiplier *
      (1 + inputs.retryRate);

    const costBreakdown = getMonthlyCost(inputTokens, outputTokens, inputs.cacheRate, model);

    months.push({
      month: monthIndex + 1,
      monthlyTasks,
      inputTokens,
      outputTokens,
      totalTokens: inputTokens + outputTokens,
      monthlyCost: costBreakdown.monthlyCost,
      noCacheCost: costBreakdown.noCacheCost,
      cacheSavings: costBreakdown.cacheSavings,
    });
  }

  const firstMonth = months[0] ?? {
    month: 1,
    monthlyTasks: 0,
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    monthlyCost: 0,
    noCacheCost: 0,
    cacheSavings: 0,
  };

  return {
    activeUsers,
    totalMonthlyTokens: firstMonth.totalTokens,
    monthlyCostEstimate: firstMonth.monthlyCost,
    annualizedCostEstimate: firstMonth.monthlyCost * 12,
    cacheSavingsEstimate: firstMonth.cacheSavings,
    noCacheCostEstimate: firstMonth.noCacheCost,
    costPerActiveUser: activeUsers > 0 ? firstMonth.monthlyCost / activeUsers : 0,
    months,
    missingCachedPriceFallback: model.cachedInputReadPricePer1M == null,
  };
}
