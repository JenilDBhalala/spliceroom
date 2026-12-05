"use client";

import { useEffect, useRef } from "react";
import type { FontKey, FormatId, PostSize } from "@/types/post";

/** Post heights at 1080 wide (the same as the renderers' FRAMES, kept here so they load later). */
const HEIGHTS: Record<PostSize, number> = { portrait: 1350, tall: 1440, square: 1080, story: 1920 };

/**
 * Loads the renderers, the editor's sample content and the canvas fonts, once for every sample
 * on the page. Only in the browser, after the page has shown, so the pages themselves stay light.
 */
type Draw = (c: HTMLCanvasElement, fmt: FormatId, size: PostSize, idea?: string, override?: Record<string, unknown>) => Promise<void>;
let ready: Promise<Draw> | null = null;
function loadRenderer() {
  ready ??= (async () => {
    const [{ canvasFamilies }, fonts, { resetPlaceholders }, render, store, ideas, images, backdrops] = await Promise.all([
      import("@/app/fonts"),
      import("@/lib/render/fonts"),
      import("@/lib/render/placeholder"),
      import("@/lib/render"),
      import("@/lib/store"),
      import("@/lib/ideaPosts"),
      import("@/lib/images"),
      import("@/lib/backdrops"),
    ]);
    fonts.setFontFamilies(canvasFamilies);
    await Promise.all(fonts.fontFaces().map((f) => document.fonts.load(f).catch(() => {})));
    // Placeholder stills draw their label text once; redo them now the fonts are in.
    resetPlaceholders();
    const brand = store.defaultBrand();
    // Previews show color backdrops where the editor shows grey "add a photo" placeholders.
    const posts = backdrops.withBackdrops(store.defaultPosts());
    return async (c, fmt, size, idea, override) => {
      // An example post: its own content in place of the template's sample, with its photos decoded first.
      const built = idea ? ideas.buildIdea(idea) : null;
      const which = built?.fmt ?? fmt;
      const base = built ? backdrops.withBackdrops(built.post) : posts[which as keyof typeof posts];
      const post = override ? { ...base, ...override } : base;
      const shown = { ...posts, [which]: post };
      // Its photos decoded, and any font it picks that isn't loaded at boot (those load on first use).
      const faces = [...new Set(fontKeys(post))].filter((k) => fonts.FONTS.some((f) => f.key === k));
      await Promise.all([
        ...photoSources(post).map((src) => images.loadImage(src).catch(() => {})),
        ...faces.map((k) => document.fonts.load(fonts.fontFace(k as FontKey, 40)).catch(() => {})),
      ]);
      const state = { brand, posts: shown, frame: render.FRAMES[size] };
      const px = Math.round(c.clientWidth * Math.min(devicePixelRatio, 2));
      c.width = px;
      c.height = Math.round((px * state.frame.H) / state.frame.W);
      render.renderSlide(c.getContext("2d")!, state, render.slidesFor(which, shown)[0], px / state.frame.W);
    };
  })();
  return ready;
}

/** Every photo in a post (any `src` string inside it). */
function photoSources(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => photoSources(v, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) {
      if (k === "src" && typeof v === "string") out.push(v);
      else photoSources(v, out);
    }
  return out;
}

/** Every font a post names (`font` fields, in its style and its layers). */
function fontKeys(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => fontKeys(v, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) {
      if (k === "font" && typeof v === "string") out.push(v);
      else fontKeys(v, out);
    }
  return out;
}

/** The template's sample post (or an example post, with `idea`), drawn on a canvas once it scrolls near the screen. */
export default function TemplateSample({
  fmt,
  size = "portrait",
  label,
  className = "",
  idea,
  override,
}: {
  fmt: FormatId;
  size?: PostSize;
  label: string;
  className?: string;
  /** Show this example post (an id from lib/ideas) instead of the template's sample. */
  idea?: string;
  /** Fields laid over the post, e.g. text being typed; the canvas redraws as they change. */
  override?: Record<string, unknown>;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  // Once drawn, changes redraw straight away instead of waiting to scroll into view again.
  const drawn = useRef(false);
  const overrideKey = JSON.stringify(override ?? null);

  useEffect(() => {
    let live = true;
    const c = ref.current!;
    const changes = overrideKey === "null" ? undefined : (JSON.parse(overrideKey) as Record<string, unknown>);
    if (drawn.current) {
      void loadRenderer().then((draw) => {
        if (live && c.clientWidth) return draw(c, fmt, size, idea, changes);
      });
      return () => {
        live = false;
      };
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        void loadRenderer().then((draw) => {
          if (!live || !c.clientWidth) return;
          drawn.current = true;
          return draw(c, fmt, size, idea, changes);
        });
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(c);
    return () => {
      live = false;
      io.disconnect();
    };
  }, [fmt, size, idea, overrideKey]);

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
