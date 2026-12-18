import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { booking } from "@/db/schema";
import { getNextCall } from "./queries";

export type DemoNow = "join" | "live";

export function parseDemoNow(v: string | string[] | undefined): DemoNow | null {
  return v === "join" || v === "live" ? v : null;
}

/**
 * Reviewer shortcut (README → Demo controls): `?demoNow=join` moves the signed-in creator's next
 * call to start in 8 minutes (C48/C51), `?demoNow=live` to have started 2 minutes ago (C50/C51b).
 */
export async function applyDemoNow(userId: string, mode: DemoNow) {
  const next = await getNextCall(userId);
  if (!next) return;
  const offsetMin = mode === "join" ? 8 : -2;
  const startsAt = new Date(Math.floor(Date.now() / 60_000) * 60_000 + offsetMin * 60_000);
  try {
    await db
      .update(booking)
      .set({ startsAt })
      .where(and(eq(booking.id, next.id), eq(booking.creatorId, userId)));
  } catch {
    // Another accepted call already sits at that exact minute; leave the data as is.
  }
}
