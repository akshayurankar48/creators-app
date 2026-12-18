export type PixelArea = { x: number; y: number; width: number; height: number };

export const AVATAR_SIZE = 256;

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => (img.naturalWidth > 0 ? resolve(img) : reject(new Error("empty image")));
    img.onerror = () => reject(new Error("could not decode image"));
    img.src = src;
  });
}

/** Draw the chosen square of `src` into a 256px canvas and return a small JPEG data URL. */
export async function cropToDataUrl(src: string, area: PixelArea, size = AVATAR_SIZE) {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.fillStyle = "#ffffff"; // transparent PNG areas → white, not black, in the JPEG
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, size, size);
  const url = canvas.toDataURL("image/jpeg", 0.85);
  if (!url.startsWith("data:image/jpeg")) throw new Error("encode failed");
  return url;
}
