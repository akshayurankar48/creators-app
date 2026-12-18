"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { CalendarDays, ChevronRight, Radio, TrendingUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { acceptRequest, cancelAllUpcoming, cancelCall, declineRequest, undoDecline } from "./actions";
import { SectionLabel } from "./bits";
import { ConfirmDialog } from "./confirm-dialog";
import { DeclineDialog, type DeclineInput } from "./decline-dialog";
import {
  callStats,
  conflictsFor,
  count,
  dayLabel,
  earnings,
  endsAtMs,
  firstName,
  inr,
  pendingRequests,
  timeOf,
  upcomingCalls,
  upcomingThisWeek,
  type CallItem,
  type RequesterKind,
} from "./format";
import { RequestCard } from "./request-card";
import { RequestPanel } from "./request-panel";
import { AiAgentCard, BookingLinkCard, JOIN_TOAST, NextCallCard, StatTiles } from "./side-cards";
import { useToast } from "./toast";
import { UpcomingList } from "./upcoming-list";
import { useNow } from "./use-now";

type Props = { items: CallItem[]; tz: string; serverNow: number; username: string };

type Change =
  | { type: "accept"; id: string; at: string }
  | { type: "decline"; id: string }
  | { type: "restore"; item: CallItem }
  | { type: "cancel"; id: string }
  | { type: "cancelAll"; now: number };

function reduce(state: CallItem[], c: Change): CallItem[] {
  switch (c.type) {
    case "accept": {
      const target = state.find((i) => i.id === c.id);
      if (!target) return state;
      const clash = new Set(conflictsFor(target, state).map((i) => i.id));
      return state
        .filter((i) => !clash.has(i.id))
        .map((i) => (i.id === c.id ? { ...i, status: "accepted" as const, decidedAt: c.at } : i));
    }
    case "decline":
    case "cancel":
      return state.filter((i) => i.id !== c.id);
    case "restore":
      return state.some((i) => i.id === c.item.id) ? state : [...state, { ...c.item, status: "pending" as const }];
    case "cancelAll":
      return state.filter((i) => !(i.status === "accepted" && new Date(i.startsAt).getTime() > c.now));
  }
}

const statLabelCls = "text-[13px] leading-[17px] text-[#757575] sm:text-[15px] sm:leading-[19px]";

function StatCard({ label, value, delta }: { label: string; value: string; delta: number }) {
  return (
    <section className="rounded-[10px] border border-[#ededed] bg-white p-2.5 pb-[17px]">
      <div className="rounded-[6px] bg-[#f5f5f5] px-1.5 pt-1.5 pb-[13px]">
        <h3 className={cn("flex items-center gap-1.5", statLabelCls)}>
          <span className="grid size-[19px] shrink-0 place-items-center rounded-[5px] bg-[#e5deeb] text-[#69408a]" aria-hidden>
            <Radio className="size-3" strokeWidth={1.75} />
          </span>
          {label}
        </h3>
        <p className="mt-0.5 pl-6 text-xl leading-6 font-semibold text-black">{value}</p>
      </div>
      <p className="mt-3 flex items-center gap-1.5 pl-[3px] text-[13px] leading-5 text-[#929292] sm:mt-[21px] sm:gap-2 sm:text-base">
        <TrendingUp className="size-[15px] shrink-0 text-success" strokeWidth={1.75} aria-hidden />
        <span>
          <span className="text-success">+{count(delta)}</span> from last week
        </span>
      </p>
    </section>
  );
}

export function BookingsView({ items, tz, serverNow, username }: Props) {
  const now = useNow(serverNow);
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [optimistic, apply] = useOptimistic(items, reduce);
  const [busy, startTransition] = useTransition();
  const [kind, setKind] = useState<RequesterKind>("fan");
  const [declining, setDeclining] = useState<CallItem | null>(null);
  const [cancelling, setCancelling] = useState<CallItem | null>(null);
  const [cancelAllOpen, setCancelAllOpen] = useState(false);

  const pending = useMemo(() => pendingRequests(optimistic, now), [optimistic, now]);
  const shown = pending.filter((r) => r.requesterKind === kind);
  const allUpcoming = useMemo(() => upcomingCalls(optimistic, now), [optimistic, now]);
  // The Brands | Fans toggle filters both lists; the Next call card always shows the very next call.
  const upcoming = allUpcoming.filter((c) => c.requesterKind === kind);
  const future = allUpcoming.filter((c) => new Date(c.startsAt).getTime() > now);
  const next = allUpcoming[0] ?? null;
  const stats = useMemo(() => callStats(optimistic, now), [optimistic, now]);
  const earned = useMemo(() => earnings(optimistic, now, tz), [optimistic, now, tz]);
  const week = upcomingThisWeek(optimistic, now);

  const openId = params.get("request");
  const panelItem = openId ? (optimistic.find((i) => i.id === openId && endsAtMs(i) > now) ?? null) : null;
  const conflictsOf = (i: CallItem) => conflictsFor(i, pending).length;

  const openPanel = (id: string) => router.push(`/bookings?request=${id}`, { scroll: false });
  const closePanel = () => router.replace("/bookings", { scroll: false });

  const accept = (item: CallItem) => {
    if (openId) closePanel();
    startTransition(async () => {
      apply({ type: "accept", id: item.id, at: new Date().toISOString() });
      const res = await acceptRequest(item.id);
      if (!res.ok) {
        toast({ message: res.error, tone: "error" });
        return;
      }
      toast({
        message:
          res.released > 0
            ? `Request accepted · ${res.released} other request${res.released === 1 ? "" : "s"} for this time declined`
            : `Request accepted · ${firstName(res.name)} is booked for ${dayLabel(item.startsAt, Date.now(), tz)}, ${timeOf(item.startsAt, tz)}`,
      });
    });
  };

  const undo = (item: CallItem) =>
    startTransition(async () => {
      apply({ type: "restore", item });
      const res = await undoDecline(item.id);
      toast(res.ok ? { message: "Request restored" } : { message: res.error, tone: "error" });
    });

  const decline = (item: CallItem, input: DeclineInput) => {
    setDeclining(null);
    if (openId) closePanel();
    startTransition(async () => {
      apply({ type: "decline", id: item.id });
      const res = await declineRequest({ bookingId: item.id, ...input });
      if (!res.ok) {
        toast({ message: res.error, tone: "error" });
        return;
      }
      toast({
        message: `Request declined · ${firstName(res.name)} is refunded ${inr(res.priceInr)}`,
        action: { label: "Undo", onClick: () => undo(item) },
      });
    });
  };

  const cancelOne = (item: CallItem) => {
    setCancelling(null);
    if (openId) closePanel();
    startTransition(async () => {
      apply({ type: "cancel", id: item.id });
      const res = await cancelCall(item.id);
      toast(
        res.ok
          ? { message: `Call cancelled · ${firstName(res.name)} is refunded ${inr(res.priceInr)}` }
          : { message: res.error, tone: "error" },
      );
    });
  };

  const cancelAll = () => {
    setCancelAllOpen(false);
    startTransition(async () => {
      apply({ type: "cancelAll", now: Date.now() });
      const res = await cancelAllUpcoming();
      toast(
        res.ok
          ? { message: `${res.count} upcoming call${res.count === 1 ? "" : "s"} cancelled · everyone is refunded` }
          : { message: res.error, tone: "error" },
      );
    });
  };

  const join = () => toast({ message: JOIN_TOAST, tone: "info" });
  const nextWeek = week[0];

  return (
    <div className="px-4 pt-6 pb-16 sm:px-8 lg:pt-8 lg:pr-10 lg:pl-[34px]">
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-2xl leading-8 font-semibold text-ink">Bookings</h1>
          <p className="mt-1 text-sm leading-5 text-body">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 sm:mt-1.5">
          <Link
            href="/bookings/availability"
            className="flex h-[42px] items-center gap-2.5 rounded-[10px] border border-line bg-white px-[19px] text-sm leading-5 font-semibold text-ink transition-colors duration-150 hover:bg-soft"
          >
            <CalendarDays className="size-3.5" strokeWidth={1.75} aria-hidden />
            Manage availability &amp; Pricing
          </Link>
        </div>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-[31px] sm:gap-[23px] xl:mr-[7px] xl:grid-cols-4">
        <StatCard label="Total live streams" value="1,000" delta={12} />
        <StatCard label="Total video calls" value={count(stats.video.total)} delta={stats.video.lastWeek} />
        <StatCard label="Total audio calls" value={count(stats.voice.total)} delta={stats.voice.lastWeek} />
        <StatCard label="Total bookings" value={count(stats.total.total)} delta={stats.total.lastWeek} />
      </div>
      <hr className="mt-[23px] border-line xl:mr-[7px]" />

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div
              role="radiogroup"
              aria-label="Show requests from"
              className="flex h-11 rounded-[12px] border border-line bg-white p-[3px]"
            >
              {(["brand", "fan"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={kind === k}
                  onClick={() => setKind(k)}
                  className={cn(
                    "h-full rounded-[9px] px-[18px] text-sm leading-5 font-medium transition-colors duration-150",
                    kind === k ? "bg-ink font-semibold text-white" : "text-body hover:text-ink",
                  )}
                >
                  {k === "brand" ? "Brands" : "Fans"}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => toast({ message: "Past calls aren’t part of this demo", tone: "info" })}
              className="mb-1 flex items-center gap-1.5 rounded-md text-sm leading-5 font-medium text-heading hover:text-ink"
            >
              Past calls
              <ChevronRight className="size-3.5" strokeWidth={1.75} aria-hidden />
            </button>
          </div>

          <section aria-labelledby="needs-response" className="mt-7">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <SectionLabel id="needs-response" count={shown.length}>
                Needs your response
              </SectionLabel>
              <p className="text-xs leading-4 text-subtle">Unanswered requests expire after 48h, or 2h before the call</p>
            </div>
            <div className="mt-3 flex flex-col gap-3">
              {shown.length === 0 ? (
                <p className="rounded-[14px] border border-dashed border-line px-5 py-8 text-center text-sm text-body">
                  No requests from {kind === "fan" ? "fans" : "brands"} right now.
                </p>
              ) : (
                shown.map((r) => (
                  <RequestCard
                    key={r.id}
                    item={r}
                    conflicts={conflictsOf(r)}
                    now={now}
                    tz={tz}
                    highlighted={r.id === openId}
                    busy={busy}
                    onView={() => openPanel(r.id)}
                    onDecline={() => setDeclining(r)}
                    onAccept={() => accept(r)}
                  />
                ))
              )}
            </div>
          </section>

          <section aria-labelledby="upcoming" className="mt-6">
            <SectionLabel id="upcoming" count={upcoming.length}>
              Upcoming
            </SectionLabel>
            <div className="mt-3">
              {upcoming.length === 0 ? (
                <p className="rounded-[14px] border border-dashed border-line px-5 py-8 text-center text-sm text-body">
                  No upcoming calls.
                </p>
              ) : (
                <UpcomingList
                  calls={upcoming}
                  now={now}
                  tz={tz}
                  onDetails={(c) => openPanel(c.id)}
                  onJoin={join}
                  onCancel={setCancelling}
                />
              )}
            </div>
            {future.length > 0 ? (
              <div className="mt-[46px] flex justify-center">
                <button
                  type="button"
                  onClick={() => setCancelAllOpen(true)}
                  className="h-[46px] rounded-[10px] bg-[#e5484d] px-[21px] text-sm leading-5 font-medium text-white transition-colors duration-150 hover:bg-[#d43c41]"
                >
                  Cancel all upcoming calls
                </button>
              </div>
            ) : null}
          </section>
        </div>

        <aside className="flex min-w-0 flex-col gap-4" aria-label="Summary">
          {next ? <NextCallCard call={next} now={now} tz={tz} /> : null}
          <AiAgentCard />
          <StatTiles
            s={{
              pending: pending.length,
              pendingFans: pending.filter((p) => p.requesterKind === "fan").length,
              pendingBrands: pending.filter((p) => p.requesterKind === "brand").length,
              upcomingWeek: week.length,
              nextLabel: nextWeek ? `${dayLabel(nextWeek.startsAt, now, tz)}, ${timeOf(nextWeek.startsAt, tz)}` : null,
              earned: earned.current,
              earnedMonth: earned.month,
              change: earned.change,
              prevMonth: earned.prevMonth,
            }}
          />
          <BookingLinkCard username={username} />
        </aside>
      </div>

      <RequestPanel
        item={panelItem}
        conflicts={panelItem ? conflictsOf(panelItem) : 0}
        now={now}
        tz={tz}
        busy={busy}
        onClose={closePanel}
        onDecline={() => panelItem && setDeclining(panelItem)}
        onAccept={() => panelItem && accept(panelItem)}
        onCancelCall={() => panelItem && setCancelling(panelItem)}
      />
      <DeclineDialog
        item={declining}
        tz={tz}
        onClose={() => setDeclining(null)}
        onConfirm={(input) => declining && decline(declining, input)}
      />
      <ConfirmDialog
        open={Boolean(cancelling)}
        title={cancelling ? `Cancel your call with ${firstName(cancelling.requesterName)}?` : ""}
        body={cancelling ? `${firstName(cancelling.requesterName)} is refunded ${inr(cancelling.priceInr)} automatically.` : ""}
        confirmLabel="Cancel call"
        cancelLabel="Keep call"
        onCancel={() => setCancelling(null)}
        onConfirm={() => cancelling && cancelOne(cancelling)}
      />
      <ConfirmDialog
        open={cancelAllOpen}
        title={`Cancel all ${future.length} upcoming call${future.length === 1 ? "" : "s"}?`}
        body="Everyone booked is refunded automatically. This can’t be undone."
        confirmLabel="Cancel all calls"
        cancelLabel="Keep calls"
        onCancel={() => setCancelAllOpen(false)}
        onConfirm={cancelAll}
      />
    </div>
  );
}
