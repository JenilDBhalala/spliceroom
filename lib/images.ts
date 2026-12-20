// Decoded images keyed by their data URL, so editor state stays plain data.
const cache = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<HTMLImageElement>>();
const listeners = new Set<() => void>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const hit = cache.get(src);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(src);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => {
        cache.set(src, im);
        pending.delete(src);
        listeners.forEach((fn) => fn());
        resolve(im);
      };
      im.onerror = () => {
        pending.delete(src);
        reject(new Error("Could not decode image"));
      };
      im.src = src;
    });
    pending.set(src, p);
  }
  return p;
}

/** The decoded image if ready; otherwise starts loading it and returns null. */
export function imageFor(src: string | null): HTMLImageElement | null {
  if (!src) return null;
  const hit = cache.get(src);
  if (hit) return hit;
  loadImage(src).catch(() => {});
  return null;
}

/** Called whenever a new image finishes decoding (so canvases can redraw). */
export function onImageLoaded(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Longest side a photo is kept at. Downloads are at most 2160 px wide, so a phone camera's 48 MP original
 * (8000+ px) only costs memory, which crashes phone browsers with a few photos, and device storage.
 */
const MAX_SIDE = 3200;

export async function readImageFile(file: File): Promise<string> {
  const src = await new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result as string);
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(file);
  });
  const im = await loadImage(src);
  const k = MAX_SIDE / Math.max(im.naturalWidth, im.naturalHeight);
  if (!(k < 1)) return src;
  const c = document.createElement("canvas");
  c.width = Math.round(im.naturalWidth * k);
  c.height = Math.round(im.naturalHeight * k);
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(im, 0, 0, c.width, c.height);
  // Camera photos stay JPEG; anything that may be see-through (PNG, WebP or GIF logos) stays PNG.
  const out = /jpe?g|heic|heif/.test(file.type) ? c.toDataURL("image/jpeg", 0.92) : c.toDataURL("image/png");
  c.width = c.height = 0;
  // Let the full-size copy go.
  cache.delete(src);
  await loadImage(out);
  return out;
}

/** Decodes every image in `srcs` (ones that fail are skipped), so a render can draw them all. */
export const loadImages = (srcs: Iterable<string>) => Promise.allSettled([...srcs].map(loadImage)).then(() => {});

/** Ask canvases to redraw (e.g. after web fonts finish loading). */
export function notifyRedraw() {
  listeners.forEach((fn) => fn());
}
