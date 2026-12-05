// Palette animation must preserve combat, indexed art, chip cues and scene banks.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);assert.equal(raw.split("        animateStageLight();").length,2);
const probe=marker+" __light:{state:S,fight:FT,go:go,reset:resetPractice,fighters:function(){return P;},ai:aiPad,dim:finaleLight},";
const source=raw.replace(marker,probe),still=source.replace("        animateStageLight();","");
const out=path.join(__dirname,"final-demand-preview/stage-light");fs.mkdirSync(out,{recursive:true});
let checks=0,ticks=0,samples=0;const stages=[];
function boot(stage,quiet=false){const it=SIM.boot({start:"practice",p1:"excel",p2:"audit",stage,seed:31},{text:true,sources:{[rel]:quiet?still:source}});it.q=it.game.__light;it.q.reset();it.q.fighters()[1].pad=it.q.ai(-1);it.events=[];const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=r=>{it.events.push([it.cap.con.tick,JSON.parse(JSON.stringify(r))]);seq(r);};return it;}
function tick(it,keys=[]){const mask=keys.reduce((m,k)=>m|(1<<SIM.KEY[k]),0);C.feed(it.input,mask);it.game.update();}
function press(it,key){const v=1<<SIM.KEY[key];C.feed(it.input,v|(v<<16));it.game.update();tick(it);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function shot(it,name){const d=new Int32Array(256),e=new Int32Array(256),pal=Buffer.from(it.palette()),rng=it.emu.rngState();it.cap.digest(d);it.game.draw();const pixels=Buffer.from(it.emu.fb());it.game.draw();it.cap.digest(e);assert.deepEqual(e,d);assert.deepEqual(Buffer.from(it.emu.fb()),pixels);assert.deepEqual(Buffer.from(it.palette()),pal);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);}
for(const stage of A.stages)check(stage.id+" preserves combat, indexed art and every unselected colour",()=>{
 const live=boot(stage.id),quiet=boot(stage.id,true),period=stage.glow?stage.glow.period:180,cycle=[],allowed=new Set((stage.glow?stage.glow.colours:[]).map(i=>128+i));let changed=0,maxStep=0,previous=Buffer.from(live.palette());
 for(let t=0;t<period*2;t++){
  tick(live);tick(quiet);const a=new Int32Array(256),b=new Int32Array(256);live.cap.digest(a);quiet.cap.digest(b);assert.deepEqual(a,b);assert.equal(live.emu.rngState(),quiet.emu.rngState());const pal=Buffer.from(live.palette()),base=Buffer.from(quiet.palette());
  for(let p=0;p<768;p++){if(!allowed.has((p/3)|0))assert.equal(pal[p],base[p]);else{assert(pal[p]<=base[p]&&pal[p]>=Math.floor(base[p]*0.75));maxStep=Math.max(maxStep,Math.abs(pal[p]-previous[p]));}if(pal[p]!==base[p])changed++;}
  if(t<period)cycle.push(pal);else assert.deepEqual(pal,cycle[t-period],"one exact period");
  if(t%8===0){live.game.draw();quiet.game.draw();assert.deepEqual(Buffer.from(live.emu.fb()),Buffer.from(quiet.emu.fb()));samples++;}
  if(stage.glow&&[period/2-1,period-1].includes(t))shot(live,stage.id+(t===period-1?"-bright":"-low"));previous=pal;ticks++;
 }
 assert.equal(changed>0,!!stage.glow);assert(maxStep<=3,"no abrupt light jumps");assert.deepEqual(live.events,quiet.events);assert.deepEqual(JSON.parse(JSON.stringify(live.cap.stats())),JSON.parse(JSON.stringify(quiet.cap.stats())));stages.push({id:stage.id,ticks:period*2,changedComponents:changed,maxStep});live.game.destroy();quiet.game.destroy();
});
for(const stage of A.stages.filter(s=>s.glow)){
 check(stage.id+" freezes on physical pause and hit-stop, and resumes",()=>{
  const it=boot(stage.id);for(let t=0;t<48;t++)tick(it);press(it,"start");assert(it.q.state.paused);const paused=Buffer.from(it.palette());for(let t=0;t<70;t++)tick(it);assert.deepEqual(Buffer.from(it.palette()),paused);shot(it,stage.id+"-paused");press(it,"start");for(let t=0;t<10;t++)tick(it);assert.notDeepEqual(Buffer.from(it.palette()),paused);
  it.q.fight.hitstop=20;const held=Buffer.from(it.palette()),pt=it.q.fight.pt;for(let t=0;t<20;t++)tick(it);assert.equal(it.q.fight.pt,pt);assert.deepEqual(Buffer.from(it.palette()),held);for(let t=0;t<10;t++)tick(it);assert.notDeepEqual(Buffer.from(it.palette()),held);it.game.destroy();
 });
 check(stage.id+" gives final-demand dimming priority and restores original round colours",()=>{
  const it=boot(stage.id),bank=require("../games/final-demand/banks/stage-"+stage.id);for(let t=0;t<70;t++)tick(it);it.q.fight.phase=5;it.q.dim();const dim=Buffer.from(it.palette());it.q.state.paused=true;for(let t=0;t<10;t++)tick(it);assert.deepEqual(Buffer.from(it.palette()),dim);assert.deepEqual(Array.from(dim.slice(384)),Array.from(bank.pal,v=>(v*90)>>8));it.q.state.paused=false;it.q.reset();it.q.fight.phase=0;it.q.fight.pt=0;tick(it);assert.deepEqual(Array.from(it.palette().slice(384)),Array.from(bank.pal));it.game.destroy();
 });
}
check("borrowed portrait, story, ending and appeal palettes remain stable",()=>{
 for(const mode of [0,2,5,6,7,8,9,10,11,12,13,14,15]){const it=boot("core");for(let t=0;t<80;t++)tick(it);it.q.fight.winner=0;it.q.go(mode);const palette=Buffer.from(it.palette());for(let t=0;t<24;t++)tick(it);assert.deepEqual(Buffer.from(it.palette()),palette,"mode "+mode);it.game.destroy();}
});
fs.writeFileSync(path.join(out,"validation.json"),JSON.stringify({checks,ticks,samples,stages},null,2)+"\n");console.log("stage-light-check-final-demand: "+checks+" checks, "+ticks+" paired ticks and "+samples+" indexed frames passed");
