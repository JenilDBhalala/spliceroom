import Link from "next/link";
import { GUIDES } from "@/lib/guides";
import { SITE_NAME } from "@/lib/site";
import { TOOLS } from "@/lib/tools";
import LegalLinks from "./LegalLinks";
import LogoMark from "./LogoMark";

/** Top bar of the tool and guide pages: logo home, and a button into the editor. */
export function SiteHeader({ href = "/create", cta = "Open the editor" }: { href?: string; cta?: string }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 pt-[max(14px,env(safe-area-inset-top,0px))] pb-3.5">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl leading-none tracking-[.03em] uppercase">
          <LogoMark className="size-7" id="site-logo" />
          {SITE_NAME}
        </Link>
        {/* A plain link, not <Link>: the editor reads ?t= once, when it first loads. */}
        <a href={href} className="btn btn-primary btn-small min-h-9">
          {cta}
        </a>
      </div>
    </header>
  );
}

/** Footer with every tool and guide, so each page links to the rest. */
export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 pt-8 pb-[max(24px,env(safe-area-inset-bottom,0px))] text-sm">
        <div className="grid gap-6 sm:grid-cols-2">
          <FooterLinks title="Free tools" links={TOOLS.map((t) => [`/${t.slug}`, t.name])} />
          <FooterLinks title="Guides" links={GUIDES.map((g) => [`/guides/${g.slug}`, g.h1])} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-xs text-muted">
          <span>{SITE_NAME}: free meme, poster and Instagram post maker</span>
          <LegalLinks />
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
