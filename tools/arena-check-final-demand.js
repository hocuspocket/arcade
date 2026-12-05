// Arena finales use ordinary pad commands. A VM-only probe arranges mirrored
// preview fixtures and hands an actual AI-won match back to the player.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets"),B=require("./build-final-demand");
const root=path.resolve(__dirname,".."),file="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,file),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __arenaProbe: {fighters:function(){return P;},state:S,fight:FT,player:function(){P[0].pad=playerPad();}},");
const out=path.join(__dirname,"final-demand-preview","arena-demands");fs.mkdirSync(out,{recursive:true});
let checks=0,pictures=0;const programs={};
const mask=keys=>keys.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
function tick(it,held=[],edges=[]){SIM.run(it,1,[mask(held)|(mask(edges)<<16)]);}
function wait(it,n,keys=[]){SIM.run(it,n,Array(n).fill(mask(keys)));}
function press(it,key){tick(it,[key],[key]);tick(it);}
function command(it){wait(it,3,["down"]);wait(it,3);wait(it,3,["down"]);press(it,"b");}
function boot(cfg){
 const it=SIM.boot(Object.assign({start:"practice",p1:"excel",p2:"vat",stage:"pit",seed:"31"},cfg),{text:true,sources:{[file]:source}});
 it.sounds=[];it.soundTicks=[];const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=rows=>{it.sounds.push(JSON.parse(JSON.stringify(rows)));it.soundTicks.push(it.game.__arenaProbe.fight.pt);seq(rows);};
 const g=it.cap.con.gfx,glyphs=it.ctx.window.ROM.font.glyphs;
 for(const key of ["text","textC","textR"]){const old=g[key];g[key]=function(s,x,y,c,scale){const sc=scale||1,w=(s.length*6-1)*sc,l=key==="textC"?x-(w>>1):key==="textR"?x-w:x;assert(l>=0&&l+w<=320&&y>=0&&y+7*sc<=240,s+" leaves display");for(const ch of s.toUpperCase())assert(glyphs[ch],"missing glyph "+ch);old(s,x,y,c,scale);};}
 return it;
}
function drill(it,kind=2){wait(it,110);press(it,"start");press(it,"down");press(it,"down");for(let i=0;i<kind;i++)press(it,"right");assert.equal(it.cap.stats().training.drill,kind);press(it,"start");wait(it,4);}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();it.game.draw();it.cap.digest(b);assert.deepEqual(b,a);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function check(name,fn){fn();checks++;console.log("ok "+name);}
check("only the two arena banks carry their exact native prop pixels",()=>{
 const meta=require("../games/final-demand/src/fx-stage-demands.json"),img=B.decodeIndexedPNG(fs.readFileSync(path.join(root,"games/final-demand/src/fx-stage-demands.png")),"arena props"),map=[0].concat(meta.colours.map(c=>A.fx[c]));
 assert(!A.effects["stage-demands"]);
 for(const st of A.stages){const b=require("../games/final-demand/banks/stage-"+st.id);if(!st.finisher){assert(!b.arena);continue;}
  const r=meta.frames[st.id==="pit"?"0shred":"1compound"],p=b.arena,pixels=Array.from(p.back.data).concat(Array.from(p.front.data));
  assert.equal(p.back.h+p.front.h,r.h);assert.equal(p.front.ay+p.back.h,p.back.ay);assert.equal(p.back.ax,r.ax);assert.equal(p.back.ay,r.ay);
  for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++)assert.equal(pixels[y*r.w+x],map[img.px[(r.y+y)*img.w+r.x+x]]);
 }
});
for(const stage of ["pit","vat"]) check(stage+" accepts every victim and all six winners in both facings, then resets",()=>{
 const players=A.fighters.filter(f=>f.playable);
 for(let i=0;i<A.fighters.length;i++)for(const face of [1,-1]){
  const winner=players[i%players.length].id,victim=A.fighters[i].id,it=boot({p1:winner,p2:victim,stage});drill(it);
  const q=it.game.__arenaProbe,[a,d]=q.fighters(),palette=Array.from(it.palette());
  if(face<0){const x=a.x;a.x=d.x;d.x=x;a.face=-1;d.face=1;}
  it.sounds.length=0;it.soundTicks.length=0;command(it);assert.equal(it.cap.stats().phase,5);assert.equal(it.cap.stats().finFx,stage==="pit"?6:7);assert.equal(it.cap.stats().finishers,1);
  assert.equal(q.state.kind,2);assert.equal(a.face,face);
  const prefix=stage+"-"+winner+"-"+victim+"-"+face;
  for(const t of [12,34,55,88,116]){while(q.fight.pt<t)tick(it);shot(it,prefix+"-"+t);}
  assert.equal(it.sounds.length,3,"start, launch and arena impact only");assert.deepEqual(it.soundTicks,[0,18,56],"machinery starts as the victim reaches the opening");programs[stage]=it.sounds[2];
  while(q.fight.phase===5)tick(it);
  assert.equal(q.fight.phase,4);assert.equal(it.cap.stats().training.drill,2);assert.equal(it.cap.stats().matches,0);assert.equal(it.cap.stats().finishers,1);
  assert.deepEqual(Array.from(it.palette()),palette,"practice restores the complete palette");
  assert.equal(d.hp,0);assert.equal(it.game.__arenaProbe.fighters()[0].hp,a.maxHp);it.game.destroy();
 }
});
check("arena commands respect range and ordinary fighting phases",()=>{
 const it=boot();drill(it);const q=it.game.__arenaProbe,[a,d]=q.fighters();d.x=a.x+160*256;command(it);assert.equal(q.fight.phase,4);assert.equal(it.cap.stats().finishers,0);
 press(it,"select");q.fight.phase=1;d.hp=d.maxHp;d.s=0;command(it);assert.equal(it.cap.stats().finishers,0);it.game.destroy();
 const other=boot({stage:"temple"});drill(other,1);command(other);assert.equal(other.cap.stats().finishers,0);assert.equal(other.cap.stats().phase,4);other.game.destroy();
});
check("the arena command hint belongs only to a winning human player",()=>{
 const it=boot({start:"fight",stage:"vat"});wait(it,110);const q=it.game.__arenaProbe;let seen=[];const text=it.cap.con.gfx.textC;
 it.cap.con.gfx.textC=function(s,...args){seen.push(s);text(s,...args);};q.fight.phase=4;q.fight.winner=0;
 shot(it,"winning-player-hint");assert(seen.includes("ARENA DEMAND: DOWN DOWN B / CLOSE"));seen=[];q.fight.winner=1;
 shot(it,"losing-player-no-hint");assert(!seen.includes("ARENA DEMAND: DOWN DOWN B / CLOSE"));it.game.destroy();
 const ai=boot({start:"fight",stage:"pit",auto:"1"});wait(ai,110);const aq=ai.game.__arenaProbe;seen=[];const at=ai.cap.con.gfx.textC;
 ai.cap.con.gfx.textC=function(s,...args){seen.push(s);at(s,...args);};aq.fight.phase=4;aq.fight.winner=0;ai.game.draw();assert(!seen.includes("ARENA DEMAND: DOWN DOWN B / CLOSE"));ai.game.destroy();
});
check("pause freezes the cinematic and Select restores the arena drill",()=>{
 const it=boot({stage:"vat"});drill(it);const pal=Array.from(it.palette());command(it);wait(it,38);press(it,"start");const q=it.game.__arenaProbe,t=q.fight.pt,n=it.sounds.length;wait(it,120);assert.equal(q.fight.pt,t);assert.equal(it.sounds.length,n);shot(it,"paused");press(it,"start");wait(it,12);assert(q.fight.pt>t);press(it,"select");assert.equal(it.cap.stats().phase,4);assert.equal(it.cap.stats().finFx,-1);assert.deepEqual(Array.from(it.palette()),pal);it.game.destroy();
});
check("a real match accepts the arena command and reaches a single versus result",()=>{
 const it=boot({start:"fight",p1:"shell",p2:"vat",stage:"pit",auto:"1",level:"0",seed:"31"});const q=it.game.__arenaProbe;
 SIM.run(it,24000,[],0,()=>!(q.fight.phase===4&&q.fight.winner===0));
 assert.equal(q.fight.phase,4);assert.equal(q.fight.winner,0);q.player();let [a,d]=q.fighters();
 for(let n=0;(q.fight.hitstop||![0,1,2,7].includes(a.s))&&n<90;n++)tick(it);
 const reach=Math.max(80,a.d.width+d.d.width+4);
 for(let n=0;Math.abs(d.x-a.x)>reach*256&&n<100;n++)tick(it,[d.x>a.x?"right":"left"]);
 command(it);assert.equal(q.fight.phase,5);assert.equal(it.cap.stats().finFx,6);shot(it,"real-match-launch");wait(it,120);shot(it,"real-match-finish");wait(it,280);assert.equal(it.cap.stats().mode,11);assert.equal(it.cap.stats().matches,1);assert.equal(it.cap.stats().finishers,1);assert.equal(it.cap.stats().lastWinner,0);shot(it,"real-match-result");it.game.destroy();
});
check("the two arena impact programs render with headroom in the native mixer",()=>{
 assert.notDeepEqual(programs.pit,programs.vat);const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-arena-"));
 try{const binary=path.join(temp,"render");execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
  for(const [name,rows]of Object.entries(programs)){const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(binary,[],{input});assert.deepEqual(wav,execFileSync(binary,[],{input}));let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>wav.length-4410)tail=Math.max(tail,v);}assert(peak>500&&peak<12000,name+" headroom "+peak);assert.equal(tail,0);fs.writeFileSync(path.join(out,name+"-impact.wav"),wav);console.log(name+" native peak "+peak);}
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
console.log("arena-check-final-demand: "+checks+" checks, "+pictures+" screens and two native impact cues passed");
