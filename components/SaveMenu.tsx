import { useEffect, useRef, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import { captionOf, copyCaption } from "@/lib/caption";
import { saveCurrent } from "@/lib/drafts";
import { canShareFiles, downloadFiles, postFiles } from "@/lib/export";
import { renderStateOf, useEditor, useSlides } from "@/lib/store";

type Ready = Awaited<ReturnType<typeof postFiles>> & { info: Record<string, string | number> };

/** Renders the post's files and keeps a copy under My posts. */
function prepare(): Promise<Ready> {
  const s = useEditor.getState();
  return postFiles(renderStateOf(s), s.fmt).then((r) => {
    void saveCurrent();
    return { ...r, info: { template: s.fmt, size: s.size, scale: s.brand.exportScale, format: s.brand.exportFormat ?? "png", slides: r.files.length } };
  });
}

async function asFile({ files, base, info }: Ready) {
  await downloadFiles(files, base);
  const { showToast } = useEditor.getState();
  const saved = files.length > 1 ? `Saved ${files.length} slides as a .zip.` : "Saved! Check your downloads.";
  // The caption isn't copied without asking here: a computer's clipboard may hold something the person still needs.
  if (captionOf(useEditor.getState()).trim()) {
    showToast(saved, { label: "Copy caption", run: async () => showToast((await copyCaption()) ? "Caption copied. Paste it in Instagram." : "Couldn't copy the caption.") });
  } else showToast(files.length > 1 ? `${saved} Check your downloads.` : saved);
  track("download", { ...info, via: "file" });
}

/** Opens the share sheet; on a browser that refuses, falls back to a file download. */
async function viaShare(ready: Ready) {
  try {
    await navigator.share({ files: ready.files });
    track("download", { ...ready.info, via: "share" });
  } catch (e) {
    const name = (e as Error).name;
    if (name === "AbortError") return;
    // The tap no longer counts (the files took long to render): one more tap opens the sheet.
    if (name === "NotAllowedError") return useEditor.getState().showToast("Your post is ready.", { label: "Save", run: () => void viaShare(ready) });
    await asFile(ready);
  }
}

/** Where the share sheet takes image files (phones and tablets); there, saving asks how. */
const shareable = () => canShareFiles([new File([new Uint8Array(1)], "post.png", { type: "image/png" })]);

/**
 * Saving the current post. Phones and tablets choose between the share sheet (Save to Photos,
 * Instagram…) and a file download; computers download straight away. Render `menu` next to the button.
 */
export function useSave(): { busy: boolean; save: () => void; menu: ReactNode } {
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Promise<Ready> | null>(null);

  const run = async (job: (r: Ready) => Promise<void>, ready: Promise<Ready> = prepare()) => {
    setBusy(true);
    try {
      await job(await ready);
    } catch {
      useEditor.getState().showToast("Could not save the file. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!shareable()) return void run(asFile);
    // Start rendering now, so the files are ready by the time a choice is tapped.
    const ready = prepare();
    ready.catch(() => {});
    setPending(ready);
  };

  const choose = (job: (r: Ready) => Promise<void>) => {
    const ready = pending!;
    setPending(null);
    void run(job, ready);
  };

  return {
    busy,
    save,
    menu: (
      <SaveChooser
        open={!!pending}
        onShare={() => {
          // Copied now, while the tap still counts: the share sheet only takes the image, so the caption waits on the clipboard.
          void copyCaption();
          choose(viaShare);
        }}
        onFile={() => choose(asFile)}
        onClose={() => setPending(null)}
      />
    ),
  };
}

/** Bottom sheet on phones, small dialog on tablets: Save to Photos or download a file. */
function SaveChooser({ open, onShare, onFile, onClose }: { open: boolean; onShare: () => void; onFile: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const many = useSlides().slides.length > 1;
  const format = useEditor((s) => (s.brand.exportFormat ?? "png").toUpperCase());
  const hasCaption = useEditor((s) => !!captionOf(s).trim());

  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const option = "flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-xl border px-4 py-3.5 text-left";
  return (
    <dialog
      ref={ref}
      aria-labelledby="save-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 mt-auto w-full max-w-none rounded-t-2xl border-t border-line bg-panel p-0 text-fg backdrop:bg-black/60 md:m-auto md:max-w-sm md:rounded-2xl md:border"
    >
      <div className="flex flex-col gap-3 px-4 pt-4 pb-[calc(16px+env(safe-area-inset-bottom,0px))]">
        <h2 id="save-title" className="m-0 font-[family-name:var(--font-dm-sans)] font-semibold tracking-[-0.02em] text-lg leading-tight">
          Save your post
        </h2>
        <button type="button" autoFocus className={`${option} border-accent bg-accent text-on-accent`} onClick={onShare}>
          <span className="text-[15px] font-bold">Save to Photos or share</span>
          <span className="text-[12.5px] opacity-80">
            {many ? "Every slide at once. " : ""}Or send it to Instagram, WhatsApp and more.{hasCaption ? " Your caption is copied too, ready to paste." : ""}
          </span>
        </button>
        <button type="button" className={`${option} border-line bg-raise`} onClick={onFile}>
          <span className="text-[15px] font-bold">Download file</span>
          <span className="text-[12.5px] text-muted">{many ? `A .zip of ${format} slides` : `A ${format} file`}, saved to your downloads.</span>
        </button>
        <button type="button" className="btn btn-ghost min-h-11 justify-center" onClick={onClose}>
          Cancel
        </button>
      </div>
    </dialog>
  );
}
