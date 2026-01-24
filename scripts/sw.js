/* Halfpan service worker. Built by scripts/make-sw.mjs, which fills in
 * the version and the file list from the finished export.
 *
 *   Install   store every page and file the site needs, so one visit is enough
 *   Pages     network first with a short wait, then the stored copy, then /offline/
 *   Files     stored copy first; their names change when their content does
 *   Update    a new version waits until you press Refresh
 *   Share     a picture sent from another app is kept for the easel
 */

const VERSION = "__VERSION__";
const FILES = __FILES__;
const CACHE = `halfpan-${VERSION}`;
const PICTURE = "halfpan-picture";
const PATIENCE = 2500;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Unchanged files come from the previous version instead of the network.
      const fetchOne = async (url) => {
        const hashed = url.startsWith("/_next/static/");
        const have = hashed && (await caches.match(url));
        const response = have || (await fetch(url, { cache: hashed ? "default" : "reload" }));
        if (!response.ok) throw new Error(`${response.status} ${url}`);
        await cache.put(url, response);
      };
      const queue = [...FILES];
      const worker = async () => {
        while (queue.length) await fetchOne(queue.shift());
      };
      await Promise.all(Array.from({ length: 6 }, worker));
      // Nothing to disturb on the very first visit.
      if (!self.registration.active) await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE && key !== PICTURE) await caches.delete(key);
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "skip-waiting") self.skipWaiting();
});

/** Stored under its folder address, without the query. */
const stored = async (url) => {
  const cache = await caches.open(CACHE);
  const path = url.pathname;
  return (await cache.match(path)) || (/\.\w+$/.test(path) || path.endsWith("/") ? undefined : cache.match(`${path}/`));
};

async function page(request, url) {
  const saved = await stored(url);
  const network = fetch(request);
  if (!saved) return network.catch(async () => (await caches.match("/offline/")) || Response.error());
  // A slow line should not keep anyone from a page that is already here.
  const slow = new Promise((resolve) => setTimeout(() => resolve(saved.clone()), PATIENCE));
  return Promise.race([network.then((r) => (r.status >= 500 ? saved.clone() : r)), slow]).catch(() => saved);
}

/** The share menu posts a form. Keep the picture, then open the studio on it. */
async function shared(request) {
  try {
    const file = (await request.formData()).get("picture");
    if (file?.size) {
      const cache = await caches.open(PICTURE);
      await cache.put("/__picture", new Response(file, { headers: { "Content-Type": file.type, "x-name": encodeURIComponent(file.name || "Shared picture") } }));
    }
  } catch {
    // Open the studio anyway.
  }
  return Response.redirect("/studio/?shared", 303);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method === "POST" && url.pathname === "/studio/" && url.origin === self.location.origin) {
    event.respondWith(shared(request));
    return;
  }
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(page(request, url));
    return;
  }
  event.respondWith(
    (async () => {
      const saved = await stored(url);
      if (saved && url.pathname.startsWith("/_next/static/")) return saved;
      // Route data and pictures: fresh when online, stored when not.
      return fetch(request).catch(() => saved || Response.error());
    })()
  );
});
