"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ButtonLink } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { AuthCard, BackLink, EmailChip, StepBody, StepHeading } from "./ui";

/** 3b-recovery-2 — Check Your Inbox. `demoLink` stands in for the email (README → Demo mode). */
export function CheckInbox({ email, demoLink }: { email: string; demoLink: string | null }) {
  const [status, setStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const q = `?email=${encodeURIComponent(email)}`;

  function resend() {
    startTransition(async () => {
      const { error } = await authClient.requestPasswordReset({ email, redirectTo: "/signin/new-password" });
      setStatus(error ? "Couldn't resend. Try again in a minute." : "A new link is on its way.");
    });
  }

  return (
    <AuthCard>
      <StepBody>
        <BackLink href={`/signin/reset${q}`} />
        <EmailChip email={email} editHref={`/signin${q}`} />
        <StepHeading title="Check your inbox">We&apos;ve sent a password reset link to {email}.</StepHeading>
        <ButtonLink href={`/signin/password${q}`}>Back to Log In</ButtonLink>
        <p className="font-inter text-[13px] leading-4 text-muted">
          Didn&apos;t get it?{" "}
          <button type="button" onClick={resend} disabled={pending} className="hover:text-heading hover:underline disabled:opacity-60">
            Resend link
          </button>
          <span aria-live="polite" className="ml-2 text-body">
            {status}
          </span>
        </p>
        {demoLink ? (
          <p className="-mt-2 rounded-md border border-dashed border-line px-3 py-2 font-inter text-xs leading-[15px] text-muted">
            Demo inbox: no email is sent in this demo.{" "}
            <Link href={demoLink} className="font-medium text-heading underline">
              Open the reset link
            </Link>
          </p>
        ) : null}
      </StepBody>
    </AuthCard>
  );
}
