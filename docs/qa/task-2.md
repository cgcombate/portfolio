# Task 2 QA Evidence

- **Task**: Content schemas and placeholders
- **Date**: 2026-12-28
- **Commit**: pending (committed with this evidence)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS locally (warns on 29 `TODO(owner)` placeholders); verified `VERCEL_ENV=production node scripts/check-content.ts` exits `1`.
- `npm run build`: PASS (`next build` imports `src/data/portfolio.ts` and runs `Portfolio.parse(data)`)
- `npm run test:e2e`: PASS (`15 passed`: `smoke.spec.ts` + `tests/unit/schemas.spec.ts` across Chromium, Firefox, WebKit)

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3000`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812:
  - `docs/qa/task-2/task-2-desktop-1440.png`
  - `docs/qa/task-2/task-2-tablet-768.png`
  - `docs/qa/task-2/task-2-mobile-375.png`
- [x] No overflow at each width: `scrollWidth === innerWidth` (`1440`, `768`, `375`)
- [x] Zero console errors, warnings, hydration messages, and failed requests
- [x] No third-party requests (only `127.0.0.1:3000` requests)
- [ ] Keyboard only: n/a (task 3/5)
- [ ] `j` typed into a form field stays text: n/a (task 5/9)
- [x] Accessibility snapshot: `<main>` landmark present; axe serious/critical violations = 0
- [ ] Reduced motion: n/a (task 3/6)
- [x] Design banlist checked: baseline page, no banlist items present
