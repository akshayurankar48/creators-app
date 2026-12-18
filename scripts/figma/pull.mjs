// Dev-only: pull exact node specs and 1x frame renders from the Figma REST API.
// Usage: node --env-file=.env.local scripts/figma/pull.mjs
import { access, mkdir, writeFile } from "node:fs/promises";
import { frames } from "./frames.mjs";

const token = process.env.FIGMA_TOKEN;
const fileKey = process.env.FIGMA_FILE_KEY;
if (!token || !fileKey) throw new Error("Set FIGMA_TOKEN and FIGMA_FILE_KEY in .env.local");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const exists = (p) => access(p).then(() => true, () => false);

// Retries on 429 using Retry-After (Figma rate-limits per token).
const api = async (path, attempt = 0) => {
  const res = await fetch(`https://api.figma.com/v1${path}`, { headers: { "X-Figma-Token": token } });
  if (res.status === 429 && attempt < 8) {
    const wait = Number(res.headers.get("retry-after") || 30) * 1000;
    console.log(`rate limited, waiting ${wait / 1000}s`);
    await sleep(wait);
    return api(path, attempt + 1);
  }
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
};

const ids = Object.keys(frames);
await mkdir("design/spec", { recursive: true });
await mkdir("design/frames", { recursive: true });

// Node specs (GET /files/:key/nodes). Optional: this endpoint is heavily rate-limited
// on view seats, so `--no-spec` skips it; SVG exports below carry the same geometry.
if (!process.argv.includes("--no-spec")) {
  for (let i = 0; i < ids.length; i += 5) {
    const batch = (await Promise.all(ids.slice(i, i + 5).map(async (id) => ((await exists(`design/spec/${frames[id]}.json`)) ? null : id)))).filter(Boolean);
    if (!batch.length) continue;
    const data = await api(`/files/${fileKey}/nodes?ids=${batch.join(",")}`);
    for (const id of batch) {
      await writeFile(`design/spec/${frames[id]}.json`, JSON.stringify(data.nodes[id], null, 1));
    }
    console.log("spec", batch.map((id) => frames[id]).join(", "));
  }
}

// Renders: 1x PNG (pixel diff), 2x PNG (reading detail), SVG (exact geometry + text).
const renders = [
  { dir: "design/frames", ext: "png", query: "format=png&scale=1" },
  { dir: "design/frames@2x", ext: "png", query: "format=png&scale=2" },
  { dir: "design/svg", ext: "svg", query: "format=svg&svg_include_id=true&svg_outline_text=false&svg_simplify_stroke=true" },
];
for (const r of renders) {
  await mkdir(r.dir, { recursive: true });
  for (let i = 0; i < ids.length; i += 5) {
    const batch = (await Promise.all(ids.slice(i, i + 5).map(async (id) => ((await exists(`${r.dir}/${frames[id]}.${r.ext}`)) ? null : id)))).filter(Boolean);
    if (!batch.length) continue;
    const { images } = await api(`/images/${fileKey}?ids=${batch.join(",")}&${r.query}`);
    for (const id of batch) {
      if (!images[id]) { console.log("no render", frames[id]); continue; }
      const file = await fetch(images[id]);
      await writeFile(`${r.dir}/${frames[id]}.${r.ext}`, Buffer.from(await file.arrayBuffer()));
    }
    console.log(r.ext, r.dir, batch.length);
    await sleep(1500);
  }
}
console.log("done", ids.length, "frames");
