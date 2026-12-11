// Redress offline cache. Bump VERSION on every deploy.
const VERSION='redress-v6';
const CORE=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','breaches.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  // breach library: network first so new breaches appear, cache as fallback
  if(url.pathname.endsWith('breaches.json')){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(VERSION).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));return}
  // pages: network first, so updates show straight away; saved copy when offline
  if(e.request.mode==='navigate'||url.pathname.endsWith('.html')||url.pathname==='/'){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(VERSION).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(h=>h||caches.match('index.html'))));return}
  // everything else, fonts included: cache first
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok&&(url.origin===location.origin||url.hostname.endsWith('gstatic.com')||url.hostname.endsWith('googleapis.com'))){const c=r.clone();caches.open(VERSION).then(x=>x.put(e.request,c))}return r})));
});
