"use client";

import { Checkbox, Dialog, RadioGroup } from "radix-ui";
import { Check, Wallet, X } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { DECLINE_REASONS, type DeclineReason } from "./decline-reasons";
import { firstName, inr, timeOf, type CallItem } from "./format";
import { format } from "date-fns";
import { TZDate } from "@date-fns/tz";

export type DeclineInput = { reason: DeclineReason; message: string; sendBookingLink: boolean };

type Props = {
  item: CallItem | null;
  tz: string;
  onClose: () => void;
  onConfirm: (input: DeclineInput) => void;
};

const MAX = 300;

/** Decline modal (C36). */
export function DeclineDialog({ item, tz, onClose, onConfirm }: Props) {
  return (
    <Dialog.Root open={Boolean(item)} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-fade-in fixed inset-0 z-[55] bg-black/40" />
        <Dialog.Content className="animate-pop-in fixed inset-0 z-[56] flex flex-col overflow-y-auto bg-white p-6 outline-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[calc(100dvh-32px)] sm:w-[560px] sm:max-w-[calc(100vw-32px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[20px] sm:p-7">
          {/* Remount per request so the form resets. */}
          {item ? <DeclineForm key={item.id} item={item} tz={tz} onClose={onClose} onConfirm={onConfirm} /> : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DeclineForm({ item, tz, onClose, onConfirm }: Omit<Props, "item"> & { item: CallItem }) {
  const [reason, setReason] = useState<DeclineReason>(DECLINE_REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const ids = { msg: useId(), hint: useId(), count: useId(), reason: useId(), link: useId() };
  const name = firstName(item.requesterName);
  const when = `${format(new TZDate(new Date(item.startsAt).getTime(), tz), "EEE, MMM d")} · ${timeOf(item.startsAt, tz)}`;
  const kind = item.callType === "video" ? "Video" : "Voice";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onConfirm({ reason, message: message.trim(), sendBookingLink: sendLink });
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <Dialog.Title className="text-xl leading-6 font-semibold text-ink">Decline {name}’s request?</Dialog.Title>
          <Dialog.Description className="mt-[3px] text-sm leading-5 text-body">
            {when} · {kind} · {item.durationMin} min · {inr(item.priceInr)}
          </Dialog.Description>
        </div>
        <Dialog.Close
          type="button"
          className="-mr-1.5 mt-2 grid size-8 shrink-0 place-items-center rounded-md text-heading hover:bg-soft"
          aria-label="Close"
        >
          <X className="size-[18px]" strokeWidth={1.5} aria-hidden />
        </Dialog.Close>
      </div>

      <p id={ids.reason} className="mt-3.5 text-sm leading-5 font-medium text-heading">
        Reason
      </p>
      <RadioGroup.Root
        aria-labelledby={ids.reason}
        value={reason}
        onValueChange={(v) => setReason(v as DeclineReason)}
        className="mt-2 flex flex-wrap gap-2"
      >
        {DECLINE_REASONS.map((r) => (
          <RadioGroup.Item
            key={r}
            value={r}
            className={cn(
              "h-[33px] rounded-full border px-3 text-[13px] leading-5 transition-colors duration-150",
              r === reason ? "border-ink bg-ink text-white" : "border-line bg-white text-heading hover:bg-soft",
            )}
          >
            {r}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>

      <label htmlFor={ids.msg} className="mt-[15px] block text-sm leading-5 font-medium text-heading">
        Message for {name} <span className="ml-1 font-normal text-subtle">(optional)</span>
      </label>
      <p id={ids.hint} className="mt-1.5 text-xs leading-4 text-body">
        {name} will see this. A short note on why helps.
      </p>
      <div className="relative mt-1.5">
        <textarea
          id={ids.msg}
          value={message}
          maxLength={MAX}
          onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
          aria-describedby={`${ids.hint} ${ids.count}`}
          placeholder={`e.g. “So sorry ${name}, I’m travelling that day — would love to chat another time!”`}
          rows={3}
          className="block h-[91px] w-full resize-none rounded-[10px] border-2 border-ink bg-white px-[17px] pt-2.5 pb-6 text-[15px] leading-[21px] text-heading outline-none placeholder:text-subtle focus-visible:outline-none"
        />
        <span id={ids.count} className="pointer-events-none absolute right-4 bottom-2.5 text-xs leading-4 text-subtle">
          {message.length} / {MAX}
        </span>
      </div>

      <div className="mt-[17px] flex gap-2.5">
        <Checkbox.Root
          id={ids.link}
          checked={sendLink}
          onCheckedChange={(c) => setSendLink(c === true)}
          className="mt-px grid size-[18px] shrink-0 place-items-center rounded-[5px] border border-ink bg-white data-[state=checked]:bg-ink"
        >
          <Checkbox.Indicator>
            <Check className="size-3 text-white" strokeWidth={2.5} aria-hidden />
          </Checkbox.Indicator>
        </Checkbox.Root>
        <div>
          <label htmlFor={ids.link} className="block text-[15px] leading-5 font-medium text-heading">
            Send my booking link so {name} can pick another time
          </label>
          <p className="mt-px text-xs leading-4 text-body">They’ll see your open times for the next 30 days.</p>
        </div>
      </div>

      <p className="mt-[18px] flex items-center gap-2.5 rounded-[10px] bg-[#f5f6f9] px-3.5 py-2.5 text-xs leading-4 text-heading">
        <Wallet className="size-3.5 shrink-0 text-body" strokeWidth={1.5} aria-hidden />
        {name} gets {inr(item.priceInr)} back automatically. The slot opens up for others.
      </p>

      <div className="mt-[18px] flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="h-[42px] rounded-[10px] border border-line bg-white px-[18px] text-sm leading-5 font-semibold text-ink hover:bg-soft"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="h-[42px] rounded-[10px] bg-[#d94848] px-[18px] text-sm leading-5 font-semibold text-white hover:bg-[#c43d3d]"
        >
          Decline request
        </button>
      </div>
    </form>
  );
}
