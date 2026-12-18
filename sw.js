// Hungriger Drache – Offline-Speicher für die App (nur auf GitHub Pages aktiv)
const CACHE='hd-v2-4';
const FILES=['./','index.html','manifest.webmanifest','js/data.js','js/art.js','js/skins.js','js/icons.js','js/game.js','js/app.js','fonts/lilita-one.woff2','fonts/nunito.woff2','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// erst aus dem Speicher (schnell, offline), im Hintergrund die neue Version holen
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const net=fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r});
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||net).catch(()=>caches.match('index.html')));
  e.waitUntil(net.then(()=>{},()=>{}))});
