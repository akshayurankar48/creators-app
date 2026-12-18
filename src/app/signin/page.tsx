import type { Metadata } from "next";
import { AuthBackdrop } from "@/features/auth/auth-backdrop";
import { SignInForm } from "@/features/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/signin">) {
  const { method, email } = await searchParams;
  return (
    <AuthBackdrop variant="light">
      <SignInForm
        key={method === "phone" ? "phone" : "email"}
        method={method === "phone" ? "phone" : "email"}
        initialEmail={typeof email === "string" ? email : ""}
      />
    </AuthBackdrop>
  );
}
