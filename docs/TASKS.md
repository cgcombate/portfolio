# Build plan

Start only after the owner approves the docs. Every task must pass the gate in
`QA_SECURITY_PLAYWRIGHT.md`. Stop after each for review.

| # | Task | Accept when |
|---|---|---|
| 1 | Scaffold, pin versions, strict config, scripts | `verify` passes on an empty page; JS baseline reported |
| 2 | Content schemas and placeholders | invalid entry fails the build |
| 3 | Tokens, fonts, layout, status bar, theme | no theme flash; both themes pass axe |
| 4 | Intro and project table | works without JavaScript and at 320px |
| 5 | Keyboard movement | keyboard tests pass |
| 6 | Case study split-pane route (`/work/[slug]`) | split-pane, active row, and 404 tests pass |
| 7 | Skills and dedicated `/about` page with `Contents` sidebar | bars read as words to screen readers; `/about` tests pass |
| 8 | Contact API | superseded by approved spec change (contact = mailto + copy email) |
| 9 | Contact form and copy command | superseded by approved spec change (contact = mailto + copy email) |
| 10 | Headers, audits, budgets, manual pass | release checklist clean; owner approves deploy |

## Kickoff prompt
> Read CLAUDE.md and docs/TASKS.md. Do task 1 only. Show your plan first, then
> implement it, pass the verification gate, save the evidence, and report the results.
