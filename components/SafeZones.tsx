import type { PostSize } from "@/types/post";
import { FRAMES } from "@/lib/render";
import { setViewPref, useViewPrefs } from "@/lib/viewPrefs";

/**
 * Stories and reels (9:16): Meta's safe zone keeps text clear of the top 14%, the bottom 35% and 6% on each side,
 * where the profile picture, caption, reply bar and buttons sit. One zone for both since March 2026.
 */
const STORY = { top: 0.14, bottom: 0.35, side: 0.06 };
/** The profile grid shows every post as a 3:4 tile, cut from the middle. */
const GRID = 3 / 4;

const pct = (v: number) => `${v * 100}%`;
const shade = "absolute bg-[repeating-linear-gradient(135deg,rgba(220,38,38,.38)_0_10px,rgba(220,38,38,.22)_10px_20px)]";
// Wraps on a small preview instead of running off its sides.
const label = "absolute left-1/2 w-max max-w-[90%] -translate-x-1/2 rounded bg-black/75 px-1.5 py-0.5 text-center text-[10px] leading-tight font-semibold text-white";

/**
 * Where Instagram covers or crops the post, drawn over the preview (never into the saved file):
 * on 9:16, the areas its buttons and caption cover; on feed sizes, the sides or ends the profile grid cuts off.
 */
export default function SafeZones({ size }: { size: PostSize }) {
  const on = useViewPrefs((s) => s.safeZones);
  if (!on) return null;
  const { W, H } = FRAMES[size];

  if (size === "story") {
    // Reel covers show in the grid as a 3:4 piece from the middle, too.
    const gridCut = (1 - (W / GRID) / H) / 2;
    return (
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className={shade} style={{ left: 0, right: 0, top: 0, height: pct(STORY.top) }}>
          <span className={`${label} top-1`}>Profile name and progress bar</span>
        </div>
        <div className={shade} style={{ left: 0, right: 0, bottom: 0, height: pct(STORY.bottom) }}>
          <span className={`${label} top-1`}>Caption, reply bar and buttons</span>
        </div>
        <div className={shade} style={{ left: 0, width: pct(STORY.side), top: pct(STORY.top), bottom: pct(STORY.bottom) }} />
        <div className={shade} style={{ right: 0, width: pct(STORY.side), top: pct(STORY.top), bottom: pct(STORY.bottom) }} />
        <div className="absolute inset-x-0 border-y-2 border-dashed border-white/80" style={{ top: pct(gridCut), bottom: pct(gridCut) }}>
          <span className={`${label} bottom-1`}>Your grid shows the reel cover between the dashed lines</span>
        </div>
      </div>
    );
  }

  // Feed posts: what the 3:4 grid tile leaves out (nothing for 3:4 itself).
  const cut = (1 - (H * GRID) / W) / 2;
  if (cut <= 0.001) {
    return (
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
        <span className="rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">3:4 shows whole on your profile grid</span>
      </div>
    );
  }
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className={shade} style={{ left: 0, top: 0, bottom: 0, width: pct(cut) }} />
      <div className={shade} style={{ right: 0, top: 0, bottom: 0, width: pct(cut) }} />
      <span className={`${label} bottom-2`}>Shaded sides are cut off on your profile grid</span>
    </div>
  );
}

/** On/off button for the safe zones, for under the preview. */
export function SafeZonesButton() {
  const on = useViewPrefs((s) => s.safeZones);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setViewPref({ safeZones: !on })}
      title="Show where Instagram's buttons cover the post, and what your profile grid crops"
      className="btn btn-small btn-ghost aria-pressed:border-accent aria-pressed:text-accent"
    >
      {on ? "Hide safe zones" : "Show safe zones"}
    </button>
  );
}
