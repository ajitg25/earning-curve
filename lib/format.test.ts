import { describe, expect, it } from "vitest";
import { formatAmount } from "./format";

describe("formatAmount", () => {
  it("groups digits in the Indian lakh/crore style", () => {
    expect(formatAmount(600000)).toBe("6,00,000");
  });

  it("formats small amounts without grouping", () => {
    expect(formatAmount(500)).toBe("500");
  });

  it("formats zero", () => {
    expect(formatAmount(0)).toBe("0");
  });
});
