# Project Structure Documentation

## Purpose
This document describes the project architecture, folder structure, and responsibility boundaries.
Use it as the primary reference before making architecture-level changes.

## Technology Stack
- Next.js (App Router)
- TypeScript
- Tailwind CSS v4
- Static export deployment to GitHub Pages

## High-Level Architecture
The app follows a layered structure:
- UI layer in `app/*`
- Domain/business logic in `lib/finance/*`
- Build and deployment automation in `.github/workflows/*`
- Agent behavior rules in `.agent/rules/*`

## Directory Map

```text
finance-app/
  .agent/
    rules/
      00-core-workflow.md
      10-nextjs-app-router.md
      20-data-fetching-and-state.md
      30-forms-validation-a11y.md
      40-styling-ui.md
      50-error-handling-observability.md
      60-seo-metadata-performance.md
      70-deploy-github-pages.md
      80-context7-mcp.md
      90-chrome-devtools-mcp.md

  .github/
    workflows/
      deploy-pages.yml

  app/
    favicon.ico
    globals.css
    layout.tsx
    page.tsx

  lib/
    finance/
      api.ts
      config.ts
      currencyService.ts
      financeCalculator.ts
      report.ts
      transactions.ts
      types.ts

  docs/
    project-structure.md

  AGENTS.md
  README.md
  next.config.ts
  package.json
  tsconfig.json
```

## Layer Responsibilities

### 1. App Router Layer (`app/*`)
- `app/layout.tsx`: root layout, global metadata defaults, and document shell.
- `app/page.tsx`: dashboard page composition and rendering.
- `app/globals.css`: global style tokens and base styles.

### 2. Domain Layer (`lib/finance/*`)
- `types.ts`: shared type contracts for finance data.
- `config.ts`: API endpoints and runtime environment configuration.
- `api.ts`: external finance source requests and partial-failure collection.
- `transactions.ts`: normalization and extraction of paid transactions.
- `currencyService.ts`: exchange-rate fetching and conversion helpers.
- `financeCalculator.ts`: core aggregation and conversion calculations.
- `report.ts`: orchestration entrypoint that builds final dashboard data.

### 3. Deployment Layer (`.github/workflows/*`)
- `deploy-pages.yml`: CI workflow for static export build and GitHub Pages deployment.

### 4. Agent Governance Layer (`AGENTS.md`, `.agent/rules/*`)
- `AGENTS.md`: task router defining which rule files to import.
- `.agent/rules/*`: specialized guidance by topic.

## Data Flow (Current)
1. `app/page.tsx` requests report data through `report.ts`.
2. `report.ts` loads settings from `config.ts`.
3. `api.ts` fetches source payloads and returns payloads plus errors.
4. `transactions.ts` extracts normalized paid transactions.
5. `financeCalculator.ts` computes totals and conversion usage.
6. `currencyService.ts` provides conversion rates.
7. `app/page.tsx` renders dashboard, warning blocks, or fallback error state.

## Environment and Runtime Notes
- `FINANCE_API_KEY` is required for successful API fetches.
- Project is configured for static export and GitHub Pages deployment.
- For project pages, correct base path and asset prefix handling is required.

## Change Rules for Architecture Work
When implementing architecture changes:
- Update this document if structure, ownership, or flow changes.
- Keep boundaries clear between UI, domain logic, and deployment.
- Avoid mixing UI concerns into domain modules.
- Validate with `npm run lint` and `npm run build`.
