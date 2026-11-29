// Version 1.4 – immer zuerst frisch vom Server laden, Cache nur offline
const C="mpk-v4";
self.addEventListener("install",e=>{self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  if (e.request.method!=="GET") return;
  e.respondWith(fetch(e.request,{cache:"no-store"}).then(r=>{ if (r.ok){ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request,cp)); } return r; }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
