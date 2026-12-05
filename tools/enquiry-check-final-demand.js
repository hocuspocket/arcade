// Real ENQUIRY inputs: hold timing, readable status, interruption and chip audio.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __enquiry:{fighters:function(){return P;},fight:FT,training:TRAIN,state:S,sounds:SFX,effects:function(){return FXL;},held:enquiryHeld,scan:drawEnquiry,restart:startRound},");
const out=path.join(__dirname,"final-demand-preview","enquiry");fs.mkdirSync(out,{recursive:true});
let checks=0,pictures=0;const programs={};
const mask=keys=>keys.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n){SIM.run(it,n);}
function press(it,k){tick(it,[k],[k]);tick(it);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(id="excel",face=1,start="practice",player="audit"){
 const it=SIM.boot({start,p1:player,p2:id,stage:id==="algorithm"?"core":id==="vat"?"vat":"vault",level:-1,seed:31},{text:true,sources:{[rel]:source}}),q=it.game.__enquiry;
 if(start==="fight")wait(it,110);
 const [a,b]=q.fighters();a.x=(face===1?180:300)*256;b.x=(face===1?300:180)*256;a.face=face;b.face=-face;
 it.sounds=[];it.texts=[];const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=p=>{it.sounds.push(JSON.stringify(p));seq(p);};
 const g=it.cap.con.gfx;for(const key of ["text","textC","textR"]){const old=g[key];g[key]=(text,x,y,c,scale)=>{it.texts.push({text,x,y});old(text,x,y,c,scale);};}
 return it;
}
function cue(it,name){return it.sounds.filter(s=>s===JSON.stringify(it.game.__enquiry.sounds[name])).length;}
function cast(it){const f=it.game.__enquiry.fighters()[0],forward=f.face>0?"right":"left";for(let t=0;t<3;t++)tick(it,["down"]);for(let t=0;t<3;t++)tick(it,["down",forward]);for(let t=0;t<3;t++)tick(it,[forward].concat(t===2?["d"]:[]),t===2?["d"]:[]);}
function connect(it){const f=it.game.__enquiry.fighters()[1];for(let t=0;t<70;t++){if(f.freeze>0)return;tick(it);}assert.fail("real ENQUIRY missed");}
function shot(it,name){
 const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.texts=[];it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(b);
 assert.deepEqual(b,a);assert.deepEqual(Uint8Array.from(it.emu.fb()),pixels);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
for(const def of A.fighters)for(const face of [1,-1])check(def.id+" held and released, face "+face,()=>{
 const it=boot(def.id,face),q=it.game.__enquiry,b=q.fighters()[1];cast(it);connect(it);
 assert.equal(b.freeze,45);assert.equal(b.hp,b.maxHp-30);assert.equal(cue(it,"enquiryHold"),1);assert.equal(cue(it,"enquiryRelease"),0);
 let changes=0;while(b.freeze>25){const before=b.freeze;tick(it);changes+=b.freeze<before;}
 assert.equal(b.flash,0);assert(q.held(b));shot(it,def.id+"-"+face+"-held");assert(it.texts.some(c=>c.text==="ENQUIRY HOLD"));
 const pos=[b.x,b.y,b.frame];while(b.freeze>0){const before=b.freeze;tick(it);changes+=b.freeze<before;assert.deepEqual([b.x,b.y,b.frame],pos);}
 assert.equal(changes,45);assert.equal(cue(it,"enquiryRelease"),1);assert(!q.held(b));assert(q.effects().some(e=>e.k===5));
 shot(it,def.id+"-"+face+"-release");assert(!it.texts.some(c=>c.text==="ENQUIRY HOLD"));
 wait(it,16);assert(!q.effects().some(e=>e.k===5));assert.equal(cue(it,"enquiryRelease"),1);
 for(const name of ["enquiryHold","enquiryRelease"])programs[name]=JSON.parse(JSON.stringify(q.sounds[name]));it.game.destroy();
});
for(const face of [1,-1])check("incoming ENQUIRY marks the player, face "+face,()=>{
 const it=boot("audit",face,"practice","excel"),q=it.game.__enquiry,[a,b]=q.fighters(),ai=b.pad.ai;
 q.training.dummy=5;ai.idle=false;ai.plan=[[0,-1,false,-1,3],[1,-1,false,-1,3],[1,0,false,2,3],[0,0,false,-1,150]];
 for(let t=0;t<90&&a.freeze===0;t++)tick(it);assert.equal(a.freeze,45);assert.equal(a.hp,970);assert.equal(cue(it,"enquiryHold"),1);
 while(a.freeze>25)tick(it);shot(it,"player-"+face+"-held");assert(it.texts.some(c=>c.text==="ENQUIRY HOLD"&&c.x===8));
 while(a.freeze>0)tick(it);assert.equal(cue(it,"enquiryRelease"),1);it.game.destroy();
});
check("pause and hit-stop preserve the scan clock and never replay cues",()=>{
 const it=boot(),q=it.game.__enquiry,b=q.fighters()[1];cast(it);connect(it);while(b.freeze>30)tick(it);
 press(it,"start");const held=[b.freeze,b.st,b.frame],n=it.sounds.length;wait(it,90);assert.deepEqual([b.freeze,b.st,b.frame],held);assert.equal(it.sounds.length,n);
 press(it,"start");q.fight.hitstop=7;const frozen=[b.freeze,b.st,b.frame];wait(it,7);assert.deepEqual([b.freeze,b.st,b.frame],frozen);assert.equal(cue(it,"enquiryHold"),1);
 while(b.freeze)tick(it);const e=q.effects().find(e=>e.k===5);press(it,"start");const age=e.t;wait(it,40);assert.equal(e.t,age);assert.equal(cue(it,"enquiryRelease"),1);it.game.destroy();
});
check("airborne hold uses the same camera offset and resumes the fall",()=>{
 const it=boot("algorithm"),q=it.game.__enquiry,b=q.fighters()[1];q.training.display=0;cast(it);
 // The dummy jumps through its pad while the projectile approaches.
 b.pad.ai.idle=false;b.pad.ai.plan=[[0,1,false,-1,3],[0,0,false,-1,90]];q.training.dummy=5;
 connect(it);assert(b.y>0);const y=b.y;while(b.freeze>20)tick(it);assert.equal(b.y,y);shot(it,"algorithm-air-held");assert(it.texts.some(c=>c.text==="ENQUIRY HOLD"&&c.y===213));
 while(b.freeze)tick(it);const releaseY=b.y;wait(it,8);assert.notEqual(b.y,releaseY);it.game.destroy();
});
for(const scenario of ["guard","immune","fatal"])check(scenario+" does not claim an ENQUIRY hold",()=>{
 const it=boot("excel",1,scenario==="fatal"?"fight":"practice"),q=it.game.__enquiry,b=q.fighters()[1];
 if(scenario==="guard")q.training.dummy=2;if(scenario==="immune")b.invul=200;if(scenario==="fatal")b.hp=b.shownHp=20;
 cast(it);wait(it,90);assert.equal(b.freeze,0);assert.equal(cue(it,"enquiryHold"),0);assert.equal(cue(it,"enquiryRelease"),0);assert(!q.held(b));shot(it,scenario);assert(!it.texts.some(c=>c.text==="ENQUIRY HOLD"));
 if(scenario==="guard")assert(it.cap.stats().blocks>0);if(scenario==="fatal")assert.equal(b.hp,0);it.game.destroy();
});
check("reset and next round clear the hold without a false release",()=>{
 const it=boot(),q=it.game.__enquiry;cast(it);connect(it);press(it,"select");assert(q.fighters().every(f=>f.freeze===0));assert.equal(q.effects().length,0);assert.equal(cue(it,"enquiryRelease"),0);
 cast(it);connect(it);q.restart();assert(q.fighters().every(f=>f.freeze===0));assert.equal(q.effects().length,0);wait(it,90);assert.equal(cue(it,"enquiryRelease"),0);it.game.destroy();
});
check("KO and finish phases hide residual holds and suppress release cues",()=>{
 const it=boot(),q=it.game.__enquiry,b=q.fighters()[1];
 q.fight.winner=0;for(const phase of [2,3,4,5]){b.freeze=1;q.fight.phase=phase;assert(!q.held(b));tick(it);assert.equal(cue(it,"enquiryRelease"),0);}
 q.fight.phase=1;b.freeze=1;b.hp=0;assert(!q.held(b));tick(it);assert.equal(cue(it,"enquiryRelease"),0);it.game.destroy();
});
check("scans follow mirrored opaque pixels without altering palette or RNG",()=>{
 const it=boot("algorithm"),q=it.game.__enquiry,g=it.cap.con.gfx,b=q.fighters()[1],spr=b.b.frames[b.frame],rng=it.emu.rngState(),pal=Array.from(it.palette());
 for(const face of [1,-1])for(const st of [0,5,15,44]){
  b.face=face;b.st=st;g.clear(0);q.scan(b,spr,160,228);const fb=it.emu.fb(),left=160-(face<0?spr.w-1-spr.ax:spr.ax),top=228-spr.ay;let lit=0;
  for(let row=0;row<spr.h;row++)for(let col=0;col<spr.w;col++){
   const px=left+(face<0?spr.w-1-col:col),py=top+row;if(px<0||px>=320||py<0||py>=240)continue;
   // The corner tips can enter the outer three columns at the top and bottom.
   if((row>=3&&row<9||row>=spr.h-9&&row<spr.h-3)&&(col<3||col>=spr.w-3))continue;
   if(fb[py*320+px]){assert(spr.data[row*spr.w+col]&63);lit++;}
  }
  assert(lit>0);assert.deepEqual(Array.from(it.palette()),pal);assert.equal(it.emu.rngState(),rng);
 }
 it.game.destroy();
});
check("two distinct native sounds are deterministic with headroom and a silent tail",()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-enquiry-audio-"));
 try{
  const binary=path.join(temp,"render"),waves=[];execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
  for(const [name,rows] of Object.entries(programs)){
   const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(binary,[],{input});assert.deepEqual(wav,execFileSync(binary,[],{input}));
   let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>22094)tail=Math.max(tail,v);}assert(peak>500&&peak<12000);assert.equal(tail,0);waves.push(wav);fs.writeFileSync(path.join(out,name+".wav"),wav);console.log(name+" native peak "+peak);
  }
  assert.equal(waves.length,2);assert.notDeepEqual(waves[0],waves[1]);fs.writeFileSync(path.join(out,"programs.json"),JSON.stringify(programs,null,2)+"\n");
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
console.log("enquiry-check-final-demand: "+checks+" checks, "+pictures+" screens and two native cues passed");
