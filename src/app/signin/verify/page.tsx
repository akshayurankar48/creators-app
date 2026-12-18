import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthBackdrop } from "@/features/auth/auth-backdrop";
import { OtpForm } from "@/features/auth/otp-form";
import { normalizeIndianMobile } from "@/features/auth/validation";

export const metadata: Metadata = { title: "Enter verification code" };

export default async function VerifyPage({ searchParams }: PageProps<"/signin/verify">) {
  const { phone } = await searchParams;
  const e164 = typeof phone === "string" ? normalizeIndianMobile(phone) : null;
  if (!e164) redirect("/signin?method=phone");
  return (
    <AuthBackdrop>
      <OtpForm phone={e164} />
    </AuthBackdrop>
  );
}
