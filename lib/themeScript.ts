// Kept apart from lib/theme.ts (which has React hooks), so the server-side layout can import it.
export const KEY = "spliceroom.theme";
export const DARK = "(prefers-color-scheme: dark)";

/** Runs before the page paints: sets <html data-theme> from the saved choice (tiny and self-contained). */
export const THEME_SCRIPT = `(function(){try{var p=localStorage.getItem("${KEY}");var t=p==="dark"||(p==="auto"&&matchMedia("${DARK}").matches)?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}})()`;
