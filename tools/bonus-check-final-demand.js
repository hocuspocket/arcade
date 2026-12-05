// Real-pad coverage for the arcade intermission and its one-time appeal reward.
"use strict";
const assert = require("assert"), fs = require("fs"), path = require("path"), os = require("os");
const {execFileSync} = require("child_process");
const SIM = require("./sim-final-demand"), C = require("./sim-common"), A = require("../games/final-demand/assets");
const B = require("./build-final-demand"), out = path.join(__dirname, "final-demand-preview", "bonus");
fs.mkdirSync(out, {recursive:true});
let checks = 0, pictures = 0;
const mask = keys => keys.reduce((n,k) => n | (1 << SIM.KEY[k]), 0);
function tick(it, held = [], edges = []) { SIM.run(it, 1, [mask(held) | (mask(edges) << 16)]); }
function wait(it, n, held = []) { SIM.run(it, n, Array(n).fill(mask(held))); }
function press(it, key) { tick(it, [key], [key]); tick(it); }
function boot(id = "excel", tier = 0) {
  const it = SIM.boot({start:"bonus",p1:id,tier:String(tier),seed:"41"}, {text:true});
  it.sounds = [];
  const seq = it.cap.con.snd.seq;
  it.cap.con.snd.seq = rows => { it.sounds.push(JSON.parse(JSON.stringify(rows))); seq(rows); };
  const gfx = it.cap.con.gfx, glyphs = it.ctx.window.ROM.font.glyphs;
  for (const key of ["text","textC","textR"]) {
    const original = gfx[key];
    gfx[key] = function(s,x,y,c,scale) {
      const sc = scale || 1, w = (s.length * 6 - 1) * sc;
      const left = key === "textC" ? x - (w >> 1) : key === "textR" ? x - w : x;
      assert(left >= 0 && left + w <= 320 && y >= 0 && y + 7 * sc <= 240, s + " leaves the display");
      for (const ch of s.toUpperCase()) assert(glyphs[ch], "missing glyph " + ch);
      original(s,x,y,c,scale);
    };
  }
  return it;
}
function shot(it, name) {
  const a = new Int32Array(256), b = new Int32Array(256), rng = it.emu.rngState();
  it.cap.digest(a); it.game.draw(); it.game.draw(); it.cap.digest(b);
  assert.deepEqual(b,a); assert.equal(it.emu.rngState(),rng);
  C.snapshot(it,path.join(out,name+".png"),3); pictures++;
}
function strike(it, power) {
  tick(it,["a"],["a"]);
  for (let n = 0; it.cap.stats().bonus.power < power && n < 100; n++) tick(it,["a"]);
  assert(it.cap.stats().bonus.charging); tick(it);
}
function clear(it, name) {
  for (let n = 0; n < 3; n++) {
    strike(it,68 - n * 7); assert.equal(it.cap.stats().bonus.opened,n+1);
    if (name) shot(it,name+"-strike-"+(n+1));
    wait(it,21);
  }
}
function check(name, fn) { fn(); checks++; console.log("ok " + name); }
check("the bonus bank preserves all four native frames and its separate palette", () => {
  const bank = require("../games/final-demand/banks/bonus"), meta = require("../games/final-demand/src/fx-seals.json");
  const img = B.decodeIndexedPNG(fs.readFileSync(path.join(__dirname,"../games/final-demand/src/fx-seals.png")),"fx-seals");
  assert.equal(bank.frames.length,4); assert.deepEqual(bank.pal,img.plte.subarray(3,147)); assert(!A.effects.seals);
  Object.keys(meta.frames).sort().forEach((name,i) => {
    const r = meta.frames[name], f = bank.frames[i];
    for (const k of ["w","h","ax","ay"]) assert.equal(f[k],r[k]);
    for (let y=0;y<r.h;y++) for(let x=0;x<r.w;x++) assert.equal(f.data[y*r.w+x],img.px[(r.y+y)*img.w+r.x+x]);
  });
  assert(bank.frames.every(f=>f.w===96)); assert(bank.frames[0].h>bank.frames[1].h && bank.frames[1].h>bank.frames[2].h);
});
for (const fighter of A.fighters.filter(f=>f.playable)) for (const tier of [0,1]) check(fighter.id+" clears tier "+tier+" once and returns to the next case", () => {
  const it = boot(fighter.id,tier); wait(it,30);
  const before = JSON.parse(JSON.stringify(it.cap.stats().save)), bank = require("../games/final-demand/banks/bonus");
  assert.deepEqual(it.palette().slice(A.bands.p2*3,(A.bands.p2+48)*3),bank.pal);
  if (!tier) shot(it,fighter.id+"-ready");
  clear(it,tier ? null : fighter.id); assert.equal(it.cap.stats().bonus.done,1); assert.equal(it.cap.stats().arcade.appeals,4);
  assert.equal(it.cap.stats().arcade.bonusSeen,1<<tier); assert.equal(it.cap.stats().matches,0);
  shot(it,fighter.id+"-tier-"+tier+"-won");
  wait(it,160); assert.equal(it.cap.stats().mode,5); assert.equal(it.cap.stats().arcade.appeals,4);
  assert.deepEqual(it.cap.stats().save,before); assert.equal(it.cap.stats().rung,tier?6:3);
  press(it,"a"); assert.equal(it.cap.stats().mode,3); const rival=it.cap.stats().setup.p2;
  const rivalBank=require("../games/final-demand/banks/"+rival);
  assert.deepEqual(it.palette().slice(A.bands.p2*3,(A.bands.p2+48)*3),rival===fighter.id?rivalBank.alt:rivalBank.pal);
  wait(it,30); press(it,"start"); assert.equal(it.cap.stats().mode,4); assert.equal(it.cap.stats().cpuLevel,tier?6:3);
  it.game.destroy();
});
// Seeded Shell victories exercise both checkpoints through live combat.
for (const [rung,seed] of [[2,21],[5,1]]) check("a real arcade win after case "+(rung+1)+" enters the bonus before its next rival", () => {
  const r=SIM.match({start:"ladder",p1:"shell",rung:String(rung),seed:String(seed),auto:"1"},{limit:30000,text:true}),it=r.inst;
  assert(r.done);assert.equal(r.stats.lastWinner,0);assert.equal(r.stats.mode,12);assert.equal(r.stats.rung,rung+1);
  const before=JSON.stringify(r.stats.save);wait(it,30);clear(it);
  assert.equal(it.cap.stats().arcade.appeals,4);assert.equal(it.cap.stats().matches,1);assert.equal(JSON.stringify(it.cap.stats().save),before);
  wait(it,160);assert.equal(it.cap.stats().mode,5);assert.equal(it.cap.stats().rung,rung+1);it.game.destroy();
});
check("reading the instructions has no deadline, and skipping costs no appeal", () => {
  const it=boot();wait(it,900);assert.equal(it.cap.stats().bonus.time,720);assert.equal(it.cap.stats().bonus.started,false);
  press(it,"b");assert.equal(it.cap.stats().mode,5);assert.equal(it.cap.stats().arcade.appeals,3);it.game.destroy();
});
check("holding A through entry cannot begin or claim a strike", () => {
  const it=boot();tick(it,["a"],["a"]);wait(it,100,["a"]);
  assert.equal(it.cap.stats().bonus.started,false);assert.equal(it.cap.stats().bonus.opened,0);
  tick(it);strike(it,68);assert.equal(it.cap.stats().bonus.opened,1);it.game.destroy();
});
check("undercharge, overcharge and timeout never award an appeal", () => {
  const it=boot();wait(it,30);strike(it,2);assert.equal(it.cap.stats().bonus.opened,0);shot(it,"undercharged");
  wait(it,21);strike(it,98);assert.equal(it.cap.stats().bonus.opened,0);shot(it,"overcharged");
  while(!it.cap.stats().bonus.done) tick(it);
  assert.equal(it.cap.stats().bonus.done,2);assert.equal(it.cap.stats().bonus.time,0);assert.equal(it.cap.stats().arcade.appeals,3);
  shot(it,"deadline");wait(it,160);assert.equal(it.cap.stats().mode,5);it.game.destroy();
});
check("pause freezes the challenge and resume requires a fresh charge", () => {
  const it=boot();wait(it,30);tick(it,["a"],["a"]);wait(it,30,["a"]);tick(it,["a","start"],["start"]);
  assert.equal(it.cap.stats().paused,true);const before=JSON.stringify(it.cap.stats().bonus);wait(it,300);assert.equal(JSON.stringify(it.cap.stats().bonus),before);shot(it,"paused");
  press(it,"start");assert.equal(it.cap.stats().paused,false);assert.equal(it.cap.stats().bonus.power,0);assert.equal(it.cap.stats().bonus.opened,0);
  clear(it);assert.equal(it.cap.stats().arcade.appeals,4);it.game.destroy();
});
check("a valid final strike on the last tick wins the appeal", () => {
  const it=boot();wait(it,30);strike(it,68);wait(it,21);strike(it,62);wait(it,21);
  wait(it,it.cap.stats().bonus.time-28);tick(it,["a"],["a"]);wait(it,26,["a"]);
  assert.equal(it.cap.stats().bonus.time,1);assert.equal(it.cap.stats().bonus.power,54);tick(it);
  assert.equal(it.cap.stats().bonus.done,1);assert.equal(it.cap.stats().arcade.appeals,4);it.game.destroy();
});
check("the previous opponent's palette cannot tint the bonus fighter", () => {
  const source=fs.readFileSync(path.join(__dirname,"../games/final-demand/game.js"),"utf8"),frames=[];
  for (const rival of ["audit","vat","algorithm"]) {
    const patched=source.replace("gfx.palLoad(A.palette); PAL.set(A.palette);", "gfx.palLoad(A.palette); PAL.set(A.palette); loadFighterBand(1, \""+rival+"\", false);");
    assert.notEqual(patched,source);
    const it=SIM.boot({start:"bonus",p1:"excel",stage:"temple",seed:"41"},{text:true,sources:{"games/final-demand/game.js":patched}});
    wait(it,30);it.game.draw();frames.push({palette:Array.from(it.palette()),pixels:Array.from(it.emu.fb())});it.game.destroy();
  }
  assert.deepEqual(frames[1],frames[0]);assert.deepEqual(frames[2],frames[0]);
});
check("starting a fresh arcade run resets bonus eligibility and appeals", () => {
  const it=boot();wait(it,30);clear(it);wait(it,160);press(it,"a");wait(it,30);press(it,"start");
  assert.equal(it.cap.stats().mode,4);press(it,"start");assert(it.cap.stats().paused);press(it,"select");
  assert.equal(it.cap.stats().mode,2);press(it,"a");assert.equal(it.cap.stats().mode,9);
  assert.deepEqual(it.cap.stats().arcade,{appeals:3,bonusSeen:0});assert.equal(it.cap.stats().rung,0);it.game.destroy();
});
check("seal breaks and the appeal fanfare render with headroom in the console mixer", () => {
  const it=boot();wait(it,30);clear(it);assert.equal(it.sounds.length,4);
  assert.deepEqual(it.sounds[0],it.sounds[1]);assert.deepEqual(it.sounds[1],it.sounds[2]);
  const programs={sealBreak:it.sounds[0],appeal:it.sounds[3]};assert.notDeepEqual(programs.sealBreak,programs.appeal);it.game.destroy();
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-seals-")),root=path.resolve(__dirname,"..");
  try {
    const binary=path.join(temp,"render");
    execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
    for (const [name,rows] of Object.entries(programs)) {
      const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(binary,[],{input});
      assert.deepEqual(wav,execFileSync(binary,[],{input}));assert.equal(wav.toString("ascii",0,4),"RIFF");assert.equal(wav.readUInt32LE(24),22050);
      let peak=0,tail=0;
      for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>wav.length-4410)tail=Math.max(tail,v);}
      assert(peak>500&&peak<12000,name+" mixer headroom: "+peak);assert.equal(tail,0);
      fs.writeFileSync(path.join(out,name+".wav"),wav);console.log(name+": console peak "+peak);
    }
    fs.writeFileSync(path.join(out,"programs.json"),JSON.stringify(programs,null,2)+"\n");
  } finally { fs.rmSync(temp,{recursive:true,force:true}); }
});
console.log("bonus-check-final-demand: "+checks+" checks, "+pictures+" screens and two console-rendered cues passed");
