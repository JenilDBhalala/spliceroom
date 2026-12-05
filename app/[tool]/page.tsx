import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Faq, { faqSchema } from "@/components/Faq";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import TemplateSample from "@/components/TemplateSample";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { editorHref, faqsOf, toolBySlug, TOOLS, type Tool } from "@/lib/tools";

// Every tool page is built at build time; other paths are 404s.
export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[tool]">): Promise<Metadata> {
  const tool = toolBySlug((await params).tool);
  if (!tool) return {};
  const url = `/${tool.slug}`;
  return {
    title: tool.title,
    description: tool.description,
    alternates: { canonical: url },
    // These replace the layout's whole openGraph and twitter objects, so the shared fields are repeated.
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title: tool.title, description: tool.description, url },
    twitter: { card: "summary_large_image", title: tool.title, description: tool.description },
  };
}

export default async function ToolPage({ params }: PageProps<"/[tool]">) {
  const tool = toolBySlug((await params).tool);
  if (!tool) notFound();
  const href = editorHref(tool);

  return (
    <div className="site min-h-dvh bg-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(tool)).replace(/</g, "\\u003c") }} />
      <SiteHeader href={href} />

      <main className="mx-auto flex max-w-5xl flex-col gap-16 px-5 pt-10 pb-16 md:pt-14">
        <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-5">
            <h1 className="m-0 text-[clamp(36px,5.5vw,56px)] leading-[1.08] font-semibold tracking-[-0.025em]">{tool.h1}</h1>
            <p className="m-0 max-w-[52ch] text-lg leading-relaxed">{tool.lead}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <a href={href} className="btn btn-primary min-h-12 px-6 text-base">
                {tool.cta}, free
              </a>
              <span className="text-sm text-muted">No sign up · No watermark · Works on your phone</span>
            </div>
          </div>
          <div className={`mx-auto w-full ${tool.size === "story" ? "max-w-[260px]" : "max-w-[360px]"}`}>
            <TemplateSample fmt={tool.fmt} size={tool.size} label={`Sample ${tool.name.toLowerCase()} post`} className="shadow-[0_18px_50px_rgba(31,29,26,.18)]" />
          </div>
        </section>

        <section aria-labelledby="how" className="flex flex-col gap-5">
          <h2 id="how" className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            How it works
          </h2>
          <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
            {tool.steps.map(([title, text], i) => (
              <li key={title} className="flex flex-col gap-2 rounded-xl border border-line bg-panel p-5">
                <span className="grid size-8 place-items-center rounded-full bg-accent/10 text-sm font-semibold text-accent">{i + 1}</span>
                <h3 className="m-0 text-base font-semibold">{title}</h3>
                <p className="m-0 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="features" className="flex flex-col gap-5">
          <h2 id="features" className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            What you get
          </h2>
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
            {[...tool.features, "4:5, 3:4, 1:1 and 9:16 sizes at 1080 pixels wide, or sharper", "Your work saves on this device as you go"].map((f) => (
              <li key={f} className="flex gap-3 text-[15px] leading-snug">
                <span aria-hidden className="mt-1.5 size-2 flex-none rounded-full bg-accent" />
                {f}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq" className="flex flex-col gap-5">
          <h2 id="faq" className="m-0 text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]">
            Questions
          </h2>
          <Faq items={faqsOf(tool)} />
        </section>

        <section className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-panel p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <p className="m-0 text-2xl leading-tight font-semibold tracking-[-0.02em] md:text-[28px]">Ready? It takes a minute.</p>
          <a href={href} className="btn btn-primary min-h-12 px-6 text-base">
            {tool.cta}
          </a>
        </section>

      </main>

      <SiteFooter />
    </div>
  );
}

/** schema.org data for search engines: the free web app, the page's place in the site, and its questions. */
function structuredData(tool: Tool) {
  const url = new URL(`/${tool.slug}`, SITE_URL).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: `${SITE_NAME} ${tool.name.toLowerCase()}`,
        url,
        description: tool.description,
        applicationCategory: "DesignApplication",
        operatingSystem: "Any (web browser)",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: tool.features,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL.href },
          { "@type": "ListItem", position: 2, name: tool.name, item: url },
        ],
      },
      faqSchema(faqsOf(tool)),
    ],
  };
}
