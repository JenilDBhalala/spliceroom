import type { FormatId, PostSize } from "@/types/post";

export interface TemplateInfo {
  id: FormatId;
  name: string;
  blurb: string;
  /** One line on how to fill it in, shown above its fields. */
  howto: string;
}

export interface TemplateGroup {
  name: string;
  templates: TemplateInfo[];
}

/** The template picker, grouped the way people look for them. */
export const TEMPLATE_GROUPS: TemplateGroup[] = [
  {
    name: "Memes & fun",
    templates: [
      {
        id: "custom",
        name: "Blank canvas",
        blurb: "Anything you like: add text, photos and stickers anywhere, or start from a ready layout.",
        howto: "Tap any text or photo on the post to change it, and drag it to move it. Add more with + Text and + Photo.",
      },
      { id: "meme", name: "Meme", blurb: "Classic top and bottom text, or a caption bar above the photo.", howto: "Add your photo, then type the top and bottom text. Switch Meme style for a caption above or below the photo." },
      {
        id: "scene",
        name: "Subtitle meme",
        blurb: "A photo between black bars with subtitles, like a scene from a film, plus a caption above.",
        howto: "Add a photo or a still, type the subtitle line, and an optional caption above it.",
      },
      {
        id: "dialogue",
        name: "Photo dialogue",
        blurb: "Two to eight photos in one post, each with its own line: conversations, reactions and scene by scene jokes.",
        howto: "Add your photos, then type the line for each one. Use + Add photo for more, and switch to the grid when there are many.",
      },
      { id: "compare", name: "Comparison", blurb: "Two photos side by side: this vs that, expectation vs reality, before and after.", howto: "Add a photo and a label for each side. For three or more photos, use the Photo dialogue template." },
      { id: "tweet", name: "Tweet / X post", blurb: "A post card on a plain background, screenshot style.", howto: "Type the post text and who posted it. The photo and the counts are optional; leave them empty to hide them." },
    ],
  },
  {
    name: "Carousels",
    templates: [
      {
        id: "list",
        name: "Top list",
        blurb: "A cover, then one slide per pick with a rating: top 5s, favorites, rankings.",
        howto: "Start with the cover, then tap the slides under the post to fill in each pick. + Add slide adds another, or a slide from another template.",
      },
      {
        id: "lessons",
        name: "Tips & lessons",
        blurb: "A cover, then one slide per tip: lessons, how-tos and advice.",
        howto: "Start with the cover, then tap the slides under the post to write each tip. + Add slide adds another, or a slide from another template.",
      },
      { id: "news", name: "Story carousel", blurb: "A big headline cover, then slides that tell the story.", howto: "Write the cover headline, then tap the slides under the post to write each story slide." },
      { id: "timeline", name: "Timeline", blurb: "Your journey, a brand's story or a career, one photo row per year.", howto: "Give each row a year, a photo and a title." },
    ],
  },
  {
    name: "Posts",
    templates: [
      { id: "quote", name: "Quote", blurb: "A big quote with who said it, on a photo or a color.", howto: "Type the quote and who said it, then pick a photo or a plain color behind it." },
      {
        id: "headline",
        name: "Headline",
        blurb: "One photo with a bold headline: news, announcements and facts.",
        howto: "Add a photo and type the headline. Add a tag like NEW or BREAKING or a source line if you want. Wrap words in *stars* to color them.",
      },
      {
        id: "poster",
        name: "Movie-style poster",
        blurb: "Star in your own poster: names, tagline, big title and release date.",
        howto: "Add the poster photo, then the title, tagline and names. Leave any extra empty to hide it.",
      },
      {
        id: "follow",
        name: "Follow card",
        blurb: "Your page's card and a call to follow.",
        howto: "Write the headline. The card shows your page (picture, name and numbers), which you fill in once under My page.",
      },
    ],
  },
];

export const TEMPLATES = TEMPLATE_GROUPS.flatMap((g) => g.templates);
export const templateInfo = (id: FormatId) => TEMPLATES.find((t) => t.id === id)!;

/** Each size's outline in the size pickers, [width, height] in px. */
export const SIZE_ICONS: Record<PostSize, [number, number]> = { portrait: [10, 12.5], tall: [9.5, 12.7], square: [11, 11], story: [8, 14] };

export const SIZE_OPTIONS: { id: PostSize; label: string; hint: string }[] = [
  { id: "portrait", label: "4:5", hint: "Feed post · 1080 × 1350" },
  { id: "tall", label: "3:4", hint: "Grid fit · 1080 × 1440" },
  { id: "square", label: "1:1", hint: "Square post · 1080 × 1080" },
  { id: "story", label: "9:16", hint: "Story / reel · 1080 × 1920" },
];
