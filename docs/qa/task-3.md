# Task 3 QA Evidence

- **Task**: Tokens, fonts, layout, status bar, theme
- **Date**: 2026-12-28
- **Commit**: pending (committed with this evidence)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS (warns on 29 `TODO(owner)` placeholders)
- `npm run build`: PASS (`next build`)
- `npm run test:e2e`: PASS (`27 passed` across Chromium, Firefox, WebKit: `smoke.spec.ts`, `schemas.spec.ts`, `navigation.spec.ts`, `axe.spec.ts`)

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3000`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812 in charcoal (`dark`) and paper (`light`):
  - `docs/qa/task-3/task-3-dark-1440.png`, `task-3-dark-768.png`, `task-3-dark-375.png`
  - `docs/qa/task-3/task-3-light-1440.png`, `task-3-light-768.png`, `task-3-light-375.png`
- [x] No overflow at each width in both themes: `scrollWidth === innerWidth` (`1440`, `768`, `375`)
- [x] Zero console errors, warnings, hydration messages, and failed requests
- [x] No third-party requests (JetBrains Mono `.woff2` served from `127.0.0.1:3000/_next/static/media/...`)
- [ ] Keyboard only: skip link tested (`Tab` -> `Skip to work`), arrow/`j`/`k`/`Home`/`End`/`Enter`/`Esc` n/a (task 5/6)
- [ ] `j` typed into a form field stays text: n/a (task 5/9)
- [x] Accessibility snapshot: `banner`, `navigation "Primary"`, `main`, `region "Work"`, `contentinfo`; axe serious/critical violations = 0 in both themes
- [x] Reduced motion: `.terminal-cursor` `animationName` verified `"none"` under `prefers-reduced-motion: reduce`; drawer n/a (task 6)
- [x] Design banlist checked against screenshots: left-aligned directory column, 1px `--rule` hairlines, square corners, no glow/gradients/shadows/badges
