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
