// Reach match setup through the real pad. No private fighter or screen edits.
"use strict";
const assert = require("assert");
const path = require("path");
const SIM = require("./sim-final-demand");
const C = require("./sim-common");
const A = require("../games/final-demand/assets");
let checks = 0, pictures = 0;
function boot(cfg) {
  const it = SIM.boot(cfg || { start: "select" }, { text: true }), g = it.cap.con.gfx;
  const glyphs = it.ctx.window.ROM.font.glyphs;
  for (const method of ["text", "textC", "textR"]) {
    const original = g[method];
    g[method] = function (s, x, y, col, scale) {
      assert.equal(typeof s, "string", "every selected fighter has complete screen copy");
      const sc = scale || 1, w = (s.length * 6 - 1) * sc;
      const left = method === "textC" ? x - (w >> 1) : method === "textR" ? x - w : x;
      assert(left >= 0 && left + w <= 320 && y >= 0 && y + 7 * sc <= 240, "text outside display: " + s);
      for (const ch of s.toUpperCase()) assert(glyphs[ch], "missing glyph: " + ch);
      original(s, x, y, col, scale);
    };
  }
  return it;
}
function press(it, key) { SIM.run(it, 1, [(1 << SIM.KEY[key]) << 16]); it.game.draw(); }
function wait(it, n) { SIM.run(it, n, []); }
function repeat(it, key, n) { for (let i = 0; i < n; i++) press(it, key); }
function choose(it, opponent) {
  press(it, "a");
  const target = A.fighters.findIndex(f => f.id === opponent);
  for (let i = 0; i < A.fighters.length && it.cap.stats().setup.cursors[1] !== target; i++) press(it, "right");
  assert.equal(it.cap.stats().setup.cursors[1], target); press(it, "a");
  assert.equal(it.cap.stats().mode, 10);
}
function fight(it, key) { press(it, key || "a"); assert.equal(it.cap.stats().mode, 3); wait(it, 32); press(it, key || "a"); assert.equal(it.cap.stats().mode, 4); }
function band(it, id, slot, alternate) {
  const b = require("../games/final-demand/banks/" + id), start = A.bands[slot] * 3;
  assert.deepEqual(Array.from(it.palette().slice(start, start + 144)), Array.from(alternate ? b.alt : b.pal));
}
function shot(it, id) {
  const before = new Int32Array(256), after = new Int32Array(256), rng = it.emu.rngState();
  it.cap.digest(before); it.game.draw(); it.game.draw(); it.cap.digest(after);
  assert.deepEqual(after, before); assert.equal(it.emu.rngState(), rng);
  C.snapshot(it, path.join(__dirname, "setup-tk-" + id + ".png"), 3); pictures++;
}
function check(name, fn) { fn(); checks++; console.log("ok " + name); }
check("versus menus keep six playable fighters and expose all eight opponents", () => {
  const it = boot({ start: "title" }); press(it, "start"); press(it, "down"); press(it, "a");
  repeat(it, "right", 6); assert.equal(it.cap.stats().setup.cursors[0], 0);
  press(it, "a");
  const visited = [];
  for (let i = 0; i < A.fighters.filter(f => !f.secret).length; i++) {
    const f = A.fighters[it.cap.stats().setup.cursors[1]]; visited.push(f.id);
    band(it, f.id, "p1", false); shot(it, "opponent-" + f.id); press(it, "right");
  }
  assert.equal(new Set(visited).size, 8); assert(visited.includes("vat") && visited.includes("algorithm"));
  press(it, "down"); assert.equal(it.cap.stats().setup.cursors[1], 5);
  press(it, "up"); assert.equal(it.cap.stats().setup.cursors[1], 1); it.game.destroy();
});
check("boss dossiers show motives and responses to each named special", () => {
  const it = boot(); press(it, "a"); repeat(it, "right", 5);
  const drawn = [], g = it.cap.con.gfx, text = g.text;
  g.text = function (s, x, y, col, scale) { drawn.push(s); text(s, x, y, col, scale); };
  for (const id of ["vat", "algorithm"]) {
    const lore = A.story.fighters[id]; drawn.length = 0;
    press(it, "c"); assert.equal(it.cap.stats().dossier, 0); assert(drawn.includes(lore.role)); shot(it, id + "-file");
    drawn.length = 0; press(it, "right"); assert.equal(it.cap.stats().dossier, 1);
    for (const move of A.fighters.find(f => f.id === id).specials) assert(drawn.includes(lore.counters[move.id]), move.id + " has a visible response");
    shot(it, id + "-counters"); press(it, "b"); press(it, "right");
  }
  it.game.destroy();
});
check("arena previews restore palettes and survive back navigation", () => {
  const it = boot(); choose(it, "vat"); assert.equal(it.cap.stats().setup.stage, "vat");
  const visited = [];
  for (let i = 0; i < A.stages.filter(s => !s.secret).length; i++) {
    press(it, "right"); const id = it.cap.stats().setup.stage; visited.push(id);
    const b = require("../games/final-demand/banks/stage-" + id);
    assert.deepEqual(Array.from(it.palette().slice(A.bands.stage * 3)), Array.from(b.pal));
    band(it, "excel", "p1", false); band(it, "vat", "p2", false); shot(it, "arena-" + id);
  }
  assert.equal(new Set(visited).size, 8);
  press(it, "left"); assert.equal(it.cap.stats().setup.stage, "castle");
  wait(it, 180); assert.equal(it.cap.stats().mode, 10, "setup waits for a confirmation");
  press(it, "b"); assert.equal(it.cap.stats().mode, 2); band(it, "vat", "p1", false);
  press(it, "a"); assert.equal(it.cap.stats().setup.stage, "castle");
  press(it, "b"); press(it, "right"); press(it, "a"); assert.equal(it.cap.stats().setup.stage, "core", "a different opponent defaults to its home arena");
  it.game.destroy();
});
check("every difficulty reaches the actual opponent pad", () => {
  for (let level = 0; level < A.ladder.ai.length; level++) {
    const it = boot(); choose(it, "algorithm"); press(it, "down");
    repeat(it, "right", (level + 8 - 3) % 8); assert.equal(it.cap.stats().setup.level, level);
    if (level === 0 || level === 7) shot(it, "difficulty-" + level);
    fight(it, level === 7 ? "start" : "a"); assert.equal(it.cap.stats().cpuLevel, level);
    assert.equal(it.cap.stats().p2, "algorithm"); assert.equal(it.cap.stats().paused, false); it.game.destroy();
  }
});
check("practice keeps the chosen boss and arena while using its training dummy", () => {
  const it = boot(); choose(it, "vat"); press(it, "down"); repeat(it, "right", 4);
  press(it, "b"); press(it, "b"); press(it, "b"); assert.equal(it.cap.stats().mode, 1);
  press(it, "down"); press(it, "down"); press(it, "a");
  repeat(it, "right", 4); choose(it, "algorithm"); assert.equal(it.cap.stats().kind, 2);
  assert.equal(it.cap.stats().setup.level, 7, "the versus choice is retained without changing practice AI");
  press(it, "down"); assert.equal(it.cap.stats().setup.row, 0); press(it, "right");
  assert.equal(it.cap.stats().setup.stage, "temple"); shot(it, "practice-setup"); fight(it);
  assert.equal(it.cap.stats().p1, "hodl"); assert.equal(it.cap.stats().p2, "algorithm");
  assert.equal(it.cap.stats().cpuLevel, 3); assert.equal(it.cap.stats().training.dummy, 0);
  assert.equal(it.cap.stats().setup.stage, "temple"); press(it, "start"); assert.equal(it.cap.stats().dossier, 2); shot(it, "practice-lab");
  it.game.destroy();
});
check("mirror setup uses the opponent's alternate palette", () => {
  const it = boot(); repeat(it, "right", 3); choose(it, "shell");
  band(it, "shell", "p1", false); band(it, "shell", "p2", true); shot(it, "mirror");
  press(it, "b"); band(it, "shell", "p1", false); it.game.destroy();
});
check("changing the rival inside the lab carries it back through selection and setup", () => {
  const it = boot({ start: "title" }); press(it, "start"); repeat(it, "down", 2); press(it, "a");
  choose(it, "audit"); press(it, "left"); fight(it); // Audit in the Temple.
  press(it, "start"); press(it, "down"); repeat(it, "right", 5); // VAT in the lab.
  assert.equal(it.cap.stats().p2, "vat"); assert.equal(it.cap.stats().setup.stage, "vat");
  press(it, "select"); press(it, "a");
  assert.equal(it.cap.stats().setup.cursors[1], 6); band(it, "vat", "p1", false); shot(it, "lab-rival-return");
  press(it, "a"); assert.equal(it.cap.stats().mode, 10); assert.equal(it.cap.stats().setup.p2, "vat");
  assert.equal(it.cap.stats().setup.stage, "vat"); shot(it, "lab-rival-setup");
  press(it, "b"); press(it, "right"); press(it, "a");
  assert.equal(it.cap.stats().setup.p2, "algorithm"); assert.equal(it.cap.stats().setup.stage, "core"); it.game.destroy();
});
check("a completed versus match can return to the chosen opponent with the correct palette", () => {
  const it = boot({ start: "select", auto: "1", seed: "31" }); repeat(it, "right", 3); choose(it, "vat");
  press(it, "down"); repeat(it, "left", 3); fight(it);
  SIM.run(it, 40000, [], 0, () => it.cap.stats().matches > 0 ? false : true);
  assert.equal(it.cap.stats().matches, 1); assert.equal(it.cap.stats().mode, 11); wait(it, 20); press(it, "b");
  assert.equal(it.cap.stats().mode, 2); assert.equal(it.cap.stats().setup.pick, 1);
  assert.equal(it.cap.stats().setup.cursors[1], 6); band(it, "vat", "p1", false); shot(it, "return-to-rival"); it.game.destroy();
});
check("arcade keeps its story, seeded opponent order and ladder difficulty", () => {
  const it = boot({ start: "title", seed: "31" }); press(it, "start"); press(it, "a"); press(it, "a");
  assert.equal(it.cap.stats().mode, 9); wait(it, 32); press(it, "start");
  assert.equal(it.cap.stats().mode, 3); wait(it, 32); press(it, "start");
  assert.equal(it.cap.stats().mode, 4); assert.equal(it.cap.stats().cpuLevel, A.ladder.rungs[0].level);
  assert.equal(it.cap.stats().kind, 0); it.game.destroy();
});
console.log("setup-check-final-demand: " + checks + " checks and " + pictures + " screens passed");
