/* Fast & offline: the app opens from its saved copy instantly, then quietly checks for a newer version. */
const C="rp-v3",IMG=/\/(her|him|us)-\d+\.jpg$/;
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin)return;
 if(IMG.test(u.pathname)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(C).then(x=>x.put(r,c))}return res})));return}
 e.respondWith(caches.open(C).then(async c=>{const m=await c.match(r,{ignoreSearch:true}),net=fetch(r).then(res=>{if(res.ok){const sg=h=>h.get("etag")||h.get("last-modified")||h.get("content-length"),old=m&&sg(m.headers),nw=sg(res.headers);c.put(r,res.clone());if(old&&nw&&old!==nw&&(r.mode==="navigate"||/\/$|index\.html$/.test(u.pathname)))e.waitUntil(new Promise(ok=>setTimeout(()=>{self.clients.matchAll().then(cs=>cs.forEach(x=>x.postMessage("updated")));ok()},2500)))}return res}).catch(()=>m);e.waitUntil(net);return m||net}))});
