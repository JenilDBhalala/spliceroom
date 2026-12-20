import type { SplitMode } from "@/lib/split";

/** The two photo-cutting tools: landing pages that hold the tool itself (not the editor). */
export interface SplitTool {
  slug: string;
  mode: SplitMode;
  /** Short name for links between tool pages. */
  name: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  steps: [string, string][];
  faqs: [string, string][];
}

export const SPLIT_TOOLS: SplitTool[] = [
  {
    slug: "instagram-panorama-splitter",
    mode: "panorama",
    name: "Panorama splitter",
    title: "Instagram Panorama Splitter: seamless carousel",
    description:
      "Cut one wide photo into 2 to 10 Instagram carousel slides that join up when swiped. Free, in your browser, no upload and no watermark.",
    h1: "Instagram panorama splitter",
    lead: "Turn one wide photo into a seamless carousel: it's cut into slides that line up exactly, so swiping feels like panning across one long picture.",
    steps: [
      ["Choose a wide photo", "A view, a beach, a city or a group shot. Pick 2 to 10 slides and the shape of each."],
      ["Frame it", "Drag the photo to move it and zoom in. The lines show where each slide is cut."],
      ["Save and post", "Save the slides to your phone, then post them as one carousel in number order."],
    ],
    faqs: [
      ["How do I post a panorama on Instagram?", "Cut it into slides here and save them. In Instagram, start a new post, choose Select multiple, and pick the slides in number order. They post as one carousel that joins up as people swipe."],
      ["What size are the slides?", "Each slide is 1080 pixels wide: 1080 × 1350 for 4:5, the tallest feed shape, or 1080 × 1080 for square. Every slide in a carousel takes the shape of the first one, so they all match."],
      ["Why don't the slides line up when I post them?", "Make sure Instagram doesn't crop them: when choosing the photos, keep the shape the slides were made in (4:5 or 1:1) instead of letting it zoom in."],
    ],
  },
  {
    slug: "instagram-grid-maker",
    mode: "grid",
    name: "Grid maker",
    title: "Instagram Grid Maker: split a photo into 3, 6, 9 or 12 posts",
    description:
      "Split one photo into a 3-column Instagram grid that shows as one big picture on your profile. Numbered in posting order. Free, no upload.",
    h1: "Instagram grid maker",
    lead: "Split one photo into 3, 6, 9 or 12 posts that make one big picture on your profile. They're numbered in the order to post them, so the grid comes out right.",
    steps: [
      ["Choose a photo", "Pick how many rows of 3 you want. 3:4 tiles match the shape your profile grid shows."],
      ["Frame it", "Drag the photo to move it and zoom in. The numbers show the order to post each tile."],
      ["Post in order", "Save the tiles and post them one by one, starting with number 1. The last one becomes the top left of your grid."],
    ],
    faqs: [
      ["Why do I start with the bottom right tile?", "Instagram puts your newest post first, at the top left of your profile. So the tile that belongs at the bottom right goes up first, and the top left one goes up last. The numbers on the tiles do this for you."],
      ["Why 3:4?", "Your profile grid shows every post as a 3:4 tile. Posts made in 3:4 show whole there, so the tiles line up into one picture. Square tiles work too, but the grid trims their sides."],
      ["Do pinned posts break the grid?", "Pinned posts sit at the start of your grid, before everything else, so they push the tiles out of line. Unpin them before you post the tiles, or plan around them."],
      ["Is there a gap between the tiles?", "Instagram leaves a thin line between posts on the profile grid. The tiles still read as one picture; bold photos with a clear subject work best."],
    ],
  },
];

export const splitToolBySlug = (slug: string) => SPLIT_TOOLS.find((t) => t.slug === slug)!;
