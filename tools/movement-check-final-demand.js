// Physical pad directions must stay physical after the fighters swap sides.
// The probe arranges facing fixtures and supplies ordinary AI plans only.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const file="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",file),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __movement: {fighters:function(){return P;},aiPad:aiPad,plan:plan},");
const out=path.join(__dirname,"final-demand-preview","movement");fs.mkdirSync(out,{recursive:true});
let checks=0,pictures=0;
const mask=keys=>keys.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n,keys=[]){SIM.run(it,n,Array(n).fill(mask(keys)));}
function press(it,key){tick(it,[key],[key]);tick(it);}
function boot(id="excel"){return SIM.boot({start:"practice",p1:id,p2:"audit",stage:"temple"},{text:true,sources:{[file]:source}});}
function arrange(it,face){
 press(it,"select");const [f,o]=it.game.__movement.fighters();
 f.x=240*256;o.x=(240+face*100)*256;f.face=face;o.face=-face;
 return f;
}
function shot(it,name){
 const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();it.game.draw();it.cap.digest(b);
 assert.deepEqual(b,a);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function check(name,fn){fn();checks++;console.log("ok "+name);}
for(const fighter of A.fighters)check(fighter.id+" obeys left, right and vertical jump input in both facings",()=>{
 const it=boot(fighter.id),paths={};
 for(const face of [1,-1])for(const direction of [-1,0,1]){
  const f=arrange(it,face),x=f.x,keys=["up"].concat(direction<0?["left"]:direction>0?["right"]:[]),heights=[];
  tick(it,keys);
  for(let t=0;t<7;t++){tick(it);heights.push(f.y);}
  assert.equal(f.s,4,"jump reaches the airborne state");assert.equal(f.vx,direction*f.d.jumpX);
  assert.equal(Math.sign(f.x-x),direction,"movement follows the physical key, not the facing");
  assert(f.y>0);paths[face+":"+direction]=heights;
  if(["excel","vat","algorithm"].includes(fighter.id))shot(it,fighter.id+"-face-"+face+"-direction-"+direction);
  wait(it,80);assert.equal(f.y,0);assert.equal(f.vx,0);assert.equal(f.s,0,"released input returns to standing after landing");
 }
 for(const direction of [-1,0,1])assert.deepEqual(paths["1:"+direction],paths["-1:"+direction],"facing does not change the jump arc");
 it.game.destroy();
});
for(const id of ["bailiff","vat","algorithm"])check(id+" tucks once and unfolds for landing in every direction",()=>{
 const it=boot(id),expected=["jumpup","flip1","flip2"].map(n=>A.frames.indexOf(n));
 for(const face of [1,-1])for(const direction of [-1,0,1]){
  const f=arrange(it,face),keys=["up"].concat(direction<0?["left"]:direction>0?["right"]:[]),seen=[];
  tick(it,keys);for(let t=0;t<6&&f.s!==4;t++)tick(it);
  assert.equal(f.s,4);
  for(let t=0;t<60&&f.s===4;t++){
   if(seen[seen.length-1]!==f.frame){
    seen.push(f.frame);
    if(direction===face)shot(it,id+"-bound-face-"+face+"-phase-"+seen.length);
   }
   tick(it);
  }
  assert.deepEqual(seen,expected,"backward and vertical bounds keep the same takeoff, tuck, descent order");
  assert.equal(f.s,5);assert.equal(f.y,0);wait(it,8);assert.equal(f.s,0);
 }
 it.game.destroy();
});
check("AI forward and backward jump plans use the fighter's facing",()=>{
 const it=boot();
 for(const face of [1,-1])for(const direction of [-1,1]){
  const f=arrange(it,face),q=it.game.__movement,x=f.x;f.pad=q.aiPad(4);f.pad.ai.think=1000;
  q.plan(f.pad.ai,[[direction,1,false,-1,2]]);wait(it,8);
  assert.equal(f.s,4);assert.equal(f.vx,direction*face*f.d.jumpX);assert.equal(Math.sign(f.x-x),direction*face);
 }
 it.game.destroy();
});
check("a real teleport keeps physical jump controls and pause preserves the flight",()=>{
 for(const side of ["left","right"]){
  const it=boot();wait(it,32);wait(it,3,["down"]);wait(it,2);wait(it,3,["down"]);tick(it,[],["d"]);wait(it,40);
  const f=it.game.__movement.fighters()[0];assert.equal(f.face,-1,"CTRL+Z crosses the opponent");const x=f.x;
  tick(it,["up",side]);wait(it,7);assert.equal(Math.sign(f.x-x),side==="left"?-1:1);shot(it,"teleport-jump-"+side);
  press(it,"start");assert(it.cap.stats().paused);const frozen=[f.x,f.y,f.vx,f.vy];wait(it,90);
  assert.deepEqual([f.x,f.y,f.vx,f.vy],frozen);press(it,"start");wait(it,80);assert.equal(f.y,0);assert.equal(f.s,0);assert.equal(it.cap.stats().specials,1);it.game.destroy();
 }
});
console.log("movement-check-final-demand: "+checks+" checks and "+pictures+" screens passed");
