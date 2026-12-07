const CACHE='songtuan-open-preview-v1';
const urls=['/','/ui.mjs','/games.mjs','/games.css','/adapter.mjs','/storage.mjs','/room.wasm','/room.svg','/pet.svg','/cone.svg','/garden.svg','/trail.svg','/creek.svg','/rain.svg'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(urls);await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.origin!==self.location.origin || !urls.includes(u.pathname)||u.search||e.request.method!=='GET')return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);
 try{const r=await fetch(e.request);if(r.ok)return r;}catch{}
 const saved=await c.match(u.pathname);return saved||Response.error();})());
});
