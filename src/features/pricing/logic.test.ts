import { describe, expect, it } from "vitest";
import { DEFAULT_PRICING } from "@/db/sample-data";
import { formatPrice, normalizeRows, parsePrice, priceError, pricingEqual, pricingErrors } from "./logic";

describe("pricing logic", () => {
  it("parses and formats rupee amounts", () => {
    expect(parsePrice("1,500")).toBe(1500);
    expect(parsePrice("₹ 80a0")).toBe(800);
    expect(parsePrice("")).toBeNull();
    expect(formatPrice(150000)).toBe("1,50,000");
  });

  it("validates only offered durations", () => {
    expect(priceError(50)).toMatch(/Minimum/);
    expect(priceError(0)).toMatch(/Enter/);
    expect(priceError(0, false)).toBeNull();
    expect(priceError(200_000)).toMatch(/Maximum/);
    expect(pricingErrors(DEFAULT_PRICING)).toEqual({});
    const bad = { ...DEFAULT_PRICING, video: DEFAULT_PRICING.video.map((r) => (r.duration === 30 ? { ...r, price: 1 } : r)) };
    expect(Object.keys(pricingErrors(bad))).toEqual(["video-30"]);
  });

  it("fills missing durations and compares", () => {
    expect(normalizeRows([{ duration: 30, price: 900, enabled: true }]).map((r) => r.duration)).toEqual([15, 30, 60]);
    expect(pricingEqual(DEFAULT_PRICING, structuredClone(DEFAULT_PRICING))).toBe(true);
    expect(pricingEqual(DEFAULT_PRICING, { ...DEFAULT_PRICING, brandMin: 6000 })).toBe(false);
  });
});
