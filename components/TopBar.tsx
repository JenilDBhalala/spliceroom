import { useState } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { copySlide } from "@/lib/export";
import { opensPicker, renderStateOf, useEditor, useSlides } from "@/lib/store";
import { templateInfo } from "@/lib/templates";
import LogoMark from "./LogoMark";
import { useSave } from "./SaveMenu";
import SizePicker from "./SizePicker";
import TemplatePicker from "./TemplatePicker";
import ThemeToggle from "./ThemeToggle";
import UndoButtons from "./UndoButtons";

/** Copies the selected slide as an image, to paste into a chat, a post or a doc. Hidden where the browser can't. */
function CopyButton() {
  const { slides, sel } = useSlides();
  if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) return null;
  const copy = async () => {
    const s = useEditor.getState();
    try {
      await copySlide(renderStateOf(s), s.fmt, slides[sel]);
      s.showToast(slides.length > 1 ? `Slide ${sel + 1} copied. Paste it anywhere.` : "Copied. Paste it anywhere.");
      track("copy", { template: s.fmt });
    } catch {
      s.showToast("Couldn't copy the image. Download it instead.");
    }
  };
  return (
    <button type="button" className="btn btn-ghost hidden min-h-11 md:inline-flex" onClick={copy} title="Copy the image to paste it anywhere">
      Copy
    </button>
  );
}

/** Tablet and desktop top bar (phones use the app shell's own bar). */
export default function TopBar() {
  const { busy, save, menu } = useSave();
  const [picking, setPicking] = useState(opensPicker);
  const fmt = useEditor((s) => s.fmt);
  const mode = useEditor((s) => s.mode);
  const setMode = useEditor((s) => s.setMode);

  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-line bg-bg pt-[max(12px,env(safe-area-inset-top,0px))] pr-[max(16px,env(safe-area-inset-right,0px))] pb-3 pl-[max(16px,env(safe-area-inset-left,0px))] md:flex-nowrap md:gap-x-4">
      <h1 className="m-0 flex items-center gap-2 font-[family-name:var(--font-dm-sans)] font-semibold tracking-[-0.02em] text-[21px] leading-none md:text-[22px]">
        <Link href="/" className="flex items-center gap-2" title="Home">
          <LogoMark className="size-6 md:size-7" id="bar-logo" />
          Spliceroom
          <span className="sr-only"> meme and Instagram post maker</span>
        </Link>
      </h1>

      <div className="order-last flex w-full min-w-0 items-center gap-2 md:order-none md:w-auto md:flex-1">
        <button
          type="button"
          onClick={() => setPicking(true)}
          aria-label={`Template: ${templateInfo(fmt).name}. Change template`}
          className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg border border-line bg-raise px-3 text-left hover:border-muted md:max-w-xs md:flex-none"
        >
          <GridIcon />
          <span className="min-w-0 flex-1 truncate">
            <span className="hidden text-muted sm:inline">Template: </span>
            <span className="font-semibold">{templateInfo(fmt).name}</span>
          </span>
          <span aria-hidden className="text-muted">
            ▾
          </span>
        </button>
        <SizePicker />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle className="size-11" />
        <UndoButtons />
        <CopyButton />
        <button
          type="button"
          aria-pressed={mode === "brand"}
          className="btn btn-ghost min-h-11 aria-pressed:border-accent"
          onClick={() => setMode(mode === "brand" ? "slide" : "brand")}
        >
          <span>
            <span className="hidden lg:inline">My </span>page
          </span>
        </button>
        <button type="button" className="btn btn-primary min-h-11" disabled={busy} onClick={save}>
          {busy ? (
            "Preparing…"
          ) : (
            <span>
              Download<span className="hidden lg:inline"> post</span>
            </span>
          )}
        </button>
      </div>

      <TemplatePicker open={picking} onClose={() => setPicking(false)} />
      {menu}
    </header>
  );
}

function GridIcon() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" className="flex-none text-accent">
      <rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor" />
      <rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity=".55" />
      <rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity=".55" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor" />
    </svg>
  );
}
