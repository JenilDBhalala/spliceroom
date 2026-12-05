import { OG_SIZE, shareCard } from "@/lib/og";

export const alt = "Spliceroom: Instagram post ideas by category";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard("Instagram post ideas, ready to edit.", "65+ ideas for 13 kinds of page · Free");
}

/** Built once into a file for the static export. */
export const dynamic = "force-static";
