import { idbClear } from "@/lib/db";
import { stopSaving } from "@/lib/store";

/**
 * Deletes everything Spliceroom keeps in this browser: the work in progress, My posts, page details,
 * settings, the cookie choice and the offline copy of the app. Then starts over on the home page.
 */
export async function deleteAllData() {
  stopSaving();
  await idbClear().catch(() => {});
  try {
    localStorage.clear();
  } catch {}
  if ("caches" in window) await Promise.all((await caches.keys()).map((k) => caches.delete(k))).catch(() => {});
  if ("serviceWorker" in navigator) {
    const regs = await navigator.serviceWorker.getRegistrations().catch(() => []);
    await Promise.all(regs.map((r) => r.unregister())).catch(() => {});
  }
  location.replace("/");
}
