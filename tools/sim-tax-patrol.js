// Headless runner for cartridge 04, Tax Patrol.
//
//   node tools/sim-tax-patrol.js                              a short flight, a frame every 300 ticks to tools/patrol-shots/
//   node tools/sim-tax-patrol.js day=3 ticks=3000 shots=600   another day, longer, other frames
//   node tools/sim-tax-patrol.js view=top                     the top view
//   node tools/sim-tax-patrol.js bot=1                        flown by a bot that steers for the nearest return
//
// Loads the real console shim, the assets, the world bank and the game into a node vm
// (tools/sim-common.js) with the shell's glyphs, so a frame here is the browser's frame.
// require()d, it exports boot() and botKeys() for the tests and the tour.

"use strict";

const fs = require("fs");
const path = require("path");
const SG = require("./sim-common.js");

const SCRIPTS = ["games/tax-patrol/assets.js", "games/tax-patrol/banks/world.js", "games/tax-patrol/banks/city.js", "games/tax-patrol/banks/dorset.js", "games/tax-patrol/game.js"];
const KEY = SG.KEY;

function boot(cfg, opts) {
  return SG.boot({ scripts: SCRIPTS, base: "games/tax-patrol/", name: "tax-patrol" }, cfg, Object.assign({ text: true }, opts || {}));
}

/* A pilot: turn toward the nearest return, climb or dive to its height, burn when it is far,
   fire when one is ahead. It reads the cartridge's own state through the test hook. */
function botKeys(inst, t) {
  const g = inst.game, st = g.__bot ? g.__bot() : null;
  if (!st) return 0;
  let held = 0, take = 0;
  const j = st.jet;
  let best = null, bd = 1e9;
  st.rets.forEach(function (r) {
    if (!r.alive) return;
    let dx = r.x - j.x, dy = r.y - j.y;
    const M = st.map << 8;
    if (dx > M / 2) dx -= M; if (dx < -M / 2) dx += M;
    if (dy > M / 2) dy -= M; if (dy < -M / 2) dy += M;
    const d = Math.hypot(dx, dy);
    if (d < bd) { bd = d; best = { dx: dx, dy: dy, dz: r.z - j.z, d: d }; }
  });
  if (best) {
    const want = Math.atan2(best.dy, best.dx), have = j.yaw / 65536 * 2 * Math.PI;
    let e = want - have;
    while (e > Math.PI) e -= 2 * Math.PI;
    while (e < -Math.PI) e += 2 * Math.PI;
    /* inside the turn circle: fly on and come back round, as a pilot would */
    if (best.d < 30 * 256 && Math.abs(e) > 1.0) e = 0;
    if (e > 0.12) held |= 1 << KEY.right;
    else if (e < -0.12) held |= 1 << KEY.left;
    if (best.dz > 6 * 256) held |= 1 << KEY.up;
    else if (best.dz < -6 * 256) held |= 1 << KEY.down;
    if (best.d > 60 * 256 && Math.abs(e) < 0.5) held |= 1 << KEY.a;
    if (Math.abs(e) < 0.3 && best.d < 160 * 256 && best.d > 40 * 256 && (t % 50) === 0 && !process.env.NOMSL) take |= 1 << KEY.b;
  }
  if (st.mode !== 2 && (t % 30) === 0) take |= 1 << KEY.start;
  return held | (take << 16);
}

if (require.main === module) {
  const args = {};
  process.argv.slice(2).forEach(function (a) { const m = /^(\w+)=(.*)$/.exec(a); if (m) args[m[1]] = m[2]; });
  const cfg = { start: "day", day: args.day || "1", fly: "1" };
  Object.keys(args).forEach(function (k) { if (["ticks", "shots", "bot"].indexOf(k) < 0) cfg[k] = args[k]; });
  const inst = boot(cfg);
  const ticks = +(args.ticks || 1200), every = +(args.shots || 300), out = path.join(SG.ROOT, "tools", "patrol-shots");
  fs.mkdirSync(out, { recursive: true });
  const t0 = Date.now();
  let drawMs = 0, draws = 0;
  for (let t = 0; t < ticks; t++) {
    SG.feed(inst.input, args.bot ? botKeys(inst, t) : 0);
    inst.game.update();
    if ((t % every) === every - 1) {
      const d0 = Date.now(); inst.game.draw(); drawMs += Date.now() - d0; draws++;
      SG.snapshot(inst, path.join(out, "t" + (t + 1) + ".png"), 2);
    }
  }
  console.log(JSON.stringify(inst.cap.stats()), "ms", Date.now() - t0, "draw ms avg", draws ? (drawMs / draws).toFixed(1) : "-");
}

module.exports = { boot: boot, botKeys: botKeys, SCRIPTS: SCRIPTS };
