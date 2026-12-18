import { describe, expect, it } from "vitest";
import { checkPhotoFile, MAX_PHOTO_BYTES, normalizeUsername, profileSchema, usernameCandidates, usernameSchema, websiteSchema } from "./schema";

describe("usernameSchema", () => {
  it("accepts 3–30 lowercase letters, numbers, dots, underscores", () => {
    for (const ok of ["aanya", "aanya.kapoor", "aanya_k", "a1b", "x".repeat(30)]) expect(usernameSchema.safeParse(ok).success).toBe(true);
  });
  it("rejects short, long, uppercase and other characters", () => {
    for (const bad of ["ab", "x".repeat(31), "Aanya", "aanya-k", "aan ya", "aanya!"]) expect(usernameSchema.safeParse(bad).success).toBe(false);
  });
});

describe("normalizeUsername", () => {
  it("lowercases and strips whitespace", () => expect(normalizeUsername(" Aanya Kapoor ")).toBe("aanyakapoor"));
});

describe("usernameCandidates", () => {
  it("matches the 3f suggestions order", () => {
    expect(usernameCandidates("Aanya", "Kapoor", "aanya").slice(0, 3)).toEqual(["aanya.kapoor", "aanya_k", "itsaanya"]);
  });
  it("never suggests the taken name and always returns valid usernames", () => {
    const out = usernameCandidates("Zoë", "", "zoe");
    expect(out).not.toContain("zoe");
    expect(out.length).toBeGreaterThan(3);
    for (const c of out) expect(usernameSchema.safeParse(c).success).toBe(true);
  });
  it("truncates long names to 30 characters", () => {
    for (const c of usernameCandidates("a".repeat(40), "b".repeat(40), "x")) expect(c.length).toBeLessThanOrEqual(30);
  });
});

describe("checkPhotoFile", () => {
  it("accepts PNG/JPG up to 5MB", () => {
    expect(checkPhotoFile({ type: "image/png", size: MAX_PHOTO_BYTES })).toBe("ok");
    expect(checkPhotoFile({ type: "image/jpeg", size: 1000 })).toBe("ok");
  });
  it("flags big files and other types", () => {
    expect(checkPhotoFile({ type: "image/png", size: MAX_PHOTO_BYTES + 1 })).toBe("too-large");
    expect(checkPhotoFile({ type: "image/gif", size: 10 })).toBe("bad-type");
  });
});

describe("profileSchema", () => {
  const base = { firstName: "Aanya", lastName: "Kapoor", username: "aanya", avatarUrl: "data:image/jpeg;base64,AAAA" };
  it("requires a JPEG data-URL photo", () => {
    expect(profileSchema.safeParse(base).success).toBe(true);
    expect(profileSchema.safeParse({ ...base, avatarUrl: "" }).success).toBe(false);
    expect(profileSchema.safeParse({ ...base, avatarUrl: "https://evil.example/x.jpg" }).success).toBe(false);
  });
  it("requires names", () => expect(profileSchema.safeParse({ ...base, firstName: " " }).success).toBe(false));
});

describe("websiteSchema", () => {
  it("only allows the four colours and fonts", () => {
    expect(websiteSchema.safeParse({ color: "orange", font: "dmsans" }).success).toBe(true);
    expect(websiteSchema.safeParse({ color: "pink", font: "geist" }).success).toBe(false);
  });
});
