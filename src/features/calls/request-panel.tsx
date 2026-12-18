"use client";

import { Dialog } from "radix-ui";
import { CalendarDays, Clock, Video, Wallet, X } from "lucide-react";
import type { ReactNode } from "react";
import { Chip } from "./bits";
import { conflictText, firstName, initial, inr, respondIn, tzAbbr, whenLong, type CallItem } from "./format";

type Props = {
  item: CallItem | null;
  conflicts: number;
  now: number;
  tz: string;
  busy?: boolean;
  onClose: () => void;
  onDecline: () => void;
  onAccept: () => void;
  onCancelCall: () => void;
};

function Row({ icon, label, value, note }: { icon: ReactNode; label: string; value: string; note?: string | null }) {
  return (
    <div className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#f5f6f9] text-heading" aria-hidden>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[13px] leading-4 text-body">{label}</p>
        <p className="text-base leading-5 font-semibold text-ink">{value}</p>
        {note ? <p className="mt-0.5 text-xs leading-[17px] text-subtle">{note}</p> : null}
      </div>
    </div>
  );
}

/** Request details side panel (C23). Opened with `?request=<id>`. */
export function RequestPanel({ item, conflicts, now, tz, busy, onClose, onDecline, onAccept, onCancelCall }: Props) {
  const open = Boolean(item);
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-fade-in fixed inset-0 z-40 bg-black/20" />
        <Dialog.Content
          aria-describedby={undefined}
          className="animate-slide-in-right fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-white shadow-pop outline-none sm:w-[500px] sm:rounded-l-[16px]"
        >
          {item ? <PanelBody item={item} conflicts={conflicts} now={now} tz={tz} /> : null}
          {item ? (
            <div className="mx-7 flex justify-end gap-2.5 border-t border-line pt-4 pb-7">
              {item.status === "pending" ? (
                <>
                  <button
                    type="button"
                    onClick={onDecline}
                    disabled={busy}
                    className="h-[42px] rounded-[10px] border border-[#d94848] bg-white px-[18px] text-sm leading-5 font-semibold text-[#d94848] hover:bg-danger-soft disabled:opacity-60"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    onClick={onAccept}
                    disabled={busy}
                    className="h-[42px] rounded-[10px] bg-ink px-[18px] text-sm leading-5 font-semibold text-white hover:bg-[#2b2a31] disabled:opacity-60"
                  >
                    Accept
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onCancelCall}
                  className="h-[42px] rounded-[10px] border border-[#d94848] bg-white px-[18px] text-sm leading-5 font-semibold text-[#d94848] hover:bg-danger-soft"
                >
                  Cancel call
                </button>
              )}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function PanelBody({ item, conflicts, now, tz }: { item: CallItem; conflicts: number; now: number; tz: string }) {
  const name = firstName(item.requesterName);
  const due = item.status === "pending" ? respondIn(item.respondBy, now) : null;
  const since = item.fanSince ? (item.requesterKind === "brand" ? `Brand since ${item.fanSince}` : `Fan since ${item.fanSince}`) : null;
  const pending = item.status === "pending";
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-7 pt-7">
      <div className="flex items-start gap-3.5 border-b border-line pb-5">
        <span
          aria-hidden
          className="grid size-[52px] shrink-0 place-items-center rounded-full bg-[#f5f6f9] text-xl font-semibold text-heading"
        >
          {initial(item.requesterName)}
        </span>
        <div className="min-w-0 flex-1">
          <Dialog.Title className="text-xl leading-6 font-semibold text-ink">{item.requesterName}</Dialog.Title>
          <p className="mt-[3px] text-sm leading-5 text-body">{[`@${item.requesterHandle}`, since].filter(Boolean).join(" · ")}</p>
          <div className="mt-[3px] flex flex-wrap gap-2">
            {item.requesterNote ? <Chip>{item.requesterNote}</Chip> : null}
            {due ? (
              <Chip tone="amber">
                <Clock className="size-3" strokeWidth={1.75} aria-hidden />
                {due}
              </Chip>
            ) : null}
          </div>
        </div>
        <Dialog.Close
          className="-mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-md text-heading hover:bg-soft"
          aria-label="Close"
        >
          <X className="size-[18px]" strokeWidth={1.5} aria-hidden />
        </Dialog.Close>
      </div>

      <div className="flex flex-col gap-[14px] pt-[21px]">
        <Row
          icon={<Video className="size-4" strokeWidth={1.5} />}
          label="Call"
          value={`${item.callType === "video" ? "Video call" : "Voice call"} · ${item.durationMin} min`}
        />
        <Row
          icon={<CalendarDays className="size-4" strokeWidth={1.5} />}
          label="When"
          value={`${whenLong(item.startsAt, item.durationMin, tz)} ${tzAbbr(tz, new Date(item.startsAt).getTime())}`}
          note={pending && conflicts > 0 ? conflictText(conflicts, "—") : null}
        />
        <Row
          icon={<Wallet className="size-4" strokeWidth={1.5} />}
          label="Payment"
          value={`${inr(item.priceInr)} paid`}
          note={pending ? `Held safely until you accept. Refunded to ${name} automatically if you decline.` : null}
        />
      </div>

      {item.message ? (
        <div className="mt-5 mb-7 rounded-[12px] bg-[#f5f6f9] px-4 py-3.5">
          <p className="text-[13px] leading-4 font-medium text-body">Message from {name}</p>
          <p className="mt-1.5 text-sm leading-[21px] text-heading">“{item.message}”</p>
        </div>
      ) : null}
    </div>
  );
}
