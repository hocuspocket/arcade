// Shell's native cutout must not add an invisible target above the walking body.
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets'),B=require('./build-final-demand');
const root=path.resolve(__dirname,'..'),rel='games/final-demand/game.js',raw=fs.readFileSync(path.join(root,rel),'utf8');
const source=raw.replace('update: update, draw: draw,','update: update, draw: draw,__cutout:{fighters:function(){return P;},reset:resetPractice,train:TRAIN,player:playerPad,ai:aiPad,spawn:spawnShot,shots:updateShots,box:boxOf,active:active},');
const out=path.join(__dirname,'final-demand-preview/shell-cutout');fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,walks=0;
function check(name,fn){fn();checks++;console.log('ok '+name);}
function boot(cfg){const it=SIM.boot(cfg,{text:true,sources:{[rel]:source}});it.q=it.game.__cutout;return it;}
function capture(it,name){const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(before);it.game.draw();const px=Buffer.from(it.emu.fb());it.game.draw();it.cap.digest(after);assert.deepEqual(before,after);assert.equal(rng,it.emu.rngState());assert.deepEqual(Buffer.from(it.emu.fb()),px);C.snapshot(it,path.join(out,name+'.png'),3);pictures++;}
check('all 6263 body pixels retain their native positions and colours',()=>{
 const atlas=B.decodeIndexedPNG(fs.readFileSync(path.join(root,'games/final-demand/src/fighters/shell.png')),'shell');
 const r=require('../games/final-demand/src/fighters/shell.frames.json').frames.walk2,fr=require('../games/final-demand/banks/shell').frames[A.frames.indexOf('walk2')];
 assert.equal(fr.w,71);assert.equal(fr.h,140);assert.equal(fr.ax,r.ax);assert.equal(fr.ay,r.ay-35);let kept=0,removed=0;
 for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){const v=atlas.px[(r.y+y)*atlas.w+r.x+x];if(y<35){if(v)removed++;}else{assert.equal(fr.data[(y-35)*fr.w+x]&63,v);if(v)kept++;}}
 assert.equal(kept,6263);assert.equal(removed,761);assert.deepEqual(Array.from(require('../games/final-demand/banks/shell').hurt.slice(28,32)),[-27,-134,27,0]);
});
check('an ordinary airborne attack passes above Shell instead of hitting the removed scrap',()=>{
 // Real jump/kick and walking inputs isolate the silhouette from evolving CPU plans.
 for(const slot of [0,1])for(const face of [-1,1]){
  const it=boot({start:'practice',p1:slot?'excel':'shell',p2:slot?'shell':'excel',stage:'abyss',seed:31}),q=it.q;
  const shell=q.fighters()[slot],opponent=q.fighters()[1-slot];q.train.dummy=0;
  shell.pad=q.player();opponent.pad=q.ai(-1);shell.x=(face>0?180:300)*256;opponent.x=shell.x+face*100*256;shell.face=face;opponent.face=-face;
  opponent.pad.scripted=true;
  for(let t=0;t<35;t++){opponent.pad.holdDir=t>=4&&t<8?8:5;opponent.pad.press=t===33?1:-1;C.feed(it.input,1<<SIM.KEY[face>0?'right':'left']);it.game.update();}
  assert.equal(shell.hp,1000,'the airborne kick must miss the retained body');assert.equal(shell.frame,A.frames.indexOf('walk2'));
  assert(opponent.y>0);assert.equal(opponent.mv,opponent.d.moves.jumpkick);assert(q.active(opponent));
  const hurt=q.box(shell,0,[],0),hit=q.box(opponent,1,[],0);
  assert(hit[3]<hurt[1]);assert(hit[0]<=hurt[2]&&hit[2]>=hurt[0]);
  assert(hit[3]>=A.rules.floorY-167,'the same attack would hit the removed scrap');
  assert.equal(it.cap.stats().hits,0);capture(it,'overhead-miss-'+slot+'-'+face);it.game.destroy();
 }
});
check('normal chest-height shots still hit both slots in both facings',()=>{
 for(const slot of [0,1])for(const face of [-1,1]){const it=boot({start:'practice',p1:slot?'excel':'shell',p2:slot?'shell':'excel',stage:'abyss',seed:31}),q=it.q;
 q.reset();SIM.run(it,12,[]);const d=q.fighters()[slot],a=q.fighters()[1-slot],sp=a.d.specials[0];d.x=240*256;d.y=0;d.face=face;d.frame=A.frames.indexOf('walk2');d.invul=0;a.face=-face;a.x=d.x-a.face*(sp.spawnX*256+sp.speed);const hp=d.hp;q.spawn(a,sp);q.shots();assert(d.hp<hp);assert.equal(it.cap.stats().hits,1);capture(it,'chest-'+slot+'-'+face);it.game.destroy();}
});
check('both slots keep the complete six-pose cycle in either direction and facing',()=>{
 for(const slot of [0,1]){const it=boot({start:'practice',p1:slot?'audit':'shell',p2:slot?'shell':'audit',stage:'abyss',seed:31}),q=it.q;
 for(const face of [-1,1])for(const forward of [true,false]){q.reset();SIM.run(it,12,[]);const a=q.fighters()[slot],b=q.fighters()[1-slot],sign=face*(forward?1:-1);a.pad=q.player();b.pad=q.ai(-1);a.face=face;b.face=-face;a.x=(sign>0?100:380)*256;b.x=a.x+face*(forward?300:70)*256;const seen=new Set(),key=sign>0?'right':'left';
 for(let t=0;t<35;t++){C.feed(it.input,1<<SIM.KEY[key]);it.game.update();seen.add(a.frame);if(t===7)capture(it,'walk-'+slot+'-'+face+'-'+forward);}assert(A.anims.walk.frames.every(f=>seen.has(f)));assert.equal(it.cap.stats().hits,0);walks++;}it.game.destroy();}
});
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({checks,pictures,walks,bodyPixels:6263,removedScrapPixels:761,hurtboxTopBefore:-167,hurtboxTopAfter:-134},null,2)+'\n');
console.log('cutout-check-final-demand: '+checks+' checks, '+walks+' walks and '+pictures+' render-pure screens passed');
