# EarningCurve — MVP Design

## Purpose

EarningCurve lets someone visualize how their earnings have grown over
their career as a simple line chart, built entirely from data they enter
themselves. The product's identity is privacy: salary data never leaves
the user's browser. Tagline: "See your growth. Keep your salary private."

Success for v1 = a single-page app where a user can enter their first
paycheck and current salary, add any number of entries in between, and
immediately see a live-updating curve plus a couple of fun computed
stats — with zero backend, zero accounts, and data persisted only in
their own browser.

## Scope (v1)

In scope:
- Entering salary data points (year + amount, optional short label)
- A guided, low-friction add flow (first paycheck → current salary →
  add more in between), not a blank generic form
- A live line chart of salary over time, redrawing as entries are added
- Growth-rate annotations (year-over-year % change)
- Narrative stat callouts (e.g. "grew Nx in Y years", "biggest jump: +Z%
  in `<year>`")
- A forward "projection" control that extends the line as a dashed
  projection based on an assumed growth rate, computed on the fly
- Autosave to `localStorage`, rehydrated on page load

Explicitly out of scope for v1 (revisit later if needed):
- Backend, database, authentication, AI
- Inflation/CPI adjustment
- Export/import of data, multi-device sync, sharing/public profiles
- Milestone typing/categorization (job change vs. raise vs. promotion) —
  entries are just flat `{ year, amount, label? }` rows

## Data Model

A single ordered array of entries, held in React state and mirrored to
`localStorage`:

```ts
type Entry = {
  id: string;        // generated client-side (e.g. crypto.randomUUID())
  year: number;
  amount: number;     // annual salary/stipend, in user's local currency, no currency handling in v1
  label?: string;     // optional free-text note, e.g. "first internship"
};
```

Entries are sorted by `year` for display/charting regardless of entry
order. No fixed "type" enum — the optional `label` is free text so users
can note what a jump represents without the app imposing categories.

## Entry Flow

1. **First prompt**: "What was your first paycheck?" — captures the
   earliest entry (year + amount + optional label).
2. **Second prompt**: "What do you make now?" — captures the most recent
   entry.
3. **In between**: an "add an entry" button inserts another year+amount
   row at any point. No limit on count.
4. The chart and stats recompute and redraw immediately after every add
   or edit — no explicit "submit" step. The curve visibly grows as the
   user adds entries.

This keeps the interaction loop tight (enter a number, watch the curve
react) rather than feeling like filling out a form.

## Chart & Stats

- **Chart**: single line (Recharts `LineChart`), x-axis = year, y-axis =
  salary amount. Entries sorted by year.
- **Growth annotations**: year-over-year % change shown via
  tooltip/labels on each point (skipped for the first point, which has
  no prior year to compare to).
- **Stat callouts**: a row of computed cards below the chart, derived
  purely from the entries array, e.g.:
  - Overall multiple: "Your pay grew {current/first}x over {years} years"
  - Biggest single jump: "+{pct}% in {year}"
- **Projection**: a control (slider or number input) for an assumed
  annual growth %, which extends the chart with a dashed projected line
  from the most recent entry forward N years. Purely computed for
  display — never written into the entries array or persisted.

All of the above (sorting, % change, multiples, projection) lives in a
single pure-function module so it's easy to reason about and test
independently of the UI.

## Architecture

- **Framework**: Next.js (App Router) + TypeScript, single page — no
  routing needed for v1.
- **Styling**: Tailwind CSS.
- **Charting**: Recharts.
- **State**: entries array in React state (likely a single `useState` or
  small reducer at the page level), written to `localStorage` on every
  change (debounced) and rehydrated on mount. No export/import, no
  cross-device sync in v1.
- **No backend, no database, no auth, no AI** — fully client-side, which
  also directly delivers the "your data never leaves your device" pitch.

### Proposed file structure

```
app/
  page.tsx              # page composition, holds entries state
  layout.tsx
components/
  EntryPrompt.tsx        # first-paycheck / current-salary guided prompts
  AddEntryButton.tsx      # add an in-between entry
  SalaryChart.tsx         # Recharts line chart + projection overlay
  StatsCallouts.tsx       # computed stat cards
lib/
  stats.ts               # pure functions: sortByYear, yoyChange, multiple,
                          # biggestJump, projectForward
  storage.ts             # localStorage read/write/debounce helpers
```

Each component/module has one clear job and depends only on the entries
array (or the pure `lib/stats.ts` functions) — no component reaches into
`localStorage` directly except `lib/storage.ts`.

## Testing

- `lib/stats.ts` is pure and should have unit tests covering: empty
  entries, single entry, year-over-year calc, biggest-jump calc,
  multiple calc, and projection math.
- Manual verification in-browser for the entry flow, live chart updates,
  and localStorage persistence across a page reload (covered via the
  `run` skill / browser testing once implemented, not automated for v1).

## Open Questions / Future Ideas (not v1)

- Inflation/CPI adjustment toggle
- Export/import JSON for backup or device transfer
- Milestone categorization (job change, promotion, raise) with icons
- Accounts + saved profiles + sharing, if/when a backend is introduced
  (Next.js → NestJS API → PostgreSQL, per earlier discussion)
