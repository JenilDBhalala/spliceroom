import { useMemo } from "react";
import { create } from "zustand";
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware";
import type {
  Brand, CustomPost, DialoguePanel, FormatId, Framing, ImageLayer, ImageSlot, Layer, Lesson, ListItem, PostSize, Posts, RenderState, Slide, SlideTemplate,
  SlotPath, Story, StyledKey, TemplateSlide, TextBlock, TextLayer, TextStyle, TimelineRow,
} from "@/types/post";
import { DRAFT_KEY, idbDel, idbGet, idbSet } from "@/lib/db";
import { readImageFile } from "@/lib/images";
import { FRAMES, layersPath, slidesFor } from "@/lib/render";

/* ---------- slot factories ---------- */

let phSeed = 0;
let uid = 0;
// Time-based so ids stay unique next to items restored from an earlier visit.
const nextId = () => `${Date.now().toString(36)}-${uid++}`;

export const slot = (label: string, opts: { noPH?: boolean } = {}): ImageSlot => ({
  src: null,
  ph: opts.noPH ? null : { seed: phSeed++, label },
  zoom: 1,
  ox: 0,
  oy: 0,
});
const logoSlot = () => slot("title logo", { noPH: true });

export const listItem = (label: string, rest: Partial<ListItem> = {}): ListItem => ({
  id: nextId(), img: slot(label), logo: logoSlot(), title: "", font: "Montserrat", color: "#ffffff", rating: "", showRating: true, ...rest,
});
export const story = (label: string, text = ""): Story => ({ id: nextId(), img: slot(label), text });
export const lesson = (label: string, title = "", text = ""): Lesson => ({ id: nextId(), img: slot(label), title, text });
export const row = (label: string, title = "", year = ""): TimelineRow => ({ id: nextId(), img: slot(label), logo: logoSlot(), title, year });
export const dialoguePanel = (label: string, text = ""): DialoguePanel => ({ id: nextId(), img: slot(label), text });
/** How many photos a dialogue post holds; more than this and the lines get too small to read. */
export const MAX_PANELS = 8;

/* ---------- defaults (same opening state as the reference) ---------- */

export const defaultBrand = (): Brand => ({
  name: "yourpage",
  logo: slot("logo", { noPH: true }),
  accent: "#bafeb8",
  avatar: slot("avatar", { noPH: true }),
  display: "YOURPAGE",
  verified: true,
  posts: "1,240",
  followers: "86.4K",
  following: "112",
  bio: "▷ Daily memes, tips and lists\n✉ hello@yourpage.com\n⇩ New post every day",
  link: "linktr.ee/yourpage",
  cta: "Liked this? Follow for *a new post every day*",
  exportScale: 2,
});

/* ---------- text styles ---------- */

const style = (font: TextStyle["font"], color = "#ffffff", caps = true): TextStyle => ({
  font,
  color,
  accent: null,
  scale: 1,
  caps,
  weight: null,
  tracking: 0,
  leading: 1,
});

/** Each template's starting style; "Reset style" goes back to these. */
export const DEFAULT_STYLES: Record<StyledKey, TextStyle> = {
  headline: style("Montserrat"),
  list: style("Montserrat"),
  news: style("Montserrat"),
  lessons: style("Montserrat"),
  timeline: style("Cinzel", "#f1e4c4"),
  poster: style("Bebas Neue"),
  meme: style("Anton"),
  tweet: style("Archivo", "#e7e9ea", false),
  quote: style("Playfair Display", "#ffffff", false),
  compare: style("Montserrat"),
  follow: style("Anton"),
  scene: style("Archivo", "#ffffff", false),
  dialogue: { ...style("Archivo", "#ffffff", false), weight: 700 },
};
const CAPTION_TEXT = { light: "#111111", dark: "#ffffff" } as const;
const captionStyle = (bar: "light" | "dark") => style("Archivo", CAPTION_TEXT[bar], false);
/** Each tweet theme's default text color and background. */
const TWEET_THEMES = {
  light: { color: "#0f1419", background: "#ffffff" },
  dark: { color: "#e7e9ea", background: "#000000" },
  dim: { color: "#f7f9f9", background: "#10171e" },
};
/** Whether dark or light text reads better on a #rrggbb color. */
const shadeOf = (hex: string): "light" | "dark" => {
  const n = parseInt(hex.slice(1, 7), 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.55 ? "light" : "dark";
};
const sameStyle = (a: TextStyle, b: TextStyle) => (Object.keys(a) as (keyof TextStyle)[]).every((k) => a[k] === b[k]);

/* ---------- blank canvas ---------- */

export const textLayer = (o: Partial<TextLayer> = {}): TextLayer => ({
  kind: "text",
  id: nextId(),
  x: 0.5,
  y: 0.5,
  text: "Your text",
  font: "Anton",
  size: 110,
  weight: null,
  tracking: 0,
  leading: 1,
  color: "#ffffff",
  accent: null,
  align: "center",
  caps: true,
  width: 0.9,
  effect: "outline",
  effectColor: "#000000",
  ...o,
});

export const imageLayer = (label = "photo", o: Partial<ImageLayer> = {}): ImageLayer => ({
  kind: "image",
  id: nextId(),
  x: 0.5,
  y: 0.5,
  img: slot(label),
  w: 0.6,
  crop: "free",
  shape: "rounded",
  border: false,
  ...o,
});

const canvas = (o: Partial<CustomPost>): CustomPost => ({
  bg: "photo",
  bgImg: slot("background"),
  bgColor: "#111311",
  gradient: ["#0f2027", "#2c5364"],
  darken: 0,
  layers: [],
  ...o,
});

const plain = { effect: "none" as const, caps: false };

/** One-tap starting layouts for the blank canvas. Positions are fractions, so they work at every size. */
export const CANVAS_PRESETS: { id: string; name: string; make: () => CustomPost }[] = [
  {
    id: "classic",
    name: "Classic meme",
    make: () =>
      canvas({
        layers: [
          textLayer({ y: 0.11, text: "When you finally" }),
          textLayer({ y: 0.89, text: "understand the *assignment*" }),
        ],
      }),
  },
  {
    id: "caption",
    name: "Caption meme",
    make: () =>
      canvas({
        bg: "color",
        bgColor: "#ffffff",
        layers: [
          textLayer({ ...plain, y: 0.12, text: "Me pretending I read the whole group chat", font: "Archivo", size: 58, color: "#111111", align: "left", width: 0.88 }),
          imageLayer("meme photo", { y: 0.62, w: 1, crop: "square", shape: "rect" }),
        ],
      }),
  },
  {
    id: "demotivational",
    name: "Demotivational",
    make: () =>
      canvas({
        bg: "color",
        bgColor: "#000000",
        layers: [
          imageLayer("photo", { y: 0.38, w: 0.8, crop: "wide", shape: "rect", border: true }),
          textLayer({ ...plain, y: 0.75, text: "Monday", font: "DM Serif Display", size: 120, caps: true }),
          textLayer({ ...plain, y: 0.85, text: "It comes back every week, no matter what you do.", font: "Archivo", size: 40, color: "#d6d6d6" }),
        ],
      }),
  },
  {
    id: "two-panel",
    name: "Two-panel meme",
    make: () =>
      canvas({
        bg: "color",
        bgColor: "#ffffff",
        layers: [
          imageLayer("top photo", { x: 0.26, y: 0.27, w: 0.5, crop: "square", shape: "rect" }),
          imageLayer("bottom photo", { x: 0.26, y: 0.73, w: 0.5, crop: "square", shape: "rect" }),
          textLayer({ ...plain, x: 0.76, y: 0.27, text: "Making the plan", font: "Archivo", size: 56, color: "#111111", width: 0.42 }),
          textLayer({ ...plain, x: 0.76, y: 0.73, text: "Following *the plan*", font: "Archivo", size: 56, color: "#111111", width: 0.42 }),
        ],
      }),
  },
  {
    id: "title-card",
    name: "Title card",
    make: () =>
      canvas({
        darken: 0.35,
        layers: [
          textLayer({ y: 0.08, text: "A weekend away", font: "Oswald", size: 40, effect: "none" }),
          textLayer({ y: 0.74, text: "Road trip", font: "Bebas Neue", size: 210, effect: "shadow", effectColor: "#000000" }),
          textLayer({ ...plain, y: 0.88, text: "Three friends, one car and absolutely no plan.", font: "Archivo", size: 38, color: "#e6e6e6", width: 0.8 }),
        ],
      }),
  },
  {
    id: "quote",
    name: "Quote",
    make: () =>
      canvas({
        bg: "gradient",
        layers: [
          textLayer({ ...plain, y: 0.45, text: "Start small. Start today.", font: "Pacifico", size: 100, width: 0.84 }),
          textLayer({ ...plain, y: 0.66, text: "Daily reminder", font: "Oswald", size: 40, caps: true, color: "#bafeb8" }),
        ],
      }),
  },
];

export const defaultPosts = (): Posts => ({
  headline: {
    style: DEFAULT_STYLES.headline,
    img: slot("photo"),
    cleanAdj: { zoom: 1, ox: 0, oy: 0 },
    text: "Our second store opens *this Saturday*. First 50 visitors get a free gift.",
    logo: true,
    swipe: true,
    clean: true,
  },
  list: {
    style: DEFAULT_STYLES.list,
    panels: [slot("panel 1"), slot("panel 2"), slot("panel 3")],
    panelCount: 3,
    text: "Top 3 *weekend trips* you can plan tonight",
    swipe: true,
    follow: false,
    ratingKind: "stars",
    items: [
      listItem("pick 1", { title: "Mountain cabin", rating: "4.8" }),
      listItem("pick 2", { title: "BEACH TOWN", font: "Bebas Neue", rating: "4.6" }),
      listItem("pick 3", { title: "City break", font: "Cinzel", color: "#d9d9d9", rating: "4.3" }),
    ],
  },
  news: {
    style: DEFAULT_STYLES.news,
    img: slot("cover photo"),
    inset: slot("inset photo"),
    insetOn: true,
    text: "We just hit\n10,000\nfollowers.\nThank you",
    swipe: true,
    follow: true,
    stories: [
      story("story 1", "One year ago this page had *12 followers*.\n\nToday there are 10,000 of you. We read every comment."),
      story("story 2", "What's next: more posts, *more of what you love*, and a giveaway this week.\n\nTurn on notifications so you don't miss it."),
    ],
  },
  timeline: {
    style: DEFAULT_STYLES.timeline,
    rows: [
      row("row 1", "Started the page", "2022"),
      row("row 2", "First 1,000 followers", "2023"),
      row("row 3", "First brand deal", "2025"),
      row("row 4", "Our own shop", "2026"),
    ],
  },
  // After timeline so earlier formats keep the reference's placeholder seeds.
  lessons: {
    style: DEFAULT_STYLES.lessons,
    img: slot("cover photo"),
    logo: logoSlot(),
    kicker: "Lessons I learned from",
    title: "Running my *first marathon*",
    brandLogo: true,
    swipe: true,
    numbers: "small",
    follow: true,
    lessons: [
      lesson("lesson 1", "Start slower than you want", "The first miles feel easy, and that is the trap. *Hold back early* and you will still have legs at the end."),
      lesson("lesson 2", "Consistency beats intensity", "Three easy runs a week did more than one hard one. *Show up often*, even when it is short."),
      lesson("lesson 3", "Rest is part of the plan", "Rest days are when you actually get stronger. *Skipping them* is how most injuries start."),
      lesson("lesson 4", "Celebrate the small wins", "First 5K, first 10K, first long run in the rain. *Every one counts*, so write them down."),
    ],
  },
  poster: {
    style: DEFAULT_STYLES.poster,
    img: slot("poster photo"),
    logo: logoSlot(),
    top: "Alex · Sam · Jordan",
    tagline: "Three friends. One car. *No plan at all*.",
    title: "The Road Trip",
    date: "Coming this summer",
    credits:
      "A friends production in association with the group chat a weekend away starring Alex Sam and Jordan written by everyone at once directed by whoever had the car keys",
  },
  meme: {
    style: DEFAULT_STYLES.meme,
    mode: "classic",
    bar: "light",
    img: slot("meme photo"),
    top: "Me: I'll just check my phone",
    bottom: "*3 hours later*",
    caption: "Me telling everyone I'm going to bed early, then finding a new show",
    watermark: true,
  },
  tweet: {
    style: DEFAULT_STYLES.tweet,
    theme: "dark",
    background: TWEET_THEMES.dark.background,
    useBrand: true,
    name: "Your Name",
    handle: "yourname",
    avatar: slot("avatar", { noPH: true }),
    verified: false,
    text: "Nobody talks about how good it feels to finish your whole to-do list *before lunch*.",
    img: slot("post image"),
    showImage: true,
    imgShape: "auto",
    autoDate: true,
    date: "9:41 AM · Oct 31, 2026",
  },
  quote: {
    style: DEFAULT_STYLES.quote,
    img: slot("quote photo"),
    usePhoto: true,
    background: "#111311",
    quote: "Small steps every day add up to *big changes*.",
    author: "Daily reminder",
    source: "",
    watermark: true,
  },
  compare: {
    style: DEFAULT_STYLES.compare,
    layout: "side",
    headline: "Which one are *you*?",
    left: slot("left photo"),
    right: slot("right photo"),
    leftLabel: "Expectation",
    rightLabel: "Reality",
    vs: true,
  },
  follow: { style: DEFAULT_STYLES.follow },
  // Last so earlier templates keep their placeholder colors.
  custom: CANVAS_PRESETS[0].make(),
  scene: {
    style: DEFAULT_STYLES.scene,
    img: slot("scene photo"),
    bars: "wide",
    subtitle: "I'm not arguing. I'm just explaining why I'm right.",
    subColor: "yellow",
    italic: false,
    caption: "POV: someone asks for your honest opinion",
    watermark: true,
  },
  dialogue: {
    style: DEFAULT_STYLES.dialogue,
    layout: "stack",
    caption: "",
    panels: [
      dialoguePanel("photo 1", "Are you free this weekend?"),
      dialoguePanel("photo 2", "Depends. What are we doing?"),
      dialoguePanel("photo 3", "I'm *moving house*."),
    ],
  },
});

/* ---------- template slides ---------- */

let lastSlide: { fmt: FormatId; posts: Posts; sel: number; slide: Slide } | null = null;
/** The selected slide (cached: field bindings ask for it on every change). */
function selectedSlide(s: Pick<EditorState, "fmt" | "posts" | "sel">): Slide {
  if (lastSlide && lastSlide.fmt === s.fmt && lastSlide.posts === s.posts && lastSlide.sel === s.sel) return lastSlide.slide;
  const slides = slidesFor(s.fmt, s.posts);
  const slide = slides[Math.min(s.sel, slides.length - 1)];
  lastSlide = { fmt: s.fmt, posts: s.posts, sel: s.sel, slide };
  return slide;
}

/**
 * While a template slide in a carousel is selected, the template's own fields (["posts", "compare", …])
 * mean that slide's copy, so every template panel edits the slide without knowing it's in a carousel.
 */
export function scoped(s: Pick<EditorState, "fmt" | "posts" | "sel">, path: SlotPath): SlotPath {
  if (path[0] !== "posts" || path.length < 2) return path;
  const tpl = selectedSlide(s).tpl;
  return tpl && path[1] === tpl.post ? [...tpl.path, ...path.slice(2)] : path;
}

/** A template's post as the panels see it: the selected template slide's copy, or the template itself. */
export const postOf = <K extends keyof Posts>(s: Pick<EditorState, "fmt" | "posts" | "sel">, key: K): Posts[K] =>
  getIn<Posts[K]>(s, scoped(s, ["posts", key]));

/* ---------- immutable path helpers ---------- */

type Obj = Record<string | number, unknown>;

export function getIn<T = unknown>(root: unknown, path: SlotPath): T {
  return path.reduce<unknown>((o, k) => (o as Obj)?.[k], root) as T;
}

function setIn(root: unknown, path: SlotPath, patch: object): unknown {
  if (!path.length) return { ...(root as object), ...patch };
  const [k, ...rest] = path;
  const copy: Obj = Array.isArray(root) ? ([...root] as unknown as Obj) : { ...(root as Obj) };
  copy[k] = setIn(copy[k], rest, patch);
  return copy;
}

/* ---------- store ---------- */

/** Posts whose slides after the cover form a reorderable sequence, and the array holding it. */
type Sequence = "list" | "news" | "lessons";
const SEQUENCE_KEY = { list: "items", news: "stories", lessons: "lessons" } as const;
/** The slide kind of each sequence's items, which keys their added layers (`extras`). */
const SLIDE_KIND = { list: "listItem", news: "newsStory", lessons: "lessonItem" } as const;
const sequenceOf = (posts: Posts, which: Sequence): unknown[] =>
  (posts[which] as unknown as Record<string, unknown[]>)[SEQUENCE_KEY[which]];

export interface Toast {
  msg: string;
  at: number;
  action?: { label: string; run: () => void };
}

export interface EditorState {
  brand: Brand;
  posts: Posts;
  fmt: FormatId;
  size: PostSize;
  sel: number;
  mode: "slide" | "brand";
  /** Image box the user last touched; Ctrl+V pastes into it. */
  activeSlot: SlotPath | null;
  /** Selected layer on the current slide: blank-canvas layers, or text/photos/stickers added to a template (null = none). */
  layerSel: string | null;
  /** Template text block tapped on the preview, whose own look the panel edits. */
  textSel: TextBlock | null;
  toast: Toast | null;

  /** Shallow-merge `patch` into the object at `path` (rooted at "brand" or "posts"). */
  update: (path: SlotPath, patch: object) => void;
  setImage: (path: SlotPath, src: string | null) => void;
  resetFraming: (path: SlotPath) => void;
  setFmt: (fmt: FormatId) => void;
  setSize: (size: PostSize) => void;
  resetStyle: (key: StyledKey) => void;
  /** Put a template back to its sample content (text, photos and style). */
  resetTemplate: (key: keyof Posts) => void;
  /** Switch meme layout; a still-default text style follows the layout's default. */
  setMemeMode: (mode: "classic" | "caption") => void;
  /** Set the caption bar color; a still-default text color flips to stay readable on it. */
  setMemeBar: (color: string) => void;
  /** Switch tweet theme; text color and background follow if they were the old theme's defaults. */
  setTweetTheme: (theme: "dark" | "light" | "dim") => void;
  select: (i: number) => void;
  setMode: (mode: "slide" | "brand") => void;
  setActiveSlot: (path: SlotPath | null) => void;
  setLayerSel: (id: string | null) => void;
  setTextSel: (block: TextBlock | null) => void;
  /** Add text, a photo, or a sticker (an emoji) to the current slide. */
  addLayer: (kind: Layer["kind"] | "sticker", emoji?: string) => void;
  duplicateLayer: (id: string) => void;
  /** Adds a free text layer copied from a template text block, just below it. */
  copyTextBlock: (copy: Partial<TextLayer>) => void;
  removeLayer: (id: string) => void;
  /** Move a layer toward the front (+1) or back (-1). */
  restackLayer: (id: string, dir: -1 | 1) => void;
  applyPreset: (presetId: string) => void;
  /** Add a copy of another template, as the user has it, as a slide at the end of the carousel (before the follow card). */
  addTemplateSlide: (kind: SlideTemplate) => void;
  /** A short message at the bottom, optionally with a button (like Undo). */
  showToast: (msg: string, action?: Toast["action"]) => void;

  setPanelCount: (n: 2 | 3 | 4) => void;
  addListItem: () => void;
  addStory: () => void;
  /** Swap item i with i+dir in list items, news stories or lessons, keeping it selected. */
  addLesson: () => void;
  moveItem: (which: Sequence, i: number, dir: -1 | 1) => void;
  /** Copy item i (with the text and photos added on top of it) right after it, and select the copy. */
  duplicateItem: (which: Sequence, i: number) => void;
  deleteItem: (which: Sequence, i: number) => void;
  addTimelineRow: () => void;
  removeTimelineRow: (i: number) => void;
}

/* ---------- saving ---------- */

// Everything you make is saved on this device in IndexedDB (photos included) and restored on the next visit.
const LEGACY_KEY = "spliceroom.brand.v1"; // brand-only localStorage save from before drafts

type Persisted = { brand: Brand; posts: Posts; size: PostSize; fmt: FormatId };
/** Old localStorage shape: brand text fields with logo/avatar as plain data URLs. */
type LegacyBrand = Partial<Omit<Brand, "logo" | "avatar">> & { logo?: string | ImageSlot | null; avatar?: string | ImageSlot | null };

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let pending: StorageValue<Persisted> | null = null;
let warned = false;
let firstVisit = false;

let linked = false;

/** True when nothing was saved on this device yet (known once saved work has loaded). */
export const isFirstVisit = () => firstVisit;
/** Open the template picker on load: a first visit that didn't come from a link naming the template. */
export const opensPicker = () => firstVisit && !linked;

let linkedIdea: { id: string; text: { top?: string; bottom?: string } } | null = null;
/**
 * The example post a link asked for (`?idea=`), once: the editor opens it after saved work loads, so it
 * can be undone. `top` and `bottom` carry words typed on the home page into a meme example.
 */
export const takeLinkedIdea = () => {
  const idea = linkedIdea;
  linkedIdea = null;
  return idea;
};

/**
 * `/create?t=meme&size=story` (the tool pages' buttons) opens on that template and size.
 * The params are then dropped from the address, so a reload keeps whatever was picked since.
 */
function applyLink(s: EditorState): EditorState {
  if (typeof window === "undefined") return s;
  const q = new URLSearchParams(location.search);
  const t = q.get("t");
  const size = q.get("size");
  const idea = q.get("idea");
  if (t === null && size === null && idea === null) return s;
  if (idea) {
    const text: { top?: string; bottom?: string } = {};
    for (const k of ["top", "bottom"] as const) {
      const v = q.get(k);
      if (v !== null) text[k] = v.slice(0, 140);
    }
    linkedIdea = { id: idea, text };
    linked = true;
  }
  const next = { ...s };
  if (t && t in s.posts) {
    next.fmt = t as FormatId;
    linked = true;
  }
  if (size && size in FRAMES) next.size = size as PostSize;
  q.delete("t");
  q.delete("size");
  q.delete("idea");
  q.delete("top");
  q.delete("bottom");
  history.replaceState(history.state, "", `${location.pathname}${q.size ? `?${q}` : ""}${location.hash}`);
  return next;
}

let stopped = false;
/** No more saving this session: used when all data is deleted, so closing the tab can't write it back. */
export function stopSaving() {
  stopped = true;
  clearTimeout(saveTimer);
  pending = null;
}

async function flushSave() {
  clearTimeout(saveTimer);
  const value = pending;
  pending = null;
  if (!value || stopped) return;
  try {
    await idbSet(DRAFT_KEY, value);
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch {}
  } catch {
    if (!warned) useEditor.getState().showToast("Couldn't save on this device (private browsing?). Download your post before leaving.");
    warned = true;
  }
}

// Writes are debounced while typing or dragging, and flushed when the tab is hidden or closed.
const draftStorage: PersistStorage<Persisted> = {
  getItem: async () => {
    try {
      const saved = await idbGet<StorageValue<Persisted>>(DRAFT_KEY);
      if (saved) return saved;
    } catch {}
    try {
      const raw = localStorage.getItem(LEGACY_KEY);
      return raw ? (JSON.parse(raw) as StorageValue<Persisted>) : null;
    } catch {
      return null;
    }
  },
  setItem: (_name, value) => {
    if (stopped) return;
    pending = value;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 500);
  },
  removeItem: () => idbDel(DRAFT_KEY).catch(() => {}),
};

if (typeof window !== "undefined") {
  addEventListener("pagehide", () => void flushSave());
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && void flushSave());
}

const asSlot = (v: LegacyBrand["logo"], fallback: ImageSlot): ImageSlot =>
  typeof v === "string" ? { ...fallback, src: v } : v && typeof v === "object" ? { ...fallback, ...v } : fallback;

/** Saved data laid over today's defaults, so fields and templates added later get their defaults. */
function mergeSaved(saved: Partial<Persisted> & { brand?: LegacyBrand }, current: EditorState): EditorState {
  const brand: Brand = { ...current.brand };
  if (saved.brand) {
    const { logo, avatar, ...rest } = saved.brand;
    Object.assign(brand, rest);
    brand.logo = asSlot(logo, current.brand.logo);
    brand.avatar = asSlot(avatar, current.brand.avatar);
  }
  const posts = { ...current.posts };
  if (saved.posts) {
    for (const k of Object.keys(current.posts) as (keyof Posts)[]) {
      const sp = saved.posts[k];
      if (!sp) continue;
      const base = current.posts[k];
      const style = "style" in base && "style" in sp ? { style: { ...base.style, ...sp.style } } : {};
      (posts as Record<string, unknown>)[k] = { ...base, ...sp, ...style };
    }
  }
  const size = saved.size && saved.size in FRAMES ? saved.size : current.size;
  const fmt = saved.fmt && saved.fmt in current.posts ? saved.fmt : current.fmt;
  return { ...current, brand, posts, size, fmt };
}

export const useEditor = create<EditorState>()(
  persist(
    (set, get) => ({
      brand: defaultBrand(),
      posts: defaultPosts(),
      fmt: "headline",
      size: "portrait",
      sel: 0,
      mode: "slide",
      activeSlot: null,
      layerSel: null,
      textSel: null,
      toast: null,

      update: (rawPath, patch) => {
        const [root, ...rest] = scoped(get(), rawPath);
        if (root !== "brand" && root !== "posts") return;
        set({ [root]: setIn(get()[root], rest, patch) } as Partial<EditorState>);
      },
      setImage: (path, src) => get().update(path, { src, zoom: 1, ox: 0, oy: 0 }),
      resetFraming: (path) => get().update(path, { zoom: 1, ox: 0, oy: 0 } satisfies Framing),
      setFmt: (fmt) => set({ fmt, sel: 0, mode: "slide", activeSlot: null, textSel: null, layerSel: null }),
      setSize: (size) => set({ size }),
      resetStyle: (key) => {
        const meme = postOf(get(), "meme");
        get().update(["posts", key], { style: key === "meme" && meme.mode === "caption" ? captionStyle(meme.bar) : DEFAULT_STYLES[key] });
      },
      resetTemplate: (key) => {
        get().update(["posts"], { [key]: defaultPosts()[key] });
        set({ sel: 0, activeSlot: null });
      },
      setMemeMode: (mode) => {
        const meme = postOf(get(), "meme");
        const cur = meme.style;
        const caption = captionStyle(meme.bar);
        const [from, to] = mode === "caption" ? [DEFAULT_STYLES.meme, caption] : [caption, DEFAULT_STYLES.meme];
        get().update(["posts", "meme"], { mode, style: sameStyle(cur, from) ? to : cur });
      },
      setMemeBar: (barColor) => {
        const { style: st } = postOf(get(), "meme");
        const bar = shadeOf(barColor);
        const other = bar === "dark" ? "light" : "dark";
        get().update(["posts", "meme"], { bar, barColor, style: st.color === CAPTION_TEXT[other] ? { ...st, color: CAPTION_TEXT[bar] } : st });
      },
      setTweetTheme: (theme) => {
        const p = postOf(get(), "tweet");
        const [from, to] = [TWEET_THEMES[p.theme], TWEET_THEMES[theme]];
        get().update(["posts", "tweet"], {
          theme,
          background: p.background === from.background ? to.background : p.background,
          style: p.style.color === from.color ? { ...p.style, color: to.color } : p.style,
        });
      },
      // The photo box touched on the last slide isn't on this one: a paste goes to this slide's photo instead.
      select: (sel) => set({ sel, mode: "slide", textSel: null, layerSel: null, activeSlot: null }),
      setMode: (mode) => set({ mode }),
      setActiveSlot: (activeSlot) => set({ activeSlot }),
      // Picking a layer shows its settings; clearing the selection leaves the panel as it is.
      setLayerSel: (layerSel) => set(layerSel ? { layerSel, mode: "slide" } : { layerSel }),
      setTextSel: (textSel) => set({ textSel }),
      addLayer: (kind, emoji = "😂") => {
        const { path, layers } = slideLayers(get());
        const layer =
          kind === "text"
            ? textLayer()
            : kind === "sticker"
              ? textLayer({ text: emoji, font: "Archivo", size: 170, caps: false, effect: "none", width: 0.3 })
              : imageLayer("new photo", { w: 0.5 });
        setLayers(path, [...layers, layer]);
        set({ layerSel: layer.id, textSel: null, mode: "slide" });
      },
      duplicateLayer: (id) => {
        const { path, layers } = slideLayers(get());
        const i = layers.findIndex((l) => l.id === id);
        if (i < 0) return;
        const copy = { ...layers[i], id: nextId(), x: Math.min(0.95, layers[i].x + 0.04), y: Math.min(0.95, layers[i].y + 0.04) } as Layer;
        setLayers(path, [...layers.slice(0, i + 1), copy, ...layers.slice(i + 1)]);
        set({ layerSel: copy.id });
      },
      copyTextBlock: (copy) => {
        const { path, layers } = slideLayers(get());
        const layer = textLayer({ ...copy, x: copy.x ?? 0.5, y: Math.min(0.95, (copy.y ?? 0.5) + 0.06) });
        setLayers(path, [...layers, layer]);
        set({ layerSel: layer.id, textSel: null, mode: "slide" });
      },
      removeLayer: (id) => {
        const { path, layers } = slideLayers(get());
        setLayers(path, layers.filter((l) => l.id !== id));
        set({ layerSel: null, activeSlot: null });
      },
      restackLayer: (id, dir) => {
        const { path, layers: cur } = slideLayers(get());
        const layers = [...cur];
        const i = layers.findIndex((l) => l.id === id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= layers.length) return;
        [layers[i], layers[j]] = [layers[j], layers[i]];
        setLayers(path, layers);
      },
      applyPreset: (presetId) => {
        const preset = CANVAS_PRESETS.find((p) => p.id === presetId);
        if (!preset) return;
        // Through the template's own path, so a canvas slide in a carousel gets the layout too.
        get().update(["posts", "custom"], preset.make());
        set({ layerSel: null, activeSlot: null });
      },
      addTemplateSlide: (kind) => {
        const { fmt, posts } = get();
        if (fmt !== "list" && fmt !== "news" && fmt !== "lessons") return;
        // A copy of the template as the user has it (their words, photos and style), so the slide matches it.
        // Text and photos added on top of the main template stay there: a slide keeps its own.
        const copy = structuredClone(posts[kind]) as Posts[typeof kind] & { extras?: unknown };
        delete copy.extras;
        // The caption belongs to the whole carousel, not to one slide.
        delete copy.igCaption;
        const tpl = { kind, post: copy } as TemplateSlide;
        const arr = sequenceOf(posts, fmt);
        const n = arr.length + 1;
        const made = fmt === "list" ? listItem(`pick ${n}`, { tpl }) : fmt === "news" ? { ...story(`story ${n}`), tpl } : { ...lesson(`lesson ${n}`), tpl };
        get().update(["posts", fmt], { [SEQUENCE_KEY[fmt]]: [...arr, made] });
        set({ sel: arr.length + 1, mode: "slide", layerSel: null, activeSlot: null, textSel: null });
      },
      showToast: (msg, action) => set({ toast: { msg, at: Date.now(), action } }),

      setPanelCount: (n) => {
        const panels = [...get().posts.list.panels];
        while (panels.length < n) panels.push(slot(`panel ${panels.length + 1}`));
        get().update(["posts", "list"], { panelCount: n, panels });
      },
      addListItem: () => {
        const items = get().posts.list.items;
        get().update(["posts", "list"], { items: [...items, listItem(`pick ${items.length + 1}`)] });
        set({ sel: items.length + 1, mode: "slide" });
      },
      addStory: () => {
        const stories = get().posts.news.stories;
        get().update(["posts", "news"], { stories: [...stories, story(`story ${stories.length + 1}`)] });
        set({ sel: stories.length + 1, mode: "slide" });
      },
      addLesson: () => {
        const lessons = get().posts.lessons.lessons;
        get().update(["posts", "lessons"], { lessons: [...lessons, lesson(`lesson ${lessons.length + 1}`)] });
        set({ sel: lessons.length + 1, mode: "slide" });
      },
      duplicateItem: (which, i) => {
        const post = get().posts[which];
        const arr = [...sequenceOf(get().posts, which)] as { id: string }[];
        const src = arr[i];
        if (!src) return;
        const copy = { ...structuredClone(src), id: nextId() };
        arr.splice(i + 1, 0, copy);
        // Layers added on top of a slide are kept by the item's id, so the copy gets its own copy of them.
        const kind = SLIDE_KIND[which];
        const added = post.extras?.[`${kind}:${src.id}`];
        const extras = added ? { ...post.extras, [`${kind}:${copy.id}`]: added.map((l) => ({ ...structuredClone(l), id: nextId() })) } : post.extras;
        get().update(["posts", which], { [SEQUENCE_KEY[which]]: arr, extras });
        set({ sel: i + 2, mode: "slide", layerSel: null, activeSlot: null, textSel: null });
      },
      moveItem: (which, i, dir) => {
        const key = SEQUENCE_KEY[which];
        const arr = [...sequenceOf(get().posts, which)];
        const j = i + dir;
        if (j < 0 || j >= arr.length) return;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        get().update(["posts", which], { [key]: arr });
        set({ sel: get().sel + dir });
      },
      deleteItem: (which, i) => {
        const key = SEQUENCE_KEY[which];
        const post = get().posts[which];
        const arr = [...sequenceOf(get().posts, which)] as { id: string }[];
        if (arr.length <= 1) return;
        const [gone] = arr.splice(i, 1);
        // Text and photos added on top of the deleted slide go with it, so their photos don't stay in storage.
        const extras = { ...post.extras };
        delete extras[`${SLIDE_KIND[which]}:${gone.id}`];
        get().update(["posts", which], { [key]: arr, extras });
        set({ sel: Math.max(0, get().sel - 1), activeSlot: null });
      },
      addTimelineRow: () => {
        const rows = postOf(get(), "timeline").rows;
        if (rows.length >= 5) return;
        get().update(["posts", "timeline"], { rows: [...rows, row(`row ${rows.length + 1}`)] });
      },
      removeTimelineRow: (i) => {
        const rows = postOf(get(), "timeline").rows;
        if (rows.length <= 2) return;
        get().update(["posts", "timeline"], { rows: rows.filter((_, k) => k !== i) });
        set({ activeSlot: null });
      },
    }),
    {
      name: DRAFT_KEY,
      storage: draftStorage,
      partialize: (s): Persisted => savedWorkOf(s),
      merge: (persisted, current) => {
        firstVisit = !persisted;
        return applyLink(persisted ? mergeSaved(persisted as Partial<Persisted>, current) : current);
      },
    },
  ),
);

// A linked template is the work in progress from now on: save it, so a reload or the home page's
// "Continue" comes back to it even before anything is edited. (Merging doesn't save by itself.)
if (typeof window !== "undefined") {
  useEditor.persist.onFinishHydration(() => {
    if (linked) useEditor.setState({});
  });
}

/** The saved part of the editor: what a backup file holds. */
export type SavedWork = Persisted;

export const savedWorkOf = (s: EditorState): SavedWork => ({ brand: s.brand, posts: s.posts, size: s.size, fmt: s.fmt });

/**
 * Puts work from a backup in place of the current work, merged like a saved draft: each template in the backup
 * replaces this device's, and one the backup doesn't have (made before it existed) keeps what's here.
 * It's one change, so Undo brings the old work back.
 */
export function restoreWork(saved: Partial<SavedWork>) {
  const merged = mergeSaved(saved, useEditor.getState());
  useEditor.setState({ brand: merged.brand, posts: merged.posts, size: merged.size, fmt: merged.fmt, sel: 0, mode: "slide", activeSlot: null, textSel: null, layerSel: null });
}

/* ---------- hooks and shared actions ---------- */

/** The current slide's own layers (blank canvas, or added on top of a template) and the path to their array. */
export function slideLayers(s: Pick<EditorState, "fmt" | "posts" | "sel">): { path: SlotPath; layers: Layer[] } {
  const slides = slidesFor(s.fmt, s.posts);
  const path = layersPath(slides[Math.min(s.sel, slides.length - 1)]);
  return { path, layers: getIn<Layer[] | undefined>(s, path) ?? [] };
}

/** Replace the layer array at `path` (created on first use for a template slide). */
const setLayers = (path: SlotPath, layers: Layer[]) => useEditor.getState().update(path.slice(0, -1), { [path[path.length - 1]]: layers });

/** The current slide's layers, for components. */
export function useSlideLayers() {
  const fmt = useEditor((s) => s.fmt);
  const posts = useEditor((s) => s.posts);
  const sel = useEditor((s) => s.sel);
  return useMemo(() => slideLayers({ fmt, posts, sel }), [fmt, posts, sel]);
}

/** Slides of the current format, with the selection clamped to them. */
export function useSlides() {
  const fmt = useEditor((s) => s.fmt);
  const posts = useEditor((s) => s.posts);
  const rawSel = useEditor((s) => s.sel);
  const slides = useMemo(() => slidesFor(fmt, posts), [fmt, posts]);
  return { slides, sel: Math.min(rawSel, slides.length - 1) };
}

/** Everything a renderer needs: brand, posts and the slide frame for the chosen size. */
export function useRenderState(): RenderState {
  const brand = useEditor((s) => s.brand);
  const posts = useEditor((s) => s.posts);
  const size = useEditor((s) => s.size);
  return useMemo(() => ({ brand, posts, frame: FRAMES[size] }), [brand, posts, size]);
}

export const renderStateOf = (s: EditorState): RenderState => ({ brand: s.brand, posts: s.posts, frame: FRAMES[s.size] });

/** Value of `path.key` plus a setter, for binding form fields. */
export function useField<T>(path: SlotPath, key: string): [T, (v: T) => void] {
  const value = useEditor((s) => getIn<Record<string, T>>(s, scoped(s, path))[key]);
  const update = useEditor((s) => s.update);
  return [value, (v: T) => update(path, { [key]: v })];
}

export async function loadFileInto(path: SlotPath, file: File | null | undefined) {
  const { setImage, showToast } = useEditor.getState();
  if (!file || !file.type.startsWith("image/")) return showToast("That file is not an image. Use JPG, PNG or WebP.");
  try {
    setImage(path, await readImageFile(file));
  } catch {
    showToast(/hei[cf]/.test(file.type) ? "This browser can't open HEIC photos. Save it as a JPG first, or pick it from Photos." : "Could not read that image.");
  }
}

/** Puts several photos into the dialogue post at once: empty boxes first, then new ones up to the limit. */
export async function addDialoguePhotos(files: File[]) {
  const images = files.filter((f) => f.type.startsWith("image/"));
  const { showToast } = useEditor.getState();
  if (!images.length) return showToast("Those files are not images. Use JPG, PNG or WebP.");
  // The post being edited now, in case another slide is picked while the photos load.
  const path = scoped(useEditor.getState(), ["posts", "dialogue"]);
  const read = await Promise.allSettled(images.map(readImageFile));
  const srcs = read.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  const current = getIn<Posts["dialogue"] | undefined>(useEditor.getState(), path)?.panels;
  if (!current) return;
  const failed = images.length - srcs.length;
  const fill = (p: DialoguePanel, src: string): DialoguePanel => ({ ...p, img: { ...p.img, src, zoom: 1, ox: 0, oy: 0 } });
  const panels = current.map((p) => (p.img.src || !srcs.length ? p : fill(p, srcs.shift()!)));
  while (srcs.length && panels.length < MAX_PANELS) panels.push(fill(dialoguePanel(`photo ${panels.length + 1}`), srcs.shift()!));
  useEditor.getState().update(path, { panels });
  if (srcs.length) showToast(`A post holds up to ${MAX_PANELS} photos, so ${srcs.length} didn't fit.`);
  else if (failed) showToast(failed === 1 ? "Could not read one of those images." : `Could not read ${failed} of those images.`);
}
