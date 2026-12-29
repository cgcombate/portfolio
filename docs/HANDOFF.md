# Handoff

## Tasks status
- **Done**:
  - Task 1 (`8af6892`): Scaffold, pinned versions, strict TypeScript config, ESLint (`jsx-a11y`), Playwright config, `scripts/check-content.ts`, empty page, first-load JS baseline (`171.79 kB` gzipped), QA evidence (`docs/qa/task-1.md`).
  - Task 2 (`8346fae`, `217ec14`): Zod v4 content schemas (`src/data/schema.ts`), owner intro/links/projects (`CyberGuard SME`, `WastePal`, `Shopify e-commerce (locked)`) + remaining `TODO(owner)` placeholders (`src/data/portfolio.ts`), unit tests (`tests/unit/schemas.spec.ts`), QA evidence (`docs/qa/task-2.md`).
  - Task 3 (`a3fb847`, `df090f8`): Charcoal + paper CSS tokens (`src/app/globals.css`), `JetBrains_Mono` via `next/font/google`, pre-paint theme script (`src/lib/theme-script.ts`), sticky 7-column `StatusBar`, `ThemeToggle`, skip link, 7-column footer, navigation + axe tests, QA evidence (`docs/qa/task-3.md`).
  - Task 4 (`3b6d333`, `a99bc26`): `Intro` (`src/components/intro.tsx`), server-rendered `ProjectIndex` table (`src/components/project-index.tsx`) aligned to 7-column proportions (`1/7`, `2/7`, `3/7`, `1/7`), responsive `<640px` stacking, full-row links, no-JS and 320px–1920px tests (`tests/e2e/projects.spec.ts`), QA evidence (`docs/qa/task-4.md`).
  - Task 6 (`9fa0b83`, `9d2ee75`, `a99bc26`): Case study split-pane route `/work/[slug]` (`src/app/work/[slug]/page.tsx`, `src/components/case-study.tsx`, `src/components/escape-to-home.tsx`, `src/components/active-project-sync.tsx`, `src/app/not-found.tsx`), active row solid `#ffffff`, `[close]` inline with year, repeat-click guard.
  - Task 7 (`61ff67f`, `5dfe545`, `2297241`): `ProficiencyBar` (`src/components/proficiency-bar.tsx`), `Skills` (`src/components/skills.tsx`) on `/about`, dedicated `/about` page with `Contents` sidebar (`src/app/about/page.tsx`, `src/components/about-contents.tsx`), `StatusBar` `skills` -> `/about#skills` and `about` -> `/about`, tests in `tests/e2e/about.spec.ts`, QA evidence (`docs/qa/task-7.md`).
  - Task 0 (`0e2a2c5`): specs aligned to approved split-pane/about/7-column/hover/type design; `--fill`/`--fill-fg` tokens replace raw colors in `src/app/globals.css`, QA evidence (`docs/qa/task-0.md`).
  - Task 5 (`325ff7a`): `ProjectKeys` roving tabindex + `↓↑`/`j`/`k`/`Home`/`End`/`Enter` movement, keyboard hint (hidden on touch), reduced-motion fill fix + `tests/a11y/motion.spec.ts`, QA evidence (`docs/qa/task-5.md`).
  - Task 6 gate (`42d63e3`): re-ran split-pane/axe verification; QA evidence (`docs/qa/task-6.md`).
  - Task 8 (`1bfe738`): Contact API (`POST /api/contact` in `src/app/api/contact/route.ts`, handler order in `src/lib/contact-handler.ts`, zod schema in `src/lib/contact-schema.ts`, fail-closed config in `src/lib/env.ts`, Upstash + memory rate limiting in `src/lib/rate-limit.ts`, Resend/plain-text mail in `src/lib/mail.ts`, mock store + `/api/mock/state` in `src/lib/mock-state*.ts`, shared client-safe rules in `src/lib/contact-rules.ts`); unit tests (`tests/unit/contact-config.spec.ts`, `rate-limit.spec.ts`, `contact-handler.spec.ts`) and serial Chromium abuse tests (`tests/security/api.spec.ts`); QA evidence (`docs/qa/task-8.md`).
  - Task 9 (`c660251`): Contact form section at `/#contact` (`src/app/page.tsx`, `src/components/contact-form.tsx`, `src/components/copy-email.tsx`, styles in `src/app/globals.css`), shared client-safe validation in `src/lib/contact-rules.ts`, tests (`tests/unit/contact-rules.spec.ts`, `tests/e2e/contact.spec.ts`), QA evidence (`docs/qa/task-9.md`).
  - Task 10 (`b661e31`): Security headers in `next.config.ts` (CSP, HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, no `x-powered-by`), dynamic runtime-`SITE_URL` sitemap (`src/app/sitemap.ts`), error boundary (`src/app/error.tsx`), header/sitemap/client-bundle-secret tests (`tests/security/headers.spec.ts`), `.env.example` with `CONTACT_MOCK` documented, README setup/env/commands/Vercel deploy/release checklist, QA evidence (`docs/qa/task-10.md`, 18 screenshots in `docs/qa/task-10/`); `npm audit --omit=dev` and full audit both 0 vulnerabilities; git-history secret scan clean.
- **Open (owner release items)**:
  - Replace the 14 `TODO(owner)` placeholders in `src/data/portfolio.ts` (listed below); `VERCEL_ENV=production npm run check:content` exits 1 until done.
  - Owner manual release checks: screen reader pass, a real phone, 200% zoom, 320px reflow, Lighthouse budgets (`LCP < 2.0 s`, `CLS < 0.05`, `INP < 200 ms`, JS under 180 kB, zero serious/critical axe in both themes).
  - Real Resend/Upstash credentials, deployed-domain header/sitemap/contact check, and owner approval to deploy. No coding task remains.
  - Optional cleanup: the pre-existing moderate `.skip-link` axe findings on `/about` and 404 (see below); not serious/critical and not required by the gate.

## Owner `TODO(owner)` inputs (14 placeholders)
In `src/data/portfolio.ts`: `hero.about`; `hero.availability.note`; 3 `technicalSkills` names; 3 `softSkills` principles; 3 project years (confirm CyberGuard SME 2026, WastePal 2025, Shopify e-commerce 2026); 3 Shopify e-commerce (locked) fields (problem, solution, impact). Also from `docs/CONTENT_SCHEMA.md`: name, handle, intro, about, availability; 3–6 projects with problem/solution/impact/links; technical skills with honest levels and 3–6 principles; public email, social links, and production domain/`SITE_URL` (set in Vercel, not in `portfolio.ts`).

## Commands and pinned versions
- **Runtime**: Node `v24.11.0` (`.nvmrc` pins `24`), npm `11.6.1`.
- **Install**: `npm ci` (or `npm install`)
- **Dev server**: `npm run dev`
- **Production build & start**: `npm run build` then `npm run start`
- **Full verification gate**: `npm run verify` (`lint`, `typecheck`, `check:content`, `build`, `test:e2e`; Playwright runs on `127.0.0.1:3100` with `reuseExistingServer: false`)
- **Pinned `dependencies`** (`package.json`): `@upstash/ratelimit@2.2.4`, `@upstash/redis@1.41.1`, `motion@15.0.3`, `next@16.5.3`, `react@19.3.1`, `react-dom@19.3.1`, `resend@6.51.2`, `zod@4.6.7`.
- **Playwright server env** (`playwright.config.ts`): webServer runs the built app with `SITE_URL=http://127.0.0.1:3100`, `CONTACT_MOCK=1`, `CONTACT_FROM`/`CONTACT_TO` `.invalid` addresses, empty `VERCEL_ENV`/`VERCEL` (mock mode; never enabled in production/preview).

## Decisions and spec departures
1. **Git & favicon**: Initialized local git on `master`; added `src/app/icon.svg` in Task 1 to avoid `/favicon.ico` 404 console errors.
2. **Skip link `tabIndex={0}`**: Added on `Skip to work` in `src/app/layout.tsx` for WebKit focus compatibility.
3. **Full-width 7-column grid & vertical animations**:
   - Expanded `.site-container` and `.split-container` to `100%` width (`20px` side padding, `32px` from `768px`) with `62ch` prose cap.
   - Sticky `StatusBar` and `footer` use a 7-column CSS grid (`md:grid-cols-7 md:gap-5`); `ProjectIndex` uses `table-fixed` 7-column proportions (`1/7`, `2/7`, `3/7`, `1/7`).
   - Nav/footer links use `.slot-link` vertical slot-roll (`280ms`); project rows use `.project-link::before` bottom-up solid `#ffffff` `scaleY(0 -> 1)` wipe (`280ms`) with dark ink text (all disabled under `prefers-reduced-motion: reduce`).
4. **Split-pane `/work/[slug]` & dedicated `/about` (replacing `<dialog>` drawer & single-page `#about`)**:
   - Per owner direction, `/work/[slug]` renders a 50/50 split (`md:grid-cols-2`) directly (without `@panel` intercepting routes, which caused blank main on repeat clicks) and `/about` holds `Bio`, `Skills`, and `Principles` with a `Contents` sidebar.
5. **Typography scale**: `13px` body/table/intro, `15px` `h1`, `12px` nav/headers/footer (`docs/DESIGN_SYSTEM.md`).
6. **Contact form (Task 9)**: `src/components/contact-form.tsx` keeps its draft in a ref plus state so rapid input events never read a stale render snapshot; client validation imports only `src/lib/contact-rules.ts` (never zod). WebKit's default tabbing mode in Playwright skips plain `<a href>` links on forward Tab (existing nav/footer links too), so the contact tab-order test checks forward adjacency on Chromium/Firefox and copy → footer adjacency via Shift+Tab on WebKit; the honeypot is never focused in any browser.
7. **Security headers, sitemap, error boundary (Task 10)**:
   - Production CSP uses `script-src 'self' 'unsafe-inline'` because the pre-paint theme snippet and Next inline scripts need it on a static site; `style-src` also allows `'unsafe-inline'`. Development adds `'unsafe-eval'` and `ws: wss:` (never in production). HSTS (`max-age=63072000; includeSubDomains; preload`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and a restrictive `Permissions-Policy` are sent on all routes; `x-powered-by` is disabled.
   - `Permissions-Policy` deliberately omits `browsing-topics=()` after this Chromium reported `Unrecognized feature: 'browsing-topics'`; the 8 remaining features are denied.
   - `src/app/sitemap.ts` is dynamic, reads runtime `SITE_URL`, validates it as `http(s)` and uses its origin, falls back to `http://localhost:3000`, and lists `/`, `/about`, and the 3 project routes.
   - `src/app/error.tsx` is a client boundary using Next 16's `retry()` prop with directory-style copy and a `[retry]` button; it logs nothing. No shipped route throws, so it is not runtime-triggered; typecheck/build pass and the fallback strings are compiled into `.next/static/chunks/2wh_qnw-yyh18.js`.
   - `.env.example` now documents `CONTACT_MOCK=` as local-only (rejected when `VERCEL_ENV` is `production` or `preview`). README deploy instructions use Build Command `npm run check:content && npm run build` because plain `next build` does not run the placeholder check.
   - Pre-existing moderate axe violations on `/about` and 404 (`region`, `skip-link`: `.skip-link` points to `/#work`, which does not exist on those routes) are recorded in `docs/qa/task-10.md`; the gate only requires no serious/critical issues and both themes pass that on every route.

## Failing or skipped checks, known bugs
- **Failing checks**: None. Final `npm run verify` after Task 10 passes: **201 passed, 24 skipped** Playwright tests across Chromium, Firefox, WebKit + lint + typecheck + check:content + build. The 24 skips are the 12 serial Chromium-only contact API abuse tests in Firefox and WebKit. Includes 9 new header/sitemap/bundle-secret runs.
- **First-load JS (latest, `/`)**: **179.30 kB** (183,607 B gzipped by the task-1 method, i.e. KiB labeled kB; 183.61 kB decimal; 9 scripts), after Task 10. Budget is 180 kB by the task-1 convention (184,320 B): **713 B headroom**. Progression: Task 8 176.71 kB → Task 9 178.88 kB → Task 10 179.30 kB (+432 B in Task 10). `/about` 176.68 kB (180,917 B), `/work/cyberguard-sme` 177.21 kB (181,466 B).
- **Known moderate axe findings (pre-existing)**: `/about` and 404 each have 2 moderate violations (`region`, `skip-link`) on `.skip-link` → `/#work`; `/` and `/work/cyberguard-sme` report `[]` in both themes; no serious/critical anywhere.
- **Expected warnings**: `npm run check:content` warns on 14 `TODO(owner)` placeholders in `src/data/portfolio.ts` (`about`, `availability.note`, `technicalSkills`, `softSkills`, project years, locked Shopify e-commerce details) and exits `1` when `VERCEL_ENV=production` (verified).
- **Audits and secrets**: `npm audit --omit=dev` and full `npm audit` report 0 vulnerabilities; git-history secret scan is clean; client-bundle secret scan finds no server env names/values.
- **Not exercised**: real Resend and Upstash credentials, Vercel deployment, Lighthouse, screen reader, real phone, 200% zoom, and 320px reflow (owner manual/release checks).

## Next step
1. Owner replaces the 14 `TODO(owner)` placeholders and supplies the remaining `docs/CONTENT_SCHEMA.md` inputs (domain/`SITE_URL`, public email/social links, honest skills/principles, locked project copy); run `npm run verify` and confirm `VERCEL_ENV=production npm run check:content` exits 0.
2. Deploy on Vercel with real `SITE_URL`, Resend, and Upstash variables (never `CONTACT_MOCK`), Build Command `npm run check:content && npm run build`; verify security headers, `/sitemap.xml`, and a real contact submission on the deployed domain.
3. Complete the owner manual release checks (screen reader, real phone, 200% zoom, 320px reflow, Lighthouse) and approve deploy.
4. Optional: fix the pre-existing moderate `.skip-link` axe findings on `/about` and 404 if the owner wants zero moderate findings.
