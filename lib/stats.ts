export type Reason =
  | "internship"
  | "full-time"
  | "same-company"
  | "promotion"
  | "switched-company"
  | "additional-income";

export type Entry = {
  id: string;
  year: number;
  amount: number;
  reason: Reason;
};

export function sortByYear(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => a.year - b.year);
}

function pctChangeBetween(prev: number, curr: number): number | null {
  if (prev <= 0) return null;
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
  if (first.amount <= 0) return null;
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

export type ChartPoint = {
  year: number;
  actual?: number;
  projected?: number;
};

export function countByReason(entries: Entry[], reason: Reason): number {
  return entries.filter((e) => e.reason === reason).length;
}

export type RelativeChartPoint = {
  year: number;
  multiple: number;
  reason: Reason;
};

export function buildRelativeChartData(entries: Entry[]): RelativeChartPoint[] {
  if (entries.length === 0) return [];
  const sorted = sortByYear(entries);
  const base = sorted[0].amount;
  return sorted.map((e) => ({
    year: e.year,
    multiple: base <= 0 ? 0 : e.amount / base,
    reason: e.reason,
  }));
}

export function buildChartData(
  entries: Entry[],
  projectionGrowthPct: number,
  projectionYears: number
): ChartPoint[] {
  if (entries.length === 0) return [];

  const sorted = sortByYear(entries);
  const data: ChartPoint[] = sorted.map((e) => ({ year: e.year, actual: e.amount }));

  const projection = projectForward(entries, projectionGrowthPct, projectionYears);
  const lastActual = sorted[sorted.length - 1];
  data[data.length - 1] = { ...data[data.length - 1], projected: lastActual.amount };
  for (const p of projection) {
    data.push({ year: p.year, projected: p.amount });
  }

  return data;
}
