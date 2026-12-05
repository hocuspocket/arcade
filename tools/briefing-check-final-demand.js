// Case briefings use real pad input. The read-only probe identifies the seeded
// next rival before the player opens its file; it never changes game state.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __brief:{next:rungOpponent},");
const out=path.join(__dirname,"final-demand-preview","briefings");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0;
const mask=keys=>keys.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n,keys=[]){SIM.run(it,n,Array(n).fill(mask(keys)));}
function press(it,key){tick(it,[key],[key]);tick(it);}
function boot(cfg={}){
 const it=SIM.boot(Object.assign({start:"laddercard",p1:"excel",rung:6,seed:20261114},cfg),{text:true,sources:{[rel]:source}});it.text=[];
 const g=it.cap.con.gfx,glyphs=it.ctx.window.ROM.font.glyphs;
 for(const method of ["text","textC","textR"]){const old=g[method];g[method]=(s,x,y,c,scale)=>{
  const sc=scale||1,w=(s.length*6-1)*sc,left=method==="textC"?x-(w>>1):method==="textR"?x-w:x;
  assert(left>=0&&left+w<=320&&y>=0&&y+7*sc<=240,s+" leaves the screen");
  for(const ch of s.toUpperCase())assert(glyphs[ch],"missing glyph "+ch);
  it.text.push({s,y});old(s,x,y,c,scale);
 };}return it;
}
function shot(it,name){
 const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),pal=Uint8Array.from(it.palette());
 it.cap.digest(a);it.text=[];it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(b);
 assert.deepEqual(a,b);assert.deepEqual(Uint8Array.from(it.emu.fb()),pixels);assert.deepEqual(it.palette(),pal);assert.equal(it.emu.rngState(),rng);
 C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function check(name,fn){fn();checks++;console.log("ok "+name);}
for(let rung=0;rung<8;rung++)check("case "+(rung+1)+" waits and opens its seeded rival's file",()=>{
 const it=boot({rung}),id=it.game.__brief.next(),f=A.fighters.find(f=>f.id===id),rng=it.emu.rngState(),pal=Uint8Array.from(it.palette()),save=JSON.stringify(it.cap.con.save.read());
 wait(it,1200);assert.equal(it.cap.stats().mode,5);assert.equal(it.game.__brief.next(),id);assert.equal(it.emu.rngState(),rng);assert.equal(JSON.stringify(it.cap.con.save.read()),save);assert.equal(it.cap.stats().arcade.appeals,3);
 shot(it,"rung-"+rung);assert(it.text.some(t=>t.s===f.short));press(it,"c");assert.equal(it.cap.stats().dossier,0);shot(it,"rung-"+rung+"-file");assert(it.text.some(t=>t.s===f.name));assert(it.text.some(t=>t.s===A.story.fighters[id].role));
 wait(it,240);assert.equal(it.cap.stats().mode,5);press(it,"right");shot(it,"rung-"+rung+"-moves");assert.equal(it.cap.stats().dossier,1);
 if(f.boss)for(const m of f.specials)assert(it.text.some(t=>t.s===A.story.fighters[id].counters[m.id]));
 else for(const m of f.specials)assert(it.text.some(t=>t.s===m.name));
 press(it,"left");assert.equal(it.cap.stats().dossier,0);press(it,rung%2?"b":"c");assert.equal(it.cap.stats().dossier,-1);assert.deepEqual(it.palette(),pal);assert.equal(it.emu.rngState(),rng);assert.equal(JSON.stringify(it.cap.con.save.read()),save);
 if(rung%2)press(it,"c"); // Both the progress card and file can begin the fight.
 press(it,rung%2?"start":"a");assert.equal(it.cap.stats().mode,3);assert.equal(it.cap.stats().setup.p2,id);assert.equal(it.cap.stats().setup.stage,f.stage);
 const bank=require("../games/final-demand/banks/stage-"+f.stage);
 assert.deepEqual(Array.from(it.palette().slice(A.bands.stage*3)),Array.from(bank.pal));wait(it,32);press(it,"a");assert.equal(it.cap.stats().mode,4);assert.equal(it.cap.stats().p2,id);assert.equal(it.cap.stats().cpuLevel,A.ladder.rungs[rung].level);assert.equal(it.cap.stats().matches,0);it.game.destroy();
});
for(const key of ["a","b","c","start"])check("held "+key+" cannot choose through entry",()=>{
 const it=boot();tick(it,[key],[key]);wait(it,240,[key]);assert.equal(it.cap.stats().mode,5);assert.equal(it.cap.stats().dossier,-1);tick(it);press(it,"c");assert.equal(it.cap.stats().dossier,0);press(it,"a");assert.equal(it.cap.stats().mode,3);it.game.destroy();
});
check("early edges are drained and automated tours retain their timing",()=>{
 const it=boot();wait(it,10);press(it,"a");press(it,"c");wait(it,200);assert.equal(it.cap.stats().mode,5);assert.equal(it.cap.stats().dossier,-1);press(it,"start");assert.equal(it.cap.stats().mode,3);it.game.destroy();
 const auto=boot({auto:1});wait(auto,150);assert.equal(auto.cap.stats().mode,5);tick(auto);assert.equal(auto.cap.stats().mode,3);auto.game.destroy();
 const reading=boot({auto:1});wait(reading,32);press(reading,"c");wait(reading,240);assert.equal(reading.cap.stats().mode,5);press(reading,"b");assert.equal(reading.cap.stats().mode,3);reading.game.destroy();
});
for(const hero of A.fighters.filter(f=>f.playable))for(const [boss,rung] of [["vat",6],["algorithm",7]])check(hero.id+" and "+boss+" have a complete personal exchange",()=>{
 const pair=A.story.rivals[hero.id+":"+boss];assert(pair&&pair.length===2);const it=boot({start:"ladder",p1:hero.id,rung});
 wait(it,32);shot(it,hero.id+"-"+boss+"-challenge");assert.equal(it.text.filter(t=>t.y>=186&&t.y<214).map(t=>t.s).slice(0,Math.ceil(pair[0].length/48)).join(" "),pair[0]);
 wait(it,158);shot(it,hero.id+"-"+boss+"-reply");assert.equal(it.text.filter(t=>t.y>=186&&t.y<214).map(t=>t.s).slice(0,Math.ceil(pair[1].length/48)).join(" "),pair[1]);assert.equal(it.cap.stats().mode,3);it.game.destroy();
});
console.log("briefing-check-final-demand: "+checks+" checks and "+pictures+" screens passed");
