import type { Posts } from "@/types/post";
import { useEditor, type EditorState } from "@/lib/store";

/** Instagram's caption limits: 2,200 characters, and (since December 2025) 5 hashtags a post. */
export const CAPTION_MAX = 2200;
export const HASHTAG_MAX = 5;

/** Hashtags in a caption: # then letters, digits or _ (as Instagram links them). */
export const hashtagsIn = (text: string) => text.match(/#[\p{L}\p{N}_]+/gu)?.length ?? 0;

/** Characters as Instagram counts them: an emoji is one, not two code units. */
export const captionLength = (text: string) => [...text].length;

/** The current post's caption (the whole carousel's, whichever slide is selected). */
export const captionOf = (s: Pick<EditorState, "fmt" | "posts">) => (s.posts[s.fmt as keyof Posts] as { igCaption?: string }).igCaption ?? "";

/**
 * Puts the current post's caption on the clipboard. Call it straight from a tap: browsers only let a page
 * write the clipboard right after one. Resolves false when there is no caption or the browser refused.
 */
export async function copyCaption(): Promise<boolean> {
  const text = captionOf(useEditor.getState()).trim();
  if (!text || !navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
