# QA and security with Playwright

**Gate: no milestone is done until this passes and the evidence is saved.**

- `@playwright/test` holds the repeatable tests that run in `verify` and CI.
- Playwright MCP is the agent's inspection of the running site. It replaces neither
  the tests nor a full security audit.

## Setup
Run `npm run build`, then `npm start`. Mock mail and Redis; the mock switch must be
impossible to enable when `VERCEL_ENV=production`.
Automated browsers: Chromium, Firefox, WebKit.

## Milestone gate (MCP)
Mark items not built yet as "n/a (task N)". Never mark them passed.

- [ ] `npm run build` and `npm run verify` exit 0
- [ ] Screenshots at 1440x900, 768x1024, 375x812, charcoal and paper, for `/` and the
      task's route(s) (`/work/[slug]`, `/about`, `/#contact`)
- [ ] No overflow at each width and theme:
      `document.documentElement.scrollWidth <= window.innerWidth`
- [ ] 7-column grid alignment at 1440 px (status bar, footer, table columns)
- [ ] Zero console errors, warnings, hydration messages, and failed requests
- [ ] No third-party requests
- [ ] Keyboard only: skip link, arrows and `j`/`k`, `Home`/`End`, `Enter`, `Esc`,
      focus visible everywhere; `Esc`/`[close]` returns to `/`
- [ ] `j` typed into a form field stays text
- [ ] Accessibility snapshot: names, landmarks, heading order; axe has no serious or critical issues
- [ ] Reduced motion: hover fills appear instantly with no transition/transform, cursor is static
- [ ] Design banlist checked against the screenshots

## Contact form abuse
| Test | Expected |
|---|---|
| `<script>window.__xss=1</script>` in each field | `window.__xss` undefined; no HTML rendered |
| `<img src=x onerror="window.__xss=1">` | same; mail body is plain text |
| CRLF plus `Bcc:` in name | stripped or rejected; recipients unchanged |
| Honeypot `website` filled | normal success response, mail mock not called |
| Body over 8 KB | 413 |
| Malformed JSON, unknown key | 400 |
| Wrong method / type / origin | 405 / 415 / 403 |
| Sixth request in 10 minutes | 429 with `Retry-After` |

Email fields may reject a payload with 400 first; that is a pass.

## Headers and secrets
- CSP, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy` as in `SECURITY.md`.
- No server secret names or values in client bundles.
- `npm audit --omit=dev` has no high or critical issues; git history passes a secret scan.

## Also automated
Split-pane links, Back/Forward, refresh, unknown slug, theme persistence with no flash
and with blocked storage, content without JavaScript, clipboard denied.

## Evidence
Save `docs/qa/task-N.md` (commit, each result, failures) with screenshots in `docs/qa/task-N/`.

## Manual before release
Screen reader pass, a real phone, 200% zoom, 320px reflow, Lighthouse against the budgets.
