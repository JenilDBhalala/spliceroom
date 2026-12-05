import { useSyncExternalStore } from "react";
import { DARK, KEY } from "@/lib/themeScript";

/**
 * Light (the default), dark, or auto (follows the device). Saved in this browser and applied to
 * <html data-theme> before first paint by THEME_SCRIPT (lib/themeScript.ts), so a page never flashes the wrong theme.
 */
export type ThemePref = "light" | "dark" | "auto";

const COLORS = { light: "#faf8f4", dark: "#121311" } as const;

export function getThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "auto" ? v : "light";
  } catch {
    return "light";
  }
}

const resolve = (p: ThemePref) => (p === "auto" ? (matchMedia(DARK).matches ? "dark" : "light") : p);

function apply() {
  const t = resolve(getThemePref());
  document.documentElement.dataset.theme = t;
  // The browser's own bars (phones, installed app) match too.
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORS[t]);
}

const listeners = new Set<() => void>();

export function setThemePref(p: ThemePref) {
  try {
    localStorage.setItem(KEY, p);
  } catch {}
  apply();
  listeners.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  // The page's theme is already set (THEME_SCRIPT); this brings the browser bar color in line too.
  apply();
  // On "auto", follow the device switching between light and dark.
  matchMedia(DARK).addEventListener("change", () => getThemePref() === "auto" && apply());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** The saved choice (light / dark / auto). */
export const useThemePref = () => useSyncExternalStore(subscribe, getThemePref, () => "light" as ThemePref);

/** The theme showing now (auto resolved). */
export const useResolvedTheme = () => resolve(useThemePref());
