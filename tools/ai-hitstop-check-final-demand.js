// CPU input plans use live combat ticks through real hit and guard freezes.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),source=raw.replace("update: update, draw: draw,","update: update, draw: draw,__impact:{fighters:function(){return P;},fight:FT,state:S,train:TRAIN,ai:aiPad,player:playerPad,normal:planNormal,reset:resetPractice},");
const out=path.join(__dirname,"final-demand-preview/ai-hitstop");fs.mkdirSync(out,{recursive:true});let checks=0,contacts=0,frozenTicks=0,pictures=0;const records=[];
function tick(it,held=[],edge=[]){const mask=ks=>ks.reduce((v,k)=>v|1<<SIM.KEY[k],0);C.feed(it.input,mask(held)|(mask(edge)<<16));it.game.update();}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(id="excel",slot=0,face=1,guard=false){
 const it=SIM.boot({start:"practice",p1:slot?"excel":id,p2:slot?id:"excel",seed:31},{text:true,sources:{[rel]:source}}),q=it.game.__impact;
 q.train.dummy=5;q.train.display=0;it.q=q;it.a=q.fighters()[slot];it.d=q.fighters()[1-slot];it.a.pad=q.ai(4);it.d.pad=q.ai(-1);
 it.a.pad.ai.think=10000;it.a.pad.ai.spT=10000;it.a.x=(face>0?180:300)*256;it.d.x=it.a.x+face*(it.a.d.width+it.d.d.width+4)*256;it.a.face=face;it.d.face=-face;
 if(guard)it.d.pad.holdBlock=1;
 return it;
}
function snap(it){return JSON.stringify(it.q.fighters().map(f=>f.pad.ai));}
function body(it){return JSON.stringify(it.q.fighters().map(f=>({x:f.x,y:f.y,vx:f.vx,vy:f.vy,s:f.s,st:f.st,frame:f.frame,si:f.si,sk:f.sk,hp:f.hp,invul:f.invul,freeze:f.freeze})));}
function capture(it,name){const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState(),pads=snap(it);it.cap.digest(before);it.game.draw();const pix=Buffer.from(it.emu.fb()),pal=Buffer.from(it.palette());it.game.draw();it.cap.digest(after);assert.deepStrictEqual(before,after);assert.equal(it.emu.rngState(),rng);assert.equal(snap(it),pads);assert.deepStrictEqual(pix,Buffer.from(it.emu.fb()));assert.deepStrictEqual(pal,Buffer.from(it.palette()));C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function impact(it,normal=5){assert(it.q.normal(it.a,it.d,normal));for(let t=0;t<90&&!it.q.fight.hitstop;t++)tick(it);assert(it.q.fight.hitstop>0,"planned attack must make real contact");contacts++;return it.q.fight.hitstop;}
function freeze(it){const pads=snap(it),pose=body(it),rng=it.emu.rngState(),clock=it.q.fight.ticks,n=it.q.fight.hitstop;for(let t=0;t<n;t++){tick(it);assert.equal(snap(it),pads,"impact freeze must preserve the queued CPU inputs and reaction clock");assert.equal(body(it),pose);assert.equal(it.emu.rngState(),rng);assert.equal(it.q.fight.ticks,clock);assert.equal(it.q.fight.hitstop,n-t-1);frozenTicks++;}return n;}
for(const fighter of A.fighters)check(fighter.id+" keeps both CPU pads still through a real heavy contact in either slot and facing",()=>{
 for(const slot of [0,1])for(const face of [1,-1]){
  const it=boot(fighter.id,slot,face),n=impact(it);assert.equal(n,A.rules.hitstopHeavy);const before=snap(it);if(slot===0)capture(it,fighter.id+"-"+face+"-impact");freeze(it);assert.equal(snap(it),before);tick(it);assert.notEqual(snap(it),before,"planned input must resume on the first live tick");records.push({fighter:fighter.id,slot,face,hitstop:n,damage:it.d.maxHp-it.d.hp});it.game.destroy();
 }
});
check("standing guard retains its shorter three-tick impact freeze",()=>{for(const slot of [0,1])for(const face of [1,-1]){const it=boot("audit",slot,face,true);const n=impact(it,1);assert.equal(n,A.rules.hitstopLight>>1);assert.equal(it.cap.stats().blocks,1);assert.equal(it.d.hp,it.d.maxHp);freeze(it);it.game.destroy();}});
check("all eight difficulty reaction clocks and special cooldowns survive an impact",()=>{
 const it=boot();for(let level=0;level<8;level++){
  if(level){it.q.reset();it.a=it.q.fighters()[0];it.d=it.q.fighters()[1];it.q.train.dummy=5;it.a.pad=it.q.ai(4);it.d.pad=it.q.ai(-1);it.a.x=180*256;it.d.x=230*256;it.a.pad.ai.think=10000;}
  impact(it);it.a.pad=it.q.ai(level);const ai=it.a.pad.ai;ai.think=1;ai.spT=15;ai.buf=[3,4,5];const before=snap(it);freeze(it);assert.equal(snap(it),before);const rng=it.emu.rngState();tick(it);assert.notEqual(it.emu.rngState(),rng);assert(ai.think>=A.ladder.ai[level].react&&ai.think<=A.ladder.ai[level].react+4);assert.equal(ai.spT,14);assert.deepStrictEqual(Array.from(ai.buf),[2,3,4]);
 }it.game.destroy();
});
check("a real jab chain uses the same live input schedule across impact freeze",()=>{
 for(const slot of [0,1])for(const face of [1,-1]){const it=boot("audit",slot,face),n=impact(it,0);assert.equal(n,A.rules.hitstopLight);assert.equal(it.cap.stats().hits,1);const ai=it.a.pad.ai,pt=ai.pt;freeze(it);assert.equal(ai.pt,pt);for(let t=0;t<70&&it.cap.stats().hits<2;t++)tick(it);assert.equal(it.cap.stats().hits,2);assert.equal(it.d.maxHp-it.d.hp,91);assert.equal(it.a.mv,it.a.d.moves.cross);capture(it,"jab-chain-"+slot+"-"+face);it.game.destroy();}
});
check("human-owned pause and practice reset preserve then clear a CPU impact plan",()=>{
 const it=boot("audit",1,-1);it.d.pad=it.q.player();impact(it);tick(it,["start"],["start"]);assert(it.q.state.paused);const pads=snap(it),n=it.q.fight.hitstop;for(let i=0;i<25;i++)tick(it);assert.equal(snap(it),pads);assert.equal(it.q.fight.hitstop,n);tick(it,["start"],["start"]);assert(!it.q.state.paused);assert.equal(snap(it),pads);while(it.q.fight.hitstop)tick(it);tick(it,["select"],["select"]);assert(it.q.fighters().every(f=>f.hp===f.maxHp&&f.s===0));assert.equal(it.q.fight.hitstop,0);assert(it.q.fighters().every(f=>!f.pad.ai||f.pad.ai.plan.length===0));it.game.destroy();
});
const report={checks,contacts,frozenTicks,pictures,records};fs.writeFileSync(path.join(out,"focused-validation.json"),JSON.stringify(report,null,2)+"\n");console.log("ai-hitstop-check-final-demand: "+checks+" checks, "+contacts+" real contacts, "+frozenTicks+" frozen ticks and "+pictures+" render-pure screens passed");
