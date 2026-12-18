// Dev-only: crop 100%-zoom Figma viewer captures (design/raw) to the selected frame,
// using Figma's 1px blue selection outline, and write them to design/frames.
// Used for frames the REST image export could not deliver (rate limit).
import { readdir, readFile, writeFile } from "node:fs/promises";
import { PNG } from "pngjs";

const isBlue = (d, i) => d[i] < 60 && d[i + 1] > 120 && d[i + 1] < 190 && d[i + 2] > 220;

for (const f of await readdir("design/raw")) {
  if (!f.endsWith(".png")) continue;
  const png = PNG.sync.read(await readFile(`design/raw/${f}`));
  const { width: W, height: H, data } = png;
  const rows = [], cols = [];
  for (let y = 0; y < H; y++) {
    let n = 0;
    for (let x = 0; x < W; x++) if (isBlue(data, (y * W + x) * 4)) n++;
    if (n > 600) rows.push(y);
  }
  for (let x = 0; x < W; x++) {
    let n = 0;
    for (let y = 0; y < H; y++) if (isBlue(data, (y * W + x) * 4)) n++;
    if (n > 600) cols.push(x);
  }
  if (rows.length < 2 || cols.length < 2) { console.log("no outline", f); continue; }
  // Inside the 1px outline.
  const x0 = cols[0] + 1, x1 = cols.at(-1) - 1, y0 = rows[0] + 1, y1 = rows.at(-1) - 1;
  const out = new PNG({ width: x1 - x0 + 1, height: y1 - y0 + 1 });
  PNG.bitblt(png, out, x0, y0, out.width, out.height, 0, 0);
  await writeFile(`design/frames/${f}`, PNG.sync.write(out));
  console.log(f, `${out.width}x${out.height}`);
}
