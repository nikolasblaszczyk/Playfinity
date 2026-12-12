/* Playfinity — shell-v2, automatic version handshake and safe cached updates. */
'use strict';
const base=new URL(self.registration.scope);
const prefix='playfinity-pwa:'+base.pathname+':';
const cacheName=prefix+'shell-v2';
const shell=['index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png'].map(x=>new URL(x,base).href);
const home=shell[0];
const libs=['https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'];
const allowed=new Set([...shell,...libs]);
let refreshing=null,lastCheck=0;
function validHTML(r){return r&&r.ok&&r.status===200&&/text\/html|application\/xhtml\+xml/i.test(r.headers.get('content-type')||'');}
async function fetchBounded(url,ms,consume){const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),ms);try{const r=await fetch(url,{cache:'no-cache',signal:ctl.signal});return await consume(r);}finally{clearTimeout(timer);}}
// Read only the document header; the full game can be more than 20 MB.
async function buildOf(response){
 if(!validHTML(response))return '';
 const reader=response.body?.getReader();if(!reader)return '';
 const decoder=new TextDecoder();let head='',size=0;
 try{while(size<16384){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;head+=decoder.decode(value,{stream:true});const match=head.match(/<meta\s+name=["']playfinity-build["']\s+content=["'](\d+\.\d+\.\d+)["']/i);if(match)return match[1];if(/<\/head>/i.test(head))break;}return '';}finally{reader.cancel().catch(()=>{});}
}
async function announce(build){for(const c of await self.clients.matchAll({type:'window',includeUncontrolled:false}))c.postMessage({type:'PF_HTML_UPDATED',build});}
function refresh(cache,prior){
 if(refreshing)return refreshing;
 if(Date.now()-lastCheck<15000)return Promise.resolve();
 lastCheck=Date.now();
 refreshing=(async()=>{
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),30000);
  try{
   const headers=new Headers(),tag=prior?.headers.get('etag'),modified=prior?.headers.get('last-modified');
   if(tag)headers.set('If-None-Match',tag);else if(modified)headers.set('If-Modified-Since',modified);
   const r=await fetch(home,{cache:'no-cache',headers,signal:ctl.signal});
   if(r.status===304||!validHTML(r))return;
   const newTag=r.headers.get('etag'),newTime=r.headers.get('last-modified');
   if(prior&&((tag&&newTag&&tag===newTag)||(!tag&&!newTag&&modified&&modified===newTime)))return;
   const build=await buildOf(r.clone());
   // Require the version marker for upgrades; do not cache an error/maintenance page.
   if(!build)return;
   await cache.put(home,r); // only after the whole HTML arrives
   if(prior)await announce(build);
  }finally{clearTimeout(timer);}
 })().catch(()=>{}).finally(()=>{refreshing=null;});
 return refreshing;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 // Reuse a working copy on upgrade; no need to download the whole game to activate.
 for(const name of (await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==cacheName).reverse()){
  const old=await caches.open(name);
  for(const key of allowed){if(await c.match(key))continue;const hit=await old.match(key);if(hit&&(key!==home||validHTML(hit)))await c.put(key,hit);}
 }
 if(!validHTML(await c.match(home)))await fetchBounded(home,30000,async r=>{if(!validHTML(r))throw Error('Missing app shell');await c.put(home,r);});
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 // The new cache already contains a complete HTML before old app caches are removed.
 const c=await caches.open(cacheName);
 if(validHTML(await c.match(home)))for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='PF_ACTIVATE')event.waitUntil(self.skipWaiting());
 if(event.data?.type==='PF_REFRESH_HTML')event.waitUntil((async()=>{const c=await caches.open(cacheName);await refresh(c,await c.match(home));})());
 // Reply with the version of the complete HTML actually present in the offline cache.
 if(event.data?.type==='PF_CHECK_UPDATE102'){
  const port=event.ports?.[0];
  event.waitUntil((async()=>{let build='';try{const c=await caches.open(cacheName);await refresh(c,await c.match(home));build=await buildOf(await c.match(home));}catch(e){}finally{port?.postMessage({type:'PF_BUILD102',build});port?.close();}})());
 }
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const u=new URL(req.url);
 const isHome=u.origin===base.origin&&(u.pathname===base.pathname||u.pathname===new URL(home).pathname)&&(req.mode==='navigate'||req.destination==='document'||req.destination==='');
 if(!isHome&&!allowed.has(u.href))return;
 const lookup=(async()=>{const c=await caches.open(cacheName);return {c,hit:await c.match(isHome?home:u.href)};})();
 if(isHome){
  // Register lifetime synchronously, but do not make a cached navigation await the network.
  event.waitUntil(lookup.then(({c,hit})=>validHTML(hit)?refresh(c,hit):undefined).catch(()=>{}));
  event.respondWith(lookup.then(async({c,hit})=>{
   if(validHTML(hit))return hit;
   try{return await fetchBounded(home,30000,async r=>{if(!validHTML(r))throw Error('Unavailable');await c.put(home,r.clone());return r;});}
   catch(e){return new Response('<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Playfinity</title><body style="background:#0b1416;color:#eee;font:18px system-ui;padding:24px"><h1>Playfinity</h1><p>Nie ma jeszcze zapisanej kopii gry. Połącz się z internetem i spróbuj ponownie.</p><button onclick="location.reload()">Spróbuj ponownie</button></body></html>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});}
  }).catch(()=>fetch(req)));return;
 }
 event.respondWith(lookup.then(async({c,hit})=>{if(hit)return hit;return fetchBounded(u.href,15000,async r=>{if(r.ok&&r.type!=='opaque')try{await c.put(u.href,r.clone());}catch(e){}return r;});}));
});

/* Playfinity 3.10.43 — Web Push. Keep the existing offline cache and startup. */
self.addEventListener('message',event=>{
 if(event.data?.type==='PF_PUSH_PING43')event.ports?.[0]?.postMessage({type:'PF_PUSH_READY43'});
});
self.addEventListener('push',event=>{
 event.waitUntil((async()=>{
  let p={};try{p=event.data?.json()||{};}catch(e){}
  const invite=p.kind==='invite', id=typeof p.id==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(p.id)?p.id:'general';
  const expired=invite&&Number.isFinite(p.expires)&&Date.now()>p.expires;
  const title=invite?'Playfinity · zaproszenie do gry':'Playfinity';
  const body=expired?'Zaproszenie mogło już wygasnąć. Sprawdź zaproszenia w aplikacji.':typeof p.body==='string'?p.body.slice(0,240):'Masz nowe powiadomienie.';
  await self.registration.showNotification(title,{body,icon:new URL('icon-192.png',base).href,badge:new URL('icon-192.png',base).href,tag:'pf-'+id,data:{invite},renotify:false});
 })());
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const invite=event.notification.data?.invite===true;
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const existing=windows.find(c=>{try{const u=new URL(c.url);return u.origin===base.origin&&(u.pathname===base.pathname||u.pathname===new URL(home).pathname);}catch(e){return false;}});
  if(existing){await existing.focus();if(invite)existing.postMessage({type:'PF_OPEN_INVITES43'});return;}
  const target=new URL(base.href);if(invite)target.searchParams.set('pfPush','invites');await self.clients.openWindow(target.href);
 })());
});
