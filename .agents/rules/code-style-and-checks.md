# Code Style and Verification Rules

## Scope
Use for any implementation, refactor, bug fix, or cleanup task.

## Style rules for this repository
- Keep route/UI code under `app/*` and business logic under `lib/finance/*`.
- Keep finance modules single-purpose:
  - `api.ts` for source requests
  - `transactions.ts` for normalization
  - `currencyService.ts` for rates/conversions
  - `financeCalculator.ts` for aggregation math
  - `report.ts` for orchestration
- Prefer explicit type annotations for finance contracts in `lib/finance/types.ts`.
- Avoid introducing new patterns when existing module boundaries already fit the task.

## Change boundaries
- Do not edit generated outputs in `.next/*` or `out/*`.
- Keep unrelated files untouched.
- If architecture changes, update `docs/project-structure.md` in the same task.

## Required checks
- Run `npm run lint` after code changes.
- Run `npm run build` when changes affect routing, data loading, deployment, or finance calculations.
