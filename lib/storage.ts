import { Entry, Reason } from "./stats";

export const STORAGE_KEY = "earningcurve.entries";

const VALID_REASONS: Reason[] = [
  "internship",
  "full-time",
  "same-company",
  "promotion",
  "switched-company",
  "additional-income",
];

function normalizeEntry(raw: unknown, index: number): Entry | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (
    typeof r.id !== "string" ||
    typeof r.year !== "number" ||
    typeof r.amount !== "number"
  ) {
    return null;
  }
  const reason = VALID_REASONS.includes(r.reason as Reason)
    ? (r.reason as Reason)
    : index === 0
      ? "internship"
      : "same-company";
  return { id: r.id, year: r.year, amount: r.amount, reason };
}

export function loadEntries(): Entry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item, index) => normalizeEntry(item, index))
      .filter((e): e is Entry => e !== null);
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- `any[]` (not `unknown[]`) is required here so callers like `debounce(saveEntries, ms)` type-check; `unknown[]` rejects any concretely-typed function due to parameter contravariance.
export function debounce<T extends (...args: any[]) => void>(
  fn: T,
  delayMs: number
): T {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  return ((...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delayMs);
  }) as T;
}
