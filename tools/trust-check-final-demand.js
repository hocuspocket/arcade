// TRUST's visible window must agree with real melee counters and punishable recovery.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __trust:{fighters:function(){return P;},fight:FT,state:S,training:TRAIN,phase:trustPhase,effects:function(){return FXL;},sounds:SFX,strike:strike,start:startMove,restart:startRound,ward:drawTrust},");
const out=path.join(__dirname,"final-demand-preview","trust");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0;const programs={};
const mask=keys=>keys.reduce((m,k)=>m|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n){SIM.run(it,n);}
function press(it,k){tick(it,[k],[k]);tick(it);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(id="excel",face=1,slot=0){
 const it=SIM.boot({start:"practice",p1:slot?id:"nondom",p2:slot?"nondom":id,stage:id==="algorithm"?"core":id==="vat"?"vat":"castle",seed:31},{text:true,sources:{[rel]:source}}),q=it.game.__trust;
 const a=q.fighters()[slot],b=q.fighters()[1-slot];a.x=240*256;b.x=(240+face*(a.d.width+b.d.width+4))*256;a.face=face;b.face=-face;
 it.sounds=[];it.texts=[];const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=rows=>{it.sounds.push(JSON.stringify(rows));seq(rows);};
 for(const key of ["text","textC","textR"]){const old=it.cap.con.gfx[key];it.cap.con.gfx[key]=(text,x,y,c,scale)=>{it.texts.push({text,x,y});old(text,x,y,c,scale);};}
 return it;
}
function cue(it,name){return it.sounds.filter(s=>s===JSON.stringify(it.game.__trust.sounds[name])).length;}
function cast(it){const f=it.game.__trust.fighters()[0],forward=f.face>0?"right":"left",back=f.face>0?"left":"right";for(let i=0;i<3;i++)tick(it,[forward]);for(let i=0;i<3;i++)tick(it,i===2?[back,"d"]:[back],i===2?["d"]:[]);}
function shot(it,name){const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState(),pal=Array.from(it.palette());it.cap.digest(before);it.texts=[];it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(after);assert.deepEqual(after,before);assert.deepEqual(Uint8Array.from(it.emu.fb()),pixels);assert.equal(it.emu.rngState(),rng);assert.deepEqual(Array.from(it.palette()),pal);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
for(const def of A.fighters)for(const face of [1,-1])check("reverses "+def.id+" melee once, face "+face,()=>{
 const it=boot(def.id,face),q=it.game.__trust,[a,b]=q.fighters();q.training.dummy=5;b.pad.ai.plan=[[0,0,false,-1,7],[0,0,false,0,1],[0,0,false,-1,150]];
 cast(it);assert.equal(a.counter,24);assert.equal(q.phase(a),1);assert.equal(cue(it,"trustReady"),1);shot(it,def.id+"-"+face+"-ready");assert(it.texts.some(c=>c.text==="TRUST READY"));
 for(let t=0;t<35&&!q.effects().some(e=>e.k===6);t++)tick(it);
 assert(q.effects().some(e=>e.k===6));assert.equal(a.hp,1000);assert.equal(b.hp,b.maxHp-120);assert.equal(a.impact,"REVERSAL");assert.equal(cue(it,"trustReversal"),1);assert.equal(q.phase(a),0);
 shot(it,def.id+"-"+face+"-reversal");assert(!it.texts.some(c=>c.text==="TRUST READY"||c.text==="TRUST RECOVERY"));
 const age=q.effects().find(e=>e.k===6).t,stop=q.fight.hitstop;assert(stop>0);wait(it,stop);assert.equal(q.effects().find(e=>e.k===6).t,age);
 wait(it,24);assert(!q.effects().some(e=>e.k===6));assert.equal(cue(it,"trustReversal"),1);assert.equal(it.cap.stats().hits,1);
 for(const name of ["trustReady","trustReversal"])programs[name]=JSON.parse(JSON.stringify(q.sounds[name]));it.game.destroy();
});
for(const slot of [0,1])for(const face of [1,-1])check("24 ready ticks and 13 recovery ticks, slot "+slot+", face "+face,()=>{
 const it=boot("excel",face,slot),q=it.game.__trust,a=q.fighters()[slot];
 if(slot){q.training.dummy=5;a.pad.ai.plan=[[1,0,false,-1,3],[-1,0,false,2,1],[0,0,false,-1,150]];for(let t=0;t<12&&a.counter===0;t++)tick(it);}else cast(it);
 assert.equal(a.counter,24);const counts=[0,0,0];for(let t=0;t<50&&a.s===6;t++){counts[q.phase(a)]++;if(a.counter===1){shot(it,"slot"+slot+"-"+face+"-last-ready");assert(it.texts.some(c=>c.text==="TRUST READY"));}if(q.phase(a)===2&&a.sk===1){shot(it,"slot"+slot+"-"+face+"-recovery");assert(it.texts.some(c=>c.text==="TRUST RECOVERY"));}tick(it);}
 assert.deepEqual(counts,[0,24,13]);assert.equal(q.phase(a),0);assert.equal(cue(it,"trustReversal"),0);assert.equal(cue(it,"trustReady"),1);it.game.destroy();
});
check("the last ready tick counters but the first recovery tick takes the blow",()=>{
 for(const remaining of [1,0]){
  const it=boot(),q=it.game.__trust,[a,b]=q.fighters();cast(it);while(a.counter>remaining)tick(it);assert.equal(q.phase(a),remaining?1:2);q.start(b,b.d.moves.jab,null);q.strike(b,a,b.d.moves.jab,250,135,false);
  assert.equal(a.hp,remaining?1000:1000-b.d.moves.jab.dmg);assert.equal(b.hp,remaining?880:1000);assert.equal(cue(it,"trustReversal"),remaining?1:0);assert.equal(q.phase(a),0);it.game.destroy();
 }
});
check("pause and hit-stop preserve active and recovery feedback",()=>{
 const it=boot(),q=it.game.__trust,a=q.fighters()[0];cast(it);wait(it,8);press(it,"start");const state=[a.counter,a.si,a.sk];wait(it,90);assert.deepEqual([a.counter,a.si,a.sk],state);press(it,"start");
 q.fight.hitstop=6;const held=[a.counter,a.si,a.sk];wait(it,6);assert.deepEqual([a.counter,a.si,a.sk],held);while(a.counter)tick(it);assert.equal(q.phase(a),2);press(it,"start");const sk=a.sk;wait(it,40);assert.equal(a.sk,sk);assert.equal(cue(it,"trustReady"),1);assert.equal(cue(it,"trustReversal"),0);it.game.destroy();
});
check("a projectile beats an active TRUST and removes its ward",()=>{
 const it=boot(),q=it.game.__trust,[a,b]=q.fighters();b.x=a.x+100*256;q.training.dummy=5;b.pad.ai.plan=[[-1,0,false,-1,3],[1,0,false,2,1],[0,0,false,-1,150]];
 cast(it);let prior=0;for(let t=0;t<60&&a.hp===1000;t++){prior=a.counter;tick(it);}assert(prior>0);assert(a.hp<1000);assert.equal(cue(it,"trustReversal"),0);assert.equal(q.phase(a),0);assert(!q.effects().some(e=>e.k===6));shot(it,"projectile-beats-trust");it.game.destroy();
});
check("a grab beats TRUST and never shows a stale ready label",()=>{
 const it=boot(),q=it.game.__trust,[a,b]=q.fighters();q.training.dummy=5;b.pad.ai.plan=[[0,0,false,-1,8],[1,0,false,2,1],[0,0,false,-1,150]];cast(it);
 for(let t=0;t<20&&a.s!==13;t++)tick(it);assert.equal(a.s,13);assert.equal(q.phase(a),0);assert.equal(cue(it,"trustReversal"),0);shot(it,"grab-beats-trust");assert(!it.texts.some(c=>c.text==="TRUST READY"));it.game.destroy();
});
check("armoured attackers keep the existing half damage and action",()=>{
 const it=boot("vat"),q=it.game.__trust,[a,b]=q.fighters();cast(it);b.armor=1;q.start(b,b.d.moves.jab,null);q.strike(b,a,b.d.moves.jab,250,135,false);assert.equal(a.hp,1000);assert.equal(b.hp,b.maxHp-60);assert.equal(b.s,6);assert.equal(b.armor,0);assert.equal(cue(it,"trustReversal"),1);assert.equal(q.phase(a),0);it.game.destroy();
});
check("practice reset, round preparation and death do not retain a ward",()=>{
 const it=boot(),q=it.game.__trust;cast(it);press(it,"select");assert(q.fighters().every(f=>q.phase(f)===0));assert.equal(q.effects().length,0);cast(it);q.restart();assert(q.fighters().every(f=>q.phase(f)===0));assert.equal(q.effects().length,0);
 q.fight.phase=1;cast(it);const a=q.fighters()[0];a.hp=0;assert.equal(q.phase(a),0);a.hp=1000;for(const phase of [0,2,3,4,5,6]){q.fight.phase=phase;assert.equal(q.phase(a),0);}assert.equal(cue(it,"trustReversal"),0);it.game.destroy();
});
check("ward geometry mirrors exactly and draws no new palette or RNG state",()=>{
 const it=boot(),q=it.game.__trust,a=q.fighters()[0],g=it.cap.con.gfx,rng=it.emu.rngState(),pal=Array.from(it.palette());
 for(const remaining of [24,18,12,6,1]){a.counter=remaining;a.face=1;g.clear(0);q.ward(a,160,228);const right=Uint8Array.from(it.emu.fb());a.face=-1;g.clear(0);q.ward(a,160,228);const left=it.emu.fb();for(let y=100;y<190;y++)for(let dx=1;dx<70;dx++)assert.equal(right[y*320+160+dx],left[y*320+160-dx]);}
 assert.equal(it.emu.rngState(),rng);assert.deepEqual(Array.from(it.palette()),pal);it.game.destroy();
});
check("a real sparring tape misses, pauses and then reverses exactly once",()=>{
 const tape=require("./replays/final-demand.tapes").cases().find(t=>t.id==="trust-counter"),it=SIM.boot(tape.cfg,{text:true,sources:{[rel]:source}}),q=it.game.__trust;
 let recovery=false,paused=false,reversal=0,previous=false;
 SIM.run(it,tape.ticks.length,tape.ticks,0,()=>{const a=q.fighters()[0],active=q.effects().some(e=>e.k===6);recovery=recovery||q.phase(a)===2;paused=paused||(q.state.paused&&q.phase(a)===1);if(active&&!previous)reversal++;previous=active;});
 assert(recovery&&paused);assert.equal(reversal,1);require("./replay-final-demand").coverage(tape,{stats:it.cap.stats()});it.game.destroy();
});
check("pausing a reversal preserves its burst and reset removes it",()=>{
 const it=boot(),q=it.game.__trust,[a,b]=q.fighters();cast(it);q.start(b,b.d.moves.jab,null);q.strike(b,a,b.d.moves.jab,250,135,false);const e=q.effects().find(e=>e.k===6);assert(e);press(it,"start");const age=e.t;wait(it,90);assert.equal(e.t,age);assert.equal(cue(it,"trustReversal"),1);press(it,"start");press(it,"select");assert.equal(q.effects().length,0);assert.equal(q.phase(q.fighters()[0]),0);it.game.destroy();
});
check("native ready and reversal cues have headroom and silent tails",()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-trust-audio-"));try{
 const bin=path.join(temp,"render"),waves=[];execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",bin]);
 for(const [name,rows] of Object.entries(programs)){const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(bin,[],{input});assert.deepEqual(wav,execFileSync(bin,[],{input}));let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>22094)tail=Math.max(tail,v);}assert(peak>500&&peak<12000);assert.equal(tail,0);waves.push(wav);fs.writeFileSync(path.join(out,name+".wav"),wav);console.log(name+" native peak "+peak);}
 assert.equal(waves.length,2);assert.notDeepEqual(waves[0],waves[1]);fs.writeFileSync(path.join(out,"programs.json"),JSON.stringify(programs,null,2)+"\n");
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
console.log("trust-check-final-demand: "+checks+" checks, "+pictures+" screens and two native cues passed");
