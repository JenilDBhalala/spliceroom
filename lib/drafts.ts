import { create } from "zustand";
import type { FormatId, Posts, PostSize } from "@/types/post";
import { idbGet, idbSet } from "@/lib/db";
import { whenDrawable } from "@/lib/export";
import { renderSlide, slidesFor } from "@/lib/render";
import { renderStateOf, useEditor } from "@/lib/store";

/**
 * "My posts": copies of finished posts, kept on this device. Downloading keeps a copy automatically;
 * downloading again after more edits updates that copy instead of adding another.
 */
export interface SavedPost {
  id: string;
  fmt: FormatId;
  size: PostSize;
  /** The template's whole content (photos included, as data URLs). */
  post: Posts[keyof Posts];
  /** Small JPEG of the first slide. */
  thumb: string;
  at: number;
}

interface Stored {
  list: SavedPost[];
  /** Which saved copy each template's current work belongs to, so saving again updates it. */
  current: Partial<Record<FormatId, string>>;
}

const KEY = "spliceroom.saved.v1";
/** Oldest copies go past this, so photos can't fill the device. */
const LIMIT = 60;
const THUMB_W = 240;

export const useSaved = create<Stored & { loaded: boolean }>(() => ({ list: [], current: {}, loaded: false }));

let loading: Promise<void> | null = null;
/** Reads My posts from the device (once). */
export function loadSaved() {
  loading ??= idbGet<Stored>(KEY)
    .then((s) => useSaved.setState({ list: s?.list ?? [], current: s?.current ?? {}, loaded: true }))
    .catch(() => useSaved.setState({ loaded: true }));
  return loading;
}

async function write(next: Stored) {
  useSaved.setState(next);
  await idbSet(KEY, { list: next.list, current: next.current });
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function thumbnail(s: ReturnType<typeof useEditor.getState>): string {
  const state = renderStateOf(s);
  const c = document.createElement("canvas");
  c.width = THUMB_W;
  c.height = Math.round((THUMB_W * state.frame.H) / state.frame.W);
  renderSlide(c.getContext("2d")!, state, slidesFor(s.fmt, state.posts)[0], THUMB_W / state.frame.W);
  const url = c.toDataURL("image/jpeg", 0.8);
  c.width = c.height = 0;
  return url;
}

/** Keeps a copy of the current post, or updates the copy it came from. Returns false if the device is out of room. */
export async function saveCurrent(): Promise<boolean> {
  await loadSaved();
  const s = useEditor.getState();
  // The thumbnail shows the first slide, with its photos and fonts.
  await whenDrawable(renderStateOf(s), s.fmt, slidesFor(s.fmt, s.posts).slice(0, 1));
  const { list, current } = useSaved.getState();
  const id = current[s.fmt] ?? newId();
  const entry: SavedPost = { id, fmt: s.fmt, size: s.size, post: s.posts[s.fmt as keyof Posts], thumb: thumbnail(s), at: Date.now() };
  try {
    await write({ list: [entry, ...list.filter((p) => p.id !== id)].slice(0, LIMIT), current: { ...current, [s.fmt]: id } });
    return true;
  } catch {
    return false;
  }
}

/** Opens a saved post in place of that template's current work (the caller offers Undo). */
export async function openSaved(p: SavedPost) {
  await loadSaved();
  const { posts } = useEditor.getState();
  useEditor.setState({ fmt: p.fmt, size: p.size, posts: { ...posts, [p.fmt]: p.post }, sel: 0, mode: "slide", activeSlot: null, textSel: null, layerSel: null });
  const { list, current } = useSaved.getState();
  await write({ list, current: { ...current, [p.fmt]: p.id } }).catch(() => {});
}

export async function deleteSaved(id: string) {
  await loadSaved();
  const { list, current } = useSaved.getState();
  const keep = Object.fromEntries(Object.entries(current).filter(([, v]) => v !== id));
  await write({ list: list.filter((p) => p.id !== id), current: keep }).catch(() => {});
}

/**
 * Adds posts from a backup to My posts. A post already here (same id) keeps whichever copy is newer.
 * Returns how many were new, or -1 if the device is out of room.
 */
export async function importSaved(posts: SavedPost[]): Promise<number> {
  await loadSaved();
  const { list, current } = useSaved.getState();
  const byId = new Map(list.map((p) => [p.id, p]));
  let added = 0;
  for (const p of posts) {
    const have = byId.get(p.id);
    if (!have) added++;
    if (!have || p.at > have.at) byId.set(p.id, p);
  }
  try {
    await write({ list: [...byId.values()].sort((a, b) => b.at - a.at).slice(0, LIMIT), current });
    return added;
  } catch {
    return -1;
  }
}

/** After "Start over", the template's next work is a new post, not an edit of the last saved one. */
export async function forgetCurrent(fmt: FormatId) {
  // Load first: writing before the saved list is read would replace it with an empty one.
  await loadSaved();
  const { list, current } = useSaved.getState();
  if (!current[fmt]) return;
  const next = { ...current };
  delete next[fmt];
  await write({ list, current: next }).catch(() => {});
}
