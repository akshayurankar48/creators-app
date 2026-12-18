import type { Metadata } from "next";
import { requireCreator } from "@/lib/session";
import { AvailabilityEditor } from "@/features/availability/availability-editor";
import { loadAvailability } from "@/features/availability/queries";

export const metadata: Metadata = { title: "Availability" };

export default async function AvailabilityPage() {
  const { user, profile } = await requireCreator();
  const data = await loadAvailability(user.id);
  return <AvailabilityEditor data={data} username={profile.username} />;
}
