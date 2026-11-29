import { useId, useState } from "react";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}

const NUM = /[-+]?\d+(?:\.\d+)?/;
/** The number in a formatted value ("+20" → 20, "55%" → 55, "-12°" → -12; NaN for words like "Normal"). */
const numberIn = (text: string) => {
  const m = NUM.exec(text.replace(",", "."));
  return m ? Number(m[0]) : NaN;
};

type Scale = Pick<Props, "min" | "max" | "step" | "format">;

/**
 * The number a value stands for on screen. Values shown as a word ("Normal", "Off") take it from
 * their neighbors: halfway between them, or continuing the line at the end of the range.
 */
function shownNumber(v: number, { step, format }: Scale) {
  const at = (k: number) => numberIn(format(v + k * step));
  const n = at(0);
  if (!Number.isNaN(n)) return n;
  const [a, b] = [at(-1), at(1)];
  if (!Number.isNaN(a) && !Number.isNaN(b)) return (a + b) / 2;
  return Number.isNaN(b) ? 2 * a - at(-2) : 2 * b - at(2);
}

/**
 * The slider value whose shown number is closest to `typed`. Values are shown in their own units
 * (a 0–1 opacity as "55%", brightness 1.2 as "+20"), so typing works in what's on screen.
 */
function fromTyped(typed: number, scale: Scale) {
  const { min, max, step } = scale;
  let best = min;
  let gap = Infinity;
  const n = Math.round((max - min) / step);
  for (let i = 0; i <= n; i++) {
    const v = Math.min(max, min + i * step);
    const d = Math.abs(shownNumber(v, scale) - typed);
    if (d < gap) [best, gap] = [v, d];
  }
  // Steps like 0.05 add float noise (0.15000000000000002); keep the value as tidy as the step.
  return Number(best.toFixed(6));
}

/** A range slider, with the value in a box you can also type into (Enter or leaving the box sets it). */
export default function Slider({ label, value, min, max, step, format, onChange }: Props) {
  const id = useId();
  const scale = { min, max, step, format };
  const shown = format(value);
  // The unit, from a value that's surely a number (the top of the range), so it doesn't come and go.
  const unit = format(max).replace(NUM, "").trim();
  // The box shows the value as on screen: the number with its sign ("+20"), or a word ("Normal").
  const boxText = NUM.exec(shown)?.[0] ?? shown;
  const editText = () => String(Number(shownNumber(value, scale).toFixed(2)));
  // While typing, the box shows what's typed; otherwise the current value.
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const typed = numberIn(draft);
    setDraft(null);
    if (!Number.isNaN(typed)) onChange(fromTyped(typed, scale));
  };
  const nudge = (by: number) => onChange(Number(Math.max(min, Math.min(max, value + by * step)).toFixed(6)));

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3 text-xs font-semibold">
        <label htmlFor={id}>{label}</label>
        <span className="flex items-center gap-1 font-normal text-muted">
          <input
            type="text"
            inputMode="decimal"
            aria-label={`${label}, type a value`}
            value={draft ?? boxText}
            onFocus={(e) => {
              setDraft(editText());
              // After the box swaps in the editable number, so the selection isn't lost.
              const box = e.currentTarget;
              requestAnimationFrame(() => box.select());
            }}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              else if (e.key === "Escape") {
                setDraft(null);
                // Blurring now commits nothing: the draft is already cleared.
                requestAnimationFrame(() => (e.target as HTMLInputElement).blur());
              } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                setDraft(null);
                nudge((e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 10 : 1));
              }
            }}
            className="h-7 w-14 rounded-md border border-line bg-raise px-1.5 text-right text-xs text-fg tabular-nums focus:border-accent focus:outline-none"
          />
          {/* No unit after a word ("Normal %"). */}
          <span aria-hidden className="w-3">
            {unit && (draft !== null || NUM.test(shown)) ? unit : ""}
          </span>
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="h-8 w-full accent-accent"
      />
    </div>
  );
}
