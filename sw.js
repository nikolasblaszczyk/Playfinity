/* Playfinity — shell-v2, automatic version handshake and safe cached updates. */
'use strict';
const base=new URL(self.registration.scope);
// Separate namespace: legacy workers may clean their own caches during a concurrent offline download.
const legacyPrefix='playfinity-pwa:'+base.pathname+':';
const prefix='playfinity-pwa-v2:'+base.pathname+':';
const cacheName=prefix+'shell-'+ '3.15.76-newyear-2027-1-pwa-update-v4';
const shell=['index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png'].map(x=>new URL(x,base).href);
const home=shell[0];
// Refresh the PWA artwork independently of the HTML build number.
const iconRevision='newyear-2027-1';
const iconHashes={"icon-180.png":"df489041dbe08162c5763593944fea6db920b0c56fa705ad16111fa46e13ce89","icon-192.png":"b929f0428ad908bbd586156a0ecb64e48fa59594c01dd64c6293aabd8b809a95","icon-512.png":"713459ae72d06e79648f57a3693db3417e33d11d4f4214df079f4e873336d643","icon-maskable-512.png":"4537c494278480ce61b2ef6d3491e0939df124454cb7f732f1fde30dbe9ac63b"};
const iconURLs=new Map(Object.entries(iconHashes).flatMap(([name,hash])=>[name,name+'?v='+iconRevision].map(path=>[new URL(path,base).href,hash])));
const manifestURL=new URL('manifest.json',base).href;
const freshBranding=new Set([manifestURL,...iconURLs.keys()]);
const libs=['https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'];
const allowed=new Set([...shell,...libs,...freshBranding]);
const targetBuild='3.15.76';
const assetHashes=new Map(Object.entries({"bowling-card.webp":"29da4556e6fd39b7a552b3f6099052f38843053dbc8ee3b57db80c293822caac","bowling.html":"8e21d32a51347108f74beeaad39980d6928fde17cb83d36269bcab6e9e7e0ff9","chromix.html":"6899d924c3806f7d1c937dbe2ac101188e89be7f558421fd8ce9074f7ad36c4d","games/achim-b1aa626d856c4a80.json":"b1aa626d856c4a8034f2eb839686c85a819c7cf07f24e4c44dea830b23361a2d","assets/webp-9ded27e0d22d956a.webp":"9ded27e0d22d956a0dbbadaddb00ac250aff950aee853d9edec6821713bb1fe3","assets/webp-e175c2259ddce396.webp":"e175c2259ddce3964fe69b0d8bdbc4ff863177aa97b123db19f127ea1737d65c","assets/webp-e0e29053a0125448.webp":"e0e29053a01254487b4f20202d4bc70aecb83435c29520b5a875751967a722bb","assets/webp-87e0b26097c40dd2.webp":"87e0b26097c40dd273018d8cc8ecdcaedc832f887a24f06337b6ba24bde94e04","assets/webp-40f23f13713509ce.webp":"40f23f13713509ce743154e75414dd59a2af54b84e09d48ab2c9accaff711087","assets/webp-a10ba6d6ecd3226a.webp":"a10ba6d6ecd3226ae27f4f24adcc3b63a5e30d31189fba7a4f16dea42fd6c457","assets/webp-e919d2d62eee1cbd.webp":"e919d2d62eee1cbd0c060c0686ee5d4e29afc2860cf01f6c54ad2dfbfb78ed85","assets/webp-3db5f848c9146c89.webp":"3db5f848c9146c8900caa153ee76d9b6d67bd7273317fa71b09836e5044d71a8","assets/webp-5a878ee6d7073fd0.webp":"5a878ee6d7073fd0bc634ef504a3d06fe8e4e58b80f6e9efbb1b0eadaefd1551","assets/webp-c4e8a774120b7548.webp":"c4e8a774120b7548de79ea841f240f7eb4899ce06547cdfeb38a6bfcbfa6c3ba","assets/webp-e1d3db33b2790d51.webp":"e1d3db33b2790d51770170dcefa06e997a4524cb4848e34c366bac73673c982c","assets/webp-e2a1fe1eafa92687.webp":"e2a1fe1eafa926872e0da010e7107bd05e1d03b0a654723a83614452bb928409","assets/webp-d1f68fbd404ced84.webp":"d1f68fbd404ced848f0bbf536d26d7762bdcf55efeb0f1f56593f8a008e231dc","assets/webp-878444cb0a574882.webp":"878444cb0a574882d54a523488429c4b08987885375110bd60cfb35aa2df9cb2","assets/webp-32c8f141ad9f16c9.webp":"32c8f141ad9f16c9d91033e971d2706773d3348f43360a28dbe3ac7e0352114e","assets/webp-6c4e3ba8f64e046a.webp":"6c4e3ba8f64e046af528fbe5e4317b16168f1baba208a90f3908e13a618df0fe","assets/webp-39bfc25b60ede50d.webp":"39bfc25b60ede50d3fe5ab010b00dcbfe7366184f291a0b801f7417e3a795451","assets/webp-bc3ddf16c4b83f13.webp":"bc3ddf16c4b83f13d4d352c7b1801943652d7911814fb02650bf5bc20b04ba76","assets/webp-fb8a3fc1e4039c64.webp":"fb8a3fc1e4039c640e062bc610d6af20b21b2b37f1f16a3860f8e4c6dfe39ca6","assets/webp-ec2b17fdc269338f.webp":"ec2b17fdc269338f2a6e5e2a655e8ef829a38e24bbb74ed5be46d112c5fb55e5","assets/webp-c40763e06f06dba8.webp":"c40763e06f06dba8d92a6f11fd985df34be23056da937e01558d5eef951ff299","assets/webp-7c9ae3c8233f68cd.webp":"7c9ae3c8233f68cdd34f53b4fbcef6c49d6933e507265d3739ca45202d5aaad6","assets/webp-017103dc5858250a.webp":"017103dc5858250a2875f8caceae17282345852d853f632cb4d935b4953c6666","assets/webp-8642662f2f88e1f0.webp":"8642662f2f88e1f05727c8c9b688d32978a11946c6c29a80455ac3e3ad0e19f6","assets/webp-bef77fb6c53902a8.webp":"bef77fb6c53902a8408f57e4ca550449b8cafe2f672d139e5c84e1c9aba17385","assets/webp-1a62eee596a7f06b.webp":"1a62eee596a7f06bb72cf8a8d22dec10268f1b54a77bd9930c897936c511588d","assets/webp-b29eaab0d0e52f8b.webp":"b29eaab0d0e52f8b96b935569cb75c8e5f2a145744444c978c7fb70ae1c24545","assets/webp-b9b63340336bce82.webp":"b9b63340336bce824af5ef4a66c6e1792a45f2a715ee12613004e95417c2012b","assets/webp-d724550463fd49dc.webp":"d724550463fd49dc0c3747a4c3ff441a67122afb5a2ce7bfd5f644eeccb54b5c","assets/webp-c26204e5325e55c3.webp":"c26204e5325e55c3ccaa2f860402795f4bb286d5dbb2109cd23c678a4d8f129a","assets/webp-5da47a78757bf706.webp":"5da47a78757bf7067f6b5b4547eadb9299707fc7b83658f6d1328dbec3e9fbe1","assets/webp-50c979b8f86efafe.webp":"50c979b8f86efafe1d442b7ca49eb0c0c3880bebd48d71450d305ef84aeb2ee8","assets/webp-9cfb59b75eb35259.webp":"9cfb59b75eb35259068d4da76285618dd148ba8a51a84639741165a3480c0bd1","assets/webp-1888333622500ca8.webp":"1888333622500ca839705b8ac42e9c1a7aab5a386de8566d1002b153f23aa18f","assets/webp-d03354e48cde77b8.webp":"d03354e48cde77b8eb65ac3b21ae81fec0924e222bdbca1fce2f354abc5b1a96","assets/webp-86c4c1d9f67b27c1.webp":"86c4c1d9f67b27c117e6bc04b13af097f40b42dcb0a188dd2e6a18b38cc6ccd0","assets/webp-6d4e982d289039f9.webp":"6d4e982d289039f9ef449a9f0ee41b79947fbd05b05153302272d00343089ba6","assets/webp-35ebb8a575b7613d.webp":"35ebb8a575b7613d1d20682a368f1eea1a661c990eb38bb05a74882afc7e6ddb","assets/webp-c5f5f50b8c6e1a9e.webp":"c5f5f50b8c6e1a9e885c1e4e2558818afabfd44ac932355a3168fa2ff08d19c6","assets/webp-baedfa6ea21aaba4.webp":"baedfa6ea21aaba4e5d648e8eeb44e2e98d57bac7bb221e850a1a9fa9be91ac6","assets/webp-bcae8c7747e00782.webp":"bcae8c7747e00782f377fcaa7c837b756fbb5c7f962c5e8486ce269868e363d6","assets/webp-ecffca79eacbc4c8.webp":"ecffca79eacbc4c8fd0d271974c97a4a40aab317e9a87a9fb9887d37e3307822","assets/webp-a1fe4ba4c1cb3b32.webp":"a1fe4ba4c1cb3b32d49fe815069effbfe7140271aae184b96bf27742e0064cca","assets/webp-e1279ce353a8642f.webp":"e1279ce353a8642ffccbee965c8dcf0e3626864273402daaf1699b53d610db39","assets/webp-a2785fe56e03334e.webp":"a2785fe56e03334ed78f9c5222306a8a253ca8b2507c7b527152b3cdda505d61","assets/webp-7d336c7a335c163d.webp":"7d336c7a335c163d5e2a05e5c9cdda9490ecef6d0e0b3badadac71565cd9eb91","assets/webp-e497ecfe22a8b560.webp":"e497ecfe22a8b5606b77aeed55feb9f4a82f94b7080663d77973ba893a3ef059","assets/webp-0a95dabfc8a2a5b7.webp":"0a95dabfc8a2a5b792808e6b956617f7e6e718eaa0726714ad95c4d969f57c94","assets/webp-9fe979a9d24b7bf8.webp":"9fe979a9d24b7bf884ca1e76378e4a56a5fe94d8646f8b582b05aa9f60bda22b","assets/webp-f83f24f2d3bf2e0c.webp":"f83f24f2d3bf2e0c0b2486f8e7e15dc51aa2406ecca403bbddf0847da3cbb21b","assets/webp-4b294de9bed990fc.webp":"4b294de9bed990fc5f843faba7f1fc14074a9ecf4c30c8c95840f4258c72c61d","assets/webp-e65a4c8df8a8a47b.webp":"e65a4c8df8a8a47b10c74b4a9f937aa5e54db6902c6a85461177b44dc63cf9b1","notification-badge.png":"1fe5f046832c9be7fc8d6f23ec4a3b714a07121713c65c7b70195118e0cf17fc","pf-water-6823390d271b.mp4":"6823390d271b3f6cdab58f85fd5e4d646e6ad091f083f18418743739a15cf04d","pf-menu-music-028dcd70db01.mp3":"028dcd70db0163ada337d1d2e3918237e3a9157690238749cfe2a6d24c028342","pf-tetris-music-6ca979f3da71.mp3":"6ca979f3da7175e509b5bd5224bc16308f87a2deed41e020214261c353375a81","pf-ludo-music-b1974c7f7e67.mp3":"b1974c7f7e67ea159b4dc83341f5cd0f5b2cd6c0207843824d6ee6e3b8ef850b"}).map(([p,h])=>[new URL(p,base).href,h]));
for(const key of assetHashes.keys())allowed.add(key);
const rallyHashes=new Map(Object.entries({"rally-paint-31538.js":"ece0464c22dade0a78df1fb22b2a7ad8704b5b309c52bb707078d2e28b620717","rally-models.bin":"c53a9b992d68ef95c6d97425a7d4081f10e8779e23b071edc498be9394e0dbf1","rally.html":"d27cd70d4b3f414c40ae21e20f61d53dbb1137722c232d59076d0d692e9b8969","rally-audio.bin":"2ef7589f712fc4e28398cdbf8373081766f67cf9d26c6938669de5c7d6f68550","rally-textures.bin":"584f189d6df662702112cf499aeeeb7664e81abeba9dee5f57f09d09d646187e","rally-cars.bin":"72940983b14d5ae29d4ae9628d742bc1d6c4a8f5d9b21b435f49698f7a1aeded","rally-cars-extra-31531.bin":"66695651ce6256fcf04c93ef9a8e779df755455fd1238fe68cc4a759a321e61d"}).map(([p,h])=>[new URL(p,base).href,h]));
for(const key of rallyHashes.keys())allowed.add(key);
const assetManifestURL=new URL('assets-manifest.json',base).href;
const readyURL=new URL('pf-release-ready.json',base).href;
allowed.add(assetManifestURL);
const required=[...new Set([...shell,assetManifestURL,libs[0],...assetHashes.keys(),...rallyHashes.keys()])];
const knownPaths=new Set([...allowed].filter(x=>new URL(x).origin===base.origin).map(x=>new URL(x).pathname));
function olderCache(name){
 const p=name.startsWith(prefix)?prefix:name.startsWith(legacyPrefix)?legacyPrefix:'';
 if(!p||name===cacheName)return false;
 if(name===prefix+'shell-3.15.76-newyear-2027-1-pwa-update-v2')return true;
 const m=/^shell-(\d+)\.(\d+)\.(\d+)(?:-|$)/.exec(name.slice(p.length));if(!m)return false;
 const a=m.slice(1).map(Number),b=targetBuild.split('.').map(Number);
 for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]<b[i];}return false;
}
let previousNames=null;
async function previousAsset(url){
 if(url===home||url===assetManifestURL)return null;
 if(!previousNames)previousNames=(await caches.keys()).filter(olderCache).reverse();
 for(const name of previousNames){
  try{const r=await caches.match(url,{cacheName:name});if(!r||!r.ok||r.status!==200||r.type==='opaque')continue;
   if((assetHashes.has(url)||rallyHashes.has(url))&&!await validAsset312(r,url))continue;
   const expected=iconURLs.get(url);
   if(expected){const hash=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer());if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==expected)continue;}
   if(url===libs[0]&&!/javascript|ecmascript/i.test(r.headers.get('content-type')||''))continue;
   return r;
  }catch(e){}
 }return null;
}
async function retainAsset(c,url,r){try{await c.put(url,r.clone());}catch(e){}return r;}
async function validRequired(c,url,verify=false){
 let r=await c.match(url);if(!r||!r.ok||r.status!==200||r.type==='opaque'){r=await previousAsset(url);if(!r)return false;await retainAsset(c,url,r);}
 if(url===home)return (await buildOf(r))===targetBuild;
 if(url===libs[0])return /javascript|ecmascript/i.test(r.headers.get('content-type')||'');
 if(url===assetManifestURL){try{return (await r.json()).build===targetBuild;}catch(e){return false;}}
 if(verify&&(assetHashes.has(url)||rallyHashes.has(url)))return validAsset312(r,url);
 if(verify&&iconHashes[new URL(url).pathname.split('/').pop()]){
  const h=iconHashes[new URL(url).pathname.split('/').pop()];
  const hash=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')===h;
 }
 return true;
}
async function offlineState(c,errors=[],finished=true){
 let done=0;for(const url of required)if(await validRequired(c,url,true))done++;
 return {type:'PF_OFFLINE45',build:targetBuild,done,total:required.length,ready:done===required.length,errors,finished};
}
let preparing=null;const listeners=new Set();
function tell(data){for(const p of listeners)try{p.postMessage(data);}catch(e){}}
function prepareOffline(){
 if(preparing)return preparing;
 preparing=(async()=>{
  const c=await caches.open(cacheName),errors=[];let done=0;
  for(const url of required){
   try{
    if(!await validRequired(c,url,true)){
     await c.delete(url);
     await fetchBounded(url,120000,async r=>{
      if(!r.ok||r.status!==200||r.type==='opaque')throw Error('Incomplete response');
      if(url===home&&await buildOf(r.clone())!==targetBuild)throw Error('Release mismatch');
      if(url===assetManifestURL&&(await r.clone().json()).build!==targetBuild)throw Error('Release manifest mismatch');
      if((assetHashes.has(url)||rallyHashes.has(url))&&!await validAsset312(r,url))throw Error('Integrity error');
      if(url===libs[0]&&!/javascript|ecmascript/i.test(r.headers.get('content-type')||''))throw Error('Invalid module');
      await c.put(url,r);
      if(!await validRequired(c,url,true)){await c.delete(url);throw Error('Invalid cached resource');}
     });
    }
    done++;
   }catch(e){errors.push(new URL(url).pathname);}
   tell({type:'PF_OFFLINE45',build:targetBuild,done,total:required.length,ready:false,errors:[...errors],finished:false});
  }
  const result=await offlineState(c,errors);
  result.ready=result.ready&&!errors.length;
  if(result.ready){let complete=true;for(const url of required)if(!await c.match(url)){complete=false;break;}if(complete){for(const name of await caches.keys())if(olderCache(name))await caches.delete(name);previousNames=null;}}
  tell(result);return result;
 })().catch(e=>{tell({type:'PF_OFFLINE45',build:targetBuild,done:0,total:required.length,ready:false,errors:['Pamięć offline'],finished:true});}).finally(()=>{for(const p of listeners)try{p.close();}catch(e){}listeners.clear();preparing=null;});
 return preparing;
}


async function validAsset312(r,url){if(!r||!r.ok||r.status!==200)return false;const hash=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer());return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')===(assetHashes.get(url)||rallyHashes.get(url));}
async function ensureAssets312(c,build){
 if(build!==targetBuild)return;
 const list=[...assetHashes.keys()];let i=0;
 await Promise.all(Array.from({length:4},async()=>{while(i<list.length){const url=list[i++];const cached=await c.match(url);if(cached&&await validAsset312(cached,url))continue;await fetchBounded(url,30000,async r=>{if(!await validAsset312(r,url))throw Error('Asset integrity error');await c.put(url,r);});}}));
}

// Serve byte ranges from verified complete cached media. Safari requests ranges even offline.
const media314=new Set([...assetHashes.keys()].filter(url=>/\.(?:mp3|mp4)$/.test(new URL(url).pathname)));
async function mediaRange314(r,range){
 if(!range)return r;
 const blob=await r.blob(),size=blob.size,m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
 let start,end;
 if(m&&(m[1]||m[2])){
  if(!m[1]){const n=Number(m[2]);if(Number.isSafeInteger(n)&&n>0){start=Math.max(0,size-n);end=size-1;}}
  else{start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),size-1):size-1;}
 }
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
 const headers=new Headers({'Content-Type':r.headers.get('Content-Type')||blob.type||'application/octet-stream','Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'});
 return new Response(blob.slice(start,end+1),{status:206,headers});
}

let refreshing=null,lastCheck=0,lastWorkerCheck=0;
function validHTML(r){return r&&r.ok&&r.status===200&&/text\/html|application\/xhtml\+xml/i.test(r.headers.get('content-type')||'');}
async function fetchBounded(url,ms,consume,cacheMode='no-cache'){const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),ms);try{const r=await fetch(url,{cache:cacheMode,signal:ctl.signal});return await consume(r);}finally{clearTimeout(timer);}}
// Read only the document header; the full game can be more than 20 MB.
async function buildOf(response){
 if(!validHTML(response))return '';
 const reader=response.body?.getReader();if(!reader)return '';
 const decoder=new TextDecoder();let head='',size=0;
 try{while(size<262144){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;head+=decoder.decode(value,{stream:true});const match=head.match(/<meta\s+name=["']playfinity-build["']\s+content=["'](\d+\.\d+\.\d+)["']/i);if(match)return match[1];if(/<\/head>/i.test(head))break;}return '';}finally{reader.cancel().catch(()=>{});}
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
   if(build!==targetBuild)return;
   await cache.put(home,r); // only after the whole HTML arrives
   if(prior)await announce(build);
  }finally{clearTimeout(timer);}
 })().catch(()=>{}).finally(()=>{refreshing=null;});
 return refreshing;
}
async function getReleaseFile(c,url,check,ms){
 let last;
 for(let attempt=0;attempt<3;attempt++){
  try{return await fetchBounded(url+'?pfBuild='+targetBuild+'&pfAttempt='+Date.now()+'-'+attempt,ms,async r=>{if(!await check(r.clone()))throw Error('Release mismatch');await c.put(url,r);return true;},'no-store');}
  catch(e){last=e;if(attempt<2)await new Promise(r=>setTimeout(r,700*(attempt+1)));}
 }throw last;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 // Both full responses are written within each bounded retry, before claiming clients.
 await Promise.all([
  getReleaseFile(c,home,async r=>await buildOf(r)===targetBuild,30000),
  getReleaseFile(c,assetManifestURL,async r=>r.ok&&(await r.json()).build===targetBuild,15000)
 ]);
 if(await buildOf(await c.match(home))!==targetBuild||(await (await c.match(assetManifestURL))?.json())?.build!==targetBuild)throw Error('Incomplete release');
 await c.put(readyURL,new Response(JSON.stringify({build:targetBuild,worker:self.location.href}),{headers:{'Content-Type':'application/json'}}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 // Install committed the complete release; confirm it again before notifying running clients.
 if(await buildOf(await c.match(home))!==targetBuild||(await (await c.match(assetManifestURL))?.json())?.build!==targetBuild)throw Error('Incomplete release');
 await self.clients.claim();
 await announce(targetBuild);
 // Prior caches remain available until all new offline resources are verified.
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='PF_OFFLINE_STATUS45'||event.data?.type==='PF_PREPARE_OFFLINE45'){
  const port=event.ports?.[0];if(!port)return;
  if(event.data.type==='PF_PREPARE_OFFLINE45'){listeners.add(port);event.waitUntil(prepareOffline());}
  else event.waitUntil((async()=>{try{port.postMessage(await offlineState(await caches.open(cacheName)));}finally{port.close();}})());
  return;
 }
 if(event.data?.type==='PF_ACTIVATE')event.waitUntil(self.skipWaiting());
 if(event.data?.type==='PF_REFRESH_HTML')event.waitUntil((async()=>{const c=await caches.open(cacheName);await refresh(c,await c.match(home));})());
 // Reply with the version of the complete HTML actually present in the offline cache.
 if(event.data?.type==='PF_CHECK_UPDATE102'){
  const port=event.ports?.[0];
  event.waitUntil((async()=>{let build='',ready=false;try{const c=await caches.open(cacheName);build=await buildOf(await c.match(home));ready=build===targetBuild&&(await (await c.match(assetManifestURL))?.json())?.build===targetBuild;}catch(e){}finally{try{port?.postMessage({type:'PF_BUILD102',build:ready?build:'',ready});}catch{}try{port?.close();}catch{}if(ready)try{event.source?.postMessage({type:'PF_HTML_UPDATED',build});}catch{}}})());
 }
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const probe=new URL(req.url);
 if(probe.origin===base.origin&&probe.pathname===new URL(assetManifestURL).pathname&&probe.searchParams.has('pfUpdate')){
  event.respondWith(fetch(req,{cache:'no-store'}));return;
 }

 const u=new URL(req.url);if(u.origin===base.origin&&["rally.html","rally-paint-31538.js","rally-textures.bin","rally-models.bin","rally-audio.bin","rally-cars.bin","rally-cars-extra-31531.bin"].some(p=>u.pathname===new URL(p,base).pathname))u.search="";
 if(u.origin===base.origin&&u.pathname===new URL(manifestURL).pathname){
  event.respondWith(fetch(req,{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('manifest');const c=await caches.open(cacheName);await c.put(manifestURL,r.clone());return r;}).catch(async()=>{const c=await caches.open(cacheName);return (await c.match(manifestURL))||(await previousAsset(manifestURL))||Response.error();}));return;
 }
 const isHome=u.origin===base.origin&&(u.pathname===base.pathname||u.pathname===new URL(home).pathname)&&(req.mode==='navigate'||req.destination==='document'||req.destination==='');
 if(!isHome&&!allowed.has(u.href)&&u.origin===base.origin&&knownPaths.has(u.pathname))u.search='';
 if(!isHome&&!allowed.has(u.href))return;
 const lookup=(async()=>{const c=await caches.open(cacheName);return {c,hit:await c.match(isHome?home:u.href)};})();
 if(isHome){
  // Cached navigation stays immediate; ask the browser for a worker update in the background.
  if(Date.now()-lastWorkerCheck>15000){lastWorkerCheck=Date.now();event.waitUntil(Promise.resolve().then(()=>self.registration.update()).catch(()=>{}));}
  
  event.respondWith(lookup.then(async({c,hit})=>{
   if(validHTML(hit))return hit;
   try{return await fetchBounded(home,30000,async r=>{if(await buildOf(r.clone())!==targetBuild)throw Error('Release mismatch');await c.put(home,r.clone());return r;});}
   catch(e){return new Response('<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Playfinity</title><body style="background:#0b1416;color:#eee;font:18px system-ui;padding:24px"><h1>Playfinity</h1><p>Nie ma jeszcze zapisanej kopii gry. Połącz się z internetem i spróbuj ponownie.</p><button onclick="location.reload()">Spróbuj ponownie</button></body></html>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});}
  }).catch(()=>fetch(req)));return;
 }
 event.respondWith(lookup.then(async({c,hit})=>{
  const range=media314.has(u.href)?req.headers.get('Range'):null;
  if(new URL(req.url).searchParams.has("pfRetry")&&rallyHashes.has(u.href)&&hit&&!await validAsset312(hit,u.href)){await c.delete(u.href);hit=null;}
  if(hit)return range?mediaRange314(hit,range):hit;
  const prior=await previousAsset(u.href);if(prior){await retainAsset(c,u.href,prior);return range?mediaRange314(prior,range):prior;}
  return fetchBounded(u.href,rallyHashes.has(u.href)?120000:30000,async r=>{if((assetHashes.has(u.href)||rallyHashes.has(u.href))&&!await validAsset312(r,u.href))return new Response('Asset integrity error',{status:502});if(r.ok&&r.type!=='opaque')try{await c.put(u.href,r.clone());}catch(e){}return range?mediaRange314(r,range):r;});
 }));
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
  await self.registration.showNotification(title,{body,icon:new URL('icon-192.png',base).href,badge:new URL('notification-badge.png',base).href,tag:'pf-'+id,data:{invite},renotify:false});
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
