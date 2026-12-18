import { expect, test } from "@playwright/test";
import { BASE_URL, DEMO, signInAsDemo } from "./helpers";

const unique = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;

test.describe("Sign in / sign up", () => {
  test("existing account: wrong password, then sign in", async ({ page }) => {
    await page.goto("/signin");
    await expect(page.getByRole("heading", { name: "Welcome to Creators.app" })).toBeVisible();
    const cta = page.getByRole("button", { name: "Continue with Email" });
    await expect(cta).toBeDisabled();

    await page.getByLabel("Email").fill("aanya.kapoor");
    await cta.click();
    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();

    await page.getByLabel("Email").fill(DEMO.email);
    await cta.click();
    await expect(page).toHaveURL(/\/signin\/password/);
    await expect(page.getByText(DEMO.email)).toBeVisible();

    await page.getByLabel("Password", { exact: true }).fill("not-it-1!");
    await page.getByRole("button", { name: "Log In" }).click();
    await expect(page.getByText("Incorrect password. Try again or reset it.")).toBeVisible();

    await page.getByLabel("Password", { exact: true }).fill(DEMO.password);
    await page.getByRole("button", { name: "Log In" }).click();
    await expect(page).toHaveURL(/\/bookings/);
  });

  test("new account: weak password is blocked, strong one creates the account", async ({ page }) => {
    const email = `new.${unique()}@example.com`;
    await page.goto("/signin");
    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Continue with Email" }).click();
    await expect(page).toHaveURL(/\/signup\/password/);
    await expect(page.getByRole("heading", { name: "Create a password" })).toBeVisible();

    const field = page.getByLabel("New password");
    await field.fill("weak123");
    await field.blur();
    await expect(page.getByText(/Password must be 8\+ characters/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Create Account" })).toBeDisabled();

    await field.fill("Strong@123");
    await page.getByRole("button", { name: "Create Account" }).click();
    await expect(page).toHaveURL(/\/onboarding\/profile/);
  });

  test("mobile number: wrong code, then demo code signs in", async ({ page }) => {
    const digits = `9${unique().slice(-9)}`;
    await page.goto("/signin");
    await page.getByRole("link", { name: "Use Mobile Number" }).click();
    await expect(page.getByLabel("Mobile number")).toBeVisible();
    await page.getByLabel("Mobile number").fill(digits);
    await expect(page.getByLabel("Mobile number")).toHaveValue(`+91 ${digits.slice(0, 5)} ${digits.slice(5)}`);
    await page.getByRole("button", { name: "Send Code" }).click();

    await expect(page.getByRole("heading", { name: "Enter verification code" })).toBeVisible();
    await expect(page.getByText(/Resend in 00:/)).toBeVisible();
    await page.getByLabel("Digit 1").fill("111111");
    await page.getByRole("button", { name: "Verify" }).click();
    await expect(page.getByText("That code didn't match. Try again.")).toBeVisible();

    // Paste the whole code into the first box
    await page.getByLabel("Digit 1").fill("123456");
    await page.getByRole("button", { name: "Verify" }).click();
    await expect(page).toHaveURL(/\/onboarding\/profile/);
  });

  test("forgot password: reset link sets a new password", async ({ page }) => {
    const email = `reset.${unique()}@example.com`;
    const created = await page.request.post("/api/auth/sign-up/email", {
      data: { email, password: "Start@1234", name: "reset" },
      headers: { origin: BASE_URL },
    });
    expect(created.ok()).toBeTruthy();
    await page.context().clearCookies();

    await page.goto(`/signin/password?email=${encodeURIComponent(email)}`);
    await page.getByRole("link", { name: "Forgot password?" }).click();
    await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
    await page.getByRole("button", { name: "Send Reset Link" }).click();

    await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();
    await expect(page.getByText(`We've sent a password reset link to ${email}.`)).toBeVisible();
    await page.getByRole("link", { name: "Open the reset link" }).click();

    await page.getByLabel("New password").fill("Fresh@1234");
    await page.getByRole("button", { name: "Save Password" }).click();
    await expect(page).toHaveURL(/\/signin/);

    await page.goto(`/signin/password?email=${encodeURIComponent(email)}`);
    await page.getByLabel("Password", { exact: true }).fill("Fresh@1234");
    await page.getByRole("button", { name: "Log In" }).click();
    await expect(page).toHaveURL(/\/onboarding\/profile/);
  });

  test("social buttons explain demo mode", async ({ page }) => {
    await page.goto("/signin");
    await page.getByRole("button", { name: "Sign in with Google" }).click();
    await expect(page.getByText("Google sign-in is turned off in this demo.", { exact: false })).toBeVisible();
  });

  test("protected pages redirect to sign in", async ({ page }) => {
    await page.goto("/bookings");
    await expect(page).toHaveURL(/\/signin$/);
  });

  test("a stale session cookie never traps the user (landing CTAs still work)", async ({ page, context }) => {
    const secure = BASE_URL.startsWith("https");
    await context.addCookies([
      { name: `${secure ? "__Secure-" : ""}creators.session_token`, value: "stale.token", url: BASE_URL, secure, httpOnly: true, sameSite: "Lax" },
    ]);
    await page.goto("/");
    await page.getByRole("link", { name: "Sign In", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Welcome to Creators.app" })).toBeVisible();
    expect((await context.cookies()).some((c) => c.name.endsWith("creators.session_token"))).toBe(false);
  });

  test("sign out from the account menu, then landing Sign In shows the sign-in screen", async ({ page, isMobile }) => {
    await signInAsDemo(page);
    await page.goto("/bookings");
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: /^Account:/ }).last().click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/signin/);
    await page.goto("/");
    await page.getByRole("link", { name: "Join as a Creator" }).click();
    await expect(page.getByRole("heading", { name: "Welcome to Creators.app" })).toBeVisible();
  });
});
