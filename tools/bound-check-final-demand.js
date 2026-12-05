// The Bailiff, Non-Dom and Shell each tuck once and descend feet-down through real pad input.
'use strict';
const fs=require('fs'),assert=require('assert'),path=require('path'),SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets');
const rel='games/final-demand/game.js',source=fs.readFileSync(path.join(__dirname,'..',rel),'utf8').replace('update: update, draw: draw,','update: update, draw: draw,__roll:{fighters:function(){return P;},reset:resetPractice,ai:aiPad,player:playerPad,fight:FT,train:TRAIN},');
const totals={checks:0,pictures:0,jumps:0};
for(const id of ['bailiff','nondom','shell']){
const out=path.join(__dirname,'final-demand-preview/'+(id==='bailiff'?'bailiff-bound':id==='nondom'?'nondom-flight':'shell-hop'));fs.mkdirSync(out,{recursive:true});
let checks=0,pictures=0,jumps=0;
const mask=keys=>keys.reduce((m,k)=>m|1<<SIM.KEY[k],0),tick=(it,h=[],e=[])=>{C.feed(it.input,mask(h)|(mask(e)<<16));it.game.update();},wait=(it,n)=>{for(let t=0;t<n;t++)tick(it);};
function boot(slot=0,face=1){const it=SIM.boot({start:'practice',p1:slot?'excel':id,p2:slot?id:'excel',stage:'temple',seed:31},{text:true,sources:{[rel]:source}});it.q=it.game.__roll;it.q.reset();it.q.train.display=0;[it.a,it.d]=[it.q.fighters()[slot],it.q.fighters()[1-slot]];it.a.pad=it.q.player();it.d.pad=it.q.ai(-1);it.a.x=240*256;it.d.x=(240+face*180)*256;it.a.face=face;it.d.face=-face;wait(it,12);return it;}
function check(name,fn){fn();checks++;console.log('ok '+id+': '+name);}
function capture(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();const pixels=Buffer.from(it.emu.fb());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.equal(it.emu.rngState(),rng);assert.deepEqual(Buffer.from(it.emu.fb()),pixels);C.snapshot(it,path.join(out,name+'.png'),3);pictures++;}
for(const slot of [0,1])for(const face of [1,-1])check('slot '+slot+', facing '+face+' follows physical jump direction and unfolds feet-down',()=>{
 for(const dir of [-1,0,1]){const it=boot(slot,face),seen=[],start=it.a.x;tick(it,['up',...(dir<0?['left']:dir>0?['right']:[])]);for(let t=0;t<8&&it.a.s!==4;t++)tick(it);assert.equal(it.a.s,4);assert.equal(it.a.vx,dir*it.a.d.jumpX);for(let t=0;t<70&&it.a.s===4;t++){const name=A.frames[it.a.frame];if(seen.at(-1)!==name){seen.push(name);if(dir===face&&name!=='jumpup')capture(it,'roll-'+slot+'-'+face+'-'+name);}tick(it);}assert.deepEqual(seen,['jumpup','flip1','flip2']);assert.equal(it.a.s,5);assert.equal(it.a.y,0);assert.equal(Math.sign(it.a.x-start),dir);wait(it,8);assert.equal(it.a.s,0);assert.equal(it.a.vx,0);jumps++;it.game.destroy();}
});
check('pause and hit-stop freeze the tuck and reset clears flight',()=>{
 const it=boot();tick(it,['up','right']);wait(it,10);assert.equal(A.frames[it.a.frame],'flip1');const state=()=>[it.a.x,it.a.y,it.a.frame,it.a.ai,it.a.at,it.a.vx,it.a.vy],frozen=state();tick(it,['start'],['start']);assert(it.cap.stats().paused);wait(it,30);assert.deepEqual(state(),frozen);capture(it,'roll-paused');tick(it,['start'],['start']);it.q.fight.hitstop=6;const stopped=state();wait(it,6);assert.deepEqual(state(),stopped);tick(it);assert.notDeepEqual(state(),stopped);tick(it,['select'],['select']);assert.equal(it.q.fighters()[0].s,0);assert.equal(it.q.fighters()[0].y,0);it.game.destroy();
});
for(const key of ['a','b','d'])check('air '+key+' interrupts the bound from the tuck or descent',()=>{
 for(const face of [1,-1])for(const elapsed of [10,25]){const it=boot(0,face);tick(it,['up',face>0?'right':'left']);wait(it,elapsed);assert(['flip1','flip2'].includes(A.frames[it.a.frame]));tick(it,[key],[key]);assert(it.a.mv&&it.a.mv.air);assert.equal(it.a.mv,it.a.d.moves[key==='a'?'jumppunch':key==='b'?'jumpkick':'jumpheavy']);wait(it,90);assert.equal(it.a.s,0);assert.equal(it.a.y,0);it.game.destroy();}
});
check('body boxes follow the tuck and feet-down descent',()=>{
 const bank=require('../games/final-demand/banks/'+id);for(const name of ['flip1','flip2']){const i=A.frames.indexOf(name),f=bank.frames[i],b=Array.from(bank.hurt.slice(i*4,i*4+4));assert(b[1]>=-f.ay);assert(b[3]<=f.h-1-f.ay);assert.equal(b[3],name==='flip1'?({bailiff:-23,nondom:-26,shell:-26}[id]):0,'body target follows the authored raised boots');const width=A.fighters.find(f=>f.id===id).width+4;assert.equal(b[0],-width);assert.equal(b[2],width);}
});
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({checks,pictures,jumps},null,2)+'\n');totals.checks+=checks;totals.pictures+=pictures;totals.jumps+=jumps;
}
console.log('bound-check-final-demand: '+totals.checks+' checks, '+totals.jumps+' jumps and '+totals.pictures+' render-pure screens passed');
