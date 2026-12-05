// Fixtures place health and the remaining clock; actual update/round/match code
// chooses the result. The production cartridge gains no test-only interface.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __deadline:{fighters:function(){return P;},fight:FT,state:S,sounds:SFX,restart:startRound,throw:tryThrow},");
const out=path.join(__dirname,"final-demand-preview","deadlines");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,resolutions=0;
const mask=keys=>keys.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
function tick(it,keys=[],edges=[]){SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]);}
function wait(it,n){SIM.run(it,n);}
function press(it,key){tick(it,[key],[key]);tick(it);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(p1="excel",p2="algorithm",cfg={}){
 const it=SIM.boot(Object.assign({start:"fight",p1,p2,stage:A.fighters.find(f=>f.id===p2).stage,level:-1,seed:31},cfg),{text:true,sources:{[rel]:source}});
 if(it.cap.stats().mode===3){wait(it,32);press(it,"a");}
 const q=it.game.__deadline,g=it.cap.con.gfx,seq=it.cap.con.snd.seq;it.sounds=[];it.text=[];it.frames=[];
 q.fighters()[1].pad.ai.idle=true;
 it.cap.con.snd.seq=rows=>{it.sounds.push({ticks:q.fight.ticks,rows:JSON.parse(JSON.stringify(rows))});seq(rows);};
 for(const method of ["text","textC","textR"]){const old=g[method];g[method]=(s,x,y,c,scale)=>{
  const sc=scale||1,w=(s.length*6-1)*sc,left=method==="textC"?x-(w>>1):method==="textR"?x-w:x;
  assert(left>=0&&left+w<=320&&y>=0&&y+7*sc<=240,s+" leaves the display");it.text.push({s,x,y,c});old(s,x,y,c,scale);
 };}
 const frame=g.frame;g.frame=(x,y,w,h,c)=>{it.frames.push({x,y,w,h,c});frame(x,y,w,h,c);};return it;
}
function live(it,ticks=1){const q=it.game.__deadline;q.restart();wait(it,100);q.fight.ticks=ticks;q.fight.hitstop=0;it.sounds=[];return q.fighters();}
function shot(it,name){
 const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),pal=Uint8Array.from(it.palette());it.cap.digest(a);it.text=[];it.frames=[];
 it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(b);
 assert.deepEqual(b,a);assert.deepEqual(Uint8Array.from(it.emu.fb()),pixels);assert.deepEqual(it.palette(),pal);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function clockFrames(it){return it.frames.filter(f=>f.x===144&&f.y===3&&f.w===32&&f.h===34);}
function warnings(it){return it.sounds.filter(e=>JSON.stringify(e.rows)===JSON.stringify(it.game.__deadline.sounds.deadlineTick));}
for(const p1 of ["excel","vat","algorithm"])for(const p2 of ["excel","vat","algorithm"])check(p1+" / "+p2+" resolves exact health proportions",()=>{
 const it=boot(p1,p2),q=it.game.__deadline,[a,b]=q.fighters(),x=a.maxHp,y=b.maxHp;
 const fixtures=[[x,y,-1],[x/2,y/2,-1],[x,y*9/10,0],[x*8/10,y*9/10,1],[x/2+1,y/2,0],[x/2,y/2+1,1],
  [x-1,y-1,x===y?-1:x>y?0:1],[1,1,x===y?-1:x<y?0:1],[x*9/10,y*8/10,0]];
 for(const [hp0,hp1,winner] of fixtures){
  live(it);a.hp=a.shownHp=hp0;b.hp=b.shownHp=hp1;a.wins=b.wins=0;const before=it.cap.stats().timeouts;tick(it);
  assert.equal(q.fight.phase,3);assert.equal(q.fight.winner,winner,p1+" "+hp0+" / "+p2+" "+hp1);assert.equal(it.cap.stats().timeouts,before+1);assert.deepEqual([a.wins,b.wins],winner<0?[0,0]:winner===0?[1,0]:[0,1]);assert.equal(warnings(it).length,0);resolutions++;
 }
 wait(it,30);shot(it,p1+"-"+p2+"-deadline");assert(it.text.some(t=>t.s==="DEADLINE"));it.game.destroy();
});
check("a drawn deciding round awards no win and resets into another final round",()=>{
 const it=boot(),q=it.game.__deadline,[a,b]=live(it);a.hp=500;b.hp=700;a.wins=b.wins=1;q.fight.round=5;tick(it);
 assert.equal(q.fight.winner,-1);assert.deepEqual([a.wins,b.wins],[1,1]);shot(it,"draw");wait(it,160);assert.equal(q.fight.round,6);assert.equal(q.fight.phase,0);assert.equal(q.fight.banner,"FINAL ROUND");assert.deepEqual([a.hp,b.hp],[1000,1400]);assert.equal(it.cap.stats().matches,0);it.game.destroy();
});
check("a deciding timeout reaches versus results without a Final Notice",()=>{
 const it=boot(),q=it.game.__deadline,[a,b]=live(it);a.hp=900;b.hp=1120;a.wins=1;tick(it);assert.equal(q.fight.phase,3);assert.equal(a.wins,2);assert.equal(it.cap.stats().finishers,0);wait(it,160);
 assert.equal(it.cap.stats().mode,11);assert.equal(it.cap.stats().lastWinner,0);assert.equal(it.cap.stats().matches,1);assert.equal(it.cap.stats().timeouts,1);shot(it,"versus-result");it.game.destroy();
});
for(const win of [true,false])check("arcade deadline "+(win?"advances the case":"offers an appeal"),()=>{
 const it=boot("excel","vat",{start:"ladder",rung:6}),q=it.game.__deadline,[a,b]=live(it);a.hp=win?900:800;b.hp=win?960:1080;(win?a:b).wins=1;tick(it);assert.equal(q.fight.phase,3);wait(it,160);
 const s=it.cap.stats();assert.equal(s.mode,win?5:6);assert.equal(s.rung,win?7:6);assert.equal(s.arcade.appeals,3);assert.equal(s.lastWinner,win?0:1);assert.equal(s.finishers,0);shot(it,win?"arcade-next-case":"arcade-appeal");it.game.destroy();
});
check("knockouts take priority on the final tick, including simultaneous knockouts",()=>{
 const it=boot(),q=it.game.__deadline;
 for(const [hp0,hp1,winner] of [[900,0,0],[0,1120,1],[0,0,-1]]){
  const [a,b]=live(it);a.hp=hp0;b.hp=hp1;a.wins=b.wins=0;const before=it.cap.stats();tick(it);
  assert.equal(q.fight.phase,2);assert.equal(q.fight.winner,winner);assert.equal(it.cap.stats().timeouts,before.timeouts);assert.equal(it.cap.stats().kos,before.kos+1);assert.equal(warnings(it).length,0);
 }
 it.game.destroy();
});
check("deadline releases a throw without late damage or a second result",()=>{
 const it=boot(),q=it.game.__deadline,[a,b]=live(it);a.hp=900;b.hp=1120;b.x=a.x+20*256;assert(q.throw(a,b,60,180));tick(it);
 assert.equal(q.fight.phase,3);assert.equal(q.fight.winner,0);assert.equal(a.partner,null);assert.notEqual(b.s,13);wait(it,40);assert.equal(b.hp,1120);assert.equal(it.cap.stats().timeouts,1);it.game.destroy();
});
check("the clock flashes for six ticks per number and four warnings sound exactly once",()=>{
 const it=boot(),q=it.game.__deadline;live(it,601);shot(it,"eleven-days");assert.equal(clockFrames(it).length,0);
 tick(it);shot(it,"ten-days-pulse");assert(clockFrames(it).length);assert(it.text.some(t=>t.s==="10"&&t.y===7&&t.c===A.ui.white));
 wait(it,5);shot(it,"pulse-sixth-tick");assert(clockFrames(it).length);tick(it);shot(it,"pulse-finished");assert.equal(clockFrames(it).length,0);
 while(q.fight.ticks>60)tick(it);shot(it,"one-day");assert(clockFrames(it).length);wait(it,60);assert.equal(q.fight.phase,3);assert.deepEqual(warnings(it).map(e=>e.ticks),[600,180,120,60]);shot(it,"deadline-zero");assert.equal(clockFrames(it).length,0);it.game.destroy();
});
check("pause and hit-stop freeze urgency without skipped or repeated warnings",()=>{
 const it=boot(),q=it.game.__deadline;live(it,601);press(it,"start");wait(it,90);assert.equal(q.fight.ticks,601);assert.equal(warnings(it).length,0);press(it,"start");assert.equal(q.fight.ticks,599);assert.equal(warnings(it).length,1);
 q.fight.hitstop=6;wait(it,6);assert.equal(q.fight.ticks,599);assert.equal(warnings(it).length,1);shot(it,"frozen-pulse");assert(clockFrames(it).length);tick(it);assert.equal(q.fight.ticks,598);wait(it,598);assert.deepEqual(warnings(it).map(e=>e.ticks),[600,180,120,60]);it.game.destroy();
});
check("practice and round preparations have no urgency effects",()=>{
 const it=boot("excel","algorithm",{start:"practice"}),q=it.game.__deadline;q.fight.ticks=60;wait(it,180);assert.equal(q.fight.ticks,60);assert.equal(warnings(it).length,0);assert.equal(q.fight.phase,1);shot(it,"practice-quiet");assert.equal(clockFrames(it).length,0);it.game.destroy();
 const intro=boot(),r=intro.game.__deadline;r.fight.ticks=60;wait(intro,30);shot(intro,"intro-quiet");assert.equal(clockFrames(intro).length,0);assert.equal(warnings(intro).length,0);intro.game.destroy();
});
check("the warning renders repeatably with headroom through the native mixer",()=>{
 const it=boot(),rows=JSON.parse(JSON.stringify(it.game.__deadline.sounds.deadlineTick));it.game.destroy();const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-deadline-"));
 try{
  const binary=path.join(temp,"render");execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
  const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(binary,[],{input});assert.deepEqual(wav,execFileSync(binary,[],{input}));let peak=0,tail=0;
  for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>22094)tail=Math.max(tail,v);}assert(peak>500&&peak<12000);assert.equal(tail,0);fs.writeFileSync(path.join(out,"deadline-tick.wav"),wav);console.log("deadlineTick native peak "+peak);
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
console.log("deadline-check-final-demand: "+checks+" checks, "+resolutions+" health comparisons and "+pictures+" screens passed");
