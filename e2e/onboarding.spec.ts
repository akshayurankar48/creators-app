import { expect, test } from "@playwright/test";
import { BASE_URL } from "./helpers";

const unique = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;

test.describe("Creator onboarding (3f profile → 3g website)", () => {
  test("new creator completes profile and website, lands on bookings", async ({ page }) => {
    const id = unique();
    const res = await page.request.post("/api/auth/sign-up/email", {
      data: { email: `onb${id}@example.com`, password: "Test@1234", name: `onb${id}` },
      headers: { origin: BASE_URL },
    });
    expect(res.ok()).toBeTruthy();

    await page.goto("/onboarding/profile");
    await expect(page.getByRole("heading", { name: "Complete your profile" })).toBeVisible();
    const cont = page.getByRole("button", { name: "Continue" });
    await expect(cont).toBeDisabled();

    await page.getByLabel("First Name").fill("Aanya");
    await page.getByLabel("Last Name").fill("Kapoor");
    await page.getByLabel("Username").fill("aanya");
    await expect(page.getByText("creators.app/aanya")).toBeVisible();

    // Username taken (demo user owns "aanya") → error + suggestion chips that fill the field.
    await expect(page.getByText("This username is already taken.")).toBeVisible();
    // Suggestions (first.last, first_l, itsfirst, …) only list free names; earlier runs may own some.
    const chips = page.getByRole("list", { name: "Available usernames" }).getByRole("button");
    await expect(chips.first()).toBeVisible();

    // Photo is required.
    await cont.click();
    await expect(page.getByText("A profile photo is required")).toBeVisible();
    await expect(cont).toBeDisabled();

    // Too large.
    await page.getByTestId("photo-input").setInputFiles({
      name: "big.png",
      mimeType: "image/png",
      buffer: Buffer.alloc(6 * 1024 * 1024),
    });
    await expect(page.getByText("This file is too large. Please use a PNG or JPG under 5MB.")).toBeVisible();

    // Undecodable file → Upload failed → Cancel.
    await page.getByTestId("photo-input").setInputFiles("e2e/fixtures/broken.png");
    await expect(page.getByRole("dialog")).toContainText("Check your connection and try again.");
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();

    // Upload, zoom, crop, save.
    await page.getByTestId("photo-input").setInputFiles("e2e/fixtures/avatar.png");
    await expect(page.getByRole("heading", { name: "Crop your photo" })).toBeVisible();
    await page.getByRole("slider", { name: "Zoom" }).focus();
    await page.keyboard.press("ArrowRight");
    await page.getByRole("button", { name: "Save Photo" }).click();
    await expect(page.getByRole("button", { name: "Replace Photo" })).toBeVisible();
    await expect(page.getByAltText("Your profile photo")).toHaveAttribute("src", /^data:image\/jpeg/);

    // Pick a suggestion, continue.
    const suggested = (await chips.first().textContent())!.trim();
    await chips.first().click();
    const chosen = await page.getByLabel("Username").inputValue();
    expect(chosen).toBe(suggested);
    await expect(page.getByText("This username is already taken.")).toBeHidden();
    await expect(cont).toBeEnabled();
    await cont.click();

    // Website step.
    await expect(page).toHaveURL(/\/onboarding\/website/);
    await expect(page.getByRole("heading", { name: "Here's your website" })).toBeVisible();
    await expect(page.getByText(`creators.app/${chosen}`)).toBeVisible();
    await page.getByRole("radio", { name: "Orange" }).click();
    await expect(page.getByRole("radio", { name: "Orange" })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("radio", { name: /DM Sans/ }).click();
    await expect(page.getByRole("radio", { name: /DM Sans/ })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("button", { name: "Complete Building the Website" }).click();
    await expect(page).toHaveURL(/\/bookings/);

    // Choices were saved: revisiting the website step shows them.
    await page.goto("/onboarding/website");
    await expect(page.getByRole("radio", { name: "Orange" })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByRole("radio", { name: /DM Sans/ })).toHaveAttribute("aria-checked", "true");
  });

  test("skip to dashboard also finishes onboarding", async ({ page }) => {
    const id = unique();
    await page.request.post("/api/auth/sign-up/email", {
      data: { email: `onbs${id}@example.com`, password: "Test@1234", name: `onbs${id}` },
      headers: { origin: BASE_URL },
    });
    await page.goto("/onboarding/profile");
    await page.getByLabel("First Name").fill("Sam");
    await page.getByLabel("Last Name").fill("Rao");
    await page.getByLabel("Username").fill(`sam${id}`.slice(0, 30));
    await page.getByTestId("photo-input").setInputFiles("e2e/fixtures/avatar.png");
    await page.getByRole("button", { name: "Save Photo" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL(/\/onboarding\/website/);
    await page.getByRole("button", { name: "Skip to Dashboard" }).click();
    await expect(page).toHaveURL(/\/bookings/);
    await page.goto("/continue");
    await expect(page).toHaveURL(/\/bookings/);
  });
});
