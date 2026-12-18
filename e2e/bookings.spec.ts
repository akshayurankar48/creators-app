import { expect, test, type Page } from "@playwright/test";
import { resetDemo, signInAsDemo } from "./helpers";

async function openBookings(page: Page, query = "") {
  await signInAsDemo(page);
  await resetDemo(page);
  await page.goto(`/bookings${query}`);
  // Wait for real request cards, not the loading skeleton.
  await expect(page.getByRole("heading", { name: "Priya Sharma" }).first()).toBeVisible();
}

const card = (page: Page, name: string) => page.locator("article", { has: page.getByRole("heading", { name }) });

test.describe("Bookings: calls", () => {
  test("view details opens the request side panel", async ({ page }) => {
    await openBookings(page);
    await card(page, "Priya Sharma").getByRole("button", { name: "View details" }).click();
    const panel = page.getByRole("dialog");
    await expect(panel.getByText("₹1,500 paid")).toBeVisible();
    await expect(panel.getByText(/Excited to chat about my wellness routine/)).toBeVisible();
    await expect(page).toHaveURL(/request=/);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });

  test("decline with a reason refunds, and Undo restores the request", async ({ page }) => {
    await openBookings(page);
    await card(page, "Priya Sharma").getByRole("button", { name: "Decline" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: /Decline Priya.s request\?/ })).toBeVisible();
    await dialog.getByRole("radio", { name: "Fully booked this week" }).click();
    await dialog.getByRole("textbox").fill("So sorry Priya, fully booked this week!");
    await expect(dialog.getByText("39 / 300")).toBeVisible();
    await dialog.getByRole("button", { name: "Decline request" }).click();

    await expect(page.getByText("Request declined · Priya is refunded ₹1,500")).toBeVisible();
    await expect(card(page, "Priya Sharma")).toHaveCount(0);

    await page.getByRole("button", { name: "Undo" }).click();
    await expect(card(page, "Priya Sharma")).toHaveCount(1);
  });

  test("accepting a request books the call", async ({ page }) => {
    await openBookings(page);
    await card(page, "Rohan Mehta").getByRole("button", { name: "Accept" }).click();
    await expect(page.getByText(/Request accepted · Rohan is booked/)).toBeVisible();
    await expect(page.getByText("Rohan Mehta").first()).toBeVisible();
  });

  test("an upcoming call can be cancelled from its menu", async ({ page }) => {
    await openBookings(page);
    await page.getByRole("button", { name: "More actions for your call with Ananya Rao" }).click();
    await page.getByRole("menuitem", { name: "Cancel call" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Cancel call" }).click();
    await expect(page.getByText("Call cancelled · Ananya is refunded ₹800")).toBeVisible();
  });

  test("join window and live states (demo clock)", async ({ page }) => {
    await openBookings(page, "?demoNow=join");
    await expect(page.getByRole("button", { name: "Join call" })).toBeVisible();

    // C51: the reminder shows on any other signed-in page.
    await page.goto("/dashboard?demoNow=join");
    await expect(page.getByText("Your call with Kabir is coming up")).toBeVisible();
    await expect(page.getByRole("button", { name: "Open lobby" })).toBeVisible();

    // C51b: once the call has started.
    await page.goto("/dashboard?demoNow=live");
    await expect(page.getByText(/Kabir is waiting/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Join now" }).first()).toBeVisible();
  });
});
