// A scripted player for cartridge 02, Paper Storm: it dodges and the drone's autofire does the rest.
// Used to measure the difficulty curve, not to hold anything.
//
//   node tools/bot-paper-storm.js                 all four quarters, from their starts
//   node tools/bot-paper-storm.js 1 3 skill=2     quarters 1 and 3, a sloppier pilot (look ahead 2 ticks fewer)
//
// It reads the cartridge's pools through a hook put into the source in memory (the file is not touched),
// looks a few ticks ahead at the shots and schemes, picks the one of nine moves that keeps clear of them
// and, when it is clear, drifts under the nearest target. It never uses B, C or D. Per quarter it prints
// how long the quarter took, hits taken, clients lost, appeals, and the hits and time per 400 px of scroll,
// which is where a wall or a doze shows.
"use strict";
const fs = require("fs");
const path = require("path");
const sim = require("./sim-paper-storm.js");

const GAME = path.resolve(__dirname, "..", "games", "paper-storm", "game.js");
const HOOK = "globalThis.__W = { enemies, bullets, drone, boss, S, pickups, grounds, wing };\n      function stateDigest() {";

function play(stage, opts) {
  const src = fs.readFileSync(GAME, "utf8").replace("function stateDigest() {", HOOK);
  const inst = sim.boot({ dev: "1", start: "stage", stage: String(stage), god: "0" }, { gameSrc: src });
  const W = inst.ctx.__W, S = W.S;
  const look = 10 - (opts.skill || 0) * 2;
  const bins = {};
  let rageAt = 0, nb = false, prevInv = 0, hits = 0, t = 0, endT = 0, mode = 1;
  const maxTicks = 40000;
  const START = sim.KEYS.indexOf("start");
  for (; t < maxTicks; t++) {
    const held = {};
    mode = S.mode;
    if (mode === 4 && S.hold <= 0 && t % 20 === 0) held.start = true;                 // appeal, or finish the run
    if (mode === 3 || mode === 5) { endT = t; break; }
    const dx = W.drone.x >> 8, dy = W.drone.y >> 8;
    const sp = [1, 2, 3][S.speedLvl] || 2;
    let best = null, bestScore = -1e9;
    for (let mx = -1; mx <= 1; mx++) for (let my = -1; my <= 1; my++) {
      let danger = 0;
      for (let k = 1; k <= look; k += 1) {
        const px = dx + mx * sp * k * 1.0, py = dy + my * sp * k * 1.0;
        for (const q of W.bullets) if (q.alive) {
          const bx = (q.x + q.vx * k) / 256, by = (q.y + q.vy * k) / 256;
          const ax = Math.abs(bx - px), ay = Math.abs(by - py);
          if (ax < 11 && ay < 11) danger += 12 - Math.max(ax, ay) / 2 + (look - k);
        }
        for (const e of W.enemies) if (e.alive && e.y > 20 * 256) {
          const ax = Math.abs(e.x / 256 - px), ay = Math.abs(e.y / 256 - py);
          if (ax < 20 && ay < 17) danger += 10 + (look - k);
        }
        if (W.boss.alive) { const ax = Math.abs(W.boss.x / 256 - px), ay = Math.abs(W.boss.y / 256 - py); if (ax < 40 && ay < 34) danger += 6; }
      }
      const nx = Math.min(310, Math.max(10, dx + mx * sp)), ny = Math.min(226, Math.max(60, dy + my * sp));
      if (nx !== dx + mx * sp || ny !== dy + my * sp) danger += 0.5;
      // pull: under the nearest thing above, and about 60 px off the bottom edge
      let tx = 160, tdist = 1e9;
      for (const e of W.enemies) if (e.alive && e.y < dy * 256 - 10 * 256 && e.y > 20 * 256) { const d = Math.abs(e.x / 256 - dx) + (dy - e.y / 256) * 0.3; if (d < tdist) { tdist = d; tx = e.x / 256; } }
      if (W.boss.alive) tx = W.boss.x / 256;
      for (const p of W.pickups) if (p.alive && p.y / 256 > 100 && Math.abs(p.x / 256 - dx) < 90) tx = p.x / 256;
      const pull = -Math.abs(tx - nx) * 0.15 - Math.abs(ny - 195) * 0.05;
      const sc = pull - danger * 4;
      if (sc > bestScore) { bestScore = sc; best = [mx, my]; }
    }
    if (best[0] < 0) held.left = true; if (best[0] > 0) held.right = true;
    if (best[1] < 0) held.up = true; if (best[1] > 0) held.down = true;
    let word = 0;
    for (const k of Object.keys(held)) word |= 1 << sim.KEYS.indexOf(k);
    sim.feed(inst.input, word);
    inst.game.update(); inst.game.draw();
    if (S.invuln > prevInv && S.invuln < 100 && S.respawnT === 0 || (S.invuln > prevInv && S.invuln === 30)) { hits++; const b = Math.floor(S.dist / 400) * 400; (bins[b] = bins[b] || { hits: 0, ticks: 0 }).hits++; }
    prevInv = S.invuln;
    if (W.boss.rage && !rageAt) rageAt = t;
    if (S.nbT > 0) nb = true;
    const b = Math.floor(S.dist / 400) * 400; (bins[b] = bins[b] || { hits: 0, ticks: 0 }).ticks++;
    if (S.mode === 4 && S.appeals >= 3 && S.hold <= 0) { endT = t; break; }
  }
  const st = inst.cap.stats();
  return { rageAt, nb, stage, ticks: t, mode: S.mode, hits, lost: st.clientsLost, appeals: st.appeals, score: st.score, filed: st.filed, bins };
}

const args = process.argv.slice(2);
const opts = {};
const stages = [];
args.forEach((a) => { const m = /^(\w+)=(\d+)$/.exec(a); if (m) opts[m[1]] = +m[2]; else if (/^\d$/.test(a)) stages.push(+a); });
if (!stages.length) stages.push(1, 2, 3, 4);
for (const s of stages) {
  const r = play(s, opts);
  console.log("Q" + s + ": " + (r.mode === 3 ? "cleared" : (r.mode === 4 ? "ENQUIRY" : "mode " + r.mode)) + " in " + r.ticks + " ticks, hits " + r.hits + ", clients lost " + r.lost + ", appeals " + r.appeals + ", score " + r.score + ", filed " + r.filed + ", rage at " + r.rageAt + ", no-bomb " + r.nb);
  console.log("  per 400 px (hits/seconds): " + Object.keys(r.bins).map(Number).sort((a, b) => a - b).map((k) => k + ":" + r.bins[k].hits + "/" + (r.bins[k].ticks / 60).toFixed(0)).join("  "));
}
