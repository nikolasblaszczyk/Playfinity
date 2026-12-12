#!/usr/bin/env python3
"""Deterministic, fail-closed Playfinity 3.12.0 candidate build from 3.11.1."""
import argparse, base64, hashlib, json, re, shutil, subprocess, tempfile
from pathlib import Path
VERSION='3.12.0'
def patch(s):
 def rep(a,b,n=1):
  nonlocal s
  if s.count(a)!=n: raise ValueError(f'Expected {n} matches, found {s.count(a)}: {a[:90]}')
  s=s.replace(a,b)
 rep('content="3.11.1"','content="3.12.0"')
 rep('<title>Playfinity 3.11.1</title>','<title>Playfinity 3.12.0</title>')
 rep('PLAYFINITY · 3.11.1','PLAYFINITY · 3.12.0')
 rep('{2:600,3:300,4:100}[place]','{2:800,3:600,4:200}[place]')
 # Report failed writes without repeatedly blocking a player or changing their save keys.
 rep('<script>\nwindow.PFAudio48=', '''<script>
window.PFStorage312=(()=>{let last=0;return {warn(game){if(Date.now()-last<10000)return;last=Date.now();const el=document.createElement('div');el.setAttribute('role','alert');el.textContent='Nie udało się zapisać: '+game+'. Zwolnij miejsce lub sprawdź ustawienia pamięci przeglądarki.';el.style.cssText='position:fixed;left:8px;right:8px;top:max(8px,env(safe-area-inset-top));z-index:2147483647;padding:12px;border:1px solid #e8c77d;border-radius:10px;background:#442621;color:#fff;font:700 14px system-ui;pointer-events:none';(Array.from(document.querySelectorAll('dialog[open]')).pop()||document.body||document.documentElement).append(el);setTimeout(()=>el.remove(),8000);}}})();
window.PFAudio48=''')
 rep("function save(){try{localStorage.setItem(store,JSON.stringify(stats));}catch(e){}window.PFRanking?.refresh();}","function save(){try{localStorage.setItem(store,JSON.stringify(stats));}catch(e){window.PFStorage312.warn('Robo Fly');}window.PFRanking?.refresh();}")
 rep("function saveHistory99(){try{localStorage.setItem(historyKey99,JSON.stringify(history99));}catch(e){}}","function saveHistory99(){try{localStorage.setItem(historyKey99,JSON.stringify(history99));}catch(e){window.PFStorage312.warn('Tetris – historia');}}")
 rep("run99,activeMs99,tetrises99,maxCombo99}));}catch(e){}}","run99,activeMs99,tetrises99,maxCombo99}));}catch(e){window.PFStorage312.warn('Tetris – partia');}}")
 rep("const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db));}catch(_){}window.PFPlayer334?.changed();};","const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db));}catch(_){window.PFStorage312.warn('Block Blast');}window.PFPlayer334?.changed();};")
 rep("function save(){try{localStorage.setItem(key,JSON.stringify(db));return true;}catch(e){return false;}}","function save(){try{localStorage.setItem(key,JSON.stringify(db));return true;}catch(e){window.PFStorage312.warn('Ranking');return false;}}")
 # Prevent invitation from unexpectedly closing active Tetris/Block Blast games.
 rep("['pixelGameDialog','flappyWingsDialog'].includes(x.id)","['pixelGameDialog','flappyWingsDialog','pfTetris85','pfBlock103'].includes(x.id)")
 # Keep heartbeat below server's 30s presence expiry. Poll less frequently away from social panels.
 rep('setInterval(poll,5000);',"setInterval(poll,10000);")
 rep('setInterval(poll,12000);',"setInterval(poll,20000);")
 # Block Blast: local 1:1 points for completed rounds; negotiate v6, fall back to v5.
 # Only scope the replacements to the ranking script and profile script, not other game engines.
 start=s.index('<script>(()=>{\nconst games={global:');end=s.index('</script>',start)
 r=s[start:end]
 def rank(a,b,n=1):
  nonlocal r
  if r.count(a)!=n:raise ValueError(f'Ranking match {r.count(a)} instead of {n}: {a[:90]}')
  r=r.replace(a,b)
 rank("tetris:['Tetris','pkt'],chess:","tetris:['Tetris','pkt'],block:['Block Blast','pkt'],chess:")
 rank("const fields=['eurogra','checkers','platformer','flappy','tetris'];","const fields=['eurogra','checkers','platformer','flappy','tetris'];const blockFields=['block','blockBest','blockGames','blockLines','blockCombo','blockBonuses','blockPlaced','blockMulti'];let apiVersion=5;const apiQuery=()=>'?v='+apiVersion;")
 rank('migrateNiko(r);return r;',"const bh=read('playfinity.block.v1')||{},ba=bh.ach108||{};const bs={block:bh.total,blockBest:Math.max(0,...(Array.isArray(bh.top)?bh.top.slice(0,10).map(v=>num(v?.score)):[])),blockGames:bh.games,blockLines:ba.lines??bh.lines,blockCombo:ba.combo??bh.combo,blockBonuses:ba.bonuses??bh.bonuses,blockPlaced:ba.placed,blockMulti:ba.multi};for(const k of blockFields)r[k]=Math.max(num(r[k]),num(bs[k]));migrateNiko(r);return r;")
 rank("const t=num(r.tetris);return g==='global'?b+w+n+f+t:g==='tetris'?t:","const t=num(r.tetris),bb=num(r.block);return g==='global'?b+w+n+f+t+bb:g==='block'?bb:g==='tetris'?t:")
 rank("return ['global',...fields].includes(current);","return ['global',...fields,...(apiVersion>=6?['block']:[])].includes(current);")
 rank("[...fields,...extraFields].map(k=>[k,r[k]])","[...fields,...extraFields,...blockFields].map(k=>[k,r[k]])")
 rank("['global',...fields].map(g=>[g,score(","['global',...fields,'block'].map(g=>[g,score(",2)
 rank("Ranking ogólny to suma punktów z pięciu gier.","• Block Blast — 1 pkt gry = 1 pkt rankingu (tylko zakończone partie).\\nRanking lokalny sumuje sześć gier; online Block Blast wymaga serwera v6.")
 rank("current==='tetris'?'Suma punktów", "current==='block'?'Suma punktów zakończonych partii (1 pkt gry = 1 pkt rankingowy).':current==='tetris'?'Suma punktów")
 rank("endpoint+'?v=5&profile='","endpoint+apiQuery()+'&profile='")
 rank("endpoint+'?v=5&game='+encodeURIComponent(game)","endpoint+apiQuery()+'&game='+encodeURIComponent(game)")
 rank("endpoint+'?v=5',{method:'POST'","endpoint+apiQuery(),{method:'POST'")
 rank('endpoint+"?v=5",{method:"POST"','endpoint+apiQuery(),{method:"POST"')
 rank("const probe=await call(endpoint+'?v=5&game=global',{headers});if(probe.version!==5)","const preferred=await call(endpoint+'?v=6&game=global',{headers});apiVersion=preferred.version===6?6:5;const probe=apiVersion===6?preferred:await call(endpoint+'?v=5&game=global',{headers});if(probe.version!==apiVersion)")
 rank('data.version!==5','data.version!==apiVersion',2)
 rank("'flappyTotal','tetris',...tetrisStatsFields])target[k]","'flappyTotal','tetris',...tetrisStatsFields,...(apiVersion>=6?blockFields:[])])target[k]")
 rank("status('Online · TOP 100 · aktualne');","status(apiVersion>=6?'Online · TOP 100 · aktualne':'Online · 5 gier (Block Blast lokalnie)');")
 rank("if(!supported()){status('Gra w przygotowaniu');return;}","if(!supported()&&current!=='block'){status('Gra w przygotowaniu');return;}")
 rank("failures=0;retryAt=0;","if(dlg.open&&current==='block'&&apiVersion<6&&serial===request){draw(localRows());status('Block Blast · lokalnie; serwer wymaga v6');}failures=0;retryAt=0;")
 rank("const wantTable=dlg.open&&supported()&&(forceTable||Date.now()-lastTable>20000);","const wantTable=dlg.open&&(supported()||current==='block')&&(forceTable||Date.now()-lastTable>20000);")
 rank("if(serial===request&&dlg.open&&supported()){draw(localRows());status('Wyniki lokalne · brak połączenia lub aktualizacji serwera');}","if(serial===request&&dlg.open&&(supported()||current==='block')){draw(localRows());status('Wyniki lokalne · brak połączenia lub aktualizacji serwera');}")
 rank('tetris:tetrisValues(row)}}','tetris:tetrisValues(row),block:{total:num(row.block),best:num(row.blockBest),games:num(row.blockGames),lines:num(row.blockLines),combo:num(row.blockCombo),bonuses:num(row.blockBonuses),placed:num(row.blockPlaced),multi:num(row.blockMulti)}}}')
 s=s[:start]+r+s[end:]
 # Block Blast already creates a local high-score dialog; keep it, use central online table from library.
 rep("const tabs=document.getElementById('pfrTabs');if(tabs){const b=document.createElement('button');b.type='button';b.textContent='Block Blast';b.dataset.rankTab='block';b.onclick=openRank;tabs.insertBefore(b,tabs.querySelector('[data-rank-tab=\"chess\"]'));}","// Block Blast ranking tab is registered by the shared ranking module.")
 rep("db.session=null;save();tone('over');","db.session=null;save();window.PFRanking?.refresh();tone('over');")
 rep("case'rank':openRank();break;","case'rank':if(window.PlayfinityProfile?.id)window.PFRanking.open('block');else openRank();break;")
 # Local profile displays block points, and the number of active ranked games includes Block Blast.
 rep("active:games.filter(g=>r.points[g]>0).length","active:localGames.filter(g=>r.points[g]>0).length")
 rep("active:games.filter(g=>Number(points[g])>0).length","active:localGames.filter(g=>Number(points[g])>0).length")
 rep("block:blockValues()","block:{...blockValues(),total:r.points.block||0}")
 rep("Block Blast ma odznaki lokalne, pozostałe publiczne statystyki zależą od synchronizacji rankingu.","Publiczne statystyki zależą od synchronizacji rankingu. Block Blast online wymaga serwera v6.")
 rep("tetrises:'Tetrisy'}};","tetrises:'Tetrisy'},block:{total:'Punkty',best:'Rekord zakończonej partii',games:'Partie',lines:'Linie',combo:'Combo',bonuses:'Złote bonusy',placed:'Figury',multi:'Linie jednocześnie'}};")
 rep("fmt(m.values.block.best)+' pkt rekord lokalny':fmt(m.points[g])+' pkt'","fmt(m.points.block||0)+' pkt':fmt(m.points[g])+' pkt'")
 # Standalone file previews have no online service-worker registration.
 # Existing local save keys are deliberately unchanged.
 return s

def verify(s):
 scripts=re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)
 with tempfile.TemporaryDirectory() as td:
  path=Path(td)/'check.js'
  def check(c):
   path.write_text(c);subprocess.run(['node','--check',str(path)],check=True,capture_output=True)
  for attrs,c in scripts:
   if 'application/json' in attrs:
    decoded=json.loads(c)
    if 'pfPhysics321' in attrs:check(decoded)
    if 'pfAchim321' in attrs:
     for a,j in re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',decoded,re.S|re.I):
      if 'src=' not in a and 'application/json' not in a:check(j)
   elif 'src=' not in attrs:check(c)
 print('JavaScript syntax OK, including embedded games and worker')

def split(s,out):
 # Keep classic script order and inline UI, extract only the big Achim document.
 # Filename is content-addressed; retain the exact srcdoc and origin semantics.
 m=re.search(r'<script type="application/json" id="pfAchim321">(.*?)</script>',s,re.S);assert m
 payload=m[1].encode();name='achim-'+hashlib.sha256(payload).hexdigest()[:16]+'.json'
 (out/'games').mkdir(exist_ok=True);(out/'games'/name).write_bytes(payload)
 s=s[:m.start()]+s[m.end():]
 old="const source=()=>JSON.parse(document.getElementById('pfAchim321').textContent);"
 new=f"const source=async()=>{{const r=await fetch('./games/{name}',{{cache:'force-cache'}});if(!r.ok)throw Error('Brak pliku gry');return await r.json();}};"
 assert s.count(old)==1;s=s.replace(old,new)
 old='startTimer=setTimeout(()=>{if(token!==generation||!dlg.open)return;stage(2,'
 assert s.count(old)==1;s=s.replace(old,'startTimer=setTimeout(async()=>{if(token!==generation||!dlg.open)return;stage(2,')
 old='frame.srcdoc=source();dlg.prepend(frame);'
 new="try{const html=await source();if(token!==generation||!dlg.open)return;frame.srcdoc=html;dlg.prepend(frame);}catch(e){if(token!==generation||!dlg.open)return;frame=null;loader.classList.add('pl-error');status.textContent='Nie udało się pobrać gry. Sprawdź internet i ponów próbę.';retry.hidden=false;loader.querySelector('.pl-back').hidden=false;return;}"
 assert s.count(old)==1;s=s.replace(old,new)
 # Extract only WebP assets. These are plain CSS url() and pawn image src values.
 # Embedded SVG, video, audio and the inner Achim document stay byte-for-byte unchanged.
 assets=['games/'+name];(out/'assets').mkdir(exist_ok=True)
 def image(m):
  raw=base64.b64decode(m[1],validate=True)
  if raw[:4]!=b'RIFF' or raw[8:12]!=b'WEBP':raise ValueError('Unexpected WebP format')
  rel='assets/webp-'+hashlib.sha256(raw).hexdigest()[:16]+'.webp';(out/rel).write_bytes(raw)
  if rel not in assets:assets.append(rel)
  return './'+rel
 s=re.sub(r'data:image/webp;base64,([A-Za-z0-9+/=]+)',image,s)
 verify(s)
 (out/'index.html').write_text(s)
 (out/'assets-manifest.json').write_text(json.dumps({"build":VERSION,"assets":{a:hashlib.sha256((out/a).read_bytes()).hexdigest() for a in assets}},indent=2))
 return assets

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('out',type=Path);p.add_argument('--split',action='store_true');a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 s=patch(a.source.read_text());verify(s);(a.out/'Playfinity_3.12.0.html').write_text(s)
 if a.split:
  assets=split(s,a.out);print('Split assets:',len(assets))
  sw=a.source.with_name('sw.js')
  if sw.exists():
   w=sw.read_text();old="const allowed=new Set([...shell,...libs]);";assert w.count(old)==1
   manifest=json.loads((a.out/'assets-manifest.json').read_text())['assets']
   extra="""const allowed=new Set([...shell,...libs]);
const targetBuild='3.12.0';
const assetHashes=new Map(Object.entries(__MANIFEST__).map(([p,h])=>[new URL(p,base).href,h]));
for(const key of assetHashes.keys())allowed.add(key);
async function validAsset312(r,url){if(!r||!r.ok||r.status!==200)return false;const hash=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer());return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')===assetHashes.get(url);}
async function ensureAssets312(c,build){
 if(build!==targetBuild)return;
 const list=[...assetHashes.keys()];let i=0;
 await Promise.all(Array.from({length:4},async()=>{while(i<list.length){const url=list[i++];const cached=await c.match(url);if(cached&&await validAsset312(cached,url))continue;await fetchBounded(url,30000,async r=>{if(!await validAsset312(r,url))throw Error('Asset integrity error');await c.put(url,r);});}}));
}
""".replace('__MANIFEST__',json.dumps(manifest,separators=(',',':')))
   w=w.replace(old,extra)
   old='await cache.put(home,r); // only after the whole HTML arrives';assert w.count(old)==1
   w=w.replace(old,"if(build!==targetBuild)return;await ensureAssets312(cache,build);\n   "+old)
   # Use a new cache namespace so failed installation keeps the old one active.
   old="const cacheName=prefix+'shell-v2';";assert w.count(old)==1;w=w.replace(old,"const cacheName=prefix+'shell-v3';")
   old='await self.skipWaiting();\n})()));';assert w.count(old)==1
   w=w.replace(old,"await ensureAssets312(c,await buildOf(await c.match(home)));\n await self.skipWaiting();\n})()));")
   # Don't save a corrupted on-demand asset. Old non-versioned static assets retain original handling.
   old="if(r.ok&&r.type!=='opaque')try{await c.put(u.href,r.clone());}catch(e){}return r;";assert w.count(old)==1
   w=w.replace(old,"if(assetHashes.has(u.href)&&!await validAsset312(r,u.href))return new Response('Asset integrity error',{status:502});"+old)
   (a.out/'sw.js').write_text(w);subprocess.run(['node','--check',str(a.out/'sw.js')],check=True)
   for name in ['manifest.json','icon-180.png','icon-192.png','icon-512.png','icon-maskable-512.png']:
    if a.source.with_name(name).is_file():shutil.copy2(a.source.with_name(name),a.out/name)
  else:print('WARNING: source sw.js absent; split build is for local HTTP tests only.')
