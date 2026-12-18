"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { authClient } from "@/lib/auth-client";
import { AuthCard, BackLink, EmailChip, PasswordField, StepBody, StepHeading } from "./ui";
import { isStrongPassword } from "./validation";

const editHref = (email: string) => `/signin?email=${encodeURIComponent(email)}`;

/** 3b — Continue with Email (Existing Account): empty / filled / incorrect password. */
export function ExistingAccountForm({ email, notice }: { email: string; notice?: string }) {
  const router = useRouter();
  const id = useId();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const { error: err } = await authClient.signIn.email({ email, password });
      if (err) {
        setError(
          err.status === 429
            ? "Too many attempts. Wait a minute and try again."
            : "Incorrect password. Try again or reset it.",
        );
        return;
      }
      router.replace("/continue");
    });
  }

  return (
    <AuthCard>
      <form onSubmit={submit} noValidate>
        <StepBody>
          <BackLink href={editHref(email)} />
          <EmailChip email={email} editHref={editHref(email)} />
          <StepHeading title="Enter your password">Welcome back! Enter your password to continue.</StepHeading>
          <div className="flex flex-col gap-2">
            <label htmlFor={id} className="sr-only">
              Password
            </label>
            <PasswordField
              id={id}
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              invalid={Boolean(error)}
              aria-describedby={error ? `${id}-error` : undefined}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
            />
            {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
            {notice && !error ? (
              <p role="status" className="font-inter text-xs leading-[15px] text-success">
                {notice}
              </p>
            ) : null}
            <div className="flex justify-end">
              <Link
                href={`/signin/reset?email=${encodeURIComponent(email)}`}
                className="text-base leading-6 font-semibold text-ink hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>
          <Button type="submit" block disabled={!password} loading={pending}>
            Log In
          </Button>
        </StepBody>
      </form>
    </AuthCard>
  );
}

/** Shared by 3c (new account) and the reset flow's "set a new password" step. */
function PasswordCreateFields({
  value,
  onChange,
  showError,
  onBlur,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  showError: boolean;
  onBlur: () => void;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={id} className="sr-only">
        New password
      </label>
      <PasswordField
        id={id}
        name="new-password"
        autoComplete="new-password"
        placeholder="Create a password"
        value={value}
        invalid={showError}
        onBlur={onBlur}
        aria-describedby={`${id}-hint`}
        onChange={(e) => onChange(e.target.value)}
      />
      {showError ? (
        <FieldError id={`${id}-hint`}>Password must be 8+ characters and include a letter, a number, and a symbol.</FieldError>
      ) : (
        <p id={`${id}-hint`} className="font-inter text-xs leading-[15px] text-muted">
          Use 8+ characters with a mix of letters, numbers &amp; symbols.
        </p>
      )}
    </div>
  );
}

/** 3c — Continue with Email (New Account): empty / filled / weak password. */
export function NewAccountForm({ email }: { email: string }) {
  const router = useRouter();
  const id = useId();
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const strong = isStrongPassword(password);
  const showError = touched && password.length > 0 && !strong;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!strong) return;
    setServerError(null);
    startTransition(async () => {
      const { error } = await authClient.signUp.email({ email, password, name: email.split("@")[0] });
      if (error) {
        setServerError(
          error.code === "USER_ALREADY_EXISTS" ? "An account with this email already exists. Log in instead." : "Something went wrong. Try again.",
        );
        return;
      }
      router.replace("/continue");
    });
  }

  return (
    <AuthCard>
      <form onSubmit={submit} noValidate>
        <StepBody>
          <BackLink href={editHref(email)} />
          <EmailChip email={email} editHref={editHref(email)} />
          <StepHeading title="Create a password">You&apos;re creating a new Creators.app account.</StepHeading>
          <PasswordCreateFields
            id={id}
            value={password}
            onChange={(v) => {
              setPassword(v);
              if (isStrongPassword(v)) setTouched(false);
            }}
            onBlur={() => setTouched(true)}
            showError={showError}
          />
          {serverError ? <FieldError>{serverError}</FieldError> : null}
          <Button type="submit" block disabled={!strong} loading={pending}>
            Create Account
          </Button>
        </StepBody>
      </form>
    </AuthCard>
  );
}

/** 3b-recovery-1 — Reset Password (Request). */
export function ResetRequestForm({ email }: { email: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const { error: err } = await authClient.requestPasswordReset({ email, redirectTo: "/signin/new-password" });
      if (err) return setError("We couldn't send the link. Try again in a minute.");
      router.push(`/signin/check-inbox?email=${encodeURIComponent(email)}`);
    });
  }

  return (
    <AuthCard>
      <form onSubmit={submit}>
        <StepBody>
          <BackLink href={`/signin/password?email=${encodeURIComponent(email)}`} />
          <EmailChip email={email} editHref={editHref(email)} />
          <StepHeading title="Reset your password">We&apos;ll send a reset link to the email above.</StepHeading>
          {error ? <FieldError>{error}</FieldError> : null}
          <Button type="submit" block loading={pending}>
            Send Reset Link
          </Button>
        </StepBody>
      </form>
    </AuthCard>
  );
}

/** Not in the Figma: the page the reset link opens. Reuses 3c's layout and rules. */
export function NewPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const id = useId();
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const strong = isStrongPassword(password);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!strong) return;
    startTransition(async () => {
      const { error: err } = await authClient.resetPassword({ newPassword: password, token });
      if (err) return setError("This reset link has expired. Request a new one.");
      router.replace("/signin?reset=1");
    });
  }

  return (
    <AuthCard>
      <form onSubmit={submit} noValidate>
        <StepBody>
          <BackLink href="/signin" />
          <StepHeading title="Set a new password">Choose a new password for your Creators.app account.</StepHeading>
          <PasswordCreateFields
            id={id}
            value={password}
            onChange={(v) => {
              setPassword(v);
              if (isStrongPassword(v)) setTouched(false);
            }}
            onBlur={() => setTouched(true)}
            showError={touched && password.length > 0 && !strong}
          />
          {error ? <FieldError>{error}</FieldError> : null}
          <Button type="submit" block disabled={!strong} loading={pending}>
            Save Password
          </Button>
        </StepBody>
      </form>
    </AuthCard>
  );
}
