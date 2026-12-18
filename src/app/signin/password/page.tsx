import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthBackdrop } from "@/features/auth/auth-backdrop";
import { ExistingAccountForm } from "@/features/auth/password-forms";
import { emailSchema } from "@/features/auth/validation";

export const metadata: Metadata = { title: "Enter your password" };

export default async function PasswordPage({ searchParams }: PageProps<"/signin/password">) {
  const { email, reset } = await searchParams;
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) redirect("/signin");
  return (
    <AuthBackdrop>
      <ExistingAccountForm email={parsed.data} notice={reset ? "Password updated. Log in with your new password." : undefined} />
    </AuthBackdrop>
  );
}
