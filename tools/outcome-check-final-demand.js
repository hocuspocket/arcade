// Verify outcome contrast and foreground preservation at the native framebuffer.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __outcome:{fighters:function(){return P;},fight:FT,state:S,end:endRound,round:roundWon,restart:startRound},");
const out=path.join(__dirname,"final-demand-preview","outcomes");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,foregroundPixels=0;
const mask=keys=>keys.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n){SIM.run(it,n);}
function press(it,key){tick(it,[key],[key]);tick(it);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(p1="excel",p2="algorithm",stage="core",start="fight"){
 const it=SIM.boot({start,p1,p2,stage,level:-1,seed:31},{text:true,sources:{[rel]:source}}),q=it.game.__outcome,g=it.cap.con.gfx;
 if(start!=="practice")wait(it,130);q.fighters()[1].pad.ai.idle=true;it.words=[];it.bodies=[];it.lines=[];it.backgrounds=0;
 for(const method of ["text","textC","textR"]){const old=g[method];g[method]=(s,x,y,c,scale)=>{
  const sc=scale||1,w=(s.length*6-1)*sc,left=method==="textC"?x-(w>>1):method==="textR"?x-w:x;
  assert(left>=0&&left+w<=320&&y>=0&&y+7*sc<=240,s+" leaves the screen");
  if(method==="textC"&&(s===q.fight.banner||s===q.fight.banner2||s==="FINAL NOTICE"||s==="LAST STRIKE")){
   const fb=it.emu.fb();for(let row=y;row<y+7*sc;row++)for(let col=left;col<left+w;col++)assert.equal(fb[row*320+col],A.ui.ink,s+" lacks a solid dark backing");it.backgrounds++;
  }
  it.words.push(s);old(s,x,y,c,scale);
 };}
 const blit=g.blit;g.blit=(spr,x,y,flip,remap)=>{if(q.fighters().some(f=>f.b.frames.includes(spr)))it.bodies.push({spr,x,y,flip});blit(spr,x,y,flip,remap);};
 const line=g.hline;g.hline=(x,y,w,c)=>{it.lines.push({x,y,w,c});line(x,y,w,c);};return it;
}
function draw(it){it.words=[];it.bodies=[];it.lines=[];it.backgrounds=0;it.game.draw();}
function shot(it,name){
 const q=it.game.__outcome,a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),pal=Uint8Array.from(it.palette());it.cap.digest(a);draw(it);
 const pixels=Uint8Array.from(it.emu.fb()),bodies=it.bodies.slice();draw(it);it.cap.digest(b);assert.deepEqual(b,a);assert.deepEqual(it.emu.fb(),pixels);assert.deepEqual(it.palette(),pal);assert.equal(it.emu.rngState(),rng);
 C.snapshot(it,path.join(out,name+".png"),3);pictures++;
 // Removing just the banner provides a reference for every opaque fighter
 // pixel. The new card must never paint over a crown, face or airborne body.
 const timer=q.fight.bannerT;q.fight.bannerT=0;draw(it);const bare=Uint8Array.from(it.emu.fb());q.fight.bannerT=timer;
 for(const {spr,x,y,flip} of bodies)for(let row=0;row<spr.h;row++)for(let col=0;col<spr.w;col++){
  if(!(spr.data[row*spr.w+col]&63))continue;const px=x-(flip?spr.w-1-spr.ax:spr.ax)+(flip?spr.w-1-col:col),py=y-spr.ay+row;
  if(px<0||px>=320||py<40||py>=240)continue;assert.equal(pixels[py*320+px],bare[py*320+px],name+" covers a fighter at "+px+","+py);foregroundPixels++;
 }
 draw(it);
}
for(const [index,f] of A.fighters.entries())check(f.id+" victories and both poses stay readable in either slot",()=>{
 const it=boot(f.id,f.id,A.stages[index].id),q=it.game.__outcome,actors=q.fighters();
 for(const slot of [0,1])for(const reason of [0,1]){
  q.restart();wait(it,130);q.fight.winner=slot;actors[slot].wins=1;actors[slot].perfect=true;q.end(reason);wait(it,30);
  for(const pose of ["win1","win2"]){actors[slot].frame=A.frames.indexOf(pose);actors[slot].an=null;shot(it,f.id+"-slot-"+slot+"-"+reason+"-"+pose);assert(it.words.includes(f.short+" WINS"));assert(it.words.includes(reason?"DEADLINE":"CLEAN AUDIT"));assert.equal(it.backgrounds,2);}
 }
 it.game.destroy();
});
check("ordinary wins and draws carry only the appropriate labels",()=>{
 const it=boot(),q=it.game.__outcome;q.fight.winner=0;q.fighters()[0].perfect=false;q.end(0);wait(it,30);shot(it,"ordinary-win");assert(it.words.includes("EXCEL WINS"));assert(!it.words.includes("CLEAN AUDIT"));assert.equal(it.backgrounds,1);
 q.fight.winner=-1;q.end(1);wait(it,12);shot(it,"deadline-draw");assert(it.words.includes("DRAW"));assert(it.words.includes("DEADLINE"));
 q.end(0);wait(it,12);shot(it,"knockout-draw");assert(it.words.includes("DRAW"));assert(!it.words.includes("DEADLINE"));it.game.destroy();
});
check("FILED and result cards preserve a real airborne silhouette",()=>{
 const it=boot(),q=it.game.__outcome;tick(it,["up"],["up"]);wait(it,14);assert(q.fighters()[0].y>0);q.fighters()[1].hp=0;tick(it);assert.equal(q.fight.phase,2);shot(it,"airborne-filed");assert(it.words.includes("FILED!"));
 q.fight.winner=0;q.end(1);shot(it,"airborne-winner");it.game.destroy();
});
check("the live Final Notice line shrinks until the actual deadline",()=>{
 const it=boot(),q=it.game.__outcome;q.fighters()[0].wins=1;q.fighters()[1].hp=0;q.round(0,0);assert.equal(q.fight.phase,4);let previous=1000;
 for(const t of [0,8,50,100,149]){
  wait(it,t-q.fight.pt);shot(it,"settle-"+t);assert(it.words.includes("SETTLE UP!"));assert(it.words.includes("FINAL NOTICE"));const line=it.lines.filter(l=>l.y===78&&l.c===A.ui.gold);assert.equal(line.length,1);assert(line[0].w>0&&line[0].w<previous);previous=line[0].w;assert.equal(q.fight.phase,4);
 }
 tick(it);assert.equal(q.fight.phase,3);draw(it);assert(!it.words.includes("FINAL NOTICE"));assert(!it.lines.some(l=>l.y===78&&l.c===A.ui.gold));it.game.destroy();
});
check("pause and hit-stop freeze the finish window and the card entrance",()=>{
 const it=boot(),q=it.game.__outcome;q.fighters()[0].wins=1;q.round(0,0);wait(it,3);press(it,"start");const pt=q.fight.pt;wait(it,90);assert.equal(q.fight.pt,pt);press(it,"start");
 q.fight.hitstop=6;draw(it);const lines=JSON.stringify(it.lines);const frozen=q.fight.pt;wait(it,6);draw(it);assert.equal(q.fight.pt,frozen);assert.equal(JSON.stringify(it.lines),lines);shot(it,"frozen-finish-window");tick(it);assert.equal(q.fight.pt,frozen+1);it.game.destroy();
});
check("bosses promise a last strike rather than a finisher they do not have",()=>{
 for(const id of ["vat","algorithm"]){
  const it=boot(id,"excel"),q=it.game.__outcome;q.fighters()[0].wins=1;q.round(0,0);wait(it,8);shot(it,id+"-last-strike");assert(it.words.includes("LAST STRIKE"));assert(!it.words.includes("FINAL NOTICE"));assert(it.lines.some(l=>l.y===78&&l.c===A.ui.gold));it.game.destroy();
 }
});
check("training keeps its commands and unlimited finish window",()=>{
 const it=boot("excel","algorithm","core","practice"),q=it.game.__outcome;press(it,"start");press(it,"down");press(it,"down");press(it,"right");press(it,"start");wait(it,300);assert.equal(q.fight.phase,4);shot(it,"training-finish-instructions");
 assert(!it.words.includes("SETTLE UP!"));assert(!it.words.includes("FINAL NOTICE"));assert(it.words.some(s=>s.startsWith(A.fighters[0].finisher.name+":")));assert(!it.lines.some(l=>l.y===78&&l.c===A.ui.gold));assert.equal(it.cap.stats().matches,0);it.game.destroy();
});
check("a result card expires and the next round keeps its own call",()=>{
 const it=boot(),q=it.game.__outcome;q.fight.winner=0;q.fighters()[0].wins=1;q.end(0);wait(it,149);draw(it);assert(it.words.includes("EXCEL WINS"));tick(it);draw(it);assert(!it.words.includes("EXCEL WINS"));wait(it,10);assert.equal(q.fight.phase,0);draw(it);assert(it.words.includes("ROUND 2"));it.game.destroy();
});
console.log("outcome-check-final-demand: "+checks+" checks, "+pictures+" screens and "+foregroundPixels+" unobscured fighter pixels passed");
