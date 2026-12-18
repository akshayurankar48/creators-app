"use client";

import { useId, useState } from "react";
import { Popover, Select as RSelect } from "radix-ui";
import { Check, ChevronDown, Plus, Trash2, X } from "lucide-react";
import type { TimeBlock, WeeklyHours as Week } from "@/db/schema/app";
import { FieldError } from "@/components/ui/field-error";
import { cn } from "@/lib/cn";
import {
  applyCopy,
  copyButtonLabel,
  copyTargets,
  DAY_NAMES,
  DEFAULT_BLOCK,
  defaultCopySelection,
  findOverlap,
  formatBlock,
  formatBlocks,
  formatTime,
  isTimeInUse,
  sameHoursNote,
  sortBlocks,
  STEP,
  suggestBlock,
  timeOptions,
} from "./hours";
import { Card, CardText, CardTitle, Checkbox, InfoBar, SelectMenu, type Option } from "./shared/ui";

type Editing = { day: number; index: number | null; start: number; end: number; error: string | null };

export function WeeklyHoursCard({ week, onChange }: { week: Week; onChange: (w: Week) => void }) {
  const [editing, setEditing] = useState<Editing | null>(null);

  const setDay = (day: number, next: Week[number]) => onChange(week.map((d, i) => (i === day ? next : d)));

  function toggle(day: number, on: boolean) {
    const d = week[day];
    setDay(day, { enabled: on, blocks: on && d.blocks.length === 0 ? [{ ...DEFAULT_BLOCK }] : d.blocks });
    if (!on && editing?.day === day) setEditing(null);
  }

  function startAdd(day: number) {
    const s = suggestBlock(week[day].blocks);
    setEditing({ day, index: null, start: s.start, end: s.end, error: null });
  }

  function startEdit(day: number, index: number) {
    const b = week[day].blocks[index];
    setEditing({ day, index, start: b.start, end: b.end, error: null });
  }

  function commit() {
    if (!editing) return;
    const { day, index, start, end } = editing;
    const others = week[day].blocks.filter((_, i) => i !== index);
    const block = { start, end };
    if (end <= start) return setEditing({ ...editing, error: "End time must be after start time." });
    const clash = findOverlap(block, others);
    if (clash) return setEditing({ ...editing, error: `These hours overlap ${formatBlock(clash)}.` });
    setDay(day, { enabled: true, blocks: sortBlocks([...others, block]) });
    setEditing(null);
  }

  function remove() {
    if (!editing || editing.index === null) return;
    const blocks = week[editing.day].blocks.filter((_, i) => i !== editing.index);
    setDay(editing.day, { enabled: blocks.length > 0, blocks });
    setEditing(null);
  }

  return (
    <Card aria-labelledby="weekly-hours-title" className="px-5 pt-[22px] pb-6 sm:px-6">
      <CardTitle id="weekly-hours-title" className="text-[16.5px]">
        Weekly hours
      </CardTitle>
      <CardText className="mt-[3px] text-[12.5px] tracking-[-0.005em]">
        Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow
        your AI agent’s hours while it’s on.
      </CardText>
      <ul className="mt-[15px]">
        {week.map((d, day) => (
          <DayRow
            key={DAY_NAMES[day]}
            day={day}
            week={week}
            editing={editing?.day === day ? editing : null}
            onToggle={(on) => toggle(day, on)}
            onAdd={() => startAdd(day)}
            onEditBlock={(i) => startEdit(day, i)}
            onEditingChange={setEditing}
            onCommit={commit}
            onCancel={() => setEditing(null)}
            onRemove={remove}
            onCopy={(to) => onChange(applyCopy(week, day, to))}
          />
        ))}
      </ul>
      <div className="mt-4">
        <InfoBar>
          Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your
          approval, and unanswered requests expire after 48h or 2h before the call.
        </InfoBar>
      </div>
    </Card>
  );
}

function DayRow({
  day,
  week,
  editing,
  onToggle,
  onAdd,
  onEditBlock,
  onEditingChange,
  onCommit,
  onCancel,
  onRemove,
  onCopy,
}: {
  day: number;
  week: Week;
  editing: Editing | null;
  onToggle: (on: boolean) => void;
  onAdd: () => void;
  onEditBlock: (i: number) => void;
  onEditingChange: (e: Editing | null) => void;
  onCommit: () => void;
  onCancel: () => void;
  onRemove: () => void;
  onCopy: (to: number[]) => void;
}) {
  const d = week[day];
  const name = DAY_NAMES[day];
  const labelId = useId();
  return (
    <li
      aria-labelledby={labelId}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 border-b border-line pt-[13px] pb-3 last:border-b-0 sm:grid-cols-[136px_minmax(0,1fr)_auto] sm:gap-x-4"
    >
      <div className="flex min-w-0 items-center gap-4">
        <Checkbox checked={d.enabled} onCheckedChange={onToggle} aria-labelledby={labelId} />
        <span id={labelId} className={cn("text-[13.5px] leading-5", d.enabled ? "font-semibold text-ink" : "font-medium text-subtle")}>
          {name}
        </span>
      </div>
      <div className="col-span-2 row-start-2 flex min-w-0 flex-col items-start gap-2.5 sm:col-span-1 sm:col-start-2 sm:row-start-1">
        {d.enabled ? (
          <div className="flex flex-wrap items-center gap-2">
            {d.blocks.map((b, i) => (
              <button
                key={`${b.start}-${b.end}`}
                type="button"
                onClick={() => onEditBlock(i)}
                aria-label={`${name} ${formatBlock(b)}, edit`}
                className={cn(
                  "h-8 rounded-lg border border-[#d8d5cf] bg-white px-3 text-[13.5px] leading-5 tracking-[-0.005em] whitespace-nowrap text-ink transition-colors hover:bg-soft",
                  editing?.index === i && "border-ink",
                )}
              >
                {formatBlock(b)}
              </button>
            ))}
            {!editing ? (
              <button
                type="button"
                onClick={onAdd}
                aria-label={`Add hours to ${name}`}
                className="grid size-[30px] place-items-center rounded-lg border border-line bg-white text-heading transition-colors hover:bg-soft"
              >
                <Plus className="size-3.5" strokeWidth={1.75} aria-hidden />
              </button>
            ) : null}
          </div>
        ) : (
          <span className="flex min-h-5 items-center text-[13px] leading-5 text-subtle">Unavailable</span>
        )}
        {editing ? (
          <HoursEditor
            name={name}
            blocks={d.blocks}
            editing={editing}
            onChange={onEditingChange}
            onCommit={onCommit}
            onCancel={onCancel}
            onRemove={onRemove}
          />
        ) : null}
      </div>
      <div className="col-start-2 row-start-1 sm:col-start-3">
        <CopyPopover week={week} from={day} onCopy={onCopy} />
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ C25 inline editor */

function HoursEditor({
  name,
  blocks,
  editing,
  onChange,
  onCommit,
  onCancel,
  onRemove,
}: {
  name: string;
  blocks: TimeBlock[];
  editing: Editing;
  onChange: (e: Editing) => void;
  onCommit: () => void;
  onCancel: () => void;
  onRemove: () => void;
}) {
  const errorId = useId();
  const others = blocks.filter((_, i) => i !== editing.index);
  const inUse = (t: number) => isTimeInUse(t, others);
  const startOpts: Option<number>[] = timeOptions("start").map((t) => ({
    value: t,
    label: formatTime(t),
    disabled: inUse(t) && t !== editing.start,
    hint: inUse(t) ? "In use" : undefined,
  }));
  const endOpts: Option<number>[] = timeOptions("end")
    .filter((t) => t > editing.start)
    .map((t) => ({
      value: t,
      label: formatTime(t),
      disabled: inUse(t) && t !== editing.end,
      hint: inUse(t) ? "In use" : undefined,
    }));

  const setStart = (start: number) => {
    const end = editing.end > start ? editing.end : Math.min(start + 2 * STEP, 24 * 60 - STEP);
    onChange({ ...editing, start, end, error: null });
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="group"
        aria-label={editing.index === null ? `New hours for ${name}` : `Edit hours for ${name}`}
        className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-[10px] bg-[#f3f2f0] px-[7px] py-[3px]"
        onKeyDown={(e) => {
          // Escape inside an open time dropdown (portaled, but React still bubbles it here)
          // should only close the dropdown, not cancel the whole edit.
          if (e.key === "Escape" && !e.defaultPrevented && e.currentTarget.contains(e.target as Node)) onCancel();
        }}
      >
        <TimeSelect label="Start time" value={editing.start} options={startOpts} onChange={setStart} invalid={!!editing.error} describedBy={editing.error ? errorId : undefined} />
        <span aria-hidden className="text-sm text-body">
          –
        </span>
        <TimeSelect
          label="End time"
          value={editing.end}
          options={endOpts}
          onChange={(end) => onChange({ ...editing, end, error: null })}
          invalid={!!editing.error}
          describedBy={editing.error ? errorId : undefined}
        />
        <div className="ml-0.5 flex items-center gap-[7px]">
          <button
            type="button"
            onClick={onCommit}
            aria-label="Save these hours"
            className="grid size-[26px] place-items-center rounded-md bg-ink text-white transition-colors hover:bg-[#2b2a31]"
          >
            <Check className="size-3.5" strokeWidth={2} aria-hidden />
          </button>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel"
            className="grid size-[26px] place-items-center rounded-md border border-[#e6e3de] bg-[#f3f2f0] text-body transition-colors hover:bg-[#e9e7e2]"
          >
            <X className="size-3.5" strokeWidth={1.75} aria-hidden />
          </button>
          {editing.index !== null ? (
            <button
              type="button"
              onClick={onRemove}
              aria-label="Remove these hours"
              className="grid size-[26px] place-items-center rounded-md border border-[#e6e3de] bg-[#f3f2f0] text-body transition-colors hover:bg-[#e9e7e2] hover:text-danger"
            >
              <Trash2 className="size-3.5" strokeWidth={1.5} aria-hidden />
            </button>
          ) : null}
        </div>
      </div>
      {editing.error ? <FieldError id={errorId}>{editing.error}</FieldError> : null}
    </div>
  );
}

function TimeSelect({
  label,
  value,
  options,
  onChange,
  invalid,
  describedBy,
}: {
  label: string;
  value: number;
  options: Option<number>[];
  onChange: (v: number) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  // Open with the current time as the third row, so a little of what's above it shows too.
  const onOpenChange = (open: boolean) => {
    if (!open) return;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const item = document.querySelector<HTMLElement>("[data-time-menu] [role=option][data-state=checked]");
        const viewport = item?.closest<HTMLElement>("[data-radix-select-viewport]");
        if (item && viewport) viewport.scrollTop = Math.max(0, item.offsetTop - 6 - 2 * item.offsetHeight);
      }),
    );
  };
  return (
    <RSelect.Root value={String(value)} onValueChange={(v) => onChange(Number(v))} onOpenChange={onOpenChange}>
      <RSelect.Trigger
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(
          "flex h-8 w-[90px] items-center justify-between gap-1 rounded-lg border border-[#e6e3de] bg-white px-2.5 text-sm leading-5 whitespace-nowrap text-ink outline-none",
          "data-[state=open]:border-2 data-[state=open]:border-ink data-[state=open]:px-[9px] focus-visible:border-2 focus-visible:border-ink focus-visible:px-[9px] focus-visible:outline-none",
          invalid && "border-danger",
        )}
      >
        <RSelect.Value>{formatTime(value)}</RSelect.Value>
        <ChevronDown className="size-3 shrink-0 text-muted" strokeWidth={1.5} aria-hidden />
      </RSelect.Trigger>
      <SelectMenu
        options={options}
        align="start"
        className="w-[190px]"
        viewportClassName="max-h-[204px]"
        data-time-menu
        footer={
          <p className="border-t border-[#e6e3de] px-1.5 pt-[3px] pb-2 text-[11px] leading-[14px] text-subtle">
            Times already in your hours are greyed out.
          </p>
        }
      />
    </RSelect.Root>
  );
}

/* ------------------------------------------------------------------ C26 copy popover */

function CopyPopover({ week, from, onCopy }: { week: Week; from: number; onCopy: (to: number[]) => void }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const titleId = useId();
  const targets = copyTargets(week, from);
  const same = targets.filter((t) => t.same).map((t) => t.day);
  const note = sameHoursNote(same);
  const src = week[from];

  return (
    <Popover.Root
      open={open}
      onOpenChange={(v) => {
        if (v) setPicked(defaultCopySelection(week, from));
        setOpen(v);
      }}
    >
      <Popover.Trigger
        className={cn(
          "rounded text-xs leading-5 transition-colors hover:text-ink",
          open ? "font-semibold text-ink" : "text-subtle",
        )}
        aria-label={`Copy ${DAY_NAMES[from]}’s hours`}
      >
        Copy
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          side="bottom"
          sideOffset={48}
          collisionPadding={12}
          aria-labelledby={titleId}
          className="animate-pop-in z-50 w-[280px] max-w-[calc(100vw-24px)] rounded-xl border border-[#e6e3de] bg-white px-4 pt-[15px] pb-4 font-inter shadow-pop outline-none"
        >
          <p id={titleId} className="text-sm leading-5 font-semibold text-ink">
            Copy {DAY_NAMES[from]}’s hours to
          </p>
          <p className="mt-[7px] text-[12.5px] leading-4 text-body">{src.enabled ? formatBlocks(src.blocks) : "Unavailable"}</p>
          {note ? (
            <p className="mt-[11px] rounded-lg bg-[#f3f2f0] px-2.5 py-[7px] text-xs leading-4 text-heading">{note}</p>
          ) : null}
          <ul className="mt-[7px]">
            {targets.map((t) => {
              const checked = t.same || picked.includes(t.day);
              return (
                <li key={t.day}>
                  <label
                    className={cn(
                      "flex h-9 items-center gap-2.5",
                      t.same ? "cursor-not-allowed" : "cursor-pointer",
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      disabled={t.same}
                      onCheckedChange={(v) =>
                        setPicked((p) => (v ? [...p, t.day].sort((a, b) => a - b) : p.filter((x) => x !== t.day)))
                      }
                      className="size-[18px] rounded-[4px]"
                    />
                    <span className={cn("text-[13px] leading-5", t.same ? "text-subtle" : "text-ink")}>
                      {DAY_NAMES[t.day]}
                    </span>
                    {t.same ? (
                      <span className="ml-auto text-[11px] leading-4 text-subtle">Same hours</span>
                    ) : t.turnsOn ? (
                      <span className="ml-auto text-[11px] leading-4 text-subtle">Turns it on</span>
                    ) : null}
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="mt-[5px] text-[11px] leading-4 text-subtle">Replaces the hours on the days you pick.</p>
          <div className="mt-[11px] flex justify-end gap-2">
            <Popover.Close className="h-[34px] rounded-[10px] border border-line bg-white px-3.5 text-[13px] leading-4 font-semibold text-ink transition-colors hover:bg-soft">
              Cancel
            </Popover.Close>
            <button
              type="button"
              disabled={picked.length === 0}
              onClick={() => {
                onCopy(picked);
                setOpen(false);
              }}
              className="h-[34px] rounded-[10px] bg-ink px-3.5 text-[13px] leading-4 font-semibold text-white transition-colors hover:bg-[#2b2a31] disabled:cursor-not-allowed disabled:bg-[#eceae7] disabled:text-[#a09fa8]"
            >
              {picked.length ? copyButtonLabel(picked) : "Copy"}
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
