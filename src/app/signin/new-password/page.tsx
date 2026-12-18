import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthBackdrop } from "@/features/auth/auth-backdrop";
import { NewPasswordForm } from "@/features/auth/password-forms";

export const metadata: Metadata = { title: "Set a new password" };

export default async function NewPasswordPage({ searchParams }: PageProps<"/signin/new-password">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) redirect("/signin");
  return (
    <AuthBackdrop>
      <NewPasswordForm token={token} />
    </AuthBackdrop>
  );
}
