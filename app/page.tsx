import Link from "next/link";
import Faq, { faqSchema } from "@/components/Faq";
import HomeActions from "@/components/HomeActions";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import TemplateSample from "@/components/TemplateSample";
import { GUIDES } from "@/lib/guides";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { TEMPLATE_GROUPS, TEMPLATES } from "@/lib/templates";
import { COMMON_FAQS, TOOLS } from "@/lib/tools";

const FAQS: [string, string][] = [
  [
    "What can I make with Spliceroom?",
    "Memes, movie scene memes with subtitles, tweet-style posts, quote cards, this vs that comparisons, movie posters, movie list and lessons carousels, timelines, movie news posts, follow cards, and anything else on the blank canvas.",
  ],
  ...COMMON_FAQS,
  ["Can I go back to a post I made?", "Yes. Every post you download is kept under My posts on this device. Open the template picker to see them and open one again."],
  ["What sizes can I make?", "4:5 (1080 × 1350) for feed posts and carousels, 1:1 (1080 × 1080) square posts, and 9:16 (1080 × 1920) stories and reels. Download as PNG or a smaller JPG."],
];

const STEPS: [string, string][] = [
  ["Pick a template", "A meme, a poster, a carousel or a blank canvas. Each one starts filled in, so you only change what you need."],
  ["Make it yours", "Add your photos, type your words, and drag anything where you want it. Pick from 21 fonts and your own colors."],
  ["Save and post", "On a phone, save straight to your photos or share to Instagram. On a computer, download it or copy it."],
];

const WHY: [string, string][] = [
  ["Free, no watermark", "Every template and font. Your page name only shows if you turn it on."],
  ["No sign up", "Open it and start. Nothing to install, no account."],
  ["Private", "Your photos and words stay on your device. Nothing is uploaded."],
  ["Made for phones", "Built for a small screen first. Add it to your home screen to use it like an app."],
  ["Carousels in one go", "Every slide saves at once, numbered in order."],
  ["Ready for movie pages", "Posters, scene memes, movie lists, timelines and news posts, made the way the big film pages post."],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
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

const h2 = "m-0 font-display text-[clamp(28px,4.5vw,40px)] leading-none font-normal tracking-[.02em] uppercase";

export default function Home() {
  return (
    <div className="min-h-dvh bg-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <SiteHeader />

      <main className="mx-auto flex max-w-5xl flex-col gap-20 px-5 pt-10 pb-20 md:pt-16">
        <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-12 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-6">
            <h1 className="m-0 font-display text-[clamp(44px,7.5vw,72px)] leading-[.98] font-normal tracking-[.01em] uppercase">
              Free meme, poster &amp; Instagram post maker
            </h1>
            <p className="m-0 max-w-[50ch] text-lg leading-relaxed">
              Make memes, movie posters, quote cards, carousels and stories in a minute. Pick a template, add your photo and words, and save it
              to your phone.
            </p>
            <HomeActions />
            <p className="m-0 text-sm text-muted">No sign up · No watermark · Works on your phone</p>
          </div>
          {/* Three sample posts, fanned out. */}
          <div aria-hidden className="relative mx-auto grid w-full max-w-[440px] grid-cols-3 items-center gap-0 py-4">
            <TemplateSample fmt="meme" label="" className="translate-x-4 -rotate-6 shadow-[0_18px_50px_rgba(0,0,0,.6)]" />
            <TemplateSample fmt="poster" label="" className="relative z-10 scale-[1.18] shadow-[0_24px_60px_rgba(0,0,0,.7)]" />
            <TemplateSample fmt="quote" label="" className="-translate-x-4 rotate-6 shadow-[0_18px_50px_rgba(0,0,0,.6)]" />
          </div>
        </section>

        <section id="templates" aria-labelledby="templates-title" className="flex scroll-mt-6 flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h2 id="templates-title" className={h2}>
              What do you want to make?
            </h2>
            <p className="m-0 text-muted">Tap one to start. You can change every word, photo and color.</p>
          </div>
          {TEMPLATE_GROUPS.map((g) => (
            <div key={g.name} className="flex flex-col gap-3">
              <h3 className="m-0 text-[11px] font-bold tracking-[.12em] text-muted uppercase">{g.name}</h3>
              <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
                {g.templates.map((t) => (
                  <li key={t.id}>
                    {/* A plain link: the editor reads ?t= once, when it first loads. */}
                    <a
                      href={`/create?t=${t.id}`}
                      className="flex h-full flex-col gap-2 rounded-xl border border-line bg-panel p-2 hover:border-muted focus-visible:border-accent"
                    >
                      <TemplateSample fmt={t.id} label={`Sample ${t.name.toLowerCase()}`} className="rounded-lg" />
                      <span className="px-1 text-sm font-semibold">{t.name}</span>
                      <span className="px-1 pb-1 text-xs leading-snug text-muted">{t.blurb}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section aria-labelledby="how" className="flex flex-col gap-6">
          <h2 id="how" className={h2}>
            How it works
          </h2>
          <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex flex-col gap-2 rounded-xl border border-line bg-panel p-5">
                <span className="font-display text-2xl leading-none text-accent">{i + 1}</span>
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
          <p className="m-0 font-display text-2xl leading-tight tracking-[.02em] uppercase md:text-3xl">Your next post takes a minute.</p>
          <Link href="/create" className="btn btn-primary min-h-12 px-6 text-base">
            Start creating
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
