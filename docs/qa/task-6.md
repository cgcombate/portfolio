# Task 6 QA Evidence

- **Task**: Case study split-pane route (`/work/[slug]`) — gate re-run
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Changes in this re-run
- Added automated coverage in `tests/e2e/projects.spec.ts`:
  - split-pane active row stays in sync across links, Back/Forward, and refresh;
  - axe scan on `/work/cyberguard-sme` in charcoal and paper.
- Fixed the axe violation this surfaced by moving the `live`/`repo` links out of
  the `<dl>` in `src/components/case-study.tsx` (a `<div>` containing anchors was a
  direct child of `<dl>`).
- Refreshed screenshots and MCP inspection; no visual redesign.

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS (warns on 14 `TODO(owner)` placeholders)
- `npm run build`: PASS (`next build`, static SSG for `/work/cyberguard-sme`, `/work/wastepal`, `/work/shopify-ecommerce`)
- `npm run test:e2e`: PASS (**60 passed** across Chromium, Firefox, WebKit: `smoke.spec.ts`, `schemas.spec.ts`, `navigation.spec.ts`, `projects.spec.ts`, `about.spec.ts`, `motion.spec.ts`, `axe.spec.ts`)
  - Verified split-pane rendering, active row `aria-current="page"` and `data-active="true"` after link click, Back, Forward, and refresh, omitted missing `live` link, `Escape` returning to `/`, and `404` on unknown slug.
  - `case study route passes axe in charcoal and paper themes`: 0 serious/critical violations on `/work/cyberguard-sme` in both themes.
  - An intermediate run failed this new axe test in all 3 browsers (`definition-list`, serious: `div > a` directly inside `<dl>`); fixed in `case-study.tsx`, re-run is green.

## First-load JS
Measured with the task-1 method (gzip every `<script src="/_next/static/chunks/...">`
in `.next/server/app/<route>.html`; KiB labeled "kB", decimal equivalent noted):
- `/`: **176.71 kB** (180,952 B gzipped; 180.95 kB decimal; 8 scripts, 582,206 B raw)
- `/work/cyberguard-sme`: 176.79 kB (181,034 B gzipped; 181.03 kB decimal; 8 scripts, 582,501 B raw)
- No change to `/` JS during this task (test/evidence only; the `case-study.tsx` edit moves existing markup, no client JS).

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3100/work/cyberguard-sme`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812 in charcoal (`dark`) and paper (`light`):
  - `docs/qa/task-6/task-6-dark-1440.png`, `task-6-dark-768.png`, `task-6-dark-375.png`
  - `docs/qa/task-6/task-6-light-1440.png`, `task-6-light-768.png`, `task-6-light-375.png`
- [x] No overflow at each width in both themes: `scrollWidth <= innerWidth` (6/6 true)
- [x] Zero console errors, warnings, hydration messages, and failed requests on
      `/work/cyberguard-sme` (fresh listener across load, theme toggles, and row hover:
      `issues: []`, `failures: []`). The only console entry in the wider run was the
      expected 404 navigation to `/work/does-not-exist`.
- [x] No third-party requests (`thirdParty: []`; only same-origin assets)
- [x] Split-pane at 1440x900: left `main` x=32 w=668, right `aside` x=740 w=668,
      `article` x=773 w=635, `aside` `border-left: 1px solid`; below 768px (375 view):
      left `main` `display: none`, `aside` `display: block`, `[close]` visible.
- [x] 7-column grid at 1440x900: header/footer `display: grid` with 7 columns of ~179.42px;
      table `INDEX` x=32 w=95, `PROJECT` x=127 w=191, `STACK` x=318 w=286, `YEAR` x=605 w=95
      (1/7, 2/7, 3/7, 1/7 of the 668px left pane).
- [x] Active row: `data-active="true"`, `aria-current="page"`, fill `rgb(255, 255, 255)`
      at `matrix(1,0,0,1,0,0)`, text `rgb(13, 14, 16)` (charcoal tokens `--fill`/`--fill-fg`).
- [x] Keyboard only (MCP, Chromium): Tab order `Skip to work` -> `~/cgcombate` -> `work` ->
      `skills` -> `about` -> `contact` -> `[dark]` -> `CyberGuard SME` (active row,
      `tabindex="0"`) -> `[close]` -> `repo`; every stop shows `solid 2px` accent outline.
      Row tabindexes `[0, -1, -1]`; `j` -> WastePal, `ArrowDown` -> Shopify, `Home` ->
      CyberGuard, `End` -> Shopify, `k` -> WastePal, `ArrowUp` -> CyberGuard;
      `j` + `Enter` -> `/work/wastepal` (activeSlug `wastepal`, `article h1` "WastePal",
      active row tabindex 0); `Esc` -> `/`.
- [x] Unknown slug `/work/does-not-exist` returns HTTP 404 with `main h1` "404".
- [x] Accessibility snapshot: `banner` (`Primary` nav), `main` with regions
      `Cedric Gian C. Combate` (h1) and `Work` (h2, table + hint), `complementary
      "CyberGuard SME"` containing `article` (h1 "CyberGuard SME", `Problem`/`Solution`/
      `Impact`/`Stack` terms/definitions, `repo` link), `contentinfo`; axe serious/critical = 0
      in both themes (automated).
- [x] Reduced motion: active row fill `matrix(1,0,0,1,0,0)` with transition `0s`, idle
      row `matrix(1,0,0,0,0,0)`, cursor `animationName: none`.
- [x] Design banlist checked against screenshots: 50/50 split with 1px `--rule` divider,
      solid white active row with dark ink, quiet 12px labels, no shadows/cards/glow/gradients,
      no entrance animations.
- [ ] `j` typed into a form field stays text: n/a (task 9, no form yet)
