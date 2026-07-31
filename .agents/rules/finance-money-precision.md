# Finance Money Precision Rules

## Scope
Use for any task that changes calculations, currency conversion, totals, formatting, or transaction parsing.

## Precision policy
- Never trust floating-point arithmetic for persisted or compared money values.
- Store and aggregate money in minor units (for USD/EUR: cents) using integers whenever possible.
- Convert to display format only at the UI boundary.

## Rounding policy
- Define rounding once and apply consistently across modules.
- Recommended default for this project: round half away from zero to 2 decimals at display/export boundaries.
- Do not round repeatedly at intermediate steps; round only where business output requires it.

## Conversion and totals
- When converting currencies, keep high precision internally, then round once for final reported totals.
- Keep source totals and converted totals separate to avoid hidden loss from repeated conversion.
- If conversion rate is missing or invalid, fail explicitly for that conversion path and surface clear diagnostics.

## Safety checks
- Add/maintain tests for edge values: `0.1 + 0.2`, very small amounts, very large totals, negative/invalid values.
- For changed financial logic, verify deterministic results between local and CI builds.
