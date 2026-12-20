import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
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

/**
 * How long the theme circle takes to cover the screen. The circle's area grows with the square of its size,
 * so a quick reveal looks like a flash; this is slow enough to see it spread, short enough not to hold up a click.
 */
const REVEAL_MS = 800;
/** Starts slow, so the circle is seen leaving the button, then sweeps across and settles. */
const REVEAL_EASING = "cubic-bezier(.65, 0, .35, 1)";

/**
 * Saves and applies a theme. Given `from` (the point tapped, in viewport pixels), the new theme spreads out
 * in a circle from there; browsers without view transitions, and people who ask for less motion, get an instant switch.
 */
export function setThemePref(p: ThemePref, from?: { x: number; y: number }) {
  const change = () => {
    try {
      localStorage.setItem(KEY, p);
    } catch {}
    apply();
    // Re-render now, so the new look (the toggle's icon too) is in the picture the transition takes.
    flushSync(() => listeners.forEach((fn) => fn()));
  };
  const same = resolve(p) === document.documentElement.dataset.theme;
  if (!from || same || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
  const { x, y } = from;
  // Big enough to reach the farthest corner.
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  // Buttons' own color fades would show old colors at the circle's edge: the circle is the only animation.
  const root = document.documentElement;
  root.classList.add("theme-switching");
  const t = document.startViewTransition(change);
  t.finished.finally(() => root.classList.remove("theme-switching"));
  t.ready
    .then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: REVEAL_MS, easing: REVEAL_EASING, pseudoElement: "::view-transition-new(root)" },
      ),
    )
    .catch(() => {});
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
