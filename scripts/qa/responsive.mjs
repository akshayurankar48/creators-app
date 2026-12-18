// Responsive QA: load routes at each breakpoint, fail on horizontal overflow, save full-page shots.
//   node scripts/qa/responsive.mjs [--auth demo] /signin /bookings ...
// Output: qa-shots/<route>@<width>.png (gitignored). Needs the app running on BASE_URL.
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const WIDTHS = [360, 390, 768, 1024, 1280, 1440, 1920];
const args = process.argv.slice(2);
const auth = args[0] === "--auth" ? args.splice(0, 2)[1] : null;
const routes = args.length ? args : ["/"];

await mkdir("qa-shots", { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext();
if (auth === "demo") {
  const res = await context.request.post(`${BASE}/api/auth/sign-in/email`, {
    data: { email: "aanya@example.com", password: "Demo@1234" },
    headers: { origin: BASE },
  });
  if (!res.ok()) throw new Error(`demo sign-in failed: ${res.status()}`);
}

let failures = 0;
for (const route of routes) {
  for (const width of WIDTHS) {
    const page = await context.newPage();
    await page.setViewportSize({ width, height: 900 });
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const { scrollWidth, clipped } = await page.evaluate(() => {
      // Text that overflows its own box (ignores intentional truncation with ellipsis).
      const clipped = [...document.querySelectorAll("body *")]
        .filter((el) => {
          const cs = getComputedStyle(el);
          if (cs.textOverflow === "ellipsis" || el.clientWidth <= 1 || el.closest("[aria-hidden=true],[inert]")) return false;
          return el.scrollWidth > el.clientWidth + 1 && (cs.overflowX === "hidden" || cs.overflowX === "clip") && el.textContent?.trim();
        })
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ").slice(0, 2).join(".")}: "${el.textContent.trim().slice(0, 40)}"`);
      return { scrollWidth: document.documentElement.scrollWidth, clipped };
    });
    const overflow = scrollWidth > width;
    const name = `${route.replace(/[/?=&%]+/g, "_").replace(/^_|_$/g, "") || "home"}@${width}`;
    await page.screenshot({ path: `qa-shots/${name}.png`, fullPage: true });
    if (overflow || clipped.length) {
      failures++;
      console.log(`✗ ${route} @${width}: ${overflow ? `horizontal overflow (${scrollWidth}px)` : ""} ${clipped.join(" | ")}`);
    } else console.log(`✓ ${route} @${width}`);
    await page.close();
  }
}
await browser.close();
if (failures) process.exitCode = 1;
