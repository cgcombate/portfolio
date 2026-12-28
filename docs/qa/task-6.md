# Task 6 QA Evidence

- **Task**: Case study split-pane route (`/work/[slug]`)
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS (warns on 14 `TODO(owner)` placeholders)
- `npm run build`: PASS (`next build`, static SSG for `/work/cyberguard-sme`, `/work/wastepal`, `/work/shopify-ecommerce`)
- `npm run test:e2e`: PASS (`36 passed` across Chromium, Firefox, WebKit: `smoke.spec.ts`, `schemas.spec.ts`, `navigation.spec.ts`, `projects.spec.ts`, `axe.spec.ts`)
  - Verified split-pane rendering, active row `aria-current="page"`, omitted missing `live` link, `Escape` returning to `/`, and `404` on unknown slug.

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3100/work/cyberguard-sme`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812 in charcoal (`dark`) and paper (`light`):
  - `docs/qa/task-6/task-6-dark-1440.png`, `task-6-dark-768.png`, `task-6-dark-375.png`
  - `docs/qa/task-6/task-6-light-1440.png`, `task-6-light-768.png`, `task-6-light-375.png`
- [x] No overflow at each width in both themes: `scrollWidth === innerWidth`
- [x] Zero console errors, warnings, hydration messages, and failed requests
- [x] No third-party requests
- [x] Accessibility snapshot: persistent `banner`, `main` with `Work` table (`aria-current="page"` on active row) and `article` (`h1` project title, `Problem`/`Solution`/`Impact`/`Stack`, `repo` link)
- [x] Design banlist checked against screenshots: split-pane with 1px `--rule` hairline divider, solid white active row with dark ink, no shadows/cards/glow
