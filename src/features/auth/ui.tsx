"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { TextField, type TextFieldProps } from "@/components/ui/text-field";

/** Auth Card: 560px, r24, 1px #E2E0E6, shadow 0 4 12 rgba(0,0,0,.08). */
export function AuthCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "w-full max-w-[560px] animate-pop-in rounded-[20px] border border-line bg-white shadow-card sm:rounded-card",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Step cards (3b, 3c, 3e, recovery): 48px padding, 24px gap, left aligned. */
export function StepBody({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-6 p-6 sm:p-12">{children}</div>;
}

/** Brand mark (72px), replacing the wireframe's checkered placeholder circle. */
export function BrandMark() {
  return (
    <span aria-hidden className="grid size-[72px] place-items-center rounded-full bg-[#f1f0ec]">
      <svg viewBox="0 0 32 32" className="size-10">
        <rect width="32" height="32" rx="9" fill="#18171D" />
        <circle cx="16" cy="16" r="7" fill="none" stroke="#fff" strokeWidth="2.5" />
        <circle cx="16" cy="16" r="2.25" fill="#fff" />
      </svg>
    </span>
  );
}

export function BackLink({ href, label = "Back" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="-m-2 flex size-8 items-center justify-center rounded-md text-body transition-colors hover:bg-soft hover:text-heading"
    >
      <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden />
      <span className="sr-only">{label}</span>
    </Link>
  );
}

/** Email chip: #F1F0EC, 56px, r8, email + bold "Edit". */
export function EmailChip({ email, editHref }: { email: string; editHref: string }) {
  return (
    <div className="flex h-14 items-center justify-between gap-3 rounded-md bg-sand px-4">
      <span className="min-w-0 truncate text-base leading-6 text-heading">{email}</span>
      <Link href={editHref} className="shrink-0 text-base leading-6 font-semibold text-ink hover:underline">
        Edit
        <span className="sr-only"> email</span>
      </Link>
    </div>
  );
}

export function StepHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-lg leading-7 font-medium text-heading">{title}</h1>
      <p className="text-base leading-6 text-body">{children}</p>
    </div>
  );
}

/** Password field with the 20px eye toggle. */
export function PasswordField(props: Omit<TextFieldProps, "type" | "trailing">) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      inputClassName={cn(!visible && props.value ? "tracking-[0.12em]" : "", props.inputClassName)}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="-mr-1 grid size-8 shrink-0 place-items-center rounded-md text-heading hover:bg-soft"
        >
          {visible ? <EyeOff className="size-5" strokeWidth={1.5} /> : <Eye className="size-5" strokeWidth={1.5} />}
        </button>
      }
    />
  );
}

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M19.6 10.23c0-.71-.06-1.39-.18-2.05H10v3.87h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.32 2.98-7.34Z" />
      <path fill="#34A853" d="M10 20c2.7 0 4.96-.9 6.62-2.42l-3.24-2.51c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.6-4.12H1.06v2.6A10 10 0 0 0 10 20Z" />
      <path fill="#FBBC05" d="M4.4 11.91a6.01 6.01 0 0 1 0-3.82v-2.6H1.06a10 10 0 0 0 0 9.02l3.34-2.6Z" />
      <path fill="#EA4335" d="M10 3.98c1.47 0 2.79.5 3.82 1.5l2.87-2.88A9.6 9.6 0 0 0 10 0 10 10 0 0 0 1.06 5.49l3.34 2.6C5.2 5.74 7.4 3.98 10 3.98Z" />
    </svg>
  );
}

export function AppleIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-5" aria-hidden>
      <path
        fill="#000"
        d="M16.37 15.15c-.3.7-.66 1.33-1.08 1.92-.57.8-1.03 1.36-1.39 1.67-.55.5-1.15.77-1.79.78-.46 0-1.01-.13-1.66-.4-.65-.26-1.24-.39-1.79-.39-.57 0-1.18.13-1.84.39-.66.27-1.19.41-1.6.42-.61.03-1.23-.24-1.84-.8-.39-.34-.88-.92-1.46-1.75A12 12 0 0 1 .68 13.7 11.3 11.3 0 0 1 0 9.94c0-1.4.3-2.6.9-3.6a5.3 5.3 0 0 1 1.9-1.92 5.1 5.1 0 0 1 2.56-.72c.5 0 1.16.15 1.98.46.82.31 1.34.46 1.57.46.17 0 .75-.18 1.73-.54.93-.33 1.71-.47 2.35-.42 1.74.14 3.05.83 3.92 2.07-1.56.94-2.33 2.27-2.31 3.97.01 1.33.49 2.43 1.44 3.3.43.41.91.72 1.44.95-.12.33-.24.65-.37.96ZM12.38.4c0 1.04-.38 2.01-1.14 2.9-.91 1.07-2.02 1.68-3.21 1.59a3.3 3.3 0 0 1-.03-.4c0-1 .44-2.07 1.21-2.94.39-.44.88-.81 1.47-1.1.6-.29 1.16-.45 1.69-.48.01.14.01.29.01.43Z"
      />
    </svg>
  );
}
