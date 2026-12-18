"use server";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { emailSchema } from "./validation";

/**
 * Email-first step (3a): decides between "existing account" (3b) and "new account" (3c),
 * as the two arrows out of 3a in the Figma flow. Note: this reveals whether an email is
 * registered; accepted trade-off for this flow (see README → Security notes).
 */
export async function lookupEmail(raw: string): Promise<{ ok: false } | { ok: true; exists: boolean; email: string }> {
  const parsed = emailSchema.safeParse(raw);
  if (!parsed.success) return { ok: false };
  const [row] = await db.select({ id: user.id }).from(user).where(eq(user.email, parsed.data)).limit(1);
  return { ok: true, exists: Boolean(row), email: parsed.data };
}
