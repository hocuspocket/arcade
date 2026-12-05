// Arena score changes follow earned round scores and the single music stream.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),A=require("../games/final-demand/assets"),C=require("./sim-common");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8");
const source=raw.replace("update: update, draw: draw,","update: update, draw: draw, __score:{fighters:function(){return P;},fight:FT,state:S,current:function(){return musicNow;},restart:startRound,start:startFight,won:roundWon},");
const out=path.join(__dirname,"final-demand-preview/final-round");fs.mkdirSync(out,{recursive:true});let checks=0;
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(stage,start="fight"){
 const it=SIM.boot({start,p1:"excel",p2:"algorithm",stage,seed:41},{text:true,sources:{[rel]:source}});it.q=it.game.__score;it.events=[];
 for(const name of ["music","musicStop","musicPause","musicResume"]){const original=it.cap.con.snd[name];it.cap.con.snd[name]=(...args)=>{it.events.push({name,args,phase:it.q.fight.phase,t:it.q.fight.pt,round:it.q.fight.round});return original(...args);};}return it;
}
function waitFor(it,predicate,limit=400){for(let t=0;t<limit&&!predicate();t++)SIM.run(it,1);assert(predicate(),"transition reached within bound");}
function freezeAi(it){for(const f of it.q.fighters())if(f.pad.ai)f.pad.ai.update=function(){};}
for(const stage of A.stages)check(stage.id+" changes only for the tied deciding round, then restores on rematch",()=>{
 const it=boot(stage.id),q=it.q;freezeAi(it);const base=A.music[stage.music],final=A.music[stage.finalMusic];assert(base&&final&&base!==final);assert.equal(q.current(),base);
 // Resolve the first two outcomes through the production round winner path.
 // Health/timing rules have separate real-pad coverage; this fixture isolates score routing.
 q.won(0,1);waitFor(it,()=>q.fight.round===2);assert.deepEqual(q.fighters().map(f=>f.wins),[1,0]);assert.equal(q.current(),base);assert.equal(it.events.filter(e=>e.name==="music").length,0);
 q.won(1,1);SIM.run(it,129);assert.equal(it.events.filter(e=>e.name==="musicStop").length,0);SIM.run(it,1);
 assert.deepEqual(it.events.filter(e=>e.name==="musicStop").map(e=>e.args),[[30]]);assert.equal(q.current(),base);SIM.run(it,30);
 assert.equal(q.fight.round,3);assert.equal(q.fight.phase,0);assert.equal(q.current(),final);assert.deepEqual(q.fighters().map(f=>f.wins),[1,1]);
 assert.deepEqual(it.events.filter(e=>e.name==="music").map(e=>e.args),[[final]]);
 const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(before);it.game.draw();it.game.draw();it.cap.digest(after);assert.deepEqual(before,after);assert.equal(it.emu.rngState(),rng);
 C.snapshot(it,path.join(out,stage.id+"-final-round.png"),2);
 // A draw after 1-1 retains the current loop instead of fading and restarting it.
 q.won(-1,1);waitFor(it,()=>q.fight.round===4);assert.equal(q.current(),final);assert.equal(it.events.filter(e=>e.name==="music").length,1);assert.equal(it.events.filter(e=>e.name==="musicStop").length,1);
 // A standard rematch begins from the arena's original arrangement again.
 q.start("excel","algorithm",stage.id,1,3);assert.equal(q.current(),base);assert.equal(q.fight.round,1);assert.deepEqual(q.fighters().map(f=>f.wins),[0,0]);it.game.destroy();
});
check("pause freezes the remaining transition, while draw and mute cannot restart the score",()=>{
 const it=boot("archive"),q=it.q;freezeAi(it);q.fighters()[0].wins=1;q.won(1,1);SIM.run(it,135);const bit=1<<SIM.KEY.start;SIM.run(it,1,[bit|(bit<<16)]);assert(it.cap.stats().paused);const pt=q.fight.pt;SIM.run(it,60);assert.equal(q.fight.pt,pt);assert.equal(it.events.filter(e=>e.name==="music").length,0);
 it.game.setMuted(true);it.game.setMuted(false);it.game.draw();assert.equal(it.events.filter(e=>e.name==="music").length,0);SIM.run(it,1,[bit|(bit<<16)]);waitFor(it,()=>q.fight.round===2);assert.equal(q.current(),A.music['archive-final']);assert.equal(it.events.filter(e=>e.name==="music").length,1);it.game.destroy();
});
check("a numerical third round without a tied score keeps the base arrangement",()=>{
 const it=boot("core"),q=it.q;for(const wins of [[0,0],[1,0],[0,1]]){q.fighters().forEach((f,i)=>{f.wins=wins[i];});q.fight.round=3;q.restart();assert.equal(q.current(),A.music.core);}assert.equal(it.events.filter(e=>e.name==="music").length,0);it.game.destroy();
});
check("practice stays on the original arena score even with a score fixture",()=>{
 const it=boot("temple","practice"),q=it.q;q.fighters().forEach(f=>{f.wins=1;});q.restart();assert.equal(q.current(),A.music.temple);assert.equal(it.events.filter(e=>e.name==="music").length,0);it.game.destroy();
});
check("a real AI bout selects the arrangement at its earned tied score",()=>{
 const tape=require("./replays/final-demand.tapes").cases().find(t=>t.id==="match");
 // A dedicated seed earns a tied score; the general combat tape only promises contacts.
 const cfg=Object.assign({},tape.cfg,{seed:"2"}),it=SIM.boot(cfg,{text:true,sources:{[rel]:source}}),q=it.game.__score,events=[];let ticks=0;
 for(const name of ["music","musicStop"]){const original=it.cap.con.snd[name];it.cap.con.snd[name]=(...args)=>{events.push({name,args,round:q.fight.round,phase:q.fight.phase,t:q.fight.pt,wins:q.fighters().map(f=>f.wins)});return original(...args);};}
 SIM.run(it,40000,[],0,t=>{ticks=t+1;return it.cap.stats().round<3&&!it.cap.stats().matches;});assert.equal(it.cap.stats().round,3);assert.deepEqual(it.cap.stats().wins,[1,1]);assert.equal(it.cap.stats().matches,0);
 assert.deepEqual(events.map(e=>e.name),["musicStop","music"]);assert.deepEqual(events[0],{name:"musicStop",args:[30],round:2,phase:3,t:130,wins:[1,1]});
 assert.equal(events[1].phase,0);assert.equal(events[1].t,0);assert.equal(events[1].round,3);assert.deepEqual(events[1].args,[A.music[A.stages.find(s=>s.id===q.state.stage).finalMusic]]);
 fs.writeFileSync(path.join(out,"earned-transition.json"),JSON.stringify({cfg,ticks,events},null,2)+"\n");it.game.destroy();
 const replay=require("./replay-final-demand"),golden=require("./replays/final-demand.golden.json");replay.same(golden.cases.match,replay.simulate(tape,true),"final source match baseline",true);
});
console.log("final-round-check-final-demand: "+checks+" checks, nine arena transitions and draw/rematch/pause/practice coverage passed");
