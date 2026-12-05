// Real jumps, deterministic floor contacts and the native console mixer.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os");
const {execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __contact:{fighters:function(){return P;},effects:function(){return FXL;},fight:FT,sounds:SFX,stage:drawStage,effect:drawFx},");
const out=path.join(__dirname,"final-demand-preview","landings");fs.mkdirSync(out,{recursive:true});
const programs={};let checks=0,pictures=0;
const mask=keys=>keys.reduce((v,k)=>v|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n){SIM.run(it,n);}
function press(it,key){tick(it,[key],[key]);tick(it);}
function boot(id,stage){return SIM.boot({start:"practice",p1:id,p2:"audit",stage:stage||"temple"},{text:true,sources:{[rel]:source}});}
function shot(it,name){
 const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(before);it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(after);
 assert.deepEqual(after,before);assert.deepEqual(Uint8Array.from(it.emu.fb()),pixels);assert.equal(it.emu.rngState(),rng);
 C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function capture(it){const rows=[],seq=it.cap.con.snd.seq;it.cap.con.snd.seq=p=>{rows.push(JSON.parse(JSON.stringify(p)));seq(p);};return rows;}
function count(rows,cue){return rows.filter(r=>JSON.stringify(r)===JSON.stringify(cue)).length;}
function land(it){
 const f=it.game.__contact.fighters()[0];let airborne=false;
 for(let t=0;t<100;t++){tick(it);airborne=airborne||f.y>0;if(airborne&&f.y===0)return;}
 assert.fail("fighter never contacted the floor");
}
for(const def of A.fighters)for(const face of [1,-1])check(def.id+" landing, face "+face,()=>{
 const it=boot(def.id,def.id==="vat"?"vat":def.id==="algorithm"?"core":"temple"),q=it.game.__contact;
 press(it,"select");const [f,o]=q.fighters();f.x=240*256;o.x=(240+face*110)*256;f.face=face;o.face=-face;
 const rows=capture(it),cue=def.id==="vat"?"vatLand":def.id==="algorithm"?"algorithmLand":def.id==="bailiff"?"bailiffLand":"land";
 tick(it,["up"]);land(it);assert.equal(f.s,5);assert.equal(f.vx,0);assert.equal(f.vy,0);
 const effects=q.effects().filter(e=>e.k===4);assert.equal(effects.length,1);const e=effects[0];
 assert.equal(e.x,f.x>>8);assert.equal(e.y,227);assert.equal(e.heavy,false);assert.equal(count(rows,q.sounds[cue]),1);
 programs[cue]=JSON.parse(JSON.stringify(q.sounds[cue]));shot(it,def.id+"-"+face+"-contact");
 const layer=it.cap.con.gfx.layer,calls=[];it.cap.con.gfx.layer=(...args)=>{calls.push(args);layer(...args);};it.game.draw();it.cap.con.gfx.layer=layer;
 const dy=q.fight.shake>0?((q.fight.shake&2)?2:-2):0;
 assert(calls.some(c=>c[0].h===240&&c[4]===dy&&c[6]===240-dy),"arena and fighter share impact shake");
 press(it,"start");const age=e.t,shake=q.fight.shake;wait(it,25);assert.equal(e.t,age);assert.equal(q.fight.shake,shake);press(it,"start");
 q.fight.hitstop=6;const held=e.t;wait(it,6);assert.equal(e.t,held);assert.equal(count(rows,q.sounds[cue]),1);
 shot(it,def.id+"-"+face+"-settle");wait(it,20);assert.equal(q.effects().filter(e=>e.k===4).length,0);assert.equal(count(rows,q.sounds[cue]),1);
 tick(it,["up"]);land(it);assert.equal(count(rows,q.sounds[cue]),2);press(it,"select");assert.equal(q.effects().length,0);assert.equal(q.fight.shake,0);
 it.game.destroy();
});
for(const id of ["excel","bailiff","vat","algorithm"])check(id+" knockdown and KO contact only once",()=>{
 const it=boot(id),q=it.game.__contact;press(it,"select");const rows=capture(it);
 const cue=id==="vat"?"vatLand":id==="algorithm"?"algorithmLand":id==="bailiff"?"bailiffFall":"bodyLand";programs[cue]=JSON.parse(JSON.stringify(q.sounds[cue]));
 for(const ko of [false,true]){
  press(it,"select");const f=q.fighters()[0];f.s=10;f.y=8*256;f.vy=-256;f.vx=0;f.koFall=ko;f.st=0;q.fight.shake=12;
  const before=count(rows,q.sounds[cue]);land(it);assert.equal(f.s,ko?17:11);assert.equal(count(rows,q.sounds[cue]),before+1);
  const e=q.effects().find(e=>e.k===4);assert(e&&e.heavy);assert(q.fight.shake>4,"contact does not cancel a stronger impact");
  shot(it,id+(ko?"-ko":"-knockdown"));wait(it,16);assert.equal(count(rows,q.sounds[cue]),before+1);assert(!q.effects().some(e=>e.k===4));
 }
 it.game.destroy();
});
check("all contact styles spread symmetrically without consuming RNG",()=>{
 const it=boot("excel"),q=it.game.__contact,g=it.cap.con.gfx,rng=it.emu.rngState();
 for(const style of [0,1,2,3])for(const heavy of [false,true])for(const t of [0,4,9,14]){
  g.clear(0);q.effect({k:4,x:240,y:227,t,style,heavy,w:28},80,0);const fb=it.emu.fb();let lit=0;
  for(let y=210;y<230;y++)for(let d=0;d<70;d++){assert.equal(fb[y*320+160-d],fb[y*320+160+d]);lit+=fb[y*320+160+d]!==0;}
  assert(lit>0);assert.equal(it.emu.rngState(),rng);
 }
 it.game.destroy();
});
check("every arena redraws all rows at both shake edges and the camera ceiling",()=>{
 const it=boot("excel"),q=it.game.__contact,g=it.cap.con.gfx;
 for(const s of A.stages)for(const dy of [-2,0,2,64,66]){
  g.clear(1);q.stage(s.id,80,dy);const a=Uint8Array.from(it.emu.fb());g.clear(254);q.stage(s.id,80,dy);
  assert.deepEqual(Uint8Array.from(it.emu.fb()),a,s.id+" leaves stale pixels at offset "+dy);
 }
 it.game.destroy();
});
check("six landing sounds render with headroom and a silent tail",()=>{
 assert.equal(Object.keys(programs).length,6);assert.equal(new Set(Object.values(programs).map(p=>JSON.stringify(p))).size,6);
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-landing-audio-"));
 try{
  const binary=path.join(temp,"render"),pcm=[];
  execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
  for(const [name,rows] of Object.entries(programs)){
   const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(binary,[],{input});
   assert.deepEqual(wav,execFileSync(binary,[],{input}));assert.equal(wav.readUInt32LE(24),22050);
   let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>22094)tail=Math.max(tail,v);}
   assert(peak>500&&peak<12000,name+" peak "+peak);assert.equal(tail,0);fs.writeFileSync(path.join(out,name+".wav"),wav);pcm.push(wav.subarray(44));
   console.log(name+" native mixer peak "+peak);
  }
  const data=Buffer.concat(pcm),header=Buffer.from(fs.readFileSync(path.join(out,"land.wav")).subarray(0,44));header.writeUInt32LE(36+data.length,4);header.writeUInt32LE(data.length,40);
  fs.writeFileSync(path.join(out,"landing-cues.wav"),Buffer.concat([header,data]));fs.writeFileSync(path.join(out,"programs.json"),JSON.stringify(programs,null,2)+"\n");
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
console.log("landing-check-final-demand: "+checks+" checks, "+pictures+" screens and six console-rendered cues passed");
