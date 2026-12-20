import { OG_SIZE, shareCard } from "@/lib/og";
import { splitToolBySlug } from "@/lib/splitTools";

export const alt = "Spliceroom: free meme and Instagram post maker";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard(`${splitToolBySlug("instagram-panorama-splitter").h1}.`, "Free · No upload · No watermark · In your browser");
}

/** Built once into a file for the static export. */
export const dynamic = "force-static";
