// Every playable rivalry is reached through the actual seeded arcade ladder.
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets');
const out=path.join(__dirname,'final-demand-preview/peer-rivalries');fs.mkdirSync(out,{recursive:true});
const rel='games/final-demand/game.js',raw=fs.readFileSync(path.join(__dirname,'..',rel),'utf8'),marker='update: update, draw: draw,';
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+' __peer:{next:rungOpponent},');
let checks=0,pictures=0;const seen=new Set(),rows=[];
function shot(it,name){
 const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),save=Buffer.from(it.cap.con.save.read());it.cap.digest(a);
 it.text=[];it.game.draw();const text=it.text.slice(),pixels=Buffer.from(it.emu.fb()),palette=Buffer.from(it.palette());it.text=[];it.game.draw();it.cap.digest(b);
 assert.deepStrictEqual(a,b);assert.equal(it.emu.rngState(),rng);assert.deepStrictEqual(Buffer.from(it.cap.con.save.read()),save);
 assert.deepStrictEqual(Buffer.from(it.emu.fb()),pixels);assert.deepStrictEqual(Buffer.from(it.palette()),palette);assert.deepStrictEqual(it.text,text);
 C.snapshot(it,path.join(out,name+'.png'),3);pictures++;return text;
}
for(const hero of A.fighters.filter(f=>f.playable))for(let rung=0;rung<6;rung++){
 const it=SIM.boot({start:'ladder',p1:hero.id,rung,seed:20261115},{text:true,sources:{[rel]:source}}),rival=it.game.__peer.next(),key=hero.id+':'+rival,pair=hero.id===rival?A.story.mirror:A.story.rivals[key];
 assert(pair&&pair.length===2,key+' needs its own exchange');if(hero.id!==rival)seen.add(key);it.text=[];
 const gfx=it.cap.con.gfx,glyphs=it.ctx.window.ROM.font.glyphs;
 for(const method of ['text','textC','textR']){const original=gfx[method];gfx[method]=(s,x,y,c,scale)=>{const sc=scale||1,w=(s.length*6-1)*sc,left=method==='textC'?x-(w>>1):method==='textR'?x-w:x;
  assert(left>=0&&left+w<=320&&y>=0&&y+7*sc<=240,s+' leaves the screen');for(const ch of s.toUpperCase())assert(glyphs[ch],'missing glyph '+ch);
  it.text.push({s,y});original(s,x,y,c,scale);};}
 SIM.run(it,32);let text=shot(it,hero.id+'-'+rival+'-challenge');assert.equal(text.filter(t=>t.y>=186&&t.y<214).map(t=>t.s).join(' '),pair[0]);assert(text.some(t=>t.y===173&&t.s===hero.short));
 SIM.run(it,158);text=shot(it,hero.id+'-'+rival+'-reply');assert.equal(text.filter(t=>t.y>=186&&t.y<214).map(t=>t.s).join(' '),pair[1]);assert(text.some(t=>t.y===173&&t.s===A.fighters.find(f=>f.id===rival).short));
 SIM.run(it,171);assert.equal(it.cap.stats().mode,4);assert.equal(it.cap.stats().fights,1);assert.equal(it.cap.stats().p1,hero.id);assert.equal(it.cap.stats().p2,rival);
 rows.push({hero:hero.id,rival,rung,pair});checks++;it.game.destroy();console.log('ok '+key+' speaks both lines and begins the seeded fight');
}
assert.equal(seen.size,30);assert.equal(rows.filter(r=>r.hero===r.rival).length,6);
const report={checks,pictures,personalMatchups:seen.size,mirrors:6,rows};fs.writeFileSync(path.join(out,'focused-validation.json'),JSON.stringify(report,null,2)+'\n');
console.log('peer-rival-check-final-demand: '+checks+' cases, 30 personal pairings, six mirrors and '+pictures+' render-pure screens passed');
