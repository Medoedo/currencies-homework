# Finance App (Next.js)

This project is a migrated version of the previous vanilla JavaScript finance dashboard.

It uses:
- Next.js App Router
- TypeScript for all migrated finance logic
- Tailwind CSS 4 for styling
- Static export mode for GitHub Pages deployment

## Environment Variables

Create `.env.local` in the project root:

```bash
FINANCE_API_KEY=your_api_key_here
```

`FINANCE_API_KEY` is used to fetch data from finance source endpoints.

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build

```bash
npm run build
```

Because `output: "export"` is enabled in `next.config.ts`, build artifacts are generated in the `out` directory.

## GitHub Pages Deployment

Workflow file: `.github/workflows/deploy-pages.yml`

Required repository secret:
- `FINANCE_API_KEY`

On push to `main`, GitHub Actions builds the app and publishes the `out` directory to GitHub Pages.
