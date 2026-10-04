import { beforeEach, describe, expect, it, vi } from "vitest";
import { Entry } from "./stats";
import { debounce, loadEntries, saveEntries, STORAGE_KEY } from "./storage";

describe("saveEntries / loadEntries", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("round-trips entries through localStorage", () => {
    const entries: Entry[] = [{ id: "a", year: 2020, amount: 50000, reason: "internship" }];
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
    expect(() =>
      saveEntries([{ id: "a", year: 2020, amount: 1, reason: "internship" }])
    ).not.toThrow();
    spy.mockRestore();
  });

  it("backfills a missing reason from a pre-redesign version as internship for the first entry and same-company after", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: "a", year: 2020, amount: 50000 },
        { id: "b", year: 2021, amount: 60000 },
      ])
    );
    expect(loadEntries()).toEqual([
      { id: "a", year: 2020, amount: 50000, reason: "internship" },
      { id: "b", year: 2021, amount: 60000, reason: "same-company" },
    ]);
  });

  it("drops stored rows missing required numeric fields instead of passing them through", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: "a", year: 2020, amount: 50000, reason: "internship" },
        { id: "b" },
        null,
      ])
    );
    expect(loadEntries()).toEqual([
      { id: "a", year: 2020, amount: 50000, reason: "internship" },
    ]);
  });

  it("ignores an unrecognized reason value and backfills the default instead", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: "a", year: 2020, amount: 50000, reason: "sabbatical" }])
    );
    expect(loadEntries()).toEqual([
      { id: "a", year: 2020, amount: 50000, reason: "internship" },
    ]);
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
