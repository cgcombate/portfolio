# Portfolio

Terminal-style personal portfolio for Cedric Gian C. Combate, built with Next.js 16
(App Router), React 19, TypeScript, Tailwind CSS 4, and Playwright. All site copy lives in
`src/data/portfolio.ts`.

## Requirements

- Node.js 24 LTS (`.nvmrc` pins `24`; built with Node 24.11.0 / npm 11.6.1)
- npm and the committed `package-lock.json`

## Setup

```bash
nvm use          # optional: switches to Node 24 if you use nvm
npm ci
cp .env.example .env.local
```

Install Playwright browsers once for the automated checks:

```bash
npx playwright install
```

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `SITE_URL` | Yes | Public http(s) origin of the site. Used by `/sitemap.xml`. |

No mail or rate-limit secrets are required (contact is mailto + footer copy-email).

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the development server at `http://localhost:3000`. |
| `npm run build` | Production build (`next build`). |
| `npm run start` | Serve the production build (`next start`). |
| `npm run lint` | ESLint (`eslint .`), including accessibility rules. |
| `npm run typecheck` | TypeScript `tsc --noEmit` with strict settings. |
| `npm run check:content` | Scan `src/data/portfolio.ts` for `TODO(owner)`; warns (does not block). |
| `npm run test:e2e` | Playwright tests in Chromium, Firefox, and WebKit against the built app (run `npm run build` first). |
| `npm run verify` | Full gate: `lint` → `typecheck` → `check:content` → `build` → `test:e2e`. |

`npm run test:e2e` starts `next start` on `http://127.0.0.1:3100` with `SITE_URL=http://127.0.0.1:3100` (`playwright.config.ts`).

## Deploy on Vercel

1. Import the repository in Vercel (Next.js framework preset, Node 24 from `.nvmrc`).
2. Add Production environment variable: `SITE_URL` (the real `https://` origin).
3. Deploy. (Optional build command: `npm run check:content && npm run build`.)

## Release checklist

- [ ] Replace remaining `TODO(owner)` placeholders in `src/data/portfolio.ts` (if any).
- [ ] `npm run verify` passes; QA evidence is saved in `docs/qa/`.
- [ ] `npm audit --omit=dev` reports no high or critical vulnerabilities.
- [ ] Git history secret scan is clean.
- [ ] Security headers and `/sitemap.xml` are served from the deployed domain.
- [ ] Owner manual checks: screen reader pass, a real phone, 200% zoom, 320px reflow, and Lighthouse against the budgets (`LCP < 2.0 s`, `CLS < 0.05`, `INP < 200 ms`, first-load JS under 180 kB, zero serious/critical axe violations in both themes).
- [ ] Owner approves deploy.

### First-load JS budget

The budget is 180 kB on `/` using the Task 1 convention: gzip each script referenced by the
route's built HTML (`<script src="/_next/static/chunks/...">`) and report `bytes / 1024`
(KiB, labeled "kB"). See `docs/HANDOFF.md` for the latest measured number.

### Security notes

- CSP sets `script-src 'self' 'unsafe-inline'` in production because the pre-paint theme
  snippet and Next's inline scripts need it on a static site. Development also allows
  `'unsafe-eval'` for the dev server; production never does.
- `dangerouslySetInnerHTML` is used only for the constant theme snippet.

### Owner inputs (`TODO(owner)`)

See `docs/CONTENT_SCHEMA.md` and `src/data/portfolio.ts`. Remaining placeholders (if any)
are listed in `docs/HANDOFF.md`.

## Project docs

- `docs/HANDOFF.md`: current state, decisions, and next steps.
- `docs/TASKS.md`: build plan and acceptance checks.
- `docs/SECURITY.md`: security headers/notes.
- `docs/QA_SECURITY_PLAYWRIGHT.md`: QA gate, evidence format, and manual release checks.
- `docs/qa/`: per-task QA evidence and screenshots.
- `CLAUDE.md`: master contract for contributors.