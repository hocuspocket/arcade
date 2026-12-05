// All six playable fighters keep their real jab/cross chains and expose the longer commitment.
'use strict';
const fs=require('fs'),assert=require('assert'),path=require('path'),SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets');
const root=path.resolve(__dirname,'..'),rel='games/final-demand/game.js',source=fs.readFileSync(path.join(root,rel),'utf8').replace('update: update, draw: draw,','update: update, draw: draw,__cross:{fighters:function(){return P;},reset:resetPractice,ai:aiPad,player:playerPad,startMove:startMove,fight:FT,train:TRAIN},');
const totals={checks:0,pictures:0,chains:0};
for(const cfg of [{id:'excel',rival:'audit',damage:95,near:90,far:100},{id:'audit',rival:'excel',damage:91,near:90,far:100},{id:'nondom',rival:'excel',damage:95,near:90,far:100},{id:'bailiff',rival:'excel',damage:95,near:98,far:108},{id:'hodl',rival:'excel',damage:95,near:90,far:100},{id:'shell',rival:'excel',damage:95,near:94,far:104}]){
const id=cfg.id,out=path.join(__dirname,'final-demand-preview/'+id+'-cross');fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,chains=0;
const mask=keys=>keys.reduce((m,k)=>m|1<<SIM.KEY[k],0),tick=(it,h=[],e=[])=>{C.feed(it.input,mask(h)|(mask(e)<<16));it.game.update();},wait=(it,n,h=[])=>{for(let t=0;t<n;t++)tick(it,h);};
function boot(rival=cfg.rival,slot=0,face=1,gap=0){const it=SIM.boot({start:'practice',p1:slot?rival:id,p2:slot?id:rival,seed:31,stage:'temple'},{text:true,sources:{[rel]:source}});it.q=it.game.__cross;it.q.reset();it.q.train.display=0;[it.a,it.d]=[it.q.fighters()[slot],it.q.fighters()[1-slot]];it.a.pad=it.q.player();it.d.pad=it.q.ai(-1);it.a.x=(face>0?180:300)*256;it.d.x=it.a.x+face*(gap||it.a.d.width+it.d.d.width+4)*256;it.a.face=face;it.d.face=-face;wait(it,12);return it;}
function check(name,fn){fn();checks++;console.log('ok '+id+': '+name);}
function capture(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();const fb=Buffer.from(it.emu.fb()),pal=Buffer.from(it.palette());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.equal(it.emu.rngState(),rng);assert.deepEqual(Buffer.from(it.emu.fb()),fb);assert.deepEqual(Buffer.from(it.palette()),pal);C.snapshot(it,path.join(out,name+'.png'),3);pictures++;}
if(id==='bailiff')check('the guarded clamp stays outside the steel fist target',()=>{
 const it=boot(),fi=A.frames.indexOf('cross'),fr=it.a.b.frames[fi],hit=Array.from(it.a.b.hit.slice(fi*4,fi*4+4));let guarded=0;
 for(let y=fr.ay-82;y<=fr.ay-66;y++)for(let x=fr.ax+20;x<=fr.ax+30;x++)if(fr.data[y*fr.w+x]){guarded++;assert(y-fr.ay>hit[3]);}
 assert(guarded>40);assert(hit[1]<-100&&hit[3]<-85);assert.equal(hit[2],fr.w-1-fr.ax);it.game.destroy();
});
if(id==='hodl')check('the strapped pick stays outside the fist target',()=>{
 const it=boot(),fi=A.frames.indexOf('cross'),fr=it.a.b.frames[fi],hit=Array.from(it.a.b.hit.slice(fi*4,fi*4+4));let pick=0;
 for(let y=fr.ay-119;y<=fr.ay-108;y++)for(let x=fr.ax+25;x<=fr.ax+34;x++)if(fr.data[y*fr.w+x]){pick++;assert(y-fr.ay<hit[1]);}
 assert(pick>30);assert(hit[1]>-108&&hit[3]<-85);assert.equal(hit[2],fr.w-1-fr.ax);it.game.destroy();
});
if(id==='shell')check('the sleeve stays outside the striking pincer target',()=>{
 const it=boot(),fi=A.frames.indexOf('cross'),fr=it.a.b.frames[fi],hit=Array.from(it.a.b.hit.slice(fi*4,fi*4+4));let sleeve=0;
 for(let y=fr.ay-68;y<=fr.ay-63;y++)for(let x=fr.ax+27;x<=fr.ax+36;x++)if(fr.data[y*fr.w+x]){sleeve++;assert(y-fr.ay>hit[3]);}
 assert(sleeve>20);assert(hit[1]<-90&&hit[3]<-70);assert.equal(hit[2],fr.w-1-fr.ax);it.game.destroy();
});
for(const rival of A.fighters)check('one-two connects against '+rival.id+' in both slots and directions',()=>{
 for(const slot of [0,1])for(const face of [1,-1]){const it=boot(rival.id,slot,face);tick(it,['a'],['a']);wait(it,6);tick(it,['a'],['a']);for(let t=0;t<30&&it.cap.stats().hits<2;t++)tick(it);assert.equal(it.cap.stats().hits,2);assert.equal(it.d.maxHp-it.d.hp,cfg.damage);assert.equal(it.d.combo,2);assert.equal(it.a.frame,A.frames.indexOf('cross'));if(rival.id===cfg.rival)capture(it,'cross-'+slot+'-'+face);chains++;it.game.destroy();}
});
check('the extended fist reaches its test target but misses beyond the painted tip',()=>{
 for(const face of [1,-1])for(const gap of [cfg.near,cfg.far]){const it=boot(cfg.rival,0,face,gap);tick(it,['a'],['a']);wait(it,6);tick(it,['a'],['a']);wait(it,35);assert.equal(it.cap.stats().hits,gap===cfg.near?1:0);assert.equal(it.d.maxHp-it.d.hp,gap===cfg.near?55:0);it.game.destroy();}
});
for(const phase of ['windup','recovery'])check('a real jab punishes the cross '+phase+' in both slots and directions',()=>{
 for(const slot of [0,1])for(const face of [1,-1]){const it=boot(cfg.rival,slot,face);it.a.pad=it.q.ai(-1);it.a.pad.holdBlock=1;it.d.pad=it.q.player();it.q.startMove(it.a,it.a.d.moves.cross);
 if(phase==='recovery'){for(let t=0;t<25&&!it.cap.stats().blocks;t++)tick(it,['c']);assert.equal(it.cap.stats().blocks,1);for(let t=0;t<40&&it.d.stun>2;t++)tick(it,['c']);}
 tick(it,['a','c'],['a']);for(let t=0;t<30&&it.a.hp===it.a.maxHp;t++)tick(it,['c']);assert(it.a.hp<it.a.maxHp);assert.equal(it.d.hp,it.d.maxHp);assert.equal(it.d.impact,phase==='windup'?'COUNTER HIT':'PUNISH');capture(it,phase+'-'+slot+'-'+face);it.game.destroy();}
});
check('hit-stop and pause hold the painted contact and reset clears it',()=>{
 const it=boot();tick(it,['a'],['a']);wait(it,6);tick(it,['a'],['a']);for(let t=0;t<30&&it.cap.stats().hits<2;t++)tick(it);const frame=it.a.frame,stop=it.q.fight.hitstop;tick(it,['start'],['start']);wait(it,30);assert.equal(it.a.frame,frame);assert.equal(it.q.fight.hitstop,stop);capture(it,'cross-paused');tick(it,['start'],['start']);wait(it,50);tick(it,['select'],['select']);assert.equal(it.q.fighters()[0].hp,it.a.maxHp);assert.equal(it.q.fighters()[0].s,0);it.game.destroy();
});
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({checks,pictures,chains},null,2)+'\n');totals.checks+=checks;totals.pictures+=pictures;totals.chains+=chains;
}
console.log('cross-check-final-demand: '+totals.checks+' checks, '+totals.chains+' real chains and '+totals.pictures+' render-pure screens passed');
