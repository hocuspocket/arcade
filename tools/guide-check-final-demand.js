// Select lessons through the real lab; the probe arranges facing and timing fixtures.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __guide:{fighters:function(){return P;},train:TRAIN,fight:FT},");
const out=path.join(__dirname,"final-demand-preview","move-guides");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0;
const mask=keys=>keys.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n,keys=[]){SIM.run(it,n,Array(n).fill(mask(keys)));}
function press(it,key,held=[]){tick(it,held.concat(key),[key]);tick(it);}
function boot(id="excel"){
 const it=SIM.boot({start:"practice",p1:id,p2:"audit",stage:A.fighters.find(f=>f.id===id).stage},{text:true,sources:{[rel]:source}});it.text=[];
 const g=it.cap.con.gfx;for(const key of ["text","textC","textR"]){const old=g[key];g[key]=(s,x,y,c,scale)=>{
  const sc=scale||1,w=(s.length*6-1)*sc,left=key==="textC"?x-(w>>1):key==="textR"?x-w:x;
  assert(left>=0&&left+w<=320&&y>=0&&y+7*sc<=240,s+" leaves the screen");it.text.push({s,x,y});old(s,x,y,c,scale);
 };}return it;
}
function shot(it,name){
 const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.text=[];it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(b);
 assert.deepEqual(b,a);assert.deepEqual(Uint8Array.from(it.emu.fb()),pixels);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function page(it){if(!it.cap.stats().paused)press(it,"start");while(it.cap.stats().dossier!==1)press(it,"c");}
function choose(it,index){page(it);while(it.game.__guide.train.pick!==index)press(it,"down");it.game.draw();const attacks=it.cap.stats().specials;press(it,"a");assert(!it.cap.stats().paused);assert.equal(it.cap.stats().lesson.index,index);assert.equal(it.cap.stats().lesson.success,0);assert.equal(it.cap.stats().specials,attacks);assert.equal(it.game.__guide.fighters()[0].s,0,"the menu A cannot leak into a jab");}
function motion(it,m,button=true){
 const f=it.game.__guide.fighters()[0],forward=f.face>0?"right":"left",back=f.face>0?"left":"right",dirs={1:["down",back],2:["down"],3:["down",forward],4:[back],6:[forward],7:["up",back],8:["up"],9:["up",forward]},tape=[];
 m.motion.forEach((d,i)=>{if(i&&d===m.motion[i-1])tape.push(0,0);for(let t=0;t<3;t++)tape.push(mask(dirs[d]));});
 if(button){const key=["a","b","d"][m.button];tape[tape.length-1]|=(1<<SIM.KEY[key])|((1<<SIM.KEY[key])<<16);}SIM.run(it,tape.length,tape);
}
function check(name,fn){fn();checks++;console.log("ok "+name);}
for(const def of A.fighters)check(def.id+" guides all three real specials in both facings",()=>{
 const it=boot(def.id),q=it.game.__guide;
 for(let index=0;index<3;index++)for(const face of [1,-1]){
  choose(it,index);const [f,o]=q.fighters(),m=def.specials[index];
  if(face<0){const x=f.x;f.x=o.x;o.x=x;f.face=-1;o.face=1;tick(it);}
  if(m.airOnly){shot(it,def.id+"-"+index+"-jump-hint-"+face);assert(it.text.some(t=>t.s==="JUMP, THEN "+m.name));tick(it,["up"]);wait(it,7);}
  const before=it.cap.stats().specials;motion(it,m);assert.equal(it.cap.stats().specials,before+1);assert.equal(it.cap.stats().lesson.success,1);assert(it.cap.stats().lesson.feedback>0);
  shot(it,def.id+"-"+index+"-face-"+face);assert(it.text.some(t=>t.s==="DONE 1: "+m.name));
  const expectedForward=face<0?"LEFT":"RIGHT",expectedBack=face<0?"RIGHT":"LEFT";
  // A teleport can change facing during its first active tick; capture the
  // current physical instruction, which follows the fighter rather than entry.
  if(m.motion.includes(6)&&m.kind!==3)assert(it.text.some(t=>t.s.includes(expectedForward)));
  if(m.motion.includes(4)&&m.kind!==3)assert(it.text.some(t=>t.s.includes(expectedBack)));
 }
 it.game.destroy();
});
check("completed motions prompt the button and expire with the real input window",()=>{
 const it=boot(),m=A.fighters[0].specials[0];choose(it,0);motion(it,m,false);shot(it,"motion-ready");assert(it.text.some(t=>t.s==="PRESS D: #REF!"));assert.equal(it.cap.stats().lesson.success,0);
 press(it,"d");assert.equal(it.cap.stats().lesson.success,1);choose(it,0);motion(it,m,false);wait(it,12);shot(it,"motion-expired");assert(it.text.some(t=>t.s==="TRY: #REF!"));press(it,"d");assert.equal(it.cap.stats().lesson.success,0);it.game.destroy();
});
check("repeated directions require release and ordinary attacks do not pass",()=>{
 const it=boot();choose(it,2);wait(it,6,["down"]);press(it,"d",["down"]);assert.equal(it.cap.stats().lesson.success,0);press(it,"select");assert.equal(it.cap.stats().lesson.index,2);
 press(it,"a");wait(it,20);assert.equal(it.cap.stats().lesson.success,0);motion(it,A.fighters[0].specials[2]);assert.equal(it.cap.stats().lesson.success,1);it.game.destroy();
});
check("the guide follows a real teleport crossover",()=>{
 const it=boot();choose(it,0);motion(it,A.fighters[0].specials[2]);wait(it,45);assert.equal(it.game.__guide.fighters()[0].face,-1);assert.equal(it.cap.stats().lesson.success,0);shot(it,"guide-after-crossover");
 assert(it.text.some(t=>t.s==="RIGHT,LEFT + D"));motion(it,A.fighters[0].specials[0]);assert.equal(it.cap.stats().lesson.success,1);it.game.destroy();
});
check("pause and hitstop freeze feedback; reset retains the lesson and clears success",()=>{
 const it=boot();choose(it,0);motion(it,A.fighters[0].specials[0]);press(it,"start");const held=it.cap.stats().lesson.feedback;wait(it,90);assert.equal(it.cap.stats().lesson.feedback,held);press(it,"start");
 it.game.__guide.fight.hitstop=6;const frozen=it.cap.stats().lesson.feedback;wait(it,6);assert.equal(it.cap.stats().lesson.feedback,frozen);press(it,"select");assert.equal(it.cap.stats().lesson.index,0);assert.equal(it.cap.stats().lesson.success,0);assert.equal(it.cap.stats().lesson.feedback,0);it.game.destroy();
});
check("a busy projectile does not advertise a second shot",()=>{
 const it=boot(),q=it.game.__guide;choose(it,0);q.fighters()[0].x=120*256;q.fighters()[1].x=400*256;motion(it,A.fighters[0].specials[0]);wait(it,27);assert(it.cap.stats().shots>0);q.train.guideT=0;motion(it,A.fighters[0].specials[0],false);shot(it,"projectile-busy");assert(!it.text.some(t=>t.s==="PRESS D: #REF!"));press(it,"d");assert.equal(it.cap.stats().lesson.success,1);it.game.destroy();
});
check("clearing a guide and choosing a finisher drill restore their own controls",()=>{
 const it=boot();choose(it,1);page(it);press(it,"b");assert(it.cap.stats().paused);assert.equal(it.cap.stats().lesson.index,-1);press(it,"start");shot(it,"guide-cleared");assert(!it.text.some(t=>t.s.startsWith("TRY: ")));
 choose(it,0);press(it,"start");press(it,"down");press(it,"down");press(it,"right");assert.equal(it.cap.stats().training.drill,1);assert(!it.cap.stats().lesson);press(it,"start");assert.equal(it.cap.stats().phase,4);it.game.destroy();
});
console.log("guide-check-final-demand: "+checks+" checks and "+pictures+" screens passed");
