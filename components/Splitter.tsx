"use client";

import { useEffect, useRef, useState } from "react";
import type { Framing } from "@/types/post";
import { track } from "@/lib/analytics";
import { canShareFiles, downloadFiles } from "@/lib/export";
import { drawCover, overflow } from "@/lib/render/helpers";
import { TILE, sizeOf, tileFiles, tileOrder, type SplitMode, type SplitSpec, type TileShape } from "@/lib/split";
import Segmented from "@/components/fields/Segmented";

const SHAPES: Record<SplitMode, readonly (readonly [TileShape, string])[]> = {
  panorama: [
    ["portrait", "4:5 (tallest)"],
    ["square", "1:1"],
  ],
  // The profile grid shows 3:4 tiles, so 3:4 posts show whole there and join up exactly.
  grid: [
    ["tall", "3:4 (fits the grid)"],
    ["square", "1:1"],
  ],
};
const COUNTS: Record<SplitMode, number[]> = { panorama: [2, 3, 4, 5, 6, 7, 8, 9, 10], grid: [1, 2, 3, 4] };
const NO_FRAMING: Framing = { zoom: 1, ox: 0, oy: 0 };

/**
 * Cuts one photo into Instagram posts, in the browser (the photo is never uploaded): a panorama carousel whose
 * slides join up when swiped, or a 3-column grid that makes one picture on the profile page.
 */
export default function Splitter({ mode }: { mode: SplitMode }) {
  const [im, setIm] = useState<HTMLImageElement | null>(null);
  const [count, setCount] = useState(3);
  const [shape, setShape] = useState<TileShape>(SHAPES[mode][0][0]);
  const [framing, setFraming] = useState<Framing>(NO_FRAMING);
  const [busy, setBusy] = useState<string | null>(null);
  const [ready, setReady] = useState<File[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; rect: DOMRect } | null>(null);

  const spec: SplitSpec = mode === "panorama" ? { mode, cols: count, rows: 1, shape } : { mode, cols: 3, rows: count, shape };
  const { W, H } = sizeOf(spec);
  const order = tileOrder(spec);
  const n = order.length;

  // The preview: the whole picture at screen size (the saved tiles are cut from the same layout).
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !im) return;
    const px = Math.round(cv.clientWidth * devicePixelRatio);
    cv.width = px;
    cv.height = Math.round((px * H) / W);
    const ctx = cv.getContext("2d")!;
    ctx.setTransform(px / W, 0, 0, px / W, 0, 0);
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    drawCover(ctx, im, framing, 0, 0, W, H);
  }, [im, framing, W, H]);

  const load = (file: File | undefined) => {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("That file isn't a photo. Use a JPG, PNG or WebP.");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setIm(img);
      setFraming(NO_FRAMING);
      setReady(null);
      track("split_photo", { mode });
    };
    img.onerror = () => setError(/hei[cf]/.test(file.type) ? "This browser can't open HEIC photos. Save it as a JPG first." : "Couldn't open that photo.");
    img.src = url;
  };

  const change = (fn: () => void) => {
    fn();
    setReady(null);
  };

  const save = async () => {
    if (!im) return;
    setBusy(`Making 1 of ${n}…`);
    try {
      const files = await tileFiles(im, spec, framing, (done) => setBusy(done < n ? `Making ${done + 1} of ${n}…` : "Saving…"));
      track("split_download", { mode, count: n, shape });
      if (canShareFiles(files)) setReady(files);
      else await downloadFiles(files, `instagram-${mode}-${n}`);
    } catch {
      setError("Couldn't make the images. Try a smaller photo.");
    } finally {
      setBusy(null);
    }
  };
  const share = async (files: File[]) => {
    try {
      await navigator.share({ files });
    } catch (e) {
      if ((e as Error).name !== "AbortError") await downloadFiles(files, `instagram-${mode}-${n}`);
    }
  };

  // Drag the preview to move the photo inside the picture (as in the editor).
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !im) return;
    const kx = W / d.rect.width;
    const [ex, ey] = overflow(im, framing, W, H);
    const dx = (e.clientX - d.x) * kx;
    const dy = (e.clientY - d.y) * kx;
    d.x = e.clientX;
    d.y = e.clientY;
    setFraming((f) => ({
      ...f,
      ox: Math.abs(ex) > 0.5 ? Math.max(-1, Math.min(1, f.ox - (2 * dx) / ex)) : f.ox,
      oy: Math.abs(ey) > 0.5 ? Math.max(-1, Math.min(1, f.oy - (2 * dy) / ey)) : f.oy,
    }));
    setReady(null);
  };

  const { W: tw, H: th } = TILE[spec.shape];
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-panel p-4 md:p-6">
      {!im ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            load(e.dataTransfer.files[0]);
          }}
          className={`flex min-h-56 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 text-center ${over ? "border-accent" : "border-line"}`}
        >
          <span className="text-lg font-semibold">Choose a photo</span>
          <span className="text-sm text-muted">
            {mode === "panorama" ? "A wide photo works best: a view, a beach, a group shot." : "A photo or design to show across your profile."} Or drop it here.
          </span>
        </button>
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-1.5 text-xs font-semibold">
              {mode === "panorama" ? "Slides" : "Rows of 3"}
              <select className="input min-h-11" value={count} onChange={(e) => change(() => setCount(+e.target.value))}>
                {COUNTS[mode].map((v) => (
                  <option key={v} value={v}>
                    {mode === "panorama" ? `${v} slides` : `${v} row${v === 1 ? "" : "s"} (${v * 3} posts)`}
                  </option>
                ))}
              </select>
            </label>
            <Segmented<TileShape> label="Shape of each post" value={shape} options={SHAPES[mode]} onChange={(v) => change(() => setShape(v))} />
            <label className="flex min-w-40 flex-1 flex-col gap-1.5 text-xs font-semibold">
              Zoom
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={framing.zoom}
                onChange={(e) => change(() => setFraming((f) => ({ ...f, zoom: +e.target.value })))}
                className="min-h-11 accent-accent"
              />
            </label>
          </div>

          <div className="relative mx-auto w-full" style={{ maxWidth: `min(100%, calc(62vh * ${W / H}))` }}>
            <canvas
              ref={canvasRef}
              aria-label="Preview of the cut photo"
              className="block w-full cursor-grab touch-none rounded-md bg-black active:cursor-grabbing"
              style={{ aspectRatio: `${W} / ${H}` }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { x: e.clientX, y: e.clientY, rect: e.currentTarget.getBoundingClientRect() };
              }}
              onPointerMove={onMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            />
            {/* Where the cuts fall, and the order to post them. */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {order.map(({ c, r }, i) => (
                <div
                  key={`${c}-${r}`}
                  className="absolute flex items-start justify-start border border-white/70 p-1"
                  style={{ left: `${((c * tw) / W) * 100}%`, top: `${((r * th) / H) * 100}%`, width: `${(tw / W) * 100}%`, height: `${(th / H) * 100}%` }}
                >
                  <span className="rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">{i + 1}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="m-0 text-center text-[13px] text-muted">
            Drag the photo to move it.{" "}
            {mode === "panorama"
              ? "Post the slides as one carousel, in number order."
              : "Post them one by one in number order, starting with 1. The last one you post becomes the top left of your grid."}
          </p>

          {ready ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" className="btn btn-primary min-h-12 flex-1 justify-center" onClick={() => void share(ready)}>
                Save {n} to Photos or share
              </button>
              <button type="button" className="btn btn-ghost min-h-12 flex-1 justify-center" onClick={() => void downloadFiles(ready, `instagram-${mode}-${n}`)}>
                Download a .zip
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 sm:flex-row">
              <button type="button" className="btn btn-primary min-h-12 flex-1 justify-center" disabled={!!busy} onClick={save}>
                {busy ?? `Save ${n} images`}
              </button>
              <button type="button" className="btn btn-ghost min-h-12 justify-center" onClick={() => fileRef.current?.click()}>
                Another photo
              </button>
            </div>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="m-0 text-sm text-danger">
          {error}
        </p>
      )}
      <p className="m-0 text-center text-xs text-muted">Your photo stays on your device. Nothing is uploaded.</p>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          load(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
