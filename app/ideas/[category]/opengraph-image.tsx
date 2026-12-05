import { categoryBySlug, IDEA_CATEGORIES } from "@/lib/ideas";
import { OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Spliceroom: Instagram post ideas";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return IDEA_CATEGORIES.map((c) => ({ category: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ category: string }> }) {
  const cat = categoryBySlug((await params).category);
  return shareCard(cat ? `${cat.h1}.` : "Instagram post ideas.", "Free templates, ready to edit");
}

/** Built once into a file for the static export. */
export const dynamic = "force-static";
