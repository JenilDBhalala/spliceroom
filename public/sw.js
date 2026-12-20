// Spliceroom service worker: lets the installed app open offline.
// Pages: network first (always fresh when online), cached copy when offline; the editor (/create)
// is the fallback for any page that wasn't visited before, so the installed app always opens.
// Hashed build assets, fonts and icons: cache first (their URLs change when content does).
// Pages and build files are cached apart, so old builds' files can be dropped without touching the pages.
const CACHE = "spliceroom-v3";
const STATIC = "spliceroom-static-v1";
const OFFLINE_PAGE = "/create";
/**
 * Build files kept at most (one build is about 70). Every deploy adds new hashed files and nothing asks for the
 * old ones again, so without a limit the cache grows with each release. The oldest go first; a file still in use
 * that gets dropped is fetched and cached again the next time a page asks for it.
 */
const STATIC_LIMIT = 300;

async function trimStatic() {
  const c = await caches.open(STATIC);
  const keys = await c.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - STATIC_LIMIT)).map((k) => c.delete(k)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.add(OFFLINE_PAGE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== STATIC).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isStatic = (url) =>
  url.pathname.startsWith("/_next/static/") || /\.(woff2|png|svg|ico|webmanifest)$/.test(url.pathname);

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Each page under its own address (the editor's without ?t=, which it reads only once).
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(url.pathname, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(url.pathname)) || caches.match(OFFLINE_PAGE)),
    );
    return;
  }

  if (isStatic(url)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              event.waitUntil(
                caches
                  .open(STATIC)
                  .then((c) => c.put(req, copy))
                  .then(trimStatic),
              );
            }
            return res;
          }),
      ),
    );
  }
});
