// Headless runner for cartridge 05, Final Demand.
//
//   node tools/sim-final-demand.js [key=value ...] [ticks=N] [shots=N]
//   node tools/sim-final-demand.js start=fight p1=excel p2=bailiff auto=1 ticks=6000 shots=600
//
// Loads the real console shim, games/final-demand/assets.js, every bank the
// registration's `load` list names, and game.js into a node vm (tools/sim-common.js),
// with ?dev and the key=value pairs as the cartridge's con.arg. `shots=N` writes a
// PNG of the screen every N ticks to tools/sim-final-demand-<tick>.png.
//
// Used by tools/test-final-demand.js, tools/fight-check-final-demand.js and the replay tool.
"use strict";

const path = require("path");
const C = require("./sim-common.js");
const A = require("../games/final-demand/assets.js");

const SPEC = {
  name: "sim-final-demand", base: "games/final-demand/",
  scripts: ["games/final-demand/assets.js"].concat(A.load.map(function (p) { return "games/final-demand/" + p; })).concat(["games/final-demand/game.js"])
};
function boot(cfg, opts) { return C.boot(SPEC, cfg, opts); }
function run(inst, ticks, tape, drawEvery, onTick) { return C.run(inst, ticks, tape, drawEvery, onTick); }

/* One whole AI-against-AI match from config: until the match is over or the limit. */
function match(cfg, opts) {
  const o = opts || {};
  const inst = boot(Object.assign({ start: "fight", auto: "1" }, cfg || {}), o);
  const before = inst.cap.stats().matches;
  let done = false, ticks = 0;
  const res = run(inst, o.limit || 30000, o.tape, o.drawEvery || 0, function (i, it) {
    ticks = i;
    if (it.cap.stats().matches > before) { done = true; return false; }
    return true;
  });
  res.done = done; res.ticks = ticks; res.inst = inst;
  return res;
}

function main() {
  const cfg = {}, opt = { text: true };
  let ticks = 3000, shots = 0;
  process.argv.slice(2).forEach(function (a) {
    const m = /^([a-z0-9]+)=(.*)$/i.exec(a);
    if (!m) return;
    if (m[1] === "ticks") ticks = parseInt(m[2], 10);
    else if (m[1] === "shots") shots = parseInt(m[2], 10);
    else cfg[m[1]] = m[2];
  });
  const inst = boot(cfg, opt);
  const t0 = Date.now();
  const r = run(inst, ticks, null, shots ? 1 : 0, function (i, it) {
    if (shots && i > 0 && (i % shots) === 0) C.snapshot(it, path.join(__dirname, "sim-final-demand-" + i + ".png"), 2);
  });
  console.log("sim-final-demand: " + ticks + " ticks in " + (Date.now() - t0) + " ms, state roll " + r.stateRoll + ", status " + JSON.stringify(inst.status.text));
  console.log(JSON.stringify(r.stats));
}

if (require.main === module) main();
module.exports = { SPEC: SPEC, boot: boot, run: run, match: match, KEY: C.KEY };
