# Task 10 QA Evidence

- **Task**: Security headers, sitemap, error boundary, audits, budgets, README deploy/setup docs
- **Date**: 2026-12-29
- **Commit**: pending (committed with this evidence)

## Changes
- `next.config.ts`: `poweredByHeader: false`; `headers()` applies to `/(.*)`:
  - Production CSP:
    `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`.
    Development adds `'unsafe-eval'` to `script-src` and `ws: wss:` to `connect-src`; production never includes `'unsafe-eval'`.
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()`
  - `x-powered-by` is not sent.
- `src/app/sitemap.ts`: `dynamic = "force-dynamic"`; reads runtime `SITE_URL`, accepts an `http(s)` URL and uses its origin, falls back to `http://localhost:3000`; emits `/`, `/about`, and `/work/<slug>` for each project (5 URLs). Build output shows `ƒ /sitemap.xml`.
- `src/app/error.tsx` (`"use client"`): directory-style `<main id="main">` fallback with `error` heading, `Something went wrong while rendering this entry.`, and a `[retry]` button calling `retry()`. No error is logged. No shipped route throws, so the fallback is not runtime-triggered; it is typechecked/built and its strings are present in `.next/static/chunks/2wh_qnw-yyh18.js`.
- `.env.example`: documents server-only variables and adds `CONTACT_MOCK=` (local development/test only; rejected when `VERCEL_ENV` is `production` or `preview`). Real secret values remain blank.
- `README.md`: rewritten with requirements (Node 24 / `.nvmrc`, npm, built with Node 24.11.0 / npm 11.6.1), setup and mock mode, Playwright browser install, environment variable table, commands table, Vercel deploy steps (including Build Command `npm run check:content && npm run build`), release checklist, first-load JS method and latest number, security notes, 14 `TODO(owner)` inputs, and docs links.
- `tests/security/headers.spec.ts`: 3 tests × 3 browsers = 9 runs:
  1. Headers on `/`, `/about`, all 3 project routes, unknown-slug 404, `/sitemap.xml`, `/robots.txt`, `/api/contact` (405), `/api/mock/state` (200): exact CSP directives, no `'unsafe-eval'`, HSTS, `nosniff`, `X-Frame-Options`, referrer policy, Permissions-Policy features, and no `x-powered-by`.
  2. Sitemap: `content-type` contains `xml`, exact ordered `<loc>` list for `SITE_ORIGIN = "http://127.0.0.1:3100"`, and every listed page returns 200.
  3. Secret scan: HTML of `/`, `/about`, and every project page plus every `.js` under `.next/static` recursively; searches for `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `SITE_URL`, `.invalid` test addresses, `SITE_ORIGIN`, and non-empty server env values. Zero leaks.

## Automated verification (`npm run verify`, final tree)
- `npm run lint`: PASS (0 problems)
- `npm run typecheck`: PASS
- `npm run check:content`: PASS (warns on 14 `TODO(owner)` placeholders)
- `npm run build`: PASS. Routes: `/`, `/_not-found`, `/about`, `/icon.svg` static; `/work/cyberguard-sme`, `/work/wastepal`, `/work/shopify-ecommerce` SSG; `/api/contact`, `/api/mock/state`, `/sitemap.xml` dynamic.
- `npm run test:e2e`: PASS — **201 passed, 24 skipped** across Chromium, Firefox, WebKit. The 24 skips are the 12 serial Chromium-only contact API abuse tests in Firefox and WebKit. Includes the 9 new header/sitemap/bundle-scan runs.
- `VERCEL_ENV=production npm run check:content`: expected exit 1 —
  `ERROR: check:content: found 14 TODO(owner) placeholder(s) in src/data/portfolio.ts`.

## First-load JS (task-1 method)
Gzip each `<script src="/_next/static/chunks/...">` referenced by the route's built HTML; report `bytes / 1024` (KiB, labeled "kB" by the task-1 convention). Budget: 180 kB convention = 184,320 B.

| Route | Raw JS | Gzipped JS | Task-1 "kB" (KiB) | Decimal kB | Scripts |
|---|---:|---:|---:|---:|---:|
| `/` | 589,677 B | 183,607 B | **179.30** | 183.61 | 9 |
| `/about` | 581,594 B | 180,917 B | 176.68 | 180.92 | 9 |
| `/work/cyberguard-sme` | 583,215 B | 181,466 B | 177.21 | 181.47 | 9 |

- `/` progression: Task 8 **176.71 kB**, Task 9 **178.88 kB** (183,175 B), Task 10 **179.30 kB** (183,607 B). Increase over Task 9 is 432 B; remaining headroom to the 180 kB convention is **713 B** (183,607 B of 184,320 B). Budget met; the limit was not raised.

## Audits and scans
- `npm audit --omit=dev`: **found 0 vulnerabilities** (no high/critical).
- `npm audit` (full tree): **found 0 vulnerabilities**.
- Git-history secret scan (`git log --all -p` for `re_…`, `sk-…`, private-key blocks, and non-empty env assignments for `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `SITE_URL`, `CONTACT_MOCK`; plus every `.env*` path ever tracked): no real credentials, tokens, or keys found. The only `.env*` file ever tracked is `.env.example` (blank secrets, local `SITE_URL=http://localhost:3000`). History hits for env assignments are documentation/evidence mock values (`127.0.0.1:3100`, `.invalid` addresses).
- Built client bundle scan from `tests/security/headers.spec.ts`: 0 secret names/values in HTML or `.next/static/**/*.js` (also spot-checked all 14 built JS files directly).

## Playwright MCP gate
Final built server on `http://127.0.0.1:3100` with mock env (`SITE_URL=http://127.0.0.1:3100`, `CONTACT_MOCK=1`, `CONTACT_FROM=Portfolio <contact@example.invalid>`, `CONTACT_TO=owner@example.invalid`, empty `VERCEL_ENV`/`VERCEL`). Stopped after evidence collection; port 3100 free.

- [x] `npm run build` and `npm run verify` exit 0
- [x] Screenshots at 1440x900, 768x1024, 375x812, charcoal and paper, for `/`, `/about`, `/work/cyberguard-sme` (18 files, regenerated on the final build):
      `docs/qa/task-10/task-10-{home,about,work}-{dark,light}-{1440,768,375}.png`.
- [x] No overflow at each width and theme (`scrollWidth <= innerWidth`):
  - `/`: 1440 → 1425 <= 1440; 768 → 753 <= 768; 375 → 360 <= 375 (both themes).
  - `/about`: 1440 → 1440 <= 1440; 768 → 768 <= 768; 375 → 360 <= 375 (both themes).
  - `/work/cyberguard-sme`: 1440 → 1440 <= 1440; 768 → 753 <= 768; 375 → 360 <= 375 (both themes).
- [x] 7-column grid alignment at 1440 px:
  - `/`: header grid `177.281px 177.281px 177.281px 177.297px 177.281px 177.281px 177.297px`, footer `177.281px` × 7; table headers INDEX x=32 w=194.42, PROJECT x=226.42 w=388.84, STACK x=615.27 w=583.28, YEAR x=1198.55 w=194.45 (1/7, 2/7, 3/7, 1/7 of the content width).
  - `/about` and `/work/cyberguard-sme`: header/footer 7-column grids ~`179.422px` × 7. The work table lives in the left pane of the split view (existing Task 6 design): INDEX x=32 w=95.42, PROJECT x=127.42 w=190.84, STACK x=318.27 w=286.28, YEAR x=604.55 w=95.45.
- [x] Console/requests on final build: fresh browser context load of `/` + theme toggle dark→light→dark + form empty-submit validation and fix + client navigation `/about` → `/#work` → project click to `/work/cyberguard-sme` → `issues: []`, `failures: []`, `thirdParty: []`, 28 same-origin requests. No hydration messages. Theme toggle worked; form errors cleared after fill; client navigation rendered `/about` (`main h1` `Bio`), `/#work`, and the project page (`article h1` `CyberGuard SME`, active row `CyberGuard SME`, close control present, aside label `CyberGuard SME`).
- [x] Live headers on final build (MCP fetch and earlier Node fetch): CSP, HSTS, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and final Permissions-Policy (`accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()`) present on `/`, `/about`, `/work/cyberguard-sme`, `/nope` (404), `/robots.txt`, `/api/contact` (405); `x-powered-by: null`. `/sitemap.xml` returns 200 `application/xml` with 5 locs under `http://127.0.0.1:3100` (home, about, 3 project pages). Automated 3-browser header tests cover all these cases too.
- [x] Keyboard only (MCP Chromium):
  - Skip link focused first and visible (x=20 y=12, `solid 2px rgb(37, 65, 196)` outline). Tab order: skip → `~/cgcombate` → work → skills → about → contact → theme toggle → CyberGuard SME (sole table stop) → name → email → message → `[send]` → `[copy email]` → GitHub → LinkedIn → wrap to browser UI. All 15 page stops showed the `solid 2px` accent outline; the honeypot was never reached.
  - Project keys: `j` → WastePal, `ArrowDown` → Shopify e-commerce (locked), `ArrowDown` stays, `k` → WastePal, `ArrowUp` → CyberGuard SME, `Home` / `End` / `Home` → CyberGuard / Shopify / CyberGuard, with roving `tabindex` moving `[0,-1,-1]` → `[-1,0,-1]` → `[-1,-1,0]`. `Enter` opened `/work/cyberguard-sme`; `Esc` returned to `/`.
  - `/work/wastepal`: Tab reached the `[close]` link after the active WastePal row; `Enter` returned to `/`.
  - Nav `contact` + `Enter` navigated to `/#contact` with `#contact` in view.
  - Typing `jkjjkk`, `k.j@example.com`, and `j k j k a short message` into the three fields kept the literal values; focus stayed in the fields and the project stop stayed on CyberGuard SME.
- [x] Accessibility snapshot (`/`): landmarks `banner` (with `navigation "Primary"`), `main`, `contentinfo`; headings `h1` Cedric Gian C. Combate → `h2` Work → `h2` contact. Axe (axe-core injected in MCP Chromium), both themes:
  - `/`: `[]` dark, `[]` light.
  - `/work/cyberguard-sme`: `[]` dark, `[]` light.
  - `/about`: 0 serious/critical; 2 **moderate** pre-existing violations (`region`, `skip-link`) on `.skip-link` (`href="/#work"` has no target on `/about`), dark and light.
  - 404 (`/does-not-exist`): 0 serious/critical; the same 2 **moderate** pre-existing violations on `.skip-link`, dark and light.
  - The moderate `skip-link` items come from the Task 3 skip link pointing at `/#work` while `/about` and 404 have no `#work`; the existing tests and gate only require no serious/critical axe issues. Reported honestly as open pre-existing moderates, not introduced by Task 10.
- [x] Reduced motion (`prefers-reduced-motion: reduce`): active row fill `matrix(1, 0, 0, 1, 0, 0)` with transition `0s`; idle row fill `matrix(1, 0, 0, 0, 0, 0)` with transition `0s`; cursor `animationName: none`; `.slot-primary` transition `0s`; `.slot-clone` `display: none`.
- [x] Design banlist checked against screenshots: terminal directory typography (13 px body, 12 px labels, 16 px form inputs), hairline rules, square corners, text-only controls; no shadows, gradients, glows, cards, pills, icons, or entrance animations. `TODO(owner)` placeholders are visibly rendered until the owner supplies copy.

## Failures
- Final verify/MCP gate: none.
- Fixed during the task:
  - Chromium reported `Error with Permissions-Policy header: Unrecognized feature: 'browsing-topics'.` on the first build; removed `browsing-topics=()` from `next.config.ts` and its header-spec expectation, rebuilt, and reran the clean-context check (`issues: []`). The final header keeps the other 8 restrictive features.
  - `tests/security/headers.spec.ts` initially failed strict typecheck on `loc` possibly undefined in `matchAll`; defaulted captured locs to `""`.

## Open / manual (owner)
- 14 `TODO(owner)` placeholders remain in `src/data/portfolio.ts`: `hero.about`; `hero.availability.note`; 3 `technicalSkills` names; 3 `softSkills` principles; 3 project years (CyberGuard SME 2026, WastePal 2025, Shopify e-commerce 2026 confirmation); 3 Shopify e-commerce (locked) fields (problem, solution, impact). `VERCEL_ENV=production npm run check:content` exits 1 until these are replaced.
- Other owner inputs from `docs/CONTENT_SCHEMA.md`: name, handle, intro, about, availability; 3–6 projects with problem, solution, impact, links; technical skills with honest levels and 3–6 principles; public email, social links, and domain/`SITE_URL`.
- Manual release checks: screen reader pass, a real phone, 200% zoom, 320px reflow, and Lighthouse against the budgets (`LCP < 2.0 s`, `CLS < 0.05`, `INP < 200 ms`, first-load JS under 180 kB, zero serious/critical axe violations in both themes).
- Real Resend and Upstash credentials were not exercised (mock mode only); verify a real test message, rate limiting, and `SITE_URL` origin on the deployed domain.
- Owner approval to deploy. Task 10's code and automated evidence are complete; the release checklist remains open until the owner content and manual checks are done.
