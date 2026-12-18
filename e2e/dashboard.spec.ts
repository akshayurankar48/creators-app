import { expect, test } from "@playwright/test";
import { resetDemo, signInAsDemo } from "./helpers";

test.describe("Dashboard pages", () => {
  test.beforeEach(async ({ page }) => {
    await signInAsDemo(page);
    await resetDemo(page);
  });

  test("every sidebar page loads with real content", async ({ page, isMobile }) => {
    const pages: [string, RegExp][] = [
      ["/dashboard", /Good (morning|afternoon|evening), Aanya/],
      ["/dashboard/messages", /^Messages$/],
      ["/dashboard/analytics", /^Analytics$/],
      ["/dashboard/brands", /^Brands & Work$/],
      ["/dashboard/dm-automation", /^DM Automation$/],
      ["/dashboard/scheduling", /^Scheduling Posts$/],
      ["/dashboard/wallet", /^Wallet & Earnings$/],
      ["/dashboard/learn", /^Learn & Earn$/],
    ];
    for (const [path, heading] of pages) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    }
    await page.goto("/dashboard/wallet");
    await expect(page.getByText("Refunded to fan", { exact: false })).toBeVisible();
    if (!isMobile) {
      await page.getByRole("link", { name: "Scheduling Posts" }).click();
      await expect(page).toHaveURL(/\/dashboard\/scheduling/);
    }
  });

  test("schedule a post, then delete it", async ({ page }) => {
    await page.goto("/dashboard/scheduling");
    await expect(page.getByRole("heading", { name: "Scheduled (2)" })).toBeVisible();
    await page.getByLabel("Caption").fill("Test post from the e2e suite");
    await page.getByRole("button", { name: "Schedule post" }).click();
    await expect(page.getByText("Test post from the e2e suite")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Scheduled (3)" })).toBeVisible();
    const item = page.locator("li", { hasText: "Test post from the e2e suite" });
    await item.getByRole("button", { name: "Delete scheduled post" }).click();
    await expect(page.getByText("Test post from the e2e suite")).toHaveCount(0);
  });

  test("DM automation settings save", async ({ page }) => {
    await page.goto("/dashboard/dm-automation");
    await page.getByText("Auto-reply to DMs").click();
    await expect(page.getByRole("switch")).toBeChecked();
    await page.getByLabel("Keyword", { exact: true }).fill("collab");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Saved. New DMs with your keyword get this reply.")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Keyword", { exact: true })).toHaveValue("collab");
  });
});
