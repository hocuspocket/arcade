// Boundary fixtures use real fighter updates, hit resolution and round routing.
// This VM-only probe does not add a production testing interface.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __cleanup:{fighters:function(){return P;},fight:FT,state:S,restart:startRound,start:startMove,land:land,hits:hits,spawn:spawnShot,shots:function(){return SHOTS;},shotTick:updateShots,effects:function(){return FXL;},grab:tryThrow},");
const out=path.join(__dirname,"final-demand-preview","round-cleanup");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0;
const mask=ks=>ks.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
function tick(it,held=[],edge=[]){SIM.run(it,1,[mask(held)|(mask(edge)<<16)]);}
function wait(it,n){SIM.run(it,n);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(p1="excel",p2="audit"){
 const it=SIM.boot({start:"fight",p1,p2,stage:"temple",level:-1,seed:31},{text:true,sources:{[rel]:source}});wait(it,110);return it;
}
function reset(it){const q=it.game.__cleanup;q.restart();wait(it,100);for(const f of q.fighters())f.wins=0;return q.fighters();}
function shot(it,name){const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(before);it.game.draw();const pix=Uint8Array.from(it.emu.fb()),pal=Uint8Array.from(it.palette());it.game.draw();it.cap.digest(after);assert.deepEqual(after,before);assert.deepEqual(Uint8Array.from(it.emu.fb()),pix);assert.deepEqual(it.palette(),pal);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function close(a,b){a.x=220*256;b.x=a.x+(a.d.width+b.d.width+2)*256;a.face=1;b.face=-1;}
function cancelled(f){assert.equal(f.mv,null);assert.equal(f.seq,null);assert.equal(f.special,null);for(const k of ["vanish","freeze","counter","armor","invul","pushV"])assert.equal(f[k],0,k+" survives decision");assert.notEqual(f.s,6);assert.notEqual(f.s,14);}
function active(q,f,mv){q.start(f,mv,null);const i=mv.seq.findIndex((v,i)=>i%3===2&&v===1);assert(i>=2);f.si=(i-2)/3;f.sk=0;f.frame=mv.seq[i-2];}
function finish(it,winner=0){const q=it.game.__cleanup,[a,b]=reset(it),w=q.fighters()[winner],l=q.fighters()[1-winner];close(a,b);w.wins=1;l.hp=1;q.start(w,w.d.moves.jab,null);q.land(l,w,w.d.moves.jab,240,150,false,false);assert.equal(q.fight.phase,4);assert.equal(w.wins,2);return [w,l];}
for(const slot of [0,1])check("deadline cancels slot "+slot+" startup before its next-tick hit",()=>{
 const it=boot(),q=it.game.__cleanup,[a,b]=q.fighters(),f=q.fighters()[slot];close(a,b);b.hp=900;q.start(f,f.d.moves.jab,null);q.fight.ticks=1;tick(it);assert.equal(q.fight.phase,3);assert.equal(q.fight.winner,0);cancelled(f);const hp=[a.hp,b.hp],hits=it.cap.stats().hits;wait(it,25);assert.deepEqual([a.hp,b.hp],hp);assert.equal(it.cap.stats().hits,hits);shot(it,"jab-slot-"+slot);it.game.destroy();
});
for(const id of ["excel","shell","nondom","algorithm"])for(const slot of [0,1])check(id+" slot "+slot+" cannot arrive after a deadline",()=>{
 const it=boot(slot?"audit":id,slot?id:"audit"),q=it.game.__cleanup,f=q.fighters()[slot],sp=f.d.specials.find(s=>s.vanish);assert(sp);q.start(f,sp,sp);for(let n=0;n<25&&!f.vanish;n++)tick(it);assert(f.vanish>0);const x=f.x;q.fight.ticks=1;tick(it);assert.equal(q.fight.phase,3);cancelled(f);assert(!q.effects().some(e=>e.k===7));shot(it,id+"-slot-"+slot);wait(it,28);assert.equal(f.x,x);assert(!q.effects().some(e=>e.k===7&&e.arrival));it.game.destroy();
});
for(const slot of [0,1])check("deadline removes slot "+slot+" travelling projectiles",()=>{
 const it=boot("excel","excel"),q=it.game.__cleanup,[a,b]=q.fighters(),f=q.fighters()[slot],sp=f.d.specials.find(s=>s.speed);a.x=60*256;b.x=420*256;q.spawn(f,sp);assert(q.shots().length);q.fight.ticks=1;tick(it);assert.equal(q.fight.phase,3);assert.equal(q.shots().length,0);wait(it,100);assert.equal(a.hp,a.maxHp);assert.equal(b.hp,b.maxHp);assert.equal(it.cap.stats().hits,0);it.game.destroy();
});
for(const slot of [0,1])check("deadline releases slot "+slot+" captive without damage",()=>{
 const it=boot(),q=it.game.__cleanup,[a,b]=q.fighters(),f=q.fighters()[slot],d=q.fighters()[1-slot];close(a,b);assert(q.grab(f,d,100,180));q.fight.ticks=1;tick(it);cancelled(f);assert.equal(f.partner,null);assert.notEqual(d.s,13);const hp=d.hp;wait(it,70);assert.equal(d.hp,hp);assert.equal(d.y,0);assert.equal(q.fight.phase,3);it.game.destroy();
});
check("air attacks keep falling while their attack is cancelled",()=>{
 const it=boot(),q=it.game.__cleanup,[a,b]=q.fighters();a.y=60*256;a.vy=-100;a.vx=180;q.start(a,a.d.moves.jumpkick,null);a.vy=-100;a.vx=180;b.hp=900;q.fight.ticks=1;tick(it);assert.equal(a.s,4);assert(a.y>0);assert(a.vy<0);assert.equal(a.vx,180);cancelled(a);shot(it,"airborne-deadline");wait(it,28);assert.equal(a.y,0);assert.equal(it.cap.stats().hits,0);it.game.destroy();
});
check("pre-jump and temporary combat flags end with the round",()=>{
 const it=boot(),q=it.game.__cleanup,[a,b]=q.fighters();tick(it,["up"]);assert.equal(a.s,3);b.freeze=10;b.counter=8;b.armor=2;b.invul=9;b.pushV=100;q.fight.ticks=1;tick(it);cancelled(a);cancelled(b);wait(it,20);assert.equal(a.y,0);it.game.destroy();
});
check("ordinary knockout keeps hit-stop and the full body fall",()=>{
 const it=boot(),q=it.game.__cleanup,[a,b]=q.fighters();close(a,b);b.hp=1;q.start(a,a.d.moves.jab,null);q.spawn(b,b.d.specials.find(s=>s.speed));q.shots()[0].x=470*256;q.land(b,a,a.d.moves.jab,240,150,false,false);const stop=q.fight.hitstop,vy=b.vy;assert(stop>0);wait(it,stop);assert.equal(b.vy,vy);tick(it);assert.equal(q.fight.phase,2);assert.equal(q.shots().length,0);cancelled(a);assert.equal(b.s,10);assert(b.y>0);shot(it,"knockout-fall");wait(it,75);assert.equal(b.s,17);assert.equal(b.y,0);assert.equal(q.fight.phase,3);assert.equal(a.wins,1);assert.equal(it.cap.stats().kos,1);it.game.destroy();
});
for(const slot of [0,1])check("deciding hit clears recovery in slot "+slot+" and preserves SETTLE UP",()=>{
 const it=boot(),q=it.game.__cleanup,[w,l]=finish(it,slot);cancelled(w);cancelled(l);assert.equal(l.s,15);assert.equal(q.fight.pt,0);assert(q.fight.hitstop>0);wait(it,q.fight.hitstop);assert.equal(q.fight.pt,0);shot(it,"settle-slot-"+slot);wait(it,30);assert.equal(q.fight.phase,4);assert.equal(l.s,15);it.game.destroy();
});
check("simultaneous ordinary attacks still trade and double KO stays a draw",()=>{
 const it=boot("excel","excel"),q=it.game.__cleanup,[a,b]=q.fighters();close(a,b);a.hp=b.hp=1;active(q,a,a.d.moves.jab);active(q,b,b.d.moves.jab);q.hits();assert.equal(a.hp,0);assert.equal(b.hp,0);assert.equal(it.cap.stats().hits,2);wait(it,q.fight.hitstop+1);assert.equal(q.fight.phase,2);assert.equal(q.fight.winner,-1);wait(it,72);assert.equal(q.fight.phase,3);assert.deepEqual([a.wins,b.wins],[0,0]);it.game.destroy();
});
check("a fresh last strike still finishes the dizzy rival",()=>{
 const it=boot(),q=it.game.__cleanup,[w,l]=finish(it);wait(it,q.fight.hitstop);tick(it,["a"],["a"]);wait(it,20);assert.equal(q.fight.phase,3);assert([10,11,17].includes(l.s));assert.equal(w.wins,2);assert.equal(it.cap.stats().hits,2);it.game.destroy();
});
check("a fresh personal Final Notice still plays and reaches results",()=>{
 const it=boot(),q=it.game.__cleanup,[w,l]=finish(it);wait(it,q.fight.hitstop);const fin=w.d.finisher,dirs={1:["down","left"],2:["down"],3:["down","right"],4:["left"],5:[],6:["right"],7:["up","left"],8:["up"],9:["up","right"]};if(fin.far){w.x=100*256;l.x=300*256;}const button=["a","b","d"][fin.button];for(let i=0;i<fin.motion.length;i++){if(i&&fin.motion[i]===fin.motion[i-1])wait(it,2);const keys=dirs[fin.motion[i]];tick(it,keys);tick(it,i===fin.motion.length-1?keys.concat(button):keys,i===fin.motion.length-1?[button]:[]);}assert.equal(q.fight.phase,5);assert.equal(it.cap.stats().finishers,1);shot(it,"fresh-final-demand");wait(it,220);assert.equal(q.fight.phase,3);wait(it,160);assert.equal(it.cap.stats().mode,11);assert.equal(it.cap.stats().matches,1);it.game.destroy();
});
for(const slot of [0,1])check("deciding projectile in slot "+slot+" clears the rival shot before it can hit",()=>{
 const it=boot("excel","excel"),q=it.game.__cleanup,[a,b]=q.fighters(),w=q.fighters()[slot],l=q.fighters()[1-slot];close(a,b);w.wins=1;l.hp=1;const sp=w.d.specials.find(s=>s.speed);q.spawn(w,sp);q.spawn(l,sp);q.shots()[0].x=l.x;q.shots()[1].x=w.x;q.shotTick();assert.equal(q.fight.phase,4);assert.equal(l.hp,0);assert.equal(w.hp,w.maxHp);assert.equal(q.shots().length,0);assert.equal(it.cap.stats().hits,1);wait(it,20);assert.equal(q.fight.phase,4);assert.equal(l.s,15);it.game.destroy();
});
check("a fresh projectile command still finishes the dizzy rival",()=>{
 const it=boot(),q=it.game.__cleanup,[w,l]=finish(it);wait(it,q.fight.hitstop);tick(it,["left"]);tick(it,["right","d"],["d"]);wait(it,40);assert.equal(it.cap.stats().specials,1);assert.equal(q.fight.phase,3);assert.equal(l.hp,0);assert.equal(it.cap.stats().hits,2);it.game.destroy();
});
check("a fresh throw completes during SETTLE UP and an expiring hold releases safely",()=>{
 const it=boot(),q=it.game.__cleanup;for(const expire of [false,true]){const [w,l]=finish(it);wait(it,q.fight.hitstop);wait(it,l.throwInvul);tick(it,["right","d"],["d"]);assert.equal(w.s,14);assert.equal(l.s,13);if(expire)q.fight.pt=149;wait(it,40);assert.equal(q.fight.phase,3);assert.equal(w.partner,null);assert.notEqual(l.s,13);assert.equal(l.hp,0);}it.game.destroy();
});
check("an unfinished new teleport is cancelled when SETTLE UP expires",()=>{
 const it=boot(),q=it.game.__cleanup,[w,l]=finish(it);wait(it,q.fight.hitstop);const sp=w.d.specials.find(s=>s.vanish);q.start(w,sp,sp);tick(it);assert(w.vanish>0);const x=w.x;q.fight.pt=149;tick(it);assert.equal(q.fight.phase,3);cancelled(w);wait(it,25);assert.equal(w.x,x);assert.equal(l.hp,0);it.game.destroy();
});
check("noncombat phases reject stale melee and shot contacts",()=>{
 const it=boot(),q=it.game.__cleanup;for(const phase of [0,2,3,5,6]){const [a,b]=reset(it);close(a,b);active(q,a,a.d.moves.jab);q.spawn(a,a.d.specials.find(s=>s.speed));q.shots()[0].x=b.x;q.fight.phase=phase;q.hits();q.shotTick();assert.equal(b.hp,b.maxHp,"phase "+phase);assert.equal(it.cap.stats().hits,0);}it.game.destroy();
});
console.log("cleanup-check-final-demand: "+checks+" checks and "+pictures+" screens passed");
