const C='bat-tracker-v4',T='bat-tracker-tiles';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','leaflet.js','leaflet.css','images/layers.png','images/layers-2x.png'];
const TILE=/tile\.opentopomap\.org|tile\.openstreetmap\.org|arcgisonline\.com/;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==T).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  if(TILE.test(e.request.url)){ // map tiles: cache first, keep every tile viewed for offline use
    e.respondWith(caches.open(T).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{c.put(e.request,r.clone());return r}))));return}
  // app files: network first so updates arrive, cache when offline
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
