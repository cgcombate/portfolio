# Interaction

## Keyboard
| Key | Where | Action |
|---|---|---|
| `Tab` / `Shift+Tab` | everywhere | normal focus order |
| `↓` or `j` | project list focused | next row, stops at last |
| `↑` or `k` | project list focused | previous row, stops at first |
| `Home` / `End` | project list focused | first / last row |
| `Enter` | project link | open case study |
| `Esc` | `/work/[slug]` | return to `/` |

- Single-letter keys work only while focus is inside the project table (WCAG 2.1.4).
  Ignore them when Ctrl, Alt, or Meta is held, or during IME composition.
- The project list is one tab stop with JavaScript (roving tabindex: the focused row
  link has `tabindex="0"`, the rest `tabindex="-1"`). Server-rendered HTML has no
  `tabindex`, so without JavaScript every link remains tabbable.
- A visible hint under the table reads: `↑↓ or j k to move, enter to open`. Hide on
  touch devices (`pointer: coarse`).
- First focusable element is a skip link to the current page's main content (`#main`).

## Project rows
- A real `<table>`. The project cell holds a link to `/work/<slug>`; its `::after` hit
  area covers the row.
- Hover, keyboard focus, and the active row use the same highlight: the `--fill` wipe
  rising from the bottom (280 ms, `transform: scaleY`), with text switching to
  `--fill-fg`. Focus also shows a 2 px `--accent` outline with 2 px offset.
- Modified click (new tab) keeps native behavior. Clicking the already-active row does
  not navigate again.
- `data-active="true"` and `aria-current="page"` stay in sync on `/work/[slug]`.

## Case study split-pane (`/work/[slug]`)
- Route-driven (`/work/[slug]`) with persistent `StatusBar` header, so URL, Back button,
  and sharing work.
- On desktop (`>= 768px`): left pane renders the intro and project table with the active
  row highlighted in solid `--fill` (dark `--fill-fg` ink); right pane renders the case
  study (`problem`, `solution`, `impact`, `stack`, `liveUrl`, `repoUrl`, omitting
  missing links). The right pane has a 1 px `--rule` left divider and stays in view while
  scrolling. `[close]` sits inline with the year.
- On mobile (`< 768px`): the left pane is hidden; shows `[close]` and the case study body.
- `Esc` or clicking `[close]` returns to `/`.
- Unknown slug returns 404.
- Nav and footer link hovers use the `.slot-link` vertical roll (280 ms, `transform`
  only, clone in `--accent`).

## `/about`
- Dedicated route with `Bio`, `Skills`, and `Principles` in one content column and a
  left `Contents` sidebar from 768 px (`Bio`, `Skills`, `Principles` links).
- The active Contents item uses `--fill` / `--fill-fg` (horizontal `interactive-fill`
  wipe) and `aria-current="location"`; it updates when a section link is selected.
- Below 768 px the sidebar wraps above the content and the grid becomes one column.
- Skills bars are in `ProficiencyBar` below.

## Status bar and theme
- Header (`StatusBar`) stays persistent across `/`, `/work/[slug]`, and `/about`, sticky
  with `--bg` background.
- Nav links: `work` (`/#work`), `skills` (`/about#skills`), `about` (`/about`),
  `contact` (`/#contact`).
- `StatusBar` uses the 7-column grid from 768 px (handle 2 columns, each nav link 1,
  theme toggle 1). Footer links share the same 7-column grid.
- Theme defaults to charcoal, whatever the system setting. The toggle saves `light` or
  `dark` in `localStorage` (wrapped in try/catch) and sets `data-theme` on `<html>`
  before first paint.
- The toggle is a button whose accessible name states the action: "Switch to light
  theme".

## Contact form
- Visible labels `name:`, `email:`, `message:` with correct `autocomplete`.
- Validate on submit, then on change for fields already in error.
- Errors sit under the field, linked with `aria-describedby`; focus the first invalid field.
- States: idle, sending (button disabled), sent, failed. Announce through a live region.
- On failure or rate limit keep what was typed and offer `[copy email]`.
- `[copy email]` changes to `copied` for 2s. If clipboard access fails, show the
  address as selectable text.
- The `website` honeypot is off-screen, `tabindex="-1"`, `autocomplete="off"`,
  `aria-hidden="true"`; keyboard and screen-reader users never reach it.
- Single-letter project shortcuts must not fire while typing in a form field.

## Proficiency bars
Block characters are `aria-hidden`; the word beside them is the accessible value.
Levels: `learning` (3/10), `working` (6/10), `daily` (8/10), `deep` (10/10).
No percentages.
