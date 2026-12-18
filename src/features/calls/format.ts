// Pure helpers for the Bookings calls page (C1–C51b). No server or React imports: unit tested.
import { TZDate } from "@date-fns/tz";
import { addDays, format, isSameDay } from "date-fns";

export const DEFAULT_TZ = "Asia/Kolkata";
/** The lobby opens this many minutes before a call (C1: "You can join 10 minutes before the call."). */
export const JOIN_WINDOW_MIN = 10;

export type CallKind = "video" | "voice";
export type RequesterKind = "fan" | "brand";
export type BookingStatus = "pending" | "accepted" | "declined" | "cancelled" | "expired";

/** Serializable booking passed from the server to client components. */
export type CallItem = {
  id: string;
  requesterKind: RequesterKind;
  requesterName: string;
  requesterHandle: string;
  requesterNote: string | null;
  fanSince: string | null;
  message: string | null;
  callType: CallKind;
  durationMin: number;
  priceInr: number;
  /** ISO string */
  startsAt: string;
  /** ISO string */
  respondBy: string | null;
  status: BookingStatus;
  /** ISO string */
  decidedAt: string | null;
};

const MIN = 60_000;
const ms = (iso: string) => new Date(iso).getTime();
export const endsAtMs = (c: Pick<CallItem, "startsAt" | "durationMin">) => ms(c.startsAt) + c.durationMin * MIN;

/** "₹1,500" (Indian grouping). */
export function inr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

/** "1,000" */
export function count(n: number) {
  return n.toLocaleString("en-IN");
}

/** "03" style used by the C32 stat tiles. */
export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] ?? name;
}

export function initial(name: string) {
  return (name.trim()[0] ?? "?").toUpperCase();
}

/** Compact duration: "22h", "2h 15m", "45m", "1d 4h". Rounds up to the minute. */
function compact(totalMin: number, minUnit: "m" | " min") {
  const m = Math.max(0, Math.ceil(totalMin));
  if (m < 60) return `${m}${minUnit}`;
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const r = m % 60;
  if (d > 0) return h ? `${d}d ${h}h` : `${d}d`;
  return r ? `${h}h ${r}m` : `${h}h`;
}

/** "Respond in 22h" chip on request cards; hours only above an hour (design: "22h", "40h"). */
export function respondIn(respondBy: string | null, now: number) {
  if (!respondBy) return null;
  const min = (ms(respondBy) - now) / MIN;
  if (min <= 0) return "Expired";
  if (min < 60) return `Respond in ${Math.ceil(min)}m`;
  return `Respond in ${Math.floor(min / 60)}h`;
}

/** Relative start: "2h 15m", "8 min". */
export function untilStart(startsAt: string, now: number) {
  return compact((ms(startsAt) - now) / MIN, " min");
}

/** Minutes since start, at least 1 once live: "Started 2 min ago". */
export function startedAgo(startsAt: string, now: number) {
  const m = Math.max(1, Math.floor((now - ms(startsAt)) / MIN));
  return m < 60 ? `Started ${m} min ago` : `Started ${compact(m, " min")} ago`;
}

export type CallPhase = "later" | "join" | "live" | "ended";

/** later → (10 min before) join → (start) live → (end) ended. */
export function callPhase(c: Pick<CallItem, "startsAt" | "durationMin">, now: number): CallPhase {
  const start = ms(c.startsAt);
  if (now >= endsAtMs(c)) return "ended";
  if (now >= start) return "live";
  if (start - now <= JOIN_WINDOW_MIN * MIN) return "join";
  return "later";
}

const zoned = (iso: string | number, tz: string) => new TZDate(typeof iso === "number" ? iso : ms(iso), tz);

/** "4:00 PM" */
export function timeOf(iso: string, tz: string) {
  return format(zoned(iso, tz), "h:mm a");
}

/** "4:00 – 4:30 PM" or "11:30 AM – 12:15 PM". */
export function timeRange(startsAt: string, durationMin: number, tz: string) {
  const s = zoned(startsAt, tz);
  const e = zoned(ms(startsAt) + durationMin * MIN, tz);
  const sameHalf = format(s, "a") === format(e, "a");
  return sameHalf ? `${format(s, "h:mm")} – ${format(e, "h:mm a")}` : `${format(s, "h:mm a")} – ${format(e, "h:mm a")}`;
}

/** "Thu, Oct 8 · 4:00 – 4:30 PM" */
export function whenLong(startsAt: string, durationMin: number, tz: string) {
  return `${format(zoned(startsAt, tz), "EEE, MMM d")} · ${timeRange(startsAt, durationMin, tz)}`;
}

/** Short timezone name, e.g. "IST" for Asia/Kolkata. */
export function tzAbbr(tz: string, at: number) {
  const part = new Intl.DateTimeFormat("en-IN", { timeZone: tz, timeZoneName: "short" })
    .formatToParts(new Date(at))
    .find((p) => p.type === "timeZoneName");
  return part?.value ?? tz;
}

/** "Today", "Tomorrow" or "Wed, Oct 7". */
export function dayLabel(startsAt: string, now: number, tz: string) {
  const d = zoned(startsAt, tz);
  const today = zoned(now, tz);
  if (isSameDay(d, today)) return "Today";
  if (isSameDay(d, addDays(today, 1))) return "Tomorrow";
  return format(d, "EEE, MMM d");
}

/** Upcoming row date tile: { top: "TODAY" | "WED", day: "5", today }. */
export function dateTile(startsAt: string, now: number, tz: string) {
  const d = zoned(startsAt, tz);
  const today = isSameDay(d, zoned(now, tz));
  return { top: today ? "TODAY" : format(d, "EEE").toUpperCase(), day: format(d, "d"), today };
}

/** "Oct" / "September" for the earnings tile. */
export function monthName(at: number, tz: string, style: "short" | "long" = "short") {
  return format(zoned(at, tz), style === "short" ? "MMM" : "MMMM");
}

const overlaps = (a: CallItem, b: CallItem) => ms(a.startsAt) < endsAtMs(b) && ms(b.startsAt) < endsAtMs(a);

/** Other pending requests whose time overlaps this one ("1 other request for this time"). */
export function conflictsFor(item: CallItem, all: CallItem[]) {
  return all.filter((o) => o.id !== item.id && o.status === "pending" && overlaps(item, o));
}

export function conflictText(n: number, sep: "·" | "—" = "·") {
  return `${n} other request${n === 1 ? "" : "s"} for this time ${sep} the first one you accept gets the slot`;
}

/** Calls the creator has said yes to (incl. completed ones, which stay "accepted"). */
export const isBooked = (c: CallItem) => c.status === "accepted";

/** Upcoming = accepted and not yet ended, soonest first. */
export function upcomingCalls(all: CallItem[], now: number) {
  return all.filter((c) => isBooked(c) && endsAtMs(c) > now).sort((a, b) => ms(a.startsAt) - ms(b.startsAt));
}

/** Pending requests that still need an answer, soonest respond-by first. */
export function pendingRequests(all: CallItem[], now: number) {
  return all
    .filter((c) => c.status === "pending" && (!c.respondBy || ms(c.respondBy) > now) && ms(c.startsAt) > now)
    .sort((a, b) => ms(a.respondBy ?? a.startsAt) - ms(b.respondBy ?? b.startsAt));
}

/** Stat cards (C1): totals + "+N from last week" (booked in the last 7 days). */
export function callStats(all: CallItem[], now: number) {
  const booked = all.filter(isBooked);
  const weekAgo = now - 7 * 24 * 60 * MIN;
  const recent = (c: CallItem) => ms(c.decidedAt ?? c.startsAt) >= weekAgo;
  const of = (list: CallItem[]) => ({ total: list.length, lastWeek: list.filter(recent).length });
  return {
    video: of(booked.filter((c) => c.callType === "video")),
    voice: of(booked.filter((c) => c.callType === "voice")),
    total: of(booked),
  };
}

function monthKey(at: number, tz: string) {
  return format(zoned(at, tz), "yyyy-MM");
}

/** Earnings from booked calls by the month the call takes place (creator timezone). */
export function earnings(all: CallItem[], now: number, tz: string) {
  const thisMonth = monthKey(now, tz);
  const prevAt = zoned(now, tz);
  const prev = new TZDate(prevAt.getFullYear(), prevAt.getMonth() - 1, 1, 12, 0, 0, tz).getTime();
  const lastMonth = monthKey(prev, tz);
  let current = 0;
  let previous = 0;
  for (const c of all.filter(isBooked)) {
    const k = monthKey(ms(c.startsAt), tz);
    if (k === thisMonth) current += c.priceInr;
    else if (k === lastMonth) previous += c.priceInr;
  }
  const change = previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;
  return { current, previous, change, month: monthName(now, tz), prevMonth: monthName(prev, tz, "long") };
}

/** Upcoming calls starting within the next 7 days. */
export function upcomingThisWeek(all: CallItem[], now: number) {
  const limit = now + 7 * 24 * 60 * MIN;
  return upcomingCalls(all, now).filter((c) => ms(c.startsAt) <= limit);
}
