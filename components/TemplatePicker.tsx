import { useEffect, useRef, useState } from "react";
import type { FormatId } from "@/types/post";
import { track } from "@/lib/analytics";
import { loadSaved, useSaved } from "@/lib/drafts";
import { toastUndo } from "@/lib/history";
import { IDEA_CATEGORIES, ideasIn } from "@/lib/ideas";
import { openIdea } from "@/lib/ideaPosts";
import { useEditor } from "@/lib/store";
import { TEMPLATE_GROUPS, templateInfo } from "@/lib/templates";
import SavedPosts from "./SavedPosts";
import TemplateSample from "./TemplateSample";

type Tab = "ideas" | "templates" | "mine";
/** A kind of page or template: a pill in a swipeable row on phones, a row in the side list on larger screens. */
const CHIP =
  "flex flex-none cursor-pointer items-center justify-between gap-2 rounded-full border border-line px-3.5 py-2 text-left text-[13px] font-semibold whitespace-nowrap text-muted hover:text-fg aria-checked:border-accent aria-checked:bg-accent aria-checked:text-on-accent md:rounded-lg md:border-transparent md:py-2 md:aria-checked:border-transparent md:aria-checked:bg-raise md:aria-checked:text-fg";
const TAB_NOTES: Record<Tab, string> = {
  ideas: "Ready-made posts for your kind of page. Open one, then swap in your photos and words.",
  templates: "Blank layouts with sample text. Pick one and fill it in from scratch.",
  mine: "Posts you saved or downloaded on this device. Tap one to keep editing it.",
};

/**
 * "What do you want to make?": ready-made ideas by kind of page, blank templates, or your saved posts.
 * Full-screen on phones, a fixed-size dialog on larger screens (so switching tabs doesn't resize it).
 */
export default function TemplatePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const fmt = useEditor((s) => s.fmt);
  const setFmt = useEditor((s) => s.setFmt);
  const saved = useSaved((s) => s.list.length);
  // The picker stays mounted while closed, so it reopens on the tab and kind of page last looked at.
  const [tab, setTab] = useState<Tab>("ideas");
  const [category, setCategory] = useState(IDEA_CATEGORIES[0].slug);
  const [group, setGroup] = useState(TEMPLATE_GROUPS[0].name);

  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      d.showModal();
      void loadSaved();
    }
    if (!open && d.open) d.close();
  }, [open]);

  const pick = (id: FormatId) => {
    setFmt(id);
    track("template_select", { template: id });
    onClose();
  };
  const startFromIdea = (id: string) => {
    const title = openIdea(id);
    if (!title) return;
    track("idea_open", { idea: id });
    onClose();
    toastUndo(`Opened the "${title}" idea. Change anything you like.`);
  };
  const tabs: [Tab, string][] = [
    ["ideas", "Ideas"],
    ["templates", "Templates"],
    ["mine", saved ? `My posts (${saved})` : "My posts"],
  ];

  return (
    <dialog
      ref={ref}
      aria-labelledby="template-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-panel p-0 text-fg backdrop:bg-black/70 md:m-auto md:h-[86vh] md:max-w-5xl md:rounded-2xl md:border md:border-line"
    >
      <div className="flex h-full flex-col">
        <div className="flex-none border-b border-line px-4 pt-[max(14px,env(safe-area-inset-top,0px))] md:px-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="template-title" className="m-0 font-[family-name:var(--font-dm-sans)] font-semibold tracking-[-0.02em] text-xl leading-tight md:text-[22px]">
              What do you want to make?
            </h2>
            <button type="button" className="btn btn-ghost min-h-10" onClick={onClose} autoFocus>
              Close
            </button>
          </div>
          <div role="tablist" aria-label="Start from" className="mt-3 flex gap-1">
            {tabs.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={tab === id}
                aria-controls={`panel-${id}`}
                onClick={() => setTab(id)}
                className="-mb-px cursor-pointer border-b-2 border-transparent px-3 pt-1.5 pb-2.5 text-sm font-semibold text-muted hover:text-fg aria-selected:border-accent aria-selected:text-fg"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
          className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-[calc(28px+env(safe-area-inset-bottom,0px))] md:px-6"
        >
          <p className="m-0 mb-4 text-[13px] text-muted">{TAB_NOTES[tab]}</p>

          {open && tab === "ideas" && (
            <div className="flex flex-col gap-4 md:grid md:grid-cols-[190px_minmax(0,1fr)] md:items-start md:gap-6">
              {/* Kinds of page: a swipeable row on phones, a list on the left on larger screens. */}
              <div
                role="radiogroup"
                aria-label="Kind of page"
                className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:sticky md:top-0 md:mx-0 md:flex-col md:gap-0.5 md:overflow-visible md:px-0"
              >
                {IDEA_CATEGORIES.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    role="radio"
                    aria-checked={c.slug === category}
                    onClick={() => setCategory(c.slug)}
                    className={CHIP}
                  >
                    <span className="min-w-0 truncate">{c.name}</span>
                    <span className="hidden flex-none text-xs font-normal text-muted tabular-nums md:inline">{ideasIn(c.slug).length}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {ideasIn(category).map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => startFromIdea(i.id)}
                    className="flex cursor-pointer flex-col gap-2 rounded-xl border border-line bg-raise p-2 text-left hover:border-muted"
                  >
                    <TemplateSample fmt={i.fmt} size={i.size} idea={i.id} label={`Example: ${i.title}`} className="rounded-lg" />
                    <span className="px-1 text-sm font-semibold">{i.title}</span>
                    <span className="px-1 pb-1 text-xs text-muted">{templateInfo(i.fmt).name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {open && tab === "templates" && (
            <div className="flex flex-col gap-4 md:grid md:grid-cols-[190px_minmax(0,1fr)] md:items-start md:gap-6">
              <div
                role="radiogroup"
                aria-label="Kind of template"
                className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:sticky md:top-0 md:mx-0 md:flex-col md:gap-0.5 md:overflow-visible md:px-0"
              >
                {TEMPLATE_GROUPS.map((g) => (
                  <button
                    key={g.name}
                    type="button"
                    role="radio"
                    aria-checked={g.name === group}
                    onClick={() => setGroup(g.name)}
                    className={CHIP}
                  >
                    <span className="min-w-0 truncate">{g.name}</span>
                    <span className="hidden flex-none text-xs font-normal text-muted tabular-nums md:inline">{g.templates.length}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {TEMPLATE_GROUPS.find((g) => g.name === group)!.templates.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-current={t.id === fmt}
                    onClick={() => pick(t.id)}
                    className="flex cursor-pointer flex-col gap-2 rounded-xl border border-line bg-raise p-2 text-left hover:border-muted aria-[current=true]:border-accent aria-[current=true]:ring-1 aria-[current=true]:ring-accent"
                  >
                    <TemplateSample fmt={t.id} label={`${t.name} template`} className="rounded-lg" />
                    <span className="flex items-center justify-between gap-2 px-1 text-sm font-semibold">
                      {t.name}
                      {t.id === fmt && <span className="text-[10px] font-bold tracking-[.08em] text-accent uppercase">Current</span>}
                    </span>
                    <span className="mx-1 mb-1 line-clamp-2 text-xs leading-snug text-muted">{t.blurb}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {open && tab === "mine" && <SavedPosts onDone={onClose} />}
        </div>
      </div>
    </dialog>
  );
}
