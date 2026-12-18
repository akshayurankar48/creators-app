import { describe, expect, it } from "vitest";
import {
  callPhase,
  conflictText,
  conflictsFor,
  dateTile,
  dayLabel,
  pendingRequests,
  respondIn,
  startedAgo,
  untilStart,
  upcomingCalls,
  type CallItem,
} from "./format";

const TZ = "Asia/Kolkata";
// Thu 8 Oct 2026, 1:45 PM IST
const NOW = new Date("2026-10-08T08:15:00Z").getTime();
const min = (m: number) => new Date(NOW + m * 60_000).toISOString();

function call(over: Partial<CallItem>): CallItem {
  return {
    id: Math.random().toString(36).slice(2),
    requesterKind: "fan",
    requesterName: "Kabir Singh",
    requesterHandle: "kabir",
    requesterNote: null,
    fanSince: null,
    message: null,
    callType: "video",
    durationMin: 30,
    priceInr: 1500,
    startsAt: min(135),
    respondBy: null,
    status: "accepted",
    decidedAt: null,
    ...over,
  };
}

describe("relative times (C1, C48, C50)", () => {
  it("formats respond-in chips in whole hours", () => {
    expect(respondIn(min(22 * 60 + 30), NOW)).toBe("Respond in 22h");
    expect(respondIn(min(40), NOW)).toBe("Respond in 40m");
    expect(respondIn(min(-1), NOW)).toBe("Expired");
  });
  it("formats starts-in and started-ago", () => {
    expect(untilStart(min(135), NOW)).toBe("2h 15m");
    expect(untilStart(min(8), NOW)).toBe("8 min");
    expect(startedAgo(min(-2), NOW)).toBe("Started 2 min ago");
  });
});

describe("call phase drives Join buttons and notifications", () => {
  it.each([
    [135, "later"],
    [10, "join"],
    [8, "join"],
    [-2, "live"],
    [-31, "ended"],
  ] as const)("starts in %i min → %s", (start, phase) => {
    expect(callPhase(call({ startsAt: min(start) }), NOW)).toBe(phase);
  });
});

describe("dates in the creator's timezone", () => {
  it("labels today and other days like the design", () => {
    expect(dayLabel(min(135), NOW, TZ)).toBe("Today");
    expect(dateTile(min(135), NOW, TZ)).toEqual({ top: "TODAY", day: "8", today: true });
    const sat = new Date("2026-10-10T06:30:00Z").toISOString(); // Sat 10 Oct, 12:00 PM IST
    expect(dateTile(sat, NOW, TZ)).toEqual({ top: "SAT", day: "10", today: false });
  });
});

describe("requests and slots", () => {
  it("finds other pending requests for the same slot", () => {
    const priya = call({ status: "pending", startsAt: min(3000) });
    const brand = call({ status: "pending", startsAt: min(3000), requesterKind: "brand" });
    const other = call({ status: "pending", startsAt: min(5000) });
    expect(conflictsFor(priya, [priya, brand, other])).toEqual([brand]);
    expect(conflictText(1)).toBe("1 other request for this time · the first one you accept gets the slot");
  });
  it("lists only live pending requests and upcoming booked calls", () => {
    const pending = call({ status: "pending", startsAt: min(3000), respondBy: min(60) });
    const lapsed = call({ status: "pending", startsAt: min(3000), respondBy: min(-1) });
    const later = call({ startsAt: min(3000) });
    const soon = call({ startsAt: min(100) });
    const over = call({ startsAt: min(-60) });
    expect(pendingRequests([pending, lapsed], NOW)).toEqual([pending]);
    expect(upcomingCalls([later, over, soon], NOW)).toEqual([soon, later]);
  });
});
