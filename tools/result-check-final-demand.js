// Complete real matches before checking result menus, rematches and native sounds.
"use strict";
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const SIM = require("./sim-final-demand");
const C = require("./sim-common");
const A = require("../games/final-demand/assets");
const root = path.resolve(__dirname, ".."), outdir = path.join(__dirname, "final-demand-preview", "results");
fs.mkdirSync(outdir, { recursive: true });
const programs = {};
let checks = 0, pictures = 0;
function boot(cfg) {
  const it = SIM.boot(Object.assign({ start: "fight", auto: "1", seed: "31" }, cfg), { text: true });
  it.words = []; it.sounds = [];
  const g = it.cap.con.gfx, glyphs = it.ctx.window.ROM.font.glyphs, seq = it.cap.con.snd.seq;
  it.cap.con.snd.seq = rows => { if (it.cap.stats().mode === 11) it.sounds.push(JSON.parse(JSON.stringify(rows))); seq(rows); };
  for (const method of ["text", "textC", "textR"]) {
    const original = g[method];
    g[method] = function (s, x, y, col, scale) {
      assert.equal(typeof s, "string"); it.words.push(s);
      const sc = scale || 1, w = (s.length * 6 - 1) * sc;
      const left = method === "textC" ? x - (w >> 1) : method === "textR" ? x - w : x;
      assert(left >= 0 && left + w <= 320 && y >= 0 && y + 7 * sc <= 240, "text outside display: " + s);
      for (const ch of s.toUpperCase()) assert(glyphs[ch], "missing glyph: " + ch);
      original(s, x, y, col, scale);
    };
  }
  return it;
}
function press(it, key) { SIM.run(it, 1, [(1 << SIM.KEY[key]) << 16]); }
function wait(it, n) { SIM.run(it, n, []); }
function complete(it) {
  const before = it.cap.stats().matches;
  SIM.run(it, 40000, [], 0, () => it.cap.stats().matches > before ? false : true);
  assert.equal(it.cap.stats().matches, before + 1); assert.equal(it.cap.stats().mode, 11);
}
function palette(it, id, slot, alternate) {
  const bank = require("../games/final-demand/banks/" + id), start = A.bands[slot] * 3;
  assert.deepEqual(Array.from(it.palette().slice(start, start + 144)), Array.from(alternate ? bank.alt : bank.pal));
}
function shot(it, id) {
  const before = new Int32Array(256), after = new Int32Array(256), rng = it.emu.rngState();
  it.cap.digest(before); it.game.draw(); it.game.draw(); it.cap.digest(after);
  assert.deepEqual(after, before); assert.equal(it.emu.rngState(), rng);
  C.snapshot(it, path.join(outdir, id + ".png"), 3); pictures++;
}
function rematch(it, key, id) {
  const old = it.cap.stats(); press(it, key);
  const now = it.cap.stats();
  assert.equal(now.mode, 4); assert.equal(now.phase, 0); assert.equal(now.round, 1);
  assert.equal(now.fights, old.fights + 1); assert.equal(now.matches, old.matches);
  assert.equal(now.p1, old.p1); assert.equal(now.p2, old.p2);
  assert.equal(now.setup.stage, old.setup.stage); assert.equal(now.cpuLevel, old.cpuLevel);
  assert.deepEqual(Array.from(now.wins), [0, 0]); assert.deepEqual(Array.from(now.states), [0, 0]);
  assert.deepEqual(Array.from(now.hp), [A.fighters.find(f => f.id === now.p1).health, A.fighters.find(f => f.id === now.p2).health]);
  assert.equal(now.shots, 0); assert.equal(now.finFx, -1); assert.equal(now.finisher, "");
  assert.equal(now.paused, false); assert.equal(now.dossier, -1);
  assert.deepEqual(Array.from(now.impacts), ["", ""]); assert.deepEqual(now.save, old.save);
  palette(it, now.p1, "p1", false); palette(it, now.p2, "p2", now.p1 === now.p2);
  shot(it, id + "-rematch");
}
function check(name, fn) { fn(); checks++; console.log("ok " + name); }
for (let i = 0; i < A.fighters.length; i++) {
  const f = A.fighters[i], p1 = f.boss ? (f.id === "vat" ? "excel" : "hodl") : f.id;
  check(f.id + " winner, score, palette, cue and result navigation", () => {
    const it = boot({ p1, p2: f.id, stage: f.stage, level: String(i), seed: f.id === "redacted" ? "23" : (f.boss ? "21" : "31") });
    complete(it);
    const stats = it.cap.stats(), slot = stats.lastWinner, winner = slot ? stats.p2 : stats.p1;
    assert.equal(winner, f.id); assert.equal(stats.cpuLevel, i); assert.equal(stats.setup.level, i);
    assert.equal(it.sounds.length, 1, "one result cue on entry");
    const cue = slot ? "defeat" : "victory";
    if (programs[cue]) assert.deepEqual(it.sounds[0], programs[cue]); else programs[cue] = it.sounds[0];
    shot(it, f.id + "-arrival");
    for (const key of ["a", "start", "b"]) { press(it, key); assert.equal(it.cap.stats().mode, 11, "combat inputs cannot dismiss the result"); }
    wait(it, 24); shot(it, f.id + "-result");
    assert(it.words.includes(slot ? "DEFEAT" : "VICTORY"));
    assert(it.words.includes(stats.wins[0] + " - " + stats.wins[1]));
    assert(it.words.includes(A.story.fighters[winner].victory || A.story.fighters[winner].reply));
    palette(it, stats.p1, "p1", false); palette(it, stats.p2, "p2", stats.p1 === stats.p2);
    const low = A.bands[slot ? "p2" : "p1"];
    assert(it.emu.fb().some(v => v >= low && v < low + 48), "winner uses its own palette band");
    const rng = it.emu.rngState(); wait(it, 180);
    assert.deepEqual(it.cap.stats(), stats, "waiting cannot advance combat or award the match twice");
    assert.equal(it.emu.rngState(), rng); assert.equal(it.sounds.length, 1);
    if (i === 0 || i === 1 || i === 7) rematch(it, i === 1 ? "start" : "a", f.id);
    else if (i === 2 || i === 6) {
      press(it, "down"); shot(it, f.id + "-setup-option"); press(it, "a");
      assert.equal(it.cap.stats().mode, 10); assert.equal(it.cap.stats().setup.stage, f.stage);
      assert.equal(it.cap.stats().setup.level, i); press(it, "right"); press(it, "down"); press(it, "right");
      const chosen = it.cap.stats().setup; press(it, "a"); wait(it, 24); press(it, "start");
      assert.equal(it.cap.stats().mode, 4); assert.equal(it.cap.stats().setup.stage, chosen.stage);
      assert.equal(it.cap.stats().cpuLevel, (i + 1) % 8); assert.deepEqual(Array.from(it.cap.stats().wins), [0, 0]);
    } else if (i === 3 || i === 5) {
      press(it, "up"); shot(it, f.id + "-fighter-option"); press(it, i === 3 ? "a" : "start");
      assert.equal(it.cap.stats().mode, 2); assert.equal(it.cap.stats().setup.pick, 0);
      assert.equal(it.cap.stats().setup.cursors[0], i); palette(it, f.id, "p1", false);
      press(it, "right"); press(it, "a"); assert.equal(it.cap.stats().setup.pick, 1);
      assert.equal(it.cap.stats().setup.cursors[1], i); palette(it, f.id, "p1", false);
    } else {
      press(it, "b"); assert.equal(it.cap.stats().mode, 2); assert.equal(it.cap.stats().setup.pick, 1);
      assert.equal(it.cap.stats().setup.cursors[1], i); palette(it, f.id, "p1", false);
    }
    it.game.destroy();
  });
}
check("a finisher rematch restores the arena and clears the previous Final Notice", () => {
  const it = boot({ p1: "shell", p2: "vat", stage: "castle", level: "0" }); complete(it);
  assert.equal(it.cap.stats().finisher, "STRUCK OFF"); assert.equal(it.cap.stats().finishers, 1);
  wait(it, 24); shot(it, "shell-vat-result"); rematch(it, "start", "shell-vat");
  const stage = require("../games/final-demand/banks/stage-castle");
  assert.deepEqual(Array.from(it.palette().slice(A.bands.stage * 3)), Array.from(stage.pal));
  wait(it, 101); assert.equal(it.cap.stats().phase, 1); assert.equal(it.cap.stats().paused, false);
  it.game.destroy();
});
assert.deepEqual(Object.keys(programs).sort(), ["defeat", "victory"]);
assert.notDeepEqual(programs.victory, programs.defeat);
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "tk-results-"));
try {
  const binary = path.join(temp, "render");
  execFileSync("cc", ["-O2", "-std=c99", "-Wall", "-Wextra", "-I" + path.join(root, "firmware/console"),
    path.join(__dirname, "render-chip-sequence.c"), path.join(root, "firmware/console/snd.c"), "-o", binary]);
  for (const [name, rows] of Object.entries(programs)) {
    const input = rows.length + "\n" + rows.map(r => r.join(" ")).join("\n") + "\n";
    const wav = execFileSync(binary, [], { input }); assert.deepEqual(wav, execFileSync(binary, [], { input }));
    assert.equal(wav.toString("ascii", 0, 4), "RIFF"); assert.equal(wav.readUInt32LE(24), 22050);
    let peak = 0, tail = 0;
    for (let i = 44; i < wav.length; i += 2) {
      const v = Math.abs(wav.readInt16LE(i)); peak = Math.max(peak, v);
      if (i > wav.length - 4410) tail = Math.max(tail, v);
    }
    assert(peak > 500 && peak < 12000, name + " has usable mixer headroom: " + peak); assert.equal(tail, 0);
    fs.writeFileSync(path.join(outdir, name + ".wav"), wav); console.log(name + ": console peak " + peak);
  }
  fs.writeFileSync(path.join(outdir, "programs.json"), JSON.stringify(programs, null, 2) + "\n");
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
console.log("result-check-final-demand: " + checks + " completed-match checks, " + pictures + " screens and two console-rendered cues passed");
