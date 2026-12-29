# Portfolio

Terminal-style personal portfolio for Cedric Gian C. Combate, built with Next.js 16
(App Router), React 19, TypeScript, Tailwind CSS 4, and Playwright. All site copy lives in
`src/data/portfolio.ts`; contact messages are validated and rate-limited server-side.

## Requirements

- Node.js 24 LTS (`.nvmrc` pins `24`; built with Node 24.11.0 / npm 11.6.1)
- npm and the committed `package-lock.json`

## Setup

```bash
nvm use          # optional: switches to Node 24 if you use nvm
npm ci
cp .env.example .env.local
```

For local work without Resend or Upstash, set mock mode in `.env.local` (no credentials
needed):

```bash
SITE_URL=http://localhost:3000
CONTACT_MOCK=1
```

Mock mode stores mail in memory (read it with `GET /api/mock/state`, reset it with
`DELETE /api/mock/state`) and enforces rate limits in memory. `CONTACT_FROM` and
`CONTACT_TO` default to `.invalid` addresses in mock mode. Mock mode is accepted only when
`VERCEL_ENV` is empty or `development`; production and preview reject `CONTACT_MOCK=1`,
and `/api/contact` fails closed (`503`) when real credentials are missing.

Install Playwright browsers once for the automated checks:

```bash
npx playwright install
```

## Environment variables

All variables are server-only; never prefix them with `NEXT_PUBLIC_`.

| Variable | Required | Purpose |
|---|---|---|
| `SITE_URL` | Yes | Public http(s) origin of the site. Used by the contact API's `Origin` check and by `/sitemap.xml`. |
| `RESEND_API_KEY` | Yes unless local mock mode | Resend API key for plain-text contact mail. |
| `CONTACT_FROM` | Yes unless local mock mode | Verified sender, e.g. `Portfolio <contact@your-domain>`. |
| `CONTACT_TO` | Yes unless local mock mode | Destination inbox for contact mail. |
| `UPSTASH_REDIS_REST_URL` | Yes in production/preview unless mock | Upstash Redis REST URL for shared rate limiting. Local development falls back to memory when both Upstash values are absent. |
| `UPSTASH_REDIS_REST_TOKEN` | Yes in production/preview unless mock | Upstash Redis REST token. |
| `CONTACT_MOCK` | No | Set `1` for local mock mail + memory rate limiting. Rejected when `VERCEL_ENV` is `production` or `preview`. |

`VERCEL_ENV` and `VERCEL` are set by Vercel; leave them unset locally (the Playwright
webServer sets them empty). With `VERCEL_ENV=production`, `npm run check:content` exits `1`
while `TODO(owner)` placeholders remain.

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the development server at `http://localhost:3000`. |
| `npm run build` | Production build (`next build`). |
| `npm run start` | Serve the production build (`next start`). |
| `npm run lint` | ESLint (`eslint .`), including accessibility rules. |
| `npm run typecheck` | TypeScript `tsc --noEmit` with strict settings. |
| `npm run check:content` | Scan `src/data/portfolio.ts` for `TODO(owner)`; fails in production. |
| `npm run test:e2e` | Playwright tests in Chromium, Firefox, and WebKit against the built app (run `npm run build` first). |
| `npm run verify` | Full gate: `lint` → `typecheck` → `check:content` → `build` → `test:e2e`. |

`npm run test:e2e` starts `next start` on `http://127.0.0.1:3100` with mock mail/Redis
environment (`playwright.config.ts`). The contact API abuse tests run serially in
Chromium only; the other tests run in all three browsers.

## Deploy on Vercel

1. Import the repository in Vercel (Next.js framework preset, Node 24 from `.nvmrc`).
2. Add Production environment variables: `SITE_URL` (the real `https://` origin),
   `RESEND_API_KEY`, `CONTACT_FROM` (a sender verified in Resend), `CONTACT_TO`,
   `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`.
   - Do **not** set `CONTACT_MOCK` in Production or Preview. Mock mode is rejected
     outside local development, and the contact API fails closed (`503`) if mail or Redis
     credentials are missing.
   - Add the same real (non-mock) variables to Preview if preview deployments should
     accept contact submissions.
3. Set the Vercel Build Command to `npm run check:content && npm run build` (or run
   `npm run verify` in CI before deploying) so remaining `TODO(owner)` placeholders fail a
   production build. The default `next build` does not run `check:content`.
4. Deploy only after the release checklist below is clean and the owner approves.

## Release checklist

- [ ] Replace every `TODO(owner)` placeholder in `src/data/portfolio.ts` (see below);
      `npm run check:content` with `VERCEL_ENV=production` exits 0.
- [ ] `npm run verify` passes; QA evidence is saved in `docs/qa/`.
- [ ] `npm audit --omit=dev` reports no high or critical vulnerabilities.
- [ ] Git history secret scan is clean (no credentials, tokens, or private keys).
- [ ] Real Resend and Upstash credentials are configured in Vercel, a test message
      arrives, and `SITE_URL` matches the deployed origin.
- [ ] Security headers (CSP, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`)
      and `/sitemap.xml` are served from the deployed domain.
- [ ] Owner manual checks: screen reader pass, a real phone, 200% zoom, 320px reflow, and
      Lighthouse against the budgets (`LCP < 2.0 s`, `CLS < 0.05`, `INP < 200 ms`,
      first-load JS under 180 kB, zero serious/critical axe violations in both themes).
- [ ] Owner approves deploy.

### First-load JS budget

The budget is 180 kB on `/` using the Task 1 convention: gzip each script referenced by the
route's built HTML (`<script src="/_next/static/chunks/...">`) and report `bytes / 1024`
(KiB, labeled "kB"). Latest measurement after Task 10: **179.30 kB** (183,607 B gzipped,
9 scripts); see `docs/qa/task-10.md` for per-route numbers and decimal-kB equivalents.

### Security notes

- CSP sets `script-src 'self' 'unsafe-inline'` in production because the pre-paint theme
  snippet and Next's inline scripts need it on a static site. Development also allows
  `'unsafe-eval'` for the dev server; production never does.
- `dangerouslySetInnerHTML` is used only for the constant theme snippet.
- Contact API requests require same-origin `Origin`, JSON content type, strict validation,
  and Upstash-backed rate limits outside local development.

### Owner inputs (`TODO(owner)`)

`src/data/portfolio.ts` currently contains 14 placeholders:

- `hero.about`: short paragraph about how you work (max 600 chars).
- `hero.availability.note`: availability note (max 80 chars).
- `technicalSkills` (3 entries): replace the placeholder skill names; keep honest levels
  (`learning`, `working`, `daily`, `deep`) and adjust the list up to 12 if useful.
- `softSkills` (3 entries): 3 to 6 engineering principles (max 120 chars each).
- Project years: confirm CyberGuard SME (2026), WastePal (2025), and Shopify e-commerce
  (2026).
- Shopify e-commerce (locked): problem, solution, and impact (3 placeholders).
- Domain / `SITE_URL`: production origin for the sitemap and contact `Origin` check (set
  in Vercel, not in `portfolio.ts`).

From `docs/CONTENT_SCHEMA.md`: name, handle, intro, about, availability; 3 to 6 projects
with problem, solution, impact, links; technical skills with honest levels and 3 to 6
principles; public email, social links, and domain.

## Project docs

- `docs/HANDOFF.md`: current state, decisions, and next steps.
- `docs/TASKS.md`: build plan and acceptance checks.
- `docs/SECURITY.md`: contact API contract and security headers.
- `docs/QA_SECURITY_PLAYWRIGHT.md`: QA gate, evidence format, and manual release checks.
- `docs/qa/`: per-task QA evidence and screenshots.
- `CLAUDE.md`: master contract for contributors.
