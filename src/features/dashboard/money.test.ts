import { describe, expect, it } from "vitest";
import type { CallItem } from "@/features/calls/format";
import { callsByWeekday, revenueSplit, wallet } from "./money";

const NOW = new Date("2026-12-18T12:00:00Z").getTime();
const call = (o: Partial<CallItem>): CallItem => ({
  id: Math.random().toString(36).slice(2),
  requesterKind: "fan",
  requesterName: "Fan",
  requesterHandle: "fan",
  requesterNote: null,
  fanSince: null,
  message: null,
  callType: "video",
  durationMin: 30,
  priceInr: 1500,
  startsAt: "2026-12-20T10:00:00Z",
  respondBy: null,
  status: "accepted",
  decidedAt: null,
  ...o,
});

describe("wallet", () => {
  it("splits completed, upcoming and refunded amounts", () => {
    const w = wallet(
      [
        call({ startsAt: "2026-12-10T10:00:00Z", priceInr: 1500 }), // completed
        call({ startsAt: "2026-12-24T10:00:00Z", priceInr: 800 }), // upcoming
        call({ status: "declined", priceInr: 800 }), // refunded
        call({ status: "pending", priceInr: 9999 }), // not money yet
      ],
      NOW,
    );
    expect(w).toMatchObject({ earned: 1500, pending: 800, refunded: 800 });
    expect(w.txns).toHaveLength(3);
  });
});

describe("analytics", () => {
  it("counts booked calls per weekday in the creator's timezone (Monday first)", () => {
    // Sun 20 Dec 2026, 11:30 PM IST
    const data = callsByWeekday([call({ startsAt: "2026-12-20T18:00:00Z" }), call({ status: "pending" })], "Asia/Kolkata");
    expect(data.map((d) => d.value)).toEqual([0, 0, 0, 0, 0, 0, 1]);
  });
  it("splits booked revenue by type and requester", () => {
    const s = revenueSplit([call({ priceInr: 1500 }), call({ callType: "voice", requesterKind: "brand", priceInr: 5000 })]);
    expect(s.byType).toEqual([{ label: "Video", value: 1500 }, { label: "Voice", value: 5000 }]);
    expect(s.byKind).toEqual([{ label: "Fans", value: 1500 }, { label: "Brands", value: 5000 }]);
  });
});
