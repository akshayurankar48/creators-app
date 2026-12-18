"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Mail, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { FieldError } from "@/components/ui/field-error";
import { authClient } from "@/lib/auth-client";
import { lookupEmail } from "./actions";
import { AppleIcon, AuthCard, BrandMark, GoogleIcon } from "./ui";
import { maskPhoneInput, normalizeIndianMobile } from "./validation";

type Method = "email" | "phone";

/** 3a — Sign In or Sign Up (Creator): email (ACC-001) and mobile (ACC-001a) variants. */
export function SignInForm({ method, initialEmail = "" }: { method: Method; initialEmail?: string }) {
  const router = useRouter();
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const isEmail = method === "email";
  const phoneE164 = normalizeIndianMobile(phone);
  const canSubmit = isEmail ? email.trim().length > 0 : Boolean(phoneE164);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      if (isEmail) {
        const res = await lookupEmail(email);
        if (!res.ok) return setError("Please enter a valid email address.");
        const q = `?email=${encodeURIComponent(res.email)}`;
        router.push(res.exists ? `/signin/password${q}` : `/signup/password${q}`);
      } else {
        if (!phoneE164) return setError("Please enter a valid 10-digit mobile number.");
        const { error: err } = await authClient.phoneNumber.sendOtp({ phoneNumber: phoneE164 });
        if (err) return setError(err.message ?? "We couldn't send a code. Try again.");
        router.push(`/signin/verify?phone=${encodeURIComponent(phoneE164)}`);
      }
    });
  }

  return (
    <AuthCard>
      <form onSubmit={submit} noValidate className="flex flex-col items-center gap-6 px-6 pt-8 pb-6 sm:px-12 sm:pt-12 sm:pb-8">
        <BrandMark />
        <div className="flex w-full flex-col gap-1 text-center">
          <h1 className="text-xl leading-7 font-semibold text-heading">Welcome to Creators.app</h1>
          <p className="text-base leading-6 text-body">Please sign in or sign up below.</p>
        </div>

        <div className="flex w-full flex-col gap-6">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={fieldId} className="text-base leading-6 font-semibold text-heading">
              {isEmail ? "Email" : "Mobile number"}
            </label>
            <Link
              href={isEmail ? "/signin?method=phone" : "/signin"}
              replace
              className="flex items-center gap-1.5 text-base leading-6 font-semibold text-body transition-colors hover:text-heading"
            >
              {isEmail ? (
                <Smartphone className="size-4" strokeWidth={1.75} aria-hidden />
              ) : (
                <Mail className="size-4" strokeWidth={1.75} aria-hidden />
              )}
              {isEmail ? "Use Mobile Number" : "Use Email"}
            </Link>
          </div>

          <div className="flex flex-col gap-6">
            {isEmail ? (
              <TextField
                id={fieldId}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@email.com"
                value={email}
                invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
              />
            ) : (
              <TextField
                id={fieldId}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="+91 00000 00000"
                value={phone}
                invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                onChange={(e) => {
                  setPhone(maskPhoneInput(e.target.value));
                  if (error) setError(null);
                }}
              />
            )}
            {error ? <FieldError id={errorId}>{error}</FieldError> : null}
            <Button type="submit" block disabled={!canSubmit} loading={pending}>
              {isEmail ? "Continue with Email" : "Send Code"}
            </Button>
          </div>
        </div>
      </form>

      {isEmail ? (
        <>
          <div className="h-px bg-sand-2" />
          <div className="flex flex-col gap-3 px-6 pt-6 pb-6 sm:px-12 sm:pt-8 sm:pb-12">
            {(["Google", "Apple"] as const).map((provider) => (
              <Button
                key={provider}
                type="button"
                variant="social"
                block
                className="h-[42px] gap-2.5"
                onClick={() => setNotice(`${provider} sign-in is turned off in this demo. Continue with email or mobile number.`)}
              >
                {provider === "Google" ? <GoogleIcon /> : <AppleIcon />}
                Sign in with {provider}
              </Button>
            ))}
            <p aria-live="polite" className="min-h-0 text-center text-[13px] leading-4 text-muted empty:hidden">
              {notice}
            </p>
          </div>
        </>
      ) : (
        <div className="h-px bg-sand-2" />
      )}
    </AuthCard>
  );
}
