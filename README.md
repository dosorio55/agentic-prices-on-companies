# Agentic AI Cost Simulator

Interactive simulator for estimating company-wide LLM API costs across providers, models, and workload assumptions.

The app models monthly token usage and projects cost based on:
- workforce size and adoption,
- workflow token profiles,
- cache and retry rates,
- agentic and verbosity multipliers,
- pricing mode (`Standard`, `Batch`, `Long context`).

## Features

- Scenario presets for quick what-if analysis.
- Provider + model selector with pricing-mode overrides.
- Adjustable operational assumptions via sliders.
- Cost outputs: monthly, annualized, cache savings, and per-active-user.
- Charts for month-by-month trends.
- Provider/model comparison table using shared assumptions.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Recharts
- Radix UI primitives + local UI components

## Project Structure

- `app/page.tsx` - loads simulator data and renders the dashboard.
- `components/SimulatorDashboard.tsx` - main UI and state orchestration.
- `lib/simulator.ts` - core token and cost simulation logic.
- `lib/types.ts` - domain types for pricing, scenarios, workflows, and outputs.
- `docs/data/*.json` - pricing, scenarios, workflows, model selector, and benchmarks seed data.

## Getting Started

Install dependencies:

```bash
pnpm install
```

Run the development server:

```bash
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Available Scripts

```bash
pnpm dev    # start local dev server
pnpm build  # create production build
pnpm start  # run production server
pnpm lint   # run ESLint
```

## Data Notes

The simulator is currently data-driven from local JSON files under `docs/data/`.
To update assumptions or benchmarked prices, edit those files and reload the app.
