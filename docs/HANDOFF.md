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
- **Open**:
  - **Task 10**: Security headers (`next.config.ts`), `src/app/sitemap.ts`, `src/app/error.tsx`, `tests/security/headers.spec.ts`, `npm audit --omit=dev`, secret scan, README deploy/setup docs, Lighthouse/budgets/manual release checklist, and replacing remaining `TODO(owner)` placeholders.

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

## Failing or skipped checks, known bugs
- **Failing checks**: None (`npm run verify` passes: **192 passed, 24 skipped** Playwright tests across Chromium, Firefox, WebKit + lint + typecheck + build; the 24 skips are the 12 serial Chromium-only contact API abuse tests in Firefox and WebKit).
- **First-load JS (latest, `/`)**: **178.88 kB** (183,175 B gzipped by the task-1 method, i.e. KiB labeled kB; 183.18 kB decimal), after Task 9. Budget is 180 kB by the task-1 convention (184,320 B): **1,145 B headroom**, so the Task 10 error boundary must stay tiny — measure after adding it, and if it exceeds the limit stop and ask rather than raising the limit.
- **Expected warnings**: `npm run check:content` warns on 14 `TODO(owner)` placeholders in `src/data/portfolio.ts` (`about`, `availability.note`, `technicalSkills`, `softSkills`, project years, locked Shopify e-commerce details) and exits `1` when `VERCEL_ENV=production`.
- **Pending items**: Task 10 (security headers, sitemap, error boundary, audits, README deploy/setup docs, manual release checklist) is still open.

## Next step
1. Complete **Task 10**: security headers (`next.config.ts`), `src/app/sitemap.ts`, `src/app/error.tsx`, `tests/security/headers.spec.ts`, `npm audit --omit=dev`, git-history secret scan, README deploy/setup docs, and list owner `TODO(owner)` inputs and manual checks. Measure first-load JS after adding `error.tsx`; if it exceeds the 180 kB convention, stop and ask.
