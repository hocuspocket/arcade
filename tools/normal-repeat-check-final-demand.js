// Real lab selections and rival pad inputs; probes arrange controlled fixtures.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __normalRepeat:{fighters:function(){return P;},train:TRAIN,state:S,fight:FT,ready:actionable},");
const moves=["jab","frontkick","lowpunch","lowkick","roundhouse","sweep","heavy","uppercut"];
const out=path.join(__dirname,"final-demand-preview","normal-repeat");fs.mkdirSync(out,{recursive:true});
const onlyResponses=process.argv.includes("--responses-only");
let checks=0,pictures=0,casts=0;const matrix=[];
const mask=ks=>ks.reduce((m,k)=>m|1<<SIM.KEY[k],0);
function tick(it,ks=[],edges=[]){SIM.run(it,1,[mask(ks)|(mask(edges)<<16)]);}
function wait(it,n,ks=[]){SIM.run(it,n,Array(n).fill(mask(ks)));}
function press(it,k){tick(it,[k],[k]);tick(it);}
function until(it,predicate,label,limit=800){for(let n=0;!predicate()&&n<limit;n++)tick(it);assert(predicate(),label);}
function check(name,fn){if(onlyResponses&&!name.startsWith("response: "))return;fn();checks++;console.log("ok "+name);}
function boot(id="audit"){
 const def=A.fighters.find(f=>f.id===id),it=SIM.boot({start:"practice",p1:"excel",p2:id,stage:def.stage,seed:31},{text:true,sources:{[rel]:source}});it.texts=[];
 for(const method of ["text","textC","textR"]){const g=it.cap.con.gfx,old=g[method];g[method]=(s,x,y,c,scale)=>{const w=(s.length*6-1)*(scale||1),left=method==="textC"?x-(w>>1):method==="textR"?x-w:x;assert(left>=0&&left+w<=320&&y>=0&&y+7*(scale||1)<=240,s+" bounds");it.texts.push(s);old(s,x,y,c,scale);};}return it;
}
function menu(it,row){const q=it.game.__normalRepeat;if(!q.state.paused)press(it,"start");for(let n=0;q.state.dossier!==2&&n<3;n++)press(it,"c");assert.equal(q.state.dossier,2);for(let n=0;q.train.row!==row&&n<6;n++)press(it,"down");assert.equal(q.train.row,row);}
function choose(it,index){menu(it,4);for(let n=0;it.game.__normalRepeat.train.pattern!==index&&n<13;n++)press(it,"right");assert.equal(it.game.__normalRepeat.train.pattern,index);press(it,"start");assert.equal(it.cap.stats().repeat.index,index);}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.texts=[];it.game.draw();const pix=Uint8Array.from(it.emu.fb()),pal=Uint8Array.from(it.palette());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.deepEqual(it.emu.fb(),pix);assert.deepEqual(it.palette(),pal);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
for(const def of A.fighters)check(def.id+" repeats all eight normals in both facings through real pads",()=>{
 for(let index=4;index<12;index++)for(const face of [-1,1]){
  const it=boot(def.id),q=it.game.__normalRepeat;choose(it,index);const [p,r]=q.fighters();if(face===1){const x=p.x;p.x=r.x;r.x=x;p.face=-1;r.face=1;}
  const rng=it.emu.rngState(),name=moves[index-4],m=r.d.moves[name],before=JSON.stringify(it.cap.stats().save);let count=0,active=0;
  SIM.run(it,1100,[],0,()=>{if(r.s===6){assert(!r.special,def.id+" "+name+" accidental special");assert.equal(r.mv,m,def.id+" "+name+" unintended normal");if(r.seq[r.si*3+2]===1){active++;if(active===1&&face===-1&&(index===9||index===10))shot(it,def.id+"-"+name);}}if(q.train.patternCount>count){casts+=q.train.patternCount-count;count=q.train.patternCount;}if(count>=3&&q.ready(r))return false;});
  assert(count>=3,def.id+" "+name+" repeats");assert(active>0,name+" reaches active frames");assert.equal(it.emu.rngState(),rng,name+" no random choices");assert.equal(JSON.stringify(it.cap.stats().save),before);matrix.push({rival:def.id,name,face,casts:count,activeFrames:active,hits:it.cap.stats().hits});it.game.destroy();
 }
});
check("high and low normals can be blocked with their advertised guards",()=>{
 for(const [id,index,keys] of [["audit",10,["c"]],["bailiff",9,["down","c"]],["excel",4,["c"]]]){const it=boot(id);choose(it,index);wait(it,500,keys);assert(it.cap.stats().blocks>=3);assert.equal(it.cap.stats().hits,0);shot(it,id+"-guard");it.game.destroy();}
});
check("ducking and jumping do not suppress the rival's selected attack",()=>{
 for(const keys of [["down"],["up"]]){const it=boot("audit"),q=it.game.__normalRepeat;choose(it,10);wait(it,650,keys);assert(q.train.patternCount>=3);shot(it,"heavy-against-"+keys[0]);it.game.destroy();}
});
check("normal recovery leaves sixty live ticks before another input",()=>{
 const it=boot(),q=it.game.__normalRepeat;choose(it,10);until(it,()=>q.train.patternCount===1,"heavy starts");const r=q.fighters()[1];until(it,()=>q.ready(r),"heavy recovers");assert.equal(q.train.patternWait,60);wait(it,59);assert.equal(q.train.patternWait,1);assert.equal(q.train.patternCount,1);tick(it);assert.equal(q.train.patternWait,0);until(it,()=>q.train.patternCount===2,"heavy repeats");it.game.destroy();
});
check("pause and impact freeze preserve the selected normal and its queued input",()=>{
 const it=boot(),q=it.game.__normalRepeat;choose(it,10);until(it,()=>q.fighters()[1].pad.ai.plan.length>0,"heavy queued");const state=()=>JSON.stringify([q.train.pattern,q.train.patternCount,q.train.patternWait,q.fighters()[1].pad.ai]);q.fight.hitstop=8;const held=state();wait(it,8);assert.equal(state(),held);press(it,"start");const paused=state();wait(it,90);assert.equal(state(),paused);shot(it,"paused-heavy");press(it,"start");wait(it,120);assert(q.train.patternCount>0);it.game.destroy();
});
check("reset and rival changes retain the same normal lesson",()=>{
 const it=boot(),q=it.game.__normalRepeat;choose(it,9);until(it,()=>q.train.patternCount>0,"sweep starts");press(it,"select");assert.equal(q.train.pattern,9);assert.equal(q.train.patternCount,0);assert(q.train.patternWait>=28);menu(it,1);press(it,"right");assert.equal(q.train.pattern,9);assert.equal(q.train.patternCount,0);press(it,"start");wait(it,300);assert(q.train.patternCount>=2);it.game.destroy();
});
check("menu cycles every normal once, preserves the throw shortcut and ignores held input",()=>{
 const it=boot(),q=it.game.__normalRepeat;menu(it,4);press(it,"left");assert.equal(q.train.pattern,3);press(it,"right");assert.equal(q.train.pattern,-1);for(const index of [0,1,2,4,5,6,7,8,9,10,11,3,-1]){press(it,"right");assert.equal(q.train.pattern,index);const selected=q.train.pattern;wait(it,30,["right"]);assert.equal(q.train.pattern,selected);shot(it,"choice-"+index);}it.game.destroy();
});
check("dummy, guide and drill selections clear the normal lesson",()=>{
 const it=boot(),q=it.game.__normalRepeat;choose(it,10);menu(it,0);press(it,"right");assert.equal(q.train.pattern,-1);choose(it,9);menu(it,4);while(q.state.dossier!==1)press(it,"c");press(it,"a");assert.equal(q.train.pattern,-1);choose(it,11);menu(it,2);press(it,"right");assert.equal(q.train.pattern,-1);it.game.destroy();
});
check("response: a real jab interrupts heavy startup and the selected lesson resumes",()=>{
 const it=boot(),q=it.game.__normalRepeat;choose(it,10);until(it,()=>q.train.patternCount===1,"heavy starts");const [p,r]=q.fighters(),hp=r.hp;assert.equal(r.si,0);press(it,"a");wait(it,8);assert.equal(r.hp,hp-p.d.moves.jab.dmg);assert.equal(p.hp,p.maxHp);assert.equal(r.pad.ai.plan.length,0);assert(Array.from(r.pad.ai.buf).every(v=>v===0));shot(it,"startup-jab-interrupt");wait(it,300);assert(q.train.patternCount>=3);assert.equal(q.train.pattern,10);it.game.destroy();
});
check("response: a real approach and jab punish a whiffed heavy during recovery",()=>{
 const it=boot(),q=it.game.__normalRepeat;choose(it,10);until(it,()=>q.train.patternCount===1,"heavy starts");const [p,r]=q.fighters();p.x=r.x-90*256;until(it,()=>r.si===2,"heavy recovery");assert.equal(p.hp,p.maxHp);const hp=r.hp;wait(it,7,["right"]);assert.equal(r.si,2);let punished=false;for(let n=0;n<6;n++){const wasRecovery=r.s===6&&r.si===2;tick(it,n===0?["a"]:[],n===0?["a"]:[]);if(!punished&&r.hp<hp){assert(wasRecovery,"jab connects before recovery ends");punished=true;}}assert(punished);assert.equal(r.hp,hp-p.d.moves.jab.dmg);assert.equal(it.cap.stats().hits,1);shot(it,"heavy-whiff-punish");it.game.destroy();
});
check("response: a mid normal accepts either guard while a low beats standing guard",()=>{
 for(const keys of [["c"],["down","c"]]){const it=boot(),q=it.game.__normalRepeat;choose(it,6);wait(it,500,keys);assert(it.cap.stats().blocks>=3);assert.equal(it.cap.stats().hits,0);shot(it,"mid-guard-"+keys.join("-"));it.game.destroy();}
 const it=boot("bailiff");choose(it,9);wait(it,500,["c"]);assert(it.cap.stats().hits>=3);assert.equal(it.cap.stats().blocks,0);shot(it,"low-beats-standing-guard");it.game.destroy();
});
fs.writeFileSync(path.join(out,onlyResponses?"response-validation.json":"focused-validation.json"),JSON.stringify({checks,pictures,casts,matrix},null,2)+"\n");
console.log("normal-repeat-check-final-demand: "+checks+" checks, "+matrix.length+" combinations, "+pictures+" pure screens, "+casts+" selected casts passed");
