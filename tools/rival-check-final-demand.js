// Repeat lessons use real pad motions; the probe only arranges controlled fixtures.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __rival:{fighters:function(){return P;},train:TRAIN,state:S,fight:FT,shots:function(){return SHOTS;},effects:function(){return FXL;},ready:actionable,reset:resetPractice,start:startMove,strike:strike},");
const out=path.join(__dirname,"final-demand-preview","rival-practice");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,casts=0;
const mask=ks=>ks.reduce((m,k)=>m|1<<SIM.KEY[k],0);
function tick(it,ks=[],edges=[]){SIM.run(it,1,[mask(ks)|(mask(edges)<<16)]);}
function wait(it,n,ks=[]){SIM.run(it,n,Array(n).fill(mask(ks)));}
function press(it,k){tick(it,[k],[k]);tick(it);}
function until(it,predicate,label,limit=600){for(let n=0;!predicate()&&n<limit;n++)tick(it);assert(predicate(),label);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(id="algorithm"){
 const def=A.fighters.find(f=>f.id===id),it=SIM.boot({start:"practice",p1:"excel",p2:id,stage:def.stage,seed:31},{text:true,sources:{[rel]:source}});it.texts=[];
 for(const method of ["text","textC","textR"]){const g=it.cap.con.gfx,old=g[method];g[method]=(s,x,y,c,scale)=>{const w=(s.length*6-1)*(scale||1),left=method==="textC"?x-(w>>1):method==="textR"?x-w:x;assert(left>=0&&left+w<=320&&y>=0&&y+7*(scale||1)<=240,s+" bounds");it.texts.push(s);old(s,x,y,c,scale);};}return it;
}
function menu(it,row){const q=it.game.__rival;if(!q.state.paused)press(it,"start");for(let n=0;q.state.dossier!==2&&n<3;n++)press(it,"c");assert.equal(q.state.dossier,2);for(let n=0;q.train.row!==row&&n<6;n++)press(it,"down");assert.equal(q.train.row,row);}
function choose(it,index){menu(it,4);for(let n=0;it.game.__rival.train.pattern!==index&&n<13;n++)press(it,"right");assert.equal(it.game.__rival.train.pattern,index);press(it,"start");assert.equal(it.cap.stats().repeat.index,index);}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.texts=[];it.game.draw();const pix=Uint8Array.from(it.emu.fb()),pal=Uint8Array.from(it.palette());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.deepEqual(it.emu.fb(),pix);assert.deepEqual(it.palette(),pal);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
for(const def of A.fighters)check(def.id+" repeats all three specials in both facings without stray attacks or RNG",()=>{
 for(let index=0;index<3;index++)for(const face of [-1,1]){
  const it=boot(def.id),q=it.game.__rival;choose(it,index);const [p,r]=q.fighters();if(face===1){const x=p.x;p.x=r.x;r.x=x;p.face=-1;r.face=1;}
  const rng=it.emu.rngState(),m=r.d.specials[index];let count=0,normal=0,minHp=p.hp;
  SIM.run(it,1100,[],0,()=>{minHp=Math.min(minHp,p.hp);if(r.s===6){if(!r.special)normal++;else assert.equal(r.special,m);}if(q.train.patternCount>count){count=q.train.patternCount;casts++;if(count===1&&face===-1)shot(it,def.id+"-"+index);}if(count>=3&&q.ready(r))return false;});
  assert(count>=3,m.name+" repeats");assert.equal(normal,0,m.name+" no normal attack");assert.equal(it.emu.rngState(),rng,m.name+" no random decisions");
  if(m.kind!==3&&m.kind!==8)assert(minHp<p.maxHp,m.name+" reaches a stationary opponent");it.game.destroy();
 }
});
check("high and low shots allow their advertised guards",()=>{
 for(const [id,index,keys] of [["algorithm",0,["c"]],["algorithm",1,["down","c"]],["bailiff",1,["down","c"]]]){
  const it=boot(id);choose(it,index);wait(it,420,keys);assert(it.cap.stats().blocks>=2);assert.equal(it.cap.stats().hits,0);shot(it,id+"-"+index+"-guard");it.game.destroy();
 }
});
check("a jumping player escapes command grabs while a standing player is caught",()=>{
 const it=boot("vat"),q=it.game.__rival;choose(it,2);wait(it,150,["up"]);assert.equal(it.cap.stats().throws,0);assert(q.train.patternCount>0);shot(it,"vat-grab-escape");wait(it,360);assert(it.cap.stats().throws>=2);shot(it,"vat-grab-connect");it.game.destroy();
});
check("recovery leaves a full second to respond before the next input motion",()=>{
 const it=boot("audit"),q=it.game.__rival;choose(it,0);until(it,()=>q.train.patternCount>0,"first cast");const r=q.fighters()[1];until(it,()=>q.ready(r),"recovery ends");assert.equal(q.train.patternWait,60);wait(it,59);assert.equal(q.train.patternCount,1);assert.equal(q.train.patternWait,1);tick(it);assert.equal(q.train.patternWait,0);assert.equal(r.pad.ai.plan.length,0);tick(it);assert(r.pad.ai.plan.length||r.pad.ai.fx===1);wait(it,120);assert(q.train.patternCount>=2);it.game.destroy();
});
check("pause and hit-stop freeze queued motion and repeat counters",()=>{
 const it=boot(),q=it.game.__rival;choose(it,0);until(it,()=>q.fighters()[1].pad.ai.plan.length>0,"queued shot motion");const state=()=>JSON.stringify([q.train.patternCount,q.train.patternWait,q.fighters()[1].pad.ai]);
 q.fight.hitstop=8;const held=state();wait(it,8);assert.equal(state(),held);press(it,"start");const paused=state();wait(it,90);assert.equal(state(),paused);shot(it,"paused-repeat-menu");press(it,"start");wait(it,90);assert(q.train.patternCount>0);it.game.destroy();
});
check("interruption clears a queued motion and repeat mode resumes",()=>{
 const it=boot("audit"),q=it.game.__rival;choose(it,0);until(it,()=>q.fighters()[1].pad.ai.plan.length>0,"queued strike motion");const [p,r]=q.fighters();q.start(p,p.d.moves.jab,null);q.strike(p,r,p.mv,240,150,false);tick(it);wait(it,q.fight.hitstop+1);assert.equal(r.pad.ai.plan.length,0);assert(Array.from(r.pad.ai.buf).every(v=>v===0));wait(it,240);assert(q.train.patternCount>=2);it.game.destroy();
});
check("reset clears shots, grabs and teleport effects while retaining the chosen lesson",()=>{
 for(const [id,index,predicate] of [["algorithm",0,q=>q.shots().length>0],["vat",2,q=>q.fighters()[0].s===13],["excel",2,q=>q.fighters()[1].vanish>0]]){
  const it=boot(id),q=it.game.__rival;choose(it,index);let n=0;while(!predicate(q)&&n++<400)tick(it);assert(predicate(q));press(it,"select");assert.equal(q.train.pattern,index);assert.equal(q.train.patternCount,0);assert(q.train.patternWait>=28);assert.equal(q.shots().length,0);assert.equal(q.effects().length,0);assert(q.fighters().every(f=>f.s===0&&!f.vanish));wait(it,150);assert(q.train.patternCount>0);it.game.destroy();
 }
});
check("menu wraps, changes rival, preserves display choices and resets at its new row",()=>{
 const it=boot(),q=it.game.__rival;choose(it,1);menu(it,0);press(it,"up");assert.equal(q.train.row,5);shot(it,"reset-row");press(it,"a");assert.equal(q.train.patternCount,0);press(it,"down");assert.equal(q.train.row,0);menu(it,1);press(it,"right");assert.equal(q.train.pattern,1);assert.equal(q.fighters()[1].id,"excel");menu(it,3);press(it,"right");assert.equal(q.train.pattern,1);menu(it,4);press(it,"right");assert.equal(q.train.pattern,2);for(let i=4;i<12;i++){press(it,"right");assert.equal(q.train.pattern,i);}press(it,"right");assert.equal(q.train.pattern,3);shot(it,"normal-throw-option");press(it,"right");assert.equal(q.train.pattern,-1);assert(!it.cap.stats().repeat);it.game.destroy();
});
check("ordinary dummies, own-move guides and finisher drills exit repeat mode",()=>{
 const it=boot(),q=it.game.__rival;choose(it,0);menu(it,0);press(it,"right");assert.equal(q.train.pattern,-1);press(it,"start");choose(it,1);menu(it,4);while(q.state.dossier!==1)press(it,"c");press(it,"a");assert.equal(q.train.pattern,-1);assert(q.train.guide>=0);choose(it,0);assert.equal(q.train.guide,-1);menu(it,2);press(it,"right");assert.equal(q.train.pattern,-1);assert.equal(q.train.drill,1);press(it,"start");assert.equal(it.cap.stats().phase,4);it.game.destroy();
});
for(const id of ["rival-projectile","rival-grab"])check(id+" runs through the ordinary controller tape",()=>{
 const tape=require("./replays/final-demand.tapes").cases().find(t=>t.id===id),it=SIM.boot(tape.cfg);SIM.run(it,tape.ticks.length,tape.ticks);require("./replay-final-demand").coverage(tape,{stats:it.cap.stats()});it.game.destroy();
});
check("a real jab punishes TRUST after its counter window closes",()=>{
 const it=boot("nondom"),q=it.game.__rival;choose(it,2);until(it,()=>q.train.patternCount>0,"TRUST starts");const [p,r]=q.fighters();until(it,()=>r.counter===0,"counter closes");assert.equal(r.s,6);assert.equal(r.si,1);const hp=r.hp;press(it,"a");wait(it,9);assert.equal(r.hp,hp-p.d.moves.jab.dmg);assert.equal(it.cap.stats().hits,1);shot(it,"trust-recovery-jab");it.game.destroy();
});
check("leaving practice and starting a fresh match clears the repeat lesson",()=>{
 const it=boot(),q=it.game.__rival;choose(it,1);press(it,"start");press(it,"select");assert.equal(it.cap.stats().mode,2);press(it,"a");press(it,"a");assert.equal(it.cap.stats().mode,10);press(it,"a");wait(it,32);press(it,"a");assert.equal(it.cap.stats().mode,4);assert.equal(it.cap.stats().kind,2);assert(!it.cap.stats().repeat);assert.equal(q.train.pattern,-1);it.game.destroy();
});
check("a pending projectile prevents duplicate casts and stray normal attacks",()=>{
 const it=boot(),q=it.game.__rival;choose(it,0);until(it,()=>q.shots().length>0,"shot launches");const s=q.shots()[0];s.vx=0;s.life=500;let normals=0;
 SIM.run(it,200,[],0,()=>{const r=q.fighters()[1];if(r.s===6&&!r.special)normals++;});assert.equal(q.train.patternCount,1);assert.equal(normals,0);assert(q.shots().includes(s));shot(it,"pending-projectile");s.life=1;until(it,()=>q.train.patternCount===2,"repeat after shot expires");it.game.destroy();
});
console.log("rival-check-final-demand: "+checks+" checks, "+pictures+" screens and "+casts+" selected casts passed");
