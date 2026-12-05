// Quiet footfalls follow real movement and yield to scheduled combat voices.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets"),root=path.resolve(__dirname,"..");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8"),source=raw.replace("update: update, draw: draw,","update: update, draw: draw, __steps:{fighters:function(){return P;},fight:FT,state:S,sounds:SFX,steps:STEP_SOUNDS,until:soundUntil,queue:queueSound,play:play,reset:resetPractice,player:playerPad,ai:aiPad},");
const out=path.join(__dirname,"final-demand-preview/footsteps");fs.mkdirSync(out,{recursive:true});let checks=0,walks=0,pictures=0;
const mask=ks=>ks.reduce((v,k)=>v|(1<<SIM.KEY[k]),0),step=e=>e.name&&e.name.indexOf("step")===0;
function tick(it,held=[],pressed=[]){SIM.run(it,1,[mask(held)|(mask(pressed)<<16)]);}
function wait(it,n,held=[]){for(let i=0;i<n;i++)tick(it,held);}
function press(it,k){tick(it,[k],[k]);tick(it);}
function boot(id="excel",slot=0){
 const it=SIM.boot({start:"practice",p1:slot?"audit":id,p2:slot?id:"audit",stage:id==="vat"?"vat":id==="algorithm"?"core":"temple",seed:31},{text:true,sources:{[rel]:source}});it.q=it.game.__steps;it.slot=slot;it.events=[];
 const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=rows=>{const f=it.q.fighters()[slot];it.events.push({name:Object.keys(it.q.sounds).find(k=>it.q.sounds[k]===rows),tick:it.cap.con.tick,x:f.x,y:f.y,s:f.s,frame:f.frame,at:f.at,rows:JSON.parse(JSON.stringify(rows))});seq(rows);};return it;
}
function arrange(it,face,forward=true){
 it.q.reset();wait(it,12);const [a,b]=[it.q.fighters()[it.slot],it.q.fighters()[1-it.slot]],sign=face*(forward?1:-1);a.pad=it.q.player();b.pad=it.q.ai(-1);a.face=face;b.face=-face;a.x=(sign>0?100:380)*256;b.x=a.x+face*(forward?300:70)*256;it.a=a;it.b=b;it.events.length=0;return sign>0?"right":"left";
}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),n=it.events.length;it.cap.digest(a);it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.deepEqual(it.emu.fb(),pixels);assert.equal(it.emu.rngState(),rng);assert.equal(it.events.length,n);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function check(name,fn){fn();checks++;console.log("ok "+name);}
for(const def of A.fighters)check(def.id+" footfalls follow both directions, slots and facings",()=>{
 for(const slot of [0,1]){const it=boot(def.id,slot);
  for(const face of [1,-1])for(const forward of [true,false]){
   const key=arrange(it,face,forward),rng=it.emu.rngState();wait(it,50,[key]);const events=it.events.filter(step);assert.equal(events.length,3,def.id+" plant count");
   assert(events.every(e=>e.name===it.q.steps[def.id]&&e.s===1&&e.y===0&&e.at===0&&["walk1","walk4"].includes(A.frames[e.frame])));
   assert.equal(events[1].tick-events[0].tick,15);assert.equal(events[2].tick-events[1].tick,15);assert.equal(it.emu.rngState(),rng);assert.equal(it.cap.stats().hits,0);
   if(slot===0&&face===1){shot(it,def.id+(forward?"-forward":"-backward"));}
   tick(it);wait(it,35);assert.equal(it.events.filter(step).length,3,"release stops footsteps");walks++;
  }
  it.game.destroy();
 }
});
check("blocked movement, guard, crouch, jumps and interrupted steps stay quiet",()=>{
 const it=boot("vat");arrange(it,1);it.a.x=16*256;it.b.x=200*256;wait(it,70,["left"]);const stopped=it.a.x,n=it.events.filter(step).length;wait(it,60,["left"]);assert.equal(it.a.x,stopped);assert.equal(it.events.filter(step).length,n,"wall cannot make repeated footsteps");
 for(const held of [["right","c"],["down"],["up"]]){arrange(it,1);wait(it,40,held);assert.equal(it.events.filter(step).length,0,held.join("+")+" is not walking");}
 arrange(it,1);wait(it,13,["right"]);tick(it,["right","d"],["d"]);assert.equal(it.a.s,6);wait(it,65);assert.equal(it.events.filter(step).length,0,"attack before the plant cancels it");it.game.destroy();
});
check("pause and hitstop cannot replay a held plant",()=>{
 const it=boot();arrange(it,1);wait(it,15,["right"]);assert.equal(it.events.filter(step).length,1);press(it,"start");const x=it.a.x;wait(it,60,["right"]);assert.equal(it.a.x,x);assert.equal(it.events.filter(step).length,1);press(it,"start");
 it.q.fight.hitstop=15;wait(it,15,["right"]);assert.equal(it.a.x,x);assert.equal(it.events.filter(step).length,1);wait(it,40,["right"]);assert(it.events.filter(step).length>1);shot(it,"pause-resume");it.game.destroy();
});
check("future combat notes reserve their channels through the final tail",()=>{
 const it=boot();arrange(it,1);const t=it.cap.con.tick;it.q.queue([[0,3,400,3,90,1],[24,3,800,15,90,1]]);wait(it,50,["right"]);const events=it.events.filter(step);assert.equal(events.length,1);assert(events[0].tick>=t+39);it.game.destroy();
});
check("unrelated pulse voices permit a step while occupied noise or triangle voices suppress it",()=>{
 for(const channel of [0,1,2,3]){const it=boot();arrange(it,1);it.q.queue([[0,channel,440,60,80,1]]);wait(it,50,["right"]);assert.equal(it.events.filter(step).length,channel<2?3:0);it.game.destroy();}
});
check("combat sounds always replace a quiet footstep immediately",()=>{
 const it=boot();arrange(it,1);wait(it,15,["right"]);const n=it.events.length;it.q.play("heavy");assert.equal(it.events.length,n+1);assert.equal(it.events.at(-1).name,"heavy");assert.deepEqual(it.events.at(-1).rows,JSON.parse(JSON.stringify(it.q.sounds.heavy)));it.game.destroy();
});
check("coincident steps use one program and alternate the heard fighter",()=>{
 const it=boot("vat"),q=it.q;arrange(it,1);const a=it.a,b=it.b;b.pad=q.ai(-1);b.pad.holdDir=4;a.x=180*256;b.x=300*256;a.face=1;b.face=-1;
 // Both walk backward with the same animation phase, moving apart normally.
 wait(it,60,["left"]);const events=it.events.filter(step),ticks=events.map(e=>e.tick);assert.equal(events.length,4);assert.equal(new Set(ticks).size,ticks.length);assert(events.some(e=>e.name==="stepSludge"));assert(events.some(e=>e.name==="stepShoe"));it.game.destroy();
});
check("six short quiet textures decode in the native mixer with headroom",()=>{
 const it=boot(),tmp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-steps-")),programs={},waves=[];try{
  const bin=path.join(tmp,"render");execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",bin]);
  for(const name of [...new Set(Object.values(it.q.steps))]){const rows=JSON.parse(JSON.stringify(it.q.sounds[name]));assert(rows.length<=2&&rows.every(r=>r[0]===0&&r[3]<=4&&r[4]<=65));const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(bin,[],{input});assert.deepEqual(wav,execFileSync(bin,[],{input}));let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>=22094)tail=Math.max(tail,v);}assert(peak>50&&peak<2000,name+" peak "+peak);assert.equal(tail,0);waves.push(wav.toString("base64"));programs[name]={rows,peak};fs.writeFileSync(path.join(out,name+".wav"),wav);console.log(name+" native peak "+peak);}
  assert.equal(new Set(waves).size,6);fs.writeFileSync(path.join(out,"programs.json"),JSON.stringify(programs,null,2)+"\n");
 }finally{fs.rmSync(tmp,{recursive:true,force:true});it.game.destroy();}
});
fs.writeFileSync(path.join(out,"validation.json"),JSON.stringify({checks,walks,pictures},null,2)+"\n");
console.log("footstep-check-final-demand: "+checks+" checks, "+walks+" walks and "+pictures+" render-pure screens passed");
