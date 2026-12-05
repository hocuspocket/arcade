// Exercise the training lab through the actual pad, with no private-state probe.
// Also photographs all six Final Notices at their preparation, impact and result.
"use strict";
const assert = require("assert");
const path = require("path");
const SIM = require("./sim-final-demand");
const C = require("./sim-common");
const A = require("../games/final-demand/assets");
const K = SIM.KEY;
let checks = 0, pictures = 0;
function mask(keys) { return keys.reduce((v,k) => v | (1 << K[k]),0); }
function wait(it,n) { SIM.run(it,n,[]); }
function press(it,key,held) { SIM.run(it,1,[mask(held || []) | ((1 << K[key]) << 16)]); }
function hold(it,keys,n) { SIM.run(it,n,Array(n).fill(mask(keys))); }
function boot(p1,p2) {
  const cfg = {start:"practice",p1:p1 || "excel",p2:p2 || "audit"};
  if (p1 === "vat" || p1 === "algorithm") cfg.stage = p1 === "vat" ? "vat" : "core";
  const it = SIM.boot(cfg,{text:true});
  const g=it.cap.con.gfx, glyphs=it.ctx.window.ROM.font.glyphs;
  for(const method of ["text","textC","textR"]){
    const original=g[method];
    g[method]=function(s,x,y,col,scale){
      const sc=scale || 1,w=(s.length*6-1)*sc,left=method==="textC"?x-(w>>1):method==="textR"?x-w:x;
      assert(left>=0 && left+w<=320 && y>=0 && y+7*sc<=240,"text outside screen: "+s);
      const state=it.cap.stats();
      // Readouts move below airborne action; ground and finisher instructions
      // stay above the fighters. Projectile glyphs belong in the arena itself.
      if (col<A.bands.fx && !state.paused && state.phase!==5 && (state.training.display || state.training.drill) && y>=40 && y<230) {
        const d=digest(it),airborne=d[9]>0||d[23]>0;
        if(airborne&&!state.training.drill){
          assert(y===200||y===213,"airborne readout must stay below the action: "+s);
          const highX=d[9]>=d[23]?d[8]:d[22],right=(highX>>8)-d[7]>160;
          assert(right?left+w===312:left===8,"airborne readout must sit on the airborne fighter's side: "+s);
        }else assert(y+7*sc<=64,"grounded readout must stay above the fighters: "+s);
      }
      for(const ch of s.toUpperCase()) assert(glyphs[ch],"missing glyph: "+ch);
      original(s,x,y,col,scale);
    };
  }
  return it;
}
function shot(it,name) { it.game.draw(); C.snapshot(it,path.join(__dirname,"training-tk-"+name+".png"),3); pictures++; }
function digest(it) { const d=new Int32Array(256); it.cap.digest(d); return d; }
function fighterPixels(it) {
  it.game.draw();
  // Rim lighting can borrow either fighter's colours. Count only this fighter's
  // side of their midpoint, below the HUD and above the floor diagnostics.
  const d=digest(it), middle=(((d[8]+d[22])>>9)-d[7]), left=d[8]<d[22];
  return it.emu.fb().reduce((n,p,i)=>n+(i>=48*320 && i<225*320 && (left?i%320<middle:i%320>=middle) && p>=A.bands.p1 && p<A.bands.p2 ? 1 : 0),0);
}
function option(it,row,changes) {
  if(!it.cap.stats().paused) press(it,"start");
  assert.equal(it.cap.stats().dossier,2,"practice pauses into the lab");
  while(it.cap.stats().training.row!==row) press(it,"down");
  for(let i=0;i<changes;i++) press(it,"right");
}
function check(name,fn) { fn(); checks++; console.log("ok "+name); }
function motion(it,m) {
  const forward=digest(it)[17]>0?"right":"left", back=forward==="right"?"left":"right";
  const dirs={1:["down",back],2:["down"],3:["down",forward],4:[back],6:[forward],7:["up",back],8:["up"],9:["up",forward]};
  const tape=[];
  m.motion.forEach((d,i)=>{
    if(i && d===m.motion[i-1]) tape.push(0,0);
    for(let j=0;j<3;j++) tape.push(mask(dirs[d]));
  });
  const button=["a","b","d"][m.button];
  tape[tape.length-1]|=(1<<K[button])|((1<<K[button])<<16);
  SIM.run(it,tape.length,tape);
}
check("lab pages, opponents and settings remain usable while paused",()=>{
  const it=boot(); option(it,0,2); shot(it,"guard-menu");
  press(it,"c"); assert.equal(it.cap.stats().dossier,0); shot(it,"dossier");
  press(it,"c"); assert.equal(it.cap.stats().dossier,1); shot(it,"moves");
  press(it,"c"); assert.equal(it.cap.stats().dossier,2);
  option(it,1,5); assert.equal(it.cap.stats().p2,"vat"); shot(it,"vat-menu");
  option(it,1,1); assert.equal(it.cap.stats().p2,"algorithm");
  option(it,3,2); assert.equal(it.cap.stats().training.display,3);
  press(it,"start"); wait(it,3); shot(it,"algorithm-boxes");
  press(it,"start"); press(it,"select"); assert.equal(it.cap.stats().mode,2);
});
check("high guard blocks a jab and loses to a low kick",()=>{
  const it=boot(); option(it,0,2); press(it,"start"); hold(it,["right"],40);
  press(it,"a"); wait(it,25); assert(it.cap.stats().blocks>0); assert.equal(it.cap.stats().hp[1],1000);
  press(it,"b",["down"]); hold(it,["down"],15); assert(it.cap.stats().hp[1]<1000);
  assert.equal(it.cap.stats().training.move,"LOW KICK"); assert(it.cap.stats().training.damage>0); shot(it,"low-beats-high-guard");
  wait(it,120); assert.equal(it.cap.stats().hp[1],1000,"a guarding dummy replenishes too");
});
check("crouching guard blocks lows",()=>{
  const it=boot(); option(it,0,3); press(it,"start"); hold(it,["right"],40);
  press(it,"b",["down"]); hold(it,["down"],15);
  assert(it.cap.stats().blocks>0); assert.equal(it.cap.stats().hp[1],1000);
});
check("Non-Dom's new forward low kick beats high guard and loses to low guard",()=>{
  for(const dummy of [2,3]) {
    const it=boot("nondom"); option(it,0,dummy); option(it,3,2); press(it,"start");
    hold(it,["right"],40); hold(it,["down"],8); shot(it,"nondom-crouch-"+dummy);
    press(it,"b",["down"]); hold(it,["down"],7);
    const state=it.cap.stats(),digest=new Int32Array(256);it.cap.digest(digest);
    assert.equal(A.frames[digest[18]],"lowkick","down+B reaches the painted boot strike");
    if(dummy===2) assert(state.hp[1]<1000,"the boot hits a standing guard low");
    else {assert.equal(state.hp[1],1000);assert(state.blocks>0,"a crouching guard blocks the boot");}
    shot(it,"nondom-lowkick-"+dummy);
  }
});
check("guard after a hit blocks a follow-up with a recoverable gap",()=>{
  const it=boot(); option(it,0,4); press(it,"start"); hold(it,["right"],40);
  press(it,"a"); wait(it,28); assert(it.cap.stats().training.guarded); assert(it.cap.stats().hits>0);
  const blocks=it.cap.stats().blocks; press(it,"a"); wait(it,20);
  assert(it.cap.stats().blocks>blocks); shot(it,"guard-after-hit");
});
check("sparring partner attacks, and changing modes clears its plan",()=>{
  const it=boot(); option(it,0,5); press(it,"start"); wait(it,700);
  assert(it.cap.stats().hits>0,"sparring partner engages");
  option(it,0,1); press(it,"start"); wait(it,120);
  assert.deepEqual(Array.from(it.cap.stats().hp),[1000,1000]);
  assert.equal(it.cap.stats().states[1],0);
});
check("Select resets a grab and a live projectile without leaving stale inputs",()=>{
  const it=boot(); hold(it,["right"],40); press(it,"d",["right"]);
  assert.equal(it.cap.stats().states[0],14,"a real forward+D grabs");
  press(it,"select"); assert.deepEqual(Array.from(it.cap.stats().states),[0,0]);
  assert.equal(it.cap.stats().training.count,0);
  motion(it,A.fighters[0].specials[0]); wait(it,10); assert(it.cap.stats().shots>0);
  press(it,"select"); assert.equal(it.cap.stats().shots,0); wait(it,30);
  assert.deepEqual(Array.from(it.cap.stats().hp),[1000,1000]);
});
for (const id of ["vat","algorithm"]) {
  check(id+" walks through six poses forward and backward",()=>{
    const it=boot(id,"excel"), seq=["walk1","walk2","walk3","walk4","walk5","walk6"];
    for (const key of ["right","left"]) {
      const seen=[], start=digest(it)[8];
      for(let t=0;t<30;t++) {
        hold(it,[key],1); const d=digest(it), frame=A.frames[d[18]];
        if (seen[seen.length-1]!==frame) seen.push(frame);
        assert.equal(d[9],0,"walking keeps the feet on the floor");
        if(key==="right" && (t===0 || t===15)) shot(it,id+"-"+frame);
      }
      const want=key==="right"?seq:seq.slice().reverse();
      assert.deepEqual(seen,want.concat(want[0]),"the loop wraps without an idle frame");
      assert(key==="right"?digest(it)[8]>start:digest(it)[8]<start);
    }
  });
  for (const bossThrows of [true,false]) check((bossThrows?id+" throws Excel":"Excel throws "+id)+" at physical contact",()=>{
    const it=boot(bossThrows?id:"excel",bossThrows?"excel":id), initial=it.cap.stats().hp[1];
    hold(it,["right"],80); press(it,"d",["right"]);
    assert.equal(it.cap.stats().states[0],14,"forward+D can reach past body separation");
    const seen=new Set(); let damageEvents=0, hp=initial;
    for(let t=0;t<65;t++) {
      const d=digest(it), frame=A.frames[d[18]], now=it.cap.stats().hp[1];
      if(now<hp) damageEvents++; hp=now;
      if(!seen.has(frame)) {
        seen.add(frame);
        if(frame==="heave") { assert(d[23]>0,"the victim is lifted"); if(bossThrows) shot(it,id+"-heave"); }
        if(frame==="toss") { assert(d[22]<d[8],"the victim is released behind the thrower"); if(bossThrows) shot(it,id+"-toss"); }
      }
      wait(it,1);
    }
    assert(seen.has("heave") && seen.has("toss"));
    assert.equal(damageEvents,1,"the throw damages once");
    const damage=A.fighters.find(f=>f.id===(bossThrows?id:"excel")).moves.throw.dmg;
    assert.equal(hp,initial-damage); assert.equal(it.cap.stats().throws,1);
  });
}
check("VAT charges with its shoulder after the visible windup",()=>{
  const it=boot("vat","excel"), sp=A.fighters.find(f=>f.id==="vat").specials[0];
  motion(it,sp); const x=digest(it)[8];
  assert.equal(A.frames[digest(it)[18]],"sp1a"); shot(it,"vat-rush-windup");
  wait(it,19); assert.equal(A.frames[digest(it)[18]],"sp1b"); assert(digest(it)[8]>x); shot(it,"vat-rush");
  wait(it,35); assert.equal(it.cap.stats().hits,1); assert.equal(it.cap.stats().hp[1],1000-sp.dmg);
});
check("VAT gathers its projectile before the open-palm release",()=>{
  const it=boot("vat","excel"), sp=A.fighters.find(f=>f.id==="vat").specials[1];
  hold(it,["left"],20); wait(it,2);
  motion(it,sp); assert.equal(A.frames[digest(it)[18]],"sp2a"); assert.equal(it.cap.stats().shots,0); shot(it,"vat-shot-gather");
  wait(it,sp.seq[1]-1); assert.equal(A.frames[digest(it)[18]],"sp2b"); assert.equal(it.cap.stats().shots,1); shot(it,"vat-shot-release");
});
check("VAT chambers its knee before a turning kick connects",()=>{
  const it=boot("vat","excel"), move=A.fighters.find(f=>f.id==="vat").moves.roundhouse;
  hold(it,["right"],80); press(it,"b",["left"]);
  assert.equal(A.frames[digest(it)[18]],"kchamber"); shot(it,"vat-kick-chamber");
  wait(it,move.seq[1]-1); assert.equal(A.frames[digest(it)[18]],"roundhouse"); shot(it,"vat-turning-kick");
  assert.equal(it.cap.stats().hits,1); assert.equal(it.cap.stats().hp[1],1000-move.dmg);
});
check("Algorithm casts use separate release and low-gather poses",()=>{
  const it=boot("algorithm","excel"), f=A.fighters.find(f=>f.id==="algorithm");
  motion(it,f.specials[0]); wait(it,f.specials[0].seq[1]-1);
  assert.equal(A.frames[digest(it)[18]],"sp1b"); assert(it.cap.stats().shots>0); shot(it,"algorithm-stream");
  press(it,"select"); motion(it,f.specials[1]);
  assert.equal(A.frames[digest(it)[18]],"sp2a"); assert.equal(it.cap.stats().shots,0); shot(it,"algorithm-storm-gather");
  wait(it,f.specials[1].seq[1]-1); assert.equal(A.frames[digest(it)[18]],"sp2b"); assert(it.cap.stats().shots>0); shot(it,"algorithm-storm-release");
});
function bossContact(id,mirrored,dummy) {
  const it=boot(id,"excel");option(it,0,dummy);option(it,3,2);press(it,"start");
  if(mirrored) {hold(it,["right"],80);press(it,"d",["right"]);wait(it,160);}
  hold(it,[mirrored?"left":"right"],80);
  assert.equal(digest(it)[17],mirrored?-1:1);return it;
}
check("VAT chains its rotated cross and standing guard stops both punches in either facing",()=>{
  for(const mirrored of [false,true]) for(const dummy of [0,2,3]) {
    const it=bossContact("vat",mirrored,dummy),before=it.cap.stats(),side=mirrored?"left":"right";
    const f=A.fighters.find(f=>f.id==="vat"),blocked=dummy===2;
    press(it,"a");wait(it,f.moves.jab.seq[1]-1);
    assert.equal(A.frames[digest(it)[18]],"jab");
    assert.equal(it.cap.stats().hits,before.hits+(blocked?0:1));
    assert.equal(it.cap.stats().blocks,before.blocks+(blocked?1:0));
    if(dummy===0)shot(it,"vat-jab-"+side);
    while(digest(it)[6])wait(it,1);
    press(it,"a");wait(it,f.moves.cross.seq[1]-1);
    assert.equal(A.frames[digest(it)[18]],"cross");
    assert.equal(it.cap.stats().hits,before.hits+(blocked?0:2));
    assert.equal(it.cap.stats().blocks,before.blocks+(blocked?2:0));
    assert.equal(it.cap.stats().hp[1],before.hp[1]-(blocked?0:110));
    shot(it,"vat-cross-"+side+"-"+dummy);
    wait(it,40);assert.equal(it.cap.stats().states[0],0,"the heavy cross finishes recovering");
    if(!blocked){assert.equal(it.cap.stats().training.damage,110);assert.equal(it.cap.stats().training.hits,2);}
    it.game.destroy();
  }
});
check("Algorithm chains a distinct rear-hand cross after its jab in both facings",()=>{
  for(const mirrored of [false,true]) {
    const it=bossContact("algorithm",mirrored,0),before=it.cap.stats(),side=mirrored?"left":"right";
    press(it,"a");for(let t=0;t<30 && it.cap.stats().hits===before.hits;t++)wait(it,1);
    assert.equal(it.cap.stats().hits,before.hits+1);assert.equal(A.frames[digest(it)[18]],"jab");shot(it,"algorithm-jab-"+side);
    while(digest(it)[6])wait(it,1);
    press(it,"a");wait(it,A.fighters.find(f=>f.id==="algorithm").moves.cross.seq[1]-1);
    assert.equal(A.frames[digest(it)[18]],"cross");assert.equal(it.cap.stats().hits,before.hits+2);shot(it,"algorithm-cross-"+side);
    wait(it,40);assert.equal(it.cap.stats().hp[1],before.hp[1]-95);assert.equal(it.cap.stats().training.damage,95);
    assert.equal(it.cap.stats().training.hits,2);it.game.destroy();
  }
});
check("Algorithm's turning kick has a visible knee windup and respects guard in both facings",()=>{
  for(const mirrored of [false,true]) for(const dummy of [0,2,3]) {
    const it=bossContact("algorithm",mirrored,dummy),before=it.cap.stats(),side=mirrored?"left":"right";
    const windup=A.fighters.find(f=>f.id==="algorithm").moves.roundhouse.seq[1];
    assert(windup>=12,"the extended kick gives time to read its knee chamber");
    press(it,"b",[mirrored?"right":"left"]);wait(it,windup-2);
    assert.equal(A.frames[digest(it)[18]],"kchamber");assert.equal(it.cap.stats().hp[1],before.hp[1]);
    assert.equal(it.cap.stats().hits,before.hits);assert.equal(it.cap.stats().blocks,before.blocks);
    if(dummy===0)shot(it,"algorithm-knee-"+side);
    wait(it,1);assert.equal(A.frames[digest(it)[18]],"roundhouse");
    const blocked=dummy===2;
    assert.equal(it.cap.stats().hp[1],before.hp[1]-(blocked?0:110));
    assert.equal(it.cap.stats().hits,before.hits+(blocked?0:1));assert.equal(it.cap.stats().blocks,before.blocks+(blocked?1:0));
    shot(it,"algorithm-roundhouse-"+side+"-"+dummy);
    wait(it,40);assert.equal(it.cap.stats().states[0],0,"the extended recovery completes");it.game.destroy();
  }
});
check("a travelling wave hits from behind after the Algorithm relocates",()=>{
  const it=boot("algorithm","excel"), f=A.fighters.find(f=>f.id==="algorithm");
  option(it,0,3); option(it,3,2); press(it,"start"); hold(it,["left"],85);
  motion(it,f.specials[1]); wait(it,61); assert.equal(it.cap.stats().shots,1); shot(it,"wave-before-crossover");
  motion(it,f.specials[2]); wait(it,11);
  const crossed=digest(it); assert(crossed[8]>crossed[22]); assert.equal(crossed[31],1,"guard faces the relocated caster");
  assert.equal(it.cap.stats().shots,1);shot(it,"wave-after-crossover");
  for(let t=0;t<60 && !it.cap.stats().hits;t++)wait(it,1);
  assert.equal(it.cap.stats().hits,1);assert.equal(it.cap.stats().blocks,0,"the wave arrives behind the guard");
  assert.equal(it.cap.stats().training.damage,110);assert.equal(digest(it)[31],-1,"the reaction faces the incoming wave");
  shot(it,"wave-rear-impact");const x=digest(it)[22];wait(it,16);
  assert(digest(it)[22]>x,"the wave pushes right even though its caster is on the right");
  it.game.destroy();
});
check("projectile diagnostics show the launch span, compact box and travel arrow in both facings",()=>{
  for(const mirrored of [false,true]) {
    const it=boot("vat","excel"),sp=A.fighters.find(f=>f.id==="vat").specials[1];
    option(it,3,2);press(it,"start");
    if(mirrored) {hold(it,["right"],80);press(it,"d",["right"]);wait(it,160);}
    hold(it,[mirrored?"right":"left"],85);
    const g=it.cap.con.gfx, frame=g.frame, pixel=g.pixel;let rects=[],points=[];
    g.frame=function(x,y,w,h,col){if(col===A.ui.red)rects.push([x,y,w,h]);frame(x,y,w,h,col);};
    g.pixel=function(x,y,col){if(col===A.ui.red)points.push([x,y]);pixel(x,y,col);};
    function readBoxes() {rects=[];points=[];const before=digest(it),rng=it.emu.rngState();it.game.draw();assert.deepEqual(digest(it),before);assert.equal(it.emu.rngState(),rng);return rects;}
    motion(it,sp);wait(it,sp.seq[1]-1);
    const d=digest(it),face=d[17],sx=d[40]>>8,ox=(d[8]+face*34*256)>>8,y=A.rules.floorY-sp.spawnY-7;
    assert.equal(face,mirrored?-1:1);assert.equal(it.cap.stats().shots,1);
    assert.deepEqual(readBoxes(),[[Math.min(sx,ox)-9-d[7],y,Math.abs(sx-ox)+19,15]],"first frame shows the real launch span");
    assert(points.some(p=>p[0]===sx-d[7]+face*2 && p[1]===y-5),"arrow points along flight");
    shot(it,"projectile-span-"+(mirrored?"left":"right"));
    wait(it,1);const next=digest(it);
    assert.deepEqual(readBoxes(),[[(next[40]>>8)-next[7]-9,y,19,15]],"later frames show only the shot body");
    shot(it,"projectile-box-"+(mirrored?"left":"right"));
    press(it,"select");assert.equal(readBoxes().length,0,"reset clears the projectile diagnostic");it.game.destroy();
  }
});
check("Algorithm shows its tell, vanishes, then arrives facing the opponent",()=>{
  const it=boot("algorithm","excel"), sp=A.fighters.find(f=>f.id==="algorithm").specials[2];
  motion(it,sp); const x=digest(it)[8];
  assert.equal(A.frames[digest(it)[18]],"sp3a"); assert(fighterPixels(it)>500); shot(it,"algorithm-relocate-tell");
  wait(it,5); assert.equal(digest(it)[8],x); assert.equal(fighterPixels(it),0,"the disappearance is complete"); shot(it,"algorithm-relocate-vanished");
  wait(it,6); const d=digest(it);
  assert(d[8]>d[22]); assert.equal(d[17],-1); assert.equal(A.frames[d[18]],"sp3b");
  assert(fighterPixels(it)>500); shot(it,"algorithm-relocate-arrival");
  wait(it,14); assert.equal(it.cap.stats().states[0],0); assert.equal(it.cap.stats().specials,1);
});
check("input history follows facing after a cross-over and remains bounded",()=>{
  const it=boot(); motion(it,A.fighters[0].specials[2]); wait(it,30);
  const digest=new Int32Array(256); it.cap.digest(digest); assert.equal(digest[17],-1);
  hold(it,["right"],1); let s=it.cap.stats().training;
  assert.equal(s.inputs[(s.head-1)&7]&15,4,"physical right is BACK while facing left");
  for(let i=0;i<20;i++) { hold(it,[i&1?"left":"right"],2); wait(it,1); }
  s=it.cap.stats().training; assert.equal(s.inputs.length,8); assert.equal(s.count,8);
});
for(const f of A.fighters.filter(f=>f.playable)) check(f.id+" Final Notice drill waits, completes and repeats without rewards",()=>{
  const it=boot(f.id); option(it,2,1); press(it,"start"); wait(it,400);
  assert.equal(it.cap.stats().phase,4,"the drill has no deadline"); shot(it,f.id+"-command");
  motion(it,f.finisher); assert.equal(it.cap.stats().phase,5,"real command starts the finisher");
  assert.equal(it.cap.stats().finisher,f.finisher.name);
  let elapsed=1;
  for(const t of [16,60,105,170]){wait(it,t-elapsed);elapsed=t;shot(it,f.id+"-finale-"+t);}
  wait(it,40); const s=it.cap.stats();
  assert.equal(s.phase,4); assert.equal(s.finishers,1); assert.equal(s.matches,0); assert.equal(s.rounds,0);
  assert.equal(s.save.fin,0); assert(s.save.best.every(n=>n===0));
  assert.deepEqual(Array.from(s.wins),[0,0]); assert.equal(s.states[1],15);
});
check("ordinary attacks cannot knock the Final Notice dummy out of the drill",()=>{
  const it=boot(); option(it,2,1); press(it,"start");
  press(it,"d",["right"]); wait(it,70); assert.equal(it.cap.stats().phase,4); assert.equal(it.cap.stats().states[1],15);
  assert.equal(it.cap.stats().throws,0);
});
check("training diagnostics draw without changing state or RNG",()=>{
  const a=boot(),b=boot();
  for(const it of [a,b]) { option(it,3,2); press(it,"start"); hold(it,["right"],30); }
  const tape=Array(180).fill(0); tape[0]=(1<<K.a)<<16; tape[8]=(1<<K.a)<<16;
  const x=SIM.run(a,tape.length,tape,1),y=SIM.run(b,tape.length,tape,0);
  assert.equal(x.stateRoll,y.stateRoll); assert.equal(a.emu.rngState(),b.emu.rngState());
});
check("finale rendering is deterministic and restores the arena palette",()=>{
  const a=boot(),b=boot();
  const palette=Array.from(a.palette().slice(A.bands.stage*3));
  for(const it of [a,b]) { option(it,2,1); press(it,"start"); motion(it,A.fighters[0].finisher); }
  assert.notDeepEqual(Array.from(a.palette().slice(A.bands.stage*3)),palette,"the finale dims the arena");
  const x=SIM.run(a,210,[],1),y=SIM.run(b,210,[],0);
  assert.equal(x.stateRoll,y.stateRoll);
  assert.deepEqual(Array.from(a.palette().slice(A.bands.stage*3)),palette);
  assert.deepEqual(Array.from(b.palette().slice(A.bands.stage*3)),palette);
});
check("resetting during a finisher restores the palette and the drill",()=>{
  const it=boot(),palette=Array.from(it.palette());
  option(it,2,1); press(it,"start"); motion(it,A.fighters[0].finisher); wait(it,100);
  assert.equal(it.cap.stats().phase,5);
  press(it,"select"); assert.equal(it.cap.stats().phase,4);
  assert.deepEqual(Array.from(it.palette()),palette);
  assert.equal(it.cap.stats().training.count,0);
  assert.equal(it.cap.stats().shots,0);
  assert.deepEqual(Array.from(it.cap.stats().wins),[0,0]);
});
console.log("training-check-final-demand: "+checks+" checks and "+pictures+" screens passed");
