# AGENT RULES (PROJECT ONLY)

These rules are specific to this repository and should be used together with global rules.

## Architecture
Use when task includes folder structure, module boundaries, or system-level refactor.
- Read first: `docs/project-structure.md`

## Server Work
Use when task touches server-side execution, data loading lifecycle, environment variables, or deployment compatibility.
- `.agents/rules/server-work.md`

## Code Style and Checks
Use for implementation, refactor, bugfix, or cleanup tasks.
- `.agents/rules/code-style-and-checks.md`

## Finance Precision and Rounding
Use for all money calculations, currency conversion, totals, and formatting logic.
- `.agents/rules/finance-money-precision.md`

## Project Progress Tracking
Use for every task that changes code, configuration, architecture, rules, or docs.
- Maintain a dated change log in `docs/progress.md`.
- Add one entry per completed change set using date-based sections (`YYYY-MM-DD`).
- Each entry must include: summary, touched files, reason, and validation steps.
