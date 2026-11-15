import type { Region, RenderState } from "@/types/post";
import {
  type Ctx, fixedLook, accentOf, blockH, drawCover, drawLines, fadeBottom, fitStyled, leadOf, imageOf, linesBox, lookOf, movable, shadowOff, shadowOn, uploaded,
} from "./helpers";

/** Theatrical one-sheet: cast names on top, then tagline, title, date and billing block stacked from the bottom. */
export function poster(ctx: Ctx, { brand, posts, frame }: RenderState): Region[] {
  const { W, H } = frame;
  const p = posts.poster;
  const accent = accentOf(brand, p.style);
  drawCover(ctx, imageOf(p.img), p.img, 0, 0, W, H);

  const top = ctx.createLinearGradient(0, 0, 0, H * 0.22);
  top.addColorStop(0, "rgba(0,0,0,.65)");
  top.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, H * 0.22);
  fadeBottom(ctx, frame, H * 0.46, H * 0.86);

  if (p.top.trim()) {
    ctx.save();
    const tst = fixedLook("top", { font: "Bebas Neue", weight: null, color: "#ffffff", caps: true, tracking: 0.11 });
    const tlh = leadOf(tst, 1.05);
    const fit = fitStyled(ctx, p.top, tst, W - 140, 120, tlh, 54, 26);
    movable(ctx, "top", linesBox(fit, W / 2, 72, tlh), () => {
      shadowOn(ctx, 14);
      drawLines(ctx, fit, W / 2, 72, tlh, tst.color, accent);
    });
    ctx.restore();
  }

  // Bottom-up so the stack always ends just above the bottom edge.
  let y = H - 56;
  if (p.credits.trim()) {
    ctx.save();
    const cst = fixedLook("credits", { font: "Bebas Neue", weight: null, color: "rgba(255,255,255,.6)", caps: true, tracking: 0.03 });
    const lh = leadOf(cst, 1.0);
    const fit = fitStyled(ctx, p.credits, cst, W - 180, 150, lh, 30, 18);
    const h = blockH(fit.lines.length, fit.size, lh);
    const top = y - h;
    movable(ctx, "credits", linesBox(fit, W / 2, top, lh), () => drawLines(ctx, fit, W / 2, top, lh, cst.color, "rgba(255,255,255,.9)"));
    y -= h + 44;
    ctx.restore();
  }
  if (p.date.trim()) {
    ctx.save();
    const dst = fixedLook("date", { font: "Montserrat", weight: 800, color: accent, caps: true, tracking: 0.22 });
    const lh = leadOf(dst, 1.15);
    const fit = fitStyled(ctx, p.date, dst, W - 160, 80, lh, 36, 20);
    const h = blockH(fit.lines.length, fit.size, lh);
    const top = y - h;
    movable(ctx, "date", linesBox(fit, W / 2, top, lh), () => drawLines(ctx, fit, W / 2, top, lh, dst.color, "#fff"));
    y -= h + 40;
    ctx.restore();
  }
  const logo = uploaded(p.logo);
  if (logo) {
    const sc = Math.min(860 / logo.naturalWidth, (H * 0.2) / logo.naturalHeight);
    const w = logo.naturalWidth * sc;
    const h = logo.naturalHeight * sc;
    const top = y - h;
    movable(ctx, "title", { x: W / 2 - w / 2, y: top, w, h }, () => {
      shadowOn(ctx, 24);
      ctx.drawImage(logo, W / 2 - w / 2, top, w, h);
      shadowOff(ctx);
    });
    y -= h + 34;
  } else if (p.title.trim()) {
    ctx.save();
    const st = lookOf("title", p.style);
    const lh = leadOf(st, 0.92);
    const fit = fitStyled(ctx, p.title, st, W - 100, H * 0.22, lh, 240, 60);
    const h = blockH(fit.lines.length, fit.size, lh);
    const top = y - h;
    movable(ctx, "title", linesBox(fit, W / 2, top, lh), () => {
      shadowOn(ctx, 24);
      drawLines(ctx, fit, W / 2, top, lh, st.color, accentOf(brand, st));
    });
    y -= h + 34;
    ctx.restore();
  }
  if (p.tagline.trim()) {
    ctx.save();
    const gst = fixedLook("tagline", { font: "Archivo", weight: 500, color: "rgba(255,255,255,.9)", caps: false });
    const lh = leadOf(gst, 1.25);
    const fit = fitStyled(ctx, p.tagline, gst, W - 200, 140, lh, 40, 24);
    const h = blockH(fit.lines.length, fit.size, lh);
    const top = y - h;
    movable(ctx, "tagline", linesBox(fit, W / 2, top, lh), () => drawLines(ctx, fit, W / 2, top, lh, gst.color, accent));
    ctx.restore();
  }
  return [{ x: 0, y: 0, w: W, h: H, path: ["posts", "poster", "img"] }];
}
