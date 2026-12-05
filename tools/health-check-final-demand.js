// Damage stays readable through contact, chained hits and frozen combat clocks.
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets');
const root=path.resolve(__dirname,'..'),rel='games/final-demand/game.js',raw=fs.readFileSync(path.join(root,rel),'utf8'),source=raw.replace('update: update, draw: draw,','update: update, draw: draw,__health:{fighters:function(){return P;},fight:FT,state:S,train:TRAIN,reset:resetPractice,place:placeFighters,player:playerPad,ai:aiPad},');
const out=path.join(__dirname,'final-demand-preview/health-feedback');fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,contacts=0;
const mask=keys=>keys.reduce((n,k)=>n|1<<SIM.KEY[k],0),tick=(it,keys=[],edges=[])=>SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]),wait=(it,n)=>SIM.run(it,n,[]);
function check(name,fn){fn();checks++;console.log('ok '+name);}
function boot(victim='audit',slot=1,face=1,kind='practice'){
 const it=SIM.boot({start:kind,p1:slot?'excel':victim,p2:slot?victim:'excel',stage:'temple',seed:31,level:0},{text:true,sources:{[rel]:source}});it.q=it.game.__health;if(kind==='practice')it.q.reset();else wait(it,110);
 const f=it.q.fighters();it.a=f[1-slot];it.d=f[slot];it.a.pad=it.q.player();it.d.pad=it.q.ai(-1);it.a.x=(face>0?180:300)*256;it.d.x=it.a.x+face*(it.a.d.width+it.d.d.width+4)*256;it.a.face=face;it.d.face=-face;it.q.train.display=0;wait(it,12);return it;
}
function hit(it,key='d',guard=false){if(guard)it.d.pad.holdBlock=1;const before=it.d.hp;tick(it,[key],[key]);for(let t=0;t<60&&it.d.hp===before;t++)tick(it);assert(it.d.hp<before,'real input causes damage');assert.equal(it.d.healthSeen,it.d.hp);assert.equal(it.d.healthHold,24);contacts++;return before-it.d.hp;}
function capture(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),trail=[it.d.shownHp,it.d.healthHold,it.d.healthSeen];it.cap.digest(a);it.game.draw();const fb=Buffer.from(it.emu.fb()),pal=Buffer.from(it.palette());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.deepEqual(Buffer.from(it.emu.fb()),fb);assert.deepEqual(Buffer.from(it.palette()),pal);assert.equal(it.emu.rngState(),rng);assert.deepEqual([it.d.shownHp,it.d.healthHold,it.d.healthSeen],trail);C.snapshot(it,path.join(out,name+'.png'),3);pictures++;}
for(const def of A.fighters)check(def.id+' shows actual remaining health with an attached loss trail in both slots',()=>{
 for(const slot of [0,1]){const it=boot(def.id,slot,slot?-1:1),before=it.d.hp;hit(it);assert.equal(it.d.shownHp,before);it.game.draw();const fb=it.emu.fb(),cw=Math.floor(it.d.hp*132/it.d.maxHp),start=slot?312-cw:8;for(let x=start;x<start+cw;x++)assert.equal(fb[12*320+x],A.ui.barHp);const edge=slot?180:139;assert.equal(fb[12*320+edge],A.ui.white);capture(it,def.id+'-slot-'+slot);it.game.destroy();}
});
check('hit-stop and pause hold the loss, then it drains without changing actual health',()=>{
 const it=boot();hit(it,'a');const hp=it.d.hp,full=it.d.shownHp,stop=it.q.fight.hitstop;wait(it,stop);assert.equal(it.d.healthHold,24);tick(it,['start'],['start']);wait(it,40);assert(it.q.state.paused);assert.equal(it.d.healthHold,24);assert.equal(it.d.shownHp,full);capture(it,'paused');tick(it,['start'],['start']);wait(it,23);assert.equal(it.d.healthHold,0);assert.equal(it.d.shownHp,full);tick(it);assert.equal(it.d.shownHp,full-8);wait(it,20);assert.equal(it.d.shownHp,hp);assert.equal(it.d.hp,hp);it.game.destroy();
});
check('a real jab chain extends the hold and keeps the combined loss visible',()=>{
 const it=boot();hit(it,'a');const hp=it.d.hp;tick(it,['a'],['a']);for(let t=0;t<40&&it.d.hp===hp;t++)tick(it);assert(it.d.hp<hp);assert.equal(it.d.combo,2);assert.equal(it.d.healthHold,24);assert.equal(it.d.shownHp,it.d.maxHp);capture(it,'one-two');it.game.destroy();
});
check('guard chip keeps its real gold endpoint and expires cleanly',()=>{
 const it=boot();it.d.pad.holdBlock=1;tick(it,['d'],['d']);wait(it,40);assert.equal(it.cap.stats().blocks,1);assert.equal(it.d.hp,it.d.maxHp);assert.equal(it.d.healthHold,0);tick(it,['left']);tick(it,['right','d'],['d']);for(let t=0;t<60&&it.d.hp===it.d.maxHp;t++)tick(it);assert.equal(it.d.maxHp-it.d.hp,13);assert.equal(it.cap.stats().blocks,2);assert.equal(it.cap.stats().hits,0);assert.equal(it.d.healthHold,24);assert.equal(it.d.shownHp,it.d.maxHp);contacts++;capture(it,'guard-chip');wait(it,70);assert.equal(it.d.shownHp,it.d.hp);assert.equal(it.d.healthHold,0);it.game.destroy();
});
check('practice replenishment and a manual reset clear the old loss',()=>{
 const it=boot();hit(it,'a');wait(it,35);it.d.hp=1;tick(it);wait(it,12);it.a.x=it.d.x-(it.a.d.width+it.d.d.width+4)*256;tick(it,['a'],['a']);for(let t=0;t<50&&it.d.hp!==it.d.maxHp;t++)tick(it);assert.equal(it.d.hp,it.d.maxHp);assert.equal(it.d.shownHp,it.d.maxHp);assert.equal(it.d.healthHold,0);tick(it,['select'],['select']);for(const f of it.q.fighters()){assert.equal(f.hp,f.maxHp);assert.equal(f.shownHp,f.maxHp);assert.equal(f.healthSeen,f.maxHp);assert.equal(f.healthHold,0);}it.q.train.drill=1;it.q.reset();const victim=it.q.fighters()[1];assert.equal(victim.hp,0);assert.equal(victim.shownHp,0);assert.equal(victim.healthHold,0);assert.equal(victim.healthSeen,0);it.game.destroy();
});
check('a knockout empties the gold bar immediately, and the next round clears the trail',()=>{
 const it=boot('audit',1,1,'fight');it.d.hp=40;tick(it);wait(it,170);hit(it,'a');assert.equal(it.d.hp,0);assert.equal(it.d.shownHp,40);capture(it,'knockout');wait(it,100);assert.equal(it.d.shownHp,0);for(let t=0;t<400&&it.q.fight.round<2;t++)tick(it);assert.equal(it.q.fight.round,2);for(const f of it.q.fighters()){assert.equal(f.hp,f.maxHp);assert.equal(f.shownHp,f.maxHp);assert.equal(f.healthHold,0);assert.equal(f.healthSeen,f.maxHp);}it.game.destroy();
});
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({checks,contacts,pictures},null,2)+'\n');console.log('health-check-final-demand: '+checks+' checks, '+contacts+' real damaging contacts and '+pictures+' render-pure screens passed');
