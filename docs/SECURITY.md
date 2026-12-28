# Security

## POST /api/contact
Body: `{ name: 1..80, email: valid, max 254, message: 10..2000, website: string }`.
`website` is the honeypot: off-screen, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden`.

Processing order:
1. Require `Content-Type: application/json` (else 415).
2. `Origin` must equal the site origin (else 403).
3. Rate limit: 5 requests per 10 minutes per client, and 50 per day overall (429 + `Retry-After`).
4. Read at most 8 KB, counting bytes while reading (else 413).
5. Parse JSON and validate with a strict schema (400 with field names only).
6. If `website` is filled, return the normal success response and send nothing.
7. Send plain-text mail. Fixed `from` and `to`, visitor in `reply-to`.
   Strip CR and LF from anything used in a header.

Responses: `{ "ok": true }` or `{ "ok": false, "code": "...", "fields": [] }`.
No stack traces or provider messages. Other methods return 405.

## Rate limit
- Upstash Redis, shared across serverless instances. Memory-only limits do not hold there.
- Client key: a hash of the IP from the platform's trusted header. Never trust a
  client-supplied forwarding value on another host without reviewing this.
- Production fails closed (503) if Redis is unavailable. Development may use memory.

## Headers
CSP (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`,
`form-action 'self'`), HSTS, `X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`.

Known trade-off: Next's inline scripts and the theme snippet need
`script-src 'self' 'unsafe-inline'` on a static site. Nonces would force dynamic rendering.
Accepted because there is no user-generated HTML and no third-party script.
`dangerouslySetInnerHTML` is allowed only for the constant theme snippet.
Development may add `'unsafe-eval'`; production never.

## Secrets
`RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `UPSTASH_REDIS_REST_URL`,
`UPSTASH_REDIS_REST_TOKEN`, `SITE_URL`. Server-only, validated in `lib/env.ts`,
never logged. Do not log message bodies, names, or addresses.

## Before release
`npm audit --omit=dev` with no high or critical issues, a secret scan of the git history,
and a passing security test folder.
