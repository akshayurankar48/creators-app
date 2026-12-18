import type { Page } from "@playwright/test";

export const BASE_URL = process.env.BASE_URL ?? `http://localhost:${process.env.PORT ?? 3100}`;
export const DEMO = { email: "aanya@example.com", password: "Demo@1234" };

/** Sign in as the seeded demo creator through the API (fast path for non-auth specs). */
export async function signInAsDemo(page: Page) {
  // Production keeps auth rate limiting on; when running against a deployment, wait it out.
  for (let attempt = 0; ; attempt++) {
    const res = await page.request.post("/api/auth/sign-in/email", { data: DEMO, headers: { origin: BASE_URL } });
    if (res.ok()) return;
    if (res.status() !== 429 || attempt >= 6) throw new Error(`demo sign-in failed: ${res.status()}`);
    const wait = Number(res.headers()["x-retry-after"] ?? 5);
    await page.waitForTimeout(Math.min(Math.max(wait, 1), 15) * 1000);
  }
}

/** Reset the demo creator's bookings data to the seeded state (see /api/demo/reset). */
export async function resetDemo(page: Page) {
  const res = await page.request.post("/api/demo/reset", { headers: { origin: BASE_URL } });
  if (!res.ok()) throw new Error(`demo reset failed: ${res.status()}`);
}

/** POST to an auth endpoint, waiting out production rate limits (429) like signInAsDemo. */
export async function authPost(page: Page, path: string, data: Record<string, unknown>) {
  for (let attempt = 0; ; attempt++) {
    const res = await page.request.post(path, { data, headers: { origin: BASE_URL } });
    if (res.status() !== 429 || attempt >= 6) return res;
    await page.waitForTimeout(Math.min(Math.max(Number(res.headers()["x-retry-after"] ?? 5), 1), 15) * 1000);
  }
}
