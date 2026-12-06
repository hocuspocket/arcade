#!/usr/bin/env node
/* Paper Storm compiled by tools/jsc, held to the JavaScript goldens.
     node tools/host-replay-paper-storm-jsc.js            compile, replay both goldens, report
     node tools/host-replay-paper-storm-jsc.js check=1    the same with -DJSC_CHECK (int32 overflow stops)
   Compiles games/paper-storm/game.js with jsc into a temporary folder, its four stage banks
   as images on a temporary card (the laptop's pointers are 8 bytes, so .b64), builds that
   with the laptop's C compiler on the generic replay harness (tools/jsc/host/replay_main.js
   counterpart replay_main.c), and plays two tapes: games/paper-storm/tape.json against
   games/paper-storm/golden.json (what tools/golden.js writes) and
   tools/replays/evaders-stage.tape.json against evaders-stage.golden.json (the browser
   replay's). State and pixel hashes must match on every sampled tick.
   The hand port in firmware/cartridges/paper-storm is not involved.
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

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, Object.assign({ encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }, opts || {}));
  return { ok: r.status === 0 && !r.error, out: r.stdout || "", err: (r.stderr || "") + (r.error ? String(r.error) : ""), error: r.error };
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "paper-storm-c-"));
const cardDir = path.join(tmp, "card");
const jsc = run("node", ["-e", "require(process.argv[1]).compile(process.argv[2], { out: process.argv[3], card: process.argv[4], cardPtr: 8 });",
  path.join(root, "tools", "jsc", "cli.js"), path.join(root, "tools", "jsc", "carts", "paper-storm.json"), tmp, cardDir], { cwd: root });
if (!jsc.ok) { console.error("host-replay-paper-storm-jsc: jsc could not compile the game\n" + (jsc.out + jsc.err).slice(0, 4000)); process.exit(2); }

const con = path.join(root, "firmware", "console");
const bin = path.join(tmp, "paper-storm-replay");
const cc = run(process.env.CC || "cc", ["-O2", "-std=c99", "-Wall", "-Wextra", "-fwrapv"].concat(CHECK ? ["-DJSC_CHECK"] : [], [
  "-DCART=PAPER_STORM_CART", "-DCART_H=\"paper_storm.h\"", "-I" + con, "-I" + tmp, "-o", bin,
  path.join(root, "tools", "jsc", "host", "replay_main.c"), path.join(tmp, "paper_storm.c"), path.join(tmp, "assets.c"), path.join(tmp, "banks.c"),
  path.join(con, "console.c"), path.join(con, "snd.c"), path.join(con, "jsc_rt.c")
]));
if (cc.error && cc.error.code === "ENOENT") { console.log("host-replay-paper-storm-jsc skipped: no C compiler on this machine"); process.exit(0); }
if (!cc.ok) { console.error("host-replay-paper-storm-jsc: the C did not build\n" + (cc.out + cc.err).slice(0, 4000)); process.exit(2); }
if (/warning/.test(cc.out + cc.err)) { console.error("host-replay-paper-storm-jsc: the build is not warning clean\n" + (cc.out + cc.err).slice(0, 4000)); process.exit(2); }

const cases = [
  { id: "golden", tape: JSON.parse(fs.readFileSync(path.join(root, "games", "paper-storm", "tape.json"), "utf8")),
    golden: JSON.parse(fs.readFileSync(path.join(root, "games", "paper-storm", "golden.json"), "utf8")), query: null },
  { id: "evaders-stage", tape: JSON.parse(fs.readFileSync(path.join(root, "tools", "replays", "evaders-stage.tape.json"), "utf8")),
    golden: JSON.parse(fs.readFileSync(path.join(root, "tools", "replays", "evaders-stage.golden.json"), "utf8")), query: "dev&start=stage&stage=1&replay=1" },
  { id: "evaders-boss", tape: JSON.parse(fs.readFileSync(path.join(root, "tools", "replays", "evaders-boss.tape.json"), "utf8")),
    golden: JSON.parse(fs.readFileSync(path.join(root, "tools", "replays", "evaders-boss.golden.json"), "utf8")), query: "dev&start=stage&stage=1&from=3900&god=1&replay=1" }
];
/* The two goldens fly the first quarter only. These add the other three, and every boss arrival, with
   the browser game's own hashes taken now (the same sums as tools/golden.js): each quarter is started
   near its end boss in god mode, with a fixed pseudo-random tape that holds fire and wanders, so the
   enemies, the end boss, its enraged phase and the bombs are all in play. */
const SG = require("./sim-common.js");
const carts = require("./hocus-carts.js");
function liveGolden(query, tape, ticks) {
  const cc = carts.config("paper-storm"), q = {};
  query.split("&").filter(Boolean).forEach(function (kv) { const i = kv.indexOf("="); q[i < 0 ? kv : kv.slice(0, i)] = i < 0 ? "" : kv.slice(i + 1); });
  const inst = SG.boot({ scripts: cc.scripts(), base: cc.dir, name: "paper-storm" }, q, { text: true });
  const dig = new Int32Array(256), out = { ticks: ticks, sample: 1, stateRoll: 0x811c9dc5, pixRoll: 0x811c9dc5, state: [], pix: [] };
  for (let t = 0; t < ticks; t++) {
    SG.feed(inst.input, tape[t] | 0);
    inst.game.update();
    inst.game.draw();
    const ph = SG.hashFB(inst);
    out.pixRoll = SG.fnvStep(out.pixRoll, ph); out.pix.push(ph);
    let h = 0x811c9dc5;
    const r = inst.cap.digest(dig), buf = typeof r === "number" ? dig : r, n = typeof r === "number" ? r : r.length;
    for (let k = 0; k < n; k++) h = SG.fnvStep(h, buf[k] | 0);
    h = SG.fnvStep(h, inst.emu.rngState() >>> 0) >>> 0;
    out.stateRoll = SG.fnvStep(out.stateRoll, h); out.state.push(h);
    out.saveSum = buf[38] >> 16;   // the save table's checksum rides in the digest
  }
  out.stateRoll >>>= 0; out.pixRoll >>>= 0;
  return out;
}
function wanderTape(seed, ticks) {
  const tape = [];
  let x = seed >>> 0, held = 0, prev = 0;
  for (let t = 0; t < ticks; t++) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    if (t % 20 === 0) held = [0, 4, 8, 1, 2, 5, 9, 6, 10][(x >>> 16) % 9];   // up 1, down 2, left 4, right 8
    let v = held | 16 | ((t % 97 === 96) ? 32 : 0);                          // A held, B now and then
    tape.push((v | (((v & ~prev) & 0x3ff) << 16)) >>> 0);
    prev = v;
  }
  return tape;
}
/* The save table: a quarter flown with the stick held up loses its clients, appeals three times and
   drops to the title (the first run is saved at every loss, moving its own slot up), then a second run
   with the stick held left loses and takes the second slot. The digest carries a checksum of the save
   bytes, so the C is held to the JavaScript on the table and its place, and the case fails if the run
   never wrote one. */
function saveTape(ticks) {
  const tape = [], ST = 128;
  let prev = 0;
  for (let t = 0; t < ticks; t++) {
    const v = (t < 22300 ? 1 : 8) | 16 | ((t % 300 === 299) ? ST : 0);
    tape.push((v | (((v & ~prev) & 0x3ff) << 16)) >>> 0);
    prev = v;
  }
  return tape;
}
{
  const query = "dev&start=stage&stage=3&from=1500&god=0", tape = saveTape(30000);
  cases.push({ id: "save-table", ticksList: tape, golden: liveGolden(query, tape, 30000), query: query, draw: 1, needSave: true });
}
/* The rank bytes: the first quarter flown on with the god cheat from just before its end boss, so the boss
   is filed and the quarter's rank is saved. The checksum in the digest must then be non-zero. */
{
  const query = "dev&start=stage&stage=1&from=4400&god=1", ticks = 9000, tape = wanderTape(20261207, ticks);
  cases.push({ id: "save-rank", ticksList: tape, golden: liveGolden(query, tape, ticks), query: query, draw: 1, needSave: true });
}
{
  // tax year 2 from the start of Q1: faster bullets, extra pairs, doubled score and the banner
  const query = "dev&start=stage&stage=1&from=0&god=1&loop=1", ticks = 3000, tape = wanderTape(20261301, ticks);
  cases.push({ id: "loop2-q1", ticksList: tape, golden: liveGolden(query, tape, ticks), query: query, draw: 1 });
}
for (const n of [2, 4]) {
  // year 2 aimed shooters: shells and wallets in Q2, cash in hand vans in Q4
  const query = "dev&start=stage&stage=" + n + "&from=0&god=1&loop=1", ticks = 3000, tape = wanderTape(20261310 + n, ticks);
  cases.push({ id: "loop2-q" + n, ticksList: tape, golden: liveGolden(query, tape, ticks), query: query, draw: 1 });
}
const LEN = [4800, 5400, 6000, 6600];
for (let n = 1; n <= 4; n++) {
  const query = "dev&start=stage&stage=" + n + "&from=" + (LEN[n - 1] - 900) + "&god=1", ticks = 2400, tape = wanderTape(20261206 + n, ticks);
  cases.push({ id: "boss-q" + n, ticksList: tape, golden: liveGolden(query, tape, ticks), query: query, draw: 1 });
}
/* Attract demo: the title left alone for 1200 ticks starts a recorded demo, a button press at 3200 ends it
   and the title idles into the next one. The save checksum must stay zero throughout. */
{
  const query = "dev", ticks = 4200, tape = [];
  for (let t = 0; t < ticks; t++) tape.push(t === 3200 ? (16 | (16 << 16)) >>> 0 : 0);
  cases.push({ id: "attract", ticksList: tape, golden: liveGolden(query, tape, ticks), query: query, draw: 1 });
}
/* Quarter practice: start pressed on the title with the third quarter chosen, then a wander through it. */
{
  const query = "dev&god=1&pq=3&loop=1", ticks = 3000, tape = wanderTape(20261401, ticks);
  tape[5] = (128 | (128 << 16)) >>> 0;
  cases.push({ id: "practice-q3", ticksList: tape, golden: liveGolden(query, tape, ticks), query: query, draw: 1 });
}
function firstDiff(want, have, stride) {
  for (let i = 0; i < Math.max(want.length, have.length); i++) if (want[i] !== have[i]) return i * stride;
  return -1;
}
let failed = 0;
for (const c of cases) {
  const ticks = c.ticksList || c.tape.tape || c.tape.ticks;
  const g = c.golden;
  const query = c.query !== null ? c.query : (c.tape.query || "");
  const buf = Buffer.alloc(ticks.length * 4);
  ticks.forEach(function (v, i) { buf.writeUInt32LE(v >>> 0, i * 4); });
  const tapePath = path.join(tmp, c.id + ".tape");
  fs.writeFileSync(tapePath, buf);
  const drawEvery = c.id === "golden" ? (g.drawEvery ? 1 : 0) : 1;
  const t0 = Date.now();
  const r = run(bin, [tapePath, query, String(g.ticks), String(g.sample), String(drawEvery), "card=" + cardDir]);
  if (!r.ok) { console.error("host-replay-paper-storm-jsc " + c.id + ": the C stopped\n" + r.out.slice(-1500) + r.err.slice(-1500)); failed++; continue; }
  let got;
  try { got = JSON.parse(r.out); } catch (e) { console.error("host-replay-paper-storm-jsc " + c.id + ": no JSON\n" + r.out.slice(0, 1500)); failed++; continue; }
  const st = firstDiff(g.state, got.state, g.sample), px = firstDiff(g.pix, got.pix, g.sample);
  if (c.needSave && !(c.golden.saveSum > 0)) { console.error("host-replay-paper-storm-jsc " + c.id + ": the run never wrote the save table"); failed++; }
  if (c.needRank && !(c.golden.saveSum > 0)) { console.error("host-replay-paper-storm-jsc " + c.id + ": the run filed no quarter, so no rank reached the save"); failed++; }
  const ok = st < 0 && px < 0 && got.stateRoll === g.stateRoll && got.pixRoll === g.pixRoll;
  if (!ok) failed++;
  console.log("host-replay-paper-storm-jsc " + c.id + (CHECK ? " (JSC_CHECK)" : "") + ": " + got.ticks + " ticks in " + (Date.now() - t0) + " ms, " + (ok ? "ok" : "FAILED") +
    ", state " + (st < 0 ? "ok over " + got.state.length + " samples" : "diverges at tick " + st) +
    ", pixels " + (px < 0 ? "ok over " + got.pix.length + " samples" : "diverge at tick " + px) +
    ", rolls " + (got.stateRoll === g.stateRoll && got.pixRoll === g.pixRoll ? "match" : "differ"));
}
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
