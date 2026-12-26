# DataTable — UI Design Reference

This document specifies the visual design of the `laravel-datatable` React components (toolbar, table, pagination), based on the reference screenshot. It exists so contributors and consumers extending the components keep a consistent look, without re-deriving it from the code each time.

The package ships components styled with **shadcn/ui semantic tokens** (`bg-primary`, `text-muted-foreground`, etc.) rather than hard-coded colors — the host app's `app.css` defines the actual values. The tokens below are the **reference values** used in the screenshot (shadcn/ui's standard dark "zinc" theme) so the design reads the same way out of the box.

## 1. Design tokens

### Color

| Token | Reference value | Used for |
|---|---|---|
| `--background` | `oklch(0.141 0.005 285.823)` (≈ `#0a0a0b`) | Page / table background |
| `--card` | `oklch(0.21 0.006 285.885)` (≈ `#18181b`) | Dropdown menus, popovers |
| `--border` | `oklch(1 0 0 / 10%)` (≈ `#ffffff1a`) | Input borders, row dividers, pagination buttons |
| `--input` | `oklch(1 0 0 / 15%)` | Button/input strokes |
| `--foreground` | `oklch(0.985 0 0)` (≈ `#fafafa`) | Primary text (titles, active values) |
| `--muted-foreground` | `oklch(0.705 0.015 286.067)` (≈ `#a1a1aa`) | Secondary text (IDs, dates, icons, labels) |
| `--accent` | `oklch(0.274 0.006 286.033)` | Row/menu-item hover background |
| `--ring` | `oklch(0.552 0.016 285.938)` | Focus outline |
| `--destructive` | `oklch(0.704 0.191 22.216)` (≈ `#ef4444`) | Reserved for destructive actions only — **not** used for "Canceled" status (that stays neutral gray) |

Status and priority icons are intentionally **monochrome** (`muted-foreground`), not color-coded red/green/yellow. The badge/tag text (`documentation`, `feature`, `bug`, `enhancement`) is also neutral — color is spent on state (selection, focus, active sort), not on category decoration.

### Typography

- **Family:** one sans-serif system/UI stack (e.g. `Inter`, or the platform default) for everything — no separate display face. This is a data-dense utility surface; a second typeface would add noise, not personality.
- **Scale:** two sizes only.
  - `text-sm` (14px / 20px line-height) — table body, inputs, buttons, dropdown items.
  - `text-xs` (12px / 16px line-height) — pagination footer, "rows selected" copy, dropdown item counts.
- **Weight:** `font-medium` for column headers and the active sort arrow; `font-normal` for everything else. Never bold body text — weight is reserved for structure, not emphasis.
- No letter-spacing tricks, no all-caps labels. Column headers read exactly as the data they label ("Task", "Status"), sentence case.

### Spacing & shape

- **Radius:** `--radius: 0.5rem` (`8px`) on inputs, buttons, dropdowns, pagination controls. One radius value used everywhere — don't mix.
- **Row height:** `40px` (`py-2` on a `text-sm` row), dense enough to show 10+ rows without scrolling on a laptop screen.
- **Horizontal rhythm:** `16px` (`px-4`) base gutter for toolbar and cell padding; `8px` (`gap-2`) between toolbar controls.
- **Borders, not shadows:** every interactive control (input, button, dropdown, pagination) is defined by a 1px `border` at 10–15% white opacity on the dark background — no drop shadows. Shadows read poorly on near-black backgrounds and aren't part of this system.

## 2. Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│ [Search titles...]  [+Status][+Priority][+Est. Hours][Created At▾]  ⋯ [Sort 1][View] │
├───┬────────────┬──────┬───────────────────────┬────────┬──────────┬─────────┬──────┤
│ ☐ │ Task       │ Type │ Title                 │ Status ⇅│ Priority ⇅│ Est.Hrs⇅│ Created At ↓│…│
├───┼────────────┼──────┼───────────────────────┼────────┼──────────┼─────────┼──────┤
│ ☐ │ TASK-9802  │ tag  │ truncated sentence…   │ ○ Canceled│ ↓ Low  │   1     │ December 21, 2026 │ ⋯│
│ …  10 rows …                                                                        │
├─────────────────────────────────────────────────────────────────────┤
│ 0 rows selected.           Rows per page [10▾]  Page 1 of 11  « ‹ › »│
└─────────────────────────────────────────────────────────────────────┘
```

- **Alignment:** everything left-aligned, including numeric columns (`Est. Hours`). This is a scanning surface, not a financial ledger — consistent left edges let the eye track down a column faster than right-aligned numbers would, at this row density.
- **Toolbar:** a single row, filters flush left (grouped with the search box, since they're all "narrow the dataset" actions), view/sort controls flush right (grouped as "change how it's displayed"). That left/right split is the one structural idea carrying the whole toolbar — don't add more groups.
- **Table:** full-width, no outer card border — the page background *is* the table background. Only a hairline border separates the header row from the body.
- **Footer:** selection count on the left (only meaningful once rows are selected — otherwise it's quiet, muted-foreground), pagination controls on the right.

## 3. Toolbar

**Search input**
- Full-text search box, `placeholder="Search titles..."`, left-aligned text, no leading icon.
- Debounce visually implied — no loading spinner inside the box; keep it quiet.

**Facet filter buttons** (`+ Status`, `+ Priority`, `+ Est. Hours`)
- Dashed or solid-bordered button, `+` icon prefix when no filter is active.
- Clicking opens a popover/command list of that column's distinct values, **each with a right-aligned count** (e.g. `Canceled  16`) — this is the one place a number legitimately sits in its own right-aligned column, because it's a count, not table data.
- The hovered/focused row in the popover gets `--accent` background, not a border or checkmark-only change.
- Once a filter is applied, the trigger button's label changes to show the active value(s) instead of staying generic — the button *is* the state, not a separate pill next to it.

**Date filter** (`Created At`)
- Same button pattern, calendar icon prefix instead of `+`, since it opens a date range picker rather than a value list.

**Sort button**
- Icon + "Sort" + a numeric badge showing the count of active sorts (`1`). The badge is the only numeric badge in the toolbar that means "how many," not "how much" — keep that distinction (counts of applied state vs. counts of row values) consistent if more controls are added later.

**View button**
- Columns icon + "View" — opens the column-visibility menu. Right-most control: it changes the table's shape, so it sits furthest from the data-narrowing controls on the left.

## 4. Table

**Header row**
- `font-medium`, `muted-foreground` color (headers describe, they don't compete with data).
- Sortable columns get a small up/down chevron icon to the right of the label; the icon brightens to `foreground` white and shows a single direction arrow once that column is the active sort (see `Created At ↓` in the screenshot) — this is the only header-level state change.
- Non-sortable columns (`Type`) carry no icon at all. Don't add a decorative icon to a column just for symmetry.

**Selection checkbox**
- Standard checkbox, header checkbox selects all visible rows, indeterminate state when some (not all) rows are selected.

**Task ID** (`TASK-9802`)
- `muted-foreground`, monospace is *not* used — these are labels to scan, not code to read character-by-character.

**Type** (`documentation` / `feature` / `bug` / `enhancement`)
- Rendered as a neutral outlined pill (`border`, `text-xs`, `muted-foreground`), not a filled color badge. Category is informational, not a status to react to — so it doesn't compete visually with the Status column, which is the thing that changes over time.

**Title**
- `truncate` with `…`, single line, never wraps. Row height is fixed; let the text clip rather than vary row height per row.

**Status**
- Icon + label pair, icon first. One icon shape per state (dashed circle = Todo, half-filled circle = In Progress, filled check = Done, circle-x = Canceled), all drawn in `muted-foreground` — the *shape* carries the meaning, not a traffic-light color system. This keeps the table calm at a glance; color is reserved for things the user must act on, and most rows in a table like this aren't that.

**Priority**
- Icon + label pair: down arrow = Low, right/horizontal arrow = Medium, up arrow = High. Same monochrome treatment as Status, same reasoning — direction communicates rank without needing color.

**Est. Hours**
- Plain number, left-aligned with the rest of the row (see Layout rationale above).

**Created At**
- Full month-name date (`December 21, 2026`), `muted-foreground`. Never abbreviate the month or use a numeric date format — this table is read by humans scanning history, not parsed by eye for arithmetic.

**Row actions**
- A single `⋯` icon button, `muted-foreground`, right-edge of the row, opens a dropdown (rename, duplicate, delete, etc.). One overflow menu per row, not inline icon buttons — keeps every row the same width regardless of how many actions exist.

## 5. Pagination footer

- Left: `"{n} of {total} row(s) selected."` — only `muted-foreground`, never styled as an alert even at full selection.
- Right, in order: "Rows per page" label → page-size `<select>` → "Page {x} of {y}" text → four icon-only nav buttons (first, previous, next, last), each a bordered square button matching the toolbar button style.
- Nav buttons disable (lower opacity, no pointer) at the first/last page rather than hiding — the control grid stays a fixed width.

## 6. Interaction states

| State | Treatment |
|---|---|
| Row hover | `--accent` background on the row, no border change |
| Row selected | Checkbox checked + the row keeps the same `--accent` background as hover (selection and hover share one visual language) |
| Dropdown item hover/focus | `--accent` background, no checkmark unless the item is a toggle (column visibility) |
| Active sort column | Header text + arrow brighten from `muted-foreground` to `foreground` |
| Active filter | Button label replaces its placeholder with the chosen value(s); the `+` icon is dropped once a value is set |
| Focus (keyboard) | `--ring` outline, 2px, visible on every interactive element — never suppressed |
| Disabled (pagination at bounds) | 40–50% opacity, no hover background |
| Empty state | Reserved — if the package needs one, keep it to one sentence in `muted-foreground` plus a single action, no illustration; this is a dense data tool, not a marketing surface |

## 7. Accessibility

- Checkbox column has a visually-hidden label (`Select row` / `Select all`) for screen readers — the visual-only checkbox icon is not sufficient on its own.
- Status/Priority icons are decorative duplicates of the text label, not replacements for it — never icon-only in this table.
- Sort state is announced via `aria-sort` on the `<th>`, not just the visual arrow.
- Color is never the only signal for anything (consistent with the monochrome icon system above) — this requirement falls out naturally from the palette choice in §1.

## 8. Implementation notes

- **Stack:** React + TanStack Table v9 (headless state/logic) + Tailwind CSS v4 + Radix `DropdownMenu` for the facet/sort/view/row-action popovers. Tokens are CSS custom properties, not Tailwind config literals, so a consuming app can re-theme by overriding the variables in §1 rather than patching component classes.
- **Icons:** one icon per semantic state (lucide-react is the de facto match for the shapes in the screenshot: `CircleDashed`, `Timer`, `CircleCheck`, `CircleX` for Status; `ArrowDown`, `ArrowRight`, `ArrowUp` for Priority). Keep a single source-of-truth map (`status → icon`, `priority → icon`) in the column config rather than inlining icons per usage, so a new status/priority value can't be added without a conscious icon decision.
- **Column config parity:** every visual rule above (sortable chevron, facet counts, badge vs. plain text) should be a property on the `Column::make()` definition (`sortable()`, `filterable()`/facet source, a `badge: true|false` flag) rather than something the React layer infers from the column name — keeps the design spec and the API surface mapped 1:1.
