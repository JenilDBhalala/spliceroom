import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { guideBySlug, GUIDES, type Guide } from "@/lib/guides";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { editorHref, toolBySlug } from "@/lib/tools";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ guide: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[guide]">): Promise<Metadata> {
  const guide = guideBySlug((await params).guide);
  if (!guide) return {};
  const url = `/guides/${guide.slug}`;
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: url },
    // These replace the layout's whole openGraph and twitter objects, so the shared fields are repeated.
    openGraph: { type: "article", siteName: SITE_NAME, locale: "en_US", title: guide.title, description: guide.description, url, modifiedTime: guide.updated },
    twitter: { card: "summary_large_image", title: guide.title, description: guide.description },
  };
}

const dateLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function GuidePage({ params }: PageProps<"/guides/[guide]">) {
  const guide = guideBySlug((await params).guide);
  if (!guide) notFound();
  const tools = guide.tools.flatMap(([slug, label]) => {
    const t = toolBySlug(slug);
    return t ? [{ href: editorHref(t), page: `/${t.slug}`, label }] : [];
  });

  return (
    <div className="site min-h-dvh bg-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(guide)).replace(/</g, "\\u003c") }} />
      <SiteHeader href={tools[0]?.href} cta={tools[0]?.label} />

      <main className="mx-auto flex max-w-3xl flex-col gap-10 px-5 pt-10 pb-16 md:pt-14">
        <div className="flex flex-col gap-4">
          <p className="m-0 text-[11px] font-bold tracking-[.12em] text-muted uppercase">Guide · Updated {dateLabel(guide.updated)}</p>
          <h1 className="m-0 text-[clamp(36px,5.5vw,56px)] leading-[1.08] font-semibold tracking-[-0.025em]">{guide.h1}</h1>
          <p className="m-0 text-lg leading-relaxed">{guide.lead}</p>
        </div>

        {guide.sections.map((s) => (
          <section key={s.h2} className="flex flex-col gap-3.5">
            <h2 className="m-0 text-[24px] leading-tight font-semibold tracking-[-0.02em]">{s.h2}</h2>
            {s.paras?.map((p) => (
              <p key={p} className="m-0 text-[15.5px] leading-relaxed text-fg/90">
                {p}
              </p>
            ))}
            {s.list && <List items={s.list} ordered={s.ordered} />}
            {/* Phones: one card per row, so nothing scrolls sideways. */}
            {s.table && (
              <ul className="m-0 flex list-none flex-col gap-2 p-0 sm:hidden">
                {s.table.rows.map((r) => (
                  <li key={r[0]} className="flex flex-col gap-1 rounded-xl border border-line bg-panel px-4 py-3">
                    <span className="flex items-baseline justify-between gap-3">
                      <strong className="text-[15px]">{r[0]}</strong>
                      <span className="text-sm whitespace-nowrap tabular-nums">
                        {r[1]} <span className="text-muted">· {r[2]}</span>
                      </span>
                    </span>
                    <span className="text-[13.5px] leading-snug text-muted">{r[3]}</span>
                  </li>
                ))}
              </ul>
            )}
            {s.table && (
              <div className="hidden overflow-x-auto rounded-xl border border-line sm:block">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <thead className="bg-panel">
                    <tr>
                      {s.table.head.map((h) => (
                        <th key={h} scope="col" className="px-4 py-3 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((r) => (
                      <tr key={r[0]} className="border-t border-line">
                        {r.map((c, i) =>
                          i === 0 ? (
                            <th key={i} scope="row" className="px-4 py-3 font-semibold">
                              {c}
                            </th>
                          ) : (
                            <td key={i} className={`px-4 py-3 ${i === 1 ? "whitespace-nowrap tabular-nums" : "text-muted"}`}>
                              {c}
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}

        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-panel p-6 md:p-8">
          <p className="m-0 text-2xl leading-tight font-semibold tracking-[-0.02em] md:text-[28px]">Try it now. It&rsquo;s free.</p>
          <div className="flex flex-wrap gap-2.5">
            {tools.map((t, i) => (
              <a key={t.href} href={t.href} className={`btn min-h-11 px-5 ${i === 0 ? "btn-primary" : ""}`}>
                {t.label}
              </a>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function List({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className="m-0 flex list-none flex-col gap-2.5 p-0">
      {items.map((item, i) => (
        <li key={item} className="flex gap-3 text-[15.5px] leading-relaxed text-fg/90">
          {ordered ? (
            <span aria-hidden className="w-5 flex-none font-semibold leading-relaxed text-accent">
              {i + 1}
            </span>
          ) : (
            <span aria-hidden className="mt-2.5 size-2 flex-none rounded-full bg-accent" />
          )}
          <span>{item}</span>
        </li>
      ))}
    </Tag>
  );
}

function structuredData(guide: Guide) {
  const url = new URL(`/guides/${guide.slug}`, SITE_URL).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        url,
        dateModified: guide.updated,
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL.href },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL.href },
          { "@type": "ListItem", position: 2, name: guide.h1, item: url },
        ],
      },
    ],
  };
}
