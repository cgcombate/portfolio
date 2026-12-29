# Task 9 QA Evidence

- **Task**: Contact form and `[copy email]`
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Changes
- `src/components/copy-email.tsx` (`"use client"`): `[copy email]` button copies
  `portfolio.contact.email` via `navigator.clipboard.writeText`; shows `[copied]` for
  2000 ms; missing or rejected clipboard access shows
  `copy failed: <select-all address>` in `.contact-copy-address`. A visually hidden
  `role="status"` announces `email address copied.` / `copy failed. email address: …`.
  Timers are cleared on unmount and on a new click.
- `src/components/contact-form.tsx` (`"use client"`): visible labels `name:`, `email:`,
  `message:` with `autocomplete="name"` / `"email"`, `maxLength` from shared limits,
  and 16 px inputs. Validates on submit with `validateContactFields` from
  `src/lib/contact-rules.ts` (zod stays server-only), then re-validates only fields
  already in error on change. Errors render under fields with `aria-describedby` and
  `aria-invalid="true"`; the first invalid field is focused. States: idle, sending
  (`[send]` disabled; live status `sending message...`), sent (`message sent.`, clears
  fields and honeypot, typing again clears the status), failed
  (`message not sent. try again, or use [copy email] to email me directly.`) and
  rate-limited (`too many messages. try again in N minutes/seconds|later, or use
  [copy email] to email me directly.` from `Retry-After`). Values are kept on failure,
  rate limit, and server field errors. 400 `invalid_body` field names (`name`, `email`,
  `message`) map back to field errors and focus the first. Draft state is ref-backed
  so rapid input events never use a stale snapshot; a submitting ref blocks double
  submits. Off-screen honeypot `#contact-website` wrapper has `aria-hidden="true"`,
  `tabindex="-1"`, `autocomplete="off"`.
- `src/app/page.tsx`: added `<section id="contact" aria-labelledby="contact-heading">`
  after the project table with visible `h2` `contact` (12 px muted) and
  `<ContactForm email={portfolio.contact.email} />`; `scroll-mt-20` clears the sticky
  header for `/#contact`.
- `src/app/globals.css`: contact form grid (`max-content minmax(0, 1fr)`, 16 px inputs,
  `--control` 1 px borders, `--danger` error border/text, square corners), action row,
  status line, off-screen honeypot, disabled button treatment, coarse-pointer 44 px
  inputs; no new motion (buttons reuse `.interactive-fill`, reduced-motion rules apply).
- Tests: `tests/unit/contact-rules.spec.ts` (3 tests) and `tests/e2e/contact.spec.ts`
  (13 tests: render/labels/honeypot/tab order, validation and error revalidation,
  pending/sent/clear, failure keeps values, 429 `Retry-After` 600 and 45, 400 field
  mapping, copy success + 2 s revert, clipboard denied + retry, missing clipboard,
  XSS literals, `j`/`k` typed in fields, axe idle+error in both themes, no-JS render).

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (0 problems)
- `npm run typecheck`: PASS
- `npm run check:content`: PASS (warns on 14 `TODO(owner)` placeholders)
- `npm run build`: PASS (static `/`; `/api/contact` and `/api/mock/state` stay dynamic)
- `npm run test:e2e`: PASS — **192 passed, 24 skipped** across Chromium, Firefox,
  WebKit (the 24 skips are the 12 serial Chromium-only contact API abuse tests in
  Firefox and WebKit). The 16 new contact tests (13 e2e + 3 unit) pass in all 3
  browsers = 48 runs.

## First-load JS (task-1 method: gzip of every `/_next/static/chunks/...` script)
- `/`: **178.88 kB** (183,175 B gzipped; 183.18 kB decimal; 8 scripts, 588,963 B raw).
  "kB" is KiB by the task-1 convention. Increase over Task 8 is 2,223 B; remaining
  headroom to the 180 kB convention (184,320 B) is **1,145 B**.
- `/about`: 180,485 B gzipped (176.25 KiB labeled kB; 180.49 kB decimal), unchanged.
- `/work/cyberguard-sme`: 181,034 B gzipped (176.79 KiB labeled kB; 181.03 kB
  decimal), unchanged.
- The shared validation helper and form stay small; zod is not in the client bundle.

## Playwright MCP gate
Built server on `http://127.0.0.1:3100` with mock env (`SITE_URL=http://127.0.0.1:3100`,
`CONTACT_MOCK=1`, `CONTACT_FROM=Portfolio <contact@example.invalid>`,
`CONTACT_TO=owner@example.invalid`, empty `VERCEL_ENV`/`VERCEL`).

- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812, charcoal and paper:
  - full page `/`: `docs/qa/task-9/task-9-{dark,light}-{1440,768,375}.png` (6)
  - viewport at `/#contact`: `docs/qa/task-9/task-9-contact-{dark,light}-{1440,768,375}.png` (6)
- [x] No overflow at each width and theme:
  - `/`: `scrollWidth <= innerWidth` at 1440 (1425 <= 1440), 768 (753 <= 768),
    375 (360 <= 375), both themes
  - `/#contact`: 1440 <= 1440, 768 <= 768, 375 <= 375, contact section in view in all 6
- [x] 7-column grid alignment at 1440 px: header grid
      `177.281px 177.281px 177.281px 177.297px 177.281px 177.281px 177.297px`, footer
      grid `177.281px × 7`; table headers INDEX x=32 w=194.42, PROJECT x=226.42
      w=388.84, STACK x=615.27 w=583.28, YEAR x=1198.55 w=194.45 (1/7, 2/7, 3/7, 1/7 of
      the 1361 px content width). Contact form x=32 w=483.59 at 1440/768 and x=20
      w=335 at 375; inputs computed at 16px.
- [x] Console/requests on normal loads: fresh context `/` load + theme toggles + form
      error state + typing → `issues: []`, `failures: []`, 23 requests, `thirdParty: []`.
      The only console entry in the entire gate was the browser's generic
      `Failed to load resource: … 429` during the intentional rate-limit submission.
- [x] Keyboard only (MCP Chromium): Tab order from the top: `Skip to work` (visible at
      x=20 y=12) → `~/cgcombate` → `work` → `skills` → `about` → `contact` →
      theme toggle → `CyberGuard SME` (sole table tab stop) → name → email → message →
      `[send]` → `[copy email]` → footer `GitHub` → footer `LinkedIn` → wrap; honeypot
      never focused. Every stop showed `solid 2px` accent outline (`rgb(37, 65, 196)`
      in the light theme at the time).
- [x] Project keys: `j` → WastePal, `ArrowDown` → Shopify, `ArrowDown` → stays
      Shopify, `k` → WastePal, `ArrowUp` → CyberGuard, `Home`/`End`/`Home` →
      CyberGuard/Shopify/CyberGuard with roving tabindex `[0,-1,-1]` etc. `Enter`
      opened `/work/cyberguard-sme` (`article h1` CyberGuard SME, active row
      `aria-current="page"`); `Esc` returned to `/` (`main h1` intro). On
      `/work/wastepal`, Tab reached `[close]` directly after the active WastePal row
      and `Enter` returned to `/`. Nav `contact` + `Enter` navigated to `/#contact`
      with the contact section in view.
- [x] `j` typed into form fields stays text: name `jkjjkk`, email `k.j@example.com`,
      message `j k j k a short message` all kept as values; focus stayed in the fields
      and the project row tab stop stayed on CyberGuard SME.
- [x] Accessibility snapshot: `banner` with `navigation "Primary"`, `main` with
      regions `Cedric Gian C. Combate` (h1), `Work` (h2), `contact` (h2) containing
      textboxes `name:`, `email:`, `message:`, buttons `[send]` and `[copy email]`,
      status regions; `contentinfo` with GitHub/LinkedIn links. Heading order
      h1 → h2 Work → h2 contact.
- [x] Axe (axe-core injected in MCP Chromium), all violations:
  - charcoal idle: `[]`; charcoal error state: `[]`
  - paper idle: `[]`; paper error state: `[]`
  - Error state: `contact-name` focused, `aria-invalid="true"`,
    `aria-describedby="contact-name-error"`, errors `enter your name.`,
    `enter your email.`, `enter a message.`; danger color `rgb(255, 155, 143)` dark /
    `rgb(168, 38, 27)` light on error text and input border; live status empty until a
    submit outcome.
- [x] Reduced motion (`prefers-reduced-motion: reduce`): cursor `animationName: none`;
      active row fill `matrix(1, 0, 0, 1, 0, 0)` with transition `0s`; idle row fill
      `matrix(1, 0, 0, 0, 0, 0)` with transition `0s`; `.slot-primary` transition `0s`;
      `.slot-clone` `display: none`; copy button fill transition `0s`.
- [x] Live form states through the real UI against the mock server:
  - XSS: name `<script>window.__xss=1</script>`, message
    `<img src=x onerror="window.__xss=1"> padded text` → `message sent.`, fields
    cleared, `window.__xss` undefined, `main img` 0, `main script` 0; mock mail stored
    them literally in subject/text with fixed from/to and visitor `replyTo`.
  - Honeypot filled via native setter → `message sent.`, mail count stayed 1
    (no delivery), global count 2.
  - Rate limit after reset: five sends returned 200 and `message sent.`; sixth returned
    429 with `Retry-After: 600`, UI showed `too many messages. try again in 10 minutes,
    or use [copy email] to email me directly.` (`data-tone="error"`), kept name/email/
    message, send re-enabled, 5 mails stored, SHA-256 client hash count 5, global 5.
  - Clipboard denied: `copy failed: cedriccombate00@gmail.com` with
    `user-select: all`, live region `copy failed. email address:
    cedriccombate00@gmail.com`; success stub showed `[copied]` +
    `email address copied.` + copied the address and reverted to `[copy email]` with
    empty live region after 2.3 s. State reset before/after; final state empty.
- [x] Design banlist checked against screenshots: quiet 12 px labels, 16 px inputs with
      1 px `--control` borders, square corners, hairline section rule, text-only
      `[send]` / `[copy email]` actions matching the `[light]` control style; no
      shadows, gradients, glows, cards, pills, icons, or entrance animations.

## Failures
- Final verify/MCP gate: none.
- Fixed during the task: WebKit tests initially lost early input events because
  `fill()` ran before hydration (test helper now waits for the `ProjectKeys` roving
  tabindex effect) and because `updateField` spread the render snapshot (now
  ref-backed). WebKit's default tabbing mode skips plain links on forward Tab (a
  platform behavior also affecting existing nav/footer links); the contact tab-order
  test asserts forward adjacency on Chromium/Firefox and checks copy → footer
  adjacency via Shift+Tab on WebKit, with the honeypot never focused in any browser.

## Open / manual (owner)
- Screen reader pass, real phone, 200% zoom, 320px reflow, Lighthouse: owner manual
  checks (Task 10 release checklist).
- Real Resend and Upstash credentials were not exercised (mock mode only).
- 14 `TODO(owner)` content placeholders remain in `src/data/portfolio.ts`.
