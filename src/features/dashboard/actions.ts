"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { dmAutomation, scheduledPost } from "@/db/schema";
import { requireCreator } from "@/lib/session";

type Result = { ok: true } | { ok: false; error: string };

const dmSchema = z.object({
  enabled: z.boolean(),
  keyword: z.string().trim().min(2, "Use at least 2 characters.").max(30, "Keep it under 30 characters."),
  reply: z.string().trim().min(10, "Write at least a short sentence.").max(500, "Keep it under 500 characters."),
});

export async function saveDmAutomation(input: z.input<typeof dmSchema>): Promise<Result> {
  const { user } = await requireCreator();
  const parsed = dmSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
  await db
    .insert(dmAutomation)
    .values({ userId: user.id, ...parsed.data })
    .onConflictDoUpdate({ target: dmAutomation.userId, set: { ...parsed.data, updatedAt: new Date() } });
  revalidatePath("/dashboard/dm-automation");
  return { ok: true };
}

const postSchema = z.object({
  caption: z.string().trim().min(1, "Write a caption.").max(2200, "Captions can be up to 2,200 characters."),
  audience: z.enum(["public", "members"]),
  scheduledAt: z.iso.datetime({ offset: true }),
});

export async function schedulePost(input: z.input<typeof postSchema>): Promise<Result> {
  const { user } = await requireCreator();
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
  const at = new Date(parsed.data.scheduledAt);
  if (at.getTime() < Date.now() + 60_000) return { ok: false, error: "Pick a time in the future." };
  await db.insert(scheduledPost).values({ userId: user.id, caption: parsed.data.caption, audience: parsed.data.audience, scheduledAt: at });
  revalidatePath("/dashboard/scheduling");
  return { ok: true };
}

export async function deletePost(id: string): Promise<Result> {
  const { user } = await requireCreator();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Post not found." };
  await db.delete(scheduledPost).where(and(eq(scheduledPost.id, id), eq(scheduledPost.userId, user.id)));
  revalidatePath("/dashboard/scheduling");
  return { ok: true };
}
