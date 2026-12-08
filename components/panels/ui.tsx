import type { ReactNode } from "react";
import { toastUndo } from "@/lib/history";

export const HIGHLIGHT_TIP = "Wrap words in *stars* to color them with your accent.";

export function PanelHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-2.5">
      <h2 className="m-0 font-[family-name:var(--font-dm-sans)] font-semibold tracking-[-0.02em] text-xl leading-tight text-balance">{title}</h2>
      {children}
    </div>
  );
}

export function SlideCount({ sel, total }: { sel: number; total: number }) {
  return <small className="text-muted tabular-nums">{`Slide ${sel + 1} of ${total}`}</small>;
}

export function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3.5 border-t border-line pt-4">
      {title && <h3 className="m-0 text-[11px] font-bold tracking-[.12em] text-muted uppercase">{title}</h3>}
      {children}
    </div>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap gap-2.5 *:flex-[1_1_90px]">{children}</div>;

export const Note = ({ children }: { children: ReactNode }) => <p className="m-0 text-[12.5px] text-muted">{children}</p>;

/** Line icons for the slide actions, drawn in the text color. */
const ICONS = {
  earlier: "M15 18l-6-6 6-6",
  later: "M9 18l6-6-6-6",
  duplicate: "M9 9h10v10H9zM5 15V5h10",
  delete: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
};

function ActionTile({ icon, label, danger, disabled, onClick }: {
  icon: keyof typeof ICONS;
  label: string;
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-line bg-raise px-1 py-2 text-[12px] font-semibold hover:border-muted disabled:cursor-not-allowed disabled:opacity-35 ${danger ? "text-danger" : ""}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={ICONS[icon]} />
      </svg>
      {label}
    </button>
  );
}

/** One row of actions for a carousel slide: move it earlier or later, copy it, or delete it. */
export function OrderButtons({
  index, count, what, onMove, onDelete, onDuplicate,
}: {
  index: number;
  count: number;
  what: string;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
  /** Copy this slide right after it; leave out where slides can't be copied. */
  onDuplicate?: () => void;
}) {
  return (
    <div className={`grid gap-2 ${onDuplicate ? "grid-cols-4" : "grid-cols-3"}`}>
      <ActionTile icon="earlier" label="Earlier" disabled={index === 0} onClick={() => onMove(-1)} />
      <ActionTile icon="later" label="Later" disabled={index === count - 1} onClick={() => onMove(1)} />
      {onDuplicate && (
        <ActionTile
          icon="duplicate"
          label="Duplicate"
          onClick={() => {
            onDuplicate();
            toastUndo(`Duplicated the ${what}.`);
          }}
        />
      )}
      <ActionTile
        icon="delete"
        label="Delete"
        danger
        disabled={count <= 1}
        onClick={() => {
          onDelete();
          toastUndo(`Deleted the ${what}.`);
        }}
      />
    </div>
  );
}
