#!/usr/bin/env node
/* The C Mileage Allowance held to the emulator's goldens, tick by tick.

     node tools/host-replay-mileage.js              both goldens
     node tools/host-replay-mileage.js desk         the desk race only (or gp)
     node tools/host-replay-mileage.js parity       the scenarios the goldens do not reach, each run
                                                    here under node and in C and held to each other
                                                    (or name one: attract, assess, single, menus,
                                                    bicycle, van, pool)
     node tools/host-replay-mileage.js desk trace=out.json from=0 to=400
                                                    the C side's digest per tick, the same shape
                                                    tools/sim-mileage.js writes, for a diff

   Builds firmware/cartridges/mileage/host with the laptop's C compiler, runs
   the harness on each golden's own tape with the query the page had, and
   compares its lists with tools/replays/desk-race.golden.json and
   gp-desk.golden.json: the state list (the digest and the generator) and
   the pixel list (the framebuffer). It prints the first diverging tick of
   each list, or ok with the rolls, and exits non zero on a mismatch. The
   tapes and settings come from tools/sim-mileage.js, which replays the same
   goldens under node with the real shim and is the reference to diff
   against when a list moves.

   Skips, with a note, on a machine with no make or cc, as host-check does. */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const SIM = require("./sim-mileage.js");

const root = path.join(__dirname, "..");
const hostDir = path.join(root, "firmware", "cartridges", "mileage", "host");
const bin = path.join(hostDir, "mileage-replay");

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, Object.assign({ encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }, opts || {}));
  return { ok: r.status === 0 && !r.error, out: r.stdout || "", err: (r.stderr || "") + (r.error ? String(r.error) : ""), error: r.error };
}

const cfg = {};
const names = [];
process.argv.slice(2).forEach(function (a) {
  const m = /^([\w-]+)=(.*)$/.exec(a);
  if (m) cfg[m[1]] = m[2]; else names.push(a);
});
if (!names.length) names.push("desk", "gp");

const make = run("make", ["-s", "-C", hostDir, "mileage-replay"]);
if (make.error && make.error.code === "ENOENT") { console.log("host-replay-mileage skipped: no make on this machine"); process.exit(0); }
if (!make.ok) {
  const all = make.out + make.err;
  if (/cc: not found|command not found|No such file/.test(all) && /cc|gcc/.test(all)) { console.log("host-replay-mileage skipped: no C compiler on this machine"); process.exit(0); }
  console.error("host-replay-mileage: the host build failed\n" + all); process.exit(2);
}
if (/warning/.test(make.out + make.err)) { console.error("host-replay-mileage: the build is not warning clean\n" + make.out + make.err); process.exit(2); }

function firstDiff(want, got, sample) {
  const n = Math.min(want.length, got.length);
  for (let i = 0; i < n; i++) if (want[i] !== got[i]) return { tick: i * sample, want: want[i], got: got[i] };
  if (want.length !== got.length) return { tick: n * sample, want: "length " + want.length, got: "length " + got.length };
  return null;
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mileage-host-"));
let bad = 0;

/* One run of the C harness on a golden or a scenario; null when it failed. */
function runC(g, extra) {
  const tape = Buffer.alloc(g.tape.length * 4);
  for (let i = 0; i < g.tape.length; i++) tape.writeUInt32LE(g.tape[i] >>> 0, i * 4);
  const tapePath = path.join(tmp, g.name + ".tape");
  fs.writeFileSync(tapePath, tape);
  const args = [tapePath, g.query, String(g.ticks), String(g.sample), String(g.drawEvery)].concat(extra || []);
  if (cfg.trace) args.push("trace=" + cfg.trace, "from=" + (cfg.from || 0), "to=" + (cfg.to || g.ticks));
  if (cfg.frames) args.push("frames=" + cfg.frames, "out=" + (cfg.out || path.join(tmp, g.name)));
  const r = run(bin, args);
  if (!r.ok) { console.error("host-replay-mileage " + g.name + ": the harness failed\n" + r.out.slice(0, 2000) + r.err); return null; }
  try { return JSON.parse(r.out); } catch (e) { console.error("host-replay-mileage " + g.name + ": no JSON from the harness\n" + r.out.slice(0, 2000)); return null; }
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
  console.log("  host timing, indicative only: update " + tm.updateAvgUs.toFixed(1) + " us avg, " + tm.updateMaxUs.toFixed(1) +
    " us max; draw " + tm.drawAvgUs.toFixed(1) + " us avg, " + tm.drawMaxUs.toFixed(1) + " us max over " + tm.draws + " draws");
  if (got.stats && got.stats.gpDone) console.log("  computation: money " + got.stats.money + "p, placing " + got.stats.placing + ", rank " + got.stats.rank + ", gpTicks " + got.stats.gpTicks);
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
  console.log("host-replay-mileage cover: " + (worst ? "FAILED at " + worst : "ok at shell ticks " + COVER_TICKS.join(", ")));
}

const todo = [];
names.forEach(function (name) { if (name === "parity") SIM.scenarios.forEach(function (n) { todo.push(n); }); else todo.push(name); });
todo.forEach(function (name) {
  if (name === "desk" || name === "gp") {
    const g = SIM.golden(name);
    const t0 = Date.now();
    const got = runC(g, name === "desk" ? ["covers=" + COVER_TICKS.join(",")] : []);
    if (!got) { bad++; return; }
    judge("host-replay-mileage", g, g.want, got, t0, "golden");
    if (name === "desk") checkCovers(got);
    return;
  }
  /* a parity scenario: the same tape through node with the real shim, then C */
  const g = SIM.scenario(name);
  const t0 = Date.now();
  const js = SIM.replay(g);
  const t1 = Date.now();
  const got = runC(g);
  if (!got) { bad++; return; }
  judge("host-replay-mileage parity (node " + (t1 - t0) + " ms)", g, js, got, t1, "node");
});
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
process.exit(bad ? 1 : 0);
