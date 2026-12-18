import "server-only";
import { and, asc, eq, gt, inArray, lt, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { availability, booking } from "@/db/schema";
import { DEFAULT_TZ, type CallItem } from "./format";

type BookingRow = typeof booking.$inferSelect;

export function toCallItem(r: BookingRow): CallItem {
  return {
    id: r.id,
    requesterKind: r.requesterKind,
    requesterName: r.requesterName,
    requesterHandle: r.requesterHandle,
    requesterNote: r.requesterNote,
    fanSince: r.fanSince,
    message: r.message,
    callType: r.callType,
    durationMin: r.durationMin,
    priceInr: r.priceInr,
    startsAt: r.startsAt.toISOString(),
    respondBy: r.respondBy?.toISOString() ?? null,
    status: r.status,
    decidedAt: r.decidedAt?.toISOString() ?? null,
  };
}

/** Creator's availability settings (null = bookings not set up yet → C0 intro). */
export async function getAvailability(userId: string) {
  const [row] = await db
    .select({ timezone: availability.timezone })
    .from(availability)
    .where(eq(availability.userId, userId))
    .limit(1);
  return row ?? null;
}

/**
 * "Unanswered requests expire after 48h, or 2h before the call":
 * lazily mark overdue pending requests as expired before reading.
 */
export async function expireOverdue(userId: string, now = new Date()) {
  await db
    .update(booking)
    .set({ status: "expired", decidedAt: now })
    .where(
      and(
        eq(booking.creatorId, userId),
        eq(booking.status, "pending"),
        or(lt(booking.respondBy, now), lt(booking.startsAt, new Date(now.getTime() + 2 * 3600_000))),
      ),
    );
}

/** Everything the calls page needs: pending requests + booked calls (past and upcoming). */
export async function loadCalls(userId: string) {
  await expireOverdue(userId);
  const rows = await db
    .select()
    .from(booking)
    .where(and(eq(booking.creatorId, userId), inArray(booking.status, ["pending", "accepted"])))
    .orderBy(asc(booking.startsAt));
  return rows.map(toCallItem);
}

/** The next booked call that hasn't ended yet (for the notification card on every page). */
export async function getNextCall(userId: string): Promise<CallItem | null> {
  const now = new Date();
  const rows = await db
    .select()
    .from(booking)
    .where(
      and(
        eq(booking.creatorId, userId),
        eq(booking.status, "accepted"),
        gt(sql`${booking.startsAt} + make_interval(mins => ${booking.durationMin})`, now),
      ),
    )
    .orderBy(asc(booking.startsAt))
    .limit(1);
  return rows[0] ? toCallItem(rows[0]) : null;
}

export async function getTimezone(userId: string) {
  return (await getAvailability(userId))?.timezone ?? DEFAULT_TZ;
}
