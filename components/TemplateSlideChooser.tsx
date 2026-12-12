import { useEffect, useRef } from "react";
import type { Slide, SlideKind, SlideTemplate } from "@/types/post";
import { TEMPLATE_SLIDE, renderSlide, slidesFor } from "@/lib/render";
import { useEditor, useRenderState } from "@/lib/store";
import { templateInfo } from "@/lib/templates";
import { useRedrawTick } from "@/lib/useRedrawTick";

/** Templates offered as a carousel slide, most useful first. */
const CHOICES: SlideTemplate[] = ["compare", "quote", "tweet", "meme", "scene", "dialogue", "headline", "poster", "timeline", "custom"];

/** Each carousel's own slide: what it's called and which kind to show for it. */
const OWN: Record<"list" | "news" | "lessons", { name: string; kind: SlideKind }> = {
  list: { name: "List item", kind: "listItem" },
  news: { name: "Story slide", kind: "newsStory" },
  lessons: { name: "Tip", kind: "lessonItem" },
};

/** Bottom sheet on phones, small dialog on tablets: add the carousel's own next slide, or one made from another template. */
export default function TemplateSlideChooser({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const fmt = useEditor((s) => s.fmt);
  const posts = useEditor((s) => s.posts);
  const addTemplateSlide = useEditor((s) => s.addTemplateSlide);
  const addListItem = useEditor((s) => s.addListItem);
  const addStory = useEditor((s) => s.addStory);
  const addLesson = useEditor((s) => s.addLesson);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  if (fmt !== "list" && fmt !== "news" && fmt !== "lessons") return null;
  const own = OWN[fmt];
  const slides = slidesFor(fmt, posts);
  // The carousel's own slide, shown as one of its existing ones (the cover if there are none yet).
  const ownSample = slides.find((s) => s.kind === own.kind && !s.tpl) ?? slides[0];
  const addOwn = fmt === "list" ? addListItem : fmt === "news" ? addStory : addLesson;
  const pick = (add: () => void) => {
    add();
    onClose();
  };

  const option = "flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border bg-raise p-1 text-center text-[11px] leading-tight md:p-1.5 md:text-xs font-semibold text-fg hover:border-accent";
  return (
    <dialog
      ref={ref}
      aria-labelledby="tpl-slide-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 mt-auto max-h-[85dvh] w-full max-w-none rounded-t-2xl border-t border-line bg-panel p-0 text-fg backdrop:bg-black/60 md:m-auto md:max-w-lg md:rounded-2xl md:border"
    >
      <div className="flex flex-col gap-3 px-4 pt-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))]">
        <h2 id="tpl-slide-title" className="m-0 font-[family-name:var(--font-dm-sans)] text-lg leading-tight font-semibold tracking-[-0.02em]">
          Add a slide
        </h2>
        <p className="m-0 text-[12.5px] text-muted">Another {own.name.toLowerCase()}, or a slide made from one of your templates. Change anything on it after.</p>
        {open && (
          <div className="grid grid-cols-4 gap-2 md:gap-2.5">
            <button type="button" className={`${option} border-accent`} onClick={() => pick(addOwn)}>
              <Thumb slide={ownSample} order={0} />
              {own.name}
            </button>
            {CHOICES.map((kind, i) => (
              <button key={kind} type="button" className={`${option} border-line`} onClick={() => pick(() => addTemplateSlide(kind))}>
                <Thumb slide={{ kind: TEMPLATE_SLIDE[kind].kind, label: TEMPLATE_SLIDE[kind].label, own: { post: kind, key: TEMPLATE_SLIDE[kind].kind } }} order={i + 1} />
                {templateInfo(kind).name}
              </button>
            ))}
          </div>
        )}
        <button type="button" className="btn btn-ghost min-h-11 justify-center" onClick={onClose}>
          Cancel
        </button>
      </div>
    </dialog>
  );
}

/**
 * A small drawing of a slide as the user has it, at the post's current size.
 * Drawn a frame apart (`order`), after the sheet is on screen, so it opens at once.
 */
function Thumb({ slide, order }: { slide: Slide; order: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRenderState();
  const tick = useRedrawTick();
  const { W, H } = state.frame;

  useEffect(() => {
    let raf = 0;
    let left = order + 1;
    const step = () => {
      if (--left > 0) {
        raf = requestAnimationFrame(step);
        return;
      }
      const c = ref.current;
      if (!c || !c.clientWidth) return;
      const px = Math.round(c.clientWidth * devicePixelRatio);
      c.width = px;
      c.height = Math.round((px * H) / W);
      renderSlide(c.getContext("2d")!, state, slide, px / W);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [state, slide, order, tick, W, H]);

  return <canvas ref={ref} aria-hidden style={{ aspectRatio: `${W} / ${H}` }} className="block w-full rounded bg-raise" />;
}
