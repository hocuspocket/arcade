#!/usr/bin/env node
/* The C Tax Patrol held to the emulator, tick by tick.

     node tools/host-replay-tax-patrol.js              the golden and every scenario
     node tools/host-replay-tax-patrol.js golden       the browser golden only (in npm test)
     node tools/host-replay-tax-patrol.js bot1 top     named scenarios (see SCENARIOS)
     node tools/host-replay-tax-patrol.js check=1        everything again on a build with -DJSC_CHECK, which stops
                                                       at a game.js line whose number int32 cannot hold
     node tools/host-replay-tax-patrol.js bot1 trace=out.json from=0 to=400
                                                       the C side's digest per tick, for a diff

   Builds firmware/cartridges/tax-patrol/host with the laptop's C compiler. Since
   2026-11-28 the C there is written by tools/jsc from game.js (npm run jsc -- tax-patrol),
   so this is the check that the compiler got it right.
   The golden is tools/replays/patrol-day.*, recorded in the browser by
   tools/replay-tax-patrol.js: state and pixels on every one of its 3600
   ticks. Each scenario runs games/tax-patrol/game.js under node with the
   real shim (tools/sim-tax-patrol.js), its input from a script or the bot
   pilot, and records the tape it fed; the C then plays that tape and is held
   to the state list on every tick and the pixel list on every sampled tick.
   The menu card is compared pixel by pixel in RGB at a few shell ticks.

   Skips, with a note, on a machine with no make or cc, as host-check does. */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const SG = require("./sim-common.js");
const SIM = require("./sim-tax-patrol.js");

const root = path.join(__dirname, "..");
const hostDir = path.join(root, "firmware", "cartridges", "tax-patrol", "host");
let bin = path.join(hostDir, "tax-patrol-replay");
const KEY = SG.KEY;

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

const CHECK = cfg.check === "1";
const make = run("make", ["-s", "-C", hostDir, CHECK ? "check" : "tax-patrol-replay"]);
if (make.error && make.error.code === "ENOENT") { console.log("host-replay-tax-patrol skipped: no make on this machine"); process.exit(0); }
if (!make.ok) {
  const all = make.out + make.err;
  if (/cc: not found|command not found|No such file/.test(all) && /cc|gcc/.test(all)) { console.log("host-replay-tax-patrol skipped: no C compiler on this machine"); process.exit(0); }
  console.error("host-replay-tax-patrol: the host build failed\n" + all); process.exit(2);
}
if (/warning/.test(make.out + make.err)) { console.error("host-replay-tax-patrol: the build is not warning clean\n" + make.out + make.err); process.exit(2); }

if (CHECK) bin = path.join(hostDir, "tax-patrol-replay-check");

/* ---------- scenarios ----------
   Each is a query (the page's dev arguments), a length, how often to sample the
   pixels, and a pilot: a function of the tick and the running instance that
   returns the tape value (held in bits 0 to 9, presses in 16 to 25). */
function press(k) { return 1 << (16 + KEY[k]); }
function hold(k) { return 1 << KEY[k]; }
const SCENARIOS = {
  /* the title's logo, Select swaps the stick, a day chosen, then nobody flies: autopilot
     until the sun sets, Select back to the title */
  title: { query: "", ticks: 5400, sample: 3, pilot: function (t) {
    if (t === 200) return press("select");
    if (t === 260) return press("right");
    if (t === 400) return press("start");
    if (t === 5300) return press("select");
    return 0;
  } },
  /* the bot flies day 1 and on into day 2 */
  bot1: { query: "start=day&day=1&fly=1", ticks: 6000, sample: 3, pilot: function (t, inst) { return SIM.botKeys(inst, t); } },
  /* the top view on day 3 */
  top: { query: "start=day&day=3&fly=1&view=top", ticks: 3000, sample: 3, pilot: function (t, inst) { return SIM.botKeys(inst, t); } },
  /* day 5 to the end: DAY FILED, 31 JANUARY, back to the title */
  day5: { query: "start=day&day=5&fly=1", ticks: 9000, sample: 5, pilot: function (t, inst) { return SIM.botKeys(inst, t); } },
  /* late light on day 2, the view swapped, rolls, the burner, missiles at nothing, pauses */
  pause: { query: "start=day&day=2&fly=1&at=4800", ticks: 1500, sample: 2, pilot: function (t) {
    let v = 0;
    if ((t % 300) === 100) v |= press("start");
    if ((t % 300) === 160) v |= press("start");
    if ((t % 400) === 50) v |= press("c");
    if ((t % 170) === 20) v |= press("d");
    if ((t % 90) === 45) v |= press("b");
    if ((t >> 6) & 1) v |= hold("a") | hold("left");
    else v |= hold("down");
    return v;
  } },
  /* god mode on day 4 with the stick idle: the autopilot takes it, dives into the pull up */
  god: { query: "start=day&day=4&fly=1&god=1", ticks: 2400, sample: 4, pilot: function (t) { return (t > 600 && t < 900) ? hold("down") | hold("right") : 0; } }
};

function queryCfg(q) {
  const out = {};
  q.split("&").forEach(function (kv) { if (!kv) return; const i = kv.indexOf("="); out[i < 0 ? kv : kv.slice(0, i)] = i < 0 ? "" : kv.slice(i + 1); });
  return out;
}

/* the scenario under node: the tape it fed, the state list on every tick, the pixel list on the sampled ones */
function runJS(sc) {
  const inst = SIM.boot(queryCfg(sc.query));
  const dig = new Int32Array(256), tape = [], state = [], pix = [];
  let stRoll = 0x811c9dc5, pxRoll = 0x811c9dc5;
  for (let t = 0; t < sc.ticks; t++) {
    const v = sc.pilot(t, inst) >>> 0;
    tape.push(v);
    SG.feed(inst.input, v);
    inst.game.update();
    const sampled = (t % sc.sample) === 0;
    if (sampled) {
      inst.game.draw();
      const ph = inst.emu.hashFB() >>> 0;
      pxRoll = SG.fnvStep(pxRoll, ph);
      pix.push(ph);
    }
    const r = inst.cap.digest(dig);
    const buf = (typeof r === "number") ? dig : r, n = (typeof r === "number") ? r : r.length;
    let h = 0x811c9dc5;
    for (let k = 0; k < n; k++) h = SG.fnvStep(h, buf[k] | 0);
    h = SG.fnvStep(h, inst.emu.rngState() >>> 0);
    stRoll = SG.fnvStep(stRoll, h);
    if (sampled) state.push(h >>> 0);
  }
  return { tape: tape, want: { state: state, pix: pix, stateRoll: stRoll >>> 0, pixRoll: pxRoll >>> 0 }, stats: inst.cap.stats() };
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tax-patrol-host-"));
let bad = 0;

function runC(name, tape, query, ticks, sample, drawEvery, extra) {
  const buf = Buffer.alloc(tape.length * 4);
  for (let i = 0; i < tape.length; i++) buf.writeUInt32LE(tape[i] >>> 0, i * 4);
  const tapePath = path.join(tmp, name + ".tape");
  fs.writeFileSync(tapePath, buf);
  const args = [tapePath, query, String(ticks), String(sample), String(drawEvery)].concat(extra || []);
  if (cfg.trace) args.push("trace=" + cfg.trace, "from=" + (cfg.from || 0), "to=" + (cfg.to || ticks));
  const r = run(bin, args);
  if (!r.ok) { console.error("host-replay-tax-patrol " + name + ": the harness failed\n" + r.out.slice(0, 2000) + r.err.slice(0, 2000)); return null; }
  try { return JSON.parse(r.out); } catch (e) { console.error("host-replay-tax-patrol " + name + ": no JSON from the harness\n" + r.out.slice(0, 2000)); return null; }
}

function firstDiff(want, got, sample) {
  const n = Math.min(want.length, got.length);
  for (let i = 0; i < n; i++) if (want[i] !== got[i]) return { tick: i * sample, want: want[i], got: got[i] };
  if (want.length !== got.length) return { tick: n * sample, want: "length " + want.length, got: "length " + got.length };
  return null;
}
function judge(label, want, got, sample, t0, what) {
  const st = firstDiff(want.state, got.state, sample);
  const px = firstDiff(want.pix, got.pix, sample);
  const stRoll = got.stateRoll === want.stateRoll, pxRoll = got.pixRoll === want.pixRoll;
  const ok = !st && !px && stRoll && pxRoll;
  if (!ok) bad++;
  const tm = got.timing, s = got.stats;
  console.log(label + ": " + got.ticks + " ticks in " + (Date.now() - t0) + " ms, " + (ok ? "ok" : "FAILED") +
    ", state " + (st ? "diverges at tick " + st.tick + " (" + what + " " + st.want + ", C " + st.got + ")" : "ok over " + got.state.length + " samples") +
    ", pixels " + (px ? "diverge at tick " + px.tick + " (" + what + " " + px.want + ", C " + px.got + ")" : "ok over " + got.pix.length + " samples") +
    (stRoll ? "" : ", state roll differs") + (pxRoll ? "" : ", pixel roll differs"));
  console.log("  ended in mode " + s.mode + " on day " + s.day + ", " + s.got + "/" + s.need + " returns, " + s.fired + " fired; " +
    "host timing, indicative only: update " + tm.updateAvgUs.toFixed(1) + " us avg, " + tm.updateMaxUs.toFixed(1) +
    " us max; draw " + tm.drawAvgUs.toFixed(1) + " us avg, " + tm.drawMaxUs.toFixed(1) + " us max over " + tm.draws + " draws");
}

/* The menu card at a few shell ticks, against the shim's own cover wrapper. */
const COVER_TICKS = [0, 16, 37, 95, 160, 1234];
function coverRGB(tick, w, h) {
  const inst = SIM.boot({});
  let img = null;
  const ctx = {
    createImageData: function (iw, ih) { return { width: iw, height: ih, data: new Uint8ClampedArray(iw * ih * 4) }; },
    putImageData: function (im) { img = im; }
  };
  inst.def.cover(ctx, 0, 0, w, h, tick, null);
  const out = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) { out[i * 3] = img.data[i * 4]; out[i * 3 + 1] = img.data[i * 4 + 1]; out[i * 3 + 2] = img.data[i * 4 + 2]; }
  return out;
}
function checkCovers(got) {
  let worst = null;
  COVER_TICKS.forEach(function (t) {
    const want = coverRGB(t, 46, 40).toString("hex");
    const c = got.covers && got.covers[String(t)];
    if (c !== want && worst === null) {
      let i = 0;
      while (i < want.length && c && c[i] === want[i]) i++;
      const px = i / 6 | 0;
      worst = "tick " + t + ", first at x " + (px % 46) + " y " + (px / 46 | 0);
    }
  });
  if (worst) bad++;
  console.log("host-replay-tax-patrol cover: " + (worst ? "FAILED at " + worst : "ok at shell ticks " + COVER_TICKS.join(", ")));
}

const todo = names.length ? names : ["golden"].concat(Object.keys(SCENARIOS));
todo.forEach(function (name) {
  if (name === "golden") {
    const g = JSON.parse(fs.readFileSync(path.join(root, "tools", "replays", "patrol-day.golden.json"), "utf8"));
    const tape = JSON.parse(fs.readFileSync(path.join(root, "tools", "replays", "patrol-day.tape.json"), "utf8")).ticks;
    const t0 = Date.now();
    const got = runC("golden", tape, "start=day&day=1&fly=1&replay=1", g.ticks, g.sample, 1, ["covers=" + COVER_TICKS.join(",")]);
    if (!got) { bad++; return; }
    judge("host-replay-tax-patrol golden", g, got, g.sample, t0, "golden");
    checkCovers(got);
    return;
  }
  const sc = SCENARIOS[name];
  if (!sc) { console.error("host-replay-tax-patrol: no scenario " + name + " (" + Object.keys(SCENARIOS).join(", ") + ")"); bad++; return; }
  const t0 = Date.now();
  const js = runJS(sc);
  const t1 = Date.now();
  const got = runC(name, js.tape, sc.query, sc.ticks, sc.sample, 0);
  if (!got) { bad++; return; }
  judge("host-replay-tax-patrol " + name + " (node " + (t1 - t0) + " ms)", js.want, got, sc.sample, t1, "node");
});
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
