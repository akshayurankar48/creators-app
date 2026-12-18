"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { pricing } from "@/db/schema";
import { requireCreator } from "@/lib/session";
import { DURATIONS, MAX_PRICE, normalizeRows, pricingErrors } from "./logic";

export type ActionResult = { ok: true } | { ok: false; error: string };

const row = z.object({
  duration: z.number().int().refine((d) => (DURATIONS as readonly number[]).includes(d)),
  price: z.number().int().min(0).max(MAX_PRICE),
  enabled: z.boolean(),
});
const pricingInput = z
  .object({
    video: z.array(row).length(DURATIONS.length),
    voice: z.array(row).length(DURATIONS.length),
    brandMin: z.number().int().min(0).max(MAX_PRICE),
  })
  .superRefine((p, ctx) => {
    const first = Object.values(pricingErrors(p))[0];
    if (first) ctx.addIssue({ code: "custom", message: first });
  });

export async function savePricing(input: z.infer<typeof pricingInput>): Promise<ActionResult> {
  const { user } = await requireCreator();
  const parsed = pricingInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check your prices." };
  const plans = { ...parsed.data, video: normalizeRows(parsed.data.video), voice: normalizeRows(parsed.data.voice) };
  await db
    .insert(pricing)
    .values({ userId: user.id, plans })
    .onConflictDoUpdate({ target: pricing.userId, set: { plans, updatedAt: new Date() } });
  revalidatePath("/bookings/pricing");
  return { ok: true };
}
