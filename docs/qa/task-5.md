# Task 5 QA Evidence

- **Task**: Keyboard movement
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Changes
- Added `src/components/project-keys.tsx`: client leaf that enhances the server-rendered
  project table with a roving tabindex and `↓`/`↑`/`j`/`k`/`Home`/`End` focus movement.
  Initial tab stop is the active row on `/work/[slug]` (else the first row). Ignores
  Ctrl/Alt/Meta and IME composition. No-JS HTML keeps every link tabbable (no `tabindex`).
- Added the visible hint `↑↓ or j k to move, enter to open` under the table
  (`aria-describedby` on the table), hidden at `pointer: coarse`.
- Fixed reduced-motion CSS so hover/active fills appear instantly without forcing fills
  on in the idle state; added `tests/a11y/motion.spec.ts`.

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS (warns on 14 `TODO(owner)` placeholders)
- `npm run build`: PASS (`next build`)
- `npm run test:e2e`: PASS (**54 passed** across Chromium, Firefox, WebKit)
  - `tests/e2e/projects.spec.ts`: roving tabindex (single tab stop), `j`/`k`/arrows,
    stop at first/last, `Home`/`End`, `Enter` opens `/work/<slug>`, modified/IME keys
    ignored, hint visible on pointer and hidden on touch, no-JS links remain tabbable.
  - `tests/a11y/motion.spec.ts`: reduced motion disables transitions/transform/blink
    while hover fill still renders instantly.
- One initial run failed in WebKit because the test read tabindex before hydration; the
  test now waits (`expect.poll`) for the enhancement. No source behavior change needed.

## First-load JS on `/`
Measured with the task-1 method (gzip every `<script src="/_next/static/chunks/...">`
in `.next/server/app/index.html`):
- **176.71 kB** (180,952 B gzipped; 180.95 kB decimal) — within the 180 kB budget by
  the task-1 convention (KiB labeled kB). Raw JS: 582,206 B across 8 scripts.
- Delta vs task 0: +380 B gzipped.

## Playwright MCP gate (`http://127.0.0.1:3100/`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812 in charcoal and paper:
  `docs/qa/task-5/task-5-{dark,light}-{1440,768,375}.png`
- [x] No horizontal overflow at each width/theme (`scrollWidth <= innerWidth`)
- [x] Zero console errors/warnings, hydration messages, failed requests; zero third-party requests
- [x] Keyboard only (Chromium MCP run): Skip link first, then handle, work, skills, about,
      contact, theme toggle, first project link; all show `solid 2px` focus outline;
      `j` -> WastePal, `ArrowDown` -> Shopify, `End` -> Shopify, `Home` -> CyberGuard,
      `k` stays first, `ArrowDown`, `Enter` -> `/work/wastepal`, `Esc` -> `/`
- [ ] `j` typed into a form field stays text: n/a (task 9, no form yet)
- [x] Accessibility snapshot: banner, `Primary` nav, main regions `Cedric Gian C. Combate`
      (h1) and `Work` (h2), table, hint paragraph, contentinfo; axe serious/critical = 0
      (automated suite, both themes)
- [x] Reduced motion via MCP: `.project-link::before` transform `matrix(1,0,0,0,0,0)`,
      transition `0s`, cursor `animationName: none`
- [x] Design banlist checked against screenshots: no new visual decoration; hint is quiet
      12 px muted text; no cards/glow/pills/arrows
