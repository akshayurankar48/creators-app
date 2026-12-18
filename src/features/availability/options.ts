export const BREAK_OPTIONS = [0, 5, 10, 15, 30] as const;
export const NOTICE_OPTIONS = [2, 12, 24, 48] as const;
export const BOOK_AHEAD_OPTIONS = [7, 14, 30, 60, 90] as const;

export const RECOMMENDED_RULES = { breakMinutes: 15, noticeHours: 24, bookAheadDays: 30 } as const;

export const breakLabel = (m: number) => `${m} min`;
export const noticeLabel = (h: number) => `${h} hours`;
export const bookAheadLabel = (d: number) => `${d} days ahead`;

/** Timezones offered in the picker. Abbreviation is what the trigger shows, e.g. "Asia/Kolkata (IST)". */
export const TIMEZONES: { id: string; abbr: string }[] = [
  { id: "Asia/Kolkata", abbr: "IST" },
  { id: "Asia/Dubai", abbr: "GST" },
  { id: "Asia/Singapore", abbr: "SGT" },
  { id: "Asia/Tokyo", abbr: "JST" },
  { id: "Australia/Sydney", abbr: "AET" },
  { id: "Europe/London", abbr: "UK" },
  { id: "Europe/Berlin", abbr: "CET" },
  { id: "America/New_York", abbr: "ET" },
  { id: "America/Chicago", abbr: "CT" },
  { id: "America/Los_Angeles", abbr: "PT" },
  { id: "UTC", abbr: "UTC" },
];

export const TIMEZONE_IDS = TIMEZONES.map((t) => t.id);

export function timezoneLabel(id: string) {
  const tz = TIMEZONES.find((t) => t.id === id);
  return tz ? `${tz.id} (${tz.abbr})` : id;
}

/** "GMT+5:30" for the zone right now. */
export function gmtOffset(id: string, now = new Date()) {
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone: id, timeZoneName: "shortOffset" })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName")?.value;
    return part === "GMT" ? "GMT+0" : (part ?? "");
  } catch {
    return "";
  }
}
