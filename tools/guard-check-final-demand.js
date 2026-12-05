// Guard audio follows the defender and actual contact, with native mixer coverage.
"use strict";
const assert = require("assert"), fs = require("fs"), path = require("path"), os = require("os");
const { execFileSync } = require("child_process"), SIM = require("./sim-final-demand"), C = require("./sim-common");
const root = path.resolve(__dirname, ".."), rel = "games/final-demand/game.js";
const source = fs.readFileSync(path.join(root, rel), "utf8").replace("update: update, draw: draw,",
  "update: update, draw: draw, __guard:{fighters:function(){return P;},reset:resetPractice,player:playerPad,ai:aiPad,fight:FT,state:S,sounds:SFX,spawn:spawnShot},");
const out = path.join(__dirname, "final-demand-preview/guards");
fs.mkdirSync(out, { recursive: true });
const materials = {excel:"block", audit:"block", bailiff:"blockSteel", shell:"blockShell", hodl:"blockLeather", nondom:"blockCloth", vat:"blockSludge", algorithm:"blockData", redacted:"blockCloth"};
const mask = keys => keys.reduce((v, k) => v | 1 << SIM.KEY[k], 0);
let checks = 0, contacts = 0, pictures = 0;
function tick(it, held = [], pressed = []) { C.feed(it.input, mask(held) | (mask(pressed) << 16)); it.game.update(); }
function wait(it, ticks) { for (let t = 0; t < ticks; t++) tick(it); }
function boot(id, slot = 1, face = 1, low = false, guarded = true, gap = 4) {
  const it = SIM.boot({start:"practice", p1:slot ? "excel" : id, p2:slot ? id : "excel", stage:"temple", seed:31}, {text:true, sources:{[rel]:source}});
  const q = it.q = it.game.__guard;
  q.reset(); it.d = q.fighters()[slot]; it.a = q.fighters()[1-slot];
  it.a.pad = q.player(); it.d.pad = q.ai(-1); it.d.pad.ai = null;
  it.d.pad.holdDir=low?2:5; it.d.pad.holdBlock=guarded?1:0;
  q.fighters()[0].pad.startInput=true;
  it.a.x = 240 * 256; it.d.x = it.a.x + face * (it.a.d.width + it.d.d.width + gap) * 256;
  it.a.face = face; it.d.face = -face; wait(it, 8);
  it.events = []; const seq = it.cap.con.snd.seq;
  it.cap.con.snd.seq = rows => {
    it.events.push({name:Object.keys(q.sounds).find(k => q.sounds[k] === rows), tick:it.cap.con.tick, rows:JSON.parse(JSON.stringify(rows))});
    seq(rows);
  };
  return it;
}
function guards(it) { return it.events.filter(e => e.name && e.name.startsWith("block")); }
function shot(it, name) {
  const a = new Int32Array(256), b = new Int32Array(256), n = it.events.length, rng = it.emu.rngState();
  it.cap.digest(a); it.game.draw(); const pixels = Uint8Array.from(it.emu.fb());
  it.game.draw(); it.cap.digest(b); assert.deepEqual(a, b); assert.deepEqual(it.emu.fb(), pixels);
  assert.equal(it.events.length, n); assert.equal(it.emu.rngState(), rng);
  C.snapshot(it, path.join(out, name + ".png"), 3); pictures++;
}
function attack(it, low = false) {
  tick(it, low ? ["down", "b"] : ["a"], [low ? "b" : "a"]);
  for (let t = 0; t < 35 && !it.cap.stats().blocks && !it.cap.stats().hits; t++) tick(it);
}
function check(name, fn) { fn(); checks++; console.log("ok " + name); }
for (const [id, sound] of Object.entries(materials)) check(id + " high and low guards use its own material in both slots and facings", () => {
  for (const slot of [0, 1]) for (const face of [1, -1]) for (const low of [false, true]) {
    const it = boot(id, slot, face, low), hp = it.d.hp, rng = it.emu.rngState();
    attack(it, low); assert.equal(it.cap.stats().blocks, 1); assert.equal(it.cap.stats().hits, 0);
    assert.equal(it.d.hp, hp); assert.equal(guards(it).length, 1); assert.equal(guards(it)[0].name, sound);
    assert.equal(it.q.fight.hitstop, 3); assert.equal(it.emu.rngState(), rng);
    if (slot === 1 && face === 1) shot(it, id + (low ? "-low" : "-high"));
    wait(it, 45); assert.equal(guards(it).length, 1, "held guard does not replay its contact");
    contacts++; it.game.destroy();
  }
});
check("blocked projectiles use the defending material and preserve chip damage", () => {
  for (const [id, sound] of Object.entries(materials)) for (const face of [1, -1]) {
    const it = boot(id, 1, face, false, true, 70), hp = it.d.hp;
    const move = it.a.d.specials.find(s => s.id === "ref"); it.q.spawn(it.a, move);
    for (let t = 0; t < 100 && !it.cap.stats().blocks; t++) tick(it);
    assert.equal(it.cap.stats().blocks, 1); assert.equal(it.cap.stats().hits, 0);
    assert.equal(it.d.hp, hp - move.chip); assert.equal(guards(it).length, 1); assert.equal(guards(it)[0].name, sound);
    contacts++; it.game.destroy();
  }
});
check("wrong guard, unguarded hits and whiffs never sound a successful block", () => {
  for (const id of Object.keys(materials)) {
    for (const guarded of [false, true]) {
      const it = boot(id, 1, 1, false, guarded); attack(it, guarded);
      assert.equal(it.cap.stats().hits, 1); assert.equal(it.cap.stats().blocks, 0); assert.equal(guards(it).length, 0);
      assert(it.events.some(e => e.name === (guarded ? "kick" : "jab"))); it.game.destroy();
    }
    const it = boot(id, 1, 1, false, true, 130); attack(it); wait(it, 30);
    assert.equal(it.cap.stats().hits, 0); assert.equal(it.cap.stats().blocks, 0); assert.equal(guards(it).length, 0); it.game.destroy();
  }
});
check("hitstop, pause, resume and reset do not duplicate a guard contact", () => {
  const it = boot("bailiff"); attack(it); assert.equal(guards(it).length, 1);
  const before = [it.d.stun, it.d.x]; wait(it, it.q.fight.hitstop); assert.deepEqual([it.d.stun, it.d.x], before);
  tick(it, ["start"], ["start"]); assert(it.q.state.paused); wait(it, 40); assert.equal(guards(it).length, 1);
  tick(it, ["start"], ["start"]); assert(!it.q.state.paused); wait(it, 40); assert.equal(guards(it).length, 1);
  tick(it, ["select"], ["select"]); wait(it, 25); assert.equal(guards(it).length, 1); it.game.destroy();
});
check("seven guard materials render distinctly with quiet tails and later-hit priority", () => {
  const it = boot("excel"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tk-guards-")), programs = {}, waves = [];
  try {
    const bin = path.join(tmp, "render");
    execFileSync("cc", ["-O2", "-std=c99", "-Wall", "-Wextra", "-I" + path.join(root, "firmware/console"), path.join(root, "tools/render-chip-timeline.c"), path.join(root, "firmware/console/snd.c"), "-o", bin]);
    function render(events) {
      return execFileSync(bin, [], {input:"60 " + events.length + "\n" + events.map(e => e.tick + " " + e.rows.length + "\n" + e.rows.map(r => r.join(" ")).join("\n")).join("\n") + "\n"});
    }
    for (const name of [...new Set(Object.values(materials))]) {
      const rows = JSON.parse(JSON.stringify(it.q.sounds[name]));
      assert(rows.length <= 3 && rows.every(r => r[0] === 0 && r[3] <= 3 && r[4] <= 100));
      const wav = render([{tick:0, rows}]); assert.deepEqual(wav, render([{tick:0, rows}]));
      let peak = 0, tail = 0;
      for (let i = 44; i < wav.length; i += 2) { const v = Math.abs(wav.readInt16LE(i)); peak = Math.max(peak, v); if (i >= 44 + 2205 * 2) tail = Math.max(tail, v); }
      assert(peak > 300 && peak < 5000, name + " peak " + peak); assert.equal(tail, 0);
      // No queued guard note may replace a heavy hit on the following tick.
      const next = render([{tick:0, rows}, {tick:1, rows:it.q.sounds.heavy}]);
      let nextPeak = 0; for (let i = 44; i < next.length; i += 2) nextPeak = Math.max(nextPeak, Math.abs(next.readInt16LE(i)));
      assert(nextPeak > peak && nextPeak < 12000);
      programs[name] = {rows, peak, followingHeavyPeak:nextPeak, silentTail:tail}; waves.push(wav.toString("base64"));
      fs.writeFileSync(path.join(out, name + ".wav"), wav); console.log(name + " native peak " + peak + ", following heavy " + nextPeak);
    }
    assert.equal(new Set(waves).size, 7); fs.writeFileSync(path.join(out, "programs.json"), JSON.stringify(programs, null, 2) + "\n");
  } finally { fs.rmSync(tmp, {recursive:true, force:true}); it.game.destroy(); }
});
fs.writeFileSync(path.join(out, "validation.json"), JSON.stringify({checks, contacts, pictures, materials}, null, 2) + "\n");
console.log("guard-check-final-demand: " + checks + " checks, " + contacts + " guarded contacts and " + pictures + " render-pure screens passed");
