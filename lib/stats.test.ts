import { describe, expect, it } from "vitest";
import {
  biggestJump,
  buildChartData,
  buildRelativeChartData,
  countByReason,
  Entry,
  overallMultiple,
  projectForward,
  Reason,
  sortByYear,
  yoyChange,
} from "./stats";

const e = (
  id: string,
  year: number,
  amount: number,
  reason: Reason = "same-company"
): Entry => ({
  id,
  year,
  amount,
  reason,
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

  it("returns null for the step following a negative-amount entry instead of an inverted sign", () => {
    const entries = [e("a", 2020, -5000), e("b", 2021, 50000)];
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

  it("returns null instead of an inverted sign when the first amount is negative", () => {
    const entries = [e("a", 2020, -1000), e("b", 2024, 50000)];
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

describe("buildChartData", () => {
  it("returns an empty array when there are no entries", () => {
    expect(buildChartData([], 5, 3)).toEqual([]);
  });

  it("keeps one row per actual entry, in year order", () => {
    const entries = [e("b", 2021, 60000), e("a", 2020, 50000)];
    const data = buildChartData(entries, 0, 0);
    expect(data.map((d) => ({ year: d.year, actual: d.actual }))).toEqual([
      { year: 2020, actual: 50000 },
      { year: 2021, actual: 60000 },
    ]);
  });

  it("does not drop a point when two entries share the same year", () => {
    const entries = [e("a", 2020, 50000), e("b", 2020, 55000)];
    const data = buildChartData(entries, 0, 0);
    const atYear2020 = data.filter((d) => d.year === 2020);
    expect(atYear2020.map((d) => d.actual)).toEqual([50000, 55000]);
  });

  it("merges the projection bridge into the last actual point without losing earlier points", () => {
    const entries = [e("a", 2020, 50000), e("b", 2024, 100000)];
    const data = buildChartData(entries, 10, 2);
    expect(data).toEqual([
      { year: 2020, actual: 50000 },
      { year: 2024, actual: 100000, projected: 100000 },
      { year: 2025, projected: 110000 },
      { year: 2026, projected: 121000 },
    ]);
  });
});

describe("countByReason", () => {
  it("returns 0 when no entries match the reason", () => {
    const entries = [e("a", 2020, 50000, "internship")];
    expect(countByReason(entries, "promotion")).toBe(0);
  });

  it("counts entries matching the given reason", () => {
    const entries = [
      e("a", 2020, 50000, "internship"),
      e("b", 2021, 60000, "promotion"),
      e("c", 2022, 90000, "promotion"),
      e("d", 2023, 95000, "switched-company"),
      e("e", 2024, 20000, "additional-income"),
    ];
    expect(countByReason(entries, "promotion")).toBe(2);
    expect(countByReason(entries, "switched-company")).toBe(1);
    expect(countByReason(entries, "same-company")).toBe(0);
    expect(countByReason(entries, "additional-income")).toBe(1);
  });
});

describe("buildRelativeChartData", () => {
  it("returns an empty array when there are no entries", () => {
    expect(buildRelativeChartData([])).toEqual([]);
  });

  it("expresses every point as a multiple of the first entry by year", () => {
    const entries = [
      e("b", 2022, 200000, "promotion"),
      e("a", 2020, 50000, "internship"),
      e("c", 2021, 100000, "same-company"),
    ];
    const data = buildRelativeChartData(entries);
    expect(data).toEqual([
      { year: 2020, multiple: 1, reason: "internship" },
      { year: 2021, multiple: 2, reason: "same-company" },
      { year: 2022, multiple: 4, reason: "promotion" },
    ]);
  });

  it("returns 0 multiples instead of Infinity when the first amount is zero or negative", () => {
    const entries = [e("a", 2020, 0, "internship"), e("b", 2021, 50000, "promotion")];
    const data = buildRelativeChartData(entries);
    expect(data).toEqual([
      { year: 2020, multiple: 0, reason: "internship" },
      { year: 2021, multiple: 0, reason: "promotion" },
    ]);
  });

  it("does not drop a point when two entries share the same year", () => {
    const entries = [e("a", 2020, 50000, "internship"), e("b", 2020, 55000, "promotion")];
    const data = buildRelativeChartData(entries);
    expect(data.map((d) => d.multiple)).toEqual([1, 1.1]);
  });
});
