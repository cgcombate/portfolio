# Task 1 QA Evidence

- **Task**: Scaffold, pin versions, strict config, scripts
- **Date**: 2026-12-28
- **Commit**: pending (committed with this evidence)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`, zero errors/warnings)
- `npm run typecheck`: PASS (`tsc --noEmit` with `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
- `npm run check:content`: PASS (baseline message; `src/data/portfolio.ts` added in task 2)
- `npm run build`: PASS (`next build`, static routes `/`, `/_not-found`, `/icon.svg`)
- `npm run test:e2e`: PASS (`3 passed` across Chromium, Firefox, WebKit; includes `@axe-core/playwright`)

## First-load JS baseline on `/`
Measured by gzipping all `<script src="/_next/static/chunks/...">` files referenced in `.next/server/app/index.html`:
- Total gzipped JS on `/`: **171.79 kB** (175,912 B) — under the 180 kB budget, with ~8.2 kB headroom for client leaves.

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3000`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812 (default light/empty baseline; charcoal/paper themes in task 3):
  - `docs/qa/task-1/task-1-desktop-1440.png`
  - `docs/qa/task-1/task-1-tablet-768.png`
  - `docs/qa/task-1/task-1-mobile-375.png`
- [x] No overflow at each width: `scrollWidth === innerWidth` (`1440`, `768`, `375`)
- [x] Zero console errors, warnings, hydration messages, and failed requests
- [x] No third-party requests (only `127.0.0.1:3000` requests)
- [ ] Keyboard only: n/a (task 3/5)
- [ ] `j` typed into a form field stays text: n/a (task 5/9)
- [x] Accessibility snapshot: `<main>` landmark present; axe serious/critical violations = 0
- [ ] Reduced motion: n/a (task 3/6)
- [x] Design banlist checked: empty baseline page, no banlist items present
