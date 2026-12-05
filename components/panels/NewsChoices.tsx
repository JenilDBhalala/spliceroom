import { useEffect, useRef } from "react";
import type { NewsPost } from "@/types/post";
import { renderSlide, slidesFor } from "@/lib/render";
import { useEditor, useRenderState } from "@/lib/store";
import { useRedrawTick } from "@/lib/useRedrawTick";
import { Note } from "./ui";

const P = ["posts", "news"] as const;
const DESIGNS: [NonNullable<NewsPost["design"]>, string][] = [
  ["photo", "Photo"],
  ["band", "Color band"],
  ["frame", "Frame"],
];

/** The three news designs as live mini covers; tap one to use it. */
export function DesignChoices() {
  const design = useEditor((s) => s.posts.news.design ?? "photo");
  const update = useEditor((s) => s.update);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold">Design</span>
      <div role="radiogroup" aria-label="Design" className="grid grid-cols-3 gap-2">
        {DESIGNS.map(([id, name]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={design === id}
            onClick={() => update(P, { design: id })}
            className="flex cursor-pointer flex-col gap-1 rounded-lg border border-line bg-raise p-1 text-xs font-semibold text-muted aria-checked:border-accent aria-checked:text-fg aria-checked:ring-1 aria-checked:ring-accent"
          >
            <CoverThumb design={id} />
            {name}
          </button>
        ))}
      </div>
      <Note>
        These photos come from the news articles and belong to their owners. For more, use official stills and posters the studio has shared,
        or photos you have permission to use, and credit the source in your caption (e.g. &ldquo;Photo: Variety&rdquo;). A credit alone
        isn&rsquo;t permission.
      </Note>
    </div>
  );
}

function CoverThumb({ design }: { design: NonNullable<NewsPost["design"]> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRenderState();
  const tick = useRedrawTick();
  const { W, H } = state.frame;
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const c = ref.current;
      if (!c || !c.clientWidth) return;
      const px = Math.round(c.clientWidth * devicePixelRatio);
      c.width = px;
      c.height = Math.round((px * H) / W);
      const posts = { ...state.posts, news: { ...state.posts.news, design } };
      renderSlide(c.getContext("2d")!, { ...state, posts }, slidesFor("news", posts)[0], px / W);
    });
    return () => cancelAnimationFrame(raf);
  }, [design, state, tick, W, H]);
  return <canvas ref={ref} style={{ aspectRatio: `${W} / ${H}` }} className="block w-full rounded bg-black" />;
}
