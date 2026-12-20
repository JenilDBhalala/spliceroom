import type { Brand, FontKey, Frame, TextLayer, Framing, ImageSlot, PhotoFx, PostSize, Region, SlotPath, TextBlock, TextLook, TextLooks, TextMoves, TextStyle } from "@/types/post";
import { imageFor } from "@/lib/images";
import { F, fontFace } from "./fonts";
import { placeholderImage } from "./placeholder";

/** Slides are always laid out 1080 units wide; the height depends on the post size. */
export const W = 1080;
export const FRAMES: Record<PostSize, Frame> = {
  portrait: { W, H: 1350 },
  tall: { W, H: 1440 },
  square: { W, H: 1080 },
  story: { W, H: 1920 },
};

export type Ctx = CanvasRenderingContext2D;
export type Drawable = HTMLImageElement | HTMLCanvasElement;

export const montserrat = (weight: number, size: number) => `${weight} ${size}px ${F.montserrat}, Arial Black, sans-serif`;
export const archivo = (weight: number, size: number) => `${weight} ${size}px ${F.archivo}, Arial, sans-serif`;
export const anton = (size: number) => `400 ${size}px ${F.anton}, Impact, sans-serif`;
export const bebas = (size: number) => `400 ${size}px ${F.bebas}, Impact, sans-serif`;
export const cinzel = (size: number) => `700 ${size}px ${F.cinzel}, Georgia, serif`;
export const playfair = (size: number) => `700 ${size}px ${F.playfair}, Georgia, serif`;

export { fontFace } from "./fonts";

/* ---------- movable text blocks ---------- */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

// Set by renderSlide around each slide: the user's moves and looks, and where to report text regions.
let moving: {
  moves: TextMoves;
  looks: TextLooks;
  path: SlotPath;
  prefix: string;
  frame: Frame;
  regions: Region[];
  /** What lookOf / tintOf said about each block, for its region. */
  blocks: Map<string, Pick<TextBlock, "look" | "base">>;
  /** Blocks whose template draws their outline itself. */
  outlines: Set<string>;
  /** Width each resizable block wrapped to, before the user's scale. */
  wraps: Map<string, number>;
  /** Each text block's words and look as a free text layer, for duplicating it. */
  copies: Map<string, Partial<TextLayer>>;
} | null = null;

/** Box width multiples a template text block can be dragged to. */
export const WRAP_MIN = 0.25;
export const WRAP_MAX = 1.6;

export function beginMoves(moves: TextMoves | undefined, looks: TextLooks | undefined, path: SlotPath, prefix: string, frame: Frame) {
  moving = { moves: moves ?? {}, looks: looks ?? {}, path, prefix, frame, regions: [], blocks: new Map(), outlines: new Set(), wraps: new Map(), copies: new Map() };
}

/**
 * The template's text style for one block, with that block's own look on top. Call before laying the block out.
 * `outlines`: the template strokes this block itself (memes), so `movable` leaves the outline to it.
 */
export function lookOf(key: string, base: TextStyle, outlines = false): TextStyle & { wrapKey?: string } {
  if (!moving) return base;
  const effect = base.effect ?? (outlines ? "outline" : "none");
  moving.blocks.set(key, {
    look: "style",
    base: {
      color: base.color,
      font: base.font,
      accent: base.accent,
      caps: base.caps,
      effect,
      effectColor: base.effectColor ?? "#000000",
      stroke: base.stroke ?? 0.13,
      weight: base.weight,
      tracking: base.tracking ?? 0,
      leading: base.leading ?? 1,
    },
  });
  if (outlines) moving.outlines.add(key);
  const own = moving.looks[`${moving.prefix}.${key}`];
  // wrapKey lets fitStyled apply the block's own box width.
  return { ...base, ...own, wrapKey: key };
}

/**
 * A secondary template text (credits, author, story text…) drawn in its own fixed font, made restylable like the main text:
 * the user can change its font, weight, spacing, color and caps. `tracking` is letter spacing as a fraction of the size.
 */
export function fixedLook(key: string, base: { font: FontKey; weight: number | null; color: string; caps: boolean; tracking?: number; accent?: string | null }) {
  return lookOf(key, { accent: null, scale: 1, tracking: 0, leading: 1, ...base });
}

/**
 * One line of template text, such as the page name, that the user can restyle like any other text
 * (font, weight, spacing, color, caps, effect). Drawn at baseline (x, y) with `align`; `shadow` is a soft shadow's blur.
 */
export function styledLine(
  ctx: Ctx,
  key: string,
  text: string,
  base: { font: FontKey; weight: number | null; color: string; caps?: boolean; tracking?: number },
  size: number,
  x: number,
  y: number,
  align: CanvasTextAlign,
  shadow = 0,
) {
  ctx.save();
  const st = fixedLook(key, { caps: false, ...base });
  setStyled(ctx, st, size);
  ctx.textAlign = align;
  const t = st.caps ? text.toUpperCase() : text;
  const box = textBox(ctx, t, x, y, size);
  noteCopy(st, text, size, 1.12, (box.w + size) / (moving?.frame.W ?? W));
  movable(ctx, key, box, () => {
    if (shadow) shadowOn(ctx, shadow);
    ctx.fillStyle = st.color;
    ctx.fillText(t, x, y);
    shadowOff(ctx);
  });
  ctx.restore();
}

/** A fixed-style block's color, or the color the user picked for it. */
export function tintOf(key: string, color: string): string {
  if (!moving) return color;
  moving.blocks.set(key, { look: "color", base: { color } });
  return moving.looks[`${moving.prefix}.${key}`]?.color ?? color;
}

/** Text regions drawn since beginMoves. */
export function endMoves(): Region[] {
  const r = moving?.regions ?? [];
  moving = null;
  return r;
}

/**
 * Draws a template text block (laid out in `box`) shifted and scaled by the user's move for `key`,
 * and reports it as a draggable region. Keys are per slide kind, so moving a lesson's title moves it on every lesson.
 * Returns where a box inside the block ends up (for photo regions inside a moved card).
 */
export function movable(ctx: Ctx, key: string, box: Box, draw: () => void): (b: Box) => Box {
  if (!moving) {
    draw();
    return (b) => b;
  }
  const k = `${moving.prefix}.${key}`;
  const m = moving.moves[k];
  const opacity = moving.looks[k]?.opacity ?? 1;
  const { W, H } = moving.frame;
  const s = m?.s ?? 1;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const dx = (m?.dx ?? 0) * W;
  const dy = (m?.dy ?? 0) * H;
  ctx.save();
  if (m) {
    ctx.translate(cx + dx, cy + dy);
    if (m.r) ctx.rotate((m.r * Math.PI) / 180);
    ctx.scale(s, s);
    ctx.translate(-cx, -cy);
  }
  if (opacity < 1) ctx.globalAlpha *= opacity;
  const look = moving.looks[k];
  const restore = look?.effect ? withEffect(ctx, look, box, moving.outlines.has(key)) : undefined;
  draw();
  restore?.();
  ctx.restore();
  // A little slack around the text makes it easier to grab.
  const pad = 16;
  const w = box.w * s + pad * 2;
  const h = box.h * s + pad * 2;
  const block = moving.blocks.get(key) ?? { look: "none", base: { color: "" } };
  const wrapW = moving.wraps.get(key);
  const c = moving.copies.get(key);
  const copy: Partial<TextLayer> | undefined = c && {
    ...c,
    x: (cx + dx) / W,
    y: (cy + dy) / H,
    size: Math.round((c.size ?? 60) * s),
    width: Math.min(1, (c.width ?? 0.9) * s),
    rotate: m?.r,
    opacity: opacity < 1 ? opacity : undefined,
    effect: block.base.effect ?? "none",
    effectColor: block.base.effectColor ?? "#000000",
    stroke: block.base.stroke,
    // The block's own effect, if the user picked one (its font, colors and spacing are already in `c`).
    ...Object.fromEntries(Object.entries(moving.looks[k] ?? {}).filter(([f]) => f === "effect" || f === "effectColor" || f === "stroke")),
  };
  moving.regions.push({
    x: cx + dx - w / 2,
    y: cy + dy - h / 2,
    w,
    h,
    path: moving.path,
    rotate: m?.r,
    text: { key: k, ...block, home: { cx: cx / W, cy: cy / H }, ...(wrapW && { wrap: true }), ...(copy && { copy }) },
    ...(wrapW && { wrapW: wrapW * s }),
  });
  return (b) => ({ x: cx + dx + (b.x - cx) * s, y: cy + dy + (b.y - cy) * s, w: b.w * s, h: b.h * s });
}

/**
 * A block's own text effect, set up around its drawing: a box behind it, a shadow or glow,
 * or an outline (every fillText in the block also strokes). Returns the undo for the outline.
 */
function withEffect(ctx: Ctx, look: TextLook, box: Box, outlined: boolean): (() => void) | undefined {
  const color = look.effectColor ?? "#000000";
  if (look.effect === "box") {
    const pad = Math.min(36, box.h * 0.18);
    ctx.save();
    shadowOff(ctx);
    ctx.fillStyle = color;
    rrect(ctx, box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2, pad * 0.9);
    ctx.fill();
    ctx.restore();
  } else if (look.effect === "shadow") setShadow(ctx, hexAlpha(color, 0.75), 14 + box.h * 0.06, 4);
  else if (look.effect === "glow") setShadow(ctx, color, 24 + box.h * 0.12, 0);
  else if (look.effect === "outline" && !outlined) {
    // Every fillText in the block strokes now and fills at the end, so a thick outline never covers a letter.
    const fill = ctx.fillText;
    const k = look.stroke ?? 0.13;
    const fills: (() => void)[] = [];
    ctx.fillText = function (text: string, x: number, y: number, maxWidth?: number) {
      const px = +(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? 40);
      this.save();
      this.strokeStyle = color;
      this.lineWidth = Math.max(2, px * k);
      this.lineJoin = "round";
      this.miterLimit = 2;
      this.strokeText(text, x, y, maxWidth);
      this.restore();
      const st = { t: this.getTransform(), font: this.font, fillStyle: this.fillStyle, align: this.textAlign, base: this.textBaseline, ls: this.letterSpacing, alpha: this.globalAlpha };
      fills.push(() => {
        this.save();
        this.setTransform(st.t);
        Object.assign(this, { font: st.font, fillStyle: st.fillStyle, textAlign: st.align, textBaseline: st.base, letterSpacing: st.ls, globalAlpha: st.alpha });
        fill.call(this, text, x, y, maxWidth);
        this.restore();
      });
    };
    return () => {
      // Back to the prototype's fillText, then the letters on top of every outline.
      delete (ctx as Partial<Ctx>).fillText;
      fills.forEach((f) => f());
    };
  }
}

/** #rrggbb plus an alpha, for soft shadows in the chosen color. */
export function hexAlpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return Number.isNaN(n) || hex.length !== 7 ? `rgba(0,0,0,${a})` : `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** The box wrapped lines cover when drawn with drawLines at (x0, top). */
export function linesBox(res: Wrapped, x0: number, top: number, lh: number, align: "center" | "left" = "center"): Box {
  const w = Math.max(0, ...res.lines.map((L) => L.w));
  return { x: align === "left" ? x0 : x0 - w / 2, y: top, w, h: blockH(res.lines.length, res.size, lh) + res.size * 0.22 };
}

/** The box of one line of text drawn at baseline (x, y) with the current font and textAlign. */
export function textBox(ctx: Ctx, text: string, x: number, y: number, size: number): Box {
  const w = ctx.measureText(text).width;
  const a = ctx.textAlign;
  const x0 = a === "center" ? x - w / 2 : a === "right" || a === "end" ? x - w : x;
  return { x: x0, y: y - size * 0.8, w, h: size };
}

/* ---------- template text style ---------- */

export const accentOf = (brand: Brand, style: TextStyle) => style.accent ?? brand.accent;

/**
 * Fits `text` using the template style: its font, caps setting and size multiplier.
 * Cinzel gets letter spacing; call inside ctx.save()/restore() since it sets ctx.letterSpacing.
 */
export function fitStyled(ctx: Ctx, text: string, style: TextStyle & { wrapKey?: string }, maxW: number, maxH: number, lh: number, maxS: number, minS = 20) {
  [maxW, maxH] = boxFor(style, maxW, maxH);
  const res = fitStyledInner(ctx, text, style, maxW, maxH, lh, maxS, minS);
  noteCopy(style, text, res.size, lh, maxW);
  return res;
}

/** Remembers a laid-out block's words and look, so it can be duplicated as a free text layer. */
export function noteCopy(style: TextStyle & { wrapKey?: string }, text: string, size: number, lh: number, maxW: number, align: TextLayer["align"] = "center") {
  if (!moving || !style.wrapKey) return;
  moving.copies.set(style.wrapKey, {
    text,
    font: style.font,
    weight: style.weight,
    tracking: style.tracking ?? 0,
    // Free text layers space lines at 1.12× their size.
    leading: lh / 1.12,
    color: style.color,
    accent: style.accent,
    caps: style.caps,
    size,
    width: maxW / moving.frame.W,
    align,
  });
}

function fitStyledInner(ctx: Ctx, text: string, style: TextStyle, maxW: number, maxH: number, lh: number, maxS: number, minS: number) {
  const base = style.font === "Cinzel" ? Math.round(maxS / 15) : 0;
  const tracking = style.tracking ?? 0;
  const k = style.scale || 1;
  // Letter spacing scales with the size being tried, so it's set alongside the font.
  const font = (s: number) => {
    ctx.letterSpacing = `${base + tracking * s}px`;
    return fontFace(style.font, s, style.weight);
  };
  return fitText(ctx, toks(text, style.caps), font, maxW, maxH, lh, Math.round(maxS * k), Math.round(minS * k));
}

/**
 * The width and height a block lays out in, with the user's box width for it:
 * narrower wraps onto more lines (with room to grow taller, so the size holds), wider onto fewer.
 */
export function boxFor(style: TextStyle & { wrapKey?: string }, maxW: number, maxH: number): [number, number] {
  if (!moving || !style.wrapKey) return [maxW, maxH];
  const kw = Math.max(WRAP_MIN, Math.min(WRAP_MAX, moving.moves[`${moving.prefix}.${style.wrapKey}`]?.w ?? 1));
  moving.wraps.set(style.wrapKey, maxW * kw);
  return [maxW * kw, kw < 1 ? maxH / kw : maxH];
}

/** Sets the style's font and letter spacing at size `s` (call inside ctx.save()/restore()). */
export function setStyled(ctx: Ctx, style: TextStyle, s: number, prefix = "") {
  ctx.letterSpacing = `${(style.font === "Cinzel" ? Math.round(s / 15) : 0) + (style.tracking ?? 0) * s}px`;
  ctx.font = prefix + fontFace(style.font, s, style.weight);
}

/** A template's line height with the style's line-spacing multiplier applied. */
export const leadOf = (style: TextStyle, lh: number) => lh * (style.leading ?? 1);

/** The slot's uploaded image, else its placeholder still, else nothing. */
export function imageOf(s: ImageSlot): Drawable | null {
  return imageFor(s.src) ?? (s.ph ? placeholderImage(s.ph) : null);
}

/** Only the uploaded image (title logos and brand marks have no placeholder). */
export const uploaded = (s: ImageSlot) => imageFor(s.src);

const dims = (im: Drawable) => [
  (im as HTMLImageElement).naturalWidth || im.width,
  (im as HTMLImageElement).naturalHeight || im.height,
];

/** How far the scaled image overflows a w×h box, for drag math. */
export function overflow(im: Drawable, f: Framing, w: number, h: number) {
  const [iw, ih] = dims(im);
  const sc = Math.max(Math.min(w / iw, h / ih), Math.max(w / iw, h / ih) * f.zoom);
  return [iw * sc - w, ih * sc - h];
}

/**
 * Applies a photo's adjustments for drawing it in the x/y/w/h box (call inside save/restore).
 * Canvas filters ignore the transform, so blur is scaled by hand like shadows.
 */
export function applyFx(ctx: Ctx, fx: PhotoFx | undefined, x: number, y: number, w: number) {
  if (!fx) return;
  if (fx.opacity !== undefined && fx.opacity < 1) ctx.globalAlpha *= fx.opacity;
  const f = [
    fx.brightness !== undefined && fx.brightness !== 1 && `brightness(${fx.brightness})`,
    fx.contrast !== undefined && fx.contrast !== 1 && `contrast(${fx.contrast})`,
    fx.saturate !== undefined && fx.saturate !== 1 && `saturate(${fx.saturate})`,
    fx.gray && `grayscale(${fx.gray})`,
    fx.blur && `blur(${fx.blur * ctx.getTransform().a}px)`,
  ].filter(Boolean);
  if (f.length) ctx.filter = f.join(" ");
  if (fx.flip) {
    ctx.translate(x * 2 + w, 0);
    ctx.scale(-1, 1);
  }
}

/** Draws `im` filling the box, framed by `f` (and adjusted by its `fx`, if it is a photo slot). */
/** Lowest photo zoom: zooming out stops anyway once the whole photo shows. */
export const MIN_ZOOM = 0.4;

/**
 * Draws a photo filling the x/y/w/h box. Zoom 1 fills it exactly; above 1 crops in; below 1 shows more of the photo
 * (never smaller than the whole photo), with a blurred, darkened copy filling the space around it.
 */
export function drawCover(ctx: Ctx, im: Drawable | null, f: Framing & { fx?: PhotoFx }, x: number, y: number, w: number, h: number) {
  if (!im) return;
  const [iw, ih] = dims(im);
  const fill = Math.max(w / iw, h / ih);
  const sc = Math.max(Math.min(w / iw, h / ih), fill * f.zoom);
  const dw = iw * sc;
  const dh = ih * sc;
  const ex = dw - w;
  const ey = dh - h;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (ex < -0.5 || ey < -0.5) {
    ctx.save();
    const k = Math.hypot(ctx.getTransform().a, ctx.getTransform().b);
    ctx.filter = `blur(${Math.round(36 * k)}px) brightness(.55)`;
    // A little larger than the box, so the blur's soft edge stays outside it.
    ctx.drawImage(im, x + (w - iw * fill * 1.15) / 2, y + (h - ih * fill * 1.15) / 2, iw * fill * 1.15, ih * fill * 1.15);
    ctx.restore();
  }
  applyFx(ctx, f.fx, x, y, w);
  // Offsets move the photo across what's cropped; zoomed out, across the free space.
  ctx.drawImage(im, x - (ex * (f.ox + 1)) / 2, y - (ey * (f.oy + 1)) / 2, dw, dh);
  ctx.restore();
}

export function drawContain(ctx: Ctx, im: Drawable, cx: number, cy: number, mw: number, mh: number) {
  const [iw, ih] = dims(im);
  const sc = Math.min(mw / iw, mh / ih);
  const w = iw * sc;
  const h = ih * sc;
  ctx.drawImage(im, cx - w / 2, cy - h / 2, w, h);
  return { w, h };
}

export function fadeBottom(ctx: Ctx, { W, H }: Frame, y0: number, y1: number) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(0.45, "rgba(0,0,0,.55)");
  g.addColorStop(0.8, "rgba(0,0,0,.92)");
  g.addColorStop(1, "#000");
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, W, y1 - y0);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, y1, W, H - y1);
}

export function rrect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Canvas shadows ignore the transform, so blur and offset are scaled by hand. */
export function setShadow(ctx: Ctx, color: string, blur: number, offsetY: number) {
  // Shadows are in screen pixels; the scale survives a rotated layer.
  const m = ctx.getTransform();
  const k = Math.hypot(m.a, m.b);
  ctx.shadowColor = color;
  ctx.shadowBlur = blur * k;
  ctx.shadowOffsetY = offsetY * k;
}

export function shadowOn(ctx: Ctx, b = 14) {
  setShadow(ctx, "rgba(0,0,0,.55)", b, 2);
}

export function shadowOff(ctx: Ctx) {
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

/* ---------- rich text: *stars* mark highlighted words, \n forces a break ---------- */

/** `join`: no space before this word (text touching a *starred* part, e.g. the quote in `*word*"`). */
export type Token = { br: true } | { br?: false; t: string; em: boolean; join?: boolean };
export interface Word {
  t: string;
  em: boolean;
  w: number;
  join?: boolean;
}
export interface Line {
  w: number;
  words: Word[];
}
export interface Wrapped {
  lines: Line[];
  sp: number;
  over: boolean;
  size: number;
}

export function toks(text: string, upper = true): Token[] {
  const out: Token[] = [];
  (text || "").split("\n").forEach((line, li) => {
    if (li) out.push({ br: true });
    let glued = false; // previous part ended without whitespace
    line.split(/(\*[^*]+\*)/).forEach((part) => {
      if (!part) return;
      const em = /^\*[^*]+\*$/.test(part);
      const s = em ? part.slice(1, -1) : part;
      const startsTight = !/^\s/.test(s);
      s.split(/\s+/)
        .filter(Boolean)
        .forEach((t, k) => out.push({ t: upper ? t.toUpperCase() : t, em, ...(k === 0 && glued && startsTight ? { join: true } : {}) }));
      glued = !/\s$/.test(s) && s.trim() !== "";
    });
  });
  return out;
}

/** Scripts written without spaces between words (Chinese, Japanese, Thai, Lao, Khmer, Myanmar), which wrap inside a "word". */
const NO_SPACES = /[\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u3000-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/;
let segmenter: Intl.Segmenter | null | undefined;
/** Where a run of such text may break: at its words (the browser knows them), else between any two characters. */
function pieces(t: string): string[] {
  segmenter ??= typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "word" }) : null;
  const parts = segmenter ? [...segmenter.segment(t)].map((s) => s.segment) : Array.from(t);
  // Punctuation stays on the end of the piece before it, so a line never starts with "。" or "、".
  const out: string[] = [];
  for (const p of parts) {
    if (out.length && !/[\p{L}\p{N}]/u.test(p)) out[out.length - 1] += p;
    else out.push(p);
  }
  return out;
}

export function wrap(ctx: Ctx, tk: Token[], maxW: number): Wrapped {
  const sp = ctx.measureText(" ").width;
  const lines: Line[] = [{ w: 0, words: [] }];
  let over = false;
  const place = (t: string, em: boolean, join: boolean | undefined, breakable: boolean) => {
    const w = ctx.measureText(t).width;
    if (w > maxW) over = true;
    let L = lines[lines.length - 1];
    // Joined words stay on the previous word's line, except the pieces of text written without spaces.
    if (L.words.length && (!join || breakable) && L.w + (join ? 0 : sp) + w > maxW) {
      L = { w: 0, words: [] };
      lines.push(L);
    }
    L.w += (L.words.length && !join ? sp : 0) + w;
    L.words.push({ t, em, w, join });
  };
  for (const t of tk) {
    if (t.br) {
      lines.push({ w: 0, words: [] });
      continue;
    }
    if (NO_SPACES.test(t.t)) pieces(t.t).forEach((p, j) => place(p, t.em, j ? true : t.join, j > 0));
    else place(t.t, t.em, t.join, false);
  }
  return { lines: lines.filter((l) => l.words.length), sp, over, size: 0 };
}

export const blockH = (n: number, size: number, lh: number) => size * (0.74 + (n - 1) * lh);

/** Largest size (stepping down by 2) whose wrapped block fits maxW × maxH. */
export function fitText(
  ctx: Ctx,
  tk: Token[],
  fontFn: (s: number) => string,
  maxW: number,
  maxH: number,
  lh: number,
  maxS: number,
  minS = 20,
): Wrapped {
  let res!: Wrapped;
  for (let s = maxS; s >= minS; s -= 2) {
    ctx.font = fontFn(s);
    res = wrap(ctx, tk, maxW);
    res.size = s;
    if (!res.over && blockH(res.lines.length, s, lh) <= maxH) return res;
  }
  return res;
}

/** Draws wrapped lines centered on `x`, or starting at `x` when align is "left". */
export function drawLines(
  ctx: Ctx,
  res: Wrapped,
  x0: number,
  top: number,
  lh: number,
  color: string,
  emColor: string,
  align: "center" | "left" = "center",
) {
  res.lines.forEach((L, i) => {
    let x = align === "left" ? x0 : x0 - L.w / 2;
    const y = top + res.size * 0.74 + i * res.size * lh;
    L.words.forEach((wd, k) => {
      if (k && !wd.join) x += res.sp;
      ctx.fillStyle = wd.em ? emColor : color;
      ctx.textAlign = "left";
      ctx.fillText(wd.t, x, y);
      x += wd.w;
    });
  });
}

/** Draws wrapped lines centered on `x0` like burned-in subtitles: a thin dark edge and a soft shadow. Set the font first. */
export function drawSubtitle(ctx: Ctx, res: Wrapped, x0: number, top: number, lh: number, color: string, emColor: string) {
  ctx.shadowColor = "rgba(0,0,0,.85)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(0,0,0,.6)";
  ctx.lineWidth = Math.max(2, res.size * 0.08);
  res.lines.forEach((L, i) => {
    let x = x0 - L.w / 2;
    const y = top + res.size * 0.74 + i * res.size * lh;
    L.words.forEach((wd, k) => {
      if (k && !wd.join) x += res.sp;
      ctx.strokeText(wd.t, x, y);
      x += wd.w;
    });
  });
  shadowOff(ctx);
  drawLines(ctx, res, x0, top, lh, color, emColor);
}

/** Instagram-style blue verified badge centered on (x, y); `s` scales the 25px-radius original. */
export function verifiedBadge(ctx: Ctx, x: number, y: number, s = 1, color = "#3897f0") {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    const rr = (k % 2 ? 21 : 25) * s;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 5 * s;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, y + 1 * s);
  ctx.lineTo(x - 2 * s, y + 8 * s);
  ctx.lineTo(x + 10 * s, y - 7 * s);
  ctx.stroke();
}

/** Circle-clipped photo (avatar), or nothing if the slot is empty. */
export function drawAvatar(ctx: Ctx, slot: ImageSlot, cx: number, cy: number, r: number, fallback: string) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = fallback;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const im = uploaded(slot);
  if (im) drawCover(ctx, im, slot, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}

/** Height a news tag pill takes, plus its gap to the headline. */
export const TAG_H = 62 + 22;
/** Height a source line takes, plus its gap to the headline. */
export const SOURCE_H = 30 + 22;

/** A label pill like "BREAKING", centered on cx with its top at y; the pill takes the accent color. */
export function newsTag(ctx: Ctx, text: string, accent: string, cx: number, y: number) {
  const t = text.trim().toUpperCase();
  ctx.font = montserrat(900, 32);
  ctx.letterSpacing = "3px";
  const w = ctx.measureText(t).width + 52;
  ctx.letterSpacing = "0px";
  const bg = tintOf("tag", accent);
  movable(ctx, "tag", { x: cx - w / 2, y, w, h: 62 }, () => {
    ctx.fillStyle = bg;
    rrect(ctx, cx - w / 2, y, w, 62, 10);
    ctx.fill();
    ctx.font = montserrat(900, 32);
    ctx.letterSpacing = "3px";
    ctx.textAlign = "center";
    // Dark text on a light pill, white on a dark one.
    ctx.fillStyle = shadeLight(bg) ? "#0b0b0b" : "#ffffff";
    ctx.fillText(t, cx + 1.5, y + 43);
    ctx.letterSpacing = "0px";
  });
}

/** A small credit line ("Source: Variety") with its baseline at y; `ink` is its color before any of the user's own. */
export function sourceLine(ctx: Ctx, text: string, cx: number, y: number, ink = "rgba(255,255,255,.92)") {
  ctx.font = archivo(700, 32);
  ctx.textAlign = "center";
  const color = tintOf("source", ink);
  movable(ctx, "source", textBox(ctx, text.trim(), cx, y, 32), () => {
    ctx.font = archivo(700, 32);
    ctx.textAlign = "center";
    // A shadow helps light text over photos; under dark text it would only smudge.
    const dark = /^#[0-9a-f]{6}$/i.test(color) && !shadeLight(color);
    if (!dark) shadowOn(ctx, 10);
    ctx.fillStyle = color;
    ctx.fillText(text.trim(), cx, y);
    shadowOff(ctx);
  });
}

/** True for light #rrggbb colors (dark text reads better on them). */
export function shadeLight(c: string) {
  const n = parseInt(c.slice(1, 7), 16);
  if (!/^#[0-9a-f]{6}/i.test(c) || Number.isNaN(n)) return false;
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.55;
}

export function swipeTag(ctx: Ctx, accent: string, text: string, x: number, y: number) {
  ctx.font = montserrat(900, 34);
  ctx.textAlign = "right";
  const color = tintOf("swipe", accent);
  movable(ctx, "swipe", textBox(ctx, text, x, y, 34), () => {
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  });
}
