// Real jumps preserve both silhouettes, world alignment and pause in every arena.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
/* world draws go through sceneSprite; the check swaps __world.blit to see each one, as it once swapped WG.blit */
const head="function sceneSprite(spr, x, y, flip, map, luts) {";
assert.equal(raw.split(head).length,2);
const source=raw.replace(head,"const __world={blit:function(spr,x,y,flip,map,luts){__sceneSprite(spr,x,y,flip,map,luts);}};\n      function sceneSprite(spr, x, y, flip, map, luts) { __world.blit(spr, x, y, flip, map, luts); }\n      function __sceneSprite(spr, x, y, flip, map, luts) {").replace(marker,marker+" __camera:{fighters:function(){return P;},scale:fightViewScale,rise:fightViewRise,view:VIEW,wide:drawWideStage,banks:BANK,world:__world,sceneSprite:sceneSprite,fight:FT,train:TRAIN,shots:function(){return SHOTS;},boxOf:boxOf,shotBox:shotBox,aiPad:aiPad,plan:plan},");
const out=path.join(__dirname,"final-demand-preview","camera");fs.mkdirSync(out,{recursive:true});
let checks=0,pictures=0;
const mask=keys=>keys.reduce((v,k)=>v|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n,keys=[]){SIM.run(it,n,Array(n).fill(mask(keys)));}
function press(it,key){tick(it,[key],[key]);tick(it);}
function boot(id,stage){return SIM.boot({start:"practice",p1:id,p2:"audit",stage},{text:true,sources:{[rel]:source}});}
function shot(it,name){
 const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(b);
 assert.deepEqual(b,a);assert.deepEqual(Uint8Array.from(it.emu.fb()),pixels);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function check(name,fn){fn();checks++;console.log("ok "+name);}
for(const f of A.fighters)check(f.id+" keeps its jump silhouette below the health HUD",()=>{
 const it=boot(f.id,"temple"),q=it.game.__camera;press(it,"select");const p=q.fighters()[0];
 tick(it,["up"]);let peak=0,air=0;
 for(let t=0;t<90;t++){
  tick(it);const scale=q.scale();assert(scale>0&&scale<=256);peak=Math.max(peak,256-scale);
  const ground=q.fighters()[1],g=ground.b.frames[ground.frame];assert(228+Math.floor((g.h-g.ay)*scale/256)<=230,"grounded feet stay above the practice footer");
  if(p.s===4){air++;const spr=p.b.frames[p.frame],top=228+Math.floor((-(p.y>>8)-spr.ay)*scale/256);assert(top>=40,f.id+" is hidden by the HUD at "+top);}
 }
 assert(air>20);assert(peak>0);assert.equal(q.scale(),256);assert.equal(p.y,0);it.game.destroy();
});
for(const s of A.stages)check(s.id+" frames the Algorithm in both facings and freezes on pause",()=>{
 const it=boot("algorithm",s.id),q=it.game.__camera;
 for(const face of [1,-1]){
  press(it,"select");const [f,o]=q.fighters();f.x=240*256;o.x=(240+face*100)*256;f.face=face;o.face=-face;
  tick(it,["up",face===1?"right":"left"]);wait(it,22);assert(q.scale()<220);shot(it,s.id+"-face-"+face+"-apex");
  press(it,"start");const frozen=q.scale(),y=f.y;wait(it,60);assert.equal(q.scale(),frozen);assert.equal(f.y,y);press(it,"start");wait(it,70);assert.equal(q.scale(),256);
 }
 it.game.destroy();
});
check("projectiles and diagnostic boxes share the uniform camera projection",()=>{
 const it=boot("algorithm","core"),q=it.game.__camera;press(it,"select");
 press(it,"start");press(it,"left");press(it,"down");press(it,"down");press(it,"down");press(it,"right");press(it,"start");assert(q.train.display&2);assert.equal(q.train.dummy,5);
 const [f,o]=q.fighters();f.x=100*256;o.x=380*256;f.face=1;o.face=-1;o.pad=q.aiPad(4);o.pad.ai.think=1000;
 wait(it,3,["left"]);wait(it,2,["right"]);tick(it,["right","d"],["d"]);wait(it,14);
 q.plan(o.pad.ai,[[0,1,false,-1,2]]);wait(it,17);
 assert(q.scale()<256);const shots=q.shots().filter(s=>!s.dead);assert(shots.length>0,"ordinary cast launches during the rival's jump");
 const g=it.cap.con.gfx,blit=q.world.blit,frame=g.frame,calls=[],boxes=[];
 q.world.blit=(spr,x,y,flip,map)=>{calls.push({spr,x,y});blit(spr,x,y,flip,map);};g.frame=(...args)=>{boxes.push(args);frame(...args);};
 it.game.draw();const dy=q.fight.shake>0?((q.fight.shake&2)?2:-2):0;
 const projectX=x=>160+Math.floor((x-q.view.center)*q.view.scale/256),projectY=y=>228+Math.floor((y-228+q.view.rise)*q.view.scale/256);
 for(const s of shots){
  const art=f.b.shots[s.mv.shotArt];assert(calls.some(c=>art.flight.includes(c.spr)&&c.y===228-s.y+dy));
  const box=[];q.shotBox(s,box);assert(boxes.some(b=>b[0]===projectX(box[0])&&b[1]===projectY(box[1]+dy)));
 }
 for(const p of q.fighters()){const box=[];q.boxOf(p,0,box,0);assert(boxes.some(b=>b[1]===projectY(box[1]+dy)&&b[2]===projectX(box[2]+1)-projectX(box[0])));}
 shot(it,"projectile-and-boxes");it.game.destroy();
});
check("simultaneous jumps follow the fighters and return to the grounded camera",()=>{
 const it=boot("hodl","wastes"),q=it.game.__camera;press(it,"select");
 const [a,b]=q.fighters();q.train.dummy=5;a.x=140*256;b.x=340*256;b.pad=q.aiPad(4);b.pad.ai.think=1000;
 q.plan(b.pad.ai,[[0,1,false,-1,2]]);tick(it,["up"]);let air=0,fullSize=0;
 for(let t=0;t<90;t++){
  tick(it);it.game.draw();const rise=q.rise();assert.equal(q.view.rise,rise);
  if(a.y>0&&b.y>0){air++;assert(rise>0);if(q.view.scale===256)fullSize++;}
  for(const f of [a,b]){
   const spr=f.b.frames[f.frame],head=228+Math.floor((-(f.y>>8)-spr.ay+rise)*q.view.scale/256);
   const foot=228+Math.floor((-(f.y>>8)-spr.ay+spr.h+rise)*q.view.scale/256);
   assert(head>=40&&foot<=240,"both actual painted frames fit");
  }
  if(t===22)shot(it,"both-airborne");
 }
 assert(air>20&&fullSize>10);assert.equal(q.rise(),0);assert.equal(q.scale(),256);it.game.destroy();
});
check("all scenery samples stay inside painted bounds without repeated edge rows or columns",()=>{
 const it=boot("algorithm","core"),q=it.game.__camera;
 for(const stage of A.stages){
  const bank=q.banks["stage:"+stage.id],surface=bank.surface.data,ceiling=bank.ceiling.data;let reads=[];
  function watch(data,dy){return new Proxy(data,{get(target,key){if(typeof key==="string"&&/^\d+$/.test(key))reads.push(Number(key)+dy*480);return Reflect.get(target,key,target);}});}
  bank.surface.data=watch(surface,0);bank.ceiling.data=watch(ceiling,-bank.ceiling.h);
  for(const [scale,rise,shake] of [[128,0,2],[128,180,-2],[171,0,0],[256,200,2],[256,0,-2]]){
   reads=[];Object.assign(q.view,{scale,rise,inv:Math.floor(16777216/scale),center:240,active:true});
   q.wide(stage.id,q.fight.camX,shake);assert.equal(reads.length,320*240);
   assert.equal(q.view.scale,scale);assert.equal(q.view.rise,rise,"background projection cannot leak into fighter rendering");
   for(let y=40;y<240;y++){
    const sourceY=Math.floor(reads[y*320]/480);assert(sourceY>=-bank.ceiling.h&&sourceY<240);
    if(y>40)assert(sourceY>Math.floor(reads[(y-1)*320]/480),stage.id+" repeats a visible edge row");
    for(let x=1;x<320;x++)assert(reads[y*320+x]>reads[y*320+x-1],stage.id+" repeats an edge column");
   }
  }
  bank.surface.data=surface;bank.ceiling.data=ceiling;
 }
 it.game.destroy();
});
check("scaled sprites preserve native lighting, transparency and opaque black",()=>{
 const it=boot("excel","temple"),q=it.game.__camera,g=it.cap.con.gfx;
 const spr={w:17,h:19,ax:8,ay:18,data:new Uint8Array(17*19)};
 for(let y=0;y<spr.h;y++)for(let x=0;x<spr.w;x++)spr.data[y*spr.w+x]=(x+y)%5?((x+y)%4)*64+1+(x*3+y)%17:0;
 const map=Uint8Array.from({length:256},(_,i)=>i%11===0?0:(i&63)+40);
 const luts=Array.from({length:4},(_,k)=>Uint8Array.from({length:256},(_,i)=>(i+k+7)&255));
 for(const rise of [0,72])for(const scale of [128,172,186,198,220,255,256])for(const flip of [false,true])for(const lit of [false,true]){
  const ax=flip?spr.w-1-spr.ax:spr.ax;
  g.clear(9);g.blit(spr,ax,spr.ay,flip,map);if(lit)g.shade(spr,ax,spr.ay,flip,luts);
  const native=Uint8Array.from(it.emu.fb());
  for(const [x,y] of [[160,225],[-3,232],[323,15]]){
   q.view.rise=rise;q.view.scale=scale;q.view.inv=Math.floor(16777216/scale);q.view.center=q.fight.camX+160;q.view.active=true;
   g.clear(9);q.sceneSprite(spr,x,y,flip,map,lit?luts:null);
   const expected=new Uint8Array(320*240).fill(9);
   const left=160+Math.floor((x-ax-160)*scale/256),top=228+Math.floor((y-spr.ay-228+rise)*scale/256);
   const right=160+Math.floor((x-ax+spr.w-160)*scale/256),bottom=228+Math.floor((y-spr.ay+spr.h-228+rise)*scale/256);
   for(let py=Math.max(0,top);py<Math.min(240,bottom);py++)for(let px=Math.max(0,left);px<Math.min(320,right);px++){
    const sx=Math.floor((px-left)*q.view.inv/65536),sy=Math.floor((py-top)*q.view.inv/65536);
    expected[py*320+px]=native[sy*320+sx];
   }
   assert.deepEqual(Uint8Array.from(it.emu.fb()),expected,"native source sampling at "+scale+" / "+flip+" / "+lit+" / "+x+","+y);
  }
 }
 it.game.destroy();
});
console.log("camera-check-final-demand: "+checks+" checks and "+pictures+" screens passed");
