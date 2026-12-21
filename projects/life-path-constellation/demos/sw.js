/* Anchor service worker: keeps the app shell available offline.
   Never touches Supabase requests, so account data always comes from the server. */
const CACHE = "anchor-v2.0.1";
const SHELL = ["./", "./index.html", "./changelog.html", "./manifest.webmanifest", "./icons/favicon.svg", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];
const RUNTIME_HOSTS = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("anchor-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const fromNetwork = (req) => fetch(req).then((res) => {
  if (res && res.ok && (res.type === "basic" || res.type === "cors")) {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
  }
  return res;
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameScope = url.origin === location.origin && url.pathname.startsWith(new URL("./", self.registration.scope).pathname);

  // Pages: try the network first so updates show up, fall back to the cached app offline
  if (req.mode === "navigate" && sameScope) {
    e.respondWith(fromNetwork(req).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("./index.html"))));
    return;
  }
  // App files, the Supabase library and fonts: answer from cache, refresh in the background
  if (sameScope || RUNTIME_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.match(req).then((hit) => {
      const net = fromNetwork(req).catch(() => hit);
      return hit || net;
    }));
  }
  // Everything else (including Supabase) goes straight to the network
});
