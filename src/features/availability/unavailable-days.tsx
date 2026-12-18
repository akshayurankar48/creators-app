"use client";

import { useId, useState, useTransition } from "react";
import { addMonths, format, parseISO } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, TriangleAlert, X } from "lucide-react";
import { FieldError } from "@/components/ui/field-error";
import { cn } from "@/lib/cn";
import { addUnavailableDays, removeUnavailableDays } from "./actions";
import { Card, CardText, CardTitle, Dialog, Modal } from "./shared/ui";
import {
  alreadyUnavailableNote,
  blockedBy,
  callLine,
  compactRange,
  conflictingCalls,
  dayCount,
  inRange,
  monthGrid,
  nextSelection,
  rangeSummary,
  type BookedCall,
  type UnavailableRange,
} from "./unavailable";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function UnavailableDaysCard({
  ranges,
  calls,
  today,
  timezone,
}: {
  ranges: UnavailableRange[];
  calls: BookedCall[];
  today: string;
  timezone: string;
}) {
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const visible = ranges.filter((r) => !removing.includes(r.id));

  function remove(id: string) {
    setError(null);
    setRemoving((r) => [...r, id]);
    startTransition(async () => {
      const res = await removeUnavailableDays(id);
      if (!res.ok) {
        setRemoving((r) => r.filter((x) => x !== id));
        setError(res.error);
      }
    });
  }

  return (
    <Card aria-labelledby="unavailable-title" className="px-5 pt-[19px] pb-5">
      <CardTitle id="unavailable-title" className="text-[15px] leading-5">
        Unavailable days
      </CardTitle>
      <CardText className="mt-[11px] text-[11.5px] leading-4">
        No one can book you on these days. If your AI agent is on, it still takes brand calls.
      </CardText>
      {visible.length ? (
        <ul className="mt-[12px] flex flex-col gap-2">
          {visible.map((r) => {
            const c = compactRange(r);
            const n = dayCount(r);
            const title = r.note || `${n} ${n === 1 ? "day" : "days"}`;
            return (
              <li key={r.id} className="flex h-[54px] items-center gap-3.5 rounded-[10px] bg-canvas pr-3 pl-3.5">
                <div className="w-[42px] shrink-0 text-center">
                  <p className="text-[9.5px] leading-3 tracking-[0.04em] text-muted">{c.month}</p>
                  <p className="mt-px text-[15px] leading-5 font-semibold whitespace-nowrap text-ink">{c.days}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] leading-[17px] font-semibold text-ink">{title}</p>
                  <p className="text-xs leading-4 text-body">Unavailable all day</p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(r.id)}
                  aria-label={`Remove ${title}, ${c.monthTitle} ${c.days}`}
                  className="grid size-7 shrink-0 place-items-center rounded-md text-subtle transition-colors hover:bg-white hover:text-ink"
                >
                  <X className="size-3.5" strokeWidth={1.5} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      {error ? <FieldError className="mt-2">{error}</FieldError> : null}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-[13px] h-[35px] w-full rounded-[10px] border border-line bg-white text-[13px] leading-4 font-semibold text-ink transition-colors hover:bg-soft"
      >
        Add unavailable days
      </button>
      {open ? (
        <AddUnavailableDialog
          onClose={() => setOpen(false)}
          existing={visible}
          calls={calls}
          today={today}
          timezone={timezone}
        />
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------------------ C27 modal */

function AddUnavailableDialog({
  onClose,
  existing,
  calls,
  today,
  timezone,
}: {
  onClose: () => void;
  existing: UnavailableRange[];
  calls: BookedCall[];
  today: string;
  timezone: string;
}) {
  const todayDate = parseISO(today);
  const [month, setMonth] = useState(() => new Date(todayDate.getFullYear(), todayDate.getMonth(), 1));
  const [sel, setSel] = useState<{ start: string; end: string | null } | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const noteId = useId();

  const range = sel ? { start: sel.start, end: sel.end ?? sel.start } : null;
  const conflicts = range ? conflictingCalls(calls, range, timezone) : [];
  const grid = monthGrid(month.getFullYear(), month.getMonth());
  const monthKey = format(month, "yyyy-MM");
  const monthNotes = existing.filter(
    (r) => r.start.slice(0, 7) <= monthKey && r.end.slice(0, 7) >= monthKey,
  );
  const minMonth = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);
  const maxMonth = addMonths(minMonth, 12);

  function submit() {
    if (!range) return;
    setError(null);
    startTransition(async () => {
      const res = await addUnavailableDays({ start: range.start, end: range.end, note: note.trim() || undefined });
      if (res.ok) onClose();
      else setError(res.error);
    });
  }

  return (
    <Modal
      open
      onOpenChange={(v) => !v && !pending && onClose()}
      labelledBy="add-unavailable-title"
      describedBy="add-unavailable-desc"
      className="px-5 pt-6 pb-6 sm:top-[60px] sm:w-[560px] sm:max-w-[calc(100vw-32px)] sm:max-h-[calc(100dvh-80px)] sm:px-7 sm:pt-[27px] sm:pb-[30px]"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <Dialog.Title id="add-unavailable-title" className="text-xl leading-7 font-semibold text-ink">
            Add unavailable days
          </Dialog.Title>
          <Dialog.Description id="add-unavailable-desc" className="mt-px text-[13.5px] leading-5 text-body">
            Pick the days you’re not available. No one can book you on these days.
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label="Close"
          className="-mt-0.5 -mr-1.5 grid size-8 shrink-0 place-items-center rounded-md text-heading transition-colors hover:bg-soft"
        >
          <X className="size-[18px]" strokeWidth={1.5} aria-hidden />
        </Dialog.Close>
      </div>

      <div className="mt-4 rounded-xl border border-line px-2 pt-3 pb-[15px] sm:px-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Previous month"
            disabled={month <= minMonth}
            onClick={() => setMonth((m) => addMonths(m, -1))}
            className="grid size-7 place-items-center rounded-md text-body transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} aria-hidden />
          </button>
          <p aria-live="polite" className="text-[14.5px] leading-5 font-semibold text-ink">
            {format(month, "MMMM yyyy")}
          </p>
          <button
            type="button"
            aria-label="Next month"
            disabled={month >= maxMonth}
            onClick={() => setMonth((m) => addMonths(m, 1))}
            className="grid size-7 place-items-center rounded-md text-body transition-colors hover:bg-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="size-4" strokeWidth={1.5} aria-hidden />
          </button>
        </div>
        <div className="mt-[3px] grid grid-cols-7 text-center" role="row">
          {WEEKDAYS.map((w) => (
            <span key={w} role="columnheader" className="text-[11px] leading-4 text-muted">
              {w}
            </span>
          ))}
        </div>
        <div className="mt-[8px] grid grid-cols-7 gap-y-1.5">
          {grid.map((day, i) => {
            if (!day) return <span key={`blank-${i}`} aria-hidden />;
            const past = day < today;
            const blocked = blockedBy(day, existing);
            const disabled = past || !!blocked;
            const isStart = range?.start === day;
            const isEnd = range?.end === day;
            const inside = range ? inRange(day, range) : false;
            const edge = isStart || isEnd;
            return (
              <button
                key={day}
                type="button"
                disabled={disabled}
                aria-pressed={inside}
                aria-label={`${format(parseISO(day), "EEEE, MMMM d, yyyy")}${blocked ? ", already unavailable" : ""}`}
                onClick={() => {
                  setError(null);
                  setSel((s) => nextSelection(s, day, existing));
                }}
                className={cn(
                  "h-9 text-[13.5px] leading-5 transition-colors duration-100",
                  disabled ? "cursor-not-allowed text-[#c4c2c9]" : "text-ink",
                  !disabled && !inside && "rounded-lg hover:bg-[#f3f2f0]",
                  inside && !edge && "bg-line font-semibold",
                  edge && "bg-ink font-semibold text-white",
                  isStart && "rounded-l-lg",
                  isEnd && "rounded-r-lg",
                )}
              >
                {Number(day.slice(8))}
              </button>
            );
          })}
        </div>
        {monthNotes.length ? (
          <div className="mt-[7px] px-1">
            {monthNotes.map((r) => (
              <p key={r.id} className="text-[11px] leading-4 text-subtle">
                {alreadyUnavailableNote(r)}
              </p>
            ))}
          </div>
        ) : null}
      </div>

      {range ? (
        <p className="mt-[18px] flex min-h-9 items-center gap-2.5 rounded-lg bg-[#f3f2f0] px-3.5 py-2 text-[13px] leading-[18px] font-semibold text-ink">
          <CalendarDays className="size-3.5 shrink-0 text-heading" strokeWidth={1.5} aria-hidden />
          <span>{rangeSummary(range)}</span>
        </p>
      ) : null}

      <label htmlFor={noteId} className="mt-[18px] block text-xs leading-4 font-medium text-heading">
        Note for yourself (optional)
      </label>
      <input
        id={noteId}
        value={note}
        maxLength={80}
        onChange={(e) => setNote(e.target.value)}
        className="mt-[7px] h-10 w-full rounded-[10px] border border-line bg-white px-3 text-sm leading-5 text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted focus:border-heading focus:shadow-[0_0_0_3px_rgb(53_50_65_/_0.08)]"
      />

      {conflicts.length ? (
        <div role="status" className="mt-[19px] rounded-xl bg-amber-soft px-4 pt-[13px] pb-[13px]">
          <p className="flex items-center gap-2.5 text-[13px] leading-5 font-semibold text-amber">
            <TriangleAlert className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
            {conflicts.length} booked {conflicts.length === 1 ? "call falls" : "calls fall"} on these days
          </p>
          <ul className="mt-[5px] flex flex-col gap-[7px]">
            {conflicts.map((c) => (
              <li key={c.id} className="flex flex-wrap items-baseline gap-x-2 text-[12px] leading-5">
                <span className="text-[13px] font-semibold text-ink">{c.name}</span>
                <span className="text-body">{callLine(c, timezone)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-[7px] text-[12.5px] leading-[19px] text-amber">
            These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to
            pick another time.
          </p>
        </div>
      ) : null}

      {error ? <FieldError className="mt-3">{error}</FieldError> : null}

      <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <Dialog.Close
          disabled={pending}
          className="h-[42px] rounded-[10px] border border-line bg-white px-[18px] text-sm leading-5 font-semibold text-ink transition-colors hover:bg-soft"
        >
          Cancel
        </Dialog.Close>
        <button
          type="button"
          onClick={submit}
          disabled={!range || pending}
          aria-busy={pending || undefined}
          className={cn(
            "h-10 rounded-[10px] px-[18px] text-sm leading-5 font-semibold transition-colors sm:mt-px",
            pending
              ? "cursor-wait bg-heading text-white"
              : "bg-ink text-white hover:bg-[#2b2a31] disabled:cursor-not-allowed disabled:bg-[#eceae7] disabled:text-[#a09fa8]",
          )}
        >
          {pending ? "Adding..." : "Add unavailable days"}
        </button>
      </div>
    </Modal>
  );
}

