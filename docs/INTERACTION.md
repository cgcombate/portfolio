# Interaction

## Keyboard
| Key | Where | Action |
|---|---|---|
| `Tab` / `Shift+Tab` | everywhere | normal focus order |
| `↓` or `j` | project list focused | next row, stops at last |
| `↑` or `k` | project list focused | previous row, stops at first |
| `Home` / `End` | project list focused | first / last row |
| `Enter` | project link | open case study |
| `Esc` | drawer | close |

- Single-letter keys work only while focus is inside the list (WCAG 2.1.4).
  Ignore them when Ctrl, Alt, or Meta is held, or during IME composition.
- The list is one tab stop (roving tabindex). Without JavaScript every link is tabbable.
- A visible hint under the table reads: `↑↓ or j k to move, enter to open`. Hide on touch.
- First focusable element is a skip link to the work section.

## Project rows
- A real `<table>`. The project cell holds a link to `/work/<slug>`; its hit area covers the row.
- Hover and keyboard focus use the same highlight. Focus also shows a 2px accent outline.
- Modified click (new tab) keeps native behavior.

## Drawer
- Route-driven through the intercepting route, so URL, Back button, and sharing work.
- Native `<dialog>` with `showModal()`, labelled by the project title.
- Width `min(560px, 100vw)`, slides from the right, scrolls on its own.
- Close by `Esc`, close button, scrim click, or Back. All run the exit animation,
  then remove the route (`router.back()`).
- Focus moves to the title on open and returns to the originating row on close.
- Page behind is inert and does not scroll or shift.
- Content order: problem, solution, impact, stack, live link, repo link. Omit missing links.
- Direct visit or refresh shows the full page with a link back to the index.
- Unknown slug returns 404.

## Status bar and theme
- Nav links are anchors (`/#work` and so on) so they also work from project pages.
- Theme defaults to charcoal, whatever the system setting. The toggle saves `light` or `dark` in `localStorage`
  (wrapped in try/catch) and sets `data-theme` on `<html>` before first paint.
- The toggle is a button whose accessible name states the action: "Switch to light theme".

## Contact form
- Visible labels `name:`, `email:`, `message:` with correct `autocomplete`.
- Validate on submit, then on change for fields already in error.
- Errors sit under the field, linked with `aria-describedby`; focus the first invalid field.
- States: idle, sending (button disabled), sent, failed. Announce through a live region.
- On failure or rate limit keep what was typed and offer `[copy email]`.
- `[copy email]` changes to `copied` for 2s. If clipboard access fails, show the
  address as selectable text.

## Proficiency bars
Block characters are `aria-hidden`; the word beside them is the accessible value.
Levels: `learning` (3/10), `working` (6/10), `daily` (8/10), `deep` (10/10).
No percentages.
