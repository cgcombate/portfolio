# Task 4 QA Evidence

- **Task**: Intro and project table
- **Date**: 2026-12-28
- **Commit**: pending (committed with this evidence)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS (warns on 29 `TODO(owner)` placeholders)
- `npm run build`: PASS (`next build`)
- `npm run test:e2e`: PASS (`33 passed` across Chromium, Firefox, WebKit: `smoke.spec.ts`, `schemas.spec.ts`, `navigation.spec.ts`, `projects.spec.ts`, `axe.spec.ts`)
  - Verified renders intro and project table with `javaScriptEnabled: false`.
  - Verified zero horizontal overflow at `320px`, `375px`, `768px`, and `1440px`.

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3000`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812 in charcoal (`dark`) and paper (`light`):
  - `docs/qa/task-4/task-4-dark-1440.png`, `task-4-dark-768.png`, `task-4-dark-375.png`
  - `docs/qa/task-4/task-4-light-1440.png`, `task-4-light-768.png`, `task-4-light-375.png`
- [x] No overflow at each width (including 320px): `scrollWidth === innerWidth` (`320`, `375`, `768`, `1440`)
- [x] Zero console errors, warnings, hydration messages, and failed requests
- [x] No third-party requests
- [ ] Keyboard only: skip link and Tab order work; arrow/`j`/`k`/`Home`/`End`/`Enter`/`Esc` n/a (task 5/6)
- [ ] `j` typed into a form field stays text: n/a (task 5/9)
- [x] Accessibility snapshot: `h1` -> `h2`, `table` with `columnheader`s (`INDEX`, `PROJECT`, `STACK`, `YEAR`) and row links `/work/<slug>`; axe serious/critical violations = 0 in both themes
- [x] Reduced motion: cursor static and row highlight transition disabled under `prefers-reduced-motion: reduce`; drawer n/a (task 6)
- [x] Design banlist checked against screenshots: project table is the strongest element, text edges align on one left axis, no cards/shadows/glow/pills/arrows
