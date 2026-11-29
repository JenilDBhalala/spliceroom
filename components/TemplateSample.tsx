"use client";

import { useEffect, useRef } from "react";
import type { FormatId, PostSize } from "@/types/post";

/** Post heights at 1080 wide (the same as the renderers' FRAMES, kept here so they load later). */
const HEIGHTS: Record<PostSize, number> = { portrait: 1350, square: 1080, story: 1920 };

/**
 * Loads the renderers, the editor's sample content and the canvas fonts, once for every sample
 * on the page. Only in the browser, after the page has shown, so the pages themselves stay light.
 */
let ready: Promise<(c: HTMLCanvasElement, fmt: FormatId, size: PostSize) => void> | null = null;
function loadRenderer() {
  ready ??= (async () => {
    const [{ canvasFamilies }, fonts, { resetPlaceholders }, render, store] = await Promise.all([
      import("@/app/fonts"),
      import("@/lib/render/fonts"),
      import("@/lib/render/placeholder"),
      import("@/lib/render"),
      import("@/lib/store"),
    ]);
    fonts.setFontFamilies(canvasFamilies);
    await Promise.all(fonts.fontFaces().map((f) => document.fonts.load(f).catch(() => {})));
    // Placeholder stills draw their label text once; redo them now the fonts are in.
    resetPlaceholders();
    const brand = store.defaultBrand();
    const posts = store.defaultPosts();
    return (c, fmt, size) => {
      const state = { brand, posts, frame: render.FRAMES[size] };
      const px = Math.round(c.clientWidth * Math.min(devicePixelRatio, 2));
      c.width = px;
      c.height = Math.round((px * state.frame.H) / state.frame.W);
      render.renderSlide(c.getContext("2d")!, state, render.slidesFor(fmt, posts)[0], px / state.frame.W);
    };
  })();
  return ready;
}

/** The template's sample post, drawn on a canvas once it scrolls near the screen. */
export default function TemplateSample({
  fmt,
  size = "portrait",
  label,
  className = "",
}: {
  fmt: FormatId;
  size?: PostSize;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let live = true;
    const c = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        void loadRenderer().then((draw) => live && c.clientWidth && draw(c, fmt, size));
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(c);
    return () => {
      live = false;
      io.disconnect();
    };
  }, [fmt, size]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      style={{ aspectRatio: `1080 / ${HEIGHTS[size]}` }}
      className={`block w-full rounded-xl bg-raise ${className}`}
    />
  );
}
