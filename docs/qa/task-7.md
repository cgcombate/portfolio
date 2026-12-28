# Task 7 QA Evidence

- **Task**: Skills and dedicated `/about` page with `Contents` sidebar
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (`eslint .`)
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run check:content`: PASS (warns on 14 `TODO(owner)` placeholders)
- `npm run build`: PASS (`next build`, static `/about` route generated)
- `npm run test:e2e`: PASS (`42 passed` across Chromium, Firefox, WebKit: `smoke.spec.ts`, `schemas.spec.ts`, `navigation.spec.ts`, `projects.spec.ts`, `about.spec.ts`, `axe.spec.ts`)
  - Verified block bars have `aria-hidden="true"` and accessible level words (`learning`, `working`, `daily`, `deep`).
  - Verified `/about` navigation from persistent `StatusBar`, `Contents` sidebar active state (`aria-current="location"`), 320px–1440px reflow, and zero serious/critical axe violations in both themes.

## Playwright MCP gate (`npm start` on `http://127.0.0.1:3100/about`)
- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812 in charcoal (`dark`) and paper (`light`):
  - `docs/qa/task-7/task-7-dark-1440.png`, `task-7-dark-768.png`, `task-7-dark-375.png`
  - `docs/qa/task-7/task-7-light-1440.png`, `task-7-light-768.png`, `task-7-light-375.png`
- [x] No overflow at each width in both themes: `scrollWidth === innerWidth`
- [x] Zero console errors, warnings, hydration messages, and failed requests
- [x] No third-party requests
- [x] Accessibility snapshot: `complementary "Contents"`, `navigation "About sections"`, `region "Bio"`, `region "Skills and principles"`, `list` items with `aria-hidden` bars and visible level words
- [x] Design banlist checked against screenshots: left `Contents` sidebar with solid white active item, 1px `--rule` hairline, no cards/shadows/glow/percentages
