import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { GUIDES } from "@/lib/guides";
import { IDEA_CATEGORIES } from "@/lib/ideas";
import { SPLIT_TOOLS } from "@/lib/splitTools";
import { TOOLS } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL.href, changeFrequency: "weekly", priority: 1 },
    ...TOOLS.map((t) => ({ url: new URL(`/${t.slug}`, SITE_URL).href, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...SPLIT_TOOLS.map((t) => ({ url: new URL(`/${t.slug}`, SITE_URL).href, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: new URL("/ideas", SITE_URL).href, changeFrequency: "weekly", priority: 0.8 },
    ...IDEA_CATEGORIES.map((c) => ({ url: new URL(`/ideas/${c.slug}`, SITE_URL).href, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...GUIDES.map((g) => ({ url: new URL(`/guides/${g.slug}`, SITE_URL).href, lastModified: g.updated, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: new URL("/privacy", SITE_URL).href, changeFrequency: "yearly", priority: 0.3 },
    { url: new URL("/terms", SITE_URL).href, changeFrequency: "yearly", priority: 0.3 },
  ];
}
/** Built once into a file for the static export. */
export const dynamic = "force-static";

