import { SimulatorDashboard } from "@/components/SimulatorDashboard";
import benchmarksData from "@/docs/data/benchmarks.json";
import modelSelectorData from "@/docs/data/modelSelector.json";
import pricingData from "@/docs/data/pricing.json";
import scenariosData from "@/docs/data/scenarios.json";
import workflowsData from "@/docs/data/workflows.json";

export default function Home() {
  return (
    <main className="min-h-screen">
      <SimulatorDashboard
        providers={pricingData.providers}
        models={pricingData.models}
        selectorOptions={modelSelectorData.selectorOptions}
        workflows={workflowsData.workflows}
        scenarios={scenariosData.scenarios}
        benchmarks={benchmarksData.benchmarks}
      />
    </main>
  );
}
