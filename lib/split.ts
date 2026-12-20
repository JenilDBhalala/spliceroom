import type { Framing } from "@/types/post";
import { drawCover } from "@/lib/render/helpers";

/**
 * Cutting one photo into Instagram posts: a panorama (slides side by side, swiped as one long picture)
 * or a profile grid (3 columns of tiles that make one big picture on the profile page).
 */
export type SplitMode = "panorama" | "grid";
/** 4:5 feed post, 1:1, or 3:4 (the shape the profile grid shows). */
export type TileShape = "portrait" | "square" | "tall";

export const TILE: Record<TileShape, { W: number; H: number; label: string }> = {
  portrait: { W: 1080, H: 1350, label: "4:5" },
  square: { W: 1080, H: 1080, label: "1:1" },
  tall: { W: 1080, H: 1440, label: "3:4" },
};

export interface SplitSpec {
  mode: SplitMode;
  cols: number;
  rows: number;
  shape: TileShape;
}

/** The whole picture's size in pixels: every tile, edge to edge. */
export const sizeOf = ({ cols, rows, shape }: SplitSpec) => ({ W: cols * TILE[shape].W, H: rows * TILE[shape].H });

/**
 * Tiles in the order to post or upload them. A panorama goes left to right (the carousel's order).
 * The grid starts with the bottom-right tile: Instagram puts the newest post first, top left,
 * so the last tile posted ends up there.
 */
export function tileOrder({ mode, cols, rows }: SplitSpec): { c: number; r: number }[] {
  const all = Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols) }));
  return mode === "grid" ? all.reverse() : all;
}

/**
 * Draws tile (c, r) of the photo laid over the whole picture, framed by `f`, into a canvas of `scale` × the tile size.
 * Only the tile's part is ever drawn, so a big grid never needs one huge canvas (phones cap canvas size).
 */
export function drawTile(ctx: CanvasRenderingContext2D, im: HTMLImageElement, spec: SplitSpec, f: Framing, c: number, r: number, scale = 1) {
  const { W: tw, H: th } = TILE[spec.shape];
  const { W, H } = sizeOf(spec);
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, -c * tw * scale, -r * th * scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#000";
  ctx.fillRect(c * tw, r * th, tw, th);
  drawCover(ctx, im, f, 0, 0, W, H);
  ctx.restore();
}

/** Every tile as a JPG file, named in posting order: `01.jpg` (or `01-post-first.jpg` … for a grid). */
export async function tileFiles(im: HTMLImageElement, spec: SplitSpec, f: Framing, onProgress?: (done: number) => void): Promise<File[]> {
  const { W: tw, H: th } = TILE[spec.shape];
  const order = tileOrder(spec);
  const files: File[] = [];
  for (let i = 0; i < order.length; i++) {
    const { c, r } = order[i];
    const cv = document.createElement("canvas");
    cv.width = tw;
    cv.height = th;
    drawTile(cv.getContext("2d")!, im, spec, f, c, r);
    const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, "image/jpeg", 0.92));
    cv.width = cv.height = 0;
    if (!blob) throw new Error("Could not encode the image");
    const nn = String(i + 1).padStart(2, "0");
    const tag = spec.mode === "grid" ? (i === 0 ? "-post-first" : i === order.length - 1 ? "-post-last" : "") : "";
    files.push(new File([blob], `${nn}${tag}.jpg`, { type: "image/jpeg" }));
    onProgress?.(i + 1);
  }
  return files;
}
