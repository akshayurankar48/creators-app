"use client";

import { CalendarDays, ChevronRight, Clock } from "lucide-react";
import { cn } from "@/lib/cn";
import { CallTypeIcon, Chip, LetterAvatar, callLabel } from "./bits";
import { conflictText, inr, respondIn, whenLong, type CallItem } from "./format";

type Props = {
  item: CallItem;
  conflicts: number;
  now: number;
  tz: string;
  highlighted?: boolean;
  busy?: boolean;
  onView: () => void;
  onDecline: () => void;
  onAccept: () => void;
};

/** "Needs your response" request card (C1, C23, C32). */
export function RequestCard({ item, conflicts, now, tz, highlighted, busy, onView, onDecline, onAccept }: Props) {
  const due = respondIn(item.respondBy, now);
  const meta = [`@${item.requesterHandle}`, item.requesterNote].filter((m): m is string => Boolean(m));
  return (
    <article
      aria-labelledby={`req-${item.id}`}
      className={cn(
        "rounded-[14px] border bg-white p-5 transition-colors duration-150",
        highlighted ? "border-ink shadow-[0_0_0_1px_var(--color-ink)]" : "border-line",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-[9px]">
          <LetterAvatar name={item.requesterName} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-[18px] gap-y-1">
              <h3 id={`req-${item.id}`} className="text-[15px] leading-6 font-semibold text-ink">
                {item.requesterName}
              </h3>
              <span className="flex items-center gap-1.5 text-[11px] leading-4 font-medium text-heading">
                <CallTypeIcon type={item.callType} />
                {callLabel(item.callType)} · {item.durationMin} min
              </span>
            </div>
            <p className="mt-px text-[13px] leading-5 text-muted">
              {/* Wrap only between segments, never inside "First-time booking". */}
              {meta.map((m, i) => (
                <span key={m} className="whitespace-nowrap">
                  {i > 0 ? " · " : ""}
                  {m}
                </span>
              ))}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <p className="text-base leading-6 font-semibold text-ink">{inr(item.priceInr)}</p>
          {due ? (
            <Chip tone="amber">
              <Clock className="size-3" strokeWidth={1.75} aria-hidden />
              {due}
            </Chip>
          ) : null}
        </div>
      </div>

      <p className="mt-3 flex items-center gap-2 text-sm leading-5 text-heading">
        <CalendarDays className="size-3 shrink-0 text-body" strokeWidth={1.5} aria-hidden />
        {whenLong(item.startsAt, item.durationMin, tz)}
      </p>
      {conflicts > 0 ? (
        <p className="mt-[7px] inline-flex min-h-[22px] max-w-full items-center gap-2 rounded-md bg-[#f5f6f9] px-2.5 py-1 text-[11px] leading-[14px] font-medium text-heading">
          <Clock className="size-3 shrink-0" strokeWidth={1.75} aria-hidden />
          {conflictText(conflicts)}
        </p>
      ) : null}
      {item.message ? <p className="mt-[7px] text-[13px] leading-5 text-body">&quot;{item.message}&quot;</p> : null}

      <div className="mt-[13px] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onView}
          className="-mx-1 flex items-center gap-1.5 rounded-md px-1 text-sm leading-5 font-medium text-heading hover:text-ink"
        >
          View details
          <ChevronRight className="size-3.5" strokeWidth={1.75} aria-hidden />
        </button>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onDecline}
            disabled={busy}
            className="h-[35px] rounded-[10px] border border-line bg-white px-[14px] text-sm leading-5 font-semibold text-ink transition-colors duration-150 hover:bg-soft disabled:opacity-60"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            disabled={busy}
            className="h-[35px] rounded-[10px] bg-ink px-[14px] text-sm leading-5 font-semibold text-white transition-colors duration-150 hover:bg-[#2b2a31] disabled:opacity-60"
          >
            Accept
          </button>
        </div>
      </div>
    </article>
  );
}
