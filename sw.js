const C="sm-math-v1";
self.addEventListener("install",e=>{self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(clients.claim());});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  const cdn=u.hostname.includes("jsdelivr")||u.hostname.includes("cdnjs")||u.hostname.includes("gstatic");
  if(cdn){
    e.respondWith(caches.open(C).then(async c=>{
      const hit=await c.match(e.request);
      const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;}).catch(()=>hit);
      return hit||net;
    }));
  }
});
