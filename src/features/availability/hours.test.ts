import { describe, expect, it } from "vitest";
import type { WeeklyHours } from "@/db/schema/app";
import { DESIGN_WEEKLY_HOURS } from "@/db/sample-data";
import {
  applyCopy,
  copyButtonLabel,
  copyTargets,
  defaultCopySelection,
  findOverlap,
  formatBlock,
  formatTime,
  isTimeInUse,
  sameHoursNote,
  suggestBlock,
  timeOptions,
  validateBlocks,
  validateWeek,
  weeksEqual,
} from "./hours";

const h = (x: number, m = 0) => x * 60 + m;

describe("time formatting", () => {
  it("formats times and blocks like the design", () => {
    expect(formatTime(0)).toBe("12:00 AM");
    expect(formatTime(h(19))).toBe("7:00 PM");
    expect(formatBlock({ start: h(10), end: h(13) })).toBe("10:00 AM – 1:00 PM");
    expect(formatBlock({ start: h(15), end: h(18) })).toBe("3:00 – 6:00 PM");
  });
});

describe("time options", () => {
  it("steps every 30 minutes", () => {
    const start = timeOptions("start");
    const end = timeOptions("end");
    expect(start[0]).toBe(0);
    expect(start[1]).toBe(30);
    expect(start.at(-1)).toBe(h(23));
    expect(end[0]).toBe(30);
    expect(end.at(-1)).toBe(h(23, 30));
    expect(start.every((t, i) => i === 0 || t - start[i - 1] === 30)).toBe(true);
  });

  it("marks times inside existing hours as in use (edges included)", () => {
    const blocks = [{ start: h(15), end: h(18) }];
    expect(isTimeInUse(h(18), blocks)).toBe(true);
    expect(isTimeInUse(h(16, 30), blocks)).toBe(true);
    expect(isTimeInUse(h(18, 30), blocks)).toBe(false);
  });
});

describe("overlap checks", () => {
  it("finds overlapping blocks but allows touching ones", () => {
    const blocks = [{ start: h(10), end: h(13) }];
    expect(findOverlap({ start: h(12), end: h(14) }, blocks)).toEqual(blocks[0]);
    expect(findOverlap({ start: h(13), end: h(14) }, blocks)).toBeUndefined();
  });

  it("validates a day's blocks", () => {
    expect(validateBlocks([{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }])).toBeNull();
    expect(validateBlocks([{ start: h(10), end: h(9) }])).toMatch(/after start/);
    expect(validateBlocks([{ start: h(10), end: h(13) }, { start: h(12), end: h(14) }])).toMatch(/overlaps/);
  });

  it("requires hours on days that are on", () => {
    expect(validateWeek(DESIGN_WEEKLY_HOURS)).toBeNull();
    const week = DESIGN_WEEKLY_HOURS.map((d, i) => (i === 0 ? { enabled: true, blocks: [] } : d));
    expect(validateWeek(week)).toMatch(/Monday/);
  });

  it("suggests the next free block after the last one (7–9 PM after 3–6 PM)", () => {
    expect(suggestBlock(DESIGN_WEEKLY_HOURS[0].blocks)).toEqual({ start: h(19), end: h(21) });
    expect(suggestBlock([])).toEqual({ start: h(10), end: h(18) });
  });
});

describe("copy hours", () => {
  it("pre-ticks the other weekdays and flags Sunday as 'turns it on' (C26)", () => {
    expect(defaultCopySelection(DESIGN_WEEKLY_HOURS, 0)).toEqual([1, 2, 3, 4]);
    const sunday = copyTargets(DESIGN_WEEKLY_HOURS, 0).find((t) => t.day === 6)!;
    expect(sunday.turnsOn).toBe(true);
    expect(copyButtonLabel([1, 2, 3, 4])).toBe("Copy to 4 days");
  });

  it("detects days that already have the same hours (C26b)", () => {
    const week = applyCopy(DESIGN_WEEKLY_HOURS, 0, [1, 2, 3, 4]);
    expect(week[3]).toEqual(week[0]);
    const targets = copyTargets(week, 1);
    const same = targets.filter((t) => t.same).map((t) => t.day);
    expect(same).toEqual([0, 2, 3, 4]);
    expect(sameHoursNote(same)).toBe("Mon, Wed, Thu and Fri already have these hours — nothing to copy there.");
    expect(defaultCopySelection(week, 1)).toEqual([5]);
    expect(copyButtonLabel([5])).toBe("Copy to Saturday");
  });

  it("turns days on when copying, and doesn't share block objects", () => {
    const week = applyCopy(DESIGN_WEEKLY_HOURS, 0, [6]);
    expect(week[6].enabled).toBe(true);
    expect(week[6].blocks).toEqual(week[0].blocks);
    expect(week[6].blocks[0]).not.toBe(week[0].blocks[0]);
    expect(weeksEqual(week, DESIGN_WEEKLY_HOURS)).toBe(false);
  });

  it("singular note for one day", () => {
    expect(sameHoursNote([2])).toBe("Wed already has these hours — nothing to copy there.");
    expect(sameHoursNote([])).toBeNull();
  });

  it("treats two switched-off days as the same", () => {
    const off: WeeklyHours = DESIGN_WEEKLY_HOURS.map(() => ({ enabled: false, blocks: [] }));
    expect(copyTargets(off, 6).every((t) => t.same)).toBe(true);
  });
});
