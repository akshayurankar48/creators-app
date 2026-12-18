import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireCreator } from "@/lib/session";
import { BookingsIntro } from "@/features/calls/bookings-intro";
import { BookingsView } from "@/features/calls/bookings-view";
import { applyDemoNow, parseDemoNow } from "@/features/calls/demo";
import { getAvailability, loadCalls } from "@/features/calls/queries";

export const metadata: Metadata = { title: "Bookings" };

export default async function BookingsPage({ searchParams }: PageProps<"/bookings">) {
  const { user, profile } = await requireCreator();
  const demo = parseDemoNow((await searchParams).demoNow);
  if (demo) {
    await applyDemoNow(user.id, demo);
    redirect("/bookings");
  }

  const settings = await getAvailability(user.id);
  // C0: no availability yet → intro. Step 1 is done once hours are saved; step 2 (AI brand calls) is optional.
  if (!settings) return <BookingsIntro done={[false, false]} />;

  const items = await loadCalls(user.id);
  const serverNow = new Date().getTime();
  return <BookingsView items={items} tz={settings.timezone} serverNow={serverNow} username={profile.username} />;
}
