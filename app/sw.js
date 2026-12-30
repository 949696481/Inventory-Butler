const CACHE_NAME = "kucun-guanjia-v21";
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
self.addEventListener("push",event=>{
  const data=event.data?.json()||{};
  const count=Number(data.count)||1;
  const body=data.lang==="en" ? (count===1?"One category still needs a stock count.":count+" categories still need stock counts.") : "今天还有 "+count+" 个分类未盘点，点开查看。";
  event.waitUntil(self.registration.showNotification("SHED",{body,tag:data.tag||"shed-count",icon:"./icon-192.png",badge:"./icon-192.png"}));
});
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:"window"});
    const app=windows.find(w=>w.url.startsWith(self.registration.scope));
    if(app){await app.focus();app.postMessage("checkCounts");return;}
    await self.clients.openWindow(new URL("index.html",self.registration.scope).href);
  })());
});
