#!/usr/bin/env node
/* The C Goal Seek held to the emulator's goldens, tick by tick.

     node tools/host-replay-goal-seek.js              the three goldens and the menu card
     node tools/host-replay-goal-seek.js storm        one golden (match, storm or penalties)
     node tools/host-replay-goal-seek.js parity       the scenarios the goldens do not reach, each run
                                                      here under node and in C and held to each other
                                                      (or name one: crypto, cash, film, vat, blizzard,
                                                      sand, carpark, attract, menus, season, round,
                                                      shootout, captain, final, cup, late, saved)
     node tools/host-replay-goal-seek.js --wide       the goldens, the card and every parity scenario
     node tools/host-replay-goal-seek.js match trace=out.json from=0 to=400
                                                      the C side's digest per tick, for a diff

   Builds firmware/cartridges/goal-seek/host with the laptop's C compiler, runs
   the harness on each golden's own tape with the query the page had, and
   compares its lists with tools/replays/goal-seek-*.golden.json: the state
   list (the digest and the generator) and the pixel list (the framebuffer).
   It prints the first diverging tick of each list, or ok with the rolls, and
   exits non zero on a mismatch. The tapes and settings come from
   tools/sim-goal-seek.js, which runs the same cartridge under node with the
   real shim and is the reference to diff against when a list moves.

   Skips, with a note, on a machine with no make or cc, as host-check does. */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const SIM = require("./sim-goal-seek.js");

const root = path.join(__dirname, "..");
const hostDir = path.join(root, "firmware", "cartridges", "goal-seek", "host");
const bin = path.join(hostDir, "goal-seek-replay");

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, Object.assign({ encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }, opts || {}));
  return { ok: r.status === 0 && !r.error, out: r.stdout || "", err: (r.stderr || "") + (r.error ? String(r.error) : ""), error: r.error };
}

const cfg = {};
const names = [];
process.argv.slice(2).forEach(function (a) {
  const m = /^([\w-]+)=(.*)$/.exec(a);
  if (m) cfg[m[1]] = m[2];
  else if (a === "--wide") names.push("match", "storm", "penalties", "parity");
  else names.push(a);
});
if (!names.length) names.push("match", "storm", "penalties");

const make = run("make", ["-s", "-C", hostDir, "goal-seek-replay"]);
if (make.error && make.error.code === "ENOENT") { console.log("host-replay-goal-seek skipped: no make on this machine"); process.exit(0); }
if (!make.ok) {
  const all = make.out + make.err;
  if (/cc: not found|command not found|No such file/.test(all) && /cc|gcc/.test(all)) { console.log("host-replay-goal-seek skipped: no C compiler on this machine"); process.exit(0); }
  console.error("host-replay-goal-seek: the host build failed\n" + all); process.exit(2);
}
if (/warning/.test(make.out + make.err)) { console.error("host-replay-goal-seek: the build is not warning clean\n" + make.out + make.err); process.exit(2); }

function firstDiff(want, got, sample) {
  const n = Math.min(want.length, got.length);
  for (let i = 0; i < n; i++) if (want[i] !== got[i]) return { tick: i * sample, want: want[i], got: got[i] };
  if (want.length !== got.length) return { tick: n * sample, want: "length " + want.length, got: "length " + got.length };
  return null;
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "goal-seek-host-"));
let bad = 0;

/* One run of the C harness on a golden or a scenario; null when it failed. */
function runC(g, extra) {
  const tape = Buffer.alloc(g.tape.length * 4);
  for (let i = 0; i < g.tape.length; i++) tape.writeUInt32LE(g.tape[i] >>> 0, i * 4);
  const tapePath = path.join(tmp, g.name + ".tape");
  fs.writeFileSync(tapePath, tape);
  const args = [tapePath, g.query, String(g.ticks), String(g.sample), String(g.drawEvery)].concat(extra || []);
  if (g.save) args.push("save=" + Buffer.from(g.save).toString("hex"));
  if (cfg.trace) args.push("trace=" + cfg.trace, "from=" + (cfg.from || 0), "to=" + (cfg.to || g.ticks));
  if (cfg.frames) args.push("frames=" + cfg.frames, "out=" + (cfg.out || path.join(tmp, g.name)));
  const r = run(bin, args);
  if (!r.ok) { console.error("host-replay-goal-seek " + g.name + ": the harness failed\n" + r.out.slice(0, 2000) + r.err); return null; }
  try { return JSON.parse(r.out); } catch (e) { console.error("host-replay-goal-seek " + g.name + ": no JSON from the harness\n" + r.out.slice(0, 2000)); return null; }
}

/* got held to want: the state list and the pixel list sample by sample,
   then both rolls, which cover every tick between the samples. */
function judge(label, g, want, got, t0, what) {
  const st = firstDiff(want.state, got.state, g.sample);
  const px = firstDiff(want.pix, got.pix, g.sample);
  const stRoll = got.stateRoll === want.stateRoll;
  const pxRoll = got.pixRoll === want.pixRoll;
  const ok = !st && !px && stRoll && pxRoll;
  if (!ok) bad++;
  const tm = got.timing;
  console.log(label + " " + g.name + ": " + got.ticks + " ticks in " + (Date.now() - t0) + " ms, " +
    (ok ? "ok" : "FAILED") + ", state " + (st ? "diverges at tick " + st.tick + " (" + what + " " + st.want + ", C " + st.got + ")" : "ok over " + got.state.length + " samples") +
    ", pixels " + (px ? "diverge at tick " + px.tick + " (" + what + " " + px.want + ", C " + px.got + ")" : "ok over " + got.pix.length + " samples") +
    ", state roll " + got.stateRoll + (stRoll ? "" : " (" + what + " " + want.stateRoll + ")") +
    ", pixel roll " + got.pixRoll + (pxRoll ? "" : " (" + what + " " + want.pixRoll + ")"));
  console.log("  host timing, indicative only: update " + tm.updateAvgUs.toFixed(1) + " us avg, " + tm.updateMaxUs.toFixed(1) + " us max (tick " + tm.updateMaxTick +
    "); draw " + tm.drawAvgUs.toFixed(1) + " us avg, " + tm.drawMaxUs.toFixed(1) + " us max (tick " + tm.drawMaxTick + ") over " + tm.draws + " draws");
  const s = got.stats;
  if (s) console.log("  C stats: mode " + s.mode + ", score " + s.score.join("-") + (s.so[0] >= 0 ? " (pens " + s.so.join("-") + ")" : "") + ", shots " + s.shots +
    ", passes " + s.passes + ", tackles " + s.tackles + ", fouls " + s.fouls + ", supers " + s.supers + ", lightning " + s.bolts + ", matches " + s.matches +
    (s.seasonOn || s.round ? ", season round " + s.round + " cup " + s.cup + (s.champion ? " champion" : "") : ""));
}

/* The menu card at a few shell ticks, against the shim's own cover wrapper. */
const COVER_TICKS = [0, 16, 37, 95, 160, 1234];
function checkCovers(got) {
  let worst = null;
  COVER_TICKS.forEach(function (t) {
    const want = SIM.coverRGB(t, 46, 40).toString("hex");
    const c = got.covers && got.covers[String(t)];
    if (c !== want && worst === null) {
      let i = 0;
      while (i < want.length && c && c[i] === want[i]) i++;
      const px = i / 6 | 0;
      worst = "tick " + t + ", first at x " + (px % 46) + " y " + (px / 46 | 0);
    }
  });
  if (worst) bad++;
  console.log("host-replay-goal-seek cover: " + (worst ? "FAILED at " + worst : "ok at shell ticks " + COVER_TICKS.join(", ")));
}

const todo = [];
names.forEach(function (name) { if (name === "parity") SIM.scenarios.forEach(function (n) { todo.push(n); }); else todo.push(name); });
let coversDone = false;
todo.forEach(function (name) {
  if (SIM.goldens.indexOf(name) >= 0) {
    const g = SIM.golden(name);
    const t0 = Date.now();
    const wantCovers = !coversDone;
    const got = runC(g, wantCovers ? ["covers=" + COVER_TICKS.join(",")] : []);
    if (!got) { bad++; return; }
    judge("host-replay-goal-seek", g, g.want, got, t0, "golden");
    if (wantCovers) { checkCovers(got); coversDone = true; }
    return;
  }
  /* a parity scenario: the same tape through node with the real shim, then C */
  const g = SIM.scenario(name);
  const t0 = Date.now();
  const js = SIM.replay(g);
  const t1 = Date.now();
  const got = runC(g);
  if (!got) { bad++; return; }
  judge("host-replay-goal-seek parity (node " + (t1 - t0) + " ms)", g, js, got, t1, "node");
  const s = js.stats;
  if (s) console.log("  JS stats: mode " + s.mode + ", score " + s.score.join("-") + ", shots " + s.shots + ", passes " + s.passes + ", fouls " + s.fouls +
    ", supers " + s.supers + ", lightning " + s.bolts + ", matches " + s.matches + (s.season && (s.season.on || s.season.round) ? ", season round " + s.season.round + " cup " + s.season.cup : ""));
});
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
if (bad) console.log("host-replay-goal-seek: " + bad + " FAILED");
process.exit(bad ? 1 : 0);
