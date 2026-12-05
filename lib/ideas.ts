import type { FormatId, PostSize } from "@/types/post";

/**
 * Ready-made example posts, grouped by the kind of page that posts them. This file is the list
 * (safe to read on the server, for the /ideas pages); the posts themselves are built in the
 * browser by `lib/ideaPosts.ts`. All words are our own: formats inspired by what pages post,
 * never copied from a real page.
 */
export interface IdeaCategory {
  slug: string;
  name: string;
  /** Page title and h1 for /ideas/{slug}. */
  title: string;
  h1: string;
  description: string;
  lead: string;
}

export interface Idea {
  id: string;
  category: string;
  /** What the post is, as a page would describe it ("5-tip carousel"). */
  title: string;
  fmt: FormatId;
  size?: PostSize;
}

export const IDEA_CATEGORIES: IdeaCategory[] = [
  {
    slug: "meme-page-post-ideas",
    name: "Meme pages",
    title: "Meme Page Post Ideas: free templates for Instagram",
    h1: "Meme page post ideas",
    description: "Ready-made meme posts for Instagram meme pages: relatable memes, born to / forced to, POV subtitle memes and hot takes. Edit the words and post. Free.",
    lead: "Relatable memes, born to / forced to, POV subtitle memes and hot takes. Open one, change the words, and it's yours.",
  },
  {
    slug: "fitness-instagram-post-ideas",
    name: "Fitness & health",
    title: "Fitness Instagram Post Ideas: free templates",
    h1: "Fitness Instagram post ideas",
    description: "Fitness post templates for coaches, gyms and creators: tip carousels, transformations, myth vs fact and motivation posts. Free, no watermark.",
    lead: "Tip carousels people save, transformations, myth vs fact and motivation posts for coaches, gyms and fitness creators.",
  },
  {
    slug: "cafe-restaurant-instagram-post-ideas",
    name: "Food & cafés",
    title: "Café & Restaurant Instagram Post Ideas: free templates",
    h1: "Café & restaurant post ideas",
    description: "Instagram post templates for cafés, restaurants and home bakers: new menu, top dishes, reviews, opening hours and behind the scenes. Free.",
    lead: "New menu posts, your most-ordered dishes, reviews, opening hours and behind the scenes, for cafés, restaurants and home bakers.",
  },
  {
    slug: "small-business-instagram-post-ideas",
    name: "Shops & business",
    title: "Small Business Instagram Post Ideas: free templates",
    h1: "Small business post ideas",
    description: "Instagram post templates for shops and small businesses: sales, launches, customer reviews, FAQs and giveaways. Free, no watermark.",
    lead: "Sales, launches, customer reviews, FAQs and giveaways: the posts every shop needs, ready to fill in.",
  },
  {
    slug: "travel-instagram-post-ideas",
    name: "Travel",
    title: "Travel Instagram Post Ideas: free templates",
    h1: "Travel post ideas",
    description: "Instagram post templates for travel pages and trips: top places lists, trip timelines, packing tips, expectation vs reality and trip posters. Free.",
    lead: "Top places lists, trip timelines, packing tips, expectation vs reality and a poster for the trip everyone will remember.",
  },
  {
    slug: "money-finance-instagram-post-ideas",
    name: "Money & finance",
    title: "Personal Finance Instagram Post Ideas: free templates",
    h1: "Money & finance post ideas",
    description: "Instagram post templates for personal finance pages: money myths, saving habits, budget breakdowns, money tips and quotes. Free, no watermark.",
    lead: "Money myths, saving habits, budget breakdowns and quick tips: the posts finance pages get saved for.",
  },
  {
    slug: "ai-tech-instagram-post-ideas",
    name: "AI & tech",
    title: "AI & Tech Instagram Post Ideas: free templates",
    h1: "AI & tech post ideas",
    description: "Instagram post templates for AI and tech pages: tool lists, how-to carousels, hot takes, quick tips and memes. Free, no sign up.",
    lead: "Tool lists, how-to carousels, hot takes and quick tips for AI and tech pages.",
  },
  {
    slug: "beauty-fashion-instagram-post-ideas",
    name: "Beauty & fashion",
    title: "Beauty & Fashion Instagram Post Ideas: free templates",
    h1: "Beauty & fashion post ideas",
    description: "Instagram post templates for beauty and fashion pages: this or that, routines, wardrobe lists, before and after, and style quotes. Free.",
    lead: "This or that, routines, wardrobe lists, before and after, and style quotes for beauty and fashion pages.",
  },
  {
    slug: "real-estate-instagram-post-ideas",
    name: "Real estate",
    title: "Real Estate Instagram Post Ideas: free templates",
    h1: "Real estate post ideas",
    description: "Instagram post templates for real estate agents: just listed, just sold, open house, first-time buyer tips and renovation before and after. Free.",
    lead: "Just listed, just sold, open house, buyer tips and before and after: the posts every agent needs.",
  },
  {
    slug: "coach-education-instagram-post-ideas",
    name: "Coaches & mindset",
    title: "Coach & Education Instagram Post Ideas: free templates",
    h1: "Coach, education & mindset post ideas",
    description: "Instagram post templates for coaches, teachers and mindset pages: lessons, myth vs fact, affirmations, checklists and reminders. Free.",
    lead: "Lessons, myth vs fact, affirmations, checklists and gentle reminders for coaches, teachers and mindset pages.",
  },
  {
    slug: "creator-personal-brand-post-ideas",
    name: "Creators",
    title: "Creator & Personal Brand Post Ideas: free templates",
    h1: "Creator & personal brand post ideas",
    description: "Instagram post templates for creators: introduce yourself, milestones, your journey, series covers and honest takes. Free, no watermark.",
    lead: "Introduce yourself, celebrate milestones, tell your story and start a series: posts that build a personal brand.",
  },
  {
    slug: "movie-tv-page-post-ideas",
    name: "Movies & TV",
    title: "Movie & TV Page Post Ideas: free Instagram templates",
    h1: "Movie & TV page post ideas",
    description: "Instagram post templates for movie and TV pages: ranked lists, subtitle memes, fan posters, trailer news and book vs show. Free, no watermark.",
    lead: "Ranked lists, subtitle memes, fan posters, trailer news and book vs show, for cinema, TV and streaming pages.",
  },
  {
    slug: "sports-page-post-ideas",
    name: "Sports",
    title: "Sports Page Post Ideas: free Instagram templates",
    h1: "Sports page post ideas",
    description: "Instagram post templates for cricket, football and sports fan pages: top moments, match memes, matchday posters, team news and GOAT debates. Free.",
    lead: "Top moments, match memes, matchday posters, team news and GOAT debates, for cricket, football and every other sport.",
  },
];

export const IDEAS: Idea[] = [
  // Meme pages
  { id: "meme-sleep-early", category: "meme-page-post-ideas", title: "Relatable meme", fmt: "meme" },
  { id: "meme-born-to", category: "meme-page-post-ideas", title: "Born to / forced to", fmt: "compare" },
  { id: "meme-pov-episode", category: "meme-page-post-ideas", title: "POV subtitle meme", fmt: "scene" },
  { id: "meme-hot-take", category: "meme-page-post-ideas", title: "Unpopular opinion", fmt: "tweet" },
  { id: "meme-monday", category: "meme-page-post-ideas", title: "Monday mood", fmt: "meme" },
  // Fitness
  { id: "fitness-squat-tips", category: "fitness-instagram-post-ideas", title: "5-tip carousel", fmt: "lessons" },
  { id: "fitness-transformation", category: "fitness-instagram-post-ideas", title: "Transformation", fmt: "compare" },
  { id: "fitness-gym-myths", category: "fitness-instagram-post-ideas", title: "Myth vs fact carousel", fmt: "news" },
  { id: "fitness-protein-snacks", category: "fitness-instagram-post-ideas", title: "Top 3 list", fmt: "list" },
  { id: "fitness-consistent", category: "fitness-instagram-post-ideas", title: "Motivation quote", fmt: "quote" },
  // Food & cafés
  { id: "food-new-menu", category: "cafe-restaurant-instagram-post-ideas", title: "New menu announcement", fmt: "headline" },
  { id: "food-top-dishes", category: "cafe-restaurant-instagram-post-ideas", title: "Most-ordered dishes", fmt: "list" },
  { id: "food-review", category: "cafe-restaurant-instagram-post-ideas", title: "Customer review", fmt: "quote" },
  { id: "food-open-hours", category: "cafe-restaurant-instagram-post-ideas", title: "Opening hours", fmt: "custom" },
  { id: "food-sourdough", category: "cafe-restaurant-instagram-post-ideas", title: "Behind the scenes", fmt: "news" },
  // Shops
  { id: "shop-weekend-sale", category: "small-business-instagram-post-ideas", title: "Sale announcement", fmt: "headline" },
  { id: "shop-review", category: "small-business-instagram-post-ideas", title: "Customer review", fmt: "tweet" },
  { id: "shop-faq", category: "small-business-instagram-post-ideas", title: "FAQ carousel", fmt: "lessons" },
  { id: "shop-giveaway", category: "small-business-instagram-post-ideas", title: "Giveaway", fmt: "news" },
  { id: "shop-launch-poster", category: "small-business-instagram-post-ideas", title: "Product launch poster", fmt: "poster" },
  // Travel
  { id: "travel-top-beaches", category: "travel-instagram-post-ideas", title: "Top places list", fmt: "list" },
  { id: "travel-trip-days", category: "travel-instagram-post-ideas", title: "Trip day by day", fmt: "timeline" },
  { id: "travel-packing", category: "travel-instagram-post-ideas", title: "Packing tips carousel", fmt: "lessons" },
  { id: "travel-expectation", category: "travel-instagram-post-ideas", title: "Expectation vs reality", fmt: "compare" },
  { id: "travel-poster", category: "travel-instagram-post-ideas", title: "Trip poster", fmt: "poster" },
  // Money
  { id: "money-myths", category: "money-finance-instagram-post-ideas", title: "Money myths carousel", fmt: "news" },
  { id: "money-habits", category: "money-finance-instagram-post-ideas", title: "Saving habits carousel", fmt: "lessons" },
  { id: "money-503020", category: "money-finance-instagram-post-ideas", title: "Budget breakdown", fmt: "list" },
  { id: "money-daily", category: "money-finance-instagram-post-ideas", title: "Money fact", fmt: "headline" },
  { id: "money-quote", category: "money-finance-instagram-post-ideas", title: "Money quote", fmt: "quote" },
  // AI & tech
  { id: "ai-tools", category: "ai-tech-instagram-post-ideas", title: "AI tools list", fmt: "list" },
  { id: "ai-prompts", category: "ai-tech-instagram-post-ideas", title: "How-to carousel", fmt: "lessons" },
  { id: "ai-hot-take", category: "ai-tech-instagram-post-ideas", title: "Hot take", fmt: "tweet" },
  { id: "ai-phone-tip", category: "ai-tech-instagram-post-ideas", title: "Quick tip", fmt: "headline" },
  { id: "ai-meme", category: "ai-tech-instagram-post-ideas", title: "What I asked vs what I got", fmt: "compare" },
  // Beauty & fashion
  { id: "beauty-this-or-that", category: "beauty-fashion-instagram-post-ideas", title: "This or that", fmt: "compare" },
  { id: "beauty-routine", category: "beauty-fashion-instagram-post-ideas", title: "Routine carousel", fmt: "lessons" },
  { id: "beauty-basics", category: "beauty-fashion-instagram-post-ideas", title: "Wardrobe basics list", fmt: "list" },
  { id: "beauty-restyle", category: "beauty-fashion-instagram-post-ideas", title: "Before and after", fmt: "compare" },
  { id: "beauty-quote", category: "beauty-fashion-instagram-post-ideas", title: "Style quote", fmt: "quote" },
  // Real estate
  { id: "re-just-listed", category: "real-estate-instagram-post-ideas", title: "Just listed", fmt: "headline" },
  { id: "re-just-sold", category: "real-estate-instagram-post-ideas", title: "Just sold", fmt: "headline" },
  { id: "re-open-house", category: "real-estate-instagram-post-ideas", title: "Open house", fmt: "custom" },
  { id: "re-buyer-tips", category: "real-estate-instagram-post-ideas", title: "First-time buyer tips", fmt: "lessons" },
  { id: "re-makeover", category: "real-estate-instagram-post-ideas", title: "Renovation before and after", fmt: "compare" },
  // Coaches & mindset
  { id: "coach-journaling", category: "coach-education-instagram-post-ideas", title: "Lessons carousel", fmt: "lessons" },
  { id: "coach-study-myths", category: "coach-education-instagram-post-ideas", title: "Myth vs fact carousel", fmt: "news" },
  { id: "coach-affirmation", category: "coach-education-instagram-post-ideas", title: "Daily affirmation", fmt: "quote" },
  { id: "coach-rest", category: "coach-education-instagram-post-ideas", title: "Gentle reminder", fmt: "tweet" },
  { id: "coach-sunday-reset", category: "coach-education-instagram-post-ideas", title: "Checklist", fmt: "list" },
  // Creators
  { id: "creator-intro", category: "creator-personal-brand-post-ideas", title: "Introduce yourself", fmt: "custom" },
  { id: "creator-one-year", category: "creator-personal-brand-post-ideas", title: "Milestone carousel", fmt: "news" },
  { id: "creator-journey", category: "creator-personal-brand-post-ideas", title: "My journey", fmt: "timeline" },
  { id: "creator-series", category: "creator-personal-brand-post-ideas", title: "Series cover", fmt: "custom" },
  { id: "creator-honest", category: "creator-personal-brand-post-ideas", title: "Honest take", fmt: "tweet" },
  { id: "creator-follow", category: "creator-personal-brand-post-ideas", title: "Follow card", fmt: "follow" },
  // Movies & TV
  { id: "movies-top-3", category: "movie-tv-page-post-ideas", title: "Top 3 movies", fmt: "list" },
  { id: "movies-plot-twist", category: "movie-tv-page-post-ideas", title: "Plot twist meme", fmt: "scene" },
  { id: "movies-night-poster", category: "movie-tv-page-post-ideas", title: "Movie night poster", fmt: "poster" },
  { id: "movies-trailer", category: "movie-tv-page-post-ideas", title: "Trailer news", fmt: "headline" },
  { id: "movies-book-vs-show", category: "movie-tv-page-post-ideas", title: "Book vs show", fmt: "compare" },
  // Sports
  { id: "sports-last-over", category: "sports-page-post-ideas", title: "Top moments", fmt: "list" },
  { id: "sports-last-ball", category: "sports-page-post-ideas", title: "POV match meme", fmt: "scene" },
  { id: "sports-matchday", category: "sports-page-post-ideas", title: "Matchday poster", fmt: "poster" },
  { id: "sports-captain-news", category: "sports-page-post-ideas", title: "Team news", fmt: "headline" },
  { id: "sports-goat", category: "sports-page-post-ideas", title: "GOAT debate", fmt: "compare" },
];

export const ideaById = (id: string) => IDEAS.find((i) => i.id === id);
export const ideasIn = (category: string) => IDEAS.filter((i) => i.category === category);
export const categoryBySlug = (slug: string) => IDEA_CATEGORIES.find((c) => c.slug === slug);
/** The editor link that opens an idea. */
export const ideaHref = (id: string) => `/create?idea=${id}`;
