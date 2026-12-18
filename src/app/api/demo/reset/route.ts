import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { seedCreatorBookings } from "@/db/sample-data";
import { getSession } from "@/lib/session";

/** Demo control (README): re-seed the signed-in creator's availability, pricing and calls. */
export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  await seedCreatorBookings(db, session.user.id);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
