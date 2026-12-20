import type { Metadata } from "next";
import Link from "next/link";
import Faq, { faqSchema } from "@/components/Faq";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import Splitter from "@/components/Splitter";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import type { SplitTool } from "@/lib/splitTools";

/** Answers for both cutting tools (the editor's own, about templates and saving work, don't apply here). */
const SPLIT_FAQS: [string, string][] = [
  ["Is it free?", "Yes, with no sign up and no watermark."],
  ["Is my photo uploaded anywhere?", "No. The photo is cut right here in your browser and never leaves your device."],
  ["Does it work on my phone?", "Yes. On a phone, Save puts the images straight into Photos, ready to post."],
];

/** Search and share details for a photo-cutting tool page. */
export function splitToolMetadata(tool: SplitTool): Metadata {
  const url = `/${tool.slug}`;
  return {
    title: tool.title,
    description: tool.description,
    alternates: { canonical: url },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title: tool.title, description: tool.description, url },
    twitter: { card: "summary_large_image", title: tool.title, description: tool.description },
  };
}

/** A landing page with the tool itself on it: use it right there, then how it works and questions. */
export default function SplitToolPage({ tool }: { tool: SplitTool }) {
  const faqs = [...tool.faqs, ...SPLIT_FAQS];
  const h2 = "m-0 text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]";
  return (
    <div className="site min-h-dvh bg-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(tool, faqs)).replace(/</g, "\\u003c") }} />
      <SiteHeader />
      <main className="mx-auto flex max-w-5xl flex-col gap-14 px-5 pt-10 pb-16 md:pt-14">
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <h1 className="m-0 text-[clamp(34px,5vw,52px)] leading-[1.08] font-semibold tracking-[-0.025em]">{tool.h1}</h1>
            <p className="m-0 max-w-[60ch] text-lg leading-relaxed">{tool.lead}</p>
            <span className="text-sm text-muted">Free · No sign up · No watermark · Works on your phone</span>
          </div>
          <Splitter mode={tool.mode} />
        </section>

        <section aria-labelledby="how" className="flex flex-col gap-5">
          <h2 id="how" className={h2}>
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

        <section aria-labelledby="faq" className="flex flex-col gap-5">
          <h2 id="faq" className={h2}>
            Questions
          </h2>
          <Faq items={faqs} />
        </section>

        <section className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-panel p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <p className="m-0 text-2xl leading-tight font-semibold tracking-[-0.02em] md:text-[28px]">Want text, memes or a designed carousel?</p>
          <Link href="/create" className="btn btn-primary min-h-12 px-6 text-base">
            Open the editor
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function structuredData(tool: SplitTool, faqs: [string, string][]) {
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
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL.href },
          { "@type": "ListItem", position: 2, name: tool.name, item: url },
        ],
      },
      faqSchema(faqs),
    ],
  };
}
