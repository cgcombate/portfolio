# Task 8 QA Evidence

- **Task**: Contact API
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Changes
- Installed exact server deps: `@upstash/ratelimit@2.2.4`, `@upstash/redis@1.41.1`,
  `resend@6.51.2` (`npm install --save-exact`; 0 vulnerabilities).
- `src/lib/contact-rules.ts`: client-safe limits/messages, `MAX_BODY_BYTES=8192`,
  rate-limit constants, `EMAIL_PATTERN`, `validateContactFields` (no zod).
- `src/lib/contact-schema.ts`: strict zod schema per `docs/SECURITY.md`; parse failures
  return field names only (unknown keys yield `fields: []`).
- `src/lib/env.ts`: pure `resolveContactConfig` + per-request `getContactConfig`.
  Fail-closed: `VERCEL_ENV` must be unset/`development`/`preview`/`production`;
  `SITE_URL` must be http(s) in every mode; `CONTACT_MOCK=1` is rejected in
  production and preview; non-mock requires `RESEND_API_KEY`, `CONTACT_FROM`
  (contains `@`, no CR/LF), `CONTACT_TO` (valid email); production and preview
  require both Upstash variables (partial config fails closed; development allows
  memory only when neither is set). Mock mode forces the memory limiter and
  `.invalid` mail defaults.
- `src/lib/rate-limit.ts`: client key is SHA-256 of `x-real-ip` / first
  `x-forwarded-for` entry only when the platform or mock mode supplies it, else
  the constant `local`; memory sliding-window limiter (5/10 min per client,
  50/day global) and Upstash `Ratelimit.slidingWindow` pair with 3 s timeout
  (timeout or thrown error → `unavailable`); `Retry-After` = `max(1, ceil(...))`.
  Memory limiter and the Upstash client are memoized on `globalThis`.
- `src/lib/mock-state.ts`: in-process mock mail + rate-log store, shared with
  `/api/mock/state` (raw IPs are never stored).
- `src/lib/mail.ts`: fixed `from`/`to`, visitor in `replyTo`, CR/LF stripped from
  header values, plain-text (`text` only, no `html`), Resend send via SDK.
- `src/lib/contact-handler.ts`: order is config → content type →
  exact origin → rate limit → byte-counted body read (8 KB) → UTF-8 JSON + strict
  schema → honeypot (normal 200, no mail) → delivery. Errors are
  `{ok:false,code,fields}` with no stack traces, provider messages, or visitor
  values; every response (including 405) sends `Cache-Control: no-store`.
- `src/lib/mock-state-handler.ts`: `/api/mock/state` returns 404 for every method
  unless mock mode is active; otherwise GET/HEAD snapshot, DELETE reset, other
  methods 405.
- Routes: `src/app/api/contact/route.ts` (`POST`; other methods 405 with
  `Allow: POST`), `src/app/api/mock/state/route.ts` (all methods delegated), both
  `dynamic = "force-dynamic"`.
- Tests: `tests/unit/contact-config.spec.ts`, `tests/unit/rate-limit.spec.ts`,
  `tests/unit/contact-handler.spec.ts` (mocked limiter/mail; unit tests run in all
  3 browser projects), `tests/security/api.spec.ts` (12 serial Chromium-only
  abuse tests against the mock server). `playwright.config.ts` webServer env runs
  the server with `CONTACT_MOCK=1`, `SITE_URL=http://127.0.0.1:3100`, and
  `.invalid` mock addresses.

## Automated verification (`npm run verify`)
- `npm run lint`: PASS (0 problems)
- `npm run typecheck`: PASS
- `npm run check:content`: PASS (warns on 14 `TODO(owner)` placeholders)
- `npm run build`: PASS; routes include `ƒ /api/contact` and `ƒ /api/mock/state`
- `npm run test:e2e`: PASS — **144 passed, 24 skipped** across Chromium, Firefox,
  WebKit (the 24 skips are the 12 stateful API abuse tests in Firefox and WebKit)
- `npm audit`: 0 vulnerabilities after the install (`npm ls` shows exact versions).

## First-load JS (task-1 method: gzip of every `/_next/static/chunks/...` script)
Unchanged by Task 8 (API routes only; zod and the server libraries are not in the
client bundle):
- `/`: 8 scripts, 180,952 B gzipped (176.71 KiB, labeled "kB" in Task 1; 180.95 kB decimal)
- `/about`: 8 scripts, 180,485 B gzipped (176.25 KiB / 180.49 kB decimal)
- `/work/cyberguard-sme`: 8 scripts, 181,034 B gzipped (176.79 KiB / 181.03 kB decimal)

## Playwright MCP gate
Built server on `http://127.0.0.1:3100` with mock env (`SITE_URL=http://127.0.0.1:3100`,
`CONTACT_MOCK=1`, `CONTACT_FROM=Portfolio <contact@example.invalid>`,
`CONTACT_TO=owner@example.invalid`, `VERCEL_ENV=`/`VERCEL=` empty).

- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812, charcoal and paper for `/`
      (no UI changed this task; `/api` routes have no UI): `docs/qa/task-8/task-8-{dark,light}-{1440,768,375}.png`
- [x] No overflow at each width and theme: all 6 checks `scrollWidth <= innerWidth`
- [x] 7-column grid alignment at 1440 px: header grid
      `179.422px 179.422px 179.438px 179.422px 179.438px 179.422px 179.438px`, footer grid
      `179.422px 179.422px 179.438px 179.422px 179.422px 179.422px 179.422px` (7 equal
      columns, ~179.42 px each); table headers INDEX x=32 w=197, PROJECT x=229 w=393,
      STACK x=622 w=590, YEAR x=1211 w=197
- [x] Zero page/network failures and no third-party requests during the page load;
      console showed only the browser's generic "Failed to load resource" lines for
      the intentional 429/413/415/405/400 API fetches below (no page errors, no
      hydration messages)
- [x] Keyboard-only, `j` in a field, accessibility snapshot/axe: n/a (task 9, no UI
      added yet); 7-column layout and axe tests already covered by earlier gates
- [x] Reduced motion / banlist: n/a (no UI or motion added this task)
- [x] `/api/contact` and `/api/mock/state` abuse checks (live built server, via MCP browser):

| Case | Result |
|---|---|
| `DELETE /api/mock/state` reset | 200 `{ok:true}` |
| Valid POST | 200 `{ok:true}`, `Cache-Control: no-store`; mock mail has fixed from/to, visitor `replyTo`, `Portfolio contact: <name>` subject, plain-text body; one SHA-256 hex client key, count 1 |
| `<script>window.__xss=1</script>` in name + `<img onerror>` in message | 200; stored literally in the mock mail subject/text (plain text, no `html` field); `window.__xss` stayed `undefined` |
| Honeypot `website` filled | 200 `{ok:true}`, mail count unchanged |
| 6 requests from one client | first 5 → 200, 6th → 429 `rate_limited` with `Retry-After: 600` |
| Body > 8 KB | 413 `payload_too_large` |
| Wrong Content-Type | 415 `unsupported_media_type` |
| GET / PUT | 405 `method_not_allowed`, `Allow: POST` |
| Malformed JSON / unknown key | 400 `invalid_body`, `fields: []` |
| Cross-origin `Origin: https://evil.example` and missing `Origin` | 403 `forbidden_origin`, `no-store`; neither counted by the rate limiter |
| Final mock state | 7 mails, global count 11, 7 hashed client keys; serialized state contains no raw IP |
| Production fail-closed (second built server on :3101 with `VERCEL_ENV=production`, `CONTACT_MOCK=1`, no credentials) | `POST /api/contact` → 503 `unavailable` `no-store`; `/api/mock/state` GET/POST/DELETE → 404 `not_found` |

## Failures
- None.

## Open / manual (owner)
- Screen reader pass, real phone, 200% zoom, 320px reflow, Lighthouse: owner manual
  checks (Task 10 release checklist).
- Real Resend and Upstash credentials were not exercised (mock mode only, no accounts
  or secrets); unit tests cover config resolution and limiter error/timeout handling.
