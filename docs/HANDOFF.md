# Handoff

## Tasks status
- **Done**:
  - Task 1 (`8af6892`): Scaffold, pinned versions, strict TypeScript config, ESLint (`jsx-a11y`), Playwright config, `scripts/check-content.ts`, empty page, first-load JS baseline, QA evidence (`docs/qa/task-1.md`).
  - Task 2 (`8346fae`): Zod v4 content schemas (`src/data/schema.ts`), `TODO(owner)` placeholders (`src/data/portfolio.ts`), unit tests (`tests/unit/schemas.spec.ts`), QA evidence (`docs/qa/task-2.md`).
  - Task 3 (`a3fb847`): Charcoal + paper CSS tokens (`src/app/globals.css`), `JetBrains_Mono` via `next/font/google`, pre-paint theme script (`src/lib/theme-script.ts`), `StatusBar`, `ThemeToggle`, skip link, quiet footer, navigation + axe tests, QA evidence (`docs/qa/task-3.md`).
  - Task 4 (`3b6d333`): `Intro` (`src/components/intro.tsx`), server-rendered `ProjectIndex` table (`src/components/project-index.tsx`) with responsive `<640px` stacking and full-row links, no-JS and 320px/375px/768px/1440px tests (`tests/e2e/projects.spec.ts`), QA evidence (`docs/qa/task-4.md`).
  - Task 6 (`9fa0b83`): Case study split-pane route `/work/[slug]` (`src/app/work/[slug]/page.tsx`, `src/components/case-study.tsx`, `src/components/escape-to-home.tsx`, `src/app/not-found.tsx`), active row highlight in solid `#ffffff`, QA evidence (`docs/qa/task-6.md`).
  - Task 7: `ProficiencyBar` (`src/components/proficiency-bar.tsx`), `Skills` (`src/components/skills.tsx`), and dedicated `/about` page with `Contents` sidebar (`src/app/about/page.tsx`, `src/components/about-contents.tsx`), updated `StatusBar` `about` link to `/about`, tests in `tests/e2e/about.spec.ts`, QA evidence (`docs/qa/task-7.md`).
- **Open**:
  - Task 5 (keyboard movement: `src/components/project-keys.tsx`, roving tabindex, `↑↓`/`j`/`k`/`Home`/`End` and keyboard hint).
  - Tasks 8–10 (`docs/TASKS.md`: Contact API, Contact form + copy email, Headers/audits/budgets/manual pass).

## Commands and pinned versions
- **Runtime**: Node `v24.11.0` (`.nvmrc` pins `24`), npm `11.6.1`.
- **Install**: `npm ci` (or `npm install`)
- **Dev server**: `npm run dev`
- **Production build & start**: `npm run build` then `npm run start`
- **Full verification gate**: `npm run verify` (`lint`, `typecheck`, `check:content`, `build`, `test:e2e`)
- **Pinned `dependencies`** (`package.json`):
  - `motion`: `15.0.3`
  - `next`: `16.5.3`
  - `react`: `19.3.1`
  - `react-dom`: `19.3.1`
  - `zod`: `4.6.7`
- **Pinned `devDependencies`** (`package.json`):
  - `@axe-core/playwright`: `4.14.1`
  - `@playwright/test`: `1.66.1`
  - `@tailwindcss/postcss`: `4.3.5`
  - `@types/node`: `24.19.5`
  - `@types/react`: `19.3.4`
  - `@types/react-dom`: `19.3.0`
  - `eslint`: `9.39.5`
  - `eslint-config-next`: `16.5.3`
  - `tailwindcss`: `4.3.5`
  - `typescript`: `6.0.3`
- **Not yet installed**: `@upstash/ratelimit`, `@upstash/redis`, `resend` (reserved for Task 8).

## Decisions and spec departures
1. **Git initialization**: The workspace had no `.git` directory; initialized a local git repository on `master` so each task could be committed with conventional messages.
2. **Favicon (`src/app/icon.svg`)**: Added in Task 1 (earlier than Task 10) to prevent `/favicon.ico` 404 console errors during the Task 1 Playwright MCP gate.
3. **Skip link `tabIndex={0}`**: Added `tabIndex={0}` on the skip link in `src/app/layout.tsx` so `Tab` focuses it reliably in WebKit/Safari as well as Chromium and Firefox.
4. **`prefetch={false}` on project links (temporary)**: Set `prefetch={false}` on `<Link href="/work/${project.slug}">` in `src/components/project-index.tsx` so Next.js does not emit 404 prefetch requests before Task 6 creates `/work/[slug]`. **Remove `prefetch={false}` in Task 6.**
5. **Row highlight & clickable hover fill**: Placed `::before` on `.project-link` (instead of `tr.project-row`) because `::before` on a `display: table-row` element generates an anonymous first table cell and shifts columns right. Per owner request, `.project-link::before` (`380ms`) and `.interactive-fill::before` (`320ms`, on nav links, handle, theme toggle, and footer links) animate a solid `#ffffff` left-to-right fill using `transform: scaleX(...)` with dark ink text on hover/focus (disabled under `prefers-reduced-motion: reduce`).
6. **Typography scale**: Adjusted to smaller sizes (`13px` body/table/intro, `15px` h1, `12px` nav/headers/footer) per owner preference, matching updated `docs/DESIGN_SYSTEM.md`.
7. **Layout & route contract updated for Tasks 6–7**: Per owner direction, updated `docs/DESIGN_SYSTEM.md`, `docs/INTERACTION.md`, `docs/STRUCTURE.md`, and `docs/TASKS.md` from the `<dialog>` slide-over drawer + single-page `#about` to:
   - Task 6: persistent `StatusBar` header + desktop split-pane `/work/[slug]` (project table on left with active row solid `#ffffff`, case study on right).
   - Task 7: dedicated `/about` page with persistent `StatusBar` and left `Contents` sidebar (`Bio`, `Skills`, `Principles`). Update `about` nav link in `src/components/status-bar.tsx` from `/#about` to `/about` during Task 7.
8. **First-load JS baseline**: Measured `171.79 kB` gzipped on `/` in Task 1 (under the `180 kB` budget, ~8.2 kB headroom). Keep client leaves minimal (`"use client"` only where required).

## Failing or skipped checks, known bugs
- **Failing checks**: None. `npm run verify` (33 Playwright tests across Chromium, Firefox, WebKit + lint + typecheck + check:content + build) passed after Task 4.
- **Expected warnings**: `npm run check:content` warns on 14 `TODO(owner)` placeholders in `src/data/portfolio.ts` locally (remaining fields: `about`, `availability.note`, `technicalSkills`, `softSkills`, project years, and locked Shopify e-commerce details) and exits `1` when `VERCEL_ENV=production`.
- **Expected incomplete behavior**: Clicking a project row navigates to `/work/<slug>`, which returns 404 until Task 6 implements the case study route and intercepting drawer.
- **Pending MCP gate items**: Keyboard movement (`↑↓`/`j`/`k`/`Home`/`End`/`Enter`), form input `j` isolation, drawer open/close/reduced-motion, and contact abuse tests are marked `n/a` in `docs/qa/task-1.md` through `docs/qa/task-4.md` until Tasks 5–9.

## Next step
Start **Task 5: Keyboard movement** (`docs/TASKS.md`) or **Task 8: Contact API**, then complete Tasks 9–10.
