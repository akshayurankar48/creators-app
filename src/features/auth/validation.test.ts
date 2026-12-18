import { describe, expect, it } from "vitest";
import { emailSchema, formatIndianMobile, isStrongPassword, maskPhoneInput, normalizeIndianMobile } from "./validation";

describe("email", () => {
  it("accepts and normalises valid emails", () => {
    expect(emailSchema.parse("  Aanya@Example.com ")).toBe("aanya@example.com");
  });
  it("rejects the 3a error example", () => {
    expect(emailSchema.safeParse("aanya.kapoor").success).toBe(false);
  });
});

describe("password strength (3c)", () => {
  it.each([
    ["weak123", false],
    ["password", false],
    ["Passw0rd", false],
    ["Demo@1234", true],
    ["a1!aaaaa", true],
  ])("%s → %s", (pw, ok) => expect(isStrongPassword(pw)).toBe(ok));
});

describe("Indian mobile numbers", () => {
  it("normalises common formats to E.164", () => {
    expect(normalizeIndianMobile("+91 98765 43210")).toBe("+919876543210");
    expect(normalizeIndianMobile("9876543210")).toBe("+919876543210");
    expect(normalizeIndianMobile("919876543210")).toBe("+919876543210");
  });
  it("rejects invalid numbers", () => {
    expect(normalizeIndianMobile("12345")).toBeNull();
    expect(normalizeIndianMobile("5876543210")).toBeNull();
  });
  it("formats and masks like the design", () => {
    expect(formatIndianMobile("+919876543210")).toBe("+91 98765 43210");
    expect(maskPhoneInput("98765")).toBe("+91 98765");
    expect(maskPhoneInput("9876543210")).toBe("+91 98765 43210");
    expect(maskPhoneInput("+91 98765 432109")).toBe("+91 98765 43210");
  });
});
