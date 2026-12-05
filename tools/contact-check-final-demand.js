// Contact weight and guard direction follow real hits without advancing combat.
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets');
const root=path.resolve(__dirname,'..'),rel='games/final-demand/game.js',raw=fs.readFileSync(path.join(root,rel),'utf8'),source=raw.replace('update: update, draw: draw,','update: update, draw: draw,__contact:{fighters:function(){return P;},effects:function(){return FXL;},shots:function(){return SHOTS;},fight:FT,train:TRAIN,reset:resetPractice,player:playerPad,ai:aiPad,spark:spark,sparks:SPARK,draw:drawFx,decorate:drawContact,view:VIEW,spawn:spawnShot,updateShots:updateShots},');
const out=path.join(__dirname,'final-demand-preview/contact-feedback');fs.mkdirSync(out,{recursive:true});let checks=0,contacts=0,pictures=0,mirrorFrames=0,throws=0;
const mask=keys=>keys.reduce((m,k)=>m|1<<SIM.KEY[k],0),tick=(it,keys=[],edges=[])=>SIM.run(it,1,[mask(keys)|(mask(edges)<<16)]),wait=(it,n)=>SIM.run(it,n,[]);
function check(name,fn){fn();checks++;console.log('ok '+name);}
function boot(id='excel',slot=0,face=1){const it=SIM.boot({start:'practice',p1:slot?'audit':id,p2:slot?id:'audit',stage:'temple',seed:31},{text:true,sources:{[rel]:source}});it.q=it.game.__contact;it.slot=slot;it.face=face;return it;}
function arrange(it,guard=false){const q=it.q;q.reset();wait(it,12);q.train.display=0;const a=q.fighters()[it.slot],d=q.fighters()[1-it.slot];a.pad=q.player();d.pad=q.ai(-1);a.x=(it.face>0?180:300)*256;d.x=a.x+it.face*(a.d.width+d.d.width+4)*256;a.face=it.face;d.face=-it.face;if(guard)d.pad.holdBlock=1;it.a=a;it.d=d;tick(it);}
function capture(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();const px=Buffer.from(it.emu.fb()),pal=Buffer.from(it.palette());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.deepEqual(Buffer.from(it.emu.fb()),px);assert.deepEqual(Buffer.from(it.palette()),pal);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+'.png'),3);pictures++;}
function contact(it,kind){arrange(it,kind==='guard');const before=it.cap.stats(),key=kind==='light'?'a':'d';tick(it,[key],[key]);for(let t=0;t<60&&!it.q.effects().some(e=>e.k===(kind==='guard'?1:0));t++)tick(it);const e=it.q.effects().find(e=>e.k===(kind==='guard'?1:0));assert(e,kind+' real input connects');assert.equal(e.t,1);assert.equal(e.face,it.face);assert.equal(e.strong,kind==='heavy');assert.equal(it.cap.stats().hits-before.hits,kind==='guard'?0:1);assert.equal(it.cap.stats().blocks-before.blocks,kind==='guard'?1:0);return e;}
for(const def of A.fighters)check(def.id+' has distinct contact cores in both slots and facings',()=>{
 for(const slot of [0,1])for(const face of [1,-1]){const it=boot(def.id,slot,face),g=it.cap.con.gfx,blit=g.blit;let calls=[];g.blit=(spr,x,y,flip,map)=>{const index=it.q.sparks.indexOf(spr);if(index>=0)calls.push({index,flip:!!flip,map});blit(spr,x,y,flip,map);};
 for(const kind of ['light','heavy','guard']){contact(it,kind);calls=[];it.game.draw();assert.equal(calls.length,1);assert.equal(calls[0].index,kind==='heavy'?2:kind==='guard'?0:1);assert.equal(calls[0].flip,face<0);assert.equal(!!calls[0].map,kind==='guard');if(!slot&&face>0)capture(it,def.id+'-'+kind);contacts++;}it.game.destroy();}
});
check('real throws send their impact trails in the victim toss direction',()=>{
 for(const slot of [0,1])for(const face of [-1,1]){const it=boot('excel',slot,face);arrange(it);const forward=face>0?'right':'left';tick(it,[forward,'d'],['d']);assert.equal(it.a.s,14);for(let t=0;t<90&&!it.q.effects().some(e=>e.k===0);t++)tick(it);const e=it.q.effects().find(e=>e.k===0);assert(e);assert.equal(e.strong,true);assert.equal(e.face,-face);assert.equal(e.face,it.d.vx<0?-1:1);assert.equal(it.cap.stats().throws,1);capture(it,'throw-'+slot+'-'+face);throws++;it.game.destroy();}
});
check('hit-stop and pause hold the contact, then the existing effect clock removes it',()=>{
 for(const kind of ['light','heavy','guard']){const it=boot(),e=contact(it,kind),stop=it.q.fight.hitstop;assert.equal(stop,kind==='heavy'?10:kind==='guard'?3:6);tick(it,['start'],['start']);wait(it,30);assert.equal(e.t,1);assert.equal(it.q.fight.hitstop,stop);capture(it,kind+'-paused');tick(it,['start'],['start']);wait(it,stop-1);assert.equal(e.t,1);tick(it);assert.equal(e.t,2);for(let t=0;t<12;t++)tick(it);assert(!it.q.effects().includes(e));it.q.reset();assert.equal(it.q.effects().length,0);it.game.destroy();}
});
check('guard arcs and heavy shards mirror exactly at every effect age',()=>{
 const it=boot(),g=it.cap.con.gfx;
 for(const k of [0,1])for(let t=0;t<=10;t++){const pictures=[];for(const face of [1,-1]){g.clear(0);it.q.decorate({k,t,face,strong:true},160,120);pictures.push(Buffer.from(it.emu.fb()));}for(let y=70;y<180;y++)for(let x=100;x<220;x++)assert.equal(pictures[0][y*320+x],pictures[1][y*320+320-x]);mirrorFrames++;}it.game.destroy();
});
check('new contact marks share the fighter camera projection',()=>{
 const it=boot(),q=it.q,g=it.cap.con.gfx,line=g.hline;let calls=[];g.hline=(x,y,w,c)=>{calls.push([x,y,w,c]);line(x,y,w,c);};q.fight.camX=80;
 for(const k of [0,1])for(const face of [-1,1])for(const t of [1,4,8]){q.view.active=false;calls=[];q.decorate({k,face,t,strong:true},160,120);const native=calls;
 for(const scale of [256,208,160])for(const rise of [0,40]){q.view.active=true;q.view.scale=scale;q.view.rise=rise;q.view.center=240;calls=[];q.decorate({k,face,t,strong:true},160,120);const vx=x=>160+(((x-160)*scale)>>8),vy=y=>228+(((y-228+rise)*scale)>>8);assert.deepEqual(calls,native.map(([x,y,w,c])=>[vx(x),vy(y),Math.max(1,vx(x+w)-vx(x)),c]));}}
 q.view.active=false;it.game.destroy();
});
check('projectile contact follows travel after its owner crosses sides',()=>{
 for(const face of [-1,1])for(const guard of [false,true]){const it=boot('excel',0,face);arrange(it,guard);const a=it.a,d=it.d,sp=a.d.specials[0];it.q.spawn(a,sp);const shot=it.q.shots()[0];shot.x=d.x-shot.vx;a.x=d.x+face*120*256;it.q.updateShots();const e=it.q.effects().find(e=>e.k===(guard?1:0));assert(e);assert.equal(e.face,face);capture(it,'crossed-shot-'+face+'-'+guard);it.game.destroy();}
});
check('a neutral projectile clash retains its original painted sequence',()=>{
 const it=boot(),q=it.q,g=it.cap.con.gfx,blit=g.blit;let seen=-1,flip=true;g.blit=(spr,x,y,f,map)=>{seen=q.sparks.indexOf(spr);flip=!!f;blit(spr,x,y,f,map);};q.spark(160,120,1);const e=q.effects()[0];assert.equal(e.face,0);assert.equal(e.strong,false);for(let t=0;t<=10;t++){e.t=t;q.draw(e,0,0);assert.equal(seen,[0,0,1,1,1,3,3,4,4,4,4][t]);assert.equal(flip,false);}it.game.destroy();
});
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({checks,contacts,pictures,mirrorFrames,throws},null,2)+'\n');console.log('contact-check-final-demand: '+checks+' checks, '+contacts+' real contacts, '+throws+' real throws, '+pictures+' render-pure screens and '+mirrorFrames+' mirrored effect frames passed');
