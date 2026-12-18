import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { booking, dmAutomation, scheduledPost } from "@/db/schema";
import { toCallItem } from "@/features/calls/queries";

/** Every booking for the creator (all statuses), oldest first. */
export async function loadAllBookings(userId: string) {
  const rows = await db.select().from(booking).where(eq(booking.creatorId, userId)).orderBy(asc(booking.startsAt));
  return rows.map(toCallItem);
}

export async function loadPosts(userId: string) {
  return db.select().from(scheduledPost).where(eq(scheduledPost.userId, userId)).orderBy(desc(scheduledPost.scheduledAt));
}

export async function loadDmSettings(userId: string) {
  const [row] = await db.select().from(dmAutomation).where(eq(dmAutomation.userId, userId)).limit(1);
  return row ?? null;
}
