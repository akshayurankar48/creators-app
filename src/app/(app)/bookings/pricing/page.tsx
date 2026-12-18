import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { DEFAULT_PRICING } from "@/db/sample-data";
import { pricing } from "@/db/schema";
import { requireCreator } from "@/lib/session";
import { PricingEditor } from "@/features/pricing/pricing-editor";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const { user, profile } = await requireCreator();
  const [row] = await db.select({ plans: pricing.plans }).from(pricing).where(eq(pricing.userId, user.id));
  return <PricingEditor initial={row?.plans ?? DEFAULT_PRICING} username={profile.username} />;
}
