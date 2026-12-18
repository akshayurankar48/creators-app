"use client";

import { DropdownMenu } from "radix-ui";
import { Clock, Ellipsis, Video } from "lucide-react";
import { cn } from "@/lib/cn";
import { CallTypeIcon, LetterAvatar, callLabel } from "./bits";
import { callPhase, dateTile, inr, timeRange, untilStart, type CallItem } from "./format";

type Props = {
  calls: CallItem[];
  now: number;
  tz: string;
  onDetails: (c: CallItem) => void;
  onJoin: () => void;
  onCancel: (c: CallItem) => void;
};

const DAY = 24 * 3600_000;

function RowStatus({ call, now, onDetails, onJoin }: { call: CallItem; now: number; onDetails: () => void; onJoin: () => void }) {
  const phase = callPhase(call, now);
  if (phase === "live")
    return (
      <>
        <span className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-danger-soft px-2.5 text-xs leading-4 font-medium text-danger">
          <span className="size-1.5 rounded-full bg-danger" aria-hidden />
          Live
        </span>
        <button
          type="button"
          onClick={onJoin}
          className="flex h-[33px] items-center gap-2 rounded-[8px] bg-[#d94848] px-3.5 text-sm leading-5 font-medium text-white hover:bg-[#c43d3d]"
        >
          <Video className="size-3.5" strokeWidth={1.75} aria-hidden />
          Join now
        </button>
      </>
    );
  if (phase === "join")
    return (
      <>
        <span className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-[#e8f7ee] px-2.5 text-xs leading-4 font-medium text-[#1a9e58]">
          <Clock className="size-3" strokeWidth={1.75} aria-hidden />
          Starts in {untilStart(call.startsAt, now)}
        </span>
        <button
          type="button"
          onClick={onJoin}
          className="flex h-[33px] items-center gap-2 rounded-[8px] bg-ink px-3.5 text-sm leading-5 font-medium text-white hover:bg-[#2b2a31]"
        >
          <Video className="size-3.5" strokeWidth={1.75} aria-hidden />
          Join
        </button>
      </>
    );
  if (new Date(call.startsAt).getTime() - now < DAY)
    return (
      <span className="flex items-center gap-2 pr-[11px] text-xs leading-4 font-medium text-heading">
        <Clock className="size-2.5" strokeWidth={2} aria-hidden />
        Starts in {untilStart(call.startsAt, now)}
      </span>
    );
  return (
    <button
      type="button"
      onClick={onDetails}
      className="h-9 rounded-[10px] border border-line bg-white px-[14px] text-sm leading-5 font-semibold text-ink hover:bg-soft"
    >
      Details
    </button>
  );
}

/** "Upcoming" list (C1, C48 join window, C49 ⋯ menu, C50 live). */
export function UpcomingList({ calls, now, tz, onDetails, onJoin, onCancel }: Props) {
  return (
    <ul className="overflow-hidden rounded-[14px] border border-line bg-white">
      {calls.map((c) => {
        const tile = dateTile(c.startsAt, now, tz);
        return (
          <li
            key={c.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line py-4 pr-[22px] pl-5 last:border-b-0 sm:flex-nowrap"
          >
            <div
              className={cn(
                "grid size-[54px] shrink-0 place-content-center rounded-[10px] text-center",
                tile.today ? "bg-ink text-white" : "bg-[#f5f6f9] text-ink",
              )}
              aria-hidden
            >
              <span className={cn("text-[10px] leading-3 font-medium tracking-[0.02em]", tile.today ? "text-white/80" : "text-muted")}>
                {tile.top}
              </span>
              <span className="mt-1.5 text-xl leading-[20px] font-semibold">{tile.day}</span>
            </div>
            <div className="flex min-w-[calc(100%-70px)] flex-1 gap-2 pt-px sm:min-w-0">
              <LetterAvatar name={c.requesterName} />
              <div className="min-w-0">
                <h3 className="text-sm leading-5 font-semibold text-ink">{c.requesterName}</h3>
                <p className="mt-0.5 flex items-center gap-2 text-[13px] leading-5 text-body">
                  <CallTypeIcon type={c.callType} className="size-[13px]" />
                  <span className="min-w-0">
                    <span className="sr-only">{tile.today ? "Today" : tile.top} {tile.day}, </span>
                    {timeRange(c.startsAt, c.durationMin, tz)} · {callLabel(c.callType)} · {c.durationMin} min · {inr(c.priceInr)}
                  </span>
                </p>
              </div>
            </div>
            <div className="ml-auto flex w-full shrink-0 items-center justify-end gap-4 sm:w-auto">
              <div className="flex items-center gap-4">
                <RowStatus call={c} now={now} onDetails={() => onDetails(c)} onJoin={onJoin} />
              </div>
              <DropdownMenu.Root modal={false}>
                <DropdownMenu.Trigger
                  className="grid size-8 place-items-center rounded-md text-heading hover:bg-soft data-[state=open]:bg-soft"
                  aria-label={`More actions for your call with ${c.requesterName}`}
                >
                  <Ellipsis className="size-4" strokeWidth={1.75} aria-hidden />
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={6}
                    className="animate-pop-in z-50 min-w-[168px] rounded-[10px] border border-line bg-white p-1 shadow-pop"
                  >
                    <DropdownMenu.Item
                      onSelect={() => onDetails(c)}
                      className="flex h-9 cursor-pointer items-center rounded-md px-3 text-sm text-heading outline-none data-[highlighted]:bg-soft"
                    >
                      View details
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                      onSelect={() => onCancel(c)}
                      className="flex h-9 cursor-pointer items-center rounded-md px-3 text-sm font-medium text-danger outline-none data-[highlighted]:bg-danger-soft"
                    >
                      Cancel call
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
