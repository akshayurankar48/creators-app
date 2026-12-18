import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthBackdrop } from "@/features/auth/auth-backdrop";
import { CheckInbox } from "@/features/auth/check-inbox";
import { latestResetLink } from "@/features/auth/reset-links";
import { emailSchema } from "@/features/auth/validation";

export const metadata: Metadata = { title: "Check your inbox" };

export default async function CheckInboxPage({ searchParams }: PageProps<"/signin/check-inbox">) {
  const { email } = await searchParams;
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) redirect("/signin");
  return (
    <AuthBackdrop>
      <CheckInbox email={parsed.data} demoLink={await latestResetLink(parsed.data)} />
    </AuthBackdrop>
  );
}
