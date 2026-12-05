// Runs cartridge 07, Ledger-on-Sea, headless under node with the real shim (tools/sim-common.js).
//
//   node tools/sim-ledger-on-sea.js                          a short drive, a frame every 120 ticks to tools/ledger-shots/
//   node tools/sim-ledger-on-sea.js ticks=1200 shots=200     longer, other frames
//   node tools/sim-ledger-on-sea.js x=60 y=54 h=0            from another tile and heading (0 east, 16384 south)
//   node tools/sim-ledger-on-sea.js bot=1                    driven by a bot that keeps to the road ahead
//   node tools/sim-ledger-on-sea.js title=1                  the title screen
//
// It prints the cartridge's stats and how long the draws took.
"use strict";
const fs = require("fs");
const path = require("path");
const SG = require("./sim-common.js");

const SCRIPTS = ["games/ledger-on-sea/assets.js", "games/ledger-on-sea/game.js"];
const KEY = SG.KEY;

function boot(cfg, opts) {
  return SG.boot({ scripts: SCRIPTS, base: "games/ledger-on-sea/", name: "ledger-on-sea" }, cfg, Object.assign({ text: true }, opts || {}));
}

/* A driver: hold the accelerator, and steer away from whatever is solid a little way ahead on
   either side. It reads the cartridge's own state and rules through the test hook and pure. */
function botKeys(inst, t) {
  const g = inst.game, st = g.__bot ? g.__bot() : null, P = inst.def.pure;
  if (!st || st.mode !== 1) return (t % 30) === 0 ? (1 << KEY.start) << 16 : 0;
  const c = st.car;
  function clear(da) {
    const a = (c.h + da) & 65535;
    for (let d = 2000; d <= 14000; d += 2000) if (P.solidAt(c.x + ((P.cosA(a) * d) >> 14), c.y + ((P.sinA(a) * d) >> 14))) return d;
    return 16000;
  }
  const ahead = clear(0), left = clear(-7000), right = clear(7000);
  let held = 0;
  if (ahead > 6000 || c.speed < 120) held |= 1 << KEY.a; else held |= 1 << KEY.b;
  if (ahead < 14000 || left < 6000 || right < 6000) held |= left > right ? 1 << KEY.left : 1 << KEY.right;
  return held;
}

if (require.main === module) {
  const args = {};
  process.argv.slice(2).forEach(function (a) { const k = a.split("="); args[k[0]] = k[1] === undefined ? "1" : k[1]; });
  const ticks = +(args.ticks || 600), shots = +(args.shots || 120);
  const cfg = args.title ? {} : { start: "drive" };
  Object.keys(args).forEach(function (k) { if (["ticks", "shots", "bot", "title"].indexOf(k) < 0) cfg[k] = args[k]; });
  const inst = boot(cfg);
  const dir = path.join(SG.ROOT || path.resolve(__dirname, ".."), "tools", "ledger-shots");
  fs.mkdirSync(dir, { recursive: true });
  let drawMs = 0, draws = 0;
  for (let t = 0; t < ticks; t++) {
    let v = 0;
    if (args.bot) v = botKeys(inst, t);
    else if (!args.title) v = (1 << KEY.a) | (((t % 400) > 300) ? 1 << KEY.right : 0);
    SG.feed(inst.input, v);
    inst.game.update();
    if ((t + 1) % shots === 0) {
      const t0 = process.hrtime.bigint();
      inst.game.draw();
      drawMs += Number(process.hrtime.bigint() - t0) / 1e6; draws++;
      SG.snapshot(inst, path.join(dir, "t" + (t + 1) + ".png"), 2);
    }
  }
  console.log(JSON.stringify(inst.cap.stats ? inst.cap.stats() : {}) + " draw ms avg " + (draws ? (drawMs / draws).toFixed(1) : "-"));
}

module.exports = { boot: boot, botKeys: botKeys, SCRIPTS: SCRIPTS };
