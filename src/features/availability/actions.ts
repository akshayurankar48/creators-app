"use server";

import { and, eq, gte } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { seedSampleCalls } from "@/db/sample-data";
import { availability, unavailableDays } from "@/db/schema";
import { requireCreator } from "@/lib/session";
import { DAY_END, validateWeek } from "./hours";
import { BOOK_AHEAD_OPTIONS, BREAK_OPTIONS, NOTICE_OPTIONS, TIMEZONE_IDS } from "./options";
import { rangesOverlap, todayIn } from "./unavailable";

export type ActionResult = { ok: true } | { ok: false; error: string };

const oneOf = (values: readonly number[]) => z.number().int().refine((v) => values.includes(v), "Not an allowed value");

const block = z
  .object({ start: z.number().int().min(0).max(DAY_END), end: z.number().int().min(0).max(DAY_END) })
  .refine((b) => b.end > b.start, "End time must be after start time.");

const availabilityInput = z
  .object({
    timezone: z.string().refine((tz) => TIMEZONE_IDS.includes(tz), "Pick a timezone from the list."),
    weekly: z.array(z.object({ enabled: z.boolean(), blocks: z.array(block).max(12) })).length(7),
    breakMinutes: oneOf(BREAK_OPTIONS),
    noticeHours: oneOf(NOTICE_OPTIONS),
    bookAheadDays: oneOf(BOOK_AHEAD_OPTIONS),
  })
  .superRefine((v, ctx) => {
    const err = validateWeek(v.weekly);
    if (err) ctx.addIssue({ code: "custom", message: err, path: ["weekly"] });
  });

export type AvailabilityInput = z.infer<typeof availabilityInput>;

function revalidate() {
  revalidatePath("/bookings/availability");
  revalidatePath("/bookings");
}

export async function saveAvailability(input: AvailabilityInput): Promise<ActionResult> {
  const { user } = await requireCreator();
  const parsed = availabilityInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check your hours." };
  const v = parsed.data;
  const weekly = v.weekly.map((d) => ({
    enabled: d.enabled,
    blocks: d.enabled ? [...d.blocks].sort((a, b) => a.start - b.start) : [],
  }));
  const values = { ...v, weekly, updatedAt: new Date() };

  const inserted = await db
    .insert(availability)
    .values({ userId: user.id, ...values })
    .onConflictDoNothing()
    .returning({ userId: availability.userId });
  if (inserted.length) {
    // First save for this creator: give their Calls page some sample requests to look at.
    await seedSampleCalls(db, user.id);
  } else {
    await db.update(availability).set(values).where(eq(availability.userId, user.id));
  }
  revalidate();
  return { ok: true };
}

const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const unavailableInput = z
  .object({ start: dateStr, end: dateStr, note: z.string().trim().max(80).optional() })
  .refine((v) => v.end >= v.start, "End date must be on or after the start date.");

export async function addUnavailableDays(input: z.infer<typeof unavailableInput>): Promise<ActionResult> {
  const { user } = await requireCreator();
  const parsed = unavailableInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Pick the days again." };
  const { start, end, note } = parsed.data;

  const [row] = await db
    .select({ timezone: availability.timezone })
    .from(availability)
    .where(eq(availability.userId, user.id));
  if (start < todayIn(row?.timezone ?? "Asia/Kolkata")) return { ok: false, error: "Pick days from today onwards." };

  const existing = await db
    .select({ start: unavailableDays.startDate, end: unavailableDays.endDate })
    .from(unavailableDays)
    .where(and(eq(unavailableDays.userId, user.id), gte(unavailableDays.endDate, start)));
  if (existing.some((r) => rangesOverlap(r, { start, end }))) {
    return { ok: false, error: "Some of these days are already unavailable." };
  }

  await db.insert(unavailableDays).values({ userId: user.id, startDate: start, endDate: end, note: note || null });
  revalidate();
  return { ok: true };
}

export async function removeUnavailableDays(id: string): Promise<ActionResult> {
  const { user } = await requireCreator();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Not found." };
  await db.delete(unavailableDays).where(and(eq(unavailableDays.id, id), eq(unavailableDays.userId, user.id)));
  revalidate();
  return { ok: true };
}
