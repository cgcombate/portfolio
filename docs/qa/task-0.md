# Task 0 QA Evidence

- **Task**: Align specs with approved changes and move hardcoded colors into tokens
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Changes
- Updated `docs/DESIGN_SYSTEM.md`, `docs/INTERACTION.md`, `docs/QA_SECURITY_PLAYWRIGHT.md`,
  and `docs/STRUCTURE.md` for the approved design: `/work/[slug]` split-pane (no drawer),
  dedicated `/about` with `Contents` sidebar, 7-column grid, hover motion (slot-roll,
  bottom-up row wipe, horizontal interactive fill), and 12/13/15 px type sizes.
- Added `--fill` and `--fill-fg` tokens in `src/app/globals.css`; removed unused
  `--select`. Replaced all raw `#ffffff`, `#0d0e10`, `#1d1b16` color usages in rules
  with `var(--fill)` / `var(--fill-fg)`. Raw hex now appears only in the token
  definitions.

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS (warns on 14 `TODO(owner)` placeholders)
- `npm run build`: PASS (`next build`)
- `npm run test:e2e`: PASS (`42 passed` across Chromium, Firefox, WebKit)

## First-load JS on `/`
Measured with the task-1 method (gzip every `<script src="/_next/static/chunks/...">`
in `.next/server/app/index.html`):
- **176.34 kB** (180,572 B gzipped; 180.57 kB decimal) — within the task-1 convention
  (KiB labeled kB). Raw JS: 581,089 B across 8 scripts. No JS change vs. the handed-off
  build.

## Playwright MCP spot-check (`http://127.0.0.1:3100/`, 1440x900)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots charcoal and paper saved:
  - `docs/qa/task-0/task-0-dark-1440.png`
  - `docs/qa/task-0/task-0-light-1440.png`
- [x] No horizontal overflow in either theme (`scrollWidth <= innerWidth`)
- [x] Console messages: 0 errors, 0 warnings; only same-origin requests
- [x] Computed `.project-link::before` fill is `rgb(255, 255, 255)` from `--fill` in
      both themes; `--fill-fg` resolves to `#0d0e10` (charcoal) / `#1d1b16` (paper)
- [x] Design banlist checked: no changes to visual structure, no new banlist items
