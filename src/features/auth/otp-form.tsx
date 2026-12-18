"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/cn";
import { DEMO_OTP } from "@/lib/demo";
import { AuthCard, BackLink, StepBody, StepHeading } from "./ui";
import { formatIndianMobile } from "./validation";

const LENGTH = 6;
const RESEND_SECONDS = 30;

/** 3e — OTP Verification (ACC-004): empty / filled / incorrect code. */
export function OtpForm({ phone }: { phone: string }) {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [resent, setResent] = useState(false);
  const [pending, startTransition] = useTransition();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const code = digits.join("");

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  function setFrom(index: number, value: string) {
    const clean = value.replace(/\D/g, "");
    if (!clean) return;
    const next = [...digits];
    for (let i = 0; i < clean.length && index + i < LENGTH; i++) next[index + i] = clean[i];
    setDigits(next);
    setError(null);
    inputs.current[Math.min(index + clean.length, LENGTH - 1)]?.focus();
  }

  function onKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...digits];
      if (next[index]) next[index] = "";
      else if (index > 0) {
        next[index - 1] = "";
        inputs.current[index - 1]?.focus();
      }
      setDigits(next);
      setError(null);
    } else if (e.key === "ArrowLeft" && index > 0) inputs.current[index - 1]?.focus();
    else if (e.key === "ArrowRight" && index < LENGTH - 1) inputs.current[index + 1]?.focus();
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== LENGTH) return;
    startTransition(async () => {
      const { error: err } = await authClient.phoneNumber.verify({ phoneNumber: phone, code });
      if (err) {
        setError(err.status === 429 || err.code === "TOO_MANY_ATTEMPTS" ? "Too many attempts. Request a new code." : "That code didn't match. Try again.");
        return;
      }
      router.replace("/continue");
    });
  }

  function resend() {
    startTransition(async () => {
      await authClient.phoneNumber.sendOtp({ phoneNumber: phone });
      setSeconds(RESEND_SECONDS);
      setResent(true);
      setDigits(Array(LENGTH).fill(""));
      setError(null);
      inputs.current[0]?.focus();
    });
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <AuthCard>
      <form onSubmit={submit} noValidate>
        <StepBody>
          <BackLink href="/signin?method=phone" />
          <StepHeading title="Enter verification code">
            We sent a 6-digit code to <span className="whitespace-nowrap">{formatIndianMobile(phone)}</span>.
          </StepHeading>
          <fieldset className="flex flex-col gap-6">
            <legend className="sr-only">6-digit verification code</legend>
            <div className="flex justify-between gap-2">
              {digits.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputs.current[i] = el;
                  }}
                  value={d}
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  maxLength={LENGTH}
                  aria-label={`Digit ${i + 1}`}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "otp-error" : undefined}
                  onChange={(e) => setFrom(i, e.target.value)}
                  onKeyDown={(e) => onKeyDown(i, e)}
                  onFocus={(e) => e.target.select()}
                  onPaste={(e) => {
                    e.preventDefault();
                    setFrom(0, e.clipboardData.getData("text"));
                  }}
                  className={cn(
                    "aspect-square w-full max-w-14 min-w-0 rounded-md border border-line bg-white text-center font-inter text-xl leading-6 font-medium text-heading outline-none transition-[border-color,box-shadow] duration-150",
                    "focus:border-heading focus:shadow-[0_0_0_3px_rgb(53_50_65_/_0.08)]",
                    error && "border-[1.5px] border-danger text-danger focus:border-danger",
                  )}
                />
              ))}
            </div>
            {error ? <FieldError id="otp-error">{error}</FieldError> : null}
          </fieldset>
          <p className="text-center text-xs leading-4 text-body" aria-live="polite">
            Didn&apos;t get a code?{" "}
            {seconds > 0 ? (
              <span className="text-heading">
                Resend in {mm}:{ss}
              </span>
            ) : (
              <button type="button" onClick={resend} className="font-medium text-heading underline-offset-2 hover:underline">
                Resend code
              </button>
            )}
          </p>
          <Button type="submit" block disabled={code.length !== LENGTH} loading={pending}>
            Verify
          </Button>
          <p className="-mt-2 text-center font-inter text-xs leading-[15px] text-muted">
            Demo mode: use code <span className="font-medium text-heading">{DEMO_OTP}</span>
            {resent ? " (a new code was sent)" : ""}
          </p>
        </StepBody>
      </form>
    </AuthCard>
  );
}
