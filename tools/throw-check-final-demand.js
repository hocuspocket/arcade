// Real pad throws and escapes, timing boundaries, lifecycle, training and sound.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",source=fs.readFileSync(path.join(__dirname,"..",rel),"utf8").replace("update: update, draw: draw,","update: update, draw: draw, __throws:{fighters:function(){return P;},train:TRAIN,fight:FT,state:S,reset:resetPractice,playerPad:playerPad,aiPad:aiPad,grab:tryThrow,end:endRound,round:startRound,spawn:spawnShot,shots:function(){return SHOTS;}},");
const out=path.join(__dirname,"final-demand-preview","throw-breaks");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,escapes=0,cues=0;const sounds=[],only=process.argv[2]?new RegExp(process.argv[2]):null;
const mask=keys=>keys.reduce((n,k)=>n|1<<SIM.KEY[k],0);
function tick(it,held=[],pressed=[]){SIM.run(it,1,[mask(held)|(mask(pressed)<<16)]);}
function wait(it,n){SIM.run(it,n);}
function press(it,key){tick(it,[key],[key]);tick(it);}
function boot(p1="excel",p2="audit",slot=0,face=1,wall=false){
 const it=SIM.boot({start:"practice",p1,p2,seed:31},{text:true,sources:{[rel]:source}}),q=it.game.__throws,[a,d]=[q.fighters()[slot],q.fighters()[1-slot]],gap=a.d.width+d.d.width+2;
 q.train.display=0;a.pad=q.playerPad();d.pad=q.aiPad(-1);a.x=(wall?(face>0?456-gap:24+gap):(face>0?180:300))*256;d.x=a.x+face*gap*256;a.face=face;d.face=-face;
 it.a=a;it.d=d;it.words=[];it.sounds=[];const g=it.cap.con.gfx;
 for(const method of ["text","textC","textR"]){const fn=g[method];g[method]=(s,x,y,c,sc)=>{const size=sc||1,w=(s.length*6-1)*size,left=method==="textC"?x-(w>>1):method==="textR"?x-w:x;assert(left>=0&&left+w<=320&&y>=0&&y+7*size<=240,"text outside screen: "+s);it.words.push(s);fn(s,x,y,c,sc);};}
 const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=rows=>{it.sounds.push(JSON.parse(JSON.stringify(rows)));seq(rows);};return it;
}
function grab(it){const q=it.game.__throws,a=it.a,d=it.d;tick(it,[a.face>0?"right":"left","d"],["d"]);assert.equal(a.s,14);assert.equal(d.s,13);assert.equal(a.throwKind,1);assert.equal(a.throwBreak,A.rules.throwBreakTicks);a.pad=q.aiPad(-1);d.pad=q.playerPad();}
function shot(it,name){const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(before);it.words=[];it.game.draw();const pixels=Uint8Array.from(it.emu.fb()),pal=Uint8Array.from(it.palette());it.game.draw();it.cap.digest(after);assert.deepEqual(after,before);assert.deepEqual(it.emu.fb(),pixels);assert.deepEqual(it.palette(),pal);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function check(name,fn){if(only&&!only.test(name))return;fn();checks++;console.log("ok "+name);}
for(const [i,f] of A.fighters.entries())check(f.id+" normal grabs break in either slot and facing without damage",()=>{
 for(const slot of [0,1])for(const face of [1,-1]){
  const it=boot(f.id,A.fighters[(i+1)%8].id,slot,face),q=it.game.__throws,hp=[it.a.hp,it.d.hp];grab(it);shot(it,f.id+"-"+slot+"-"+face+"-window");assert(it.words.includes("D: BREAK"));wait(it,4);tick(it,["d"],["d"]);
  assert.equal(it.a.s,21);assert.equal(it.d.s,21);assert.equal(it.a.partner,null);assert.equal(it.a.throwBreak,0);assert.deepEqual([it.a.hp,it.d.hp],hp);assert(it.a.perfect&&it.d.perfect);assert.equal(q.fight.firstHit,-1);assert.equal(it.cap.stats().throwBreaks,1);assert.equal(it.cap.stats().hits,0);assert.equal(it.d.impact,"THROW BREAK");assert(Math.abs(it.a.x-it.d.x)>=(it.a.d.width+it.d.d.width)*256);
  shot(it,f.id+"-"+slot+"-"+face+"-break");const sound=it.sounds.find(r=>r.some(x=>x[2]===1175));assert(sound);sounds.push(sound);wait(it,A.rules.throwBreakRecover-1);assert.equal(it.a.s,0);assert.equal(it.d.s,0);wait(it,30);assert.deepEqual([it.a.hp,it.d.hp],hp);assert.equal(it.cap.stats().throwBreaks,1);escapes++;it.game.destroy();
 }
});
check("fresh D succeeds through the last window tick and fails one tick later",()=>{
 for(const delay of [0,8,9,10]){
  const it=boot();grab(it);wait(it,delay);tick(it,["d"],["d"]);assert.equal(it.cap.stats().throwBreaks,delay<10?1:0);if(delay===10){assert.equal(it.a.throwBreak,0);shot(it,"window-expired");assert(it.words.includes("GRAB LOCKED"));wait(it,30);assert.equal(it.d.hp,it.d.maxHp-it.a.d.moves.throw.dmg);}it.game.destroy();
 }
});
check("holding D and a pre-grab buffered D cannot escape",()=>{
 for(const buffered of [false,true]){
  const it=boot(),q=it.game.__throws;it.a.pad=q.aiPad(-1);it.d.pad=q.playerPad();C.feed(it.input,mask(["d"])|(buffered?mask(["d"])<<16:0));assert(q.grab(it.a,it.d,80,130,true));
  for(let n=0;n<16;n++)tick(it,["d"]);assert.equal(it.cap.stats().throwBreaks,0);assert.equal(it.d.hp,it.d.maxHp-130);it.game.destroy();
 }
});
check("release and a new D press can break after holding at capture",()=>{const it=boot();grab(it);tick(it,["d"]);tick(it);tick(it,["d"],["d"]);assert.equal(it.cap.stats().throwBreaks,1);it.game.destroy();});
check("higher CPU levels sometimes break after their reaction delay, while novices do not",()=>{
 const it=boot(),q=it.game.__throws;let chosen=0,missed=0;q.train.dummy=5;
 for(let n=0;n<40;n++){
  q.reset();const [a,d]=q.fighters();a.pad=q.aiPad(-1);d.pad=q.aiPad(7);a.x=180*256;d.x=220*256;const before=it.cap.stats().throwBreaks;
  assert(q.grab(a,d,80,130,true));const expect=a.breakAt>0;if(expect){chosen++;assert.equal(a.breakAt,5);}else missed++;
  wait(it,12);assert.equal(it.cap.stats().throwBreaks-before,expect?1:0);
 }
 assert(chosen>0&&missed>0);q.reset();const [a,d]=q.fighters();a.pad=q.aiPad(-1);d.pad=q.aiPad(0);a.x=180*256;d.x=220*256;const before=it.cap.stats().throwBreaks,rng=it.emu.rngState();assert(q.grab(a,d,80,130,true));assert.equal(it.emu.rngState(),rng);assert.equal(a.breakAt,0);wait(it,12);assert.equal(it.cap.stats().throwBreaks,before);console.log("  CPU sample: "+chosen+" decisions to break / "+(chosen+missed)+" captures");it.game.destroy();
});
check("command grabs ignore D throughout their lift",()=>{
 for(const id of ["bailiff","vat"])for(const face of [1,-1]){
  const it=boot(id,"excel",0,face),q=it.game.__throws,sp=it.a.d.specials.find(s=>s.kind===6),dirs={2:["down"],3:["down",face>0?"right":"left"],4:[face>0?"left":"right"],6:[face>0?"right":"left"]};
  for(const [i,d] of sp.motion.entries()){if(i&&d===sp.motion[i-1]){tick(it);tick(it);}for(let t=0;t<3;t++){const held=dirs[d].slice(),keys=[];if(i===sp.motion.length-1&&t===2){held.push(["a","b","d"][sp.button]);keys.push(["a","b","d"][sp.button]);}tick(it,held,keys);}}
  for(let n=0;it.d.s!==13&&n<20;n++)tick(it);assert.equal(it.d.s,13);assert.equal(it.a.throwKind,2);assert.equal(it.a.throwBreak,0);it.a.pad=q.aiPad(-1);it.d.pad=q.playerPad();shot(it,id+"-"+face+"-command");assert(it.words.includes("COMMAND GRAB"));for(let n=0;n<18;n++)tick(it,["d"],["d"]);assert.equal(it.cap.stats().throwBreaks,0);assert.equal(it.d.hp,it.d.maxHp-sp.dmg);it.game.destroy();
 }
});
for(const owner of ["excel","audit"])check(owner+" travelling shot releases normal and command captives at grab, lift or the closed break window",()=>{
 for(const id of ["excel","bailiff","vat"])for(const slot of [0,1])for(const face of [1,-1])for(const delay of [0,5,12]){
  const it=boot(slot?owner:id,slot?id:owner,slot,face),q=it.game.__throws,a=it.a,d=it.d,normal=id==="excel",sp=d.d.specials.find(s=>s.speed),dmg=normal?a.d.moves.throw.dmg:a.d.specials.find(s=>s.kind===6).dmg;
  q.state.kind=1;a.pad=q.aiPad(-1);d.pad=q.aiPad(-1);
  // Keep a real travelling shot alive before capture, then bring its next
  // collision through the thrower's hurtbox. No strike resolver is bypassed.
  q.spawn(d,sp);const projectile=q.shots()[0];projectile.x=a.x+face*160*256;
  assert(q.grab(a,d,100,dmg,normal));if(delay)wait(it,delay);
  assert.equal(d.s,13);assert.equal(a.si,delay?1:0);assert.equal(d.y>0,delay>0);
  projectile.x=a.x-projectile.vx;tick(it);
  assert.equal(a.partner,null);assert.equal(a.throwKind,0);assert.equal(a.throwBreak,0);assert.equal(a.breakAt,0);assert.equal(a.s,9);assert.equal(d.s,10);
  assert.equal(a.hp,a.maxHp-sp.dmg);assert.equal(d.hp,d.maxHp);assert.equal(a.freeze,sp.freeze);assert.equal(q.fight.firstHit,d.slot);assert.equal(d.combo,0);assert.equal(a.comboDamage,0);assert(d.perfect);assert(!a.perfect);
  assert.equal(it.cap.stats().hits,1);assert.equal(it.cap.stats().throws,1);assert.equal(it.cap.stats().throwBreaks,0);
  if(id==="vat"&&slot===0&&face===1)shot(it,owner+"-interrupt-"+delay);
  wait(it,110);assert.equal(d.s,0);assert.equal(d.y,0);assert.equal(d.hp,d.maxHp);assert.equal(a.hp,a.maxHp-sp.dmg);assert.equal(it.cap.stats().hits,1);assert.equal(it.cap.stats().throwBreaks,0);it.game.destroy();
 }
});
check("a fatal projectile releases the captive before knockout or SETTLE UP",()=>{
 for(const slot of [0,1])for(const final of [false,true]){
  const it=boot("excel","bailiff",slot),q=it.game.__throws,a=it.a,d=it.d,sp=d.d.specials.find(s=>s.speed);q.state.kind=1;a.pad=q.aiPad(-1);d.pad=q.aiPad(-1);d.wins=final?1:0;a.hp=1;
  q.spawn(d,sp);const projectile=q.shots()[0];projectile.x=a.x-projectile.vx;
  assert(q.grab(a,d,100,180,slot===0));tick(it);
  assert.equal(a.hp,0);assert.equal(a.partner,null);assert.notEqual(d.s,13);assert.equal(d.hp,d.maxHp);assert.equal(q.fight.winner,d.slot);assert.equal(q.fight.phase,final?4:2);assert.equal(it.cap.stats().throwBreaks,0);assert.equal(it.cap.stats().hits,1);
  wait(it,80);assert.notEqual(d.s,13);assert.equal(d.y,0);assert.equal(d.hp,d.maxHp);it.game.destroy();
 }
});
check("interrupting after the toss preserves committed damage and the captive's fall",()=>{
 for(const id of ["excel","bailiff"])for(const slot of [0,1])for(const face of [1,-1]){
  const it=boot(slot?"audit":id,slot?id:"audit",slot,face),q=it.game.__throws,a=it.a,d=it.d,sp=d.d.specials.find(s=>s.speed);q.state.kind=1;a.pad=q.aiPad(-1);d.pad=q.aiPad(-1);
  q.spawn(d,sp);const projectile=q.shots()[0];projectile.x=a.x+face*160*256;assert(q.grab(a,d,100,130,id==="excel"));wait(it,15);assert.equal(d.s,10);assert.equal(d.hp,d.maxHp-130);while(q.fight.hitstop>0)tick(it);
  const vy=d.vy;projectile.x=a.x-projectile.vx;tick(it);assert.equal(a.s,9);assert.equal(a.partner,null);assert.equal(d.vy,vy-A.rules.gravity);assert.equal(d.hp,d.maxHp-130);assert.equal(q.fight.firstHit,a.slot);assert.equal(it.cap.stats().throwBreaks,0);
  wait(it,110);assert.equal(d.s,0);assert.equal(d.hp,d.maxHp-130);assert.equal(a.hp,a.maxHp-sp.dmg);it.game.destroy();
 }
});
check("deadline cleanup releases a captive even if its holder is already interrupted",()=>{
 const it=boot(),q=it.game.__throws;assert(q.grab(it.a,it.d,100,180,false));it.a.s=9;q.fight.winner=0;q.end(1);assert.equal(it.a.partner,null);assert.notEqual(it.d.s,13);assert.equal(it.d.hp,it.d.maxHp);wait(it,80);assert.equal(it.d.y,0);assert.equal(it.cap.stats().throwBreaks,0);it.game.destroy();
});
check("both wall directions separate wide fighters inside the arena",()=>{for(const face of [1,-1]){const it=boot("vat","bailiff",0,face,true);grab(it);tick(it,["d"],["d"]);for(const f of [it.a,it.d])assert(f.x>=24*256&&f.x<=456*256);assert.equal(Math.abs(it.a.x-it.d.x),(it.a.d.width+it.d.d.width+32)*256);shot(it,"wall-"+face);it.game.destroy();}});
check("pause and hit-stop freeze the available window",()=>{const it=boot("audit","excel",1),q=it.game.__throws;grab(it);wait(it,3);press(it,"start");const n=it.a.throwBreak;wait(it,40);assert.equal(it.a.throwBreak,n);press(it,"start");q.fight.hitstop=6;const held=it.a.throwBreak;wait(it,6);assert.equal(it.a.throwBreak,held);tick(it,["d"],["d"]);assert.equal(it.cap.stats().throwBreaks,1);it.game.destroy();});
check("practice reset and round resolution cancel pending windows",()=>{const it=boot(),q=it.game.__throws;grab(it);press(it,"select");assert(q.fighters().every(f=>f.throwBreak===0&&f.throwKind===0));it.game.destroy();const other=boot(),r=other.game.__throws;grab(other);r.fight.winner=0;r.end(1);assert.equal(other.a.throwBreak,0);tick(other,["d"],["d"]);assert.equal(other.cap.stats().throwBreaks,0);other.game.destroy();});
check("the lab cycles to a normal throw and permits repeated real-input breaks",()=>{
 const it=boot(),q=it.game.__throws;press(it,"start");for(let i=0;i<4;i++)press(it,"down");press(it,"left");assert.equal(q.train.pattern,3);shot(it,"lab-throw-option");assert(it.words.includes("THROW"));press(it,"start");let count=0;
 for(let t=0;t<600&&count<3;t++){const a=q.fighters()[1];if(a.throwBreak>0){tick(it,["d"],["d"]);count++;}else tick(it);}
 assert.equal(count,3);assert.equal(it.cap.stats().throwBreaks,3);assert.equal(q.train.patternCount,3);assert.equal(it.cap.stats().specials,0);assert.equal(q.fighters()[0].hp,q.fighters()[0].maxHp);shot(it,"lab-three-breaks");press(it,"select");assert.equal(q.train.pattern,3);assert.equal(q.train.patternCount,0);it.game.destroy();
});
check("every rival repeats the normal-throw lesson in both facings without casting a special",()=>{
 let breaks=0;
 for(const f of A.fighters)for(const face of [1,-1]){
  const it=boot("excel",f.id),q=it.game.__throws;press(it,"start");for(let i=0;i<4;i++)press(it,"down");press(it,"left");press(it,"start");const [d,a]=q.fighters();a.face=face;d.face=-face;a.x=(face>0?180:300)*256;d.x=a.x+face*(a.d.width+d.d.width+2)*256;
  let count=0;for(let t=0;t<700&&count<3;t++){if(a.throwBreak>0){tick(it,["d"],["d"]);count++;}else tick(it);}
  assert.equal(count,3,f.id+" face "+face);assert.equal(it.cap.stats().throwBreaks,3);assert.equal(it.cap.stats().throws,3);assert.equal(it.cap.stats().specials,0);assert.equal(q.train.patternCount,3);assert.equal(d.hp,d.maxHp);breaks+=count;it.game.destroy();
 }
 console.log("  all-rival lessons: "+breaks+" real-input escapes without a special cast");
});
if(sounds.length){assert.equal(sounds.length,escapes);for(const rows of sounds)assert.deepEqual(rows,sounds[0]);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-throw-sound-"));
try{const binary=path.join(tmp,"render");execFileSync("cc",["-O2","-std=c99","-I"+path.join(__dirname,"../firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(__dirname,"../firmware/console/snd.c"),"-o",binary]);const rows=sounds[0],input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(binary,[],{input});assert.deepEqual(wav,execFileSync(binary,[],{input}));assert.equal(wav.readUInt32LE(24),22050);let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>=22094)tail=Math.max(tail,v);}assert(peak>500&&peak<12000);assert.equal(tail,0);fs.writeFileSync(path.join(out,"throw-break.wav"),wav);console.log("throw break native peak "+peak);cues++;}finally{fs.rmSync(tmp,{recursive:true,force:true});}}
console.log("throw-check-final-demand: "+checks+" checks, "+pictures+" screens, "+escapes+" bilateral escapes and "+cues+" native cues passed");
