import type { Region, RenderState, Slide, TextStyle } from "@/types/post";
import {
  brandMark } from "./headline"; import {   type Ctx, styledLine, fixedLook, boxFor, setStyled, noteCopy, type Wrapped, accentOf, anton, blockH, drawCover, drawLines, fadeBottom, fitStyled,
  leadOf, imageOf, linesBox, montserrat, movable, shadowOff, shadowOn, swipeTag, textBox, toks, uploaded, wrap, lookOf, tintOf,
} from "./helpers";

export function lessonsCover(ctx: Ctx, { brand, posts, frame }: RenderState): Region[] {
  const { W, H } = frame;
  const p = posts.lessons;
  const accent = accentOf(brand, p.style);
  drawCover(ctx, imageOf(p.img), p.img, 0, 0, W, H);
  fadeBottom(ctx, frame, H * 0.42, H * 0.7);
  if (p.brandLogo) brandMark(ctx, brand);

  // Title (logo PNG or text) sits on the bottom edge; the kicker line goes above it.
  const titleBottom = H - 130;
  let titleTop: number;
  const logo = uploaded(p.logo);
  if (logo) {
    const sc = Math.min(760 / logo.naturalWidth, 260 / logo.naturalHeight);
    const w = logo.naturalWidth * sc;
    const h = logo.naturalHeight * sc;
    const top = (titleTop = titleBottom - h);
    movable(ctx, "title", { x: W / 2 - w / 2, y: top, w, h }, () => {
      shadowOn(ctx, 24);
      ctx.drawImage(logo, W / 2 - w / 2, top, w, h);
      shadowOff(ctx);
    });
  } else {
    ctx.save();
    const st = lookOf("title", p.style);
    const lh = leadOf(st, 1.0);
    const fit = fitStyled(ctx, p.title, st, W - 120, H * 0.24, lh, 150, 44);
    const top = (titleTop = titleBottom - blockH(fit.lines.length, fit.size, lh));
    movable(ctx, "title", linesBox(fit, W / 2, top, lh), () => drawLines(ctx, fit, W / 2, top, lh, st.color, accentOf(brand, st)));
    ctx.restore();
  }

  if (p.kicker.trim()) {
    ctx.save();
    const kst = fixedLook("kicker", { font: "Montserrat", weight: 800, color: accent, caps: true, tracking: 0.14 });
    const lh = leadOf(kst, 1.2);
    const fit = fitStyled(ctx, p.kicker, kst, W - 160, 120, lh, 44, 24);
    const kh = blockH(fit.lines.length, fit.size, lh);
    const top = titleTop - 38 - kh;
    movable(ctx, "kicker", linesBox(fit, W / 2, top, lh), () => drawLines(ctx, fit, W / 2, top, lh, kst.color, p.style.color));
    ctx.restore();
  }

  if (p.swipe) swipeTag(ctx, accent, "SWIPE", W - 70, H - 50);
  return [{ x: 0, y: 0, w: W, h: H, path: ["posts", "lessons", "img"] }];
}

export function lessonItem(ctx: Ctx, { brand, posts, frame }: RenderState, sl: Slide): Region[] {
  const { W, H } = frame;
  const p = posts.lessons;
  const accent = accentOf(brand, p.style);
  const i = sl.i!;
  const ls = p.lessons[i];
  // Lessons are numbered among themselves; template slides in between don't count.
  const num = p.lessons.slice(0, i + 1).filter((l) => !l.tpl).length;
  const total = p.lessons.filter((l) => !l.tpl).length;
  const photoH = H * 0.62;
  const left = 70;
  const maxW = W - left * 2;

  drawCover(ctx, imageOf(ls.img), ls.img, 0, 0, W, photoH);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, photoH, W, H - photoH);
  fadeBottom(ctx, frame, H * 0.4, photoH);

  // Accent number overlapping the bottom of the photo.
  let y = photoH - 20;
  if (p.numbers !== "off") {
    const size = p.numbers === "large" ? 170 : 110;
    const baseline = photoH + 40 * (size / 170);
    const numText = String(num).padStart(2, "0");
    const nx = left - 4 * (size / 170);
    ctx.font = anton(size);
    ctx.textAlign = "left";
    const color = tintOf("number", accent);
    movable(ctx, "number", textBox(ctx, numText, nx, baseline, size), () => {
      shadowOn(ctx, 20);
      ctx.fillStyle = color;
      ctx.fillText(numText, nx, baseline);
      shadowOff(ctx);
    });
    y = baseline + 40;
  }

  // Lesson title, then the body text in the space left above the footer.
  const footerY = H - 56;
  ctx.save();
  const tst = lookOf("title", p.style);
  const tlh = leadOf(tst, 1.04);
  const title = fitStyled(ctx, ls.title, tst, maxW, 180, tlh, 76, 36);
  const titleY = y;
  movable(ctx, "title", linesBox(title, left, titleY, tlh, "left"), () => drawLines(ctx, title, left, titleY, tlh, tst.color, accentOf(brand, tst), "left"));
  ctx.restore();
  y += blockH(title.lines.length, title.size, tlh) + 30;

  const paras = (ls.text || "").split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);
  const bst = fixedLook("body", { font: "Archivo", weight: 500, color: "#d9dcd9", caps: false });
  const bodyY = y;
  const [bw, bh] = boxFor(bst, maxW, footerY - 50 - bodyY);
  ctx.save();
  movable(ctx, "body", { x: left, y: bodyY, w: bw, h: Math.max(0, bh) }, () => drawBody(ctx, paras, left, bodyY, bw, bh, leadOf(bst, 1.34), bst, accent));
  ctx.restore();

  // Footer: page name left, progress right.
  const page = (brand.name || "").toLowerCase();
  styledLine(ctx, "page", page, { font: "Montserrat", weight: 900, color: accent }, 30, left, footerY, "left");
  const progress = `${String(num).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  ctx.font = montserrat(800, 26);
  ctx.textAlign = "right";
  const progressColor = tintOf("progress", "rgba(255,255,255,.55)");
  movable(ctx, "progress", textBox(ctx, progress, W - left, footerY, 26), () => {
    ctx.fillStyle = progressColor;
    ctx.fillText(progress, W - left, footerY);
  });

  return [{ x: 0, y: 0, w: W, h: photoH, path: ["posts", "lessons", "lessons", i, "img"] }];
}

/** Paragraphs at the largest size (40 down to 22) that fits maxW × maxH, separated by a gap. */
function drawBody(ctx: Ctx, paras: string[], left: number, top: number, maxW: number, maxH: number, lh: number, st: TextStyle, accent: string) {
  if (!paras.length || maxH <= 0) return;
  let fits: Wrapped[] = [];
  let size = 40;
  const gap = () => size * 0.9;
  const totalH = () => fits.reduce((a, f) => a + blockH(f.lines.length, size, lh), 0) + gap() * (fits.length - 1);
  for (; size >= 22; size -= 2) {
    setStyled(ctx, st, size);
    fits = paras.map((pp) => ({ ...wrap(ctx, toks(pp.replace(/\n/g, " "), st.caps), maxW), size }));
    if (!fits.some((f) => f.over) && totalH() <= maxH) break;
  }
  size = fits[0].size;
  setStyled(ctx, st, size);
  noteCopy(st, paras.join("\n\n"), size, lh, maxW, "left");
  let y = top;
  fits.forEach((f) => {
    drawLines(ctx, f, left, y, lh, st.color, accent, "left");
    y += blockH(f.lines.length, size, lh) + gap();
  });
}
