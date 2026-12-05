import type { Metadata } from "next";
import Link from "next/link";
import IdeaCard from "@/components/IdeaCard";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { IDEA_CATEGORIES, ideasIn } from "@/lib/ideas";
import { SITE_NAME } from "@/lib/site";

const TITLE = "Instagram Post Ideas by Category: free templates";
const DESCRIPTION =
  "65+ ready-made Instagram post ideas for meme pages, fitness, food, shops, travel, finance, tech, beauty, real estate, coaches, creators, movies and sports. Free.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/ideas" },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title: TITLE, description: DESCRIPTION, url: "/ideas" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

/** Every category, with its first few examples. */
export default function IdeasPage() {
  return (
    <div className="site min-h-dvh bg-bg">
      <SiteHeader />
      <main className="mx-auto flex max-w-5xl flex-col gap-14 px-5 pt-10 pb-16 md:pt-14">
        <div className="flex flex-col gap-4">
          <h1 className="m-0 text-[clamp(36px,5.5vw,56px)] leading-[1.08] font-semibold tracking-[-0.025em]">Post ideas</h1>
          <p className="m-0 max-w-[60ch] text-lg leading-relaxed">
            Not sure what to post? Pick your kind of page, open an example, and make it yours: your photos, your words, your colors.
          </p>
        </div>
        {IDEA_CATEGORIES.map((c) => (
          <section key={c.slug} aria-labelledby={c.slug} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id={c.slug} className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
                {c.name}
              </h2>
              <Link href={`/ideas/${c.slug}`} className="text-sm font-semibold text-accent hover:underline">
                See all {c.name.toLowerCase()} ideas →
              </Link>
            </div>
            <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
              {ideasIn(c.slug)
                .slice(0, 4)
                .map((i) => (
                  <li key={i.id}>
                    <IdeaCard idea={i} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </main>
      <SiteFooter />
    </div>
  );
}
