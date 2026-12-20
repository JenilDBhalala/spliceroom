import type { FormatId, PostSize } from "@/types/post";
import { importSaved, loadSaved, useSaved, type SavedPost } from "@/lib/drafts";
import { restoreWork, savedWorkOf, useEditor, type SavedWork } from "@/lib/store";
import { FRAMES } from "@/lib/render";

/**
 * A backup file: the work in progress, page details and My posts, photos included, in one .json file.
 * Everything else is kept only in this browser, so this is how work survives cleared data or moves to another device.
 */
interface Backup {
  app: "spliceroom";
  version: 1;
  /** When it was made (ms). */
  at: number;
  work: SavedWork;
  saved: SavedPost[];
}

/** Downloads a backup of everything, as `spliceroom-backup-2026-12-20.json`. Resolves the number of My posts in it. */
export async function downloadBackup(): Promise<number> {
  await loadSaved();
  const saved = useSaved.getState().list;
  const backup: Backup = { app: "spliceroom", version: 1, at: Date.now(), work: savedWorkOf(useEditor.getState()), saved };
  const blob = new Blob([JSON.stringify(backup)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `spliceroom-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return saved.length;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** A My posts entry from a file, if it has what one needs to open and show. */
function validPost(p: unknown, posts: object): p is SavedPost {
  return (
    isObj(p) &&
    typeof p.id === "string" &&
    typeof p.fmt === "string" &&
    p.fmt in posts &&
    typeof p.size === "string" &&
    p.size in FRAMES &&
    isObj(p.post) &&
    typeof p.thumb === "string" &&
    typeof p.at === "number"
  );
}

export type RestoreResult = { ok: true; added: number; skipped: number } | { ok: false; reason: string };

/** Restores a backup file: its work replaces the current work (Undo brings it back), its My posts are added. */
export async function restoreBackup(file: File): Promise<RestoreResult> {
  let data: unknown;
  try {
    data = JSON.parse(await file.text());
  } catch {
    return { ok: false, reason: "That file isn't a Spliceroom backup." };
  }
  if (!isObj(data) || data.app !== "spliceroom" || !isObj(data.work)) return { ok: false, reason: "That file isn't a Spliceroom backup." };
  if (typeof data.version !== "number" || data.version > 1) return { ok: false, reason: "This backup is from a newer Spliceroom. Reload the page to update, then try again." };

  const { posts } = useEditor.getState();
  const work = data.work as Partial<SavedWork> & { fmt?: FormatId; size?: PostSize };
  restoreWork({
    brand: isObj(work.brand) ? (work.brand as SavedWork["brand"]) : undefined,
    posts: isObj(work.posts) ? (work.posts as SavedWork["posts"]) : undefined,
    fmt: work.fmt,
    size: work.size,
  });

  const list = Array.isArray(data.saved) ? data.saved : [];
  const good = list.filter((p): p is SavedPost => validPost(p, posts));
  const added = good.length ? await importSaved(good) : 0;
  if (added < 0) return { ok: false, reason: "Your work is restored, but this device is out of room for the backup's My posts." };
  return { ok: true, added, skipped: list.length - good.length };
}
