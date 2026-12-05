// Tiny IndexedDB key-value store for drafts. Values are structured-cloned, so large
// image data URLs are stored as-is without JSON round trips.
const DB = "spliceroom";
const STORE = "kv";

/** Where the editor keeps its work in progress (read by the home page to offer "Continue"). */
export const DRAFT_KEY = "editor";

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req.result as T);
        tx.onerror = tx.onabort = () => reject(tx.error ?? req.error);
      }),
  );
}

export const idbGet = <T>(key: string) => run<T | undefined>("readonly", (s) => s.get(key));
export const idbSet = (key: string, value: unknown) => run<void>("readwrite", (s) => s.put(value, key));
export const idbDel = (key: string) => run<void>("readwrite", (s) => s.delete(key));
/** Removes everything this site saved in IndexedDB (the editor's work and My posts). */
export const idbClear = () => run<void>("readwrite", (s) => s.clear());
