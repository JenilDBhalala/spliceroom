import type { FormatId, Posts } from "@/types/post";

/**
 * "Make many posts": one post per line of a pasted list, each a copy of the current post (its look, photo and
 * added layers) with that line's words in place. Parts of a line are split with "|" (a quote's author also with " — ").
 */
export const BULK_MAX = 30;

type BulkFmt = "quote" | "meme" | "scene" | "tweet" | "headline";

interface BulkKind<K extends BulkFmt> {
  /** What one line holds, for the instructions. */
  format: (post: Posts[K]) => string;
  example: (post: Posts[K]) => string;
  /** The words of one line put into a copy of the post. */
  apply: (post: Posts[K], parts: string[]) => Posts[K];
  /** Words to name its file by. */
  name: (post: Posts[K]) => string;
}

const KINDS: { [K in BulkFmt]: BulkKind<K> } = {
  quote: {
    format: () => "quote | who said it",
    example: () => "Small steps every day add up. | Daily reminder\nDone is better than *perfect*. | Unknown\nRest is part of the plan. — Coach Sam",
    apply: (p, [quote, author]) => ({ ...p, quote, author: author ?? "" }),
    name: (p) => p.quote,
  },
  meme: {
    format: (p) => (p.mode === "caption" ? "caption" : "top text | bottom text"),
    example: (p) =>
      p.mode === "caption"
        ? "Me pretending I read the whole group chat\nWhen the WiFi drops for one second\nMy plants after I said I'd water them *tomorrow*"
        : "Me: one more episode | *4 hours later*\nMonday morning me | Friday evening me\nWhen the code works | and you don't know why",
    apply: (p, parts) => (p.mode === "caption" ? { ...p, caption: parts.join(" | ") } : { ...p, top: parts[0], bottom: parts[1] ?? "" }),
    name: (p) => (p.mode === "caption" ? p.caption : `${p.top} ${p.bottom}`),
  },
  scene: {
    format: () => "subtitle | caption above (optional)",
    example: () => "I'm not arguing. I'm explaining why I'm right. | POV: someone asks for your opinion\nWe don't talk about *that* day. | Me and my bank account\nI'll be back in five minutes.",
    apply: (p, [subtitle, caption]) => ({ ...p, subtitle, caption: caption ?? "" }),
    name: (p) => p.subtitle,
  },
  tweet: {
    format: () => "the post text",
    example: () => "Nobody talks about how good it feels to finish your to-do list *before lunch*.\nHot take: breakfast for dinner is the best dinner.\nThe best camera is the one you have with you.",
    apply: (p, parts) => ({ ...p, text: parts.join(" | ") }),
    name: (p) => p.text,
  },
  headline: {
    format: () => "the headline",
    example: () => "Our second store opens *this Saturday*.\nNew menu: 5 dishes you asked for.\nWe're hiring: join the team.",
    apply: (p, parts) => ({ ...p, text: parts.join(" | ") }),
    name: (p) => p.text,
  },
};

export const canBulk = (fmt: FormatId): fmt is BulkFmt => fmt in KINDS;

const kindOf = <K extends BulkFmt>(fmt: K) => KINDS[fmt] as unknown as BulkKind<BulkFmt>;

export const bulkFormat = (fmt: BulkFmt, post: Posts[BulkFmt]) => kindOf(fmt).format(post as never);
export const bulkExample = (fmt: BulkFmt, post: Posts[BulkFmt]) => kindOf(fmt).example(post as never);

/** A line's parts: split at "|", and for a quote at its last " — " / " - " when there's no "|". */
function partsOf(fmt: BulkFmt, line: string): string[] {
  if (line.includes("|")) return line.split("|").map((s) => s.trim());
  if (fmt === "quote") {
    const m = line.match(/^(.*\S)\s+[—–-]\s+([^—–-]+)$/);
    if (m) return [m[1].trim(), m[2].trim()];
  }
  return [line.trim()];
}

/** The posts a list makes: one per non-empty line, up to BULK_MAX (`more` = lines left out). */
export function bulkPosts(fmt: BulkFmt, post: Posts[BulkFmt], text: string): { posts: Posts[BulkFmt][]; more: number } {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const k = kindOf(fmt);
  const posts = lines.slice(0, BULK_MAX).map((l) => k.apply(post as never, partsOf(fmt, l)));
  return { posts, more: Math.max(0, lines.length - BULK_MAX) };
}

/** A short file name from a post's words: `01-small-steps-every-day.png`. */
export function bulkFileName(fmt: BulkFmt, post: Posts[BulkFmt], i: number, ext: string) {
  const words = kindOf(fmt)
    .name(post as never)
    .replace(/\*/g, "")
    .toLowerCase()
    // Letters with their accents and vowel signs (\p{M}) kept, so "café" and Hindi words stay whole.
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .split("-")
    .slice(0, 6)
    .join("-");
  return `${String(i + 1).padStart(2, "0")}${words ? `-${words}` : ""}.${ext}`;
}
