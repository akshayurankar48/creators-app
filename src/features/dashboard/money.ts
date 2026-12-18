// Pure wallet / analytics maths (unit tested). Amounts are whole rupees.
import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import type { CallItem } from "@/features/calls/format";

const ms = (iso: string) => new Date(iso).getTime();
const endsAt = (c: CallItem) => ms(c.startsAt) + c.durationMin * 60_000;

export type Txn = { id: string; name: string; kind: "earning" | "upcoming" | "refund"; amount: number; at: string; detail: string };

/** Wallet: completed calls are earned, booked future calls are pending, declines are refunds to the fan. */
export function wallet(all: CallItem[], now: number) {
  const txns: Txn[] = [];
  let earned = 0;
  let pending = 0;
  let refunded = 0;
  for (const c of all) {
    const detail = `${c.callType === "video" ? "Video" : "Voice"} · ${c.durationMin} min`;
    if (c.status === "accepted" && endsAt(c) <= now) {
      earned += c.priceInr;
      txns.push({ id: c.id, name: c.requesterName, kind: "earning", amount: c.priceInr, at: c.startsAt, detail });
    } else if (c.status === "accepted") {
      pending += c.priceInr;
      txns.push({ id: c.id, name: c.requesterName, kind: "upcoming", amount: c.priceInr, at: c.startsAt, detail });
    } else if (c.status === "declined" || c.status === "cancelled") {
      refunded += c.priceInr;
      txns.push({ id: c.id, name: c.requesterName, kind: "refund", amount: c.priceInr, at: c.decidedAt ?? c.startsAt, detail });
    }
  }
  txns.sort((a, b) => ms(b.at) - ms(a.at));
  return { earned, pending, refunded, txns };
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Booked calls per weekday (creator timezone), Monday first. */
export function callsByWeekday(all: CallItem[], tz: string) {
  const counts = Array(7).fill(0) as number[];
  for (const c of all.filter((x) => x.status === "accepted")) {
    const d = new TZDate(ms(c.startsAt), tz).getDay(); // 0 = Sunday
    counts[(d + 6) % 7]++;
  }
  return WEEKDAYS.map((label, i) => ({ label, value: counts[i] }));
}

/** Booked revenue split by call type and by requester kind. */
export function revenueSplit(all: CallItem[]) {
  const booked = all.filter((c) => c.status === "accepted");
  const sum = (f: (c: CallItem) => boolean) => booked.filter(f).reduce((t, c) => t + c.priceInr, 0);
  return {
    byType: [
      { label: "Video", value: sum((c) => c.callType === "video") },
      { label: "Voice", value: sum((c) => c.callType === "voice") },
    ],
    byKind: [
      { label: "Fans", value: sum((c) => c.requesterKind === "fan") },
      { label: "Brands", value: sum((c) => c.requesterKind === "brand") },
    ],
  };
}

export function shortDate(iso: string, tz: string) {
  return format(new TZDate(ms(iso), tz), "EEE, MMM d · h:mm a");
}
