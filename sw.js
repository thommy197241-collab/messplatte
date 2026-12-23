// Version 2.0 – online immer frisch vom Server, offline aus dem Speicher (App läuft auch ohne Netz)
const C="mpk-v11";
const CORE=["./","index.html","teil.html","manifest.json","icon-180.png","icon-512.png","messen-beispiel.png"];
self.addEventListener("install",e=>{ self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>fetch(u,{cache:"no-store"}).then(r=>r.ok&&c.put(u,r)).catch(()=>{}))))); });
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const rq=e.request; if (rq.method!=="GET" || !rq.url.startsWith(self.location.origin)) return;
  const u=new URL(rq.url);
  if (u.pathname.endsWith("version.txt")) return; // Versionsprüfung nur online, nie aus dem Speicher
  const nav=rq.mode==="navigate";
  // 4.20: nur die App selbst unter index.html ablegen; andere Seiten (Etikett teil.html) unter eigenem Namen
  const app=/\/(index\.html)?$/.test(u.pathname), ablage=nav?(app?"index.html":u.pathname):rq;
  const fromCache=()=>caches.match(rq,{ignoreSearch:true}).then(r=>r||(nav&&app?caches.match("index.html"):undefined));
  // schlechtes Netz in der Halle: nach 5 s den Speicher nehmen
  const net=fetch(rq,{cache:"no-store"}).then(r=>{ if (r.ok){ const cp=r.clone(); caches.open(C).then(c=>c.put(ablage,cp)); } return r; });
  e.respondWith(new Promise(res=>{ let done=false;
    const fin=r=>{ if (!done){ done=true; clearTimeout(t); res(r); } };
    const t=setTimeout(()=>{ fromCache().then(r=>{ if (r) fin(r); }); },5000);
    net.then(fin).catch(()=>fromCache().then(r=>fin(r||Response.error())));
  }));
});
