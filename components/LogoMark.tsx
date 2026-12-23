/**
 * The spliced green dot from the favicon. `id` keeps clip-path ids unique when two marks are on the page.
 * In December it wears a Santa hat: both are in the markup and CSS shows the one for <html data-season> (set before paint by lib/season.ts), so nothing flickers.
 */
export default function LogoMark({ className, id = "logo" }: { className?: string; id?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" className={className}>
      <clipPath id={`${id}-a`}>
        <path d="M0 0H64L0 64Z" />
      </clipPath>
      <clipPath id={`${id}-b`}>
        <path d="M64 0V64H0Z" />
      </clipPath>
      <g className="logo-normal">
        <g transform="translate(-3 -3)">
          <circle cx="32" cy="32" r="19" fill="var(--color-accent)" clipPath={`url(#${id}-a)`} />
        </g>
        <g transform="translate(3 3)">
          <circle cx="32" cy="32" r="19" fill="var(--color-accent)" clipPath={`url(#${id}-b)`} />
        </g>
      </g>
      <g className="logo-xmas">
        {/* The everyday dot, moved down a little, wearing a Santa hat. */}
        <g transform="translate(-3 3)">
          <circle cx="32" cy="32" r="19" fill="var(--color-accent)" clipPath={`url(#${id}-a)`} />
        </g>
        <g transform="translate(3 9)">
          <circle cx="32" cy="32" r="19" fill="var(--color-accent)" clipPath={`url(#${id}-b)`} />
        </g>
        <path d="M15 17C17 6 30 1 42 4C48 6 52 10 53 16C49 12 45 12 41 15Z" fill="#e5484d" />
        <g fill="#fff" stroke="#000" strokeOpacity=".12" strokeWidth=".8">
          <circle cx="53" cy="17" r="4" />
          <rect x="13" y="14" width="30" height="7" rx="3.5" transform="rotate(-12 28 17.5)" />
        </g>
      </g>
    </svg>
  );
}
