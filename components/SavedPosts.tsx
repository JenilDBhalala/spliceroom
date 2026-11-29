import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { deleteSaved, loadSaved, openSaved, saveCurrent, useSaved, type SavedPost } from "@/lib/drafts";
import { toastUndo } from "@/lib/history";
import { useEditor } from "@/lib/store";
import { templateInfo } from "@/lib/templates";

const when = (at: number) => {
  const d = new Date(at);
  const today = new Date().toDateString() === d.toDateString();
  return today ? d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

/** "My posts" at the top of the template picker: saved copies to reopen, and a button to save the current one. */
export default function SavedPosts({ onDone }: { onDone: () => void }) {
  const { list, loaded } = useSaved();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void loadSaved();
  }, []);

  if (!loaded) return null;

  const save = async () => {
    setBusy(true);
    const ok = await saveCurrent();
    setBusy(false);
    useEditor.getState().showToast(ok ? "Saved to My posts." : "Couldn't save: this device is out of space.");
    if (ok) track("post_save", { template: useEditor.getState().fmt });
  };
  const open = async (p: SavedPost) => {
    await openSaved(p);
    track("post_open", { template: p.fmt });
    onDone();
    toastUndo(`Opened your ${templateInfo(p.fmt).name.toLowerCase()}.`);
  };

  return (
    <section aria-labelledby="my-posts" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 id="my-posts" className="m-0 text-[11px] font-bold tracking-[.12em] text-muted uppercase">
          My posts
        </h3>
        <button type="button" className="btn btn-small min-h-9" disabled={busy} onClick={save}>
          {busy ? "Saving…" : "Save this post"}
        </button>
      </div>
      {list.length === 0 ? (
        <p className="m-0 rounded-xl border border-dashed border-line px-4 py-3 text-[12.5px] text-muted">
          Posts you download are kept here on this device, so you can open them again later.
        </p>
      ) : (
        <ul className="m-0 flex list-none gap-3 overflow-x-auto p-0 pb-1">
          {list.map((p) => (
            <li key={p.id} className="relative w-[104px] flex-none">
              <button
                type="button"
                onClick={() => void open(p)}
                className="flex w-full cursor-pointer flex-col gap-1.5 rounded-xl border border-line bg-raise p-1.5 text-left hover:border-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a local data URL; nothing for next/image to optimize */}
                <img src={p.thumb} alt="" className="block w-full rounded-md bg-black" />
                <span className="truncate px-0.5 text-[11.5px] font-semibold">{templateInfo(p.fmt).name}</span>
                <span className="px-0.5 pb-0.5 text-[11px] text-muted">{when(p.at)}</span>
              </button>
              <button
                type="button"
                aria-label={`Delete this ${templateInfo(p.fmt).name.toLowerCase()} from My posts`}
                onClick={() => {
                  if (confirm("Delete this post from My posts? This can't be undone.")) void deleteSaved(p.id);
                }}
                className="absolute top-0.5 right-0.5 grid size-7 cursor-pointer place-items-center rounded-full bg-black/70 text-sm leading-none text-white hover:bg-black"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
