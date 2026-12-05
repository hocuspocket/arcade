// The CPU plans real controller inputs using the existing painted combat boxes.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",source=fs.readFileSync(path.join(__dirname,"..",rel),"utf8").replace("update: update, draw: draw,","update: update, draw: draw,__spacing:{fighters:function(){return P;},reset:resetPractice,ai:aiPad,player:playerPad,think:aiTick,fits:normalFits,normal:planNormal,poke:pokeOrApproach,anim:setAnim,train:TRAIN,state:S,fight:FT},");
const out=path.join(__dirname,"final-demand-preview/ai-spacing");fs.mkdirSync(out,{recursive:true});
let checks=0,contacts=0,pictures=0,approaches=0;const records=[];
function tick(it,held=[],edge=[]){const mask=keys=>keys.reduce((v,k)=>v|1<<SIM.KEY[k],0);C.feed(it.input,mask(held)|(mask(edge)<<16));it.game.update();}
function boot(id="audit",slot=0,face=1,gap=108){
 const it=SIM.boot({start:"practice",p1:slot?"excel":id,p2:slot?id:"excel",stage:"vault",seed:31},{text:true,sources:{[rel]:source}});it.q=it.game.__spacing;it.id=id;it.slot=slot;it.face=face;reset(it,gap);return it;
}
function reset(it,gap,crouch=false){
 const q=it.q;q.reset();q.train.dummy=5;q.train.display=0;[it.a,it.d]=[q.fighters()[it.slot],q.fighters()[1-it.slot]];
 it.a.pad=q.ai(4);it.d.pad=q.ai(-1);it.a.pad.ai.think=10000;it.a.pad.ai.spT=10000;
 it.a.x=(it.face>0?180:300)*256;it.d.x=it.a.x+it.face*gap*256;it.a.face=it.face;it.d.face=-it.face;
 if(crouch){it.d.s=2;it.d.crouching=true;q.anim(it.d,"crouch");it.d.pad.holdDir=2;}
}
function capture(it,name){
 const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(before);it.game.draw();const pixels=Buffer.from(it.emu.fb()),pal=Buffer.from(it.palette());it.game.draw();it.cap.digest(after);
 assert.deepStrictEqual(before,after);assert.equal(it.emu.rngState(),rng);assert.deepStrictEqual(pixels,Buffer.from(it.emu.fb()));assert.deepStrictEqual(pal,Buffer.from(it.palette()));C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function firstMove(plan){const p=plan[0];if(p[3]===0)return p[1]<0?"lowpunch":"jab";if(p[3]===1)return p[1]<0?(p[0]<0?"sweep":"lowkick"):(p[0]<0?"roundhouse":"frontkick");if(p[3]===2)return p[1]<0?"uppercut":"heavy";return null;}

for(const fighter of A.fighters)check(fighter.id+" plans contacts or an approach in both slots and facings",()=>{
 for(const slot of [0,1])for(const face of [1,-1]){
  const it=boot(fighter.id,slot,face);
  for(const gap of [it.a.d.width+it.d.d.width+4,96,132])for(const preference of [0,1,2]){
   reset(it,gap);it.q.poke(it.a,it.d,preference);const plan=JSON.parse(JSON.stringify(it.a.pad.ai.plan)),move=firstMove(plan),hp=it.d.hp;
   if(move){
    for(let t=0;t<80&&it.d.hp===hp;t++)tick(it);
    assert(it.d.hp<hp,fighter.id+" "+move+" whiffed at "+gap+" in "+slot+"/"+face);contacts++;
    if(slot===0&&face===1&&gap===96&&preference===1)capture(it,fighter.id+"-ranged-contact");
   }else{
    assert.equal(plan[0][0],1);const before=Math.abs(it.d.x-it.a.x),hits=it.cap.stats().hits;tick(it);assert(Math.abs(it.d.x-it.a.x)<before);assert.equal(it.cap.stats().hits,hits);approaches++;
   }
   records.push({fighter:fighter.id,slot,face,gap,preference,move});
  }
  it.game.destroy();
 }
});
check("the long Audit kick is chosen at 108 pixels and rejected at 112",()=>{
 for(const slot of [0,1])for(const face of [1,-1]){
  const it=boot("audit",slot,face);assert(it.q.normal(it.a,it.d,5));const hp=it.d.hp;for(let t=0;t<50&&it.d.hp===hp;t++)tick(it);assert.equal(hp-it.d.hp,110);contacts++;capture(it,"audit-tip-"+slot+"-"+face);
  reset(it,112);assert(!it.q.normal(it.a,it.d,5));it.game.destroy();
 }
});
check("a crouching target replaces an unreachable jab with a real low contact",()=>{
 for(const slot of [0,1])for(const face of [1,-1]){
  const it=boot("audit",slot,face,60);reset(it,60,true);assert(!it.q.normal(it.a,it.d,0));it.q.poke(it.a,it.d,2);assert.equal(firstMove(it.a.pad.ai.plan),"sweep");const hp=it.d.hp;for(let t=0;t<60&&it.d.hp===hp;t++)tick(it);assert(it.d.hp<hp);contacts++;capture(it,"crouch-poke-"+slot+"-"+face);it.game.destroy();
 }
});
check("range reads preserve gameplay, facing, RNG and the current animation",()=>{
 const it=boot(),before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState();it.a.face=-1;it.cap.digest(before);
 for(let i=0;i<100;i++)for(const name of ["jab","frontkick","roundhouse","sweep","uppercut","heavy","lowpunch","lowkick"])it.q.fits(it.a,it.d,it.a.d.moves[name]);
 it.cap.digest(after);assert.deepStrictEqual(before,after);assert.equal(it.emu.rngState(),rng);assert.equal(it.a.face,-1);
 assert(it.q.normal(it.a,it.d,5));for(let t=0;t<50&&!it.cap.stats().hits;t++)tick(it);assert.equal(it.a.face,1);assert.equal(it.cap.stats().hits,1);contacts++;it.game.destroy();
});
check("height, vanishing and invulnerability prevent unavailable normal targets",()=>{
 const it=boot();it.d.y=160*256;assert(!it.q.fits(it.a,it.d,it.a.d.moves.roundhouse));it.d.y=0;
 for(const field of ["vanish","invul"]){it.d[field]=10;assert(!it.q.fits(it.a,it.d,it.a.d.moves.roundhouse));it.d[field]=0;assert(it.q.fits(it.a,it.d,it.a.d.moves.roundhouse));}
 it.game.destroy();
});
function decisions(){
 const it=boot(),rows=[];
 for(const gap of [64,108,145]){
  reset(it,gap);const plans=[];
  for(let i=0;i<256;i++){const ai=it.a.pad.ai;ai.plan=[];ai.think=0;ai.spT=100;ai.buf.fill(0);it.q.think(it.a,it.d);assert(ai.think>=ai.lv.react&&ai.think<=ai.lv.react+4);plans.push(JSON.parse(JSON.stringify(ai.plan)));}
  rows.push({gap,plans,roundhouses:plans.filter(p=>firstMove(p)==="roundhouse").length});
 }
 it.game.destroy();return rows;
}
check("varied CPU decisions repeat and use long kicks without extending their reach",()=>{
 const a=decisions(),b=decisions();assert.deepStrictEqual(a,b);assert(a[1].roundhouses>0);assert.equal(a[2].roundhouses,0);assert(a[1].plans.some(p=>firstMove(p)===null));
 fs.writeFileSync(path.join(out,"decision-validation.json"),JSON.stringify(a,null,2)+"\n");
});
check("all difficulty levels retain their existing reaction delays",()=>{
 const it=boot();for(let level=0;level<8;level++){it.a.pad=it.q.ai(level);for(let i=0;i<32;i++){const ai=it.a.pad.ai;ai.plan=[];ai.think=0;ai.spT=100;it.q.think(it.a,it.d);assert(ai.think>=A.ladder.ai[level].react&&ai.think<=A.ladder.ai[level].react+4);}}it.game.destroy();
});
check("a human can retreat during the chosen kick startup and make it miss",()=>{
 const it=boot();it.q.normal(it.a,it.d,5);it.d.pad=it.q.ai(-1);it.d.pad.holdDir=4;for(let t=0;t<45;t++)tick(it);assert.equal(it.cap.stats().hits,0);assert.equal(it.d.hp,it.d.maxHp);capture(it,"retreat-whiff");it.game.destroy();
});
check("pause freezes the chosen attack and reset clears its plan",()=>{
 const it=boot("audit",1,1,108);it.d.pad=it.q.player();it.q.normal(it.a,it.d,5);tick(it);tick(it,["start"],["start"]);assert(it.q.state.paused);const state=JSON.stringify(it.a.pad.ai);for(let t=0;t<25;t++)tick(it);assert.equal(JSON.stringify(it.a.pad.ai),state);tick(it,["start"],["start"]);for(let t=0;t<70;t++)tick(it);tick(it,["select"],["select"]);assert(it.q.fighters().every(f=>f.hp===f.maxHp&&f.s===0));it.game.destroy();
});
const report={checks,contacts,pictures,approaches,records};fs.writeFileSync(path.join(out,"validation.json"),JSON.stringify(report,null,2)+"\n");console.log("ai-spacing-check-final-demand: "+checks+" checks, "+contacts+" real contacts, "+approaches+" approaches and "+pictures+" render-pure screens passed");
