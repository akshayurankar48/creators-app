"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Bell, CalendarDays, ChevronRight, Link2, Sparkles, Wallet } from "lucide-react";
import { cn } from "@/lib/cn";
import { callLabel } from "./bits";
import {
  JOIN_WINDOW_MIN,
  callPhase,
  dayLabel,
  firstName,
  initial,
  inr,
  pad2,
  startedAgo,
  timeOf,
  untilStart,
  type CallItem,
} from "./format";
import { useToast } from "./toast";

export const JOIN_TOAST = "Calls open in the video app (not part of this demo)";

/** Dark "Next call" card: later (C1) → join window (C48) → live (C50). */
export function NextCallCard({ call, now, tz }: { call: CallItem; now: number; tz: string }) {
  const toast = useToast();
  const phase = callPhase(call, now);
  const name = firstName(call.requesterName);
  const opensAt = timeOf(new Date(new Date(call.startsAt).getTime() - JOIN_WINDOW_MIN * 60_000).toISOString(), tz);
  const join = () => toast({ message: JOIN_TOAST, tone: "info" });
  return (
    <section aria-label="Next call" className="rounded-[16px] bg-ink px-5 pt-5 pb-[18px] text-white">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex h-[22px] items-center rounded-full bg-[#2e2d34] px-2.5 text-[11px] leading-none font-medium text-white/80">
          {phase === "live" ? "Live now" : "Next call"}
        </span>
        <span className="text-xs leading-4 font-medium text-white/80" aria-live="polite">
          {phase === "live" ? startedAgo(call.startsAt, now) : `in ${untilStart(call.startsAt, now)}`}
        </span>
      </div>
      <div className="mt-[14px] flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-[#2e2d34] text-[15px] font-semibold"
        >
          {initial(call.requesterName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] leading-5 font-semibold">{call.requesterName}</p>
          <p className="mt-1 text-xs leading-4 text-white/70">
            {dayLabel(call.startsAt, now, tz)} · {timeOf(call.startsAt, tz)} · {callLabel(call.callType)} · {call.durationMin} min
          </p>
        </div>
      </div>
      {phase === "later" ? (
        <p className="mt-[14px] grid h-[33px] place-items-center rounded-[8px] bg-[#2e2d34] text-[13px] leading-4 font-medium text-white/80">
          Opens at {opensAt}
        </p>
      ) : (
        <button
          type="button"
          onClick={join}
          className={cn(
            "mt-[14px] h-[33px] w-full rounded-[8px] text-[13px] leading-4 font-semibold transition-colors duration-150",
            phase === "live" ? "bg-[#d94848] text-white hover:bg-[#c43d3d]" : "bg-white text-ink hover:bg-white/90",
          )}
        >
          {phase === "live" ? "Join now" : "Join call"}
        </button>
      )}
      <p className="mt-[14px] text-[11px] leading-4 text-white/55">
        {phase === "live"
          ? `${name} is waiting for you.`
          : phase === "join"
            ? `Check your camera and mic in the lobby before ${name} joins.`
            : "You can join 10 minutes before the call."}
      </p>
    </section>
  );
}

/** Static AI agent summary (C1). */
export function AiAgentCard() {
  return (
    <section className="flex items-center gap-3 rounded-[14px] border border-line bg-white py-3 pr-5 pl-[17px]">
      <Sparkles className="size-[15px] shrink-0 text-heading" strokeWidth={1.5} aria-hidden />
      <p className="min-w-0 flex-1 text-[13px] leading-[17px] font-medium text-heading">
        Your AI agent spoke with 2 brands — Zomato and Lenskart
      </p>
      <Link
        href="/dashboard/brands"
        className="flex shrink-0 items-center gap-2 rounded-md text-[13px] leading-5 font-semibold text-ink hover:underline"
      >
        View all
        <ChevronRight className="size-3.5" strokeWidth={1.75} aria-hidden />
      </Link>
    </section>
  );
}

type TileStats = {
  pending: number;
  pendingFans: number;
  pendingBrands: number;
  upcomingWeek: number;
  nextLabel: string | null;
  earned: number;
  earnedMonth: string;
  change: number | null;
  prevMonth: string;
};

/** C32 right-column stat tiles. */
export function StatTiles({ s }: { s: TileStats }) {
  const tile = "rounded-[14px] border border-line bg-white px-[13px] pt-[13px] pb-4";
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4">
        <section className={tile}>
          <h3 className="flex items-start gap-2 text-[13px] leading-[17px] font-medium text-heading">
            <Bell className="mt-0.5 size-3.5 shrink-0 text-body" strokeWidth={1.5} aria-hidden />
            Needs your response
          </h3>
          <p className="mt-3 text-2xl leading-7 font-semibold text-ink">{pad2(s.pending)}</p>
          <p className="mt-2 text-xs leading-4 text-muted">
            {s.pendingFans} from fans · {s.pendingBrands} from brands
          </p>
        </section>
        <section className={tile}>
          <h3 className="flex items-start gap-2 text-[13px] leading-[17px] font-medium text-heading">
            <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-body" strokeWidth={1.5} aria-hidden />
            Upcoming this week
          </h3>
          <p className="mt-3 text-2xl leading-7 font-semibold text-ink">{pad2(s.upcomingWeek)}</p>
          <p className="mt-2 text-xs leading-4 text-muted">{s.nextLabel ? `Next: ${s.nextLabel}` : "No calls this week"}</p>
        </section>
      </div>
      <section className="rounded-[14px] border border-line bg-white px-5 pt-5 pb-[18px]">
        <h3 className="flex items-center gap-2 text-[13px] leading-[17px] font-medium text-heading">
          <Wallet className="size-3.5 shrink-0 text-body" strokeWidth={1.5} aria-hidden />
          Earned from calls · {s.earnedMonth}
        </h3>
        <p className="mt-2.5 text-[26px] leading-8 font-semibold text-ink">{inr(s.earned)}</p>
        {s.change !== null ? (
          <p className="mt-2 text-xs leading-4 text-muted">
            {s.change >= 0 ? "+" : ""}
            {s.change}% vs {s.prevMonth}
          </p>
        ) : null}
      </section>
    </div>
  );
}

/** "Your booking link" (C36). */
export function BookingLinkCard({ username }: { username: string }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const link = `creator.link/${username}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
      setCopied(true);
      toast({ message: "Booking link copied" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ message: "Couldn’t copy. Select the link and copy it manually.", tone: "error" });
    }
  };
  return (
    <section className="rounded-[14px] border border-line bg-white p-5">
      <h3 className="text-sm leading-5 font-semibold text-ink">Your booking link</h3>
      <p className="mt-2.5 text-[11px] leading-[17px] text-body">
        One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and tell us who
        they are when booking.
      </p>
      <div className="mt-3 flex h-[46px] items-center gap-2 rounded-[10px] bg-[#f5f6f9] pr-[5px] pl-3.5">
        <Link2 className="size-3.5 shrink-0 text-body" strokeWidth={1.5} aria-hidden />
        <span className="min-w-0 flex-1 truncate text-[13px] leading-4 font-medium text-heading">{link}</span>
        <button
          type="button"
          onClick={copy}
          className="h-9 shrink-0 rounded-[8px] border border-line bg-white px-3.5 text-[13px] leading-4 font-semibold text-ink hover:bg-soft"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <button
        type="button"
        onClick={() => toast({ message: "The public booking page isn’t part of this demo", tone: "info" })}
        className="mt-3.5 flex items-center gap-1.5 rounded-md text-xs leading-4 font-medium text-heading hover:underline"
      >
        <ArrowUpRight className="size-3" strokeWidth={1.75} aria-hidden />
        Preview booking page
      </button>
    </section>
  );
}
