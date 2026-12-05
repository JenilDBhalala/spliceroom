import type { ImageSlot } from "@/types/post";

/**
 * Soft color backdrops for the example posts, standing in for photos until real ones are added.
 * Drawn in the browser as JPEGs, so they behave like any uploaded photo (framing, filters, export).
 */
const cache = new Map<string, string>();

function draw(from: string, to: string, glow: string): string {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 1500;
  const g = c.getContext("2d")!;
  const lin = g.createLinearGradient(0, 0, c.width, c.height);
  lin.addColorStop(0, from);
  lin.addColorStop(1, to);
  g.fillStyle = lin;
  g.fillRect(0, 0, c.width, c.height);
  // Two soft lights, so it reads as a lit scene rather than a flat fill.
  for (const [x, y, r, a] of [
    [0.25, 0.3, 0.55, 0.35],
    [0.8, 0.75, 0.45, 0.22],
  ] as const) {
    const rad = g.createRadialGradient(c.width * x, c.height * y, 0, c.width * x, c.height * y, c.width * r);
    rad.addColorStop(0, glow + Math.round(a * 255).toString(16).padStart(2, "0"));
    rad.addColorStop(1, glow + "00");
    g.fillStyle = rad;
    g.fillRect(0, 0, c.width, c.height);
  }
  return c.toDataURL("image/jpeg", 0.86);
}

/** A photo slot showing a backdrop from `from` to `to` (hex colors), lit with `glow`. */
export function backdrop(from: string, to: string, glow = "#ffffff"): ImageSlot {
  const key = `${from}${to}${glow}`;
  let src = cache.get(key);
  if (!src) cache.set(key, (src = draw(from, to, glow)));
  return { src, ph: null, zoom: 1, ox: 0, oy: 0 };
}

/** Backdrop colors for preview photos, picked by a placeholder's seed so a template always looks the same. */
const PALETTE: [string, string, string][] = [
  ["#3b2a6b", "#120d24", "#a78bfa"],
  ["#0f4c4a", "#08181a", "#5eead4"],
  ["#7c2d12", "#1c0a05", "#fdba74"],
  ["#1e3a8a", "#060b1f", "#7dd3fc"],
  ["#14532d", "#04130a", "#86efac"],
  ["#9d174d", "#1f0712", "#f9a8d4"],
  ["#a16207", "#2b1704", "#fde68a"],
  ["#334155", "#0b1120", "#e2e8f0"],
];
export const backdropFor = (seed: number) => backdrop(...PALETTE[seed % PALETTE.length]);

/**
 * A post with every empty photo slot that would show a grey placeholder given a backdrop instead,
 * for previews (the editor keeps the placeholders, which say where to drop a photo).
 */
export function withBackdrops<T>(value: T): T {
  if (Array.isArray(value)) return value.map(withBackdrops) as T;
  if (!value || typeof value !== "object") return value;
  const o = value as Record<string, unknown>;
  const ph = o.ph as { seed: number } | null | undefined;
  if ("src" in o && o.src === null && ph) return { ...o, ph: null, src: backdropFor(ph.seed).src } as T;
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, withBackdrops(v)])) as T;
}
