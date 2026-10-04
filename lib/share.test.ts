import { describe, expect, it } from "vitest";
import { buildShareText, buildShareUrl } from "./share";

describe("buildShareText", () => {
  it("includes the multiple and first year, not any amount", () => {
    const text = buildShareText(4.7, 2020);
    expect(text).toContain("4.7x");
    expect(text).toContain("2020");
  });

  it("rounds the multiple to one decimal place", () => {
    expect(buildShareText(4.666666, 2020)).toContain("4.7x");
  });

  it("puts the growth line, the tagline, and the link on separate lines", () => {
    const text = buildShareText(4.7, 2020);
    expect(text).toBe(
      "My earnings have grown 4.7x since 2020 📈\n\n" +
        "Track your own growth curve, privately, with EarningCurve.\n\n" +
        "Quote with yours here:\nhttps://earning-curve.vercel.app/"
    );
  });
});

describe("buildShareUrl", () => {
  it("builds an X (twitter.com) intent URL with the share text URL-encoded", () => {
    const url = buildShareUrl(4.7, 2020);
    expect(url.startsWith("https://twitter.com/intent/tweet?text=")).toBe(true);
    const encodedText = url.split("text=")[1];
    expect(decodeURIComponent(encodedText)).toContain("4.7x");
    expect(decodeURIComponent(encodedText)).toContain("2020");
  });
});
