import "server-only";
import { and, desc, eq, gt, like } from "drizzle-orm";
import { db } from "@/db";
import { user, verification } from "@/db/schema";

/**
 * Demo stand-in for an email inbox. Better Auth stores each reset token in the
 * `verification` table (identifier `reset-password:<token>`, value = user id);
 * the "Check your inbox" screen reads the newest unexpired one so reviewers can
 * finish the flow without a mail provider. Real deployments would email it.
 */
export async function latestResetLink(email: string): Promise<string | null> {
  const [row] = await db
    .select({ identifier: verification.identifier })
    .from(verification)
    .innerJoin(user, eq(user.id, verification.value))
    .where(
      and(
        eq(user.email, email.toLowerCase()),
        like(verification.identifier, "reset-password:%"),
        gt(verification.expiresAt, new Date()),
      ),
    )
    .orderBy(desc(verification.createdAt))
    .limit(1);
  if (!row) return null;
  const token = row.identifier.slice("reset-password:".length);
  return `/signin/new-password?token=${encodeURIComponent(token)}`;
}
