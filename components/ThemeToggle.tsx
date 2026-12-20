"use client";

import { setThemePref, useResolvedTheme } from "@/lib/theme";

const icon = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Sun / moon button: switches between the light and dark themes (Auto is under My page). */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useResolvedTheme() === "dark";
  return (
    <button
      type="button"
      onClick={(e) => {
        // From the button's middle (a keyboard press has no pointer position).
        const r = e.currentTarget.getBoundingClientRect();
        setThemePref(dark ? "light" : "dark", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className={`btn btn-ghost justify-center px-0 ${className}`}
    >
      {dark ? (
        <svg aria-hidden {...icon}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg aria-hidden {...icon}>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  );
}
