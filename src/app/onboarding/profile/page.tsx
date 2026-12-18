import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthBackdrop } from "@/features/auth/auth-backdrop";
import { ProfileForm } from "@/features/onboarding/profile-form";
import { getProfile, getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Complete your profile" };

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/signin");
  const profile = await getProfile(session.user.id);
  return (
    <AuthBackdrop variant="heavy" align="top">
      <ProfileForm
        defaults={{
          firstName: profile?.firstName ?? "",
          lastName: profile?.lastName ?? "",
          username: profile?.username ?? "",
          avatarUrl: profile?.avatarUrl ?? null,
        }}
      />
    </AuthBackdrop>
  );
}
