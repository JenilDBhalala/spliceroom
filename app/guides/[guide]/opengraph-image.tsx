import { guideBySlug, GUIDES } from "@/lib/guides";
import { OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Spliceroom guide";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ guide: g.slug }));
}

export default async function Image({ params }: { params: Promise<{ guide: string }> }) {
  const guide = guideBySlug((await params).guide);
  return shareCard(guide ? `${guide.h1}.` : "Guides", "Free guide · Spliceroom");
}

/** Built once into a file for the static export. */
export const dynamic = "force-static";
