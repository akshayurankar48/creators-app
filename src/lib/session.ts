import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { creatorProfile } from "@/db/schema";

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export const getProfile = cache(async (userId: string) => {
  const [row] = await db.select().from(creatorProfile).where(eq(creatorProfile.userId, userId)).limit(1);
  return row ?? null;
});

/** Signed-in creator with a completed profile, or redirect to the right step. */
export async function requireCreator() {
  const session = await getSession();
  if (!session) redirect("/signin");
  const profile = await getProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");
  return { session, user: session.user, profile };
}

/** Where a signed-in user should land next. */
export async function nextStepFor(userId: string) {
  const profile = await getProfile(userId);
  if (!profile) return "/onboarding/profile";
  if (!profile.websiteCompletedAt) return "/onboarding/website";
  return "/bookings";
}
