/**
 * The spliced green dot from the favicon. `id` keeps clip-path ids unique when two marks are on the page.
 * In December it wears a Santa hat: the hat is always in the markup, and CSS shows it when <html data-season>
 * says so (set before paint by lib/season.ts), so nothing flickers.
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
      <g className="logo-base">
        <g transform="translate(-3 -3)">
          <circle cx="32" cy="32" r="19" fill="var(--color-accent)" clipPath={`url(#${id}-a)`} />
        </g>
        <g transform="translate(3 3)">
          <circle cx="32" cy="32" r="19" fill="var(--color-accent)" clipPath={`url(#${id}-b)`} />
        </g>
      </g>
      {/* In December only, a Santa hat sits on top of the everyday mark, which stays exactly as it is. */}
      <g className="logo-xmas">
        <path d="M17 10C19 4 25 0 31 0C37 0 41 2.5 43 6L41 10Z" fill="#e5484d" />
        <circle cx="44" cy="6.5" r="3" fill="#fff" />
        <rect x="15" y="8.5" width="28" height="5.5" rx="2.75" fill="#fff" />
      </g>
    </svg>
  );
}
