import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

/** One row per creator: profile (3f) + website look (3g) + onboarding progress. */
export const creatorProfile = pgTable("creator_profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  username: text("username").notNull().unique(),
  avatarUrl: text("avatar_url"),
  siteColor: text("site_color").notNull().default("purple"),
  siteFont: text("site_font").notNull().default("geist"),
  websiteCompletedAt: timestamp("website_completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A time block in minutes from midnight, creator's timezone. */
export type TimeBlock = { start: number; end: number };
/** Index 0 = Monday … 6 = Sunday. */
export type WeeklyHours = { enabled: boolean; blocks: TimeBlock[] }[];

/** C5 Availability: weekly hours + booking rules. Absent row = bookings not set up yet (C0). */
export const availability = pgTable("availability", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  timezone: text("timezone").notNull().default("Asia/Kolkata"),
  weekly: jsonb("weekly").$type<WeeklyHours>().notNull(),
  breakMinutes: integer("break_minutes").notNull().default(15),
  noticeHours: integer("notice_hours").notNull().default(24),
  bookAheadDays: integer("book_ahead_days").notNull().default(30),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** C27 Unavailable days (inclusive date range). */
export const unavailableDays = pgTable(
  "unavailable_days",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("unavailable_days_user_idx").on(t.userId)],
);

export type PriceRow = { duration: number; price: number; enabled: boolean };
export type Pricing = { video: PriceRow[]; voice: PriceRow[]; brandMin: number };

/** Pricing tab (designed for this build; not in the Figma). */
export const pricing = pgTable("pricing", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  plans: jsonb("plans").$type<Pricing>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const requesterKind = pgEnum("requester_kind", ["fan", "brand"]);
export const callType = pgEnum("call_type", ["video", "voice"]);
export const bookingStatus = pgEnum("booking_status", [
  "pending",
  "accepted",
  "declined",
  "cancelled",
  "expired",
]);

/** Call requests (pending) and booked calls (accepted). */
export const booking = pgTable(
  "booking",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    creatorId: text("creator_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    requesterKind: requesterKind("requester_kind").notNull().default("fan"),
    requesterName: text("requester_name").notNull(),
    requesterHandle: text("requester_handle").notNull(),
    requesterAvatar: text("requester_avatar"),
    /** e.g. "First-time booking", "Booked 2 calls before" */
    requesterNote: text("requester_note"),
    fanSince: text("fan_since"),
    message: text("message"),
    callType: callType("call_type").notNull(),
    durationMin: integer("duration_min").notNull(),
    priceInr: integer("price_inr").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    respondBy: timestamp("respond_by", { withTimezone: true }),
    status: bookingStatus("status").notNull().default("pending"),
    declineReason: text("decline_reason"),
    declineMessage: text("decline_message"),
    sendBookingLink: boolean("send_booking_link"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("booking_creator_idx").on(t.creatorId, t.status),
    // "The first one you accept gets the slot": one accepted call per creator per start time.
    uniqueIndex("booking_one_accepted_per_slot")
      .on(t.creatorId, t.startsAt)
      .where(sql`${t.status} = 'accepted'`),
  ],
);

/** DM Automation settings (dashboard extra, not in the Figma). */
export const dmAutomation = pgTable("dm_automation", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  enabled: boolean("enabled").notNull().default(false),
  keyword: text("keyword").notNull().default("call"),
  reply: text("reply").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});


/** Scheduling Posts (dashboard extra, not in the Figma). */
export const scheduledPost = pgTable(
  "scheduled_post",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    caption: text("caption").notNull(),
    audience: text("audience").notNull().default("public"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("scheduled_post_user_idx").on(t.userId, t.scheduledAt)],
);
