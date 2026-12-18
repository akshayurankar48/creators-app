import { expect, test, type Page } from "@playwright/test";
import { resetDemo, signInAsDemo } from "./helpers";

const TZ = "Asia/Kolkata";

/** "yyyy-MM-dd" for today + n days in the creator's timezone. */
function dayIn(n: number) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(Date.now() + n * 864e5));
}

/** Calendar button label, e.g. "Monday, December 21, 2026". */
function dayLabel(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

async function clickDay(page: Page, ymd: string) {
  const dialog = page.getByRole("dialog");
  const btn = dialog.getByRole("button", { name: dayLabel(ymd), exact: true });
  if (!(await btn.isVisible())) await dialog.getByRole("button", { name: "Next month" }).click();
  await btn.click();
}

async function openAvailability(page: Page) {
  await page.goto("/bookings/availability");
  await expect(page.getByRole("heading", { name: "Weekly hours" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Monday .* edit$/ }).first()).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await signInAsDemo(page);
  await resetDemo(page);
});

test.afterAll(async ({ browser }) => {
  const page = await browser.newPage();
  await signInAsDemo(page);
  await resetDemo(page);
  await page.close();
});

test("add hours, save, see the toast, and the hours stick", async ({ page }) => {
  await openAvailability(page);
  const save = page.getByRole("button", { name: "Save availability" });
  await expect(save).toBeDisabled();

  await page.getByRole("button", { name: "Add hours to Monday" }).click();
  await expect(page.getByRole("combobox", { name: "Start time" })).toHaveText(/7:00 PM/);
  await page.getByRole("combobox", { name: "Start time" }).click();
  await expect(page.getByRole("option", { name: /6:00 PM/ })).toHaveAttribute("data-disabled", "");
  await expect(page.getByText("Times already in your hours are greyed out.")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Save these hours" }).click();
  await expect(page.getByRole("button", { name: "Monday 7:00 – 9:00 PM, edit" })).toBeVisible();
  await expect(save).toBeEnabled();

  await save.click();
  await expect(page.getByRole("status").filter({ hasText: "Availability saved" })).toContainText(
    "Your booked calls stay as they are",
  );
  await expect(save).toBeDisabled();

  await page.reload();
  await expect(page.getByRole("button", { name: "Monday 7:00 – 9:00 PM, edit" })).toBeVisible();
});

test("overlapping hours are rejected inline", async ({ page }) => {
  await openAvailability(page);
  await page.getByRole("button", { name: "Add hours to Wednesday" }).click();
  await page.getByRole("combobox", { name: "Start time" }).click();
  await page.getByRole("option", { name: "8:00 AM", exact: true }).click();
  await page.getByRole("combobox", { name: "End time" }).click();
  await page.getByRole("option", { name: "9:00 AM", exact: true }).click();
  // 8–9 AM is fine; now stretch it into the existing 10 AM – 6 PM block by editing the block.
  await page.getByRole("button", { name: "Save these hours" }).click();
  await page.getByRole("button", { name: "Wednesday 8:00 – 9:00 AM, edit" }).click();
  await page.getByRole("combobox", { name: "End time" }).click();
  await page.getByRole("option", { name: "11:00 PM", exact: true }).click();
  await page.getByRole("button", { name: "Save these hours" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "overlap" })).toContainText("overlap 10:00 AM – 6:00 PM");
});

test("copy hours to other days, then see 'Same hours'", async ({ page }) => {
  await openAvailability(page);
  await page.getByRole("button", { name: "Copy Monday’s hours" }).click();
  const pop = page.getByRole("dialog");
  await expect(pop.getByText("Copy Monday’s hours to")).toBeVisible();
  await expect(pop.getByText("Turns it on")).toBeVisible();
  await pop.getByRole("button", { name: "Copy to 4 days" }).click();
  await expect(page.getByRole("button", { name: "Friday 3:00 – 6:00 PM, edit" })).toBeVisible();

  await page.getByRole("button", { name: "Copy Tuesday’s hours" }).click();
  await expect(pop.getByText("Mon, Wed, Thu and Fri already have these hours — nothing to copy there.")).toBeVisible();
  await expect(pop.getByText("Same hours")).toHaveCount(4);
  await pop.getByRole("button", { name: "Copy to Saturday" }).click();
  await expect(page.getByRole("button", { name: "Saturday 3:00 – 6:00 PM, edit" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Save availability" })).toBeEnabled();
});

test("add unavailable days warns about booked calls, then remove them", async ({ page }) => {
  await openAvailability(page);
  await page.getByRole("button", { name: "Add unavailable days" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Add unavailable days" })).toBeVisible();
  // Ananya Rao's booked call is 2 days out (seeded).
  await clickDay(page, dayIn(1));
  await clickDay(page, dayIn(3));
  await expect(dialog.getByText(/3 days unavailable/)).toBeVisible();
  await expect(dialog.getByText(/booked calls? falls? on these days/)).toBeVisible();
  await expect(dialog.getByText("Ananya Rao")).toBeVisible();
  await expect(
    dialog.getByText("These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time."),
  ).toBeVisible();
  await dialog.getByLabel("Note for yourself (optional)").fill("Goa shoot");
  await dialog.getByRole("button", { name: "Add unavailable days" }).click();
  await expect(dialog).toBeHidden({ timeout: 10_000 }); // closes after the server saves

  const item = page.getByRole("listitem").filter({ hasText: "Goa shoot" });
  await expect(item).toBeVisible();
  await item.getByRole("button", { name: /Remove Goa shoot/ }).click();
  await expect(item).toBeHidden({ timeout: 10_000 }); // server round trip; slower against a cold deployment
  await page.reload();
  await expect(page.getByText("Goa shoot")).toBeHidden();
  await expect(page.getByText("Travelling")).toBeVisible();
});

test("unsaved changes: leaving and switching tabs ask first", async ({ page }) => {
  await openAvailability(page);
  await page.getByRole("combobox", { name: "Break between calls" }).click();
  await page.getByRole("option", { name: "10 min" }).click();

  await page.getByRole("link", { name: "Bookings", exact: true }).first().click();
  const dialog = page.getByRole("dialog", { name: "Save changes to availability?" });
  await expect(dialog).toContainText("If you leave now, these changes won’t be saved.");
  await dialog.getByRole("button", { name: "Keep editing" }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/bookings\/availability$/);

  await page.getByRole("link", { name: "Pricing" }).click();
  await expect(dialog).toContainText("Save them before you switch to Pricing, or they’ll be lost.");
  await expect(dialog.getByRole("button", { name: "Stay on Availability" })).toBeVisible();
  await dialog.getByRole("button", { name: "Discard" }).click();
  await expect(page).toHaveURL(/\/bookings\/pricing$/);
  await expect(page.getByRole("heading", { name: "Video calls" })).toBeVisible();
});

test("save and leave saves, then navigates", async ({ page }) => {
  await openAvailability(page);
  await page.getByRole("button", { name: "Reset to recommended" }).click();
  await page.getByRole("combobox", { name: "Book up to" }).click();
  await page.getByRole("option", { name: "60 days ahead" }).click();
  await page.getByRole("link", { name: "Pricing" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Save availability" }).click();
  await expect(page).toHaveURL(/\/bookings\/pricing$/);
  await page.goto("/bookings/availability");
  await expect(page.getByRole("combobox", { name: "Book up to" })).toHaveText(/60 days ahead/);
});

test("pricing: edit a price, save, and it sticks", async ({ page }) => {
  await page.goto("/bookings/pricing");
  const price = page.getByLabel("Video calls, 30 min price");
  await expect(price).toHaveValue("1,500");
  const save = page.getByRole("button", { name: "Save pricing" });
  await expect(save).toBeDisabled();

  await price.fill("50");
  await save.click();
  await expect(page.getByText("Minimum is ₹100.")).toBeVisible();
  await expect(price).toHaveAttribute("aria-invalid", "true");

  await price.fill("1800");
  await page.getByRole("checkbox", { name: "Offer 60 min video calls" }).click();
  await save.click();
  await expect(page.getByRole("status").filter({ hasText: "Pricing saved" })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Video calls, 30 min price")).toHaveValue("1,800");
  await expect(page.getByLabel("Video calls, 60 min price")).toHaveValue("2,800");
});
