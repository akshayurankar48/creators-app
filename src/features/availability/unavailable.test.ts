import { describe, expect, it } from "vitest";
import {
  alreadyUnavailableNote,
  callLine,
  compactRange,
  conflictingCalls,
  dayCount,
  monthGrid,
  nextSelection,
  rangeSummary,
  type BookedCall,
} from "./unavailable";

const travelling = { id: "t", start: "2026-10-15", end: "2026-10-18", note: "Travelling" };
const TZ = "Asia/Kolkata";

describe("range selection", () => {
  it("starts, then finishes a range", () => {
    const a = nextSelection(null, "2026-10-20", [travelling]);
    expect(a).toEqual({ start: "2026-10-20", end: null });
    expect(nextSelection(a, "2026-10-22", [travelling])).toEqual({ start: "2026-10-20", end: "2026-10-22" });
  });

  it("restarts when clicking before the start or after a finished range", () => {
    expect(nextSelection({ start: "2026-10-20", end: null }, "2026-10-19", [])).toEqual({ start: "2026-10-19", end: null });
    expect(nextSelection({ start: "2026-10-20", end: "2026-10-22" }, "2026-10-25", [])).toEqual({
      start: "2026-10-25",
      end: null,
    });
  });

  it("won't swallow already-unavailable days", () => {
    expect(nextSelection({ start: "2026-10-13", end: null }, "2026-10-20", [travelling])).toEqual({
      start: "2026-10-20",
      end: null,
    });
  });
});

describe("labels", () => {
  it("summarises a range like C27", () => {
    expect(rangeSummary({ start: "2026-10-20", end: "2026-10-22" })).toBe("Tue, Oct 20 – Thu, Oct 22 · 3 days unavailable");
    expect(rangeSummary({ start: "2026-10-20", end: "2026-10-20" })).toBe("Tue, Oct 20 · 1 day unavailable");
    expect(dayCount({ start: "2026-10-30", end: "2026-11-02" })).toBe(4);
  });

  it("compact list label and calendar note", () => {
    expect(compactRange(travelling)).toMatchObject({ month: "OCT", days: "15–18" });
    expect(compactRange({ start: "2026-10-30", end: "2026-11-02" })).toMatchObject({ month: "OCT–NOV", days: "30–2" });
    expect(alreadyUnavailableNote(travelling)).toBe("Oct 15–18 is already unavailable (Travelling)");
  });

  it("builds a Monday-first month grid", () => {
    const grid = monthGrid(2026, 9); // October 2026 starts on a Thursday
    expect(grid.slice(0, 3)).toEqual([null, null, null]);
    expect(grid[3]).toBe("2026-10-01");
    expect(grid.filter(Boolean)).toHaveLength(31);
  });
});

describe("conflicts with booked calls", () => {
  const calls: BookedCall[] = [
    { id: "1", name: "Mamaearth", startsAt: "2026-10-22T08:30:00.000Z", callType: "video" }, // 2:00 PM IST
    { id: "2", name: "Ananya Rao", startsAt: "2026-10-21T12:30:00.000Z", callType: "voice" }, // 6:00 PM IST
    { id: "3", name: "Late", startsAt: "2026-10-22T19:00:00.000Z", callType: "voice" }, // 00:30 Oct 23 IST
  ];

  it("finds calls on the chosen days, in the creator's timezone, sorted", () => {
    const hits = conflictingCalls(calls, { start: "2026-10-20", end: "2026-10-22" }, TZ);
    expect(hits.map((c) => c.name)).toEqual(["Ananya Rao", "Mamaearth"]);
    expect(callLine(hits[0], TZ)).toBe("Wed, Oct 21 · 6:00 PM · Voice");
    expect(callLine(hits[1], TZ)).toBe("Thu, Oct 22 · 2:00 PM · Video");
  });
});
