/* Playfinity 3.10.31 — offline app shell; ranking and multiplayer stay network-only. */
'use strict';
const base=new URL(self.registration.scope);
const prefix='playfinity-pwa:'+base.pathname+':';
const cacheName=prefix+'3.10.31';
const shell=['index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png'].map(x=>new URL(x,base).href);
const optional=['https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'];
async function warm(cache,url){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),6000);try{const r=await fetch(url,{mode:'cors',signal:controller.signal,cache:'reload'});if(r.ok)await cache.put(url,r);}catch(e){}finally{clearTimeout(timer);}}
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(cacheName);await c.addAll(shell.map(x=>new Request(x,{cache:'reload'})));await Promise.all(optional.map(x=>warm(c,x)));})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='PF_ACTIVATE')event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const url=new URL(req.url);const isHome=url.origin===base.origin&&(url.pathname===base.pathname||url.pathname===new URL('index.html',base).pathname);const asset=shell.includes(url.href);const lib=optional.includes(url.href);if(!isHome&&!asset&&!lib)return;
 event.respondWith((async()=>{const c=await caches.open(cacheName);const key=isHome?shell[0]:url.href;if(isHome){try{const res=await fetch(req,{cache:'no-cache'});if(res.ok){try{await c.put(key,res.clone());}catch(e){}return res;}}catch(e){}const hit=await c.match(key);if(hit)return hit;return Response.error();}const hit=await c.match(key);if(hit)return hit;const res=await fetch(req);if(res.ok&&res.type!=='opaque')await c.put(key,res.clone());return res;})());
});
