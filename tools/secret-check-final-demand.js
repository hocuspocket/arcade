// Witness qualification, campaign continuity, save migration and real pad routes.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __witness:{state:S,fight:FT,train:TRAIN,fighters:function(){return P;},round:roundWon,match:matchOver,go:go,ai:aiPad},");
const out=path.join(__dirname,"final-demand-preview/secret");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0;
const mask=ks=>ks.reduce((m,k)=>m|1<<SIM.KEY[k],0);
function tick(it,held=[],edge=[]){SIM.run(it,1,[mask(held)|(mask(edge)<<16)]);}
function wait(it,n,held=[]){SIM.run(it,n,Array(n).fill(mask(held)));}
function press(it,k){tick(it,[k],[k]);tick(it);}
function legacy(bits=0){const b=new Uint8Array(256);b[0]=75;b[1]=1;b[2]=5;b[5]=8;b[10]=21;b[11]=bits;return b;}
function boot(cfg={start:"bonus",p1:"excel",seed:41},save){
 const it=SIM.boot(cfg,{text:true,save,sources:{[rel]:source}});it.q=it.game.__witness;it.writes=[];it.words=[];
 const write=it.cap.con.save.write;it.cap.con.save.write=b=>{it.writes.push(Uint8Array.from(b));write(b);};
 const g=it.cap.con.gfx,glyphs=it.ctx.window.ROM.font.glyphs;
 for(const key of ["text","textC","textR"]){const old=g[key];g[key]=(s,x,y,c,scale)=>{const sc=scale||1,w=(s.length*6-1)*sc,left=key==="textC"?x-(w>>1):key==="textR"?x-w:x;assert(left>=0&&left+w<=320&&y>=0&&y+7*sc<=240,s+" leaves the display");for(const ch of s.toUpperCase())assert(glyphs[ch],"missing glyph "+ch);it.words.push(s);old(s,x,y,c,scale);};}
 return it;
}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),writes=it.writes.length;const n=it.cap.digest(a);assert(n<=256);it.words=[];it.game.draw();const pixels=Uint8Array.from(it.emu.fb());it.game.draw();assert.equal(it.cap.digest(b),n);assert.deepEqual(a,b);assert.deepEqual(it.emu.fb(),pixels);assert.equal(it.emu.rngState(),rng);assert.equal(it.writes.length,writes);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function decide(it,w){it.q.fight.winner=w;it.q.fighters()[w].wins=2;it.q.match(w);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function offer(it){it.q.state.cleanAudits=3;wait(it,30);press(it,"b");assert.equal(it.cap.stats().mode,13);}
function accept(it){wait(it,30);press(it,"a");assert.equal(it.cap.stats().mode,3);wait(it,24);press(it,"start");assert.equal(it.cap.stats().mode,4);assert.equal(it.cap.stats().cpuLevel,5);assert.equal(it.cap.stats().p2,"redacted");assert.equal(it.cap.stats().setup.stage,"archive");}
function chooseRival(it,id){press(it,"a");const index=A.fighters.findIndex(f=>f.id===id);for(let i=0;i<9&&it.cap.stats().setup.cursors[1]!==index;i++)press(it,"right");assert.equal(it.cap.stats().setup.cursors[1],index);}
check("old saves keep every progress byte and the witness starts sealed",()=>{
 const b=legacy(),it=boot({start:"select"},b);assert.deepEqual(it.cap.stats().save,{best:[5,0,0,8,0,0,0,0],fin:21});assert.equal(it.writes.length,0);press(it,"a");const visited=[];for(let i=0;i<8;i++){visited.push(it.cap.stats().setup.cursors[1]);shot(it,"locked-"+i);press(it,"right");}assert.equal(new Set(visited).size,8);assert(!visited.includes(8));assert.equal(it.cap.stats().setup.cursors[1],1);assert.equal(it.writes.length,0);it.game.destroy();
});
check("only full-health arcade KO rounds count and the count stops at three",()=>{
 const variants=[{winner:1},{reason:1},{perfect:false},{god:true},{cheated:true},{kind:1},{kind:2},{battle:true}];
 for(const v of variants){const it=boot({start:"ladder",p1:"excel"});acceptRoundStart(it);const q=it.q;q.state.kind=v.kind===undefined?0:v.kind;q.state.god=!!v.god;q.state.secretCheated=!!v.cheated;q.state.secretBattle=!!v.battle;q.fighters()[0].perfect=v.perfect!==false;q.round(v.winner||0,v.reason||0);assert.equal(q.state.cleanAudits,0,JSON.stringify(v));it.game.destroy();}
 const it=boot({start:"ladder",p1:"excel"});acceptRoundStart(it);for(let i=0;i<5;i++){it.q.fighters()[0].wins=0;it.q.round(0,0);}assert.equal(it.q.state.cleanAudits,3);it.game.destroy();
});
function acceptRoundStart(it){wait(it,24);press(it,"start");assert.equal(it.cap.stats().mode,4);wait(it,110);}
check("both checkpoints offer once, require three clean rounds and remain optional",()=>{
 for(const rung of [3,6])for(const clean of [2,3]){const it=boot({start:"bonus",tier:rung===6?1:0});it.q.state.cleanAudits=clean;wait(it,30);const before=it.cap.stats();press(it,"b");assert.equal(it.cap.stats().mode,clean===3?13:5);assert.equal(it.cap.stats().rung,rung);assert.equal(it.cap.stats().arcade.appeals,before.arcade.appeals);if(clean===3){wait(it,2000);shot(it,"offer-"+rung);assert.equal(it.cap.stats().mode,13);press(it,"b");assert.equal(it.cap.stats().mode,5);it.q.state.rung=6;it.q.go(12);wait(it,30);press(it,"b");assert.equal(it.cap.stats().mode,5);assert.equal(it.writes.length,0);}it.game.destroy();}
 for(const flag of ["appealed","secretCheated","god"]){const it=boot();it.q.state.cleanAudits=3;it.q.state[flag]=true;wait(it,30);press(it,"b");assert.equal(it.cap.stats().mode,5,flag);it.game.destroy();}
 const wrong=boot();wrong.q.state.cleanAudits=3;wrong.q.state.rung=4;wait(wrong,30);press(wrong,"b");assert.equal(wrong.cap.stats().mode,5);wrong.game.destroy();
});
check("the offer requires a fresh choice and the witness file fits both pages",()=>{
 const it=boot();it.q.state.cleanAudits=3;wait(it,30);tick(it,["b"],["b"]);wait(it,90,["b"]);tick(it,["b","a"],["a"]);assert.equal(it.cap.stats().mode,13);tick(it);press(it,"c");assert.equal(it.cap.stats().dossier,0);shot(it,"dossier");press(it,"right");shot(it,"counters");for(const m of A.fighters[8].specials)assert(it.words.includes(A.story.fighters.redacted.counters[m.id]));press(it,"b");assert.equal(it.cap.stats().dossier,-1);assert.equal(it.cap.stats().mode,13);it.game.destroy();
});
check("spending an appeal stays disqualifying after earning a replacement",()=>{
 const it=boot({start:"continue",p1:"excel",rung:2,appeals:3});it.q.state.cleanAudits=3;wait(it,30);press(it,"a");assert(it.q.state.appealed);it.q.state.rung=3;it.q.go(12);wait(it,30);
 for(let n=0;n<3;n++){tick(it,["a"],["a"]);while(it.cap.stats().bonus.power<68-n*7)tick(it,["a"]);tick(it);wait(it,21);}assert.equal(it.cap.stats().arcade.appeals,3);press(it,"b");assert.equal(it.cap.stats().mode,5);assert(it.q.state.appealed);it.game.destroy();
});
for(const winner of [0,1])check("secret "+(winner?"loss":"win")+" reveals the rival without consuming campaign progress",()=>{
 const b=legacy(),it=boot(undefined,b);offer(it);const before=it.cap.stats(),order=it.q.state.order.slice();accept(it);decide(it,winner);assert.equal(it.cap.stats().mode,13);assert.equal(it.cap.stats().secret.outcome,winner?2:1);shot(it,"result-"+winner);
 const after=it.cap.stats();assert.equal(after.rung,before.rung);assert.deepEqual(after.arcade,before.arcade);assert.deepEqual(it.q.state.order,order);assert.deepEqual(after.save.best,before.save.best);assert.equal(after.save.fin,before.save.fin);assert.equal(after.save.secret,winner?1:3);assert.equal(it.writes.length,1);const saved=it.writes[0];assert.deepEqual(saved.slice(0,11),b.slice(0,11));assert.equal(saved[11],winner?1:3);
 tick(it,["a"],["a"]);wait(it,90,["a"]);assert.equal(it.cap.stats().mode,13);tick(it);press(it,"a");assert.equal(it.cap.stats().mode,5);wait(it,31);press(it,"a");assert.equal(it.cap.stats().setup.p2,order[3]);assert.equal(it.cap.stats().rung,3);assert.equal(it.cap.stats().arcade.appeals,3);assert(!it.q.state.secretBattle);it.game.destroy();
 const fresh=boot({start:"select"},saved);chooseRival(fresh,"redacted");shot(fresh,"unlocked-"+winner);assert.equal(fresh.cap.stats().secret.revealed,true);press(fresh,"up");assert.equal(fresh.cap.stats().setup.cursors[1],5);press(fresh,"down");assert.equal(fresh.cap.stats().setup.cursors[1],8);press(fresh,"a");assert.equal(fresh.cap.stats().mode,10);assert.equal(fresh.cap.stats().setup.stage,"archive");shot(fresh,"archive-setup-"+winner);fresh.game.destroy();
});
check("practice cycling includes the revealed rival and uses the archive",()=>{
 for(const bits of [0,1]){const it=boot({start:"practice",p1:"excel",p2:"algorithm"},legacy(bits));press(it,"start");press(it,"down");press(it,"right");assert.equal(it.cap.stats().p2,bits?"redacted":"excel");assert.equal(it.cap.stats().setup.stage,bits?"archive":"temple");assert(it.cap.stats().paused);shot(it,"lab-"+bits);assert.equal(it.writes.length,0);it.game.destroy();}
});
check("developer previews and assisted fights never record an unlock",()=>{
 const preview=boot({start:"secret"});accept(preview);decide(preview,0);assert.equal(preview.writes.length,0);shot(preview,"preview-result");preview.game.destroy();
 const assisted=boot();offer(assisted);accept(assisted);assisted.game.key({key:"g"});assisted.game.key({key:"g"});decide(assisted,0);assert.equal(assisted.writes.length,0);assert(assisted.cap.stats().secret.assisted);assisted.game.destroy();
 const versus=boot({start:"fight",p1:"excel",p2:"redacted"});decide(versus,0);assert.equal(versus.writes.length,0);assert.equal(versus.cap.stats().mode,11);versus.game.destroy();
});
check("new runs clear qualification while retaining the revealed file",()=>{
 const it=boot({start:"select"},legacy(3));it.q.state.kind=0;it.q.state.cleanAudits=3;it.q.state.appealed=true;it.q.state.secretOffered=true;it.q.state.secretBattle=true;it.q.state.secretCheated=true;press(it,"a");assert.equal(it.cap.stats().mode,9);const s=it.cap.stats().secret;assert.equal(s.clean,0);assert(!s.appealed&&!s.offered&&!s.battle&&!s.assisted);assert(s.revealed&&s.resolved);assert.equal(it.cap.stats().save.secret,3);it.game.destroy();
 const old=legacy(254),normalized=boot({start:"select"},old);assert.equal(normalized.cap.stats().save.secret,3);assert.equal(normalized.writes.length,0);normalized.game.destroy();
});
function projectile(it){const face=it.q.fighters()[0].face,back=face>0?"left":"right",forward=face>0?"right":"left";wait(it,3,[back]);wait(it,2,[forward]);tick(it,[forward,"d"],["d"]);wait(it,60);}
check("real pad damage earns an offer, resolves it and resumes the same ladder",()=>{
 const it=boot({start:"ladder",p1:"excel",seed:41}),q=it.q;let budget=0;
 // Idle rivals isolate qualification from AI difficulty. Health, damage, rounds,
 // checkpoint state and unlock flags all change through the actual game rules.
 while(it.cap.stats().mode!==12&&budget++<450){const mode=it.cap.stats().mode;if(mode===3){wait(it,24);press(it,"a");}else if(mode===5){wait(it,31);press(it,"a");}else if(mode===4){q.fighters()[1].pad=q.ai(-1);if(q.fight.phase===1)projectile(it);else wait(it,30);}else throw Error("unexpected route mode "+mode);}
 assert(budget<450);assert.equal(q.state.rung,3);assert.equal(q.state.cleanAudits,3);assert.equal(it.cap.stats().rounds,6);assert.equal(it.cap.stats().save.best[0],3);assert.equal(it.cap.stats().arcade.appeals,3);const order=q.state.order.slice();wait(it,30);press(it,"b");assert.equal(it.cap.stats().mode,13);shot(it,"earned-offer");accept(it);
 for(let i=0;it.cap.stats().mode===4&&i<250;i++){q.fighters()[1].pad=q.ai(-1);if(q.fight.phase===1)projectile(it);else wait(it,30);}
 assert.equal(it.cap.stats().mode,13);assert.equal(it.cap.stats().secret.outcome,1);assert.equal(it.cap.stats().save.secret,3);assert.equal(it.cap.stats().save.best[0],3);assert.equal(it.cap.stats().rung,3);assert.equal(it.cap.stats().arcade.appeals,3);shot(it,"earned-testimony");wait(it,30);press(it,"a");wait(it,31);press(it,"a");assert.equal(it.cap.stats().setup.p2,order[3]);assert.equal(it.cap.stats().rung,3);assert.equal(it.cap.stats().matches,4);it.game.destroy();
});
check("unlocked frame timing and secret state stay within the replay buffer",()=>{
 const it=boot({start:"practice",p1:"excel",p2:"redacted"},legacy(3));it.q.train.display=4;wait(it,80);shot(it,"timing");assert(it.cap.digest(new Int32Array(256))<=256);it.game.destroy();
});
console.log("secret-check-final-demand: "+checks+" checks and "+pictures+" native screens passed");
