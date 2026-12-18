import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WebsiteScreen } from "@/features/onboarding/website-screen";
import { SITE_COLORS, SITE_FONTS, type SiteColor, type SiteFont } from "@/features/onboarding/schema";
import { getProfile, getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Your website" };

export default async function WebsitePage() {
  const session = await getSession();
  if (!session) redirect("/signin");
  const profile = await getProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");
  const color = SITE_COLORS.some((c) => c.id === profile.siteColor) ? (profile.siteColor as SiteColor) : "purple";
  const font = SITE_FONTS.some((f) => f.id === profile.siteFont) ? (profile.siteFont as SiteFont) : "geist";
  return (
    <div className="min-h-dvh bg-white">
      <WebsiteScreen username={profile.username} initialColor={color} initialFont={font} />
    </div>
  );
}
