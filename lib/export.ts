import JSZip from "jszip";
import type { FormatId, RenderState, Slide } from "@/types/post";
import { loadImages } from "@/lib/images";
import { renderSlide, slidesFor } from "@/lib/render";
import { fontsSettled } from "@/lib/render/fonts";

type FileType = "png" | "jpg";
const MIME: Record<FileType, string> = { png: "image/png", jpg: "image/jpeg" };

const slideBlob = (state: RenderState, slide: Slide, scale: number, type: FileType = "png") =>
  new Promise<Blob>((resolve, reject) => {
    const c = document.createElement("canvas");
    c.width = state.frame.W * scale;
    c.height = state.frame.H * scale;
    renderSlide(c.getContext("2d")!, state, slide, scale);
    c.toBlob(
      (b) => {
        // Free the canvas now: phone browsers cap the memory all canvases share, and a long carousel at 2× passes it.
        c.width = c.height = 0;
        if (b) resolve(b);
        else reject(new Error("Could not encode the image"));
      },
      MIME[type],
      type === "jpg" ? 0.92 : undefined,
    );
  });

/** Every photo (`src`) in a part of the editor state. */
function photosIn(v: unknown, out = new Set<string>()): Set<string> {
  if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) {
      if (k === "src" && typeof x === "string") out.add(x);
      else photosIn(x, out);
    }
  }
  return out;
}

/**
 * Waits until the post's photos are decoded and its fonts loaded. Drawing never waits (a photo still decoding
 * shows its placeholder, a font still loading its fallback), which is fine on screen but not in a saved file.
 */
export async function whenDrawable(state: RenderState, fmt: FormatId, slides: Slide[] = slidesFor(fmt, state.posts)) {
  await loadImages(photosIn([state.brand, state.posts[fmt]]));
  // A small dry run asks for every font the slides use.
  const c = document.createElement("canvas");
  c.width = c.height = 8;
  for (const sl of slides) renderSlide(c.getContext("2d")!, state, sl, 8 / state.frame.W);
  c.width = c.height = 0;
  await fontsSettled();
}

function saveBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The post's slides as image files: `page-meme-1080x1350-2026-11-29.png`, or `01-cover.jpg`, `02-…` for a carousel. */
export async function postFiles(state: RenderState, fmt: FormatId) {
  const slides = slidesFor(fmt, state.posts);
  await whenDrawable(state, fmt, slides);
  const scale = state.brand.exportScale ?? 2;
  const type = state.brand.exportFormat ?? "png";
  const stamp = new Date().toISOString().slice(0, 10);
  const base = `${(state.brand.name || "post").replace(/[^\w-]+/g, "")}-${fmt}-${state.frame.W}x${state.frame.H}-${stamp}`;
  const files: File[] = [];
  for (let i = 0; i < slides.length; i++) {
    const name =
      slides.length === 1 ? `${base}.${type}` : `${String(i + 1).padStart(2, "0")}-${slides[i].label.replace(/[^\w-]+/g, "-").toLowerCase()}.${type}`;
    files.push(new File([await slideBlob(state, slides[i], scale, type)], name, { type: MIME[type] }));
  }
  return { files, base };
}

/** One slide downloads as an image; a carousel as a zip of its slides, numbered in order. */
export async function downloadFiles(files: File[], base: string) {
  if (files.length === 1) return saveBlob(files[0].name, files[0]);
  const zip = new JSZip();
  for (const f of files) zip.file(f.name, f);
  saveBlob(`${base}.zip`, await zip.generateAsync({ type: "blob" }));
}

/**
 * True where the share sheet takes image files: phones and tablets, where it offers
 * "Save Image" to the photo library and sharing straight to Instagram. Desktops download instead.
 */
export function canShareFiles(files: File[]) {
  if (typeof navigator === "undefined" || !navigator.canShare || !matchMedia("(pointer: coarse)").matches) return false;
  try {
    return navigator.canShare({ files });
  } catch {
    return false;
  }
}

/** Puts one slide on the clipboard as a PNG (clipboards take PNG only). Resolves false where images can't be copied. */
export async function copySlide(state: RenderState, fmt: FormatId, slide: Slide): Promise<boolean> {
  if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) return false;
  // The blob goes in as a promise, so Safari still counts the click that started the copy.
  const blob = whenDrawable(state, fmt, [slide]).then(() => slideBlob(state, slide, state.brand.exportScale ?? 2));
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
  return true;
}
