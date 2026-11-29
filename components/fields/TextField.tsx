import { useId, useLayoutEffect, useRef } from "react";
import { useEditRequest } from "@/lib/editRequest";

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  area?: boolean;
  tip?: string;
  /** The text on the post this field writes ("meme.top", `layer:<id>`): tapping that text brings this field up. */
  edits?: string;
}

/** A request is answered once, and only right after the tap (not by a field that mounts later). */
let answered = 0;
const FRESH_MS = 1500;

export default function TextField({ label, value, onChange, area, tip, edits }: Props) {
  const id = useId();
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const request = useEditRequest();

  // Tapped on the post: scroll here, put the cursor at the end, and flash so the eye finds it.
  // A layout effect, so on phones the focus still counts as part of the tap and the keyboard opens.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !edits || request.key !== edits || request.at === answered || Date.now() - request.at > FRESH_MS) return;
    answered = request.at;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.animate([{ boxShadow: "0 0 0 3px var(--color-accent)" }, { boxShadow: "0 0 0 3px transparent" }], { duration: 1400, easing: "ease-out" });
  }, [edits, request]);

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold">
        {label}
      </label>
      {area ? (
        <textarea ref={ref} id={id} rows={4} className="input min-h-[90px] resize-y leading-[1.4]" value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input ref={ref} id={id} type="text" className="input" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {tip && <span className="text-xs text-muted">{tip}</span>}
    </div>
  );
}
