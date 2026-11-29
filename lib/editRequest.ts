import { create } from "zustand";

/**
 * Which text field to jump to: set when text is tapped on the post, read by the field that edits it
 * (`TextField`'s `edits`). Kept out of the editor store: it's a moment, not something to save or undo.
 */
export const useEditRequest = create<{ key: string | null; at: number }>(() => ({ key: null, at: 0 }));

/** Ask the panel to bring up the field for this text: a template block key ("meme.top") or `layer:<id>`. */
export const requestEdit = (key: string) => useEditRequest.setState({ key, at: Date.now() });
