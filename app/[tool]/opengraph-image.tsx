import { OG_SIZE, shareCard } from "@/lib/og";
import { toolBySlug, TOOLS } from "@/lib/tools";

export const alt = "Spliceroom: free meme and Instagram post maker";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.slug }));
}

/** Each tool page shares with its own headline. */
export default async function Image({ params }: { params: Promise<{ tool: string }> }) {
  const tool = toolBySlug((await params).tool);
  return shareCard(tool ? `${tool.h1}.` : "Memes, carousels & Instagram posts in seconds.", "Free · No sign up · No watermark · 4:5 · 3:4 · 1:1 · 9:16");
}

/** Built once into a file for the static export. */
export const dynamic = "force-static";
