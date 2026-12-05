// Real combat updates drive both timing strips; probes only set fixture positions.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",source=fs.readFileSync(path.join(__dirname,"..",rel),"utf8").replace("update: update, draw: draw,","update: update, draw: draw, __timing:{fighters:function(){return P;},train:TRAIN,fight:FT,state:S,clear:clearTiming,player:playerPad,ai:aiPad,start:startMove,reset:resetPractice,round:startRound,spawn:spawnShot,shots:function(){return SHOTS;},grab:tryThrow,panelY:timingPanelY,projectY:viewY},");
const out=path.join(__dirname,"final-demand-preview/frame-timing");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,casts=0;const only=process.argv[2]?new RegExp(process.argv[2]):null;
const mask=ks=>ks.reduce((n,k)=>n|1<<SIM.KEY[k],0);
function tick(it,h=[],p=[]){SIM.run(it,1,[mask(h)|(mask(p)<<16)]);}
function wait(it,n){SIM.run(it,n);}
function press(it,k){tick(it,[k],[k]);tick(it);}
function data(it){return it.cap.stats().timing;}
function boot(p1="excel",p2="audit",slot=0,face=1,near=false){
 const it=SIM.boot({start:"practice",p1,p2,seed:31},{text:true,sources:{[rel]:source}}),q=it.game.__timing,a=q.fighters()[slot],d=q.fighters()[1-slot];q.train.display=4;q.clear();a.pad=q.player();d.pad=q.ai(-1);a.face=face;d.face=-face;a.x=(face>0?100:380)*256;d.x=near?a.x+face*(a.d.width+d.d.width)*256:(face>0?380:100)*256;
 it.a=a;it.d=d;it.words=[];const g=it.cap.con.gfx,glyphs=it.ctx.window.ROM.font.glyphs;
 for(const method of ["text","textC","textR"]){const old=g[method];g[method]=(s,x,y,c,scale)=>{const sc=scale||1,w=(s.length*6-1)*sc,left=method==="textC"?x-(w>>1):method==="textR"?x-w:x;assert(left>=0&&left+w<=320&&y>=0&&y+7*sc<=240,s+" out of bounds");for(const ch of s.toUpperCase())assert(glyphs[ch],"missing glyph: "+ch);it.words.push(s);old(s,x,y,c,scale);};}return it;
}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),n=it.cap.digest(a);assert(n<=256);it.words=[];it.game.draw();const pix=Uint8Array.from(it.emu.fb()),pal=Uint8Array.from(it.palette());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.deepEqual(it.emu.fb(),pix);assert.deepEqual(it.palette(),pal);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function check(name,fn){if(only&&!only.test(name))return;fn();checks++;console.log("ok "+name);}
check("the lab selects FRAME TIMING, wraps all five choices and clears old strips",()=>{
 const it=boot(),q=it.game.__timing;q.train.display=1;press(it,"start");for(let i=0;i<3;i++)press(it,"down");for(let i=0;i<3;i++)press(it,"right");assert.equal(q.train.display,4);assert.equal(data(it).count,0);shot(it,"menu");assert(it.words.includes("FRAME TIMING"));press(it,"start");wait(it,20);assert(data(it).count>0);const x=it.a.x;press(it,"start");press(it,"right");assert.equal(q.train.display,0);assert(!data(it));assert.equal(q.train.timeCount,0);press(it,"left");assert.equal(q.train.display,4);assert.equal(data(it).count,0);assert.equal(it.a.x,x);it.game.destroy();
});
for(const f of A.fighters)check(f.id+" whiffs show startup, active and recovery in both slots and facings",()=>{
 for(const slot of [0,1])for(const face of [1,-1]){
  const it=boot(slot?"audit":f.id,slot?f.id:"audit",slot,face),rng=it.emu.rngState(),seen=new Set();tick(it,["a"],["a"]);
  for(let t=0;t<60;t++){const state=data(it).states[slot];if(!seen.has(state.label)){seen.add(state.label);if(slot===0&&face===1&&["STARTUP","ACTIVE","RECOVERY"].includes(state.label))shot(it,f.id+"-"+state.label.toLowerCase());}tick(it);}
  for(const phase of ["STARTUP","ACTIVE","RECOVERY","READY"])assert(seen.has(phase),f.id+" missing "+phase);assert.equal(it.cap.stats().hits,0);assert.equal(it.emu.rngState(),rng);assert.equal(data(it).count,61);casts++;it.game.destroy();
 }
});
check("Excel's ten-frame whiff records actual live phases and a rolling 64-frame limit",()=>{
 const it=boot(),q=it.game.__timing,seen=[];for(let t=0;t<10;t++){tick(it,t?[]:["a"],t?[]:["a"]);seen.push(data(it).states[0].kind);}assert.deepEqual(seen,[2,3,3,3,3,4,4,4,4,1]);wait(it,90);assert.equal(data(it).count,64);assert.equal(data(it).head,100&63);assert(data(it).left.every(k=>k===1));shot(it,"history-wrap");q.reset();assert.equal(data(it).count,0);assert(data(it).left.every(k=>k===0));it.game.destroy();
});
check("a real jab contact freezes its history during hit-stop and offers the A follow-up",()=>{
 const it=boot("excel","audit",0,1,true),q=it.game.__timing;tick(it,["a"],["a"]);tick(it);assert.equal(it.cap.stats().hits,1);assert.equal(data(it).states[0].label,"CONTACT");assert.equal(data(it).states[1].label,"HITSTUN");shot(it,"jab-contact");assert(it.words.includes("JAB / A:CHAIN"));const before=JSON.stringify(data(it));assert(q.fight.hitstop>0);wait(it,q.fight.hitstop);assert.equal(JSON.stringify(data(it)),before);press(it,"a");for(let i=0;i<20&&it.cap.stats().hits<2;i++)tick(it);assert.equal(it.cap.stats().hits,2);assert.equal(it.cap.stats().training.damage,95);assert.equal(it.d.combo,2);shot(it,"jab-cross");it.game.destroy();
});
check("guard contact records blockstun without a hit or invented damage",()=>{
 const it=boot("excel","audit",0,1,true),q=it.game.__timing;q.train.dummy=2;it.d.pad=q.ai(3);tick(it);tick(it,["a"],["a"]);tick(it);assert.equal(it.cap.stats().blocks,1);assert.equal(it.cap.stats().hits,0);assert.equal(data(it).states[0].label,"CONTACT");assert.equal(data(it).states[1].label,"BLOCKSTUN");assert.equal(it.d.hp,1000);shot(it,"blocked-jab");it.game.destroy();
});
check("projectile release, counter and teleport phases follow the real moves",()=>{
 for(const [id,move,wanted] of [["excel","ref",["STARTUP","RELEASE","RECOVERY"]],["nondom","trust",["COUNTER","RECOVERY"]],["algorithm","relocate",["STARTUP","VANISH","RECOVERY"]],["vat","reverse",["STARTUP","GRAB MISS"]]]){
  const it=boot(id,"audit"),q=it.game.__timing,sp=it.a.d.specials.find(s=>s.id===move),seen=new Set();it.a.pad=q.ai(-1);q.start(it.a,sp,sp);
  for(let t=0;t<90;t++){const state=data(it).states[0];if(!seen.has(state.label)){seen.add(state.label);if(wanted.includes(state.label))shot(it,move+"-"+state.label.replace(/ /g,"-").toLowerCase());}tick(it);}
  for(const phase of wanted)assert(seen.has(phase),move+" missing "+phase);it.game.destroy();
 }
});
check("a travelling ENQUIRY and a broken throw show loss and return of control",()=>{
 const it=boot("excel","audit",0,1,true),q=it.game.__timing;it.a.pad=q.ai(-1);q.spawn(it.d,it.d.d.specials.find(s=>s.id==="enquiry"));const projectile=q.shots()[0];projectile.x=it.a.x-projectile.vx;tick(it);assert.equal(data(it).states[0].label,"FROZEN");assert.equal(data(it).states[0].left,45);shot(it,"frozen");wait(it,100);assert.equal(data(it).states[0].label,"READY");q.reset();const [d,a]=q.fighters();a.pad=q.ai(-1);d.pad=q.player();a.x=220*256;d.x=180*256;a.face=-1;assert(q.grab(a,d,80,130,true));tick(it);assert.equal(data(it).states[0].label,"GRABBED");assert.equal(data(it).states[1].label,"THROW");tick(it,["d"],["d"]);assert(data(it).states.every(s=>s.label==="THROW BREAK"));shot(it,"throw-break");wait(it,12);assert(data(it).states.every(s=>s.label==="READY"));it.game.destroy();
});
check("both timing panels avoid the fighter silhouettes during jumps",()=>{
 for(const id of ["excel","vat","algorithm"])for(const slot of [0,1])for(const face of [1,-1]){
  const it=boot(slot?"audit":id,slot?id:"audit",slot,face);tick(it,["up"],["up"]);wait(it,9);it.game.draw();assert(it.a.y>0);assert.equal(data(it).states[slot].label,"AIR READY");const q=it.game.__timing,groundSide=(it.d.x>>8)-q.fight.camX<160?0:1;assert.equal(q.panelY(groundSide,q.fight.camX),44,"grounded rival keeps its feet clear");
  // At this early jump tick Excel is below the upper strip; both bosses cross it.
  const top=q.projectY(228-(it.a.y>>8)-it.a.b.frames[it.a.frame].ay);
  assert.equal(top>=73,id==="excel","fixture crosses the expected panel band");assert.equal(q.panelY(1-groundSide,q.fight.camX),id==="excel"?44:200,"airborne column uses its clear space");shot(it,id+"-air-"+slot+"-"+face);tick(it,["b"],["b"]);assert.equal(data(it).states[slot].label,"AIR ATTACK");wait(it,80);assert.equal(data(it).states[slot].label,"READY");it.game.destroy();
 }
});
check("pause freezes both histories, while reset and round start clear them",()=>{
 const it=boot(),q=it.game.__timing;wait(it,20);press(it,"start");const before=JSON.stringify(data(it));wait(it,100);assert.equal(JSON.stringify(data(it)),before);press(it,"start");assert.notEqual(JSON.stringify(data(it)),before);press(it,"select");assert.equal(data(it).count,1);wait(it,10);q.round();assert.equal(data(it).count,0);assert.equal(data(it).contact,0);it.game.destroy();
});
console.log("timing-check-final-demand: "+checks+" checks, "+pictures+" screens and "+casts+" bilateral normal casts passed");
