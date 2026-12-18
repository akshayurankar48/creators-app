import { z } from "zod";

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;

export const usernameSchema = z
  .string()
  .trim()
  .min(USERNAME_MIN, `Username must be at least ${USERNAME_MIN} characters.`)
  .max(USERNAME_MAX, `Username must be ${USERNAME_MAX} characters or fewer.`)
  .regex(/^[a-z0-9._]+$/, "Use lowercase letters, numbers, dots or underscores.");

export const nameSchema = (label: string) =>
  z.string().trim().min(1, `${label} is required.`).max(60, `${label} must be 60 characters or fewer.`);

/** Cropped avatar: a small JPEG data URL (256px). Capped well below 200 KB. */
export const avatarSchema = z
  .string()
  .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/, "A profile photo is required")
  .max(200_000, "A profile photo is required");

export const profileSchema = z.object({
  firstName: nameSchema("First name"),
  lastName: nameSchema("Last name"),
  username: usernameSchema,
  avatarUrl: avatarSchema,
});

export type ProfileInput = z.input<typeof profileSchema>;

/** Lowercase, keep only characters a username may contain (used while typing). */
export function normalizeUsername(raw: string) {
  return raw.toLowerCase().replace(/\s+/g, "");
}

/** "Aanya Kapoor" → "aanya": letters and digits only. */
function slug(raw: string) {
  return raw
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Username ideas, best first (3f "Try:" chips): first.last, first_l, itsfirst, then
 * numbered fallbacks so there is always something free to offer.
 */
export function usernameCandidates(firstName: string, lastName: string, taken: string) {
  const f = slug(firstName) || slug(taken) || "creator";
  const l = slug(lastName);
  const base = [
    l ? `${f}.${l}` : `${f}.official`,
    l ? `${f}_${l[0]}` : `${f}_hq`,
    `its${f}`,
    l ? `${f}${l}` : `the${f}`,
    `${f}.studio`,
    `hey${f}`,
  ];
  const numbered = Array.from({ length: 6 }, (_, i) => `${f}${i + 1}`);
  const seen = new Set<string>([taken]);
  const out: string[] = [];
  for (const c of [...base, ...numbered]) {
    const v = c.slice(0, USERNAME_MAX).replace(/[._]+$/, "");
    if (seen.has(v) || !usernameSchema.safeParse(v).success) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}

export const SITE_COLORS = [
  { id: "purple", label: "Purple", hex: "#592EFF" },
  { id: "charcoal", label: "Charcoal", hex: "#000000" },
  { id: "orange", label: "Orange", hex: "#FF4D00" },
  { id: "red", label: "Red", hex: "#E9281F" },
] as const;

export const SITE_FONTS = [
  { id: "geist", label: "Geist", className: "font-sans" },
  { id: "figtree", label: "Figtree", className: "font-figtree" },
  { id: "dmsans", label: "DM Sans", className: "font-dmsans" },
  { id: "urbanist", label: "Urbanist", className: "font-urbanist" },
] as const;

export type SiteColor = (typeof SITE_COLORS)[number]["id"];
export type SiteFont = (typeof SITE_FONTS)[number]["id"];

export const websiteSchema = z.object({
  color: z.enum(SITE_COLORS.map((c) => c.id) as [SiteColor, ...SiteColor[]]),
  font: z.enum(SITE_FONTS.map((f) => f.id) as [SiteFont, ...SiteFont[]]),
});

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** File picker check before cropping (3f photo-too-large). */
export function checkPhotoFile(file: { type: string; size: number }): "ok" | "too-large" | "bad-type" {
  if (file.type !== "image/png" && file.type !== "image/jpeg") return "bad-type";
  if (file.size > MAX_PHOTO_BYTES) return "too-large";
  return "ok";
}
