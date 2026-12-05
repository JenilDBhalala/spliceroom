// Site-wide facts for metadata, the sitemap and structured data.
export const SITE_NAME = "Spliceroom";
export const SITE_TITLE = "Spliceroom: free meme & Instagram post maker";
export const SITE_DESCRIPTION =
  "Make memes, quote cards, tweet-style posts, top lists, tips carousels, announcements and stories for Instagram in seconds. Free templates, 29 social media fonts, 4:5, 3:4, 1:1 and 9:16 sizes. Works on your phone, nothing to install.";
export const SITE_KEYWORDS = [
  "meme maker",
  "meme generator",
  "movie poster maker",
  "instagram post maker",
  "instagram carousel maker",
  "instagram story maker",
  "quote card maker",
  "tweet image generator",
  "social media post templates",
  "free poster maker",
  "top 10 list maker",
  "instagram tips carousel",
  "announcement post maker",
];

/**
 * Absolute site URL. Set NEXT_PUBLIC_SITE_URL for a custom domain; on Vercel the
 * production domain is used automatically.
 */
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
);

/** Google Analytics 4 measurement ID (public). Override with NEXT_PUBLIC_GA_ID; set it to "" to turn analytics off. */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-6SMGJSW1FE";

/**
 * Spliceroom's own profiles elsewhere (Instagram, X, LinkedIn, Product Hunt…), as full URLs.
 * Search engines use them to tell this site apart from similar names; add each one as it goes live.
 */
export const INSTAGRAM_URL = "https://www.instagram.com/splice.room/";
export const SITE_PROFILES: string[] = [INSTAGRAM_URL];
/** Other ways people write the name, so searches for them find this site. */
export const SITE_ALT_NAMES = ["Splice Room", "SpliceRoom"];

/** Who runs the site, for the Privacy Policy and Terms. */
export const OPERATOR = "Jenil Bhalala";
export const OPERATOR_COUNTRY = "India";
export const CONTACT_EMAIL = "work.spliceroom@gmail.com";
/** Shown as "Last updated" on the legal pages; change it whenever they change. */
export const LEGAL_UPDATED = "5 December 2026";
