#!/usr/bin/env node
/* Final Demand in C, held to the browser's goldens, and timed.

     node tools/host-replay-final-demand.js               compile, replay every golden tape, report
     node tools/host-replay-final-demand.js id=match,training   only those tapes
     node tools/host-replay-final-demand.js budget=2621440      the card's arena that size (4 MB by default)
     node tools/host-replay-final-demand.js check=1       the same on a build with -DJSC_CHECK, which stops at a
                                                        game.js line whose number int32 cannot hold

   Final Demand's banks (every fighter, stage and campaign panel, 9.4 MB once unpacked) are
   more than the flash has room for, so they live on the SD card and are read into big
   memory as the game asks for them (tools/jsc/card.js, jsc_bank_get in
   firmware/console/jsc_rt.c). This compiles game.js, its assets
   and its banks with tools/jsc into a temporary folder, the banks as the laptop's .b64
   card images in a card folder there, builds the C with the laptop's C compiler on the
   generic replay harness (tools/jsc/host/replay_main.c), plays each of the tapes in
   tools/replays/final-demand.tapes.js and holds the C to tools/replays/final-demand.golden.json:
   the state hash on every eighth tick and the roll over every tick, the indexed pixels and
   the palette every eighth tick. The goldens' final statistics are the JavaScript's own
   and are not compared. It reports what the card cost (loads, banks dropped to make
   room, the arena's high water) and the laptop's timing, indicative only.

   Skips, with a note, on a machine with no C compiler. */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const root = path.join(__dirname, "..");
const cfg = {};
process.argv.slice(2).forEach(function (a) { const m = /^([\w-]+)=(.*)$/.exec(a); if (m) cfg[m[1]] = m[2]; });
const CHECK = cfg.check === "1";
const ONLY = cfg.id ? cfg.id.split(",") : null;

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, Object.assign({ encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }, opts || {}));
  return { ok: r.status === 0 && !r.error, status: r.status, out: r.stdout || "", err: (r.stderr || "") + (r.error ? String(r.error) : ""), error: r.error };
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "final-demand-c-"));
const cfgPath = path.join(root, "tools", "jsc", "carts", "final-demand.json");
/* the laptop's pointers are 8 bytes, so its card images are the .b64 kind */
const cardDir = path.join(tmp, "card");
const jsc = run("node", ["-e", "require(process.argv[1]).compile(process.argv[2], { out: process.argv[3], card: process.argv[4], cardPtr: 8 });",
  path.join(root, "tools", "jsc", "cli.js"), cfgPath, tmp, cardDir], { cwd: root });
if (!jsc.ok) { console.error("host-replay-final-demand: jsc could not compile the game\n" + (jsc.out + jsc.err).slice(0, 4000)); process.exit(2); }

const con = path.join(root, "firmware", "console");
const bin = path.join(tmp, "final-demand-replay");
const flags = ["-std=c99", "-Wall", "-Wextra", "-fwrapv"].concat(CHECK ? ["-DJSC_CHECK"] : []);
const t0 = Date.now();
const cc = run(process.env.CC || "cc", ["-O2"].concat(flags, [
  "-DCART=FINAL_DEMAND_CART", "-DCART_H=\"final_demand.h\"", "-I" + con, "-I" + tmp, "-o", bin,
  path.join(root, "tools", "jsc", "host", "replay_main.c"), path.join(tmp, "final_demand.c"), path.join(tmp, "assets.c"), path.join(tmp, "banks.c"),
  path.join(con, "console.c"), path.join(con, "snd.c"), path.join(con, "jsc_rt.c")
]));
if (cc.error && cc.error.code === "ENOENT") { console.log("host-replay-final-demand skipped: no C compiler on this machine"); process.exit(0); }
if (!cc.ok) { console.error("host-replay-final-demand: the C did not build\n" + (cc.out + cc.err).slice(0, 4000)); process.exit(2); }
if (/warning/.test(cc.out + cc.err)) { console.error("host-replay-final-demand: the build is not warning clean\n" + (cc.out + cc.err).slice(0, 4000)); process.exit(2); }
console.log("host-replay-final-demand: compiled and built in " + (Date.now() - t0) + " ms; the game's C is " +
  Math.round(fs.statSync(path.join(tmp, "final_demand.c")).size / 1024) + " KB of source; the banks are " + fs.readdirSync(path.join(cardDir, "final-demand", "banks")).length +
  " images on the card, " + Math.round(fs.readdirSync(path.join(cardDir, "final-demand", "banks")).reduce((n, f) => n + fs.statSync(path.join(cardDir, "final-demand", "banks", f)).size, 0) / 1024) + " KB");

const { cases } = require("./replays/final-demand.tapes");
const golden = JSON.parse(fs.readFileSync(path.join(root, "tools", "replays", "final-demand.golden.json"), "utf8"));
const S = golden.sample;
const tapePath = path.join(tmp, "golden.tape");
function firstDiff(want, have, stride) {
  for (let i = 0; i < Math.max(want.length, have.length); i++) if (want[i] !== have[i]) return i * stride;
  return -1;
}
let failed = 0, ran = 0, ticks = 0, up = 0, upMax = 0, dr = 0, drMax = 0, draws = 0, loads = 0, drops = 0, high = 0;
const t1 = Date.now();
for (const tape of cases()) {
  if (ONLY && ONLY.indexOf(tape.id) < 0) continue;
  const g = golden.cases[tape.id];
  if (!g) { console.log("  " + tape.id + ": no golden"); failed++; continue; }
  const buf = Buffer.alloc(tape.ticks.length * 4);
  tape.ticks.forEach((v, i) => buf.writeUInt32LE(v >>> 0, i * 4));
  fs.writeFileSync(tapePath, buf);
  const r = run(bin, [tapePath, new URLSearchParams(tape.cfg).toString(), String(tape.ticks.length), String(S), "0", "pal=1", "card=" + cardDir].concat(cfg.budget ? ["budget=" + cfg.budget] : []));
  ran++;
  if (!r.ok) { failed++; console.log("  " + tape.id + ": the C stopped (exit " + r.status + ")\n" + r.err.slice(-1500)); continue; }
  let got;
  try { got = JSON.parse(r.out); } catch (e) { failed++; console.log("  " + tape.id + ": no JSON from the harness"); continue; }
  const st = firstDiff(g.state.filter((_, i) => i % S === 0), got.state, S), px = firstDiff(g.pix, got.pix, S), pl = firstDiff(g.palette, got.palette, S);
  const ok = st < 0 && px < 0 && pl < 0 && got.stateRoll === g.stateRoll && got.pixRoll === g.pixRoll;
  if (!ok) {
    failed++;
    console.log("  " + tape.id + " FAILED: state " + (st < 0 ? (got.stateRoll === g.stateRoll ? "ok" : "roll differs") : "diverges by tick " + st) +
      ", pixels " + (px < 0 ? "ok" : "diverge by tick " + px) + ", palette " + (pl < 0 ? "ok" : "diverges by tick " + pl));
  }
  ticks += tape.ticks.length;
  loads = Math.max(loads, got.card.loads); drops = Math.max(drops, got.card.drops); high = Math.max(high, got.card.high);
  const tm = got.timing;
  up += tm.updateAvgUs * tape.ticks.length; upMax = Math.max(upMax, tm.updateMaxUs);
  dr += tm.drawAvgUs * tm.draws; drMax = Math.max(drMax, tm.drawMaxUs); draws += tm.draws;
}
console.log("host-replay-final-demand" + (CHECK ? " (JSC_CHECK)" : "") + ": " + (ran - failed) + " of " + ran + " tapes match in state, pixels and palette, " +
  ticks + " ticks in " + (Date.now() - t1) + " ms");
if (ticks) console.log("  the card: at most " + loads + " loads and " + drops + " drops in a tape, the arena's high water " + Math.round(high / 1024) + " KB" + (cfg.budget ? " of " + Math.round(cfg.budget / 1024) + " KB" : ""));
if (ticks) console.log("  host timing, indicative only: update " + (up / ticks).toFixed(1) + " us avg, " + upMax.toFixed(1) + " us max; draw " +
  (dr / Math.max(1, draws)).toFixed(1) + " us avg, " + drMax.toFixed(1) + " us max over " + draws + " draws");
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
