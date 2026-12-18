import { TZDate } from "@date-fns/tz";
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

/** Inclusive date range as "yyyy-MM-dd" strings (how the unavailable_days table stores them). */
export type DayRange = { start: string; end: string };
export type UnavailableRange = DayRange & { id: string; note: string | null };
export type BookedCall = { id: string; name: string; startsAt: string; callType: "video" | "voice" };

export const ymd = (d: Date) => format(d, "yyyy-MM-dd");

/** Today in the creator's timezone, as "yyyy-MM-dd". */
export function todayIn(tz: string, now = new Date()) {
  return format(new TZDate(now, tz), "yyyy-MM-dd");
}

export function dayCount({ start, end }: DayRange) {
  return differenceInCalendarDays(parseISO(end), parseISO(start)) + 1;
}

export function rangesOverlap(a: DayRange, b: DayRange) {
  return a.start <= b.end && b.start <= a.end;
}

export function inRange(day: string, r: DayRange) {
  return day >= r.start && day <= r.end;
}

/** The existing range a day falls in, if any. */
export function blockedBy(day: string, existing: DayRange[]) {
  return existing.find((r) => inRange(day, r));
}

/**
 * Next selection after clicking `day`. First click (or a click after a finished range) starts a new
 * range; a second click on/after the start finishes it. A finished range that would swallow an
 * already-unavailable day starts over from the clicked day instead.
 */
export function nextSelection(
  current: { start: string; end: string | null } | null,
  day: string,
  existing: DayRange[],
): { start: string; end: string | null } {
  if (!current || current.end !== null || day < current.start) return { start: day, end: null };
  const candidate = { start: current.start, end: day };
  if (existing.some((r) => rangesOverlap(candidate, r))) return { start: day, end: null };
  return candidate;
}

/** "Tue, Oct 20 – Thu, Oct 22 · 3 days unavailable" */
export function rangeSummary(r: DayRange) {
  const a = format(parseISO(r.start), "EEE, MMM d");
  const n = dayCount(r);
  const days = `${n} ${n === 1 ? "day" : "days"} unavailable`;
  if (r.start === r.end) return `${a} · ${days}`;
  return `${a} – ${format(parseISO(r.end), "EEE, MMM d")} · ${days}`;
}

/** Compact label for the list and calendar note: { month: "OCT", days: "15–18" }. */
export function compactRange(r: DayRange) {
  const s = parseISO(r.start);
  const e = parseISO(r.end);
  const sameMonth = format(s, "yyyy-MM") === format(e, "yyyy-MM");
  const month = sameMonth ? format(s, "MMM") : `${format(s, "MMM")}–${format(e, "MMM")}`;
  const days = r.start === r.end ? format(s, "d") : `${format(s, "d")}–${format(e, "d")}`;
  return { month: month.toUpperCase(), days, monthTitle: month };
}

/** "Oct 15–18 is already unavailable (Travelling)" */
export function alreadyUnavailableNote(r: UnavailableRange) {
  const s = parseISO(r.start);
  const e = parseISO(r.end);
  let label: string;
  if (r.start === r.end) label = format(s, "MMM d");
  else if (format(s, "yyyy-MM") === format(e, "yyyy-MM")) label = `${format(s, "MMM d")}–${format(e, "d")}`;
  else label = `${format(s, "MMM d")}–${format(e, "MMM d")}`;
  return `${label} is already unavailable${r.note ? ` (${r.note})` : ""}`;
}

/** Booked calls whose start falls on a day inside `range` (days in the creator's timezone). */
export function conflictingCalls(calls: BookedCall[], range: DayRange, tz: string) {
  return calls
    .filter((c) => inRange(format(new TZDate(new Date(c.startsAt), tz), "yyyy-MM-dd"), range))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** "Wed, Oct 21 · 6:00 PM · Voice" */
export function callLine(c: BookedCall, tz: string) {
  const d = new TZDate(new Date(c.startsAt), tz);
  return `${format(d, "EEE, MMM d")} · ${format(d, "h:mm a")} · ${c.callType === "video" ? "Video" : "Voice"}`;
}

/** Calendar grid for a month: leading nulls so the 1st sits under its weekday (Mon first). */
export function monthGrid(year: number, month: number): (string | null)[] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const out: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = first; d.getMonth() === month; d = addDays(d, 1)) out.push(ymd(d));
  return out;
}
