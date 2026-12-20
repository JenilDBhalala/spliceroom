import { useEffect, useRef, useState } from "react";
import type { Framing, ImageSlot, Region, TextMove, TextMoves } from "@/types/post";
import { renderSlide } from "@/lib/render";
import { MIN_ZOOM, WRAP_MAX, WRAP_MIN, imageOf, overflow } from "@/lib/render/helpers";
import { getIn, loadFileInto, slideLayers, useEditor, useRenderState, useSlides } from "@/lib/store";
import { requestEdit } from "@/lib/editRequest";
import { toastUndo } from "@/lib/history";
import { isEmoji } from "@/components/panels/Layers";
import { useRedrawTick } from "@/lib/useRedrawTick";
import SafeZones from "./SafeZones";

type Pt = { x: number; y: number };

/** Screen pixels a pointer must travel before a press counts as a drag. */
const TAP_SLOP = 6;
/** Things snap to the slide's middle (and template text to its original spot) within this many screen pixels. */
const SNAP_PX = 8;

/** Where a guide line shows while dragging: through the slide's middle, or the text's original spot. */
type Guide = "center" | "origin" | null;

/** Whether a point is inside a region, turned with it when it's rotated (it turns about its center, as drawn). */
function inside(r: Region, { x, y }: Pt) {
  if (r.rotate) {
    const [cx, cy] = [r.x + r.w / 2, r.y + r.h / 2];
    const a = (-r.rotate * Math.PI) / 180;
    const [dx, dy] = [x - cx, y - cy];
    [x, y] = [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  }
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/**
 * How much one wheel event resizes: a mouse notch (about 100 px) by about 6%, as before. Trackpads send many
 * small events, scaled by how far they moved, so a pinch or swipe zooms smoothly instead of racing.
 */
function wheelFactor(e: WheelEvent) {
  const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
  // A trackpad pinch arrives as a wheel event with Ctrl held and small deltas: give it more pull per pixel.
  const k = e.ctrlKey ? 0.01 : 0.0006;
  return Math.exp(-Math.max(-100, Math.min(100, px)) * k);
}

/** `v` pulled onto the first target within `within`; says which target it took. */
function snapTo(v: number, targets: [number, Exclude<Guide, null>][], within: number): [number, Guide] {
  for (const [t, kind] of targets) if (Math.abs(v - t) < within) return [t, kind];
  return [v, null];
}

/**
 * The big slide preview: drag a photo to reposition it, scroll or pinch to zoom,
 * drop or paste an image into it. `fit` sizes it to fill its container (a size container).
 * Template text blocks can be dragged and resized the same way.
 * `onItemTap` fires when a canvas layer or text block is tapped (released without dragging).
 */
export default function Preview({ fit = false, onItemTap }: { fit?: boolean; onItemTap?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const regionsRef = useRef<Region[]>([]);
  // Active pointers (canvas units) and the gesture they drive: one finger drags, two pinch.
  // `rect` is the canvas's screen box when the gesture began: the layout can change mid-gesture
  // (a phone's sheet opening shrinks the preview), and re-measuring then would make things jump.
  // Nothing moves until the pointer travels TAP_SLOP px, so a tap never nudges.
  const pointers = useRef(new Map<number, Pt>());
  const gesture = useRef<{
    reg: Region;
    last: Pt;
    rect: DOMRect;
    start: { x: number; y: number };
    moved: boolean;
    pinch?: { dist: number; value: number };
    /** Drags track the unsnapped position (text offset, or a layer's center), so snapping never sticks. */
    raw?: { dx: number; dy: number };
    /** Template text: its center on the slide with no offset, to know which offset centers it. */
    base?: { cx: number; cy: number };
  } | null>(null);
  // Dragging a side handle of the selected text: changes the width its lines wrap to.
  const sizer = useRef<{ reg: Region; dir: 1 | -1; start: Pt; rect: DOMRect; wrap0: number; k0: number } | null>(null);
  const [sizing, setSizing] = useState(false);
  const [grab, setGrab] = useState(false);
  const [dragging, setDragging] = useState(false);
  // Outline of the selected layer or template text block, in layout units.
  const [selBox, setSelBox] = useState<Region | null>(null);
  const layerSel = useEditor((s) => s.layerSel);
  const textSel = useEditor((s) => s.textSel?.key ?? null);
  const size = useEditor((s) => s.size);
  // Guide lines while the dragged thing sits snapped: vertical (v) and horizontal (h).
  const [guides, setGuidesState] = useState<{ v: Guide; h: Guide }>({ v: null, h: null });
  const guidesRef = useRef(guides);
  const setGuides = (next: { v: Guide; h: Guide }) => {
    const was = guidesRef.current;
    if (was.v === next.v && was.h === next.h) return;
    // A small tap on phones when something lands on a guide, so it's felt as well as seen.
    if ((next.v && next.v !== was.v) || (next.h && next.h !== was.h)) navigator.vibrate?.(6);
    guidesRef.current = next;
    setGuidesState(next);
  };
  const state = useRenderState();
  const { W, H } = state.frame;
  const frameRef = useRef(state.frame);
  const { slides, sel } = useSlides();
  const tick = useRedrawTick();
  const slide = slides[sel];
  // Canvas width in device pixels, so the slide is drawn 1:1 with the screen (retina, browser zoom).
  const [pxWidth, setPxWidth] = useState(W);

  useEffect(() => {
    frameRef.current = state.frame;
  }, [state.frame]);

  useEffect(() => {
    const cv = canvasRef.current!;
    const ro = new ResizeObserver(([entry]) => {
      const device = entry.devicePixelContentBoxSize?.[0]?.inlineSize ?? 0;
      setPxWidth(Math.max(1, Math.round(device), Math.round(entry.contentRect.width * devicePixelRatio)));
    });
    // device-pixel-content-box also fires on browser zoom; Safari lacks it and falls back to contentRect × DPR.
    try {
      ro.observe(cv, { box: "device-pixel-content-box" });
    } catch {
      ro.observe(cv);
    }
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const cv = canvasRef.current;
      const ctx = cv?.getContext("2d");
      if (!cv || !ctx) return;
      const pxHeight = Math.round((pxWidth * H) / W);
      if (cv.width !== pxWidth || cv.height !== pxHeight) {
        cv.width = pxWidth;
        cv.height = pxHeight;
      }
      regionsRef.current = renderSlide(ctx, state, slide, pxWidth / W);
      setGrab(regionsRef.current.length > 0);
      const found = regionsRef.current.find((r) => (r.layer && r.layer.id === layerSel) || (r.text && r.text.key === textSel)) ?? null;
      setSelBox(found);
      // Keep the selected text's details (where it is now, its words) current for its panel, e.g. for Duplicate after a drag.
      if (found?.text) useEditor.getState().setTextSel(found.text);
    });
    return () => cancelAnimationFrame(raf);
  }, [state, slide, tick, pxWidth, W, H, layerSel, textSel]);

  const toCanvas = (e: { clientX: number; clientY: number }, rect?: DOMRect): Pt => {
    const r = rect ?? canvasRef.current!.getBoundingClientRect();
    const f = frameRef.current;
    return { x: ((e.clientX - r.left) * f.W) / r.width, y: ((e.clientY - r.top) * f.H) / r.height };
  };
  // Canvas layers stack in order (front wins); in templates the smallest thing under the pointer wins,
  // so text and inset photos can be grabbed on top of a full-slide photo.
  const hit = ({ x, y }: Pt) => {
    const hits = regionsRef.current.filter((r) => inside(r, { x, y }));
    if (hits.some((r) => r.layer)) return hits[hits.length - 1];
    return hits.sort((a, b) => a.w * a.h - b.w * b.h)[0];
  };
  const moveOf = (reg: Region): TextMove => getIn<TextMoves | undefined>(useEditor.getState(), reg.path)?.[reg.text!.key] ?? { dx: 0, dy: 0, s: 1 };
  // A region's "size": photo zoom, text block scale, or for canvas layers the font size (text) or width (photo).
  const scaleOf = (reg: Region) => {
    if (reg.text) return moveOf(reg).s;
    const o = getIn<Record<string, number>>(useEditor.getState(), reg.path);
    return reg.layer ? o[reg.layer.resize] : o.zoom;
  };
  const setScale = (reg: Region, v: number) => {
    const { update } = useEditor.getState();
    if (reg.text) return update(reg.path, { [reg.text.key]: { ...moveOf(reg), s: Math.max(0.3, Math.min(3, v)) } });
    if (!reg.layer) return update(reg.path, { zoom: Math.max(MIN_ZOOM, Math.min(3, v)) });
    const [lo, hi] = reg.layer.resize === "size" ? [10, 420] : [0.05, 1.2];
    update(reg.path, { [reg.layer.resize]: Math.max(lo, Math.min(hi, v)) });
  };
  /** Where a dropped or pasted image goes for a region (null for text). */
  const imageTarget = (reg: Region) => {
    if (reg.text) return null;
    if (!reg.layer) return reg.imgPath ?? reg.path;
    return reg.layer.resize === "w" ? [...reg.path, "img"] : null;
  };
  const distance = () => {
    const [a, b] = [...pointers.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  // Wheel zoom needs a non-passive listener so the page doesn't scroll.
  useEffect(() => {
    const cv = canvasRef.current!;
    const onWheel = (e: WheelEvent) => {
      const reg = hit(toCanvas(e));
      if (!reg) return;
      e.preventDefault();
      setScale(reg, scaleOf(reg) * wheelFactor(e));
    };
    cv.addEventListener("wheel", onWheel, { passive: false });
    return () => cv.removeEventListener("wheel", onWheel);
    // Bound once: the helpers read the latest state from the store and refs on every call.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Layers: arrow keys nudge (Shift for bigger steps), Delete removes, Escape deselects.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable], dialog")) return;
      const st = useEditor.getState();
      if (!st.layerSel) return;
      const { path, layers } = slideLayers(st);
      const i = layers.findIndex((l) => l.id === st.layerSel);
      if (i < 0) return;
      const l = layers[i];
      const step = e.shiftKey ? 0.02 : 0.005;
      const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (moves[e.key]) {
        e.preventDefault();
        const [dx, dy] = moves[e.key];
        st.update([...path, i], { x: Math.max(0, Math.min(1, l.x + dx)), y: Math.max(0, Math.min(1, l.y + dy)) });
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        st.removeLayer(l.id);
        toastUndo(`${l.kind === "image" ? "Photo" : isEmoji(l.text) ? "Sticker" : "Text"} deleted.`);
      } else if (e.key === "Escape") st.setLayerSel(null);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  // Ctrl+V pastes into the last touched image box, else the slide's main photo.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith("image/"));
      if (!item) return;
      e.preventDefault();
      const { activeSlot, showToast } = useEditor.getState();
      const first = regionsRef.current.find((r) => !r.text);
      const target = activeSlot ?? (first && imageTarget(first));
      if (!target) return showToast("Tap a photo box first, then paste.");
      loadFileInto(target, item.getAsFile());
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, []);

  const endPointer = (id: number) => {
    pointers.current.delete(id);
    const g = gesture.current;
    if (!g) return;
    if (pointers.current.size === 1) {
      // Pinch ended with one finger still down: keep dragging from where it is.
      g.pinch = undefined;
      g.last = [...pointers.current.values()][0];
    } else if (pointers.current.size === 0) {
      gesture.current = null;
      setDragging(false);
      setGuides({ v: null, h: null });
      if (!g.moved) {
        // A tap on text (not a drag) brings up the box that edits its words, ready to type.
        if (g.reg.text) requestEdit(g.reg.text.key);
        else if (g.reg.layer?.resize === "size") requestEdit(`layer:${g.reg.layer.id}`);
        onItemTap?.();
      }
    }
  };

  const startSizing = (e: React.PointerEvent<HTMLElement>, dir: 1 | -1) => {
    const reg = selBox;
    if (!reg?.wrapW || sizer.current || gesture.current) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = canvasRef.current!.getBoundingClientRect();
    const k0 = reg.text ? (moveOf(reg).w ?? 1) : getIn<{ width: number }>(useEditor.getState(), reg.path).width;
    sizer.current = { reg, dir, start: toCanvas(e, rect), rect, wrap0: reg.wrapW, k0 };
    setSizing(true);
  };
  const moveSizing = (e: React.PointerEvent<HTMLElement>) => {
    const z = sizer.current;
    if (!z) return;
    const pt = toCanvas(e, z.rect);
    // Measured along the box's own (possibly turned) width; the box grows on both sides, so twice the pull.
    const a = ((z.reg.rotate ?? 0) * Math.PI) / 180;
    const pull = ((pt.x - z.start.x) * Math.cos(a) + (pt.y - z.start.y) * Math.sin(a)) * z.dir;
    const wrapW = Math.max(40, z.wrap0 + 2 * pull);
    const { update } = useEditor.getState();
    if (z.reg.text) {
      const w = Math.max(WRAP_MIN, Math.min(WRAP_MAX, (z.k0 * wrapW) / z.wrap0));
      update(z.reg.path, { [z.reg.text.key]: { ...moveOf(z.reg), w: Math.abs(w - 1) < 0.02 ? 1 : w } });
    } else update(z.reg.path, { width: Math.max(0.1, Math.min(1, wrapW / frameRef.current.W)) });
  };
  const endSizing = () => {
    sizer.current = null;
    setSizing(false);
  };
  // The outline shows the whole box the text wraps in (at least the text itself).
  const boxW = selBox ? Math.max(selBox.w, selBox.wrapW ?? 0) : 0;

  return (
    <div
      className={`${fit ? "preview-fit" : "preview"} relative max-w-full overflow-hidden rounded-md bg-black shadow-[0_18px_50px_rgba(0,0,0,.22)]`}
      style={{ aspectRatio: `${W} / ${H}`, "--ar": W / H } as React.CSSProperties}
    >
      <canvas
        ref={canvasRef}
        aria-label="Slide preview"
        className={`block size-full touch-none ${dragging ? "cursor-grabbing" : grab ? "cursor-grab" : ""}`}
        onPointerDown={(e) => {
          if (!gesture.current) {
            const rect = e.currentTarget.getBoundingClientRect();
            const pt = toCanvas(e, rect);
            const reg = hit(pt);
            const st = useEditor.getState();
            st.setLayerSel(reg?.layer?.id ?? null);
            st.setTextSel(reg?.text ? { ...reg.text } : null);
            // A template photo: its box in the panel lights up (and pastes go there).
            if (reg && !reg.text && !reg.layer) st.setActiveSlot(reg.imgPath ?? reg.path);
            if (!reg) return;
            gesture.current = { reg, last: pt, rect, start: { x: e.clientX, y: e.clientY }, moved: false };
            setDragging(true);
          }
          const g = gesture.current;
          pointers.current.set(e.pointerId, toCanvas(e, g.rect));
          e.currentTarget.setPointerCapture(e.pointerId);
          if (pointers.current.size === 2) {
            g.moved = true;
            g.pinch = { dist: distance(), value: scaleOf(g.reg) };
          }
        }}
        onPointerMove={(e) => {
          const g = gesture.current;
          if (!g || !pointers.current.has(e.pointerId)) return;
          const pt = toCanvas(e, g.rect);
          pointers.current.set(e.pointerId, pt);
          if (!g.moved) {
            if (Math.hypot(e.clientX - g.start.x, e.clientY - g.start.y) < TAP_SLOP) return;
            g.moved = true;
          }
          if (g.pinch && pointers.current.size >= 2) {
            setScale(g.reg, (g.pinch.value * distance()) / Math.max(1, g.pinch.dist));
            return;
          }
          const st = useEditor.getState();
          // The snap distance as a fraction of the slide, the same few pixels at any preview size.
          const near = SNAP_PX / g.rect.width;
          const nearY = SNAP_PX / g.rect.height;
          if (g.reg.text) {
            const f = frameRef.current;
            const m = moveOf(g.reg);
            const raw = (g.raw ??= { dx: m.dx, dy: m.dy });
            const base = (g.base ??= { cx: g.reg.x + g.reg.w / 2 - m.dx * f.W, cy: g.reg.y + g.reg.h / 2 - m.dy * f.H });
            raw.dx += (pt.x - g.last.x) / f.W;
            raw.dy += (pt.y - g.last.y) / f.H;
            // The offsets that put the text's center on the slide's middle line, then back on its own spot.
            const [dx, v] = snapTo(raw.dx, [[(f.W / 2 - base.cx) / f.W, "center"], [0, "origin"]], near);
            const [dy, h] = snapTo(raw.dy, [[(f.H / 2 - base.cy) / f.H, "center"], [0, "origin"]], nearY);
            setGuides({ v, h });
            st.update(g.reg.path, { [g.reg.text.key]: { ...m, dx: Math.max(-1, Math.min(1, dx)), dy: Math.max(-1, Math.min(1, dy)) } });
            g.last = pt;
            return;
          }
          if (g.reg.layer) {
            const l = getIn<{ x: number; y: number }>(st, g.reg.path);
            const f = frameRef.current;
            const raw = (g.raw ??= { dx: l.x, dy: l.y });
            raw.dx = Math.max(0, Math.min(1, raw.dx + (pt.x - g.last.x) / f.W));
            raw.dy = Math.max(0, Math.min(1, raw.dy + (pt.y - g.last.y) / f.H));
            // A layer's x and y are its center, so the slide's middle is 0.5.
            const [x, v] = snapTo(raw.dx, [[0.5, "center"]], near);
            const [y, h] = snapTo(raw.dy, [[0.5, "center"]], nearY);
            setGuides({ v, h });
            st.update(g.reg.path, { x, y });
            g.last = pt;
            return;
          }
          const f = getIn<Framing>(st, g.reg.path);
          const im = imageOf(getIn<ImageSlot>(st, g.reg.imgPath ?? g.reg.path));
          if (im) {
            const [ex, ey] = overflow(im, f, g.reg.w, g.reg.h);
            const patch: Partial<Framing> = {};
            // Zoomed in, dragging pans over what's cropped; zoomed out (negative overflow), it moves the photo in the free space.
            if (Math.abs(ex) > 0.5) patch.ox = Math.max(-1, Math.min(1, f.ox - (2 * (pt.x - g.last.x)) / ex));
            if (Math.abs(ey) > 0.5) patch.oy = Math.max(-1, Math.min(1, f.oy - (2 * (pt.y - g.last.y)) / ey));
            st.update(g.reg.path, patch);
          }
          g.last = pt;
        }}
        onPointerUp={(e) => endPointer(e.pointerId)}
        // A tap can open the phone's edit sheet, moving things under the finger. The browser's follow-up
        // mouse press and click would then land on whatever is there now (stealing focus from the text box
        // the tap just opened, or pressing a button). Pointer events already handled the tap, so drop them.
        onTouchEnd={(e) => e.preventDefault()}
        onPointerCancel={(e) => endPointer(e.pointerId)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const reg = hit(toCanvas(e)) ?? regionsRef.current[0];
          const target = reg && imageTarget(reg);
          if (target) loadFileInto(target, e.dataTransfer.files[0]);
        }}
      />
      <SafeZones size={size} />
      {/* Snap guides: a solid line through the slide's middle, a fainter dashed one on the text's original spot. */}
      {dragging && selBox && guides.v && (
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-y-0 -ml-px w-0 border-l-2 ${guides.v === "center" ? "border-accent" : "border-dashed border-accent/60"}`}
          style={{ left: guides.v === "center" ? "50%" : `${((selBox.x + selBox.w / 2) / W) * 100}%` }}
        />
      )}
      {dragging && selBox && guides.h && (
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 -mt-px h-0 border-t-2 ${guides.h === "center" ? "border-accent" : "border-dashed border-accent/60"}`}
          style={{ top: guides.h === "center" ? "50%" : `${((selBox.y + selBox.h / 2) / H) * 100}%` }}
        />
      )}
      {selBox && (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-sm border-2 border-dashed border-accent shadow-[0_0_0_1px_rgba(0,0,0,.5)]"
          style={{
            left: `${((selBox.x + selBox.w / 2 - boxW / 2) / W) * 100}%`,
            top: `${(selBox.y / H) * 100}%`,
            width: `${(boxW / W) * 100}%`,
            height: `${(selBox.h / H) * 100}%`,
            transform: selBox.rotate ? `rotate(${selBox.rotate}deg)` : undefined,
          }}
        >
          {/* Side handles, like a design app's text box: pull to make the box narrower or wider. */}
          {!!selBox.wrapW &&
            (!dragging || sizing) &&
            ([-1, 1] as const).map((dir) => <SideHandle key={dir} dir={dir} onStart={startSizing} onMove={moveSizing} onEnd={endSizing} />)}
        </div>
      )}
    </div>
  );
}

type PointerFn = (e: React.PointerEvent<HTMLElement>) => void;

/** One side handle of a text box (dir -1 = left, 1 = right), with a finger-sized grab area. */
function SideHandle({ dir, onStart, onMove, onEnd }: { dir: 1 | -1; onStart: (e: React.PointerEvent<HTMLElement>, dir: 1 | -1) => void; onMove: PointerFn; onEnd: () => void }) {
  return (
    <span
      title="Drag to change the text box width"
      className={`pointer-events-auto absolute top-1/2 flex h-11 w-7 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center ${dir < 0 ? "-left-3.5" : "-right-3.5"}`}
      onPointerDown={(e) => onStart(e, dir)}
      onPointerMove={onMove}
      onPointerUp={onEnd}
      onPointerCancel={onEnd}
    >
      <i className="block h-6 w-2 rounded-full border-2 border-accent bg-white shadow-[0_0_0_1px_rgba(0,0,0,.5)]" />
    </span>
  );
}
