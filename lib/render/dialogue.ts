import type { Region, RenderState } from "@/types/post";
import { type Box, type Ctx, accentOf, blockH, drawCover, drawLines, drawSubtitle, fitStyled, imageOf, leadOf, linesBox, lookOf, movable } from "./helpers";

const GAP = 6;

/** Where each of `n` photos goes: one per row, or two per row with an odd last one across the full width. */
function panelBoxes(n: number, layout: "stack" | "grid", W: number, top: number, areaH: number): Box[] {
  const cols = layout === "grid" ? 2 : 1;
  const rows = Math.ceil(n / cols);
  const h = (areaH - GAP * (rows - 1)) / rows;
  return Array.from({ length: n }, (_, i) => {
    const alone = cols === 1 || (i === n - 1 && n % 2 === 1);
    const w = alone ? W : (W - GAP) / 2;
    return { x: alone ? 0 : (i % 2) * (w + GAP), y: top + Math.floor(i / cols) * (h + GAP), w, h };
  });
}

/** Several photos in one post, each with its own line of dialogue at its bottom edge, and an optional caption above them all. */
export function dialogue(ctx: Ctx, { brand, posts, frame }: RenderState): Region[] {
  const { W, H } = frame;
  const p = posts.dialogue;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  let bandH = 0;
  if (p.caption.trim()) {
    ctx.save();
    const st = lookOf("caption", p.style);
    const lh = leadOf(st, 1.15);
    const fit = fitStyled(ctx, p.caption, st, W - 100, H * 0.14, lh, 60, 28);
    bandH = blockH(fit.lines.length, fit.size, lh) + 76;
    movable(ctx, "caption", linesBox(fit, W / 2, 38, lh), () => drawLines(ctx, fit, W / 2, 38, lh, st.color, accentOf(brand, st)));
    ctx.restore();
  }

  const boxes = panelBoxes(p.panels.length, p.layout, W, bandH, H - bandH);
  // Every photo first, so a line dragged onto its neighbor isn't covered by it.
  p.panels.forEach(({ img }, i) => {
    const { x, y, w, h } = boxes[i];
    drawCover(ctx, imageOf(img), img, x, y, w, h);
  });
  p.panels.forEach(({ id, text }, i) => {
    if (!text.trim()) return;
    const { x, y, w, h } = boxes[i];
    const g = ctx.createLinearGradient(0, y + h * 0.5, 0, y + h);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,.65)");
    ctx.fillStyle = g;
    ctx.fillRect(x, y + h * 0.5, w, h * 0.5);
    ctx.save();
    // Keyed by the photo's id, so a line keeps its own look and place when photos are reordered or removed.
    const key = `line:${id}`;
    const st = lookOf(key, p.style);
    const lh = leadOf(st, 1.18);
    const fit = fitStyled(ctx, text, st, w - (w < W ? 60 : 120), h * 0.55, lh, 50, 20);
    const top = y + h - blockH(fit.lines.length, fit.size, lh) - Math.max(20, h * 0.07);
    movable(ctx, key, linesBox(fit, x + w / 2, top, lh), () => drawSubtitle(ctx, fit, x + w / 2, top, lh, st.color, accentOf(brand, st)));
    ctx.restore();
  });
  return boxes.map((b, i) => ({ ...b, path: ["posts", "dialogue", "panels", i, "img"] }));
}
