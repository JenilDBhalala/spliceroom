import Link from "next/link";
import { GUIDES } from "@/lib/guides";
import { IDEA_CATEGORIES } from "@/lib/ideas";
import { CONTACT_EMAIL, INSTAGRAM_URL, SITE_NAME } from "@/lib/site";
import { SPLIT_TOOLS } from "@/lib/splitTools";
import { TOOLS } from "@/lib/tools";
import LegalLinks from "./LegalLinks";
import LogoMark from "./LogoMark";
import ThemeToggle from "./ThemeToggle";

/** Top bar of the tool and guide pages: logo home, and a button into the editor. */
export function SiteHeader({ href = "/create", cta = "Open the editor" }: { href?: string; cta?: string }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 pt-[max(14px,env(safe-area-inset-top,0px))] pb-3.5">
        <Link href="/" className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.02em]">
          <LogoMark className="size-7" id="site-logo" />
          {SITE_NAME}
        </Link>
        <div className="flex items-center gap-1.5">
          <ThemeToggle className="size-9" />
          {/* A plain link, not <Link>: the editor reads ?t= once, when it first loads. */}
          <a href={href} className="btn btn-primary btn-small min-h-9">
            {cta}
          </a>
        </div>
      </div>
    </header>
  );
}

/** Footer with every tool and guide, so each page links to the rest. */
export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 pt-8 pb-[max(24px,env(safe-area-inset-bottom,0px))] text-sm">
        <div className="grid gap-6 sm:grid-cols-3">
          <FooterLinks title="Free tools" links={[...TOOLS.map((t): [string, string] => [`/${t.slug}`, t.name]), ...SPLIT_TOOLS.map((t): [string, string] => [`/${t.slug}`, t.name])]} />
          <FooterLinks title="Post ideas" links={[["/ideas", "All ideas"], ...IDEA_CATEGORIES.map((c): [string, string] => [`/ideas/${c.slug}`, c.name])]} />
          <FooterLinks title="Guides" links={GUIDES.map((g) => [`/guides/${g.slug}`, g.h1])} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-xs text-muted">
          <span>{SITE_NAME}: free meme and Instagram post maker</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener me" className="text-muted underline-offset-2 hover:text-fg hover:underline">
              Instagram
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-muted underline-offset-2 hover:text-fg hover:underline">
              Contact
            </a>
            <LegalLinks />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title} className="flex flex-col gap-2.5">
      <h2 className="m-0 text-[11px] font-bold tracking-[.12em] text-muted uppercase">{title}</h2>
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0">
        {links.map(([href, name]) => (
          <li key={href}>
            <Link href={href} className="text-fg/90 underline-offset-2 hover:underline">
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
