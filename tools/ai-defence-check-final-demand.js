// Read committed normal attacks by their real contact frames, facing and reach.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),source=raw.replace("update: update, draw: draw,","update: update, draw: draw,__defence:{fighters:function(){return P;},fight:FT,train:TRAIN,ai:aiPad,player:playerPad,normal:normalFits,threat:typeof normalThreatens==='function'?normalThreatens:null,reset:resetPractice},");
const out=path.join(__dirname,"final-demand-preview/ai-defence");fs.mkdirSync(out,{recursive:true});let checks=0,casts=0,contacts=0,guards=0,punishes=0,pictures=0;const rows=[];
const moves=[['jab',[], 'a'],['frontkick',[],'b'],['roundhouse',['back'],'b'],['sweep',['back','down'],'b'],['uppercut',['down'],'d'],['heavy',[],'d'],['lowpunch',['down'],'a'],['lowkick',['down'],'b']];
function tick(it,held=[],edge=[]){const mask=ks=>ks.reduce((v,k)=>v|1<<SIM.KEY[k],0);C.feed(it.input,mask(held)|(mask(edge)<<16));it.game.update();}
function boot(id='excel',slot=0,face=1,rival='excel'){const it=SIM.boot({start:'practice',p1:slot?rival:id,p2:slot?id:rival,seed:31},{text:true,sources:{[rel]:source}});it.q=it.game.__defence;it.slot=slot;it.face=face;reset(it,60);return it;}
function reset(it,gap){const q=it.q;q.reset();q.train.dummy=5;q.train.display=0;it.a=q.fighters()[it.slot];it.d=q.fighters()[1-it.slot];it.a.pad=q.player();it.d.pad=q.ai(-1);it.a.x=(it.face>0?180:300)*256;it.d.x=it.a.x+it.face*gap*256;it.a.face=it.face;it.d.face=-it.face;it.d.an=null;it.d.frame=A.frames.indexOf('stance');}
function cast(it,move){const held=move[1].map(k=>k==='back'?(it.face>0?'left':'right'):k);held.push(move[2]);tick(it,held,[move[2]]);assert.equal(it.a.mv,it.a.d.moves[move[0]]);casts++;}
function decide(it){it.d.pad=it.q.ai(7);it.d.pad.ai.think=1;it.d.pad.ai.spT=10000;it.cap.con.rng.seed(3);tick(it);return JSON.parse(JSON.stringify(it.d.pad.ai.plan));}
function capture(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);it.game.draw();const pix=Buffer.from(it.emu.fb()),pal=Buffer.from(it.palette());it.game.draw();it.cap.digest(b);assert.deepStrictEqual(a,b);assert.equal(it.emu.rngState(),rng);assert.deepStrictEqual(pix,Buffer.from(it.emu.fb()));assert.deepStrictEqual(pal,Buffer.from(it.palette()));C.snapshot(it,path.join(out,name+'.png'),3);pictures++;}
function check(name,fn){fn();checks++;console.log('ok '+name);}
check('the CPU blocks a real VAT sweep at 118 pixels in both slots and facings',()=>{
 for(const slot of [0,1])for(const face of [1,-1]){const it=boot('vat',slot,face,'bailiff');reset(it,118);cast(it,moves[3]);const plan=decide(it);assert(plan.some(s=>s[2]&&s[1]===-1),'CPU must recognize the long low strike');for(let n=0;n<60&&!it.cap.stats().blocks&&!it.cap.stats().hits;n++)tick(it);assert.equal(it.cap.stats().blocks,1);assert.equal(it.cap.stats().hits,0);assert.equal(it.d.hp,it.d.maxHp);capture(it,'vat-long-guard-'+slot+'-'+face);guards++;it.game.destroy();}
});
for(const fighter of A.fighters)check(fighter.id+' threat reads match real stationary-target contacts for eight normals',()=>{
 for(const slot of [0,1])for(const face of [1,-1]){
  const it=boot(fighter.id,slot,face),close=it.a.d.width+it.d.d.width+4;
  for(const move of moves)for(const gap of [close,116,170]){
   reset(it,gap);const hits=it.cap.stats().hits;cast(it,move);const predicted=it.q.threat(it.a,it.d);
   for(let n=0;n<90&&it.cap.stats().hits===hits&&it.a.s===6;n++)tick(it);
   const hit=it.cap.stats().hits>hits;assert.equal(predicted,hit,fighter.id+' '+move[0]+' gap'+gap+' slot'+slot+' face'+face);
   if(hit){contacts++;assert(!it.q.threat(it.a,it.d),'a spent strike must no longer threaten');}
   rows.push({fighter:fighter.id,slot,face,move:move[0],gap,predicted,hit});
  }
  it.game.destroy();
 }
});
check('the CPU punishes a whiffed roundhouse recovery instead of guarding its spent pose',()=>{
 for(const slot of [0,1])for(const face of [1,-1]){const it=boot('audit',slot,face);reset(it,170);cast(it,moves[2]);while(it.a.s===6&&it.a.si*3+3<it.a.seq.length)tick(it);assert.equal(it.a.s,6);assert.equal(it.cap.stats().hits,0);it.d.x=it.a.x+face*50*256;assert(it.q.normal(it.a,it.d,it.a.mv));assert(!it.q.threat(it.a,it.d));const plan=decide(it);assert(plan.length&&!plan.some(s=>s[2]),'recovery should offer the existing punish decision');for(let n=0;n<45&&it.a.hp===it.a.maxHp;n++)tick(it);assert(it.a.hp<it.a.maxHp);assert.equal(it.d.impact,'PUNISH');capture(it,'recovery-punish-'+slot+'-'+face);punishes++;it.game.destroy();}
});
check('a committed attack cannot threaten behind its actual facing',()=>{
 for(const slot of [0,1])for(const face of [1,-1]){const it=boot('excel',slot,face);reset(it,60);cast(it,moves[2]);it.d.x=it.a.x-face*60*256;assert(it.q.normal(it.a,it.d,it.a.mv),'a new attack could turn toward the rival');assert(!it.q.threat(it.a,it.d),'this committed attack keeps its original facing');while(it.a.s===6)tick(it);assert.equal(it.cap.stats().hits,0);it.game.destroy();}
});
check('threat reads preserve RNG, fighter state and target immunity',()=>{
 const it=boot('nondom');reset(it,90);cast(it,moves[2]);const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(a);for(let n=0;n<100;n++)it.q.threat(it.a,it.d);it.cap.digest(b);assert.deepStrictEqual(a,b);assert.equal(it.emu.rngState(),rng);assert(it.q.threat(it.a,it.d));for(const field of ['invul','vanish']){it.d[field]=5;assert(!it.q.threat(it.a,it.d));it.d[field]=0;}it.d.y=200*256;assert(!it.q.threat(it.a,it.d));it.game.destroy();
});
const report={checks,casts,contacts,guards,punishes,pictures,rows};fs.writeFileSync(path.join(out,'focused-validation.json'),JSON.stringify(report,null,2)+'\n');console.log('ai-defence-check-final-demand: '+checks+' checks, '+casts+' normal casts, '+contacts+' contacts, '+guards+' guards, '+punishes+' punishes and '+pictures+' render-pure screens passed');
