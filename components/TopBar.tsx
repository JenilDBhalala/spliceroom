import { useState } from "react";
import { track } from "@/lib/analytics";
import { saveCurrent } from "@/lib/drafts";
import { canShareFiles, copySlide, downloadFiles, postFiles } from "@/lib/export";
import { opensPicker, renderStateOf, useEditor, useSlides } from "@/lib/store";
import { templateInfo } from "@/lib/templates";
import LogoMark from "./LogoMark";
import NewsButton from "./NewsButton";
import SizePicker from "./SizePicker";
import TemplatePicker from "./TemplatePicker";
import UndoButtons from "./UndoButtons";

/** Opens the share sheet; says how it ended. */
async function share(files: File[]): Promise<"done" | "cancelled" | "blocked" | "failed"> {
  try {
    await navigator.share({ files });
    return "done";
  } catch (e) {
    const name = (e as Error).name;
    return name === "AbortError" ? "cancelled" : name === "NotAllowedError" ? "blocked" : "failed";
  }
}

/**
 * Save the current post (`busy` while it renders). Phones get the share sheet, which offers
 * "Save Image" to the photo library and Instagram itself; elsewhere it downloads (a carousel as a zip).
 */
export function useDownload() {
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    const s = useEditor.getState();
    try {
      const { files, base } = await postFiles(renderStateOf(s), s.fmt);
      // Keep a copy under My posts (in the background: the share sheet needs this tap).
      void saveCurrent();
      const info = { template: s.fmt, size: s.size, scale: s.brand.exportScale, format: s.brand.exportFormat ?? "png", slides: files.length };
      const saveAsFile = async () => {
        await downloadFiles(files, base);
        s.showToast(files.length > 1 ? `Saved ${files.length} slides as a .zip. Check your downloads.` : "Saved! Check your downloads.");
        track("download", { ...info, via: "file" });
      };
      if (!canShareFiles(files)) return await saveAsFile();
      const shared = async () => {
        const r = await share(files);
        if (r === "done") track("download", { ...info, via: "share" });
        if (r === "failed") await saveAsFile();
        return r;
      };
      // Rendering can take long enough that the browser no longer counts the tap; then one more tap opens the sheet.
      if ((await shared()) === "blocked") s.showToast("Your post is ready.", { label: "Save", run: () => void shared() });
    } catch {
      s.showToast("Could not save the file. Try again.");
    } finally {
      setBusy(false);
    }
  };
  return { busy, download };
}

/** Copies the selected slide as an image, to paste into a chat, a post or a doc. Hidden where the browser can't. */
function CopyButton() {
  const { slides, sel } = useSlides();
  if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) return null;
  const copy = async () => {
    const s = useEditor.getState();
    try {
      await copySlide(renderStateOf(s), slides[sel]);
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
  const { busy, download } = useDownload();
  const [picking, setPicking] = useState(opensPicker);
  const fmt = useEditor((s) => s.fmt);
  const mode = useEditor((s) => s.mode);
  const setMode = useEditor((s) => s.setMode);

  return (
    <header className="flex flex-wrap items-center gap-x-3 gap-y-2.5 border-b border-line bg-bg pt-[max(12px,env(safe-area-inset-top,0px))] pr-[max(16px,env(safe-area-inset-right,0px))] pb-3 pl-[max(16px,env(safe-area-inset-left,0px))] md:flex-nowrap md:gap-x-4">
      <h1 className="m-0 flex items-center gap-2 font-display text-[26px] font-normal leading-none tracking-[.03em] uppercase md:text-[30px]">
        <LogoMark className="size-6 md:size-7" id="bar-logo" />
        Spliceroom
        <span className="sr-only"> meme, poster and Instagram post maker</span>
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
        <NewsButton />
      </div>

      <div className="ml-auto flex items-center gap-2">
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
        <button type="button" className="btn btn-primary min-h-11" disabled={busy} onClick={download}>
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
