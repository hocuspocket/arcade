// Real jumps, airborne punches, guard choices and clearance above a grounded rival.
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets');
const rel='games/final-demand/game.js',raw=fs.readFileSync(path.join(root,rel),'utf8');
const source=raw.replace('update: update, draw: draw,','update: update, draw: draw,__airStrike:{fighters:function(){return P;},reset:resetPractice,ai:aiPad,player:playerPad,train:TRAIN,fight:FT,state:S},');
assert.notEqual(source,raw);const out=path.join(__dirname,'final-demand-preview/air-strikes');fs.mkdirSync(out,{recursive:true});
let checks=0,contacts=0,pictures=0;const rows=[];
function tick(it,held=[],edge=[]){const mask=xs=>xs.reduce((n,k)=>n|1<<SIM.KEY[k],0);C.feed(it.input,mask(held)|(mask(edge)<<16));it.game.update();}
function wait(it,n){for(let t=0;t<n;t++)tick(it);}
function boot(id,victim='excel',slot=0,sources={}){
 const it=SIM.boot({start:'practice',p1:slot?victim:id,p2:slot?id:victim,stage:'temple',seed:31},{text:true,sources:{...sources,[rel]:source}});
 it.q=it.game.__airStrike;it.slot=slot;it.q.train.dummy=0;it.q.train.display=0;return it;
}
function place(it,face=1,guard=null,gap=null){
 it.q.reset();[it.a,it.d]=[it.q.fighters()[it.slot],it.q.fighters()[1-it.slot]];it.a.pad=it.q.player();it.d.pad=it.q.ai(-1);
 it.a.x=(face>0?180:300)*256;it.d.x=it.a.x+face*(gap===null?it.a.d.width+it.d.d.width:gap)*256;it.a.face=face;it.d.face=-face;
 if(guard){it.d.pad.holdBlock=1;if(guard==='low')it.d.pad.holdDir=2;}wait(it,8);
}
function jumpPunch(it,delay=7){tick(it,['up']);for(let t=1;t<delay;t++)tick(it);assert.equal(it.a.s,4);assert(it.a.y>0);tick(it,['a'],['a']);assert.equal(it.a.mv,it.a.d.moves.jumppunch);}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();const pixels=Buffer.from(it.emu.fb());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.equal(it.emu.rngState(),rng);assert.deepEqual(pixels,Buffer.from(it.emu.fb()));C.snapshot(it,path.join(out,name+'.png'),3);pictures++;}
function check(name,fn){fn();checks++;console.log('ok '+name);}
function clearances(sources={}){
 const results=[];
 for(const id of ['bailiff','hodl','nondom'])for(const slot of [0,1]){const it=boot(id,'excel',slot,sources);try{for(const face of [1,-1]){
  place(it,face);jumpPunch(it,11);const firstHeight=it.a.y/256;assert.equal(it.d.hp,it.d.maxHp,id+' cannot strike with its head, knee or coat below an elevated hand');
  wait(it,10);assert.equal(it.d.hp,it.d.maxHp,id+' keeps clearing the standing rival near the jump apex');
  wait(it,60);assert.equal(it.d.maxHp-it.d.hp,70,'the descending hand eventually reaches the rival');assert.equal(it.a.y,0);assert.notEqual(it.a.mv,it.a.d.moves.jumppunch,'landing clears the airborne attack');
  results.push({id,slot,face,firstHeight,earlyDamage:0,landingDamage:70});
 }}finally{it.game.destroy();}}
 return results;
}
function main(){
 for(const id of ['bailiff','hodl','nondom'])for(const victim of A.fighters)check(id+' airborne hand reaches '+victim.id+' in both slots and facings',()=>{
  for(const slot of [0,1]){const it=boot(id,victim.id,slot);try{for(const face of [1,-1]){place(it,face);jumpPunch(it);if(victim.id==='excel')shot(it,id+'-strike-'+slot+'-'+face);wait(it,75);assert.equal(it.d.maxHp-it.d.hp,70);contacts++;rows.push({id,victim:victim.id,slot,face,damage:70});}}finally{it.game.destroy();}}
 });
 for(const id of ['bailiff','hodl','nondom'])check(id+' overhead is blocked standing and beats a low guard',()=>{
  const it=boot(id);try{for(const face of [1,-1])for(const guard of ['high','low']){place(it,face,guard);const blocks=it.cap.stats().blocks;jumpPunch(it);wait(it,75);assert.equal(it.d.maxHp-it.d.hp,guard==='high'?0:70);assert.equal(it.cap.stats().blocks-blocks,guard==='high'?1:0);contacts++;shot(it,id+'-'+guard+'-guard-'+face);}}finally{it.game.destroy();}
 });
 const clearance=clearances();checks+=clearance.length;contacts+=clearance.length;console.log('ok '+clearance.length+' real jump clearances and descending contacts');
 for(const id of ['bailiff','hodl','nondom'])check(id+' airborne whiff pauses, lands and resets cleanly',()=>{
  const it=boot(id);try{place(it,1,null,180);jumpPunch(it,11);tick(it,['start'],['start']);assert(it.q.state.paused);const before=[it.a.x,it.a.y,it.a.s,it.a.frame,it.q.fight.hitstop];wait(it,30);assert.deepEqual([it.a.x,it.a.y,it.a.s,it.a.frame,it.q.fight.hitstop],before);shot(it,id+'-paused-air');tick(it,['start'],['start']);wait(it,80);assert.equal(it.a.y,0);assert.equal(it.d.hp,it.d.maxHp);tick(it,['select'],['select']);assert(it.q.fighters().every(f=>f.hp===f.maxHp&&f.s===0));}finally{it.game.destroy();}
 });
 const result={checks,contacts,pictures,rows,clearance};fs.writeFileSync(path.join(out,'focused-validation.json'),JSON.stringify(result,null,2)+'\n');console.log('air-strike-check-final-demand: '+checks+' checks, '+contacts+' contacts and '+pictures+' pure screens passed');
}
if(require.main===module)main();module.exports={clearances};
