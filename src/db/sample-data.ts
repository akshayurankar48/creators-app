import { TZDate } from "@date-fns/tz";
import { addDays, addMinutes, format } from "date-fns";
import { eq } from "drizzle-orm";
import type { DB } from "./index";
import { availability, booking, dmAutomation, pricing, scheduledPost, unavailableDays, type Pricing, type WeeklyHours } from "./schema";

export const DEFAULT_TZ = "Asia/Kolkata";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/** Weekly hours exactly as shown on C5 (Availability). Index 0 = Monday. */
export const DESIGN_WEEKLY_HOURS: WeeklyHours = [
  { enabled: true, blocks: [{ start: h(10), end: h(13) }, { start: h(15), end: h(18) }] },
  { enabled: true, blocks: [{ start: h(10), end: h(13) }, { start: h(14), end: h(18) }] },
  { enabled: true, blocks: [{ start: h(10), end: h(18) }] },
  { enabled: true, blocks: [{ start: h(11), end: h(13) }, { start: h(14), end: h(18) }] },
  { enabled: true, blocks: [{ start: h(10), end: h(16) }] },
  { enabled: true, blocks: [{ start: h(11), end: h(14) }] },
  { enabled: false, blocks: [] },
];

export const DEFAULT_PRICING: Pricing = {
  video: [
    { duration: 15, price: 800, enabled: true },
    { duration: 30, price: 1500, enabled: true },
    { duration: 60, price: 2800, enabled: false },
  ],
  voice: [
    { duration: 15, price: 800, enabled: true },
    { duration: 30, price: 1200, enabled: true },
    { duration: 60, price: 2200, enabled: false },
  ],
  brandMin: 5000,
};

/** A wall-clock time in the creator's timezone, `days` from today. */
function at(now: Date, tz: string, days: number, hours: number, minutes = 0) {
  const d = addDays(new TZDate(now, tz), days);
  return new TZDate(d.getFullYear(), d.getMonth(), d.getDate(), hours, minutes, 0, tz);
}

/**
 * Sample call requests and booked calls matching the Bookings frames (C1, C23, C32…),
 * placed relative to `now` so the live demo always looks like the design.
 */
export function sampleBookings(creatorId: string, now = new Date(), tz = DEFAULT_TZ) {
  // Next call ("Kabir Singh", Today · in 2h 15m), rounded to the next 5 minutes.
  const kabirStart = new Date(Math.ceil(addMinutes(now, 135).getTime() / 300_000) * 300_000);
  const priyaStart = at(now, tz, 3, 16);
  const base = { creatorId };
  return [
    {
      ...base,
      requesterKind: "fan" as const,
      requesterName: "Priya Sharma",
      requesterHandle: "priya.wellness",
      requesterNote: "First-time booking",
      fanSince: "Aug 2026",
      message:
        "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
      callType: "video" as const,
      durationMin: 30,
      priceInr: 1500,
      startsAt: priyaStart,
      respondBy: addMinutes(now, 22 * 60),
      status: "pending" as const,
    },
    {
      ...base,
      requesterKind: "fan" as const,
      requesterName: "Rohan Mehta",
      requesterHandle: "rohan.lifts",
      requesterNote: "Booked 2 calls before",
      fanSince: "Mar 2026",
      message: "Quick fitness Q&A, following up on your last reel.",
      callType: "voice" as const,
      durationMin: 15,
      priceInr: 800,
      startsAt: at(now, tz, 4, 11),
      respondBy: addMinutes(now, 40 * 60),
      status: "pending" as const,
    },
    {
      ...base,
      requesterKind: "brand" as const,
      requesterName: "boAt Lifestyle",
      requesterHandle: "boat.nirvana",
      requesterNote: "Collab call · Audio launch",
      message: "We'd love to explore a launch collab for our new earbuds.",
      callType: "video" as const,
      durationMin: 30,
      priceInr: 6000,
      startsAt: priyaStart, // same slot as Priya → "1 other request for this time"
      respondBy: addMinutes(now, 30 * 60),
      status: "pending" as const,
    },
    {
      ...base,
      requesterKind: "brand" as const,
      requesterName: "Sugar Cosmetics",
      requesterHandle: "trysugar",
      requesterNote: "Collab call · Festive campaign",
      message: "Looking for a creator partner for our festive campaign.",
      callType: "video" as const,
      durationMin: 30,
      priceInr: 7500,
      startsAt: at(now, tz, 5, 15),
      respondBy: addMinutes(now, 44 * 60),
      status: "pending" as const,
    },
    {
      ...base,
      requesterKind: "fan" as const,
      requesterName: "Kabir Singh",
      requesterHandle: "kabir.moves",
      requesterNote: "Booked 1 call before",
      callType: "video" as const,
      durationMin: 30,
      priceInr: 1500,
      startsAt: kabirStart,
      status: "accepted" as const,
      decidedAt: addDays(now, -2),
    },
    {
      ...base,
      requesterKind: "fan" as const,
      requesterName: "Ananya Rao",
      requesterHandle: "ananya.reads",
      requesterNote: "First-time booking",
      callType: "voice" as const,
      durationMin: 15,
      priceInr: 800,
      startsAt: at(now, tz, 2, 18),
      status: "accepted" as const,
      decidedAt: addDays(now, -1),
    },
    {
      ...base,
      requesterKind: "fan" as const,
      requesterName: "Meera Iyer",
      requesterHandle: "meera.cooks",
      requesterNote: "Booked 3 calls before",
      callType: "video" as const,
      durationMin: 30,
      priceInr: 1500,
      startsAt: at(now, tz, 5, 12),
      status: "accepted" as const,
      decidedAt: addDays(now, -1),
    },
    {
      ...base,
      requesterKind: "brand" as const,
      requesterName: "Mamaearth",
      requesterHandle: "mamaearth.in",
      requesterNote: "Collab call",
      callType: "video" as const,
      durationMin: 30,
      priceInr: 8000,
      startsAt: at(now, tz, 6, 14),
      status: "accepted" as const,
      decidedAt: addDays(now, -3),
    },
    // Completed calls (feed the stat cards, "+N from last week" and "Earned from calls").
    ...[
      { name: "Ishaan Verma", handle: "ishaan.runs", type: "video" as const, dur: 30, price: 1500, day: -3, hour: 17 },
      { name: "Zoya Khan", handle: "zoya.sketches", type: "voice" as const, dur: 15, price: 800, day: -6, hour: 12 },
      { name: "Nykaa", handle: "nykaa", type: "video" as const, dur: 30, price: 7000, day: -12, hour: 15, brand: true },
      { name: "Arjun Nair", handle: "arjun.codes", type: "video" as const, dur: 30, price: 1500, day: -26, hour: 11 },
      { name: "Sara Thomas", handle: "sara.bakes", type: "voice" as const, dur: 30, price: 1200, day: -33, hour: 18 },
      { name: "Lenskart", handle: "lenskart", type: "video" as const, dur: 30, price: 8000, day: -29, hour: 16, brand: true },
      { name: "Zomato", handle: "zomato", type: "video" as const, dur: 30, price: 7500, day: -38, hour: 14, brand: true },
    ].map((c) => ({
      ...base,
      requesterKind: c.brand ? ("brand" as const) : ("fan" as const),
      requesterName: c.name,
      requesterHandle: c.handle,
      requesterNote: c.brand ? "Collab call" : "Booked 1 call before",
      callType: c.type,
      durationMin: c.dur,
      priceInr: c.price,
      startsAt: at(now, tz, c.day, c.hour),
      status: "accepted" as const,
      decidedAt: addDays(now, c.day - 2),
    })),
    // A declined request (refunded): feeds Wallet "Refunded" and Messages.
    {
      ...base,
      requesterKind: "fan" as const,
      requesterName: "Neel Kapoor",
      requesterHandle: "neel.k",
      requesterNote: "First-time booking",
      message: "Could we do a quick chat about your editing setup?",
      callType: "voice" as const,
      durationMin: 15,
      priceInr: 800,
      startsAt: at(now, tz, -4, 12),
      status: "declined" as const,
      declineReason: "Fully booked this week",
      decidedAt: at(now, tz, -6, 9),
    },
  ];
}

/** "Travelling" block shown on C5 (Oct 15–18 in the design), placed 10–13 days out. */
export function sampleUnavailable(userId: string, now = new Date(), tz = DEFAULT_TZ) {
  const day = (n: number) => format(addDays(new TZDate(now, tz), n), "yyyy-MM-dd");
  return [{ userId, startDate: day(10), endDate: day(13), note: "Travelling" }];
}

/** Availability + pricing + unavailable days + calls for one creator. Replaces existing rows. */
export async function seedCreatorBookings(db: DB, userId: string, now = new Date()) {
  await db.transaction(async (tx) => {
    await tx.delete(booking).where(eq(booking.creatorId, userId));
    await tx.delete(unavailableDays).where(eq(unavailableDays.userId, userId));
    await tx.delete(availability).where(eq(availability.userId, userId));
    await tx.delete(pricing).where(eq(pricing.userId, userId));
    await tx.delete(scheduledPost).where(eq(scheduledPost.userId, userId));
    await tx.delete(dmAutomation).where(eq(dmAutomation.userId, userId));
    await tx.insert(availability).values({ userId, weekly: DESIGN_WEEKLY_HOURS });
    await tx.insert(pricing).values({ userId, plans: DEFAULT_PRICING });
    await tx.insert(unavailableDays).values(sampleUnavailable(userId, now));
    await tx.insert(booking).values(sampleBookings(userId, now));
    await tx.insert(scheduledPost).values([
      { userId, caption: "Morning routine flatlay: the 5 things on my desk before 7 AM ☀️", audience: "public", scheduledAt: at(now, DEFAULT_TZ, 1, 9) },
      { userId, caption: "Members bonus: full studio walkthrough + gear list", audience: "members", scheduledAt: at(now, DEFAULT_TZ, 3, 19) },
    ]);
  });
}

/** Sample calls only (used after a new creator saves availability for the first time). */
export async function seedSampleCalls(db: DB, userId: string, now = new Date()) {
  const existing = await db.select({ id: booking.id }).from(booking).where(eq(booking.creatorId, userId)).limit(1);
  if (existing.length) return;
  await db.insert(booking).values(sampleBookings(userId, now));
}
