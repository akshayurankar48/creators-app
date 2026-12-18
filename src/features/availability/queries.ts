import "server-only";
import { and, asc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { DEFAULT_TZ } from "@/db/sample-data";
import { availability, booking, unavailableDays } from "@/db/schema";
import { EMPTY_WEEK } from "./hours";
import { RECOMMENDED_RULES } from "./options";
import { todayIn, type BookedCall, type UnavailableRange } from "./unavailable";

export type AvailabilityData = {
  saved: boolean;
  timezone: string;
  weekly: typeof EMPTY_WEEK;
  breakMinutes: number;
  noticeHours: number;
  bookAheadDays: number;
  unavailable: UnavailableRange[];
  bookedCalls: BookedCall[];
  today: string;
};

export async function loadAvailability(userId: string): Promise<AvailabilityData> {
  const [row] = await db.select().from(availability).where(eq(availability.userId, userId));
  const timezone = row?.timezone ?? DEFAULT_TZ;
  const today = todayIn(timezone);

  const [ranges, calls] = await Promise.all([
    db
      .select()
      .from(unavailableDays)
      .where(and(eq(unavailableDays.userId, userId), gte(unavailableDays.endDate, today)))
      .orderBy(asc(unavailableDays.startDate)),
    db
      .select({ id: booking.id, name: booking.requesterName, startsAt: booking.startsAt, callType: booking.callType })
      .from(booking)
      .where(and(eq(booking.creatorId, userId), eq(booking.status, "accepted"), gte(booking.startsAt, new Date())))
      .orderBy(asc(booking.startsAt)),
  ]);

  return {
    saved: Boolean(row),
    timezone,
    weekly: row?.weekly ?? EMPTY_WEEK,
    breakMinutes: row?.breakMinutes ?? RECOMMENDED_RULES.breakMinutes,
    noticeHours: row?.noticeHours ?? RECOMMENDED_RULES.noticeHours,
    bookAheadDays: row?.bookAheadDays ?? RECOMMENDED_RULES.bookAheadDays,
    unavailable: ranges.map((r) => ({ id: r.id, start: r.startDate, end: r.endDate, note: r.note })),
    bookedCalls: calls.map((c) => ({ ...c, startsAt: c.startsAt.toISOString() })),
    today,
  };
}
