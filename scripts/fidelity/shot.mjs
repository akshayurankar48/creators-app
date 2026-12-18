// Fidelity check: screenshot an app route at the Figma frame's exact size and pixel-diff it
// against the frame export in design/frames.
//
//   node scripts/fidelity/shot.mjs --url /signin --frame 3a-signin-empty
//   node scripts/fidelity/shot.mjs --url /bookings --frame c1-calls --auth demo
//   node scripts/fidelity/shot.mjs --url /onboarding/profile --frame 3f-profile-empty --auth new@example.com:Test@1234
//   node scripts/fidelity/shot.mjs --url /signin --frame 3a-signin-filled --script "await page.fill('input', 'aanya@example.com')"
//
// Writes fidelity-report/<frame>.{app,diff,side}.png and prints the mismatch percentage.
// Requires the dev server (npm run dev) on BASE_URL (default http://localhost:3100).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]?.startsWith("--") ? true : all[i + 1] ?? true]] : acc), []),
);
const BASE = process.env.BASE_URL ?? "http://localhost:3100";
if (!args.url || !args.frame) throw new Error("--url and --frame are required");

const ref = PNG.sync.read(await readFile(`design/frames/${args.frame}.png`));
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: ref.width, height: ref.height }, deviceScaleFactor: 1 });
const page = await context.newPage();

// --auth demo | --auth <email>:<password> (any account, e.g. a fresh sign-up for onboarding frames)
if (typeof args.auth === "string") {
  const [email, password] =
    args.auth === "demo" ? ["aanya@example.com", "Demo@1234"] : [args.auth.slice(0, args.auth.indexOf(":")), args.auth.slice(args.auth.indexOf(":") + 1)];
  const res = await page.request.post(`${BASE}/api/auth/sign-in/email`, {
    data: { email, password },
    headers: { origin: BASE },
  });
  if (!res.ok()) throw new Error(`sign-in as ${email} failed: ${res.status()}`);
}

await page.goto(`${BASE}${args.url}`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
if (typeof args.script === "string") {
  await new Function("page", `return (async () => { ${args.script} })()`)(page);
}
await page.waitForTimeout(Number(args.wait ?? 400));
const appBuf = await page.screenshot({ clip: { x: 0, y: 0, width: ref.width, height: ref.height } });
await browser.close();

const app = PNG.sync.read(appBuf);
const diff = new PNG({ width: ref.width, height: ref.height });
const changed = pixelmatch(ref.data, app.data, diff.data, ref.width, ref.height, { threshold: 0.12, includeAA: false });
const pct = ((changed / (ref.width * ref.height)) * 100).toFixed(2);

// Side-by-side: design | app | diff
const side = new PNG({ width: ref.width * 3, height: ref.height });
PNG.bitblt(ref, side, 0, 0, ref.width, ref.height, 0, 0);
PNG.bitblt(app, side, 0, 0, ref.width, ref.height, ref.width, 0);
PNG.bitblt(diff, side, 0, 0, ref.width, ref.height, ref.width * 2, 0);

await mkdir("fidelity-report", { recursive: true });
await writeFile(`fidelity-report/${args.frame}.app.png`, appBuf);
await writeFile(`fidelity-report/${args.frame}.diff.png`, PNG.sync.write(diff));
await writeFile(`fidelity-report/${args.frame}.side.png`, PNG.sync.write(side));
console.log(`${args.frame}: ${pct}% pixels differ (${changed}) → fidelity-report/${args.frame}.side.png`);
