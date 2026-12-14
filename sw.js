/* Day Lab service worker: network first, cached copy when offline. Raise CACHE on every publish.
   All G.Z aLAB apps share gzfilm.github.io, so only this app's own old caches (PRE) are deleted, and only its own cache is read. */
const PRE = "daylab-", CACHE = PRE + "v0.8.1";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./geo/countries-110m.json"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); return res; })
    .catch(() => caches.open(CACHE).then(c => c.match(r).then(m => m || c.match("./")))));
});
