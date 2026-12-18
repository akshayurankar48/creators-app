import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email();

/** 8+ characters with at least one letter, one number and one symbol (copy from 3c error). */
export function isStrongPassword(value: string) {
  return value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value) && /[^A-Za-z0-9]/.test(value);
}

/** Indian mobile numbers: 10 digits starting 6–9, with or without +91 / spaces. */
export function normalizeIndianMobile(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return `+91${digits}`;
}

/** "+919876543210" → "+91 98765 43210" (format used in 3a/3e). */
export function formatIndianMobile(e164: string) {
  const d = e164.replace(/\D/g, "").slice(-10);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

/** Live input mask for the phone field: keeps "+91 " prefix and groups 5+5. */
export function maskPhoneInput(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length > 10) digits = digits.slice(2);
  digits = digits.slice(0, 10);
  if (!digits) return "";
  return `+91 ${digits.slice(0, 5)}${digits.length > 5 ? " " + digits.slice(5) : ""}`;
}
