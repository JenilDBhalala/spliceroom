/**
 * Short how-to articles at `/guides/{slug}`, written for what people search before they need a tool
 * ("instagram post size", "how to make a meme"). Each ends by sending readers to the matching tools.
 */
export interface GuideSection {
  h2: string;
  paras?: string[];
  list?: string[];
  /** Numbered steps instead of bullets. */
  ordered?: boolean;
  table?: { head: string[]; rows: string[][] };
}

export interface Guide {
  slug: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  /** ISO date; shown on the page and given to search engines. Update it with the content. */
  updated: string;
  sections: GuideSection[];
  /** Tool pages to send readers to: [slug, button label]. */
  tools: [string, string][];
}

export const GUIDES: Guide[] = [
  {
    slug: "instagram-post-size",
    title: "Instagram Post Sizes 2026: feed, carousel, story",
    description:
      "Every Instagram size in pixels: feed posts (4:5 and 3:4), square, carousels, stories and reels, plus how the 3:4 profile grid crops your posts.",
    h1: "Instagram post sizes",
    lead: "The short answer: make feed posts and carousels 1080 × 1350 pixels (4:5), and stories and reels 1080 × 1920 (9:16). Here is every size, and why.",
    updated: "2026-12-05",
    sections: [
      {
        h2: "Every size at a glance",
        table: {
          head: ["Post", "Size in pixels", "Shape", "Good to know"],
          rows: [
            ["Feed post", "1080 × 1350", "4:5", "Takes the most room in the feed. The safest default."],
            ["Tall feed post", "1080 × 1440", "3:4", "Matches the profile grid tile exactly."],
            ["Square post", "1080 × 1080", "1:1", "The classic shape; smaller in the feed than 4:5."],
            ["Landscape post", "1080 × 566", "1.91:1", "The smallest in the feed. Rarely the best choice."],
            ["Carousel", "Same as the first slide", "4:5, 3:4 or 1:1", "Every slide takes the first slide's shape."],
            ["Story", "1080 × 1920", "9:16", "Fills the whole phone screen."],
            ["Reel", "1080 × 1920", "9:16", "The profile grid shows the middle of the cover."],
          ],
        },
      },
      {
        h2: "Which size should I use for feed posts?",
        paras: [
          "Use 1080 × 1350 (4:5). A taller post fills more of the screen as people scroll, so it gets more attention than a square one, and it is the size scheduling tools and Instagram feed ads work with.",
          "Instagram's profile grid now shows posts as 3:4 tiles, a little taller than square. A 4:5 post is trimmed slightly at the top and bottom in the grid, but shows in full in the feed. Keep headlines and faces away from the very top and bottom edges and they will look right in both places.",
        ],
      },
      {
        h2: "Carousel sizes",
        paras: [
          "Every slide in a carousel shows at the same shape: the first slide's. If the first slide is 4:5 and a later one is square, the later one is cropped. Make every slide the same size from the start.",
          "A carousel can hold up to 20 photos or videos. Name the files 01, 02, 03… so they stay in order when you pick them on your phone.",
        ],
      },
      {
        h2: "Story and reel sizes",
        paras: [
          "Stories and reels are 1080 × 1920 (9:16). The top of the screen shows your name and picture, and the bottom has the reply bar and buttons, so keep text and faces in the middle of the frame.",
        ],
      },
      {
        h2: "PNG or JPG?",
        paras: [
          "Both work. Instagram recompresses every upload, so a JPG looks the same once posted and is several times smaller to send. PNG keeps sharp edges perfectly, which helps text-heavy posts if you also share the file elsewhere.",
          "Making the image twice as big (2160 pixels wide) doesn't hurt: Instagram scales it down, and text stays crisp when people zoom in.",
        ],
      },
      {
        h2: "Make a post at the right size",
        paras: ["Every Spliceroom template comes in 4:5, 3:4, 1:1 and 9:16 at 1080 pixels wide, or twice that. Pick a size at the top of the editor and switch any time; the layout adapts."],
      },
    ],
    tools: [
      ["instagram-carousel-maker", "Make a carousel"],
      ["instagram-story-maker", "Make a story"],
      ["meme-generator", "Make a meme"],
    ],
  },
  {
    slug: "how-to-make-a-meme",
    title: "How to Make a Meme: on your phone, in a minute",
    description:
      "How to make a meme with your own photo: pick a format, write short text, choose the classic meme font and download it for Instagram, WhatsApp or X. Free.",
    h1: "How to make a meme",
    lead: "A good meme is a picture everyone recognizes the feeling of, plus a few words that make it yours. Here is how to make one on your phone or computer, for free.",
    updated: "2026-11-29",
    sections: [
      {
        h2: "Make a meme in four steps",
        ordered: true,
        list: [
          "Open the free meme generator. It works in your phone's browser; nothing to install.",
          "Add your photo: tap the photo box, or paste or drop a picture in. Drag it to frame it and pinch to zoom.",
          "Type the top and bottom text, or switch to a caption above the photo for the modern look.",
          "Download it, or on a phone tap Save to put it in your photos or share it straight to Instagram or WhatsApp.",
        ],
      },
      {
        h2: "Pick the right meme format",
        list: [
          "Top and bottom text: the classic. Bold white capitals with a black outline, over the photo.",
          "Caption above: a line of plain text in a white bar above the picture. Easier to read with longer jokes.",
          "Movie scene: a still between black letterbox bars with a subtitle line, for quotes and movie jokes.",
          "This vs that: two pictures side by side with a label each, for comparisons and before and after.",
          "Photo dialogue: two to eight pictures in one post with a line on each, for conversations and reactions.",
          "Tweet style: the joke as a post card, when the words are the whole joke.",
        ],
      },
      {
        h2: "Tips for memes people share",
        list: [
          "Keep it short. If the joke needs more than two lines, use a caption above instead of text on the photo.",
          "Make the text readable: white with a black outline works on any photo. Use a dark bar behind it on busy pictures.",
          "Use the classic font for classic memes. Bold condensed capitals like Anton read as a meme at a glance.",
          "Crop tight on the face or the moment. Small phone screens make details disappear.",
          "Make it for the place you post it: 4:5 for the Instagram feed, 9:16 for stories.",
        ],
      },
      {
        h2: "What font do memes use?",
        paras: [
          "Classic memes use Impact: bold, narrow capitals with a black outline. Anton and Bebas Neue give the same look and are free to use. Caption memes usually use a plain font like Arial or Helvetica, in black on white.",
        ],
      },
      {
        h2: "Which pictures can I use?",
        paras: [
          "Your own photos are always fine. For anything else, such as a movie still, use it for commentary or a joke rather than passing it off as yours, and credit the source when you can. Don't use a real person's photo to make them look like they said or did something they didn't.",
        ],
      },
    ],
    tools: [
      ["meme-generator", "Make a meme"],
      ["movie-scene-meme-generator", "Make a movie scene meme"],
      ["comparison-meme-maker", "Make a comparison"],
    ],
  },
  {
    slug: "best-fonts-for-instagram",
    title: "Best Fonts for Instagram Posts (2026): free picks",
    description:
      "The best free fonts for Instagram posts, memes and carousels: bold headline fonts, clean sans, elegant serifs, handwriting and a Hindi pick. All free to use.",
    h1: "Best fonts for Instagram posts",
    lead: "Most great posts use just two fonts: a bold one that stops the scroll and a simple one that's easy to read. Here are the best free picks for each job.",
    updated: "2026-12-05",
    sections: [
      {
        h2: "Quick picks",
        table: {
          head: ["Use it for", "Font", "Style", "Why it works"],
          rows: [
            ["Memes", "Anton, Bebas Neue", "Tall, bold", "The classic meme look, readable on any photo."],
            ["Headlines", "Montserrat, Bricolage", "Heavy, modern", "Big and punchy; stops the scroll."],
            ["Clean posts", "Inter, DM Sans, Outfit", "Simple sans", "Calm and readable at small sizes."],
            ["Elegant posts", "Playfair, Instrument Serif", "Serif", "Editorial and premium; great for quotes."],
            ["Retro", "Fraunces, Shrikhand", "70s, groovy", "Warm and nostalgic for food and lifestyle."],
            ["Handwritten", "Caveat, Dancing Script", "Script", "Personal notes and signatures."],
            ["Hindi + English", "Baloo 2", "Friendly", "Covers Devanagari and Latin in one font."],
          ],
        },
      },
      {
        h2: "How to pair fonts",
        paras: [
          "Pick one display font for the headline and one simple font for everything else. A bold sans like Montserrat with a clean sans like Inter always works; an elegant serif like Playfair with DM Sans feels premium.",
          "Avoid more than two fonts on one post, and never two scripts together.",
        ],
      },
      {
        h2: "Make text easy to read",
        list: [
          "Big enough: on a phone, body text should still be readable without zooming in.",
          "High contrast: white on dark or dark on light. On busy photos, add an outline, a shadow or a box behind the text.",
          "Short lines: a few words per line reads faster than one long sentence.",
          "Color one or two key words in your brand color instead of whole sentences.",
        ],
      },
      {
        h2: "Are these fonts free to use?",
        paras: [
          "Yes. All of them are open-source fonts under the SIL Open Font License, which allows personal and commercial use, including sponsored posts. In Spliceroom they're built in, so there's nothing to install.",
        ],
      },
    ],
    tools: [
      ["instagram-post-maker", "Try the fonts"],
      ["quote-maker", "Make a quote post"],
      ["meme-generator", "Make a meme"],
    ],
  },
  {
    slug: "how-to-make-an-instagram-carousel",
    title: "How to Make an Instagram Carousel (that people save)",
    description:
      "How to make an Instagram carousel: the right size, what to put on each slide, how many slides to use and carousel ideas that work. Free templates included.",
    h1: "How to make an Instagram carousel",
    lead: "A carousel is several slides in one post. Done well, it's the post people save and share. Here's how to make one, slide by slide.",
    updated: "2026-12-05",
    sections: [
      {
        h2: "Make a carousel in four steps",
        ordered: true,
        list: [
          "Choose a format: a top list, a tips carousel or a story carousel. Each one starts filled in.",
          "Write a cover that promises something specific, like 5 tips to sleep better.",
          "Put one idea on each slide: a short title and a sentence or two.",
          "Save every slide at once. They come out numbered in order, so they upload in the right sequence.",
        ],
      },
      {
        h2: "What to put on each slide",
        list: [
          "Slide 1, the cover: the hook. Big text, few words, a clear promise.",
          "The middle slides: one idea each, with the same layout on every slide so it feels like a set.",
          "The last slide: a summary or a call to action, like follow for more or save this for later.",
        ],
      },
      {
        h2: "The right size",
        paras: [
          "Use 1080 × 1350 (4:5) for every slide. The first slide sets the shape for the whole carousel, so keep them all the same. A carousel can hold up to 20 slides.",
        ],
      },
      {
        h2: "Carousel ideas that work",
        list: [
          "Tips and how-tos people want to keep.",
          "Top lists and rankings people argue about in the comments.",
          "Myth vs fact, to clear up something your audience gets wrong.",
          "Before and after, to show a result.",
          "A story in slides: a milestone, a launch or behind the scenes.",
        ],
      },
    ],
    tools: [
      ["instagram-carousel-maker", "Make a carousel"],
      ["tips-carousel-maker", "Make a tips carousel"],
      ["top-10-list-maker", "Make a top list"],
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
