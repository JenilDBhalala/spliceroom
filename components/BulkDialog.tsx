import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Posts } from "@/types/post";
import { track } from "@/lib/analytics";
import { BULK_MAX, bulkExample, bulkFileName, bulkFormat, bulkPosts, canBulk } from "@/lib/bulk";
import { canShareFiles, downloadFiles, postsAsFiles } from "@/lib/export";
import { toastUndo } from "@/lib/history";
import { renderSlide, slidesFor } from "@/lib/render";
import { renderStateOf, useEditor, useRenderState } from "@/lib/store";
import { templateInfo } from "@/lib/templates";
import { useRedrawTick } from "@/lib/useRedrawTick";

/**
 * "Make many posts": paste a list, get one post per line in the current post's look, previewed side by side,
 * then download them all (a .zip, or on phones straight to Photos). Any one can be opened in the editor to fine-tune.
 */
export default function BulkDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const fmt = useEditor((s) => s.fmt);
  const post = useEditor((s) => s.posts[s.fmt as keyof Posts]);
  const fileType = useEditor((s) => s.brand.exportFormat ?? "jpg");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  // Phones: files made, waiting for a tap on Save (the share sheet needs a fresh tap after the wait).
  // Kept with the list they were made from, so editing the list drops them.
  const [prepared, setPrepared] = useState<{ files: File[]; from: unknown } | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const made = useMemo(() => (canBulk(fmt) ? bulkPosts(fmt, post as Posts[typeof fmt], text) : { posts: [], more: 0 }), [fmt, post, text]);
  const ready = prepared?.from === made ? prepared.files : null;
  const setReady = (files: File[] | null) => setPrepared(files && { files, from: made });

  if (!canBulk(fmt)) return null;
  const n = made.posts.length;
  const name = templateInfo(fmt).name.toLowerCase();

  const make = async () => {
    setBusy(`Making 1 of ${n}…`);
    try {
      const s = useEditor.getState();
      const files = await postsAsFiles(renderStateOf(s), fmt, made.posts, (p, i, ext) => bulkFileName(fmt, p, i, ext), (done) =>
        setBusy(done < n ? `Making ${done + 1} of ${n}…` : "Saving…"),
      );
      track("bulk_download", { template: fmt, count: n });
      if (canShareFiles(files)) return setReady(files);
      await downloadFiles(files, `${s.brand.name.replace(/[^\w-]+/g, "") || "posts"}-${fmt}-${n}-posts`);
      s.showToast(`Saved ${n} posts as a .zip. Check your downloads.`);
    } catch {
      useEditor.getState().showToast("Couldn't make the posts. Try fewer at once.");
    } finally {
      setBusy(null);
    }
  };
  const share = async (files: File[]) => {
    try {
      await navigator.share({ files });
      setReady(null);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      const s = useEditor.getState();
      await downloadFiles(files, `${s.brand.name.replace(/[^\w-]+/g, "") || "posts"}-${fmt}-${files.length}-posts`);
      s.showToast(`Saved ${files.length} posts as a .zip. Check your downloads.`);
      setReady(null);
    }
  };
  const edit = (i: number) => {
    useEditor.getState().update(["posts", fmt], made.posts[i]);
    useEditor.getState().select(0);
    onClose();
    toastUndo(`Opened post ${i + 1}. Change anything, then save it.`);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-panel p-0 text-fg backdrop:bg-black/70 md:m-auto md:h-[88vh] md:max-w-5xl md:rounded-2xl md:border md:border-line"
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-none items-center justify-between gap-3 border-b border-line px-4 pt-[max(14px,env(safe-area-inset-top,0px))] pb-3 md:px-6">
          <h2 id={`${id}-title`} className="m-0 font-[family-name:var(--font-dm-sans)] font-semibold tracking-[-0.02em] text-xl leading-tight">
            Make many {name} posts
          </h2>
          <button type="button" className="btn btn-ghost min-h-10" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto px-4 pt-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:px-6">
          <div className="flex min-w-0 flex-col gap-3">
            <p className="m-0 text-[13px] text-muted">
              One post per line, up to {BULK_MAX}. Each one looks like your current {name}: same font, colors, photo and position. Write each line as{" "}
              <b className="text-fg">{bulkFormat(fmt, post as never)}</b>.
            </p>
            <p className="m-0 text-[13px] text-muted">
              Saved as {fileType === "png" ? "PNG" : "JPG"} files{fileType === "png" ? "" : ", which are smaller and look the same on Instagram"}. Change it under My page.
            </p>
            <label htmlFor={id} className="text-xs font-semibold">
              Your list
            </label>
            <textarea
              id={id}
              rows={10}
              className="input min-h-[200px] resize-y leading-[1.45] md:min-h-[320px]"
              placeholder={bulkExample(fmt, post as never)}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="flex flex-wrap items-center gap-2">
              {!text && (
                <button type="button" className="btn btn-small btn-ghost" onClick={() => setText(bulkExample(fmt, post as never))}>
                  Try the example
                </button>
              )}
              <span className="text-xs text-muted tabular-nums">
                {n} post{n === 1 ? "" : "s"}
                {made.more ? ` (${made.more} more line${made.more === 1 ? "" : "s"} left out: ${BULK_MAX} at a time)` : ""}
              </span>
            </div>
            {ready ? (
              <div className="flex flex-col gap-2 rounded-xl border border-accent p-3">
                <span className="text-sm font-semibold">Your {ready.length} posts are ready.</span>
                <button type="button" className="btn btn-primary min-h-11 justify-center" onClick={() => void share(ready)}>
                  Save {ready.length} to Photos or share
                </button>
                <button
                  type="button"
                  className="btn btn-ghost min-h-11 justify-center"
                  onClick={() => {
                    const s = useEditor.getState();
                    void downloadFiles(ready, `${s.brand.name.replace(/[^\w-]+/g, "") || "posts"}-${fmt}-${ready.length}-posts`);
                    setReady(null);
                  }}
                >
                  Download a .zip instead
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn-primary min-h-11 justify-center" disabled={!n || !!busy} onClick={make}>
                {busy ?? (n ? `Download all ${n}` : "Add a line to start")}
              </button>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-semibold">Preview{n ? ": tap one to open it in the editor" : ""}</span>
            {n ? (
              <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
                {made.posts.map((p, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => edit(i)}
                      aria-label={`Open post ${i + 1} in the editor`}
                      className="flex w-full cursor-pointer flex-col gap-1 rounded-lg border border-line bg-raise p-1 hover:border-muted"
                    >
                      <Thumb fmt={fmt} post={p} />
                      <span className="text-[11px] text-muted tabular-nums">{i + 1}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 rounded-xl border border-dashed border-line px-4 py-10 text-center text-[13px] text-muted">Your posts show here as you type.</p>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** One post of the list, drawn small at the screen's pixel density. */
function Thumb({ fmt, post }: { fmt: keyof Posts; post: unknown }) {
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
      const st = { ...state, posts: { ...state.posts, [fmt]: post } };
      renderSlide(c.getContext("2d")!, st, slidesFor(fmt, st.posts)[0], px / W);
    });
    return () => cancelAnimationFrame(raf);
  }, [state, fmt, post, tick, W, H]);
  return <canvas ref={ref} style={{ aspectRatio: `${W} / ${H}` }} className="block w-full rounded bg-black" />;
}
