import Link from "next/link";
import Faq, { faqSchema } from "@/components/Faq";
import HeroShowcase from "@/components/HeroShowcase";
import HomeActions from "@/components/HomeActions";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import TemplateSample from "@/components/TemplateSample";
import { GUIDES } from "@/lib/guides";
import { IDEA_CATEGORIES, ideasIn } from "@/lib/ideas";
import { CONTACT_EMAIL, SITE_ALT_NAMES, SITE_DESCRIPTION, SITE_NAME, SITE_PROFILES, SITE_URL } from "@/lib/site";
import { TEMPLATES } from "@/lib/templates";
import { SPLIT_TOOLS } from "@/lib/splitTools";
import { COMMON_FAQS, TOOLS } from "@/lib/tools";

const FAQS: [string, string][] = [
  [
    "What can I make with Spliceroom?",
    "Memes, subtitle memes, tweet-style posts, quote cards, this vs that comparisons, multi-photo dialogues, top lists, tips carousels, story carousels, timelines, headlines and announcements, movie-style posters, follow cards, and anything else on the blank canvas.",
  ],
  ...COMMON_FAQS,
  ["Can I go back to a post I made?", "Yes. Every post you download is kept under My posts on this device. Open the editor's \"What do you want to make?\" picker and its My posts tab to open one again."],
  ["What sizes can I make?", "4:5 (1080 × 1350) for feed posts and carousels, 3:4 (1080 × 1440) to fill the profile grid, 1:1 (1080 × 1080) square posts, and 9:16 (1080 × 1920) stories and reels. Download as PNG or a smaller JPG."],
];

const STEPS: [string, string][] = [
  ["Pick a template", "A meme, a poster, a carousel or a blank canvas. Each one starts filled in, so you only change what you need."],
  ["Make it yours", "Add your photos, type your words, and drag anything where you want it. Pick from 29 fonts and your own colors."],
  ["Save and post", "On a phone, save straight to your photos or share to Instagram. On a computer, download it or copy it."],
];

const WHY: [string, string][] = [
  ["Free, no watermark", "Every template and font. Your page name only shows if you turn it on."],
  ["No sign up", "Open it and start. Nothing to install, no account."],
  ["Private", "Your photos and words stay on your device. Nothing is uploaded."],
  ["Made for phones", "Built for a small screen first. Add it to your home screen to use it like an app."],
  ["Carousels in one go", "Every slide saves at once, numbered in order."],
  ["For any kind of page", "Meme pages, creators, coaches, shops and fan pages: memes, tips, top lists, quotes and announcements."],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    // The site's name in search results, and which site a search for the name means.
    {
      "@type": "WebSite",
      "@id": `${SITE_URL.href}#website`,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      url: SITE_URL.href,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL.href}#org` },
      inLanguage: "en",
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL.href}#org`,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      url: SITE_URL.href,
      logo: new URL("/icon-512.png", SITE_URL).href,
      email: CONTACT_EMAIL,
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: CONTACT_EMAIL },
      ...(SITE_PROFILES.length && { sameAs: SITE_PROFILES }),
    },
    {
      "@type": "WebApplication",
      name: SITE_NAME,
      url: SITE_URL.href,
      description: SITE_DESCRIPTION,
      applicationCategory: "DesignApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: TEMPLATES.map((t) => `${t.name}: ${t.blurb}`),
    },
    faqSchema(FAQS),
  ],
};

const h2 = "m-0 text-[26px] leading-tight font-semibold tracking-[-0.02em] md:text-[30px]";

export default function Home() {
  return (
    <div className="site min-h-dvh bg-bg">
      {/* Links from before the editor moved to /create (/?t=… or /?size=…) go on to it, keeping the query. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){var q=new URLSearchParams(location.search);if(q.has("t")||q.has("size"))location.replace("/create"+location.search+location.hash)})()`,
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />

      <main className="mx-auto flex max-w-5xl flex-col gap-20 px-5 pt-10 pb-20 md:pt-16">
        <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-6">
            <h1 className="m-0 text-[clamp(36px,5.5vw,56px)] leading-[1.08] font-semibold tracking-[-0.025em]">
              Free meme &amp; Instagram post maker
            </h1>
            <p className="m-0 max-w-[50ch] text-lg leading-relaxed">
              Make memes, quote cards, top lists, tips carousels and announcements in a minute. Pick a template, add your photo and words, and
              save it to your phone.
            </p>
            <HomeActions />
            <p className="m-0 text-sm text-muted">No sign up · No watermark · Works on your phone</p>
          </div>
          <HeroShowcase />
        </section>

        <section id="ideas" aria-labelledby="ideas-title" className="flex scroll-mt-6 flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 id="ideas-title" className={h2}>
              What do you want to make?
            </h2>
            <p className="m-0 text-muted">Pick your kind of page, open a ready-made post, and swap in your photos and words.</p>
          </div>
          <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:gap-3 lg:grid-cols-4">
            {IDEA_CATEGORIES.map((c) => {
              const ideas = ideasIn(c.slug);
              return (
                <li key={c.slug}>
                  <Link
                    href={`/ideas/${c.slug}`}
                    className="group flex h-full flex-col gap-1.5 rounded-xl border border-line bg-panel p-1.5 hover:border-muted sm:gap-2 sm:p-2"
                  >
                    <TemplateSample fmt={ideas[0].fmt} idea={ideas[0].id} label={`Example ${c.name.toLowerCase()} post`} className="rounded-lg" />
                    <span className="px-0.5 text-[12.5px] leading-tight font-semibold sm:px-1 sm:text-sm">{c.name}</span>
                    <span className="px-0.5 pb-0.5 text-[11.5px] font-semibold text-accent group-hover:underline sm:px-1 sm:pb-1 sm:text-xs">
                      {ideas.length} ideas →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-col gap-2.5">
            <h3 className="m-0 text-[11px] font-bold tracking-[.12em] text-muted uppercase">Or start from a blank template</h3>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {TEMPLATES.map((t) => (
                <li key={t.id}>
                  {/* A plain link: the editor reads ?t= once, when it first loads. */}
                  <a href={`/create?t=${t.id}`} className="btn btn-small min-h-9 font-normal" title={t.blurb}>
                    {t.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="how" className="flex flex-col gap-6">
          <h2 id="how" className={h2}>
            How it works
          </h2>
          <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex flex-col gap-2 rounded-xl border border-line bg-panel p-5">
                <span className="grid size-8 place-items-center rounded-full bg-accent/10 text-sm font-semibold text-accent">{i + 1}</span>
                <h3 className="m-0 text-base font-semibold">{title}</h3>
                <p className="m-0 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="why" className="flex flex-col gap-6">
          <h2 id="why" className={h2}>
            Why {SITE_NAME}
          </h2>
          <ul className="m-0 grid list-none gap-x-8 gap-y-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map(([title, text]) => (
              <li key={title} className="flex gap-3">
                <span aria-hidden className="mt-1.5 size-2 flex-none rounded-full bg-accent" />
                <span className="flex flex-col gap-1">
                  <strong className="text-[15px]">{title}</strong>
                  <span className="text-sm leading-relaxed text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tools" className="flex flex-col gap-6">
          <h2 id="tools" className={h2}>
            Free tools
          </h2>
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((t) => (
              <li key={t.slug}>
                <Link href={`/${t.slug}`} className="flex h-full flex-col gap-1.5 rounded-xl border border-line bg-panel p-4 hover:border-muted">
                  <span className="font-semibold">{t.h1}</span>
                  <span className="line-clamp-2 text-sm leading-snug text-muted">{t.lead}</span>
                </Link>
              </li>
            ))}
            {SPLIT_TOOLS.map((t) => (
              <li key={t.slug}>
                <Link href={`/${t.slug}`} className="flex h-full flex-col gap-1.5 rounded-xl border border-line bg-panel p-4 hover:border-muted">
                  <span className="font-semibold">{t.h1}</span>
                  <span className="line-clamp-2 text-sm leading-snug text-muted">{t.lead}</span>
                </Link>
              </li>
            ))}
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} className="flex h-full flex-col gap-1.5 rounded-xl border border-line bg-panel p-4 hover:border-muted">
                  <span className="flex items-center gap-2 font-semibold">
                    {g.h1}
                    <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-bold tracking-[.08em] text-muted uppercase">Guide</span>
                  </span>
                  <span className="line-clamp-2 text-sm leading-snug text-muted">{g.lead}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq" className="flex flex-col gap-6">
          <h2 id="faq" className={h2}>
            Questions
          </h2>
          <Faq items={FAQS} />
        </section>

        <section className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-panel p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <p className="m-0 text-2xl leading-tight font-semibold tracking-[-0.02em] md:text-[28px]">Your next post takes a minute.</p>
          <Link href="/create" className="btn btn-primary min-h-12 px-6 text-base">
            Start creating
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
