#!/usr/bin/env python3
"""Pure-logic and integrity tests; no production traffic or browser needed."""
import hashlib,json,re,subprocess,sys,tempfile
from pathlib import Path
root=Path(sys.argv[1]); original=Path(sys.argv[2]).read_text() if len(sys.argv)>2 else None
s=(root/'Playfinity_3.12.0.html').read_text(); split=(root/'index.html').read_text();manifest=json.loads((root/'assets-manifest.json').read_text())
assert manifest['build']=='3.12.0' and 'content="3.12.0"' in s and 'content="3.12.0"' in split
assert len(split.encode())<len(s.encode())*.35
for path,digest in manifest['assets'].items():
 assert hashlib.sha256((root/path).read_bytes()).hexdigest()==digest,path
 assert path in split,path
asset=next(p for p in manifest['assets'] if p.startswith('games/'))
for ident in ['pfAchim321','pfPhysics321']:
 pattern=rf'<script type="application/json" id="{ident}">(.*?)</script>'
 data=re.search(pattern,s,re.S)[1]
 if original:assert data==re.search(pattern,original,re.S)[1],ident
 if ident=='pfAchim321':assert data==(root/asset).read_text()
assert '{2:800,3:600,4:200}[place]' in s and '{2:600,3:300,4:100}[place]' not in s
assert s.count("block:['Block Blast','pkt']")==1 and 'b.dataset.rankTab=\'block\'' not in s
assert 'setInterval(poll,10000)' in s and 'setInterval(poll,20000)' in s
print('PASS: version, all asset hashes, preserved Achim and dice worker, placement display, ranking tab and polling')
lines=s.splitlines()
line=lambda prefix:next(l for l in lines if l.startswith(prefix))
score=line('function score(r,g)');num=line('const num=v=>').split(';const read=')[0]+';';ids=line('const ids=')
ck=s[s.index('  function inBounds(r, c)'):s.index('  function initBoard()',s.index('  function inBounds(r, c)'))]
tetris=line('function fits(p,x=p.x')
block=line('function fits(p,x,y){if(bonus');zones=line('const goldZones=');rect=line('const rectShape=');open_zones=line('function openZones()')
js='const assert=require("node:assert/strict");\n'+num+'\n'+ids+'\n'+score+'''\n{
let r={eurogra:1,euroSecond:1,euroThird:1,euroFourth:1,checkers:1,checkersLosses:1,checkersCaptures:2,stages:[1,1,2],bosses:[1],achimCoins:25,achimStageRepeats:1,achimBossRepeats:1,flappy:10,flappyTotal:25,tetris:100,block:250};
assert.equal(score(r,'eurogra'),3600);assert.equal(score(r,'checkers'),109);assert.equal(score(r,'platformer'),572);assert.equal(score(r,'flappy'),55);assert.equal(score(r,'global'),4686);assert.equal(score(r,'block'),250);assert.equal(score({},'global'),0);
console.log('PASS ranking: all 6 games and deduplicated achievements');
}\n{\n'''+ck+'''\nconst blank=()=>Array.from({length:8},()=>Array(8).fill(null));const man=side=>({side,king:false});let b=blank();b[5][0]=man('white');b[4][1]=man('black');b[2][3]=man('black');b[7][6]=man('white');b[6][5]=man('black');let legal=computeAllLegalMoves(b,'white');assert(legal.mustCapture);assert.equal(legal.moves.length,1);assert.equal(legal.moves[0].fromC,0);assert.equal(legal.moves[0].toC,2);b=blank();b[5][0]=man('white');assert.equal(computeAllLegalMoves(b,'white').moves.length,1);b=blank();b[4][3]={side:'white',king:true};assert.equal(computeAllLegalMoves(b,'white').moves.length,13);console.log('PASS checkers: maximum capture, quiet move, flying king');\n}\n{let grid=Array.from({length:20},()=>Array(10).fill(null));\n'''+tetris+'''\nconst p={x:0,y:-1,m:[[1,1],[1,1]]};assert(fits(p));assert(!fits(p,-1,0));assert(!fits(p,9,0));assert(!fits(p,0,19));grid[1][1]=1;assert(!fits(p,0,0));console.log('PASS Tetris: board boundaries, spawn and collision');}\n{const N=8,GOLD='#eebd4c';let bonus=false,grid=Array.from({length:N},()=>Array(N).fill(null));const dims=p=>[1+Math.max(...p.s.map(a=>a[0])),1+Math.max(...p.s.map(a=>a[1]))];\n'''+zones+'\n'+rect+'\n'+open_zones+'\n'+block+'''\nconst p={c:'blue',s:[[0,0]]};assert(fits(p,0,0));assert(!fits(p,8,0));for(let x=0;x<7;x++)grid[0][x]='blue';assert.deepEqual(predicted(p,7,0),{rows:[0],cols:[]});assert(!fits(p,0,0));bonus=true;grid=Array.from({length:N},()=>Array(N).fill(null));const gold={c:GOLD,s:rectShape(4,2)};assert(fits(gold,0,0));assert(!fits(gold,1,0));assert(!fits(p,0,0));assert.equal(openZones().length,10);for(const z of goldZones)for(const [x,y] of rectShape(z.w,z.h))grid[y+z.y][x+z.x]=GOLD;assert.equal(openZones().length,0);assert(grid.every(r=>r.every(Boolean)));console.log('PASS Block Blast: fit, line, bonus geometry');}\n'''
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'rules.cjs';p.write_text(js);subprocess.run(['node',str(p)],check=True)
