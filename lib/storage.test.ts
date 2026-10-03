import { beforeEach, describe, expect, it, vi } from "vitest";
import { Entry } from "./stats";
import { debounce, loadEntries, saveEntries, STORAGE_KEY } from "./storage";

describe("saveEntries / loadEntries", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("round-trips entries through localStorage", () => {
    const entries: Entry[] = [{ id: "a", year: 2020, amount: 50000, reason: "starting" }];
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
      saveEntries([{ id: "a", year: 2020, amount: 1, reason: "starting" }])
    ).not.toThrow();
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
