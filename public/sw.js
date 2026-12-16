const cacheName='celebra-static-v3'
const files=['./app.webmanifest','./icon192.png','./icon512.png'].map(f=>new URL(f,self.location).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(files.includes(e.request.url))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))
})
