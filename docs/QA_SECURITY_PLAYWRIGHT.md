# QA and security with Playwright

**Gate: no milestone is done until this passes and the evidence is saved.**

- `@playwright/test` holds the repeatable tests that run in `verify` and CI.
- Playwright MCP is the agent's inspection of the running site. It replaces neither
  the tests nor a full security audit.

## Setup
Run `npm run build`, then `npm start`.
Automated browsers: Chromium, Firefox, WebKit.

## Milestone gate (MCP)
Mark items not built yet as "n/a (task N)". Never mark them passed.

- [ ] `npm run build` and `npm run verify` exit 0
- [ ] Screenshots at 1920x1080, 1366x768, 1024x768, and 1280x500, charcoal and paper, for `/`, `/work/[slug]`, and `/about` (375x812 mobile check skipped while mobile redesign is pending)
- [ ] No overflow at each width and theme:
      `document.documentElement.scrollWidth <= window.innerWidth`
- [ ] Desktop fixed layout (`>= 1024x600`): no page scroll, 60/40 column stability on open/close, sticky table header, focusable scroll regions, About Contents scroll to top/section, no table overflow at 1024px
- [ ] Zero console errors, warnings, hydration messages, and failed requests
- [ ] No third-party requests
- [ ] Keyboard only: skip link, arrows and `j`/`k`, `Home`/`End`, `Enter`, `Esc`,
      focus visible everywhere; `Esc`/`[close]` returns to `/`
- [ ] Accessibility snapshot: names, landmarks, heading order; axe has no serious or critical issues
- [ ] Reduced motion: hover fills appear instantly with no transition/transform, cursor is static
- [ ] Design banlist checked against the screenshots

## Headers and secrets
- CSP, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy` as in `SECURITY.md`.
- No server secret names or values in client bundles.
- `npm audit --omit=dev` has no high or critical issues; git history passes a secret scan.

## Also automated
Split-pane links, Back/Forward, refresh, unknown slug, theme persistence with no flash
and with blocked storage, content without JavaScript, clipboard denied, desktop-only UI
sounds (hover tick, click blip, 50 ms throttle, gesture unlock, sound toggle persistence).

## Evidence
Save `docs/qa/task-N.md` (commit, each result, failures) with screenshots in `docs/qa/task-N/`.

## Manual before release
Screen reader pass, a real phone, 200% zoom, 320px reflow, Lighthouse against the budgets.