// Turning kicks reach with the painted boot and commit to their recovery.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",source=fs.readFileSync(path.join(root,rel),"utf8").replace("update: update, draw: draw,","update: update, draw: draw,__roundhouse:{fighters:function(){return P;},reset:resetPractice,ai:aiPad,player:playerPad,start:startMove,fight:FT,train:TRAIN,state:S},");
const reports=[];
for(const hero of [
 {id:"vat",rival:"excel",stage:"vat",startup:12,active:6,recovery:20,hitGap:106,missGap:108},
 {id:"excel",rival:"audit",stage:"temple",startup:10,active:6,recovery:16,hitGap:112,missGap:122},
 {id:"audit",rival:"excel",stage:"vault",startup:8,active:6,recovery:14,hitGap:108,missGap:112},
 {id:"bailiff",rival:"excel",stage:"pit",startup:12,active:6,recovery:18,hitGap:108,missGap:112},
 {id:"hodl",rival:"excel",stage:"wastes",startup:8,active:6,recovery:14,hitGap:106,missGap:108},
 {id:"shell",rival:"excel",stage:"abyss",startup:10,active:6,recovery:16,hitGap:96,missGap:98},
 {id:"nondom",rival:"excel",stage:"castle",startup:12,active:6,recovery:18,hitGap:124,missGap:126}
]) {
const out=path.join(__dirname,"final-demand-preview/"+hero.id+"-roundhouse");fs.mkdirSync(out,{recursive:true});let checks=0,contacts=0,pictures=0;
const mask=ks=>ks.reduce((m,k)=>m|1<<SIM.KEY[k],0),tick=(it,h=[],e=[])=>{C.feed(it.input,mask(h)|(mask(e)<<16));it.game.update();},wait=(it,n,h=[])=>{for(let t=0;t<n;t++)tick(it,h);};
function boot(rival=hero.rival,slot=0,face=1,gap=0){
 const it=SIM.boot({start:"practice",p1:slot?rival:hero.id,p2:slot?hero.id:rival,seed:31,stage:hero.stage},{text:true,sources:{[rel]:source}});it.q=it.game.__roundhouse;it.q.reset();it.q.train.display=0;
 [it.a,it.d]=[it.q.fighters()[slot],it.q.fighters()[1-slot]];it.a.pad=it.q.player();it.d.pad=it.q.ai(-1);it.a.x=(face>0?180:300)*256;it.d.x=it.a.x+face*(gap||it.a.d.width+it.d.d.width+4)*256;it.a.face=face;it.d.face=-face;wait(it,12);return it;
}
function begin(it){tick(it,[it.a.face>0?"left":"right","b"],["b"]);assert.equal(it.a.mv,it.a.d.moves.roundhouse);}
function capture(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();const pix=Buffer.from(it.emu.fb()),pal=Buffer.from(it.palette());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.equal(it.emu.rngState(),rng);assert.deepEqual(Buffer.from(it.emu.fb()),pix);assert.deepEqual(Buffer.from(it.palette()),pal);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function check(name,fn){fn();checks++;console.log("ok "+hero.id+": "+name);}
for(const rival of A.fighters)check("turning kick connects against "+rival.id+" in both slots and facings",()=>{
 for(const slot of [0,1])for(const face of [1,-1]){const it=boot(rival.id,slot,face),hp=it.d.hp;begin(it);for(let t=0;t<40&&!it.cap.stats().hits;t++)tick(it);assert.equal(it.cap.stats().hits,1);assert.equal(hp-it.d.hp,110);assert.equal(it.d.s,10);assert.equal(it.a.frame,A.frames.indexOf("roundhouse"));assert.equal(it.q.fight.hitstop,10);if(rival.id===hero.rival)capture(it,"contact-"+slot+"-"+face);contacts++;it.game.destroy();}
});
check("high guard blocks and low guard loses to the turning boot",()=>{
 for(const slot of [0,1])for(const face of [1,-1])for(const low of [false,true]){const it=boot(hero.rival,slot,face);it.d.pad.ai=null;it.d.pad.holdBlock=1;it.d.pad.holdDir=low?2:5;wait(it,8);const hp=it.d.hp;begin(it);wait(it,30);assert.equal(it.cap.stats().blocks,low?0:1);assert.equal(it.cap.stats().hits,low?1:0);assert.equal(hp-it.d.hp,low?110:0);if(slot===0)capture(it,(low?"low-guard-":"high-guard-")+face);contacts++;it.game.destroy();}
});
check("the painted tip reaches at "+hero.hitGap+" pixels and misses at "+hero.missGap+" in both facings",()=>{
 for(const face of [1,-1])for(const gap of [hero.hitGap,hero.missGap]){const it=boot(hero.rival,0,face,gap);begin(it);wait(it,45);assert.equal(it.cap.stats().hits,gap===hero.hitGap?1:0);assert.equal(it.d.maxHp-it.d.hp,gap===hero.hitGap?110:0);it.game.destroy();}
});
check("the active pose follows the authored phase timing and recovery stays vulnerable",()=>{
 for(const face of [1,-1]){const it=boot(hero.rival,0,face,160);begin(it);assert.equal(it.a.si,0);assert.equal(it.a.sk,1);for(let t=1;t<hero.startup-1;t++){tick(it);assert.equal(it.a.si,0);}tick(it);assert.equal(it.a.si,1);assert.equal(it.a.sk,0);assert.equal(it.a.frame,A.frames.indexOf("roundhouse"));wait(it,hero.active);assert.equal(it.a.si,2);wait(it,hero.recovery-1);assert.equal(it.a.s,6);tick(it);assert.equal(it.a.s,0);assert.equal(it.cap.stats().hits,0);it.game.destroy();}
});
for(const phase of ["windup","recovery"])check("a real jab interrupts the kick "+phase+" in both slots and facings",()=>{
 for(const slot of [0,1])for(const face of [1,-1]){const it=boot(hero.rival,slot,face);it.a.x=(face>0?420:60)*256;it.d.x=it.a.x+face*(it.a.d.width+it.d.d.width+4)*256;it.a.pad=it.q.ai(-1);it.a.pad.holdBlock=1;it.d.pad=it.q.player();it.q.start(it.a,it.a.d.moves.roundhouse);
  if(phase==="recovery"){for(let t=0;t<40&&!it.cap.stats().blocks;t++)tick(it,["c"]);assert.equal(it.cap.stats().blocks,1);for(let t=0;t<40&&it.d.stun>2;t++)tick(it,["c"]);}
  tick(it,["a","c"],["a"]);for(let t=0;t<30&&it.a.hp===it.a.maxHp;t++)tick(it,["c"]);assert(it.a.hp<it.a.maxHp);assert.equal(it.d.hp,it.d.maxHp);assert.equal(it.d.impact,phase==="windup"?"COUNTER HIT":"PUNISH");capture(it,phase+"-"+slot+"-"+face);it.game.destroy();
 }
});
check("pause and hitstop retain the new contact frame and reset clears it",()=>{
 const it=boot();begin(it);for(let t=0;t<40&&!it.cap.stats().hits;t++)tick(it);const frame=it.a.frame,stop=it.q.fight.hitstop;tick(it,["start"],["start"]);wait(it,30);assert.equal(it.a.frame,frame);assert.equal(it.q.fight.hitstop,stop);capture(it,"paused-contact");tick(it,["start"],["start"]);wait(it,70);tick(it,["select"],["select"]);assert(it.q.fighters().every(f=>f.hp===f.maxHp&&f.s===0));it.game.destroy();
});
check("the recorded kick route lands twice, pauses on impact and resets",()=>{
 const tape=require("./replays/final-demand.tapes").cases().find(t=>t.id===hero.id+"-roundhouse"),it=SIM.boot(tape.cfg,{text:true,sources:{[rel]:source}});let paused=0;
 for(const v of tape.ticks){C.feed(it.input,v);it.game.update();const q=it.game.__roundhouse;if(q.state.paused&&q.fighters()[0].frame===A.frames.indexOf("roundhouse"))paused++;}
 require("./replay-final-demand").coverage(tape,{stats:it.cap.stats()});assert(paused>=25);it.game.destroy();
});
fs.writeFileSync(path.join(out,"validation.json"),JSON.stringify({checks,contacts,pictures},null,2)+"\n");reports.push({id:hero.id,checks,contacts,pictures});
}

const report={checks:reports.reduce((n,r)=>n+r.checks,0),contacts:reports.reduce((n,r)=>n+r.contacts,0),pictures:reports.reduce((n,r)=>n+r.pictures,0),fighters:reports};
for(const r of reports)fs.writeFileSync(path.join(__dirname,"final-demand-preview/"+r.id+"-roundhouse/combined-validation.json"),JSON.stringify(report,null,2)+"\n");
console.log("roundhouse-check-final-demand: "+report.checks+" checks, "+report.contacts+" real contacts and "+report.pictures+" render-pure screens passed");
