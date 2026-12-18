import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthBackdrop } from "@/features/auth/auth-backdrop";
import { NewAccountForm } from "@/features/auth/password-forms";
import { emailSchema } from "@/features/auth/validation";

export const metadata: Metadata = { title: "Create a password" };

export default async function CreatePasswordPage({ searchParams }: PageProps<"/signup/password">) {
  const { email } = await searchParams;
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) redirect("/signin");
  return (
    <AuthBackdrop>
      <NewAccountForm email={parsed.data} />
    </AuthBackdrop>
  );
}
