import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthBackdrop } from "@/features/auth/auth-backdrop";
import { ResetRequestForm } from "@/features/auth/password-forms";
import { emailSchema } from "@/features/auth/validation";

export const metadata: Metadata = { title: "Reset your password" };

export default async function ResetPage({ searchParams }: PageProps<"/signin/reset">) {
  const { email } = await searchParams;
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) redirect("/signin");
  return (
    <AuthBackdrop>
      <ResetRequestForm email={parsed.data} />
    </AuthBackdrop>
  );
}
