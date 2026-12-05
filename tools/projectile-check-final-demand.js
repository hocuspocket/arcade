// Boss flight/impact art through the real pad, including mirroring, clocks,
// blocked shots and reset. Impact programs also run through the native C mixer.
"use strict";
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path");
const {execFileSync} = require("child_process");
const SIM = require("./sim-final-demand"), C = require("./sim-common");
const A = require("../games/final-demand/assets"), K = SIM.KEY;
const root = path.resolve(__dirname, ".."), outdir = path.join(__dirname, "final-demand-preview", "projectiles");
fs.mkdirSync(outdir, {recursive:true});
function mask(keys) { return keys.reduce((v,k) => v | (1 << K[k]),0); }
function wait(it,n) { SIM.run(it,n,[]); }
function hold(it,keys,n) { SIM.run(it,n,Array(n).fill(mask(keys))); }
function press(it,key,held) { SIM.run(it,1,[mask(held || []) | ((1 << K[key]) << 16)]); }
function digest(it) { const d = new Int32Array(256); return Array.from(d.slice(0,it.cap.digest(d))); }
function motion(it,sp) {
  const face = digest(it)[17], dirs = {2:["down"],4:[face>0?"left":"right"],6:[face>0?"right":"left"]}, tape = [];
  sp.motion.forEach((d,i) => {
    if (i && d === sp.motion[i-1]) tape.push(0,0);
    for (let j=0;j<3;j++) tape.push(mask(dirs[d]));
  });
  const key = ["a","b","d"][sp.button];
  tape[tape.length-1] |= (1 << K[key]) | ((1 << K[key]) << 16);
  SIM.run(it,tape.length,tape);
}
function boot(id,stage,mirrored) {
  const it = SIM.boot({start:"practice",p1:id,p2:"excel",stage:stage},{text:true});
  if (mirrored) {
    hold(it,["right"],80); press(it,"d",["right"]); wait(it,160); hold(it,["right"],85);
  } else hold(it,["left"],85);
  wait(it,1); assert.equal(digest(it)[17],mirrored?-1:1);
  return it;
}
function observer(it,sp) {
  const group = it.ctx.FINAL_DEMAND_BANKS[it.cap.stats().p1].shots[sp.shotArt], refs = new Map();
  for (const phase of ["flight","burst"]) group[phase].forEach((spr,i) => refs.set(spr,phase+i));
  const g = it.cap.con.gfx, blit = g.blit, seq = it.cap.con.snd.seq, sounds = [];
  let calls = [], blocks = 0;
  g.blit = function(spr,x,y,flip,map) {
    if (refs.has(spr)) {
      assert.equal(map[1],A.bands.p1,"effect uses the owner's palette band");
      calls.push({frame:refs.get(spr),x,y,flip:!!flip});
    }
    if (it.ctx.FINAL_DEMAND_ASSETS.effects.spark.includes(spr) && map) blocks++;
    blit(spr,x,y,flip,map);
  };
  it.cap.con.snd.seq = rows => {sounds.push(JSON.parse(JSON.stringify(rows)));seq(rows);};
  return {
    sounds,
    draw() {
      calls = []; blocks = 0;
      const before = digest(it), rng = it.emu.rngState(); it.game.draw();
      const result = calls.slice(), px = Uint8Array.from(it.emu.fb()); calls = []; it.game.draw();
      assert.deepEqual(calls,result); assert.deepEqual(Uint8Array.from(it.emu.fb()),px);
      assert.deepEqual(digest(it),before,"drawing effects changes no game state"); assert.equal(it.emu.rngState(),rng);
      return result;
    },
    blocked() { return blocks; }
  };
}
const programs = {}, cases = [];
for (const id of ["vat","algorithm"]) for (const sp of A.fighters.find(f => f.id===id).specials.filter(s => s.shotArt >= 0)) cases.push({id,sp});
let checks = 0, pictures = 0;
for (const {id,sp} of cases) for (const mirrored of [false,true]) for (const stage of [id==="vat"?"vat":"core","wastes"]) {
  const it = boot(id,stage,mirrored), obs = observer(it,sp), hits = it.cap.stats().hits;
  const label = id+"-"+sp.id+"-"+(mirrored?"left":"right")+"-"+stage, seen = new Set();
  let paused = false, hitstop = false;
  motion(it,sp);
  assert.equal(it.cap.stats().training.move,sp.name);
  for (let t=0;t<150;t++) {
    wait(it,1);
    const calls = obs.draw();
    for (const c of calls) {
      assert.equal(c.flip,mirrored,label+" mirrors its travel direction");
      if (!seen.has(c.frame)) {
        seen.add(c.frame);
        if (c.frame==="flight2" || c.frame==="burst1" || c.frame==="burst2") {
          C.snapshot(it,path.join(outdir,label+"-"+c.frame+".png"),3); pictures++;
        }
      }
    }
    if (!paused && calls.some(c => c.frame==="flight1")) {
      press(it,"start"); wait(it,24); assert.deepEqual(obs.draw(),calls,"pause freezes flight position and phase");
      press(it,"start"); paused=true;
    }
    if (!hitstop && calls.some(c => c.frame==="burst0")) {
      wait(it,3); assert.deepEqual(obs.draw(),calls,"hit-stop holds the first impact frame"); hitstop=true;
    }
    if (seen.size===8 && !calls.length) break;
  }
  assert.equal(seen.size,8,label+" plays four flight and four burst frames: "+Array.from(seen));
  assert(paused && hitstop); assert.equal(it.cap.stats().hits,hits+1,"one projectile deals one hit");
  assert.equal(obs.sounds.length,2,"one startup sound and one impact sound");
  if (programs[sp.sound]) assert.deepEqual(obs.sounds[1],programs[sp.sound]);
  else programs[sp.sound]=obs.sounds[1];
  press(it,"select"); assert.equal(obs.draw().length,0,"reset clears the effect"); assert.equal(it.cap.stats().shots,0);
  it.game.destroy(); checks++; console.log("ok "+label+": phases, anchoring, pause, hit-stop, single hit and reset");
}
for (const {id,sp} of cases) {
  const it=boot(id,id==="vat"?"vat":"core",false), obs=observer(it,sp);
  press(it,"start");
  for(let i=0;i<(sp.low?3:2);i++) press(it,"right");
  press(it,"start");
  const before=it.cap.stats().blocks;
  motion(it,sp); let blue=false;
  for(let t=0;t<130;t++) {
    wait(it,1); const calls=obs.draw();
    assert(!calls.some(c=>c.frame.startsWith("burst")),"a block does not show a successful-hit burst");
    blue=blue || obs.blocked()>0;
  }
  assert.equal(it.cap.stats().blocks,before+1); assert(blue,"guard retains the blue block spark");
  it.game.destroy();checks++;console.log("ok "+id+"-"+sp.id+": blocked shot keeps blue feedback");
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-projectile-sfx-"));
try {
  const binary=path.join(tmp,"render");
  execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
  assert.equal(Object.keys(programs).length,3);
  assert.equal(new Set(Object.values(programs).map(p=>JSON.stringify(p))).size,3,"three distinct impact programs");
  for(const [id,rows] of Object.entries(programs)) {
    let tick=0,end=0;
    for(const row of rows) {assert(row.every(Number.isInteger));tick+=row[0];end=Math.max(end,tick+row[3]);}
    assert(end<=12,id+" finishes promptly");
    const input=rows.length+"\n"+rows.map(row=>row.join(" ")).join("\n")+"\n";
    const wav=execFileSync(binary,[],{input}); assert.deepEqual(wav,execFileSync(binary,[],{input}));
    assert.equal(wav.toString("ascii",0,4),"RIFF");assert.equal(wav.readUInt32LE(24),22050);
    let peak=0,tail=0;
    for(let i=44;i<wav.length;i+=2) {const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>44+22050)tail=Math.max(tail,v);}
    assert(peak>500 && peak<12000,id+" mixing headroom: "+peak);assert.equal(tail,0);
    fs.writeFileSync(path.join(outdir,id+".wav"),wav);console.log(id+": native C peak "+peak+", "+end+" ticks, repeatable and silent tail");
  }
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
console.log("projectile-check-final-demand: "+checks+" real-pad cases, "+pictures+" screenshots and three native C impact programs passed");
