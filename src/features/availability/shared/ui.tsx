"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Checkbox as RCheckbox, Dialog, Select as RSelect } from "radix-ui";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  Globe,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/cn";

/* ------------------------------------------------------------------ page frame */

/** Page padding and the shared header (back link, title, tabs, actions) for Availability & Pricing. */
export function PageFrame({
  tab,
  actions,
  children,
}: {
  tab: "availability" | "pricing";
  actions: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="font-inter px-4 pt-5 pb-32 sm:px-6 lg:pt-6 lg:pr-10 lg:pl-[34px] xl:pb-24">
      <div className="mx-auto max-w-[1100px] lg:mx-0">
        <Link
          href="/bookings"
          className="inline-flex h-6 items-center gap-2 rounded text-[13px] leading-4 text-body transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.5} aria-hidden />
          Bookings
        </Link>
        <div className="mt-[20px] flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl leading-[30px] font-semibold tracking-[-0.01em] text-ink">Availability &amp; pricing</h1>
            <p className="mt-[5px] text-[13.5px] leading-5 text-body">Set when people can book you, and what your calls cost.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:mt-[8px] sm:flex-nowrap">{actions}</div>
        </div>
        <Tabs active={tab} />
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

function Tabs({ active }: { active: "availability" | "pricing" }) {
  const tabs = [
    { id: "availability", label: "Availability", href: "/bookings/availability", icon: CalendarDays },
    { id: "pricing", label: "Pricing", href: "/bookings/pricing", icon: CircleDollarSign },
  ] as const;
  return (
    <nav aria-label="Availability and pricing" className="mt-[25px] inline-flex rounded-xl border border-line p-1">
      {tabs.map(({ id, label, href, icon: Icon }) => {
        const on = id === active;
        return (
          <Link
            key={id}
            href={href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex h-9 items-center gap-2 rounded-lg px-[18px] text-[15px] leading-5 font-medium transition-colors duration-150",
              on ? "bg-ink text-white" : "text-body hover:text-ink",
            )}
          >
            <Icon className="size-3.5" strokeWidth={1.5} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Black save button: disabled (sand) when nothing changed, "Saving..." while the action runs. */
export function SaveButton({
  label,
  dirty,
  saving,
  onClick,
  className,
}: {
  label: string;
  dirty: boolean;
  saving: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!dirty || saving}
      aria-busy={saving || undefined}
      className={cn(
        "h-10 shrink-0 rounded-[10px] px-[18px] text-[15px] leading-5 font-semibold whitespace-nowrap transition-colors duration-150",
        saving
          ? "cursor-wait bg-heading text-white"
          : dirty
            ? "bg-ink text-white hover:bg-[#2b2a31]"
            : "cursor-not-allowed bg-[#eceae7] text-[#a09fa8]",
        className,
      )}
    >
      {saving ? "Saving..." : label}
    </button>
  );
}

/* ------------------------------------------------------------------ cards */

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn("rounded-2xl border border-line bg-white", className)} {...rest}>
      {children}
    </section>
  );
}

export function CardTitle({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <h2 id={id} className={cn("text-base leading-6 font-semibold text-ink", className)}>
      {children}
    </h2>
  );
}

export function CardText({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-[12.5px] leading-[18px] text-body", className)}>{children}</p>;
}

export function InfoBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-[9px] rounded-[10px] bg-canvas px-[15px] py-[11px] text-xs leading-[18px] tracking-[-0.005em] text-heading">
      <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-body" strokeWidth={1.5} aria-hidden />
      <p>{children}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ controls */

export function Checkbox({
  checked,
  onCheckedChange,
  disabled,
  className,
  ...rest
}: {
  checked: boolean;
  onCheckedChange?: (v: boolean) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}) {
  return (
    <RCheckbox.Root
      checked={checked}
      onCheckedChange={(v) => onCheckedChange?.(v === true)}
      disabled={disabled}
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-[5px] border border-[#d8d5cf] bg-white transition-colors duration-150",
        "data-[state=checked]:border-ink data-[state=checked]:bg-ink",
        "data-[disabled]:cursor-not-allowed data-[disabled]:data-[state=checked]:border-[#d8d5cf] data-[disabled]:data-[state=checked]:bg-[#f3f2f0]",
        className,
      )}
      {...rest}
    >
      <RCheckbox.Indicator>
        <Check
          className={cn("size-3", disabled ? "text-[#c9c7c2]" : "text-white")}
          strokeWidth={2}
          aria-hidden
        />
      </RCheckbox.Indicator>
    </RCheckbox.Root>
  );
}

export type Option<T extends string | number> = { value: T; label: string; hint?: string; disabled?: boolean };

/** Small grey pill select used in Booking rules. */
export function PillSelect<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
  label: string;
}) {
  const current = options.find((o) => o.value === value);
  return (
    <RSelect.Root value={String(value)} onValueChange={(v) => onChange(options.find((o) => String(o.value) === v)!.value)}>
      <RSelect.Trigger
        aria-label={label}
        className="flex h-[30px] shrink-0 items-center gap-1.5 rounded-lg bg-canvas pr-2.5 pl-2.5 text-[13px] leading-4 font-medium text-ink transition-colors hover:bg-[#eceef3]"
      >
        <RSelect.Value>{current?.label}</RSelect.Value>
        <ChevronDown className="size-3 text-muted" strokeWidth={1.5} aria-hidden />
      </RSelect.Trigger>
      <SelectMenu options={options} />
    </RSelect.Root>
  );
}

/** Dropdown list shared by every select on these pages. */
export function SelectMenu<T extends string | number>({
  options,
  footer,
  align = "end",
  className,
  viewportClassName,
  ...rest
}: {
  options: Option<T>[];
  footer?: ReactNode;
  align?: "start" | "end";
  className?: string;
  viewportClassName?: string;
  "data-time-menu"?: boolean;
}) {
  return (
    <RSelect.Portal>
      <RSelect.Content
        data-time-menu={rest["data-time-menu"] || undefined}
        position="popper"
        align={align}
        sideOffset={6}
        collisionPadding={12}
        className={cn(
          "animate-pop-in z-50 max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-[#e6e3de] bg-white font-inter shadow-pop",
          className,
        )}
      >
        <RSelect.Viewport className={cn("p-1.5", viewportClassName)}>
          {options.map((o) => (
            <RSelect.Item
              key={String(o.value)}
              value={String(o.value)}
              disabled={o.disabled}
              className={cn(
                "relative flex h-[33px] cursor-pointer items-center gap-3 rounded-md px-3 text-sm leading-5 text-ink outline-none select-none",
                "data-[highlighted]:bg-[#f3f2f0] data-[state=checked]:bg-[#f3f2f0] data-[state=checked]:font-medium",
                "data-[disabled]:cursor-not-allowed data-[disabled]:text-[#c4c2c9]",
              )}
            >
              <RSelect.ItemText>{o.label}</RSelect.ItemText>
              {o.hint ? (
                <span className="ml-auto text-[11px] leading-4 text-[#b5b3bb]" aria-hidden={o.disabled ? undefined : true}>
                  {o.hint}
                </span>
              ) : null}
              <RSelect.ItemIndicator className="ml-auto">
                <Check className="size-3.5 text-body" strokeWidth={1.5} aria-hidden />
              </RSelect.ItemIndicator>
            </RSelect.Item>
          ))}
        </RSelect.Viewport>
        {footer}
      </RSelect.Content>
    </RSelect.Portal>
  );
}

/** Header timezone picker: "🌐 Asia/Kolkata (IST) ⌄". */
export function TimezoneSelect({
  value,
  options,
  onChange,
  triggerLabel,
}: {
  value: string;
  options: Option<string>[];
  onChange: (v: string) => void;
  triggerLabel: string;
}) {
  return (
    <RSelect.Root value={value} onValueChange={onChange}>
      <RSelect.Trigger
        aria-label="Timezone"
        className="flex h-9 min-w-0 items-center gap-2.5 rounded-[10px] border border-line bg-white pr-3.5 pl-4 text-[13.5px] leading-5 text-heading transition-colors hover:bg-soft"
      >
        <Globe className="size-3.5 shrink-0 text-heading" strokeWidth={1.5} aria-hidden />
        <span className="truncate">{triggerLabel}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
      </RSelect.Trigger>
      <SelectMenu options={options} className="min-w-[280px]" />
    </RSelect.Root>
  );
}

/* ------------------------------------------------------------------ dialogs */

export function Modal({
  open,
  onOpenChange,
  children,
  className,
  labelledBy,
  describedBy,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  describedBy?: string;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-fade-in fixed inset-0 z-50 bg-[#18171d]/45" />
        <Dialog.Content
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          className={cn(
            "animate-pop-in fixed z-50 bg-white font-inter shadow-pop outline-none",
            "inset-x-0 bottom-0 max-h-[100dvh] overflow-y-auto rounded-t-2xl",
            "sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:-translate-x-1/2 sm:rounded-2xl",
            className,
          )}
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export { Dialog };

/** C41 / C42: "Save changes to …?" with Discard / Save / tertiary. */
export function UnsavedDialog({
  open,
  title,
  body,
  saveLabel,
  stayLabel,
  saving,
  onDiscard,
  onSave,
  onStay,
}: {
  open: boolean;
  title: string;
  body: string;
  saveLabel: string;
  stayLabel: string;
  saving: boolean;
  onDiscard: () => void;
  onSave: () => void;
  onStay: () => void;
}) {
  return (
    <Modal
      open={open}
      onOpenChange={(v) => !v && onStay()}
      labelledBy="unsaved-title"
      describedBy="unsaved-body"
      className="p-6 sm:top-1/2 sm:-translate-y-1/2 sm:w-[440px] sm:max-w-[calc(100vw-32px)] max-sm:pb-8"
    >
      <Dialog.Title id="unsaved-title" className="text-lg leading-6 font-semibold text-ink">
        {title}
      </Dialog.Title>
      <Dialog.Description id="unsaved-body" className="mt-[11px] text-sm leading-[21px] text-body">
        {body}
      </Dialog.Description>
      <div className="mt-[15px] flex flex-col-reverse gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onDiscard}
          disabled={saving}
          className="h-[42px] flex-1 rounded-[10px] border border-line bg-white text-sm leading-5 font-semibold text-ink transition-colors hover:bg-soft"
        >
          Discard
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          aria-busy={saving || undefined}
          className={cn(
            "h-[40px] flex-1 rounded-[10px] text-sm leading-5 font-semibold text-white transition-colors sm:mt-px",
            saving ? "cursor-wait bg-heading" : "bg-ink hover:bg-[#2b2a31]",
          )}
        >
          {saving ? "Saving..." : saveLabel}
        </button>
      </div>
      <button
        type="button"
        onClick={onStay}
        className="mx-auto mt-[13px] block rounded px-2 text-[13px] leading-5 font-semibold text-ink hover:underline"
      >
        {stayLabel}
      </button>
    </Modal>
  );
}

/* ------------------------------------------------------------------ toast + booking pill */

/** Green confirmation toast, bottom centre; auto-dismisses after ~4s. */
export function Toast({ message, onDone }: { message: ReactNode | null; onDone: () => void }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 4000);
    return () => clearTimeout(t);
  }, [message, onDone]);
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-4 bottom-8 z-40 flex justify-center">
      {message ? (
        <div className="animate-toast-in flex min-h-[41px] items-center gap-2.5 rounded-[10px] bg-[#2e9260] px-4 py-2.5 font-inter text-[13px] leading-[17px] font-medium text-white shadow-[0_6px_20px_rgb(46_146_96_/_0.25)]">
          <Check className="size-3.5 shrink-0" strokeWidth={2} aria-hidden />
          <span>{message}</span>
        </div>
      ) : null}
    </div>
  );
}

/** Floating "Your booking page / creator.link/<username>" pill with Copy and Open. */
export function BookingPagePill({ username, hidden }: { username: string; hidden?: boolean }) {
  const [copied, setCopied] = useState(false);
  const display = `creator.link/${username}`;
  const url = `https://${display}`;
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard can be blocked (insecure origin / permissions); fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
  }
  if (hidden) return null;
  return (
    <div className="fixed inset-x-4 bottom-4 z-30 flex justify-center sm:inset-x-auto sm:right-[33px] sm:bottom-[25px]">
      <div className="flex h-[53px] w-full max-w-[360px] items-center gap-2.5 rounded-full border border-line bg-white pr-[7px] pl-4 font-inter shadow-[0_8px_24px_rgb(24_23_29_/_0.10)] sm:w-auto">
        <Globe className="size-3.5 shrink-0 text-heading" strokeWidth={1.5} aria-hidden />
        <div className="mr-auto min-w-0 sm:mr-0.5">
          <p className="text-[11px] leading-[14px] text-body">Your booking page</p>
          <p className="truncate text-[13px] leading-[17px] font-semibold text-ink">{display}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          className="h-[31px] shrink-0 rounded-full border border-line bg-white px-3.5 text-[13px] leading-4 font-semibold text-ink transition-colors hover:bg-soft"
        >
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="flex h-[30px] shrink-0 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[13px] leading-4 font-semibold text-white transition-colors hover:bg-[#2b2a31]"
        >
          <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden />
          Open
        </a>
      </div>
    </div>
  );
}
