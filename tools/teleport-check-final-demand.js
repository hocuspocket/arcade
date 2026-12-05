// Real teleport inputs: disappearance, landing anchors, cancellation and native sound.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __warp:{fighters:function(){return P;},fight:FT,state:S,training:TRAIN,effects:function(){return FXL;},sounds:SFX,restart:startRound,effect:drawFx},");
const out=path.join(__dirname,"final-demand-preview","teleports");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,anchors=0;const programs={};
const ids=["excel","shell","nondom","algorithm","redacted"],outs=["ledgerFold","offshoreDive","domicileFade","warpCast","omittedFade"],ins=["ledgerReturn","offshoreRise","domicileReturn","dataReturn","omittedReturn"];
const mask=ks=>ks.reduce((m,k)=>m|(1<<SIM.KEY[k]),0);function tick(it,ks=[],es=[]){SIM.run(it,1,[mask(ks)|(mask(es)<<16)]);}function wait(it,n){SIM.run(it,n);}function press(it,k){tick(it,[k],[k]);tick(it);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(id,face=1,opponent="audit",slot=0){const it=SIM.boot({start:"practice",p1:slot?opponent:id,p2:slot?id:opponent,stage:A.fighters.find(f=>f.id===id).stage,seed:31},{text:true,sources:{[rel]:source}}),q=it.game.__warp,a=q.fighters()[slot],b=q.fighters()[1-slot];a.x=(face>0?170:310)*256;b.x=(face>0?310:170)*256;a.face=face;b.face=-face;it.sounds=[];const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=rows=>{it.sounds.push(JSON.stringify(rows));seq(rows);};return it;}
function cue(it,name){return it.sounds.filter(s=>s===JSON.stringify(it.game.__warp.sounds[name])).length;}
function move(f){return f.d.specials.find(s=>s.kind===3);}
function cast(it){const f=it.game.__warp.fighters()[0],sp=move(f),tape=[];for(let i=0;i<sp.motion.length;i++){if(i&&sp.motion[i]===sp.motion[i-1])tape.push(0,0);const d=sp.motion[i],key=d===2?"down":d===6?(f.face>0?"right":"left"):(f.face>0?"left":"right");for(let j=0;j<3;j++)tape.push(1<<SIM.KEY[key]);}tape[tape.length-1]|=(1<<SIM.KEY.d)|((1<<SIM.KEY.d)<<16);SIM.run(it,tape.length,tape);}
function departed(it,f){for(let n=0;n<20&&!f.vanish;n++)tick(it);assert(f.vanish>0,"teleport never disappeared");}
function arrived(it,f){for(let n=0;n<24&&f.vanish;n++)tick(it);assert.equal(f.vanish,0);return it.game.__warp.effects().find(e=>e.k===7&&e.arrival);}
function bodyBlits(it,f){const g=it.cap.con.gfx,old=g.blit;let count=0;g.blit=(spr,...args)=>{if(f.b.frames.includes(spr))count++;old(spr,...args);};it.game.draw();g.blit=old;return count;}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),pal=Array.from(it.palette());it.cap.digest(a);it.game.draw();const px=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(b);assert.deepEqual(b,a);assert.deepEqual(Uint8Array.from(it.emu.fb()),px);assert.equal(it.emu.rngState(),rng);assert.deepEqual(Array.from(it.palette()),pal);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
for(const id of ids)for(const face of [1,-1])check(id+" departs and arrives exactly once, face "+face,()=>{
 const it=boot(id,face),q=it.game.__warp,f=q.fighters()[0],style=ids.indexOf(id),sp=move(f);cast(it);
 assert.equal(cue(it,outs[style]),1);if(id==="algorithm"||id==="redacted"){assert.equal(f.vanish,0);assert(!q.effects().some(e=>e.k===7));}
 departed(it,f);assert.equal(f.vanish,sp.vanish);const leave=q.effects().find(e=>e.k===7&&!e.arrival);assert(leave&&leave.style===style&&leave.h>20);assert.equal(leave.x,f.x>>8);assert.equal(cue(it,ins[style]),0);shot(it,id+"-"+face+"-depart");
 assert.equal(bodyBlits(it,f),0,"the fighter stays fully invisible");let hidden=0;while(f.vanish){hidden++;tick(it);}assert.equal(hidden,sp.vanish);assert.equal(f.invul,4);const enter=q.effects().find(e=>e.k===7&&e.arrival);assert(enter&&enter.style===style);assert.equal(enter.x,f.x>>8);assert.equal(enter.y,228-(f.y>>8));assert.equal(cue(it,ins[style]),1);assert.equal(f.face,q.fighters()[1].x>f.x?1:-1);shot(it,id+"-"+face+"-arrive");
 assert.equal(bodyBlits(it,f),1);wait(it,35);assert(!q.effects().some(e=>e.k===7));assert.equal(cue(it,ins[style]),1);assert.equal(it.cap.stats().specials,1);assert.equal(it.cap.stats().hits,0);
 for(const name of [outs[style],ins[style]])programs[name]=JSON.parse(JSON.stringify(q.sounds[name]));it.game.destroy();
});
for(const id of ids)check(id+" pause, hit-stop and reset preserve or clear the effect",()=>{
 const it=boot(id),q=it.game.__warp,f=q.fighters()[0],style=ids.indexOf(id);cast(it);departed(it,f);press(it,"start");const before=[f.vanish,f.invul,q.effects().map(e=>e.t)];wait(it,75);assert.deepEqual([f.vanish,f.invul,q.effects().map(e=>e.t)],before);press(it,"start");
 q.fight.hitstop=5;const held=[f.vanish,f.invul,q.effects().map(e=>e.t)];wait(it,5);assert.deepEqual([f.vanish,f.invul,q.effects().map(e=>e.t)],held);const enter=arrived(it,f);assert(enter);press(it,"start");const age=enter.t;wait(it,50);assert.equal(enter.t,age);assert.equal(cue(it,ins[style]),1);press(it,"start");press(it,"select");assert.equal(q.effects().length,0);
 cast(it);departed(it,q.fighters()[0]);press(it,"select");wait(it,25);assert.equal(cue(it,ins[style]),1);assert.equal(q.effects().length,0);cast(it);departed(it,q.fighters()[0]);q.restart();wait(it,25);assert.equal(cue(it,ins[style]),1);assert.equal(q.effects().length,0);it.game.destroy();
});
for(const id of ids)for(const face of [1,-1])check(id+" opponent teleport uses its own slot, face "+face,()=>{
 const it=boot(id,face,"audit",1),q=it.game.__warp,f=q.fighters()[1],sp=move(f),steps=[];q.training.dummy=5;f.pad.ai.idle=false;
 for(let i=0;i<sp.motion.length;i++){if(i&&sp.motion[i]===sp.motion[i-1])steps.push([0,0,false,-1,2]);const d=sp.motion[i];steps.push([d===6?1:d===4?-1:0,d===2?-1:0,false,i===sp.motion.length-1?2:-1,3]);}steps.push([0,0,false,-1,100]);f.pad.ai.plan=steps;
 departed(it,f);assert(q.effects().some(e=>e.k===7&&e.o===1&&!e.arrival));shot(it,id+"-opponent-"+face+"-depart");assert.equal(bodyBlits(it,f),0);const enter=arrived(it,f);assert(enter&&enter.o===1);assert.equal(enter.x,f.x>>8);shot(it,id+"-opponent-"+face+"-arrive");assert.equal(cue(it,ins[ids.indexOf(id)]),1);it.game.destroy();
});
check("arrival anchors follow separation around all nine opponents at both walls",()=>{
 for(const id of ids)for(const foe of A.fighters){const it=boot(id,1,foe.id),q=it.game.__warp;
  for(const face of [1,-1])for(const wall of [false,true]){
   press(it,"select");const [f,o]=q.fighters();const x=wall?(face>0?464:16):240;o.x=x*256;f.x=(x-face*130)*256;f.face=face;o.face=-face;
   cast(it);departed(it,f);const enter=arrived(it,f);assert(enter);assert.equal(enter.x,f.x>>8,id+" vs "+foe.id+" stale arrival x");assert.equal(enter.y,228-(f.y>>8));assert(f.x>=16*256&&f.x<=464*256);assert.equal(f.face,o.x>f.x?1:-1);anchors++;
  }it.game.destroy();
 }
});
check("interrupting the Algorithm tell cannot emit a departure or arrival",()=>{
 const it=boot("algorithm"),q=it.game.__warp,[a,b]=q.fighters();a.x=200*256;b.x=(200+a.d.width+b.d.width+4)*256;q.training.dummy=5;b.pad.ai.plan=[[0,0,false,-1,4],[0,0,false,0,1],[0,0,false,-1,100]];cast(it);wait(it,30);assert(a.hp<a.maxHp);assert.equal(cue(it,"warpCast"),1);assert.equal(cue(it,"dataReturn"),0);assert(!q.effects().some(e=>e.k===7));assert.equal(a.vanish,0);it.game.destroy();
});
check("all five styles remain distinct, bounded and pure at camera/shake offsets",()=>{
 const it=boot("excel"),q=it.game.__warp,g=it.cap.con.gfx,rng=it.emu.rngState(),pal=Array.from(it.palette()),styles=[];
 for(let style=0;style<5;style++){let signature=0;for(const arrival of [false,true])for(const age of [0,5,10,14])for(const oy of [-2,0,64,66]){
  const e={k:7,x:240,y:228,h:140,t:age,style,arrival,o:0};g.clear(0);q.effect(e,80,oy);const first=Uint8Array.from(it.emu.fb());g.clear(0);q.effect(e,80,oy);assert.deepEqual(Uint8Array.from(it.emu.fb()),first);const lit=first.reduce((n,c)=>n+(c!==0),0);assert(lit>0&&lit<1000);signature=(signature+first.reduce((n,c,i)=>n+c*(i+1),0))>>>0;
 }styles.push(signature);}assert.equal(new Set(styles).size,5);assert.equal(it.emu.rngState(),rng);assert.deepEqual(Array.from(it.palette()),pal);it.game.destroy();
});
for(const id of ["shell-offshore","nondom-domicile"])check(id+" real-pad replay pauses and completes two teleports",()=>{
 const tape=require("./replays/final-demand.tapes").cases().find(t=>t.id===id),it=SIM.boot(tape.cfg,{text:true,sources:{[rel]:source}}),q=it.game.__warp;let departures=0,arrivals=0,prev=0,paused=false;
 SIM.run(it,tape.ticks.length,tape.ticks,0,()=>{const n=q.fighters()[0].vanish;if(n>0&&prev===0)departures++;if(n===0&&prev>0)arrivals++;paused=paused||(q.state.paused&&n>0);prev=n;});
 assert.equal(departures,2);assert.equal(arrivals,2);assert(paused);require("./replay-final-demand").coverage(tape,{stats:it.cap.stats()});it.game.destroy();
});
check("ten native teleport cues are distinct, deterministic and leave silent tails",()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-teleport-audio-"));try{const bin=path.join(temp,"render"),waves=[];execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",bin]);
 for(const [name,rows] of Object.entries(programs)){const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(bin,[],{input});assert.deepEqual(wav,execFileSync(bin,[],{input}));let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>22094)tail=Math.max(tail,v);}assert(peak>500&&peak<12000);assert.equal(tail,0);waves.push(wav.toString("base64"));fs.writeFileSync(path.join(out,name+".wav"),wav);console.log(name+" native peak "+peak);}
 assert.equal(waves.length,10);assert.equal(new Set(waves).size,10);fs.writeFileSync(path.join(out,"programs.json"),JSON.stringify(programs,null,2)+"\n");}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
console.log("teleport-check-final-demand: "+checks+" checks, "+pictures+" screens, "+anchors+" arrival anchors and ten native cues passed");
