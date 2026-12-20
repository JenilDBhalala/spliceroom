import { create } from "zustand";

/**
 * How the editor shows things, kept in this browser: not part of the post, its undo history or its backups.
 * `safeZones`: draw where Instagram covers or crops the post, over the preview (never in the saved file).
 */
interface ViewPrefs {
  safeZones: boolean;
}

const KEY = "spliceroom.view";

function read(): ViewPrefs {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return { safeZones: v.safeZones === true };
  } catch {
    return { safeZones: false };
  }
}

export const useViewPrefs = create<ViewPrefs>(() => (typeof window === "undefined" ? { safeZones: false } : read()));

export function setViewPref(patch: Partial<ViewPrefs>) {
  useViewPrefs.setState(patch);
  try {
    localStorage.setItem(KEY, JSON.stringify(useViewPrefs.getState()));
  } catch {}
}
