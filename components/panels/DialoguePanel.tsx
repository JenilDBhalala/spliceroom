import { useRef } from "react";
import type { DialoguePanel as Panel, DialoguePost } from "@/types/post";
import { toastUndo } from "@/lib/history";
import { addDialoguePhotos, dialoguePanel, MAX_PANELS, useEditor, useField } from "@/lib/store";
import ImageSlot from "@/components/fields/ImageSlot";
import Segmented from "@/components/fields/Segmented";
import TextField from "@/components/fields/TextField";
import { HIGHLIGHT_TIP, Note } from "./ui";

const P = ["posts", "dialogue"] as const;
const LAYOUTS = [
  ["stack", "Stacked"],
  ["grid", "Grid"],
] as const;

export default function DialoguePanel() {
  const [layout, setLayout] = useField<DialoguePost["layout"]>(P, "layout");
  const [caption, setCaption] = useField<string>(P, "caption");
  const [panels, setPanels] = useField<Panel[]>(P, "panels");
  const update = useEditor((s) => s.update);
  const setActiveSlot = useEditor((s) => s.setActiveSlot);
  const fileRef = useRef<HTMLInputElement>(null);
  const full = panels.length >= MAX_PANELS;

  const change = (next: Panel[]) => {
    setPanels(next);
    // The box picked for pasting is known by its position, which may now hold another photo.
    setActiveSlot(null);
  };
  const swap = (i: number, j: number) => {
    const next = [...panels];
    [next[i], next[j]] = [next[j], next[i]];
    change(next);
  };

  return (
    <>
      <Segmented<DialoguePost["layout"]> label="Layout" value={layout} options={LAYOUTS} onChange={setLayout} />
      <button type="button" className="btn self-start" onClick={() => fileRef.current?.click()}>
        Choose several photos
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) void addDialoguePhotos(files);
        }}
      />
      <TextField edits="dialogue.caption" label="Caption above" value={caption} onChange={setCaption} tip={`Optional. ${HIGHLIGHT_TIP}`} />
      {panels.map((p, i) => (
        <fieldset key={p.id} className="m-0 flex min-w-0 flex-col gap-3 rounded-xl border border-line p-3">
          <legend className="px-1.5 text-[11px] font-bold tracking-[.12em] text-muted uppercase">{`Photo ${i + 1}`}</legend>
          <ImageSlot label="Photo" path={[...P, "panels", i, "img"]} />
          <TextField
            edits={`dialogue.line:${p.id}`}
            label="Dialogue"
            value={p.text}
            onChange={(text) => update([...P, "panels", i], { text })}
            tip="Leave empty for just the photo."
          />
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className="btn btn-small" aria-label={`Move photo ${i + 1} up`} disabled={i === 0} onClick={() => swap(i, i - 1)}>
              Move up
            </button>
            <button type="button" className="btn btn-small" aria-label={`Move photo ${i + 1} down`} disabled={i === panels.length - 1} onClick={() => swap(i, i + 1)}>
              Move down
            </button>
            {panels.length > 2 && (
              <button
                type="button"
                className="btn btn-small btn-danger"
                aria-label={`Remove from post: photo ${i + 1} and its dialogue`}
                onClick={() => {
                  change(panels.filter((q) => q.id !== p.id));
                  toastUndo("Removed the photo and its dialogue.");
                }}
              >
                Remove from post
              </button>
            )}
          </div>
        </fieldset>
      ))}
      <button type="button" className="btn self-start" disabled={full} onClick={() => change([...panels, dialoguePanel(`photo ${panels.length + 1}`)])}>
        + Add photo
      </button>
      {full && <Note>{`That's the most one post can hold (${MAX_PANELS}). For more, use a carousel and add Photo dialogue slides.`}</Note>}
    </>
  );
}
