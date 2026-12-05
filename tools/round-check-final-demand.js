// The round call must announce the first usable input, with a repeatable count-in.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __round:{fighters:function(){return P;},fight:FT,state:S,sounds:SFX,restart:startRound,visible:roundCallVisible,played:ROUND_PLAYED},")
 .replace("let sfxTick = -1;","let sfxTick = -1; const ROUND_PLAYED = [];")
 .replace("function play(name) { const r = SFX[name];","function play(name) { ROUND_PLAYED.push(name); const r = SFX[name];");
const out=path.join(__dirname,"final-demand-preview","round-calls");fs.mkdirSync(out,{recursive:true});
let checks=0,pictures=0;const programs={};
const mask=keys=>keys.reduce((v,k)=>v|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n){SIM.run(it,n);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(id="excel",stage="temple",start="fight"){
 const it=SIM.boot({start,p1:id,p2:id==="algorithm"?"vat":"algorithm",stage,seed:31},{text:true,sources:{[rel]:source}}),q=it.game.__round,g=it.cap.con.gfx;
 it.calls=[];it.sounds=[];const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=rows=>{it.sounds.push({phase:q.fight.phase,t:q.fight.pt,rows:JSON.parse(JSON.stringify(rows))});seq(rows);};
 for(const key of ["text","textC","textR"]){const old=g[key];g[key]=(text,x,y,c,scale)=>{
  const size=scale||1,width=(text.length*6-1)*size,left=key==="textC"?x-(width>>1):key==="textR"?x-width:x;
  assert(left>=0&&left+width<=320&&y>=0&&y+size*7<=240,text+" leaves screen");it.calls.push({key,text,x,y});old(text,x,y,c,scale);
 };}
 const blit=g.blit;g.blit=(spr,...args)=>{it.calls.push({key:"blit",spr});blit(spr,...args);};return it;
}
function shot(it,name){
 const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.calls=[];it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(b);
 assert.deepEqual(b,a);assert.deepEqual(Uint8Array.from(it.emu.fb()),pixels);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function sound(it,name){const rows=it.game.__round.sounds[name];return it.sounds.filter(e=>JSON.stringify(e.rows)===JSON.stringify(rows));}
for(const def of A.fighters)check(def.id+" acts on the first input after FIGHT",()=>{
 const it=boot(def.id,def.stage),q=it.game.__round;q.restart();const [f,o]=q.fighters(),start=[f.x,o.x,q.fight.ticks];
 wait(it,69);assert.equal(q.fight.phase,0);assert.equal(q.fight.banner,"ROUND 1");assert.equal(q.fight.pt,69);shot(it,def.id+"-round");
 tick(it);assert.equal(q.fight.banner,"READY");assert.equal(q.fight.phase,0);shot(it,def.id+"-ready");
 wait(it,4);tick(it,["a"],["a"]);assert.equal(f.s,0,"the READY phase is not live");wait(it,24);
 assert.equal(q.fight.pt,99);assert.equal(q.fight.phase,0);assert.deepEqual([f.x,o.x,q.fight.ticks],start);
 assert.deepEqual(sound(it,"roundTick").map(e=>e.t),[70,80,90]);assert.equal(sound(it,"roundFight").length,0);
 tick(it);assert.equal(q.fight.phase,1);assert.equal(q.fight.pt,0);assert.equal(q.fight.banner,"FIGHT!");assert.equal(q.fight.ticks,start[2]);
 assert.equal(sound(it,"roundCall").length,1);assert.equal(sound(it,"roundFight").length,1);shot(it,def.id+"-fight");
 const call=it.calls.findIndex(c=>c.text==="FIGHT!"),fighter=it.calls.findIndex(c=>c.key==="blit"&&(f.b.frames.includes(c.spr)||o.b.frames.includes(c.spr)));
 assert(call>=0&&call<fighter,"the call draws behind the opening attacks");
 tick(it,["a"],["a"]);assert.equal(f.s,6,"first fresh attack after the cue is accepted");assert.equal(q.fight.ticks,start[2]-1);shot(it,def.id+"-first-input");
 for(let t=0;t<120&&q.fight.bannerT>0;t++)tick(it);
 assert.equal(q.fight.bannerT,0);assert.equal(q.visible(),false);assert.equal(sound(it,"roundFight").length,1);
 for(const name of ["roundCall","roundTick","roundFight"])programs[name]=JSON.parse(JSON.stringify(q.sounds[name]));it.game.destroy();
});
check("pause freezes the count-in without repeating or skipping a pulse",()=>{
 const it=boot(),q=it.game.__round;q.restart();wait(it,75);tick(it,["start"],["start"]);tick(it);const pt=q.fight.pt,ticks=q.fight.ticks;
 wait(it,90);assert.equal(q.fight.pt,pt);assert.equal(q.fight.ticks,ticks);assert.deepEqual(sound(it,"roundTick").map(e=>e.t),[70]);
 tick(it,["start"],["start"]);wait(it,100-q.fight.pt);assert.equal(q.fight.phase,1);assert.deepEqual(sound(it,"roundTick").map(e=>e.t),[70,80,90]);assert.equal(sound(it,"roundFight").length,1);it.game.destroy();
});
check("match point belongs to the actual leader and tied scores call the final round",()=>{
 const it=boot("vat","vat"),q=it.game.__round;
 for(const [left,right,round,title,footer] of [[0,0,1,"ROUND 1","BEST OF THREE / FIRST TO TWO"],[1,0,2,"ROUND 2","VAT ON MATCH POINT"],[0,1,2,"ROUND 2","ALGORITHM ON MATCH POINT"],[1,1,3,"FINAL ROUND","NEXT ROUND DECIDES THE MATCH"],[1,1,5,"FINAL ROUND","NEXT ROUND DECIDES THE MATCH"]]){
  const f=q.fighters();f[0].wins=left;f[1].wins=right;q.fight.round=round;q.restart();wait(it,12);shot(it,"score-"+left+right+"-round-"+round);
  assert.equal(q.fight.banner,title);assert(it.calls.some(c=>c.text===footer));assert.deepEqual(f.map(p=>p.wins),[left,right]);
 }
 it.game.destroy();
});
check("a resolved round returns to the same timed opening with the new score",()=>{
 const it=boot(),q=it.game.__round;wait(it,100);q.fighters()[1].hp=0;
 for(let t=0;t<300&&q.fight.round===1;t++)tick(it);
 assert.equal(q.fight.round,2);assert.equal(q.fight.phase,0);assert.deepEqual(q.fighters().map(f=>f.wins),[1,0]);assert.equal(q.fight.banner,"ROUND 2");
 shot(it,"earned-match-point");assert(it.calls.some(c=>c.text==="EXCEL ON MATCH POINT"));wait(it,100);assert.equal(q.fight.phase,1);assert.equal(q.fight.banner,"FIGHT!");
 assert.equal(sound(it,"roundFight").length,2);assert.equal(sound(it,"roundTick").length,6);it.game.destroy();
});
check("practice begins live without round calls or countdown audio",()=>{
 const it=boot("excel","core","practice"),q=it.game.__round;assert.equal(q.fight.phase,1);assert.equal(q.visible(),false);assert(!q.played.includes("roundCall"));
 tick(it,["a"],["a"]);assert.equal(q.fighters()[0].s,6);wait(it,120);assert.equal(sound(it,"roundTick").length,0);assert.equal(sound(it,"roundFight").length,0);shot(it,"practice");it.game.destroy();
});
check("the three round programs render with headroom in the native mixer",()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-round-audio-"));
 try{
  const binary=path.join(temp,"render");execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
  assert.equal(new Set(Object.values(programs).map(p=>JSON.stringify(p))).size,3);
  for(const [name,rows] of Object.entries(programs)){
   const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(binary,[],{input});assert.deepEqual(wav,execFileSync(binary,[],{input}));assert.equal(wav.readUInt32LE(24),22050);
   let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>22094)tail=Math.max(tail,v);}
   assert(peak>500&&peak<12000);assert.equal(tail,0);fs.writeFileSync(path.join(out,name+".wav"),wav);console.log(name+" native mixer peak "+peak);
  }
  fs.writeFileSync(path.join(out,"programs.json"),JSON.stringify(programs,null,2)+"\n");
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
console.log("round-check-final-demand: "+checks+" checks, "+pictures+" screens and three native round cues passed");
