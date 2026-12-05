#!/usr/bin/env node
/* A game held to its golden replay under the real console shim: the sums the
   Hocus Pocket portal checks when it plays the same tape in its sealed player.

     node tools/golden.js <id>           check games/<id>/golden.json
     node tools/golden.js --all          every console game in hocus.json (npm test);
                                         the ones in its "canvas" list draw to the
                                         browser's canvas and have no golden
     node tools/golden.js <id> --write   bless it from this run

   The tape is games/<id>/tape.json: { ticks, sample, drawEvery, query, tape },
   one number per tick, the buttons held in bits 0 to 9 and the presses in bits
   16 to 25 (up, down, left, right, A, B, C, Start, Select, D). Each tick feeds
   the tape, runs update and draw, and hashes the framebuffer and the game's
   digest with the generator's state. The golden keeps every sample-th hash and
   a roll over all of them. The same sums as the starter's tools/replay.js; the
   C half lives in each game's own host replay. */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const SG = require("./sim-common.js");
const carts = require("./hocus-carts.js");

const args = process.argv.slice(2);
if (args[0] === "--all") {
  let failed = 0;
  // A game that draws straight to the browser's canvas has no console picture to hold: skipped.
  for (const one of carts.list().filter((id) => !carts.canvas().includes(id))) if (spawnSync(process.execPath, [__filename, one], { stdio: "inherit" }).status !== 0) failed++;
  process.exit(failed ? 1 : 0);
}
const id = args[0], WRITE = args.includes("--write");
let cfg;
try { cfg = carts.config(id); } catch (e) { console.error("golden: " + e.message); process.exit(2); }
const g = JSON.parse(fs.readFileSync(path.join(SG.ROOT, cfg.tape), "utf8"));
if (g.id !== id || !Number.isInteger(g.ticks) || !Array.isArray(g.tape) || !(g.sample > 0)) { console.error("golden: " + cfg.tape + " is not a tape for " + id); process.exit(2); }

const spec = { scripts: cfg.scripts(), base: cfg.dir, name: id };
const query = {};
String(g.query || "").split("&").filter(Boolean).forEach((kv) => { const i = kv.indexOf("="); query[i < 0 ? kv : kv.slice(0, i)] = i < 0 ? "" : kv.slice(i + 1); });
const inst = SG.boot(spec, query, { text: true });
const dig = new Int32Array(256);
const out = { id: id, ticks: g.ticks, sample: g.sample, drawEvery: g.drawEvery ? 1 : 0, stateRoll: 0x811c9dc5, pixRoll: 0x811c9dc5, stats: null, state: [], pix: [] };
for (let t = 0; t < g.ticks; t++) {
  SG.feed(inst.input, t < g.tape.length ? g.tape[t] | 0 : 0);
  inst.game.update();
  const sample = (t % g.sample) === 0;
  if (g.drawEvery || sample) {
    inst.game.draw();
    const ph = SG.hashFB(inst);
    out.pixRoll = SG.fnvStep(out.pixRoll, ph);
    if (sample) out.pix.push(ph);
  }
  let h = 0x811c9dc5;
  if (inst.cap.digest) {
    const r = inst.cap.digest(dig);
    const buf = typeof r === "number" ? dig : r, n = typeof r === "number" ? r : r.length;
    for (let k = 0; k < n; k++) h = SG.fnvStep(h, buf[k] | 0);
  }
  h = SG.fnvStep(h, inst.emu.rngState() >>> 0) >>> 0;
  out.stateRoll = SG.fnvStep(out.stateRoll, h);
  if (sample) out.state.push(h);
}
out.stateRoll >>>= 0; out.pixRoll >>>= 0;
try { out.stats = inst.cap.stats ? inst.cap.stats() : null; } catch (e) { out.stats = null; }
const file = path.join(SG.ROOT, cfg.golden);
if (WRITE) {
  fs.writeFileSync(file, JSON.stringify(out) + "\n");
  console.log("golden " + id + ": written, " + g.ticks + " ticks, state roll " + out.stateRoll + ", pixel roll " + out.pixRoll);
  process.exit(0);
}
if (!fs.existsSync(file)) { console.error("golden " + id + ": no " + cfg.golden + "; write it with --write"); process.exit(1); }
const want = JSON.parse(fs.readFileSync(file, "utf8"));
const first = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return i * g.sample; return -1; };
const st = first(want.state, out.state), px = first(want.pix, out.pix);
const ok = st < 0 && px < 0 && want.stateRoll === out.stateRoll && want.pixRoll === out.pixRoll;
console.log("golden " + id + ": " + (ok ? "ok" : "FAILED") + " over " + g.ticks + " ticks" +
  (st >= 0 ? ", state diverges at tick " + st : "") + (px >= 0 ? ", pixels diverge at tick " + px : "") +
  (ok ? ", state roll " + out.stateRoll + ", pixel roll " + out.pixRoll : ""));
process.exit(ok ? 0 : 1);
