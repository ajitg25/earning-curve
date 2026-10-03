# EarningCurve MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the EarningCurve v1 single-page app: a guided entry flow for year/salary data points, a live-updating line chart with growth stats and forward projection, all persisted to `localStorage` with no backend.

**Architecture:** A single Next.js (App Router) page holds an `Entry[]` array in React state. Pure functions in `lib/stats.ts` derive sorted entries, year-over-year change, the overall multiple, the biggest jump, and a forward projection. `lib/storage.ts` mirrors the entries array to `localStorage` (debounced) and rehydrates it on load. Presentational components (`EntryPrompt`, `AddEntryButton`, `SalaryChart`, `StatsCallouts`) only consume the entries array or the `lib/stats.ts` outputs — none of them touch `localStorage` directly.

**Tech Stack:** Next.js (App Router) + TypeScript, Tailwind CSS, Recharts, Vitest for unit tests.

**Spec:** `docs/superpowers/specs/2026-10-03-earningcurve-mvp-design.md`

## Global Constraints

- No backend, database, authentication, or AI — the app is fully client-side (spec: Architecture).
- Entries are flat `{ id, year, amount, label? }` — no milestone type/category field (spec: Data Model).
- No currency handling, no inflation/CPI adjustment, no export/import in v1 (spec: Scope).
- Entries persist only via `localStorage`; no cross-device sync (spec: Architecture).
- Projection output is computed for display only and is never written into the persisted entries array (spec: Chart & Stats).
- `lib/stats.ts` functions must be pure and covered by unit tests; UI is verified manually in-browser (spec: Testing).

## Review Focus

- Only one entry ever added (e.g. just the "first paycheck" step completed) — chart, stats, and projection must not crash on a single-point dataset.
- Two entries with the same `year` — sorting/YoY math must not divide by zero or produce `NaN`/`Infinity` in the UI.
- A later entry with a smaller `amount` than an earlier one (a pay cut) — YoY% and "biggest jump" must handle negative percent changes, not just assume growth.
- Zero or negative `amount` entered (e.g. unpaid internship = 0) — multiple/percent calculations that divide by the first amount must not throw or silently show `Infinity`.
- `localStorage` unavailable or throwing (private browsing, quota exceeded, disabled) — the app must still render with an empty/in-memory entry list instead of crashing on load.

---

## File Structure

```
app/
  page.tsx                 # page composition, holds entries state, wires storage
  layout.tsx                # root layout (from scaffold)
  globals.css                # Tailwind entry (from scaffold)
components/
  EntryPrompt.tsx            # first-paycheck / current-salary guided prompts
  AddEntryButton.tsx          # adds an in-between entry
  SalaryChart.tsx              # Recharts line chart + projection overlay
  StatsCallouts.tsx             # computed stat cards
lib/
  stats.ts                      # pure functions: sortByYear, yoyChange, overallMultiple, biggestJump, projectForward
  stats.test.ts
  storage.ts                     # localStorage load/save/debounce helpers
  storage.test.ts
vitest.config.ts
```

---

### Task 1: Scaffold the Next.js project

**Files:**
- Create: whole Next.js app skeleton via `create-next-app` (App Router, TypeScript, Tailwind, ESLint, no `src/` dir, import alias `@/*`)
- Modify: `.gitignore` (replace the leftover NestJS-oriented one with the Next.js default)
- Create: `vitest.config.ts`
- Modify: `package.json` (add `test` script and `vitest`, `jsdom` dev dependencies)

**Interfaces:**
- Consumes: nothing (first task)
- Produces: a runnable `npm run dev` Next.js app and a runnable `npm test` Vitest setup that later tasks add files to.

- [ ] **Step 1: Scaffold with create-next-app**

Run from the repo root:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm
```

When prompted about the current directory not being empty, confirm to proceed (the repo only has `LICENSE`, `.gitignore`, and `docs/`).

- [ ] **Step 2: Replace `.gitignore` with the Next.js default**

```gitignore
# dependencies
/node_modules

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local
.env

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
```

- [ ] **Step 3: Install Recharts and Vitest**

```bash
npm install recharts
npm install -D vitest jsdom @vitejs/plugin-react
```

- [ ] **Step 4: Add `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
  },
});
```

- [ ] **Step 5: Add the `test` script to `package.json`**

In the `"scripts"` section of `package.json`, add:

```json
"test": "vitest run"
```

- [ ] **Step 6: Verify the app boots**

Run: `npm run dev -- --port 3100 &` then `curl -s -o /dev/null -w "%{http_code}" http://localhost:3100`
Expected: `200`. Then stop the dev server (`kill %1` or `fg` + Ctrl-C).

- [ ] **Step 7: Verify the test runner works with no tests yet**

Run: `npm test`
Expected: Vitest reports "No test files found" without erroring (this is expected — Task 2 adds the first test file).

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js app with Tailwind and Vitest"
```

---

### Task 2: `lib/stats.ts` — pure stats functions

**Files:**
- Create: `lib/stats.ts`
- Test: `lib/stats.test.ts`

**Interfaces:**
- Consumes: nothing beyond the `Entry` type it defines itself.
- Produces:
  - `type Entry = { id: string; year: number; amount: number; label?: string }`
  - `sortByYear(entries: Entry[]): Entry[]`
  - `yoyChange(entries: Entry[]): Array<{ entry: Entry; pctChange: number | null }>`
  - `overallMultiple(entries: Entry[]): number | null`
  - `biggestJump(entries: Entry[]): { entry: Entry; pctChange: number } | null`
  - `projectForward(entries: Entry[], annualGrowthPct: number, years: number): Array<{ year: number; amount: number }>`

  These five exports are consumed directly by `SalaryChart` (Task 4) and `StatsCallouts` (Task 5).

- [ ] **Step 1: Write the failing tests**

Create `lib/stats.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import {
  biggestJump,
  Entry,
  overallMultiple,
  projectForward,
  sortByYear,
  yoyChange,
} from "./stats";

const e = (id: string, year: number, amount: number, label?: string): Entry => ({
  id,
  year,
  amount,
  label,
});

describe("sortByYear", () => {
  it("returns entries sorted ascending by year", () => {
    const entries = [e("b", 2022, 80000), e("a", 2020, 50000), e("c", 2021, 60000)];
    expect(sortByYear(entries).map((x) => x.id)).toEqual(["a", "c", "b"]);
  });

  it("does not mutate the input array", () => {
    const entries = [e("b", 2022, 80000), e("a", 2020, 50000)];
    const copy = [...entries];
    sortByYear(entries);
    expect(entries).toEqual(copy);
  });

  it("handles an empty array", () => {
    expect(sortByYear([])).toEqual([]);
  });

  it("preserves stable order for entries with the same year", () => {
    const entries = [e("first", 2020, 50000), e("second", 2020, 55000)];
    expect(sortByYear(entries).map((x) => x.id)).toEqual(["first", "second"]);
  });
});

describe("yoyChange", () => {
  it("returns null pctChange for the first entry", () => {
    const entries = [e("a", 2020, 50000)];
    expect(yoyChange(entries)).toEqual([{ entry: entries[0], pctChange: null }]);
  });

  it("computes percent change between consecutive years", () => {
    const entries = [e("a", 2020, 50000), e("b", 2021, 60000)];
    const result = yoyChange(entries);
    expect(result[0].pctChange).toBeNull();
    expect(result[1].pctChange).toBeCloseTo(20);
  });

  it("computes a negative percent change for a pay cut", () => {
    const entries = [e("a", 2020, 100000), e("b", 2021, 80000)];
    const result = yoyChange(entries);
    expect(result[1].pctChange).toBeCloseTo(-20);
  });

  it("returns null for the step following a zero-amount entry instead of Infinity", () => {
    const entries = [e("a", 2020, 0), e("b", 2021, 50000)];
    const result = yoyChange(entries);
    expect(result[1].pctChange).toBeNull();
  });

  it("sorts by year before computing change", () => {
    const entries = [e("b", 2021, 60000), e("a", 2020, 50000)];
    const result = yoyChange(entries);
    expect(result.map((r) => r.entry.id)).toEqual(["a", "b"]);
    expect(result[1].pctChange).toBeCloseTo(20);
  });

  it("handles an empty array", () => {
    expect(yoyChange([])).toEqual([]);
  });
});

describe("overallMultiple", () => {
  it("returns null when there are fewer than two entries", () => {
    expect(overallMultiple([])).toBeNull();
    expect(overallMultiple([e("a", 2020, 50000)])).toBeNull();
  });

  it("computes the multiple from first to last entry by year", () => {
    const entries = [e("a", 2020, 50000), e("b", 2024, 200000)];
    expect(overallMultiple(entries)).toBeCloseTo(4);
  });

  it("returns null instead of Infinity when the first amount is zero", () => {
    const entries = [e("a", 2020, 0), e("b", 2024, 50000)];
    expect(overallMultiple(entries)).toBeNull();
  });
});

describe("biggestJump", () => {
  it("returns null when there are fewer than two entries", () => {
    expect(biggestJump([])).toBeNull();
    expect(biggestJump([e("a", 2020, 50000)])).toBeNull();
  });

  it("finds the entry with the largest percent change", () => {
    const entries = [
      e("a", 2020, 50000),
      e("b", 2021, 55000), // +10%
      e("c", 2022, 90000), // +~63.6%
    ];
    const result = biggestJump(entries);
    expect(result?.entry.id).toBe("c");
    expect(result?.pctChange).toBeCloseTo(63.636, 2);
  });

  it("can return a negative jump when every change is a decrease", () => {
    const entries = [e("a", 2020, 100000), e("b", 2021, 90000), e("c", 2022, 80000)];
    const result = biggestJump(entries);
    expect(result?.entry.id).toBe("b");
    expect(result?.pctChange).toBeCloseTo(-10);
  });

  it("skips null (zero-base) percent changes when picking the biggest jump", () => {
    const entries = [e("a", 2020, 0), e("b", 2021, 50000), e("c", 2022, 55000)];
    const result = biggestJump(entries);
    expect(result?.entry.id).toBe("c");
    expect(result?.pctChange).toBeCloseTo(10);
  });
});

describe("projectForward", () => {
  it("returns an empty array when there are no entries", () => {
    expect(projectForward([], 5, 3)).toEqual([]);
  });

  it("projects forward from the latest entry at the given growth rate", () => {
    const entries = [e("a", 2020, 50000), e("b", 2024, 100000)];
    const result = projectForward(entries, 10, 2);
    expect(result).toEqual([
      { year: 2025, amount: 110000 },
      { year: 2026, amount: 121000 },
    ]);
  });

  it("handles 0% growth by repeating the latest amount", () => {
    const entries = [e("a", 2024, 100000)];
    const result = projectForward(entries, 0, 2);
    expect(result).toEqual([
      { year: 2025, amount: 100000 },
      { year: 2026, amount: 100000 },
    ]);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `lib/stats.ts` does not exist yet (module not found).

- [ ] **Step 3: Implement `lib/stats.ts`**

```ts
export type Entry = {
  id: string;
  year: number;
  amount: number;
  label?: string;
};

export function sortByYear(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => a.year - b.year);
}

function pctChangeBetween(prev: number, curr: number): number | null {
  if (prev === 0) return null;
  return ((curr - prev) / prev) * 100;
}

export function yoyChange(
  entries: Entry[]
): Array<{ entry: Entry; pctChange: number | null }> {
  const sorted = sortByYear(entries);
  return sorted.map((entry, i) => {
    if (i === 0) return { entry, pctChange: null };
    const prev = sorted[i - 1];
    return { entry, pctChange: pctChangeBetween(prev.amount, entry.amount) };
  });
}

export function overallMultiple(entries: Entry[]): number | null {
  if (entries.length < 2) return null;
  const sorted = sortByYear(entries);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  if (first.amount === 0) return null;
  return last.amount / first.amount;
}

export function biggestJump(
  entries: Entry[]
): { entry: Entry; pctChange: number } | null {
  if (entries.length < 2) return null;
  const changes = yoyChange(entries).filter(
    (c): c is { entry: Entry; pctChange: number } => c.pctChange !== null
  );
  if (changes.length === 0) return null;
  return changes.reduce((biggest, curr) =>
    curr.pctChange > biggest.pctChange ? curr : biggest
  );
}

export function projectForward(
  entries: Entry[],
  annualGrowthPct: number,
  years: number
): Array<{ year: number; amount: number }> {
  if (entries.length === 0) return [];
  const sorted = sortByYear(entries);
  const latest = sorted[sorted.length - 1];
  const growthFactor = 1 + annualGrowthPct / 100;
  const result: Array<{ year: number; amount: number }> = [];
  let amount = latest.amount;
  for (let i = 1; i <= years; i++) {
    amount = amount * growthFactor;
    result.push({ year: latest.year + i, amount: Math.round(amount) });
  }
  return result;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS — all `lib/stats.test.ts` tests green.

- [ ] **Step 5: Commit**

```bash
git add lib/stats.ts lib/stats.test.ts
git commit -m "feat: add pure salary stats functions"
```

---

### Task 3: `lib/storage.ts` — localStorage persistence

**Files:**
- Create: `lib/storage.ts`
- Test: `lib/storage.test.ts`

**Interfaces:**
- Consumes: `Entry` type from `lib/stats.ts` (Task 2).
- Produces:
  - `loadEntries(): Entry[]`
  - `saveEntries(entries: Entry[]): void`
  - `debounce<T extends (...args: unknown[]) => void>(fn: T, delayMs: number): T`

  `loadEntries`/`saveEntries` are consumed directly by `app/page.tsx` (Task 6).

- [ ] **Step 1: Write the failing tests**

Create `lib/storage.test.ts`:

```ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Entry } from "./stats";
import { debounce, loadEntries, saveEntries, STORAGE_KEY } from "./storage";

describe("saveEntries / loadEntries", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("round-trips entries through localStorage", () => {
    const entries: Entry[] = [{ id: "a", year: 2020, amount: 50000 }];
    saveEntries(entries);
    expect(loadEntries()).toEqual(entries);
  });

  it("returns an empty array when nothing is stored", () => {
    expect(loadEntries()).toEqual([]);
  });

  it("returns an empty array when stored data is corrupted JSON", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not valid json");
    expect(loadEntries()).toEqual([]);
  });

  it("returns an empty array instead of throwing when localStorage.getItem throws", () => {
    const spy = vi
      .spyOn(window.localStorage.__proto__, "getItem")
      .mockImplementation(() => {
        throw new Error("blocked");
      });
    expect(loadEntries()).toEqual([]);
    spy.mockRestore();
  });

  it("does not throw when localStorage.setItem throws", () => {
    const spy = vi
      .spyOn(window.localStorage.__proto__, "setItem")
      .mockImplementation(() => {
        throw new Error("quota exceeded");
      });
    expect(() => saveEntries([{ id: "a", year: 2020, amount: 1 }])).not.toThrow();
    spy.mockRestore();
  });
});

describe("debounce", () => {
  it("only invokes the wrapped function once after rapid calls", async () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 100);
    debounced();
    debounced();
    debounced();
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `lib/storage.ts` does not exist yet.

- [ ] **Step 3: Implement `lib/storage.ts`**

```ts
import { Entry } from "./stats";

export const STORAGE_KEY = "earningcurve.entries";

export function loadEntries(): Entry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Entry[];
  } catch {
    return [];
  }
}

export function saveEntries(entries: Entry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage unavailable or full — fail silently, in-memory state still works.
  }
}

export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delayMs: number
): T {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  return ((...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delayMs);
  }) as T;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS — all `lib/storage.test.ts` tests green.

- [ ] **Step 5: Commit**

```bash
git add lib/storage.ts lib/storage.test.ts
git commit -m "feat: add localStorage persistence helpers"
```

---

### Task 4: `components/SalaryChart.tsx`

**Files:**
- Create: `components/SalaryChart.tsx`

**Interfaces:**
- Consumes: `Entry` and `projectForward` from `lib/stats.ts` (Task 2).
- Produces: `SalaryChart` component with props `{ entries: Entry[]; projectionGrowthPct: number; projectionYears: number }`, consumed by `app/page.tsx` (Task 6).

- [ ] **Step 1: Implement the component**

Create `components/SalaryChart.tsx`:

```tsx
"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Entry, projectForward, sortByYear } from "@/lib/stats";

type ChartPoint = {
  year: number;
  actual?: number;
  projected?: number;
};

type SalaryChartProps = {
  entries: Entry[];
  projectionGrowthPct: number;
  projectionYears: number;
};

export function SalaryChart({
  entries,
  projectionGrowthPct,
  projectionYears,
}: SalaryChartProps) {
  if (entries.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-500">
        Add your first paycheck to see your curve.
      </div>
    );
  }

  const sorted = sortByYear(entries);
  const actualPoints: ChartPoint[] = sorted.map((e) => ({
    year: e.year,
    actual: e.amount,
  }));

  const projection = projectForward(entries, projectionGrowthPct, projectionYears);
  const bridgePoint: ChartPoint = {
    year: sorted[sorted.length - 1].year,
    projected: sorted[sorted.length - 1].amount,
  };
  const projectedPoints: ChartPoint[] = [
    bridgePoint,
    ...projection.map((p) => ({ year: p.year, projected: p.amount })),
  ];

  const byYear = new Map<number, ChartPoint>();
  for (const point of [...actualPoints, ...projectedPoints]) {
    const existing = byYear.get(point.year) ?? { year: point.year };
    byYear.set(point.year, { ...existing, ...point });
  }
  const data = Array.from(byYear.values()).sort((a, b) => a.year - b.year);

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="actual"
            name="Salary"
            stroke="#2563eb"
            strokeWidth={2}
            dot
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="projected"
            name="Projection"
            stroke="#9ca3af"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors referencing `components/SalaryChart.tsx`.

- [ ] **Step 3: Commit**

```bash
git add components/SalaryChart.tsx
git commit -m "feat: add salary line chart with projection overlay"
```

---

### Task 5: `components/StatsCallouts.tsx`

**Files:**
- Create: `components/StatsCallouts.tsx`

**Interfaces:**
- Consumes: `Entry`, `overallMultiple`, `biggestJump` from `lib/stats.ts` (Task 2).
- Produces: `StatsCallouts` component with props `{ entries: Entry[] }`, consumed by `app/page.tsx` (Task 6).

- [ ] **Step 1: Implement the component**

Create `components/StatsCallouts.tsx`:

```tsx
import { biggestJump, Entry, overallMultiple } from "@/lib/stats";

type StatsCalloutsProps = {
  entries: Entry[];
};

export function StatsCallouts({ entries }: StatsCalloutsProps) {
  const multiple = overallMultiple(entries);
  const jump = biggestJump(entries);

  if (multiple === null && jump === null) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-4">
      {multiple !== null && (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Overall growth</p>
          <p className="text-xl font-semibold text-gray-900">
            Your pay grew {multiple.toFixed(1)}x
          </p>
        </div>
      )}
      {jump !== null && (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Biggest jump</p>
          <p className="text-xl font-semibold text-gray-900">
            {jump.pctChange > 0 ? "+" : ""}
            {jump.pctChange.toFixed(1)}% in {jump.entry.year}
          </p>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors referencing `components/StatsCallouts.tsx`.

- [ ] **Step 3: Commit**

```bash
git add components/StatsCallouts.tsx
git commit -m "feat: add overall-growth and biggest-jump stat callouts"
```

---

### Task 6: `components/EntryPrompt.tsx` and `components/AddEntryButton.tsx`

**Files:**
- Create: `components/EntryPrompt.tsx`
- Create: `components/AddEntryButton.tsx`

**Interfaces:**
- Consumes: `Entry` from `lib/stats.ts` (Task 2).
- Produces:
  - `EntryPrompt` component with props `{ title: string; onSubmit: (entry: { year: number; amount: number; label?: string }) => void }`
  - `AddEntryButton` component with props `{ onAdd: (entry: { year: number; amount: number; label?: string }) => void }`

  Both are consumed by `app/page.tsx` (Task 7).

- [ ] **Step 1: Implement `EntryPrompt`**

Create `components/EntryPrompt.tsx`:

```tsx
"use client";

import { FormEvent, useState } from "react";

type EntrySubmission = { year: number; amount: number; label?: string };

type EntryPromptProps = {
  title: string;
  onSubmit: (entry: EntrySubmission) => void;
};

export function EntryPrompt({ title, onSubmit }: EntryPromptProps) {
  const [year, setYear] = useState("");
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedYear = Number(year);
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedYear) || !Number.isFinite(parsedAmount)) return;
    onSubmit({
      year: parsedYear,
      amount: parsedAmount,
      label: label.trim() || undefined,
    });
    setYear("");
    setAmount("");
    setLabel("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col">
        <label className="text-sm text-gray-600" htmlFor={`${title}-year`}>
          {title} — Year
        </label>
        <input
          id={`${title}-year`}
          type="number"
          required
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="w-28 rounded border border-gray-300 px-2 py-1"
        />
      </div>
      <div className="flex flex-col">
        <label className="text-sm text-gray-600" htmlFor={`${title}-amount`}>
          Amount
        </label>
        <input
          id={`${title}-amount`}
          type="number"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-32 rounded border border-gray-300 px-2 py-1"
        />
      </div>
      <div className="flex flex-col">
        <label className="text-sm text-gray-600" htmlFor={`${title}-label`}>
          Note (optional)
        </label>
        <input
          id={`${title}-label`}
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-40 rounded border border-gray-300 px-2 py-1"
        />
      </div>
      <button
        type="submit"
        className="rounded bg-blue-600 px-4 py-1.5 text-white hover:bg-blue-700"
      >
        Save
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Implement `AddEntryButton`**

Create `components/AddEntryButton.tsx`:

```tsx
"use client";

import { useState } from "react";
import { EntryPrompt } from "./EntryPrompt";

type EntrySubmission = { year: number; amount: number; label?: string };

type AddEntryButtonProps = {
  onAdd: (entry: EntrySubmission) => void;
};

export function AddEntryButton({ onAdd }: AddEntryButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded border border-dashed border-gray-400 px-4 py-2 text-gray-600 hover:border-blue-500 hover:text-blue-600"
      >
        + Add an entry
      </button>
    );
  }

  return (
    <EntryPrompt
      title="New entry"
      onSubmit={(entry) => {
        onAdd(entry);
        setIsOpen(false);
      }}
    />
  );
}
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors referencing `components/EntryPrompt.tsx` or `components/AddEntryButton.tsx`.

- [ ] **Step 4: Commit**

```bash
git add components/EntryPrompt.tsx components/AddEntryButton.tsx
git commit -m "feat: add guided entry prompt and add-entry button"
```

---

### Task 7: `app/page.tsx` — wire it all together

**Files:**
- Modify: `app/page.tsx` (replace the scaffolded placeholder content)

**Interfaces:**
- Consumes: `Entry` from `lib/stats.ts`; `loadEntries`, `saveEntries`, `debounce` from `lib/storage.ts`; `EntryPrompt`, `AddEntryButton`, `SalaryChart`, `StatsCallouts` components.
- Produces: the rendered page — no further tasks depend on this one.

- [ ] **Step 1: Replace `app/page.tsx`**

```tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { AddEntryButton } from "@/components/AddEntryButton";
import { EntryPrompt } from "@/components/EntryPrompt";
import { SalaryChart } from "@/components/SalaryChart";
import { StatsCallouts } from "@/components/StatsCallouts";
import { Entry } from "@/lib/stats";
import { debounce, loadEntries, saveEntries } from "@/lib/storage";

type EntrySubmission = { year: number; amount: number; label?: string };

const debouncedSave = debounce(saveEntries, 300);

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`;
}

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [projectionGrowthPct, setProjectionGrowthPct] = useState(5);
  const [projectionYears, setProjectionYears] = useState(5);

  useEffect(() => {
    setEntries(loadEntries());
    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;
    debouncedSave(entries);
  }, [entries, hasLoaded]);

  const sortedByYear = useMemo(
    () => [...entries].sort((a, b) => a.year - b.year),
    [entries]
  );
  const hasFirstEntry = sortedByYear.length > 0;
  const hasCurrentEntry = sortedByYear.length > 1;

  function addEntry(submission: EntrySubmission) {
    setEntries((prev) => [...prev, { id: newId(), ...submission }]);
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">EarningCurve</h1>
        <p className="text-gray-600">See your growth. Keep your salary private.</p>
      </header>

      {!hasFirstEntry && (
        <EntryPrompt title="What was your first paycheck?" onSubmit={addEntry} />
      )}
      {hasFirstEntry && !hasCurrentEntry && (
        <EntryPrompt title="What do you make now?" onSubmit={addEntry} />
      )}

      <SalaryChart
        entries={entries}
        projectionGrowthPct={projectionGrowthPct}
        projectionYears={projectionYears}
      />

      <StatsCallouts entries={entries} />

      {hasCurrentEntry && (
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Assumed annual growth %
            <input
              type="number"
              value={projectionGrowthPct}
              onChange={(e) => setProjectionGrowthPct(Number(e.target.value))}
              className="w-20 rounded border border-gray-300 px-2 py-1"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Years to project
            <input
              type="number"
              value={projectionYears}
              onChange={(e) => setProjectionYears(Number(e.target.value))}
              className="w-20 rounded border border-gray-300 px-2 py-1"
            />
          </label>
        </div>
      )}

      {hasCurrentEntry && <AddEntryButton onAdd={addEntry} />}
    </main>
  );
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 3: Run the full test suite**

Run: `npm test`
Expected: PASS — all `lib/stats.test.ts` and `lib/storage.test.ts` tests green.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx
git commit -m "feat: wire entry flow, chart, stats, and projection into the page"
```

---

### Task 8: Manual verification in the real app

**Files:** none (verification only)

**Interfaces:**
- Consumes: the full app from Tasks 1–7.
- Produces: confirmation the app works end-to-end in a real browser.

- [ ] **Step 1: Start the dev server**

Run: `npm run dev`

- [ ] **Step 2: Walk the golden path in a browser**

Open `http://localhost:3000` and:
1. Enter a first-paycheck year/amount — confirm the chart appears with one point.
2. Enter a current-salary year/amount — confirm the chart now shows a line and `StatsCallouts` renders "Overall growth" and "Biggest jump".
3. Click "+ Add an entry" and add a mid-career point — confirm the chart redraws live with the new point included in the right year order.
4. Change the projection growth %/years inputs — confirm the dashed projection line updates.
5. Reload the page — confirm all entries persist (loaded from `localStorage`).

- [ ] **Step 3: Check the edge cases from Review Focus**

1. In a fresh private/incognito window (or after clearing `localStorage`), confirm the app loads cleanly with no entries and no console errors.
2. Enter an amount of `0` for the first paycheck, then a nonzero current salary — confirm no `Infinity`/`NaN` appears in the stats or chart.
3. Enter two entries with the same year — confirm the app doesn't crash and shows both points without a divide-by-zero error.

- [ ] **Step 4: Stop the dev server**

Stop the `npm run dev` process (Ctrl-C).
