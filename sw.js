// Makes the app installable and usable offline. Online, the newest files are always fetched first.
const CACHE = "kitchen-inventory-v1";
const FILES = ["./", "index.html", "style.css", "app.js", "items.js", "sync.js", "jspdf.umd.min.js", "jspdf.plugin.autotable.min.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// Both apps can share one web address, so only remove this app's old caches.
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("kitchen-inventory-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const ours = url.origin === location.origin || url.href.startsWith("https://www.gstatic.com/firebasejs/");
  if (e.request.method !== "GET" || !ours) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    try {
      const res = await fetch(e.request);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  }));
});
