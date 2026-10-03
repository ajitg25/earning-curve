import { describe, expect, it } from "vitest";
import { amountToThousands, formatAmount, thousandsToAmount } from "./format";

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

describe("thousandsToAmount", () => {
  it("multiplies the entered thousands figure into a full amount", () => {
    expect(thousandsToAmount(600)).toBe(600000);
  });

  it("returns 0 for 0", () => {
    expect(thousandsToAmount(0)).toBe(0);
  });
});

describe("amountToThousands", () => {
  it("divides a full amount back into thousands for display", () => {
    expect(amountToThousands(600000)).toBe(600);
  });

  it("returns 0 for 0", () => {
    expect(amountToThousands(0)).toBe(0);
  });

  it("round-trips with thousandsToAmount", () => {
    expect(amountToThousands(thousandsToAmount(1250))).toBe(1250);
  });
});
