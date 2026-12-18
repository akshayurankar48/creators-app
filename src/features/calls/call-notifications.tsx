"use client";

import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Video, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { callLabel } from "./bits";
import { callPhase, firstName, initial, untilStart, type CallItem } from "./format";
import { JOIN_TOAST } from "./side-cards";
import { useToast } from "./toast";
import { useNow } from "./use-now";

const KEY = "creators.call-notice";
const SNOOZE_MS = 5 * 60_000;

function readStore(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Record<string, number>;
  } catch {
    return {};
  }
}

function writeStore(next: Record<string, number>) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode: dismissal lasts until reload, which is fine.
  }
}

const noop = () => () => {};

/**
 * Call reminder (C51, 10 min before) and live notice (C51b), top-right on every signed-in page.
 * Not shown on /bookings, where the Next call card already carries the same actions (C48/C50).
 */
export function CallNotifications({ call, serverNow }: { call: CallItem | null; serverNow: number }) {
  const now = useNow(serverNow);
  const pathname = usePathname();
  const toast = useToast();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  // Hidden-until timestamps keyed by `${id}:${phase}`, mirrored to sessionStorage.
  const [hidden, setHidden] = useState<Record<string, number> | null>(null);

  if (!mounted || !call || pathname.startsWith("/bookings")) return null;
  const phase = callPhase(call, now);
  if (phase !== "join" && phase !== "live") return null;
  const key = `${call.id}:${phase}`;
  const store = hidden ?? readStore();
  if ((store[key] ?? 0) > now) return null;

  const hide = (until: number) => {
    const next = { ...store, [key]: until };
    writeStore(next);
    setHidden(next);
  };
  const dismiss = () => hide(Number.MAX_SAFE_INTEGER);
  const name = firstName(call.requesterName);
  const live = phase === "live";
  const join = () => {
    toast({ message: JOIN_TOAST, tone: "info" });
    dismiss();
  };

  return (
    <div
      role="alert"
      className="animate-slide-in-right fixed top-4 right-4 left-4 z-50 rounded-[16px] border border-line bg-white px-4 pt-4 pb-4 shadow-[0_8px_28px_rgb(24_23_29/0.12)] sm:left-auto sm:w-[358px] lg:top-[25px] lg:right-[25px]"
    >
      <div className="flex items-start gap-3">
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f5f6f9] text-[15px] font-semibold text-heading">
          {initial(call.requesterName)}
        </span>
        <div className="min-w-0 flex-1 pt-px">
          <p
            className={cn(
              "flex items-center gap-1.5 text-[11px] leading-[14px] font-medium tracking-[0.02em] uppercase",
              live ? "text-danger" : "text-body",
            )}
          >
            {live ? <span className="size-1.5 rounded-full bg-danger" aria-hidden /> : null}
            {live ? "Live now" : `Starts in ${untilStart(call.startsAt, now)}`}
          </p>
          <p className="mt-[3px] text-[15px] leading-5 font-semibold text-ink">
            {live ? `${name} is waiting — your call has started` : `Your call with ${name} is coming up`}
          </p>
          <p className="mt-0.5 text-xs leading-4 text-body">
            {call.requesterName} · {callLabel(call.callType)} · {call.durationMin} min
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          className="-mt-1 -mr-1 grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink"
        >
          <X className="size-4" strokeWidth={1.5} aria-hidden />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={live ? dismiss : () => hide(Date.now() + SNOOZE_MS)}
          className="h-[34px] rounded-[8px] border border-line bg-white text-[13px] leading-4 font-semibold text-ink hover:bg-soft"
        >
          {live ? "Dismiss" : "Remind me in 5 min"}
        </button>
        <button
          type="button"
          onClick={join}
          className={cn(
            "flex h-[34px] items-center justify-center gap-2 rounded-[8px] text-[13px] leading-4 font-semibold text-white",
            live ? "bg-[#d94848] hover:bg-[#c43d3d]" : "bg-ink hover:bg-[#2b2a31]",
          )}
        >
          <Video className="size-3.5" strokeWidth={1.75} aria-hidden />
          {live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </div>
  );
}
