import type { TimeBlock, WeeklyHours } from "@/db/schema/app";

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const STEP = 30;
export const DAY_END = 24 * 60;

/** Default hours when a day is switched on with nothing set. */
export const DEFAULT_BLOCK: TimeBlock = { start: 10 * 60, end: 18 * 60 };

/** Empty week for a creator who has never saved availability. */
export const EMPTY_WEEK: WeeklyHours = Array.from({ length: 7 }, (_, i) => ({
  enabled: i < 5,
  blocks: i < 5 ? [{ ...DEFAULT_BLOCK }] : [],
}));

function parts(minutes: number) {
  const m = ((minutes % DAY_END) + DAY_END) % DAY_END;
  const h24 = Math.floor(m / 60);
  return { h12: h24 % 12 === 0 ? 12 : h24 % 12, mm: String(m % 60).padStart(2, "0"), ampm: h24 < 12 ? "AM" : "PM" };
}

/** 600 → "10:00 AM" */
export function formatTime(minutes: number) {
  const { h12, mm, ampm } = parts(minutes);
  return `${h12}:${mm} ${ampm}`;
}

/** "10:00 AM – 1:00 PM", or "3:00 – 6:00 PM" when both ends share AM/PM (as in the design). */
export function formatBlock({ start, end }: TimeBlock) {
  const a = parts(start);
  const b = parts(end);
  const left = a.ampm === b.ampm ? `${a.h12}:${a.mm}` : `${a.h12}:${a.mm} ${a.ampm}`;
  return `${left} – ${b.h12}:${b.mm} ${b.ampm}`;
}

export function formatBlocks(blocks: TimeBlock[]) {
  return blocks.map(formatBlock).join(", ");
}

/** Every 30-minute step for a start time (12:00 AM … 11:00 PM) or end time (12:30 AM … 11:30 PM). */
export function timeOptions(kind: "start" | "end"): number[] {
  const out: number[] = [];
  const from = kind === "start" ? 0 : STEP;
  const to = kind === "start" ? DAY_END - 2 * STEP : DAY_END - STEP;
  for (let t = from; t <= to; t += STEP) out.push(t);
  return out;
}

/** A time is "in use" when it already sits inside (or on the edge of) one of the day's blocks. */
export function isTimeInUse(t: number, blocks: TimeBlock[]) {
  return blocks.some((b) => t >= b.start && t <= b.end);
}

export function overlaps(a: TimeBlock, b: TimeBlock) {
  return a.start < b.end && b.start < a.end;
}

/** First block in `blocks` that overlaps `block`, if any. */
export function findOverlap(block: TimeBlock, blocks: TimeBlock[]) {
  return blocks.find((b) => overlaps(block, b));
}

export function sortBlocks(blocks: TimeBlock[]) {
  return [...blocks].sort((a, b) => a.start - b.start);
}

/** Null when the day's blocks are valid; otherwise a human message. */
export function validateBlocks(blocks: TimeBlock[]): string | null {
  for (const b of blocks) {
    if (b.end <= b.start) return "End time must be after start time.";
    if (b.start < 0 || b.end > DAY_END) return "Times must be within the day.";
  }
  const sorted = sortBlocks(blocks);
  for (let i = 1; i < sorted.length; i++) {
    if (overlaps(sorted[i - 1], sorted[i])) {
      return `${formatBlock(sorted[i])} overlaps ${formatBlock(sorted[i - 1])}.`;
    }
  }
  return null;
}

export function validateWeek(week: WeeklyHours): string | null {
  for (let i = 0; i < week.length; i++) {
    const day = week[i];
    if (day.enabled && day.blocks.length === 0) return `Add hours for ${DAY_NAMES[i]} or switch it off.`;
    const err = validateBlocks(day.blocks);
    if (err) return `${DAY_NAMES[i]}: ${err}`;
  }
  return null;
}

/** Suggested new block: an hour after the last one ends, two hours long; else the first free 2h gap. */
export function suggestBlock(blocks: TimeBlock[]): TimeBlock {
  const sorted = sortBlocks(blocks);
  const maxEnd = DAY_END - STEP;
  const fits = (b: TimeBlock) => b.end <= maxEnd && b.start >= 0 && !findOverlap(b, sorted) && !isTimeInUse(b.start, sorted);
  const last = sorted.at(-1);
  if (!last) return { ...DEFAULT_BLOCK };
  for (const [gap, len] of [
    [60, 120],
    [60, 60],
    [STEP, 60],
    [STEP, STEP],
  ]) {
    const c = { start: last.end + gap, end: last.end + gap + len };
    if (fits(c)) return c;
  }
  for (let s = 0; s + STEP <= maxEnd; s += STEP) {
    const c = { start: s, end: s + STEP };
    if (fits(c)) return c;
  }
  return { start: 0, end: STEP };
}

export function sameHours(a: WeeklyHours[number], b: WeeklyHours[number]) {
  if (a.enabled !== b.enabled) return false;
  if (!a.enabled) return true;
  const x = sortBlocks(a.blocks);
  const y = sortBlocks(b.blocks);
  return x.length === y.length && x.every((blk, i) => blk.start === y[i].start && blk.end === y[i].end);
}

export type CopyTarget = {
  day: number;
  /** Already has exactly these hours: shown as a disabled tick, "Same hours". */
  same: boolean;
  /** Switched off now; copying turns it on. */
  turnsOn: boolean;
};

/** The other six days, in week order, with what copying `from` would mean for each. */
export function copyTargets(week: WeeklyHours, from: number): CopyTarget[] {
  const src = week[from];
  return week
    .map((d, day) => ({ day, same: sameHours(src, d), turnsOn: src.enabled && !d.enabled }))
    .filter((t) => t.day !== from);
}

/** Pre-ticked days: weekdays (Mon–Fri) that are on and differ; if none, any day that's on and differs. */
export function defaultCopySelection(week: WeeklyHours, from: number): number[] {
  const open = copyTargets(week, from).filter((t) => !t.same && week[t.day].enabled);
  const weekdays = open.filter((t) => t.day < 5).map((t) => t.day);
  return weekdays.length ? weekdays : open.map((t) => t.day);
}

/** Week with `from`'s hours copied onto `to` (turning those days on/off to match). */
export function applyCopy(week: WeeklyHours, from: number, to: number[]): WeeklyHours {
  const src = week[from];
  return week.map((d, i) =>
    to.includes(i) && i !== from ? { enabled: src.enabled, blocks: src.blocks.map((b) => ({ ...b })) } : d,
  );
}

/** "Mon, Wed, Thu and Fri" */
export function joinDays(days: number[]) {
  const names = days.map((d) => DAY_SHORT[d]);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/** Grey note in the copy popover, e.g. "Mon, Wed, Thu and Fri already have these hours — nothing to copy there." */
export function sameHoursNote(days: number[]) {
  if (!days.length) return null;
  return `${joinDays(days)} already ${days.length === 1 ? "has" : "have"} these hours — nothing to copy there.`;
}

/** "Copy to Saturday" / "Copy to 4 days" */
export function copyButtonLabel(days: number[]) {
  if (days.length === 1) return `Copy to ${DAY_NAMES[days[0]]}`;
  return `Copy to ${days.length} days`;
}

export function weeksEqual(a: WeeklyHours, b: WeeklyHours) {
  return a.length === b.length && a.every((d, i) => sameHours(d, b[i]));
}
