import { OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Spliceroom: make memes, movie posters and Instagram posts in seconds";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard("Memes, movie posters & Instagram posts in seconds.", "Free templates · 20+ fonts · 4:5 · 1:1 · 9:16");
}
