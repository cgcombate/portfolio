# Security

## Contact
- Contact is `mailto:` only (navbar contact link) plus a footer `[copy email]` control with a selectable-text fallback. There is no contact form and no server-side contact API.

## Headers
CSP (`default-src 'self'`, `frame-src https:` for live project previews, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`,
`form-action 'self'`), HSTS, `X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`.

Known trade-off: Next's inline scripts and the theme snippet need
`script-src 'self' 'unsafe-inline'` on a static site. Nonces would force dynamic rendering.
Accepted because there is no user-generated HTML and no third-party script.
`dangerouslySetInnerHTML` is allowed only for the constant theme snippet.
Development may add `'unsafe-eval'`; production never.

## Secrets
Only `SITE_URL` is used (server-side, for sitemap origin). No mail or rate-limit secrets.
Never commit `.env` / `.env*.local`.

## Before release
`npm audit --omit=dev` with no high or critical issues, a secret scan of the git history,
and a passing security test folder.