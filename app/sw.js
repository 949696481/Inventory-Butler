const CACHE_NAME = "kucun-guanjia-v19";
const ASSETS = ["./index.html", "./config.js", "./manifest.json", "./icon-192.png", "./icon-512.png",
  "./logo.svg"];
self.addEventListener("install", event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(ASSETS.map(path => new Request(new URL(path, self.location.href), { cache: "reload" })));
  await self.skipWaiting();
})()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => /^kucun-guanjia-v\d+$/.test(k) && k !== CACHE_NAME).map(k => caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  const scope = self.registration.scope;
  if (event.request.method !== "GET" || !url.href.startsWith(scope)) return;
  const path = url.pathname.slice(new URL(scope).pathname.length) || "index.html";
  if (!ASSETS.includes("./" + path)) return;
  event.respondWith(caches.open(CACHE_NAME).then(async cache =>
    (await cache.match(new URL(path, scope))) || fetch(event.request)));
});
