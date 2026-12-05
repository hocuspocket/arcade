// Shell's head and body reactions must remain readable through real combat.
'use strict';
const fs=require('fs'),assert=require('assert'),path=require('path'),SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets');
const rel='games/final-demand/game.js',raw=fs.readFileSync(path.join(__dirname,'..',rel),'utf8'),source=raw.replace('update: update, draw: draw,','update: update, draw: draw,__recoil:{fighters:function(){return P;},reset:resetPractice,ai:aiPad,player:playerPad,fight:FT,train:TRAIN},'),out=path.join(__dirname,'final-demand-preview/shell-recoil');fs.mkdirSync(out,{recursive:true});
let checks=0,pictures=0,chains=0;const mask=ks=>ks.reduce((m,k)=>m|1<<SIM.KEY[k],0),tick=(it,h=[],e=[])=>{C.feed(it.input,mask(h)|(mask(e)<<16));it.game.update();},wait=(it,n,h=[])=>{for(let t=0;t<n;t++)tick(it,h);};
function boot(slot=1,face=1,attacker='excel'){
 const it=SIM.boot({start:'practice',p1:slot?attacker:'shell',p2:slot?'shell':attacker,stage:'abyss',seed:31},{text:true,sources:{[rel]:source}});it.q=it.game.__recoil;it.q.reset();it.q.train.display=0;it.d=it.q.fighters()[slot];it.a=it.q.fighters()[1-slot];it.a.pad=it.q.player();it.d.pad=it.q.ai(-1);
 // Global practice controls remain on pad one while pad two attacks.
 it.q.fighters()[0].pad.startInput=true;it.q.fighters()[0].pad.select=it.q.player().select;
 it.a.x=240*256;it.d.x=it.a.x+face*(it.a.d.width+it.d.d.width+4)*256;it.a.face=face;it.d.face=-face;wait(it,12);return it;
}
function check(name,fn){fn();checks++;console.log('ok '+name);}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();const px=Buffer.from(it.emu.fb()),pal=Buffer.from(it.palette());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.equal(it.emu.rngState(),rng);assert.deepEqual(Buffer.from(it.emu.fb()),px);assert.deepEqual(Buffer.from(it.palette()),pal);C.snapshot(it,path.join(out,name+'.png'),3);pictures++;}
function hit(it,body=false,key='a'){tick(it,body?['down',key]:[key],[key]);for(let t=0;t<30&&it.d.hp===it.d.maxHp;t++)tick(it,body?['down']:[]);assert(it.d.hp<it.d.maxHp,'real attack connected');}
for(const slot of [0,1])for(const face of [1,-1])for(const body of [false,true])check((body?'body':'head')+' recoil in slot '+slot+', facing '+face,()=>{
 const it=boot(slot,face);hit(it,body);assert.equal(A.frames[it.d.frame],body?'hitbody':'hithigh');assert.equal(it.d.maxHp-it.d.hp,body?35:40);assert.equal(it.d.s,9);assert.equal(it.cap.stats().hits,1);
 const state=()=>[it.d.x,it.d.y,it.d.frame,it.d.stun,it.d.hp],frozen=state(),stop=it.q.fight.hitstop;assert(stop>0);wait(it,stop);assert.deepEqual(state(),frozen);wait(it,4);shot(it,(body?'body':'head')+'-'+slot+'-'+face);
 tick(it,['start'],['start']);const paused=state();assert(it.cap.stats().paused);wait(it,25);assert.deepEqual(state(),paused);tick(it,['start'],['start']);wait(it,50);assert.equal(it.d.s,0);assert.equal(it.cap.stats().hits,1);
 tick(it,['select'],['select']);const reset=it.q.fighters()[slot];assert.equal(reset.hp,reset.maxHp);assert.equal(reset.s,0);it.game.destroy();
});
check('every playable one-two still connects with the recoiling Shell in both facings',()=>{
 for(const f of A.fighters.filter(f=>f.playable))for(const face of [1,-1]){const it=boot(1,face,f.id);tick(it,['a'],['a']);wait(it,6);tick(it,['a'],['a']);for(let t=0;t<40&&it.cap.stats().hits<2;t++)tick(it);assert.equal(it.cap.stats().hits,2,f.id+' follow-up');assert.equal(it.d.maxHp-it.d.hp,it.a.d.moves.jab.dmg+it.a.d.moves.cross.dmg);assert.equal(it.d.combo,2);chains++;it.game.destroy();}
});
check('guard retains the defensive pose and receives no ordinary chip',()=>{
 for(const face of [1,-1])for(const body of [false,true]){const it=boot(1,face);it.d.pad.holdBlock=1;if(body)it.d.pad.holdDir=2;wait(it,8);tick(it,body?['down','a']:['a'],['a']);wait(it,15);assert.equal(it.cap.stats().hits,0);assert.equal(it.cap.stats().blocks,1);assert.equal(it.d.hp,it.d.maxHp);assert(!['hithigh','hitbody'].includes(A.frames[it.d.frame]));it.game.destroy();}
});
check('uppercuts retain their airborne knockdown reactions',()=>{
 for(const face of [1,-1]){const it=boot(1,face);
 hit(it,true,'d');assert.equal(it.d.maxHp-it.d.hp,150);assert.equal(it.d.s,10);assert(!['hithigh','hitbody'].includes(A.frames[it.d.frame]));shot(it,'uppercut-'+face);wait(it,120);assert.equal(it.d.y,0);assert.equal(it.d.s,0);it.game.destroy();}
});
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({checks,pictures,chains,slots:2,facings:2},null,2)+'\n');console.log('recoil-check-final-demand: '+checks+' checks, '+chains+' real chains and '+pictures+' render-pure screens passed');
