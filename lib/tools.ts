import type { FormatId, PostSize } from "@/types/post";

/**
 * One landing page per thing people search for ("meme generator", "movie poster maker"…), at `/{slug}`.
 * Each opens the editor on its template; the copy is what search engines index for that search.
 */
export interface Tool {
  slug: string;
  fmt: FormatId;
  /** Size the editor opens at; leave out to keep the visitor's last size. */
  size?: PostSize;
  /** The browser tab and search result title (the site name is added after it). Keep under ~55 characters. */
  title: string;
  /** Search result snippet, ~150 characters. */
  description: string;
  h1: string;
  lead: string;
  /** Button that opens the editor. */
  cta: string;
  /** Short name for links between tool pages. */
  name: string;
  steps: [string, string][];
  features: string[];
  faqs: [string, string][];
}

/** Answers that hold for every tool, added after each page's own questions. */
export const COMMON_FAQS: [string, string][] = [
  ["Is it really free?", "Yes. Every template, font and size is free, with no sign up and no watermark. Your page name only shows on the post if you turn it on."],
  [
    "Are my photos uploaded anywhere?",
    "No. Your photos and text stay in your browser and are saved on your device, so you can close the tab and pick up where you left off.",
  ],
  ["Does it work on my phone?", "Yes. It works in any phone browser, and you can add it to your home screen to use it like an app. Nothing to install."],
];

export const TOOLS: Tool[] = [
  {
    slug: "meme-generator",
    fmt: "meme",
    name: "Meme generator",
    title: "Free Meme Generator: no watermark, no sign up",
    description:
      "Make a meme online in seconds. Add your photo, type top and bottom text or a caption, pick a font and download it for Instagram. Free, no watermark.",
    h1: "Free meme generator",
    lead: "Add a photo, type your top and bottom text or a caption above it, and download a meme ready for Instagram, WhatsApp or X. No watermark, no account.",
    cta: "Make a meme",
    steps: [
      ["Add your photo", "Tap to pick a photo, drop one in, or paste it. Drag it to frame it and pinch or scroll to zoom."],
      ["Type the text", "Classic top and bottom text in bold white letters, or switch to a caption bar above or below the photo."],
      ["Download", "Save it as a sharp PNG at 4:5, square or story size."],
    ],
    features: [
      "Classic Impact-style text with an outline, or a clean caption bar",
      "21 fonts, plus color, outline and shadow for every line",
      "Color single words by wrapping them in *stars*",
      "Add stickers, more text and more photos anywhere",
      "Two-panel and demotivational layouts on the blank canvas",
    ],
    faqs: [
      ["How do I make a meme with my own picture?", "Open the meme maker, tap the photo box to choose your picture, then type your top and bottom text. Download when it looks right."],
      ["What font do memes use?", "Classic memes use Impact-style bold capitals with a black outline. The meme maker starts with that look, and you can switch to any of 21 fonts."],
      ["Can I put the text above the picture?", "Yes. Switch Meme style to Caption above for the white caption bar look, and choose whether it sits above or below the photo."],
    ],
  },
  {
    slug: "movie-scene-meme-generator",
    fmt: "scene",
    name: "Movie scene meme",
    title: "Movie Scene Meme Generator with subtitles",
    description:
      "Turn any movie still into a meme with letterbox bars and yellow or white subtitles, plus a caption on top. Free movie subtitle meme maker, no watermark.",
    h1: "Movie scene meme generator",
    lead: "Put a movie still between black letterbox bars, add a subtitle line in classic yellow or white, and an optional caption above. The cinema look, in seconds.",
    cta: "Make a movie scene meme",
    steps: [
      ["Add the still", "Pick a screenshot or still from the movie and drag it into place."],
      ["Write the subtitle", "Type the line of dialogue. It shows in subtitle style at the bottom of the frame."],
      ["Add a caption and download", "Type an optional caption above the still, then save it for your feed or story."],
    ],
    features: [
      "Letterbox bars for the widescreen movie look",
      "Yellow or white subtitles, with their own font and color",
      "An optional caption above, like the popular movie meme pages",
      "Works at 4:5, square and 9:16 story size",
    ],
    faqs: [
      ["How do I add subtitles to a movie screenshot?", "Open the movie scene template, add your screenshot, and type the line into the subtitle field. Tap the subtitle on the post to change its font or color."],
      ["Can I make the subtitles yellow?", "Yes. Choose yellow or white subtitles, or tap the subtitle for any color you like."],
    ],
  },
  {
    slug: "tweet-image-generator",
    fmt: "tweet",
    name: "Tweet image generator",
    title: "Tweet Image Generator: turn a post into an image",
    description:
      "Turn your tweet or X post into a clean image for Instagram. Type the text, add your name and photo, and download a screenshot-style post card. Free.",
    h1: "Tweet image generator",
    lead: "Write your post, add your name and profile picture, and get a clean screenshot-style card on a plain background, sized for Instagram.",
    cta: "Make a tweet image",
    steps: [
      ["Type the post", "Write the text of your post. Line breaks are kept."],
      ["Add who posted it", "Use your page's name, handle and picture, or type a name and handle for this post."],
      ["Download", "The image, time and counts are optional; leave them empty to hide them. Then save it."],
    ],
    features: [
      "Screenshot-style post card, without the clutter of a real screenshot",
      "An optional image inside the post, plus optional views, reposts, likes and bookmarks",
      "Light or dark card, on a background color you choose",
      "Sized for Instagram feed posts and stories",
    ],
    faqs: [
      ["How do I share a tweet on Instagram?", "Type or paste the post's text here, add the name and picture, and download the image. Then post it to your feed or story."],
      ["Can I use someone else's name?", "Only for posts they really wrote, credited to them. Don't make posts that put words in a real person's mouth."],
    ],
  },
  {
    slug: "quote-maker",
    fmt: "quote",
    name: "Quote maker",
    title: "Quote Maker: free quote posts for Instagram",
    description:
      "Make quote images for Instagram: a big quote with who said it, on a photo or a solid color. 21 fonts, 4:5, square and story sizes. Free, no sign up.",
    h1: "Quote maker for Instagram",
    lead: "Type a quote and who said it, set it on a photo or a plain color, and download a quote card that looks good on any feed.",
    cta: "Make a quote post",
    steps: [
      ["Type the quote", "Paste or write the quote, then add who said it."],
      ["Pick the background", "Use a photo, dimmed so the words stand out, or a plain color."],
      ["Style and download", "Choose a font and colors, then save the image."],
    ],
    features: [
      "Big, readable quote text with who said it",
      "Photo or plain color background",
      "Serif, script, bold and modern fonts",
      "Highlight words in your accent color",
    ],
    faqs: [
      ["What size should a quote post be on Instagram?", "4:5 (1080 × 1350) takes the most room in the feed. Use 9:16 (1080 × 1920) for stories."],
      ["Which fonts work best for quotes?", "Serif fonts like Playfair Display or DM Serif read as classic, and script fonts like Dancing Script feel personal. Try a few on the post."],
    ],
  },
  {
    slug: "comparison-meme-maker",
    fmt: "compare",
    name: "Comparison maker",
    title: "This vs That & Before and After Maker",
    description:
      "Put two photos side by side with a label on each: this vs that, before and after, expectation vs reality. Free comparison meme maker for Instagram.",
    h1: "This vs that, before and after",
    lead: "Two photos side by side, each with its own label. Made for this vs that, before and after, and expectation vs reality posts.",
    cta: "Make a comparison",
    steps: [
      ["Add two photos", "One for each side. Drag each to frame it."],
      ["Label each side", "Type a short label for each, like BEFORE and AFTER."],
      ["Download", "Save it at feed or story size."],
    ],
    features: ["Two photos side by side, each framed on its own", "A label on each side", "Works for memes, makeovers, movie remakes and product comparisons"],
    faqs: [
      ["How do I make a before and after picture?", "Add the before photo on one side and the after photo on the other, label them, and download."],
      ["Can I compare a movie and its remake?", "Yes. Add a still from each and label them with the titles or years."],
    ],
  },
  {
    slug: "movie-poster-maker",
    fmt: "poster",
    name: "Movie poster maker",
    title: "Movie Poster Maker: free and online",
    description:
      "Make your own movie poster online: big title, cast names, tagline, release date and the credits block. Use any photo. Free, no watermark.",
    h1: "Movie poster maker",
    lead: "Turn any photo into a movie poster with the cast names on top, a tagline, a big title, the release date and the credits block at the bottom.",
    cta: "Make a movie poster",
    steps: [
      ["Add the poster photo", "Pick a photo of you, your friends or anything else, and frame it."],
      ["Write the title and names", "Add the title, tagline, cast names and the release date."],
      ["Download", "Leave any extra empty to hide it, then save your poster."],
    ],
    features: [
      "The classic layout: cast names, tagline, title, date and credits",
      "Cinematic fonts like Bebas Neue, Anton and Cinzel",
      "Make one for a birthday, a trip, a friend or your own short film",
    ],
    faqs: [
      ["How do I make a fake movie poster of myself?", "Add your photo, type a title and your name as the star, and add a tagline and a release date. Download it to share."],
      ["What font is used on movie posters?", "Tall condensed fonts like Bebas Neue for titles, and a narrow font for the credits. Both are built in."],
    ],
  },
  {
    slug: "instagram-carousel-maker",
    fmt: "list",
    name: "Carousel maker",
    title: "Instagram Carousel Maker: free templates",
    description:
      "Make Instagram carousel posts: a cover slide and one slide per item, downloaded together as a zip. Movie lists, lessons and news stories. Free.",
    h1: "Instagram carousel maker",
    lead: "Build a swipeable carousel: a cover slide, then one slide per item. Download every slide at once, numbered in order and ready to post.",
    cta: "Make a carousel",
    steps: [
      ["Make the cover", "Pick the photos across the top and write the cover headline."],
      ["Add a slide per item", "Tap the slides under the post to fill in each one, with a photo, a title and a rating. + Add movie adds another."],
      ["Download them all", "Every slide downloads in one zip, named 01, 02, 03… so they upload in order."],
    ],
    features: [
      "Movie lists with a title logo or title text and a rating on each slide",
      "Lessons from a film, and news stories, as carousels too",
      "Every slide shares one look, so the carousel feels like a set",
      "One zip with all the slides, in order",
    ],
    faqs: [
      ["What size are Instagram carousel slides?", "Use 4:5 (1080 × 1350) for the most room in the feed. Every slide in a carousel has to be the same size, and this keeps them matched."],
      ["How many slides can a carousel have?", "Instagram allows up to 20. Add as many slides here as you need."],
    ],
  },
  {
    slug: "movie-news-post-maker",
    fmt: "headline",
    name: "News post maker",
    title: "Movie News Post Maker for Instagram",
    description:
      "Make cinema and movie news posts for Instagram: a bold headline on a photo, a BREAKING tag and a source line. Find trending news or paste a link.",
    h1: "Movie news post maker",
    lead: "A bold headline on a photo, a tag like BREAKING or EXCLUSIVE, and a source line, the way the big movie pages post news. Start from trending news or paste a link.",
    cta: "Make a news post",
    steps: [
      ["Pick the story", "Find trending movie news, paste a link to an article, or type your own headline."],
      ["Add the photo and tag", "Add a photo, a tag like BREAKING and a source line. Wrap words in *stars* to color them."],
      ["Download", "Add a clean photo slide after it if you like, and save both."],
    ],
    features: [
      "Bold headline layouts made for movie news pages",
      "Find trending news, or paste an article link to fill in the post with AI",
      "Color key words in your brand color",
      "News story carousels for longer stories",
    ],
    faqs: [
      ["How do I make a news post from an article?", "Paste the article's link. The headline and photo choices fill in for you to edit before you download."],
      ["Can I add my page's logo?", "Yes. Add your logo and page name once under My page, then turn on Show your page name on the post."],
    ],
  },
  {
    slug: "instagram-story-maker",
    fmt: "custom",
    size: "story",
    name: "Story maker",
    title: "Instagram Story Maker: free 9:16 templates",
    description:
      "Design Instagram stories at 1080 × 1920: add text, photos and stickers anywhere, or start from a ready layout. Free, online, no sign up.",
    h1: "Instagram story maker",
    lead: "A blank 9:16 canvas for your story: add text, photos and stickers anywhere, or start from a ready layout, then download at 1080 × 1920.",
    cta: "Make a story",
    steps: [
      ["Pick a layout", "Start blank or from a ready layout like a caption meme or a movie title card."],
      ["Add text, photos and stickers", "Tap + Text, + Photo or a sticker, and drag anything where you want it."],
      ["Download", "Save it at story size, ready to post."],
    ],
    features: [
      "Free placement: drag, resize and stack anything",
      "Every template also works at 9:16, not just the blank canvas",
      "21 fonts with outline, shadow and highlight effects",
    ],
    faqs: [
      ["What size is an Instagram story?", "1080 × 1920 pixels, a 9:16 ratio. Keep important text away from the top and bottom edges, where Instagram's buttons sit."],
      ["Can I make my memes in story size?", "Yes. Every template has a 9:16 option. Switch the size at the top of the editor."],
    ],
  },
];

export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug);
export const faqsOf = (t: Tool) => [...t.faqs, ...COMMON_FAQS];
/** The editor link a tool page's buttons open. */
export const editorHref = (t: Tool) => `/create?t=${t.fmt}${t.size ? `&size=${t.size}` : ""}`;
