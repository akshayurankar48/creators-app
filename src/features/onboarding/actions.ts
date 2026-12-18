"use server";

import { and, eq, inArray, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { creatorProfile } from "@/db/schema";
import { getSession } from "@/lib/session";
import { profileSchema, usernameCandidates, usernameSchema, websiteSchema, type ProfileInput } from "./schema";

async function requireUserId() {
  const session = await getSession();
  if (!session) redirect("/signin");
  return session.user.id;
}

/** Usernames from `candidates` that nobody else has, in order, at most `limit`. */
async function freeUsernames(userId: string, candidates: string[], limit = 3) {
  if (candidates.length === 0) return [];
  const rows = await db
    .select({ username: creatorProfile.username })
    .from(creatorProfile)
    .where(and(inArray(creatorProfile.username, candidates), ne(creatorProfile.userId, userId)));
  const taken = new Set(rows.map((r) => r.username));
  return candidates.filter((c) => !taken.has(c)).slice(0, limit);
}

async function isTaken(userId: string, username: string) {
  const [row] = await db
    .select({ userId: creatorProfile.userId })
    .from(creatorProfile)
    .where(and(eq(creatorProfile.username, username), ne(creatorProfile.userId, userId)))
    .limit(1);
  return Boolean(row);
}

export type UsernameCheck = { available: true } | { available: false; suggestions: string[] };

/** Live availability check while typing (3f username-taken). */
export async function checkUsername(username: string, firstName: string, lastName: string): Promise<UsernameCheck> {
  const userId = await requireUserId();
  const parsed = usernameSchema.safeParse(username);
  if (!parsed.success) return { available: true }; // format errors are shown client-side
  if (!(await isTaken(userId, parsed.data))) return { available: true };
  return {
    available: false,
    suggestions: await freeUsernames(userId, usernameCandidates(firstName, lastName, parsed.data)),
  };
}

export type SaveProfileResult =
  | { ok: true }
  | {
      ok: false;
      fieldErrors: Partial<Record<keyof ProfileInput, string>>;
      suggestions?: string[];
    };

/** 3f Continue: create or update the creator profile. */
export async function saveProfile(input: ProfileInput): Promise<SaveProfileResult> {
  const userId = await requireUserId();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ProfileInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ProfileInput;
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, fieldErrors };
  }
  const data = parsed.data;
  const taken = async () => ({
    ok: false as const,
    fieldErrors: { username: "This username is already taken." },
    suggestions: await freeUsernames(userId, usernameCandidates(data.firstName, data.lastName, data.username)),
  });
  if (await isTaken(userId, data.username)) return taken();

  try {
    await db
      .insert(creatorProfile)
      .values({ userId, ...data })
      .onConflictDoUpdate({
        target: creatorProfile.userId,
        set: { firstName: data.firstName, lastName: data.lastName, username: data.username, avatarUrl: data.avatarUrl },
      });
  } catch (err) {
    // Lost a race for the username (unique index).
    if ((err as { cause?: { code?: string }; code?: string }).cause?.code === "23505" || (err as { code?: string }).code === "23505") {
      return taken();
    }
    throw err;
  }
  revalidatePath("/onboarding", "layout");
  return { ok: true };
}

/** 3g: save the look. `complete` (Complete Building the Website) and Skip both finish onboarding. */
export async function finishWebsite(input: { color: string; font: string } | null) {
  const userId = await requireUserId();
  const set: Partial<typeof creatorProfile.$inferInsert> = { websiteCompletedAt: new Date() };
  if (input) {
    const parsed = websiteSchema.safeParse(input);
    if (!parsed.success) return { ok: false as const };
    set.siteColor = parsed.data.color;
    set.siteFont = parsed.data.font;
  }
  const updated = await db
    .update(creatorProfile)
    .set(set)
    .where(eq(creatorProfile.userId, userId))
    .returning({ userId: creatorProfile.userId });
  if (updated.length === 0) redirect("/onboarding/profile");
  revalidatePath("/", "layout");
  redirect("/bookings");
}
