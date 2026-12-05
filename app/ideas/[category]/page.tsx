import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import IdeaCard from "@/components/IdeaCard";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { categoryBySlug, IDEA_CATEGORIES, ideaHref, ideasIn } from "@/lib/ideas";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return IDEA_CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/ideas/[category]">): Promise<Metadata> {
  const cat = categoryBySlug((await params).category);
  if (!cat) return {};
  const url = `/ideas/${cat.slug}`;
  return {
    title: cat.title,
    description: cat.description,
    alternates: { canonical: url },
    // These replace the layout's whole openGraph and twitter objects, so the shared fields are repeated.
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title: cat.title, description: cat.description, url },
    twitter: { card: "summary_large_image", title: cat.title, description: cat.description },
  };
}

export default async function IdeaCategoryPage({ params }: PageProps<"/ideas/[category]">) {
  const cat = categoryBySlug((await params).category);
  if (!cat) notFound();
  const ideas = ideasIn(cat.slug);
  const url = new URL(`/ideas/${cat.slug}`, SITE_URL).href;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: cat.h1,
        description: cat.description,
        url,
        hasPart: ideas.map((i) => ({ "@type": "CreativeWork", name: i.title, url: new URL(ideaHref(i.id), SITE_URL).href })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL.href },
          { "@type": "ListItem", position: 2, name: "Post ideas", item: new URL("/ideas", SITE_URL).href },
          { "@type": "ListItem", position: 3, name: cat.name, item: url },
        ],
      },
    ],
  };

  return (
    <div className="site min-h-dvh bg-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <main className="mx-auto flex max-w-5xl flex-col gap-10 px-5 pt-10 pb-16 md:pt-14">
        <div className="flex flex-col gap-4">
          <nav aria-label="Breadcrumb" className="text-[11px] font-bold tracking-[.12em] text-muted uppercase">
            <Link href="/ideas" className="hover:text-fg">
              Post ideas
            </Link>{" "}
            / {cat.name}
          </nav>
          <h1 className="m-0 text-[clamp(36px,5.5vw,56px)] leading-[1.08] font-semibold tracking-[-0.025em]">{cat.h1}</h1>
          <p className="m-0 max-w-[60ch] text-lg leading-relaxed">{cat.lead}</p>
          <p className="m-0 text-sm text-muted">Tap one to open it in the editor. Swap in your photos and words, then save it to your phone. Free, no sign up.</p>
        </div>

        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
          {ideas.map((i) => (
            <li key={i.id}>
              <IdeaCard idea={i} />
            </li>
          ))}
        </ul>

        <nav aria-labelledby="more-ideas" className="flex flex-col gap-3">
          <h2 id="more-ideas" className="m-0 text-[11px] font-bold tracking-[.12em] text-muted uppercase">
            More post ideas
          </h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {IDEA_CATEGORIES.filter((c) => c.slug !== cat.slug).map((c) => (
              <li key={c.slug}>
                <Link href={`/ideas/${c.slug}`} className="btn btn-small min-h-9 font-normal">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
