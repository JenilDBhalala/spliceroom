import type { FormatId, Posts } from "@/types/post";
import { backdrop } from "@/lib/backdrops";
import { ideaById } from "@/lib/ideas";
import { defaultPosts, lesson, listItem, row, story, textLayer, useEditor } from "@/lib/store";

/**
 * The example posts behind `lib/ideas.ts`, each built over its template's sample.
 * Browser only: the backdrops are drawn on a canvas.
 */
type Builders = { [K in keyof Posts]: (base: Posts[K]) => Posts[K] };
type Build = { [K in keyof Posts]: { fmt: K; make: Builders[K] } }[keyof Posts];
const make = <K extends keyof Posts>(fmt: K, fn: Builders[K]): Build => ({ fmt, make: fn }) as Build;

// Backdrop palettes: one per mood, so a category's examples look like they belong together.
const PURPLE = () => backdrop("#3b2a6b", "#120d24", "#a78bfa");
const TEAL = () => backdrop("#0f4c4a", "#08181a", "#5eead4");
const NIGHT = () => backdrop("#1e293b", "#05070d", "#93c5fd");
const EMBER = () => backdrop("#7c2d12", "#1c0a05", "#fdba74");
const FOREST = () => backdrop("#14532d", "#04130a", "#86efac");
const STEEL = () => backdrop("#334155", "#0b1120", "#e2e8f0");
const CREAM = () => backdrop("#a16207", "#2b1704", "#fde68a");
const ROSE = () => backdrop("#9d174d", "#1f0712", "#f9a8d4");
const OCEAN = () => backdrop("#1e3a8a", "#060b1f", "#7dd3fc");

const BUILDERS: Record<string, Build> = {
  /* ---------- meme pages ---------- */
  "meme-sleep-early": make("meme", (p) => ({ ...p, mode: "classic", img: PURPLE(), top: "Me: I'll sleep early tonight", bottom: "Also me at *2:47 AM*" })),
  "meme-born-to": make("compare", (p) => ({
    ...p,
    headline: "Be honest, which one is *you*?",
    left: TEAL(),
    right: NIGHT(),
    leftLabel: "Born to chill",
    rightLabel: "Forced to work",
  })),
  "meme-pov-episode": make("scene", (p) => ({
    ...p,
    img: NIGHT(),
    caption: "POV: you said \"one more episode\" four episodes ago",
    subtitle: "This is fine. Everything is fine.",
  })),
  "meme-hot-take": make("tweet", (p) => ({ ...p, showImage: false, text: "Unpopular opinion: the best part of any trip is *planning it* at midnight." })),
  "meme-monday": make("meme", (p) => ({ ...p, mode: "classic", img: STEEL(), top: "Monday 9 AM: new week, new me", bottom: "Monday 9:05 AM: *same me*" })),

  /* ---------- fitness ---------- */
  "fitness-squat-tips": make("lessons", (p) => ({
    ...p,
    img: FOREST(),
    kicker: "5 tips to fix",
    title: "Your *squat form*",
    numbers: "large",
    follow: false,
    lessons: [
      ["Feet shoulder-width apart", "Toes turned out slightly. *A stable base* comes before any weight."],
      ["Push your knees out", "Knees follow your toes. Letting them cave in is the most common mistake."],
      ["Keep your chest up", "Look slightly ahead, not down. *A proud chest* keeps your back safe."],
      ["Sit back, then down", "Like sitting into a chair behind you. Your weight stays on your heels."],
      ["Go only as low as you control", "Depth comes with mobility. *Control beats depth* every time."],
    ].map(([title, text], i) => ({ ...lesson(`tip ${i + 1}`, title, text), img: i % 2 ? TEAL() : FOREST() })),
  })),
  "fitness-transformation": make("compare", (p) => ({
    ...p,
    headline: "*12 weeks* of showing up",
    left: STEEL(),
    right: FOREST(),
    leftLabel: "Day 1",
    rightLabel: "Week 12",
    vs: false,
  })),
  "fitness-gym-myths": make("news", (p) => ({
    ...p,
    img: FOREST(),
    insetOn: false,
    text: "3 gym myths\nyou still\nbelieve",
    follow: false,
    stories: [
      "MYTH: lifting makes you bulky.\n\nFACT: building muscle takes *years of training* and eating for it. Weights make you strong first.",
      "MYTH: you need to train every day.\n\nFACT: muscles grow while you *rest*. Three or four good sessions a week is plenty to start.",
      "MYTH: sweat means a better workout.\n\nFACT: sweat is how you cool down. *Progress* is the better sign: more reps, more weight, better form.",
    ].map((text, i) => ({ ...story(`myth ${i + 1}`, text), img: i % 2 ? TEAL() : FOREST() })),
  })),
  "fitness-protein-snacks": make("list", (p) => ({
    ...p,
    text: "Top 3 *high-protein* snacks",
    panels: [FOREST(), TEAL(), STEEL()],
    ratingKind: "text",
    items: [
      { title: "Greek yogurt", rating: "≈ 10 g per 100 g", meta: "Add berries" },
      { title: "BOILED EGGS", rating: "≈ 6 g per egg", meta: "Make a batch on Sunday", font: "Bebas Neue" as const },
      { title: "Roasted chickpeas", rating: "≈ 6 g per 30 g", meta: "Crunchy and cheap" },
    ].map((it, i) => ({ ...listItem(`snack ${i + 1}`, it), img: [FOREST, TEAL, STEEL][i]() })),
  })),
  "fitness-consistent": make("quote", (p) => ({
    ...p,
    usePhoto: false,
    background: "#0c1f14",
    quote: "You don't have to be extreme. You just have to be *consistent*.",
    author: "Coach's note",
    source: "",
  })),

  /* ---------- food & cafés ---------- */
  "food-new-menu": make("headline", (p) => ({
    ...p,
    img: EMBER(),
    clean: false,
    tag: "NEW",
    text: "Our *summer menu* is here: five new dishes and an iced matcha you'll dream about.",
  })),
  "food-top-dishes": make("list", (p) => ({
    ...p,
    text: "Our 3 *most ordered* dishes",
    panels: [EMBER(), CREAM(), ROSE()],
    ratingKind: "stars",
    items: [
      { title: "Truffle fries", rating: "4.9", meta: "On the menu since day one" },
      { title: "BUTTER CHICKEN BOWL", rating: "4.8", meta: "Comes with garlic naan", font: "Bebas Neue" as const },
      { title: "Iced matcha latte", rating: "4.7", meta: "Oat milk, no extra charge" },
    ].map((it, i) => ({ ...listItem(`dish ${i + 1}`, it), img: [EMBER, CREAM, ROSE][i]() })),
  })),
  "food-review": make("quote", (p) => ({
    ...p,
    usePhoto: false,
    background: "#24150c",
    quote: "Best brunch in town. The pancakes are *unreal* and the staff remembered my order.",
    author: "Priya, Google review",
    source: "★★★★★",
  })),
  "food-open-hours": make("custom", (p) => ({
    ...p,
    bg: "gradient",
    gradient: ["#7c2d12", "#1c0a05"],
    layers: [
      textLayer({ y: 0.2, text: "We're open", font: "Pacifico", size: 150, caps: false, effect: "none", color: "#fde68a" }),
      textLayer({ y: 0.42, text: "Mon – Fri", font: "Oswald", size: 54, effect: "none" }),
      textLayer({ y: 0.5, text: "8 AM – 10 PM", font: "Anton", size: 110, effect: "none" }),
      textLayer({ y: 0.64, text: "Sat – Sun", font: "Oswald", size: 54, effect: "none" }),
      textLayer({ y: 0.72, text: "9 AM – 11 PM", font: "Anton", size: 110, effect: "none" }),
      textLayer({ y: 0.88, text: "Walk-ins welcome · Free Wi-Fi", font: "Archivo", size: 40, caps: false, effect: "none", color: "#fed7aa" }),
    ],
  })),
  "food-sourdough": make("news", (p) => ({
    ...p,
    img: CREAM(),
    insetOn: false,
    text: "How we make\nour sourdough\nevery morning",
    follow: false,
    stories: [
      "*4:30 AM.* The starter gets fed while the city is still asleep.",
      "Every loaf is shaped by hand and rests for *18 hours* before it meets the oven.",
      "Out at 7 AM, usually gone by noon. *Come early* or pre-order in our DMs.",
    ].map((text, i) => ({ ...story(`step ${i + 1}`, text), img: i % 2 ? EMBER() : CREAM() })),
  })),

  /* ---------- shops ---------- */
  "shop-weekend-sale": make("headline", (p) => ({
    ...p,
    img: ROSE(),
    clean: false,
    tag: "SALE",
    text: "*30% off* everything this weekend only. Use code WEEKEND30 at checkout.",
  })),
  "shop-review": make("tweet", (p) => ({
    ...p,
    useBrand: false,
    name: "Aisha K.",
    handle: "aisha.k",
    verified: false,
    showImage: false,
    text: "Ordered on Monday, it arrived Wednesday, and the packaging was *so cute*. Already ordering for my sister.",
  })),
  "shop-faq": make("lessons", (p) => ({
    ...p,
    img: OCEAN(),
    kicker: "Your questions,",
    title: "*answered*",
    numbers: "off",
    follow: false,
    lessons: [
      ["Do you ship everywhere?", "Yes. Orders ship within *1–2 working days*, with tracking on every parcel."],
      ["Can I return something?", "Within 14 days, unused and in its packaging. *Message us* and we'll sort it."],
      ["Is everything handmade?", "Every piece is made in small batches, so *no two are exactly alike*."],
      ["Do you take custom orders?", "We love them. Send us a DM with what you have in mind."],
    ].map(([title, text], i) => ({ ...lesson(`faq ${i + 1}`, title, text), img: i % 2 ? STEEL() : OCEAN() })),
  })),
  "shop-giveaway": make("news", (p) => ({
    ...p,
    img: ROSE(),
    insetOn: false,
    text: "Giveaway\ntime",
    follow: false,
    stories: [
      "How to enter:\n\n1. Follow this page\n2. Like this post\n3. *Tag two friends* in the comments",
      "One winner gets our *best-selling gift box*. Winner announced Sunday in our stories. Good luck!",
    ].map((text, i) => ({ ...story(`giveaway ${i + 1}`, text), img: i % 2 ? PURPLE() : ROSE() })),
  })),
  "shop-launch-poster": make("poster", (p) => ({
    ...p,
    img: OCEAN(),
    top: "Introducing",
    tagline: "Built for *every* escape.",
    title: "The Weekender",
    date: "Launching this Friday",
    credits: "Handmade in small batches water resistant canvas lifetime stitching guarantee first 50 orders ship free",
  })),

  /* ---------- travel ---------- */
  "travel-top-beaches": make("list", (p) => ({
    ...p,
    text: "Top 3 *hidden beaches* worth the drive",
    panels: [OCEAN(), TEAL(), CREAM()],
    ratingKind: "stars",
    items: [
      { title: "The secret cove", rating: "4.9", meta: "A 20-minute walk from the road" },
      { title: "SUNSET BAY", rating: "4.7", meta: "Go after 5 PM", font: "Bebas Neue" as const },
      { title: "Pine Point", rating: "4.5", meta: "Bring snacks, there are no shops" },
    ].map((it, i) => ({ ...listItem(`beach ${i + 1}`, it), img: [OCEAN, TEAL, CREAM][i]() })),
  })),
  "travel-trip-days": make("timeline", (p) => ({
    ...p,
    rows: [
      ["Landed and got lost", "Day 1"],
      ["Sunrise hike", "Day 2"],
      ["Street food night", "Day 3"],
      ["One last swim", "Day 4"],
    ].map(([title, year], i) => ({ ...row(`day ${i + 1}`, title, year), img: [OCEAN, FOREST, EMBER, TEAL][i]() })),
  })),
  "travel-packing": make("lessons", (p) => ({
    ...p,
    img: TEAL(),
    kicker: "Pack light:",
    title: "*5 rules* I travel by",
    numbers: "large",
    follow: false,
    lessons: [
      ["Roll, don't fold", "Rolled clothes take less space and *wrinkle less*."],
      ["Three pairs of shoes, max", "One to walk in, one to dress up, one for water. That's it."],
      ["Plan outfits, not items", "Every top should work with *every bottom* you bring."],
      ["Decant your toiletries", "Small bottles save space and keep security lines easy."],
      ["Leave room to come home", "Pack 80% full. *Souvenirs* need space too."],
    ].map(([title, text], i) => ({ ...lesson(`rule ${i + 1}`, title, text), img: i % 2 ? OCEAN() : TEAL() })),
  })),
  "travel-expectation": make("compare", (p) => ({
    ...p,
    headline: "Travel: *expectation* vs reality",
    left: OCEAN(),
    right: STEEL(),
    leftLabel: "The plan",
    rightLabel: "The airport",
  })),
  "travel-poster": make("poster", (p) => ({
    ...p,
    img: FOREST(),
    top: "A long weekend with the gang",
    tagline: "No signal. *No problem.*",
    title: "Into the Hills",
    date: "This long weekend",
    credits: "A group chat production four friends one rented car too many snacks directed by whoever booked the stay",
  })),

  /* ---------- money ---------- */
  "money-myths": make("news", (p) => ({
    ...p,
    img: FOREST(),
    insetOn: false,
    text: "3 money myths\nthat keep you\nbroke",
    follow: false,
    stories: [
      "MYTH: you need a lot of money to start investing.\n\nFACT: many platforms let you start small. *Starting early* matters more than starting big.",
      "MYTH: a budget means no fun.\n\nFACT: a good budget *plans* for fun, so you can enjoy it without guilt.",
      "MYTH: credit cards are always bad.\n\nFACT: paying the full balance on time avoids interest and *builds your credit history*.",
    ].map((text, i) => ({ ...story(`myth ${i + 1}`, text), img: i % 2 ? TEAL() : FOREST() })),
  })),
  "money-habits": make("lessons", (p) => ({
    ...p,
    img: FOREST(),
    style: { ...p.style, font: "Outfit" },
    kicker: "5 habits that",
    title: "*Grow your savings*",
    numbers: "large",
    follow: false,
    lessons: [
      ["Pay yourself first", "Move money to savings *on payday*, before you spend a single rupee."],
      ["Use the 24-hour rule", "Want something you didn't plan for? Wait a day. *Most urges pass.*"],
      ["Track one month", "Write down every expense for 30 days. The leaks show up fast."],
      ["Build a cushion", "Aim for a few months of expenses saved for emergencies, *a little at a time*."],
      ["Audit your subscriptions", "Cancel anything you haven't used in a month."],
    ].map(([title, text], i) => ({ ...lesson(`habit ${i + 1}`, title, text), img: i % 2 ? TEAL() : FOREST() })),
  })),
  "money-503020": make("list", (p) => ({
    ...p,
    text: "The *50/30/20* budget, simply",
    panels: [STEEL(), TEAL(), FOREST()],
    ratingKind: "text",
    items: [
      { title: "Needs", rating: "50%", meta: "Rent, food, bills, transport" },
      { title: "WANTS", rating: "30%", meta: "Eating out, shopping, trips", font: "Bebas Neue" as const },
      { title: "Savings", rating: "20%", meta: "Emergency fund and investing" },
    ].map((it, i) => ({ ...listItem(`part ${i + 1}`, it), img: [STEEL, TEAL, FOREST][i]() })),
  })),
  "money-daily": make("headline", (p) => ({
    ...p,
    img: FOREST(),
    clean: false,
    tag: "MONEY TIP",
    text: "Saving *₹100 a day* adds up to ₹36,500 a year.",
  })),
  "money-quote": make("quote", (p) => ({
    ...p,
    usePhoto: false,
    background: "#0b1f17",
    quote: "Small amounts saved *every single month* beat the big plan you never start.",
    author: "Money note",
    source: "",
  })),

  /* ---------- AI & tech ---------- */
  "ai-tools": make("list", (p) => ({
    ...p,
    text: "3 kinds of *AI tools* that save me hours",
    panels: [NIGHT(), PURPLE(), TEAL()],
    ratingKind: "stars",
    items: [
      { title: "A meeting note taker", rating: "4.8", meta: "Summaries and action items, done" },
      { title: "AN IMAGE EDITOR", rating: "4.6", meta: "Clean backgrounds in seconds", font: "Bebas Neue" as const },
      { title: "A writing assistant", rating: "4.4", meta: "First drafts, never final ones" },
    ].map((it, i) => ({ ...listItem(`tool ${i + 1}`, it), img: [NIGHT, PURPLE, TEAL][i]() })),
  })),
  "ai-prompts": make("lessons", (p) => ({
    ...p,
    img: PURPLE(),
    style: { ...p.style, font: "Space Grotesk" },
    kicker: "Write better prompts",
    title: "In *4 steps*",
    numbers: "large",
    follow: false,
    lessons: [
      ["Give it a role", "\"You are a fitness coach...\" sets the tone and *the level of detail*."],
      ["Share the context", "Who it's for, what you already tried, and what good looks like."],
      ["Show an example", "One example of the result you want beats *a paragraph of rules*."],
      ["Ask it to check", "End with: \"Check your answer and list anything you're unsure about.\""],
    ].map(([title, text], i) => ({ ...lesson(`step ${i + 1}`, title, text), img: i % 2 ? NIGHT() : PURPLE() })),
  })),
  "ai-hot-take": make("tweet", (p) => ({
    ...p,
    showImage: false,
    text: "Hot take: the most useful AI skill isn't writing prompts. It's *knowing what to ask for* in the first place.",
  })),
  "ai-phone-tip": make("headline", (p) => ({
    ...p,
    img: NIGHT(),
    clean: false,
    tag: "TECH TIP",
    text: "Stop retyping: most phones can *copy text straight from a photo*. Just press and hold.",
  })),
  "ai-meme": make("compare", (p) => ({
    ...p,
    headline: "Me vs the *AI image* I asked for",
    left: PURPLE(),
    right: NIGHT(),
    leftLabel: "What I asked",
    rightLabel: "What I got",
  })),

  /* ---------- beauty & fashion ---------- */
  "beauty-this-or-that": make("compare", (p) => ({
    ...p,
    headline: "This or that? *Comment below*",
    left: ROSE(),
    right: CREAM(),
    leftLabel: "Look A",
    rightLabel: "Look B",
  })),
  "beauty-routine": make("lessons", (p) => ({
    ...p,
    img: ROSE(),
    style: { ...p.style, font: "DM Sans" },
    kicker: "My 5-minute",
    title: "*Morning routine*",
    numbers: "small",
    follow: false,
    lessons: [
      ["Cleanse", "A gentle cleanser and lukewarm water. *Nothing harsh* in the morning."],
      ["Moisturise", "Even oily skin needs it. Pick something light."],
      ["Sunscreen, every day", "Rain or shine, indoors or out. *Your future skin* says thanks."],
      ["Brows and lashes", "Brush them up, a little tint if you like. Done."],
      ["Lip balm to finish", "The step everyone forgets, and the one you'll notice."],
    ].map(([title, text], i) => ({ ...lesson(`step ${i + 1}`, title, text), img: i % 2 ? CREAM() : ROSE() })),
  })),
  "beauty-basics": make("list", (p) => ({
    ...p,
    text: "3 *wardrobe basics* everyone needs",
    panels: [STEEL(), ROSE(), CREAM()],
    ratingKind: "stars",
    items: [
      { title: "A plain white tee", rating: "5", meta: "Goes with literally everything" },
      { title: "STRAIGHT-LEG JEANS", rating: "4.8", meta: "Dress them up or down", font: "Bebas Neue" as const },
      { title: "Clean white sneakers", rating: "4.7", meta: "Keep them clean, that's the trick" },
    ].map((it, i) => ({ ...listItem(`basic ${i + 1}`, it), img: [STEEL, ROSE, CREAM][i]() })),
  })),
  "beauty-restyle": make("compare", (p) => ({
    ...p,
    headline: "Same outfit, *new styling*",
    left: STEEL(),
    right: ROSE(),
    leftLabel: "Before",
    rightLabel: "After",
    vs: false,
  })),
  "beauty-quote": make("quote", (p) => ({
    ...p,
    usePhoto: false,
    background: "#2a0f1c",
    style: { ...p.style, font: "Instrument Serif" },
    quote: "Wear what makes you feel like *the main character*.",
    author: "Style note",
    source: "",
  })),

  /* ---------- real estate ---------- */
  "re-just-listed": make("headline", (p) => ({
    ...p,
    img: CREAM(),
    clean: false,
    tag: "JUST LISTED",
    text: "*3-bed family home* with a garden, two minutes from the park. DM us for a viewing.",
  })),
  "re-just-sold": make("headline", (p) => ({
    ...p,
    img: OCEAN(),
    clean: false,
    tag: "SOLD",
    text: "Sold in *9 days*. Thinking of selling? Let's talk about what your home is worth.",
  })),
  "re-open-house": make("custom", (p) => ({
    ...p,
    bg: "gradient",
    gradient: ["#1e3a8a", "#060b1f"],
    layers: [
      textLayer({ y: 0.18, text: "Open house", font: "Fraunces", size: 140, caps: false, effect: "none", color: "#fde68a" }),
      textLayer({ y: 0.36, text: "This Saturday", font: "Oswald", size: 60, effect: "none" }),
      textLayer({ y: 0.46, text: "11 AM – 2 PM", font: "Anton", size: 120, effect: "none" }),
      textLayer({ y: 0.62, text: "3 bed · 2 bath · garden", font: "Archivo", size: 48, caps: false, effect: "none", color: "#dbeafe" }),
      textLayer({ y: 0.84, text: "No appointment needed. Just come by.", font: "Archivo", size: 40, caps: false, effect: "none", color: "#bfdbfe" }),
    ],
  })),
  "re-buyer-tips": make("lessons", (p) => ({
    ...p,
    img: CREAM(),
    kicker: "First-time buyer?",
    title: "*5 tips* before you sign",
    numbers: "large",
    follow: false,
    lessons: [
      ["Get pre-approved first", "Know your budget *before* you fall in love with a place."],
      ["Budget beyond the price", "Fees, moving, furniture and repairs add up. *Plan for them.*"],
      ["Visit at different times", "A quiet street at noon can be a busy one at 6 PM."],
      ["Check the commute", "Do the trip at rush hour before you decide."],
      ["Never skip the inspection", "It's the cheapest way to *avoid an expensive surprise*."],
    ].map(([title, text], i) => ({ ...lesson(`tip ${i + 1}`, title, text), img: i % 2 ? OCEAN() : CREAM() })),
  })),
  "re-makeover": make("compare", (p) => ({
    ...p,
    headline: "Same room, *weekend makeover*",
    left: STEEL(),
    right: CREAM(),
    leftLabel: "Before",
    rightLabel: "After",
    vs: false,
  })),

  /* ---------- coaches & mindset ---------- */
  "coach-journaling": make("lessons", (p) => ({
    ...p,
    img: PURPLE(),
    kicker: "What I learned from",
    title: "*100 days* of journaling",
    numbers: "large",
    follow: false,
    lessons: [
      ["Five minutes is enough", "Short and daily beats long and *once a month*."],
      ["Write it, then let it go", "Putting a worry on paper makes it *smaller*."],
      ["Patterns show up", "After a few weeks you'll see what drains you and what doesn't."],
      ["Gratitude works", "Three small good things a day changes *what you notice*."],
    ].map(([title, text], i) => ({ ...lesson(`lesson ${i + 1}`, title, text), img: i % 2 ? ROSE() : PURPLE() })),
  })),
  "coach-study-myths": make("news", (p) => ({
    ...p,
    img: NIGHT(),
    insetOn: false,
    text: "3 study myths\nto stop\nbelieving",
    follow: false,
    stories: [
      "MYTH: rereading and highlighting is studying.\n\nFACT: *testing yourself* helps you remember far more.",
      "MYTH: cramming the night before works.\n\nFACT: shorter sessions *spread over days* beat one long night.",
      "MYTH: multitasking saves time.\n\nFACT: switching tasks costs focus. *One thing at a time* is faster.",
    ].map((text, i) => ({ ...story(`myth ${i + 1}`, text), img: i % 2 ? PURPLE() : NIGHT() })),
  })),
  "coach-affirmation": make("quote", (p) => ({
    ...p,
    usePhoto: false,
    background: "#1d1033",
    style: { ...p.style, font: "Fraunces" },
    quote: "I am allowed to *grow at my own pace*.",
    author: "Daily affirmation",
    source: "",
  })),
  "coach-rest": make("tweet", (p) => ({
    ...p,
    showImage: false,
    text: "Reminder: rest is not a reward for finishing. It's *part of the work*.",
  })),
  "coach-sunday-reset": make("list", (p) => ({
    ...p,
    text: "Your *Sunday reset* checklist",
    panels: [PURPLE(), TEAL(), ROSE()],
    ratingKind: "text",
    items: [
      { title: "Plan the week", rating: "15 min", meta: "Three priorities, not twenty" },
      { title: "TIDY ONE SPACE", rating: "10 min", meta: "Your desk counts", font: "Bebas Neue" as const },
      { title: "Prep tomorrow", rating: "20 min", meta: "Clothes, bag, lunch" },
    ].map((it, i) => ({ ...listItem(`step ${i + 1}`, it), img: [PURPLE, TEAL, ROSE][i]() })),
  })),

  /* ---------- creators ---------- */
  "creator-intro": make("custom", (p) => ({
    ...p,
    bg: "gradient",
    gradient: ["#3b2a6b", "#120d24"],
    layers: [
      textLayer({ y: 0.2, text: "Hi, I'm Sam 👋", font: "Bricolage Grotesque", size: 130, caps: false, effect: "none" }),
      textLayer({ y: 0.38, text: "New here? Here's what I post:", font: "Archivo", size: 44, caps: false, effect: "none", color: "#ddd6fe" }),
      textLayer({ y: 0.5, text: "✦ design tips you can use today", font: "Archivo", size: 46, caps: false, effect: "none", width: 0.8 }),
      textLayer({ y: 0.58, text: "✦ tools I actually pay for", font: "Archivo", size: 46, caps: false, effect: "none", width: 0.8 }),
      textLayer({ y: 0.66, text: "✦ behind the scenes of client work", font: "Archivo", size: 46, caps: false, effect: "none", width: 0.8 }),
      textLayer({ y: 0.86, text: "Say hi in the comments", font: "Caveat", size: 70, caps: false, effect: "none", color: "#c4b5fd" }),
    ],
  })),
  "creator-one-year": make("news", (p) => ({
    ...p,
    img: PURPLE(),
    insetOn: false,
    text: "1 year\nof this\npage",
    follow: false,
    stories: [
      "365 days ago I posted for the first time and *nobody saw it*. I posted again the next day anyway.",
      "What I learned: *consistency* beats talent, and the people who comment early are the ones who stay. Thank you.",
    ].map((text, i) => ({ ...story(`year ${i + 1}`, text), img: i % 2 ? ROSE() : PURPLE() })),
  })),
  "creator-journey": make("timeline", (p) => ({
    ...p,
    rows: [
      ["First video", "2023"],
      ["Quit my job", "2024"],
      ["First workshop", "2025"],
      ["Writing a book", "2026"],
    ].map(([title, year], i) => ({ ...row(`year ${i + 1}`, title, year), img: [PURPLE, ROSE, TEAL, EMBER][i]() })),
  })),
  "creator-series": make("custom", (p) => ({
    ...p,
    bg: "gradient",
    gradient: ["#0f4c4a", "#08181a"],
    layers: [
      textLayer({ y: 0.14, text: "Episode 12", font: "Oswald", size: 50, effect: "none", color: "#5eead4" }),
      textLayer({ y: 0.42, text: "Things I wish I knew at 20", font: "Bricolage Grotesque", size: 130, caps: false, effect: "none", width: 0.86 }),
      textLayer({ y: 0.86, text: "Swipe → new lesson every Sunday", font: "Archivo", size: 40, caps: false, effect: "none", color: "#99f6e4" }),
    ],
  })),
  "creator-honest": make("tweet", (p) => ({
    ...p,
    showImage: false,
    text: "Behind every \"overnight success\" post are *300 posts nobody saw*.",
  })),

  "creator-follow": make("follow", (p) => p),

  /* ---------- movies & TV ---------- */
  "movies-top-3": make("list", (p) => ({
    ...p,
    text: "My top 3 *mind-bending* movies",
    panels: [NIGHT(), PURPLE(), OCEAN()],
    ratingKind: "stars",
    items: [
      { title: "Inception", rating: "5", meta: "2010 · watch it twice" },
      { title: "INTERSTELLAR", rating: "4.9", meta: "2014 · bring tissues", font: "Bebas Neue" as const },
      { title: "Shutter Island", rating: "4.7", meta: "2010 · trust nobody", font: "Cinzel" as const },
    ].map((it, i) => ({ ...listItem(`movie ${i + 1}`, it), img: [NIGHT, PURPLE, OCEAN][i]() })),
  })),
  "movies-plot-twist": make("scene", (p) => ({
    ...p,
    img: NIGHT(),
    caption: "POV: the plot twist you called two hours ago",
    subtitle: "I knew it. I literally said it out loud.",
  })),
  "movies-night-poster": make("poster", (p) => ({
    ...p,
    img: PURPLE(),
    top: "The whole gang presents",
    tagline: "Popcorn. Blankets. *No spoilers.*",
    title: "Movie Night",
    date: "Friday · 9 PM",
    credits: "A living room production snacks by everyone remote control by whoever gets there first phones on silent please",
  })),
  "movies-trailer": make("headline", (p) => ({
    ...p,
    img: NIGHT(),
    clean: false,
    tag: "TRAILER OUT",
    text: "The trailer is finally here, and the internet *can't stop rewatching it*.",
  })),
  "movies-book-vs-show": make("compare", (p) => ({
    ...p,
    headline: "Who did it *better*?",
    left: PURPLE(),
    right: NIGHT(),
    leftLabel: "The book",
    rightLabel: "The show",
  })),

  /* ---------- sports ---------- */
  "sports-last-over": make("list", (p) => ({
    ...p,
    text: "Top 3 *last-over finishes* of the season",
    panels: [NIGHT(), OCEAN(), EMBER()],
    ratingKind: "text",
    items: [
      { title: "The final-ball six", rating: "10/10", meta: "Still not over it" },
      { title: "THE DIVING CATCH", rating: "9.5/10", meta: "Physics was optional", font: "Bebas Neue" as const },
      { title: "The super over", rating: "9/10", meta: "Nobody sat down" },
    ].map((it, i) => ({ ...listItem(`moment ${i + 1}`, it), img: [NIGHT, OCEAN, EMBER][i]() })),
  })),
  "sports-last-ball": make("scene", (p) => ({
    ...p,
    img: OCEAN(),
    caption: "POV: your team needs 6 off the last ball",
    subtitle: "I can't watch. Tell me when it's over.",
  })),
  "sports-matchday": make("poster", (p) => ({
    ...p,
    img: EMBER(),
    top: "The fans present",
    tagline: "One ball. *Every heart in the stadium.*",
    title: "Final Over",
    date: "Sunday · 7:30 PM",
    credits: "A fan-made poster not affiliated with any team or league starring everyone who stayed till the last ball",
  })),
  "sports-captain-news": make("headline", (p) => ({
    ...p,
    img: OCEAN(),
    clean: false,
    tag: "BREAKING",
    text: "It's official: *the captain stays* for two more seasons.",
  })),
  "sports-goat": make("compare", (p) => ({
    ...p,
    headline: "The GOAT debate: *who's your pick*?",
    left: EMBER(),
    right: OCEAN(),
    leftLabel: "Player A",
    rightLabel: "Player B",
  })),
};

/** The post an idea opens with (its template's sample, changed by the idea). */
export function buildIdea(id: string): { fmt: FormatId; post: Posts[keyof Posts] } | null {
  const b = BUILDERS[id];
  if (!b) return null;
  const base = defaultPosts()[b.fmt];
  return { fmt: b.fmt, post: (b.make as (p: typeof base) => typeof base)(base) };
}

/**
 * Opens an idea in the editor, in place of that template's current work (the caller offers Undo).
 * Returns the idea's title, or null for an unknown id.
 */
export function openIdea(id: string, text: Record<string, string> = {}): string | null {
  const idea = ideaById(id);
  const built = buildIdea(id);
  if (!idea || !built) return null;
  // Words typed elsewhere (the home page's "try it"), over the example's own.
  Object.assign(built.post, text);
  const { posts } = useEditor.getState();
  useEditor.setState({
    fmt: built.fmt,
    // Examples are designed as 4:5 feed posts, whatever size the editor was on.
    size: idea.size ?? "portrait",
    posts: { ...posts, [built.fmt]: built.post },
    sel: 0,
    mode: "slide",
    activeSlot: null,
    textSel: null,
    layerSel: null,
  });
  return idea.title;
}
