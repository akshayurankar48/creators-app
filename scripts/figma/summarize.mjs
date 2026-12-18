// Dev-only: condense a pulled Figma node spec into a readable layout tree.
// Usage: node scripts/figma/summarize.mjs design/spec/3a-signin-empty.json [maxDepth]
import { readFile } from "node:fs/promises";

const [file, depthArg] = process.argv.slice(2);
const maxDepth = Number(depthArg ?? 99);
const { document: root } = JSON.parse(await readFile(file, "utf8"));
const origin = root.absoluteBoundingBox;

const hex = ({ r, g, b }, a = 1) =>
  "#" + [r, g, b].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("").toUpperCase() + (a < 1 ? `/${Math.round(a * 100)}` : "");
const paint = (p) =>
  p.visible === false ? null : p.type === "SOLID" ? hex(p.color, (p.opacity ?? 1) * (p.color.a ?? 1)) : p.type.toLowerCase();

function line(n) {
  const b = n.absoluteBoundingBox;
  const parts = [`${n.type[0]}${n.type.slice(1, 4).toLowerCase()} "${n.name}"`];
  if (b) parts.push(`@${Math.round(b.x - origin.x)},${Math.round(b.y - origin.y)} ${Math.round(b.width)}x${Math.round(b.height)}`);
  if (n.layoutMode && n.layoutMode !== "NONE") {
    const pad = [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].map((v) => v ?? 0).join("/");
    parts.push(`${n.layoutMode === "HORIZONTAL" ? "row" : "col"} gap${n.itemSpacing ?? 0} pad${pad} ${n.primaryAxisAlignItems ?? ""}/${n.counterAxisAlignItems ?? ""}`);
  }
  const fills = (n.fills ?? []).map(paint).filter(Boolean);
  if (fills.length && n.type !== "TEXT") parts.push(`bg${fills.join(",")}`);
  const strokes = (n.strokes ?? []).map(paint).filter(Boolean);
  if (strokes.length) parts.push(`border${n.strokeWeight ?? 1}${strokes.join(",")}`);
  if (n.cornerRadius) parts.push(`r${n.cornerRadius}`);
  else if (n.rectangleCornerRadii) parts.push(`r${n.rectangleCornerRadii.join("/")}`);
  const fx = (n.effects ?? []).filter((e) => e.visible !== false);
  if (fx.length)
    parts.push(fx.map((e) => `${e.type.toLowerCase()}(${e.offset?.x ?? 0},${e.offset?.y ?? 0},${e.radius}${e.spread ? "," + e.spread : ""} ${e.color ? hex(e.color, e.color.a) : ""})`).join(" "));
  if (n.opacity !== undefined && n.opacity < 1) parts.push(`op${n.opacity}`);
  if (n.type === "TEXT") {
    const s = n.style ?? {};
    parts.push(`${s.fontFamily} ${s.fontWeight} ${s.fontSize}/${Math.round(s.lineHeightPx ?? 0)}${s.letterSpacing ? " ls" + s.letterSpacing.toFixed(2) : ""}${s.textCase && s.textCase !== "ORIGINAL" ? " " + s.textCase : ""} ${fills.join(",")} ${s.textAlignHorizontal?.toLowerCase() ?? ""}`);
    parts.push(JSON.stringify(n.characters));
  }
  return parts.join("  ");
}

function walk(n, depth) {
  if (n.visible === false) return;
  console.log("  ".repeat(depth) + line(n));
  if (depth >= maxDepth) return;
  for (const c of n.children ?? []) walk(c, depth + 1);
}
walk(root, 0);
