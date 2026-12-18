import type { Pricing, PriceRow } from "@/db/schema/app";

export const DURATIONS = [15, 30, 60] as const;
export const MIN_PRICE = 100;
export const MAX_PRICE = 100_000;

/** Make sure every duration has a row, in 15 / 30 / 60 order. */
export function normalizeRows(rows: PriceRow[]): PriceRow[] {
  return DURATIONS.map((duration) => rows.find((r) => r.duration === duration) ?? { duration, price: 0, enabled: false });
}

export function normalizePricing(p: Pricing): Pricing {
  return { video: normalizeRows(p.video), voice: normalizeRows(p.voice), brandMin: p.brandMin };
}

/** Digits from a price field ("1,500" → 1500); null when empty. */
export function parsePrice(text: string): number | null {
  const digits = text.replace(/[^\d]/g, "");
  if (!digits) return null;
  return Number(digits.slice(0, 7));
}

/** Indian grouping: 150000 → "1,50,000". */
export function formatPrice(n: number) {
  return n.toLocaleString("en-IN");
}

/** Error for one price, or null. Prices for durations that are switched off aren't checked. */
export function priceError(price: number | null, enabled = true): string | null {
  if (!enabled) return null;
  if (price === null || price === 0) return "Enter a price.";
  if (price < MIN_PRICE) return `Minimum is ₹${formatPrice(MIN_PRICE)}.`;
  if (price > MAX_PRICE) return `Maximum is ₹${formatPrice(MAX_PRICE)}.`;
  return null;
}

export function pricingErrors(p: Pricing) {
  const errors: Record<string, string> = {};
  for (const kind of ["video", "voice"] as const) {
    for (const r of p[kind]) {
      const e = priceError(r.price, r.enabled);
      if (e) errors[`${kind}-${r.duration}`] = e;
    }
  }
  const b = priceError(p.brandMin);
  if (b) errors.brandMin = b;
  return errors;
}

export function pricingEqual(a: Pricing, b: Pricing) {
  return JSON.stringify(normalizePricing(a)) === JSON.stringify(normalizePricing(b));
}
