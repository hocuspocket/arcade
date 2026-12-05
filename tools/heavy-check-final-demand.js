// Painted heavy strikes keep real contact, guard rules and commitment.
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets');
const rel='games/final-demand/game.js',raw=fs.readFileSync(path.join(root,rel),'utf8');
const source=raw.replace('update: update, draw: draw,','update: update, draw: draw,__heavy:{fighters:function(){return P;},ai:aiPad,player:playerPad,train:TRAIN,fight:FT,state:S},');
let out,subject,damage;const fighters=[];
let checks=0,contacts=0,pictures=0;
function tick(it,held=[],edges=[]){
  const mask=keys=>keys.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
  C.feed(it.input,mask(held)|(mask(edges)<<16));it.game.update();
}
function wait(it,n,held=[]){for(let i=0;i<n;i++)tick(it,held);}
function boot(id='audit',slot=0,face=1,gap=null){
  const it=SIM.boot({start:'practice',p1:slot?id:subject,p2:slot?subject:id,stage:'temple',seed:31},{text:true,sources:{[rel]:source}});
  const q=it.game.__heavy;it.q=q;it.a=q.fighters()[slot];it.d=q.fighters()[1-slot];
  q.train.dummy=0;q.train.display=0;it.a.pad=q.player();it.d.pad=q.ai(-1);
  it.a.x=(face>0?180:300)*256;it.d.x=it.a.x+face*(gap===null?it.a.d.width+it.d.d.width:gap)*256;
  it.a.face=face;it.d.face=-face;wait(it,12);return it;
}
function heavy(it){tick(it,['d'],['d']);assert.equal(it.a.mv,it.a.d.moves.heavy);}
function shot(it,name){
  const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();
  const pixels=Buffer.from(it.emu.fb()),palette=Buffer.from(it.palette());it.game.draw();it.cap.digest(b);
  assert.deepStrictEqual(a,b);assert.equal(rng,it.emu.rngState());assert.deepStrictEqual(pixels,Buffer.from(it.emu.fb()));
  assert.deepStrictEqual(palette,Buffer.from(it.palette()));C.snapshot(it,path.join(out,name+'.png'),3);pictures++;
}
function check(name,fn){fn();checks++;console.log('ok '+name);}
for(subject of ['excel','audit','bailiff','hodl','shell','nondom']){
 damage=subject==='bailiff'?140:120;
 out=path.join(__dirname,'final-demand-preview/'+subject+'-heavy');fs.mkdirSync(out,{recursive:true});
 const begin={checks,contacts,pictures};
for(const rival of A.fighters)check('heavy knocks down '+rival.id+' in both slots and directions',()=>{
  for(const slot of [0,1])for(const face of [1,-1]){
    const it=boot(rival.id,slot,face),hp=it.d.hp;heavy(it);
    if(slot===0&&rival.id==='audit')shot(it,'windup-'+face);
    for(let i=0;i<20&&!it.q.fight.hitstop;i++)tick(it);
    assert.equal(hp-it.d.hp,damage);assert.equal(it.cap.stats().hits,1);assert.equal(it.d.s,10);
    assert.equal(it.a.frame,A.frames.indexOf('heavy'));assert.equal(it.q.fight.hitstop,A.rules.hitstopHeavy);
    contacts++;if(slot===0)shot(it,rival.id+'-impact-'+face);it.game.destroy();
  }
});
check('standing guard blocks while low guard retains its existing high-line vulnerability',()=>{
  for(const slot of [0,1])for(const face of [1,-1])for(const crouch of [false,true]){
    const it=boot('excel',slot,face);it.d.pad.holdBlock=1;if(crouch)it.d.pad.holdDir=2;
    wait(it,8);const hp=it.d.hp;heavy(it);wait(it,45);
    assert.equal(hp-it.d.hp,crouch?damage:0);assert.equal(it.cap.stats().hits,crouch?1:0);assert.equal(it.cap.stats().blocks,crouch?0:1);
    contacts++;it.game.destroy();
  }
});
check('the heavy retains its startup, active time and punishable recovery',()=>{
  for(const face of [1,-1]){
    const it=boot('audit',0,face,150),move=it.a.d.moves.heavy;
    assert.deepStrictEqual(Array.from(move.seq),[39,9,0,40,5,1,39,11,0]);
    assert.equal(move.dmg,damage);assert.equal(move.zone,0);assert(move.knockdown);
    heavy(it);let active=0,recovery=0;
    for(let i=0;i<40;i++){
      if(it.a.s===6&&it.a.si===1)active++;
      if(it.a.s===6&&it.a.si===2)recovery++;
      tick(it);
    }
    assert.equal(active,5);assert.equal(recovery,11);assert.equal(it.a.s,0);assert.equal(it.cap.stats().hits,0);it.game.destroy();
  }
});
check('a quick jab interrupts the visible windup',()=>{
  for(const slot of [0,1])for(const face of [1,-1]){
    const it=boot('audit',slot,face);heavy(it);
    it.d.pad.scripted=true;it.d.pad.press=0;
    const hp=it.a.hp;for(let i=0;i<15&&it.a.hp===hp;i++)tick(it);
    assert(it.a.hp<hp);assert.equal(it.d.hp,it.d.maxHp);assert.equal(it.d.impact,'COUNTER HIT');contacts++;it.game.destroy();
  }
});
check('the striking hand reaches its edge and misses beyond it',()=>{
  for(const slot of [0,1])for(const face of [1,-1])for(const gap of [subject==='excel'?90:85,95]){
    const it=boot('excel',slot,face,gap),hp=it.d.hp;heavy(it);wait(it,40);
    assert.equal(hp-it.d.hp,gap<95?damage:0);assert.equal(it.cap.stats().hits,gap<95?1:0);
    contacts+=gap<95?1:0;it.game.destroy();
  }
});
check('a low kick can punish the heavy recovery after a whiff',()=>{
  for(const slot of [0,1])for(const face of [1,-1]){
    const it=boot('audit',slot,face,95);heavy(it);
    for(let i=0;i<20&&it.a.si!==2;i++)tick(it);
    assert.equal(it.a.si,2);assert.equal(it.d.hp,it.d.maxHp);
    it.d.pad.holdDir=2;it.d.pad.scripted=true;it.d.pad.press=1;
    const hp=it.a.hp;for(let i=0;i<14&&it.a.hp===hp;i++)tick(it);
    assert.equal(hp-it.a.hp,45);assert.equal(it.d.impact,'PUNISH');contacts++;it.game.destroy();
  }
});
check('pause freezes the impact and practice reset clears the attack',()=>{
  const it=boot();heavy(it);for(let i=0;i<20&&!it.q.fight.hitstop;i++)tick(it);
  assert(it.q.fight.hitstop);const frame=it.a.frame,stop=it.q.fight.hitstop,hp=it.d.hp;
  tick(it,['start'],['start']);wait(it,30);assert(it.q.state.paused);
  assert.equal(it.a.frame,frame);assert.equal(it.q.fight.hitstop,stop);assert.equal(it.d.hp,hp);shot(it,'paused-impact');
  tick(it,['start'],['start']);wait(it,80);tick(it,['select'],['select']);
  assert(it.q.fighters().every(f=>f.hp===f.maxHp&&f.s===0));assert.equal(it.q.fight.hitstop,0);contacts++;it.game.destroy();
});
const result={fighter:subject,checks:checks-begin.checks,contacts:contacts-begin.contacts,pictures:pictures-begin.pictures};fighters.push(result);
fs.writeFileSync(path.join(out,'focused-validation.json'),JSON.stringify(result,null,2)+'\n');
}
fs.mkdirSync(path.join(__dirname,'final-demand-preview/heavy-roster'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'final-demand-preview/heavy-roster/heavy-suite-validation.json'),JSON.stringify({checks,contacts,pictures,fighters},null,2)+'\n');
console.log('heavy-check-final-demand: '+checks+' checks, '+contacts+' contacts and '+pictures+' pure screens passed');
