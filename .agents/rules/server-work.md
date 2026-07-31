# Server Work Rules

## Scope
Use for tasks touching data loading, server-side execution, deployment behavior, or environment variables.

## Project-specific constraints
- This project is deployed as static export (`output: "export"`), so there is no long-running Next.js server in production.
- Treat `app/page.tsx` server code as build-time execution path; avoid logic that requires per-request server state.
- Keep external finance fetching in `lib/finance/report.ts` and `lib/finance/api.ts`.
- Any feature that needs runtime server APIs (auth sessions, server mutations, dynamic request headers) must be flagged as incompatible with current GitHub Pages deployment.

## Environment and secrets
- Use `FINANCE_API_KEY` only from environment variables.
- Never hardcode secrets in source, docs, examples, or workflow logs.
- If a task changes data access, verify behavior for both local `.env.local` and GitHub Actions secrets.

## Deployment checks
- For server-related changes, validate with `npm run build`.
- Ensure output remains static-export compatible and deployable via `.github/workflows/deploy-pages.yml`.
