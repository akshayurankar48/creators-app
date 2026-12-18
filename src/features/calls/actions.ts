"use server";

import { and, eq, gt, lt, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { booking } from "@/db/schema";
import { requireCreator } from "@/lib/session";
import { DECLINE_REASONS } from "./decline-reasons";

export type ActionResult<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const id = z.string().uuid();

function isUniqueViolation(e: unknown) {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.code === "23505" || err?.cause?.code === "23505";
}

function refresh() {
  // Bookings page + the call notification mounted in the shared layout.
  revalidatePath("/", "layout");
}

const endOf = sql`${booking.startsAt} + make_interval(mins => ${booking.durationMin})`;

/**
 * Accept a request. "The first one you accept gets the slot": the partial unique index
 * booking_one_accepted_per_slot rejects a second accepted call at the same start time, and any other
 * pending request overlapping this slot is expired in the same transaction.
 */
export async function acceptRequest(bookingId: string): Promise<ActionResult<{ name: string; released: number }>> {
  const { user } = await requireCreator();
  if (!id.safeParse(bookingId).success) return { ok: false, error: "That request doesn't exist." };
  const now = new Date();
  try {
    const result = await db.transaction(async (tx) => {
      const [row] = await tx
        .select()
        .from(booking)
        .where(and(eq(booking.id, bookingId), eq(booking.creatorId, user.id)))
        .for("update");
      if (!row) return { ok: false as const, error: "That request doesn't exist." };
      if (row.status !== "pending") return { ok: false as const, error: "This request was already answered." };
      if ((row.respondBy && row.respondBy < now) || row.startsAt < now)
        return { ok: false as const, error: "This request has expired." };

      const start = row.startsAt;
      const end = new Date(start.getTime() + row.durationMin * 60_000);
      const [clash] = await tx
        .select({ name: booking.requesterName })
        .from(booking)
        .where(
          and(
            eq(booking.creatorId, user.id),
            eq(booking.status, "accepted"),
            lt(booking.startsAt, end),
            gt(endOf, start),
          ),
        )
        .limit(1);
      if (clash) return { ok: false as const, error: `You already have a call with ${clash.name} at this time.` };

      await tx.update(booking).set({ status: "accepted", decidedAt: now }).where(eq(booking.id, row.id));
      const released = await tx
        .update(booking)
        .set({ status: "expired", decidedAt: now, declineReason: "Slot taken" })
        .where(
          and(
            eq(booking.creatorId, user.id),
            eq(booking.status, "pending"),
            ne(booking.id, row.id),
            lt(booking.startsAt, end),
            gt(endOf, start),
          ),
        )
        .returning({ id: booking.id });
      return { ok: true as const, name: row.requesterName, released: released.length };
    });
    if (result.ok) refresh();
    return result;
  } catch (e) {
    if (isUniqueViolation(e)) return { ok: false, error: "Another call was just accepted for this slot." };
    throw e;
  }
}

const declineSchema = z.object({
  bookingId: id,
  reason: z.enum(DECLINE_REASONS),
  message: z.string().trim().max(300, "Keep it under 300 characters."),
  sendBookingLink: z.boolean(),
});

export async function declineRequest(
  input: z.input<typeof declineSchema>,
): Promise<ActionResult<{ name: string; priceInr: number }>> {
  const { user } = await requireCreator();
  const parsed = declineSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { bookingId, reason, message, sendBookingLink } = parsed.data;
  const [row] = await db
    .update(booking)
    .set({
      status: "declined",
      declineReason: reason,
      declineMessage: message || null,
      sendBookingLink,
      decidedAt: new Date(),
    })
    .where(and(eq(booking.id, bookingId), eq(booking.creatorId, user.id), eq(booking.status, "pending")))
    .returning({ name: booking.requesterName, priceInr: booking.priceInr });
  if (!row) return { ok: false, error: "This request was already answered." };
  refresh();
  return { ok: true, ...row };
}

/** Undo from the C32 toast: put a declined request back in "Needs your response". */
export async function undoDecline(bookingId: string): Promise<ActionResult> {
  const { user } = await requireCreator();
  if (!id.safeParse(bookingId).success) return { ok: false, error: "That request doesn't exist." };
  const [row] = await db
    .update(booking)
    .set({ status: "pending", declineReason: null, declineMessage: null, sendBookingLink: null, decidedAt: null })
    .where(
      and(
        eq(booking.id, bookingId),
        eq(booking.creatorId, user.id),
        eq(booking.status, "declined"),
        gt(booking.startsAt, new Date()),
      ),
    )
    .returning({ id: booking.id });
  if (!row) return { ok: false, error: "This request can't be restored any more." };
  refresh();
  return { ok: true };
}

export async function cancelCall(bookingId: string): Promise<ActionResult<{ name: string; priceInr: number }>> {
  const { user } = await requireCreator();
  if (!id.safeParse(bookingId).success) return { ok: false, error: "That call doesn't exist." };
  const [row] = await db
    .update(booking)
    .set({ status: "cancelled", decidedAt: new Date() })
    .where(and(eq(booking.id, bookingId), eq(booking.creatorId, user.id), eq(booking.status, "accepted")))
    .returning({ name: booking.requesterName, priceInr: booking.priceInr });
  if (!row) return { ok: false, error: "This call was already cancelled." };
  refresh();
  return { ok: true, ...row };
}

/** C49 "Cancel all upcoming calls": every accepted call that hasn't started yet. */
export async function cancelAllUpcoming(): Promise<ActionResult<{ count: number }>> {
  const { user } = await requireCreator();
  const rows = await db
    .update(booking)
    .set({ status: "cancelled", decidedAt: new Date() })
    .where(and(eq(booking.creatorId, user.id), eq(booking.status, "accepted"), gt(booking.startsAt, new Date())))
    .returning({ id: booking.id });
  refresh();
  return { ok: true, count: rows.length };
}
