import { OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Spliceroom: make memes, carousels and Instagram posts in seconds";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard("Memes, carousels & Instagram posts in seconds.", "Free templates · 29 fonts · 4:5 · 3:4 · 1:1 · 9:16");
}

/** Built once into a file for the static export. */
export const dynamic = "force-static";
