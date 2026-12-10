const CACHE = "meat-eat-1796909245";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET" || new URL(req.url).origin !== location.origin) return; // la synchro (Google) n'est jamais interceptée
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try{
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 3000);
      const res = await fetch(req, { signal: ctl.signal, cache: "no-store" }); clearTimeout(t);
      if(res && res.ok) cache.put(req, res.clone());
      return res;
    }catch(err){
      return (await cache.match(req, {ignoreSearch:true})) || (await cache.match("index.html")) || Response.error();
    }
  })());
});
