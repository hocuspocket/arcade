// Headless runner for cartridge 03, Mileage Allowance.
//
//   node tools/sim-mileage.js                       both goldens, compared tick by tick
//   node tools/sim-mileage.js golden=desk           the desk race only (or golden=gp)
//   node tools/sim-mileage.js golden=desk trace=out.json from=0 to=400
//                                                   the digest slots per tick, for a diff
//   node tools/sim-mileage.js golden=desk shots=120,600 out=/tmp/ma
//                                                   framebuffers at those ticks, .png and .bin
//
// Loads the real console shim, games/mileage/assets.js and games/mileage/game.js
// into a node vm with no browser (helpers in tools/sim-common.js), and drives them the way the shim's replay wrapper does: feed,
// update, draw when the golden drew, the framebuffer hash, then the state
// hash over the digest and the generator. The text comes from the shell's
// glyphs, so a frame here is the frame the browser hashed.
//
// It is the reference the C port is held to: tools/host-replay-mileage.js
// runs the C harness on the same tapes, and when a list diverges this
// runner's trace and the harness's trace are diffed slot by slot.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const SG = require("./sim-common.js");

const ROOT = path.resolve(__dirname, "..");
const REPLAYS = path.join(ROOT, "tools", "replays");
const SHIM = fs.readFileSync(path.join(ROOT, "runtime", "console-shim.js"), "utf8");
const GAME = fs.readFileSync(path.join(ROOT, "games", "mileage", "game.js"), "utf8");
const ASSETS = fs.readFileSync(path.join(ROOT, "games", "mileage", "assets.js"), "utf8");
const KEY = { up: 0, down: 1, left: 2, right: 3, a: 4, b: 5, c: 6, start: 7, select: 8, d: 9 };

/* ===== THE GOLDENS ===== */
/* The championship tape, as tools/gp-check.js builds it: Start through the
   title, the mode screen, the vehicle and the first event card, then after
   each race window the result, the table and the next card. That tool runs
   a browser on require, so the tape is restated here, and this copy is
   checked against the golden's own tick count below. */
const RACE_WINDOW = 9000;
function gpTape(ticks, events) {
  const t = new Array(ticks).fill(0);
  const START = 1 << KEY.start;
  const tap = (at, bit) => { if (at >= 0 && at < ticks) t[at] |= bit << 16; };
  tap(30, START);
  tap(150, START);
  tap(210, START);
  tap(270, START);
  let at = 270 + RACE_WINDOW;
  for (let e = 0; e < events; e++) {
    const last = e === events - 1;
    tap(at, START);
    tap(at + 60, START);
    if (!last) tap(at + 120, START);
    at += RACE_WINDOW;
  }
  return t;
}

/* Each golden as the browser ran it: the page's query (dev is on in both),
   the tape, the sample interval and whether every tick drew. */
function golden(name) {
  if (name === "desk") {
    const tape = JSON.parse(fs.readFileSync(path.join(REPLAYS, "desk-race.tape.json"), "utf8"));
    const want = JSON.parse(fs.readFileSync(path.join(REPLAYS, "desk-race.golden.json"), "utf8"));
    return { name: "desk-race", query: "start=race", args: { start: "race" }, tape: tape.ticks, ticks: want.ticks,
      sample: want.sample || 1, drawEvery: 1, want: want };
  }
  if (name === "gp") {
    const want = JSON.parse(fs.readFileSync(path.join(REPLAYS, "gp-desk.golden.json"), "utf8"));
    const events = 8, ticks = 270 + events * RACE_WINDOW + 600;
    if (ticks !== want.ticks) throw new Error("sim-mileage: the championship tape is " + ticks + " ticks and the golden " + want.ticks);
    return { name: "gp-desk", query: "replay=1&auto=1", args: { replay: "1", auto: "1" }, tape: gpTape(ticks, events), ticks: ticks,
      sample: want.sample || 60, drawEvery: 0, want: want };
  }
  throw new Error("sim-mileage: no golden called " + name);
}

/* ===== PARITY SCENARIOS =====
   The goldens cover a single race on the desk and a championship under
   auto. These cover what they do not: the attract loop, the duel, pause,
   the racing line, the dev overlay, pickups used with C, every select
   screen, a two wheeler's flat rate and the van's and the pool car's
   championships. They have no stored golden: tools/host-replay-mileage.js
   parity runs each here and in C and holds the two to each other. */
function driveTape(seed, ticks, taps) {
  let s = seed >>> 0 || 1;
  function next() { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; }
  const out = [];
  let steer = 0, hold = 0;
  for (let t = 0; t < ticks; t++) {
    if (hold <= 0) {
      const r = next() % 100;
      steer = r < 34 ? -1 : (r < 68 ? 1 : 0);
      hold = 12 + (next() % 36);
    }
    hold--;
    let held = 1 << KEY.a;
    if (steer < 0) held |= 1 << KEY.left;
    if (steer > 0) held |= 1 << KEY.right;
    if ((t % 420) === 300) held |= 1 << KEY.b;
    out.push(held);
  }
  (taps || []).forEach(function (tp) { if (tp[0] < ticks) out[tp[0]] |= (1 << KEY[tp[1]]) << 16; });
  return out;
}
function tapTape(ticks, taps, driveFrom) {
  const t = driveFrom !== undefined ? driveTape(4321, ticks).map(function (v, i) { return i >= driveFrom ? v : 0; }) : new Array(ticks).fill(0);
  taps.forEach(function (tp) { if (tp[0] < ticks) t[tp[0]] |= (1 << KEY[tp[1]]) << 16; });
  return t;
}
function every(from, to, step, key) { const r = []; for (let t = from; t < to; t += step) r.push([t, key]); return r; }
function gpScenario(name, veh, events, sample) {
  const ticks = 270 + events * RACE_WINDOW + 600;
  return { name: name, args: { auto: "1", events: String(events), veh: String(veh) }, tape: gpTape(ticks, events), ticks: ticks, sample: sample, drawEvery: 0 };
}
const SCENARIOS = {
  attract: function () { return { name: "attract", args: {}, tape: [], ticks: 7600, sample: 6, drawEvery: 0 }; },
  assess: function () {
    return { name: "assess", args: { start: "assess", rival: "1", track: "carpark", seed: "4242" },
      tape: driveTape(77, 5200, every(200, 5200, 250, "c").concat([[4700, "start"], [4800, "down"], [4900, "start"]])),
      ticks: 5200, sample: 4, drawEvery: 0 };
  },
  single: function () {
    return { name: "single", args: { start: "race", track: "kitchen", seed: "99", over: "1", veh: "5" },
      tape: driveTape(1234, 4200, [[40, "select"], [1500, "start"], [1560, "start"], [2400, "select"]].concat(every(100, 4200, 180, "c"))),
      ticks: 4200, sample: 3, drawEvery: 0 };
  },
  menus: function () {
    const taps = [[20, "start"], [40, "down"], [60, "down"], [80, "up"], [100, "start"], [120, "right"], [140, "right"],
      [160, "left"], [180, "b"], [200, "down"], [220, "start"], [240, "start"], [260, "down"], [280, "up"], [300, "down"],
      [320, "b"], [340, "start"], [360, "start"], [380, "up"], [400, "down"], [420, "down"], [440, "start"], [900, "select"]];
    return { name: "menus", args: {}, tape: tapTape(3600, taps, 460), ticks: 3600, sample: 2, drawEvery: 0 };
  },
  bicycle: function () {
    return { name: "bicycle", args: { start: "race", track: "spreadsheet", auto: "1", profile: "3", veh: "6", seed: "5" },
      tape: tapTape(9000, [[8700, "start"], [8760, "start"], [8820, "start"]]), ticks: 9000, sample: 5, drawEvery: 0 };
  },
  van: function () { return gpScenario("van", 2, 2, 20); },
  pool: function () { return gpScenario("pool", 3, 2, 20); }
};
function scenario(name) {
  const g = SCENARIOS[name]();
  g.query = Object.keys(g.args).map(function (k) { return k + "=" + g.args[k]; }).join("&");
  return g;
}

/* ===== THE CARTRIDGE, HEADLESS ===== */
function boot(args, opts) {
  const o = opts || {};
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array,
    Uint16Array: Uint16Array, Uint32Array: Uint32Array, Error: Error, String: String, Array: Array, Object: Object,
    JSON: JSON, Number: Number };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(SHIM, ctx, { filename: "console-shim.js" });
  const REAL = ctx.HOCUS;
  if (o.text !== false) ctx.window = { ROM: { font: { glyphs: SG.glyphs() } } };
  const PALB = new Uint8Array(768);
  const cap = { digest: null, stats: null, con: null };
  const a = Object.assign({}, args || {});
  function WRAP(api) {
    const c = REAL(api);
    const palSet = c.gfx.palSet;
    c.gfx.palSet = function (i, r, g, b) { PALB[(i & 255) * 3] = r & 255; PALB[(i & 255) * 3 + 1] = g & 255; PALB[(i & 255) * 3 + 2] = b & 255; palSet(i, r, g, b); };
    c.dev = true;
    c.arg = function (name) { return Object.prototype.hasOwnProperty.call(a, name) ? String(a[name]) : null; };
    cap.con = c;
    return c;
  }
  WRAP.cover = REAL.cover; WRAP.emu = REAL.emu;
  WRAP.run = function (g, d, s) { cap.digest = d; cap.stats = s; return g; };
  ctx.HOCUS = WRAP;
  const defs = [];
  ctx.ROM = { register: function (def) { defs.push(def); } };
  vm.runInContext(ASSETS, ctx, { filename: "assets.js" });
  vm.runInContext(GAME, ctx, { filename: "game.js" });
  if (defs.length !== 1) throw new Error("sim-mileage: game.js registered " + defs.length + " cartridges");
  const input = SG.makeInput();
  const api = { canvas: null, ctx: null, W: 320, H: 240, input: input, font: null, base: "games/mileage/",
    muted: function () { return true; }, setStatus: function () {}, home: function () {} };
  const game = defs[0].create(api);
  return { def: defs[0], game: game, input: input, cap: cap, emu: REAL.emu, palette: function () { return PALB; } };
}

/* The shim's stateHash, over the digest's slots and then the generator. */
function stateHash(inst, dig) {
  const r = inst.cap.digest(dig);
  const buf = (typeof r === "number") ? dig : r, n = (typeof r === "number") ? r : r.length;
  let h = 0x811c9dc5;
  for (let k = 0; k < n; k++) h = SG.fnvStep(h, buf[k] | 0);
  h = SG.fnvStep(h, inst.emu.rngState() >>> 0);
  return { h: h >>> 0, slots: Array.prototype.slice.call(buf, 0, n) };
}

/* One golden's run. onTick(t, inst, sampled) sees every tick after its hashes. */
function replay(g, onTick, opts) {
  const inst = boot(g.args, opts);
  const dig = new Int32Array(256);
  const out = { pix: [], state: [], pixRoll: 0x811c9dc5, stateRoll: 0x811c9dc5, inst: inst };
  for (let t = 0; t < g.ticks; t++) {
    SG.feed(inst.input, t < g.tape.length ? g.tape[t] | 0 : 0);
    inst.game.update();
    const sample = (t % g.sample) === 0;
    let ph = null;
    if (g.drawEvery || sample) {
      inst.game.draw();
      ph = inst.emu.hashFB();
      out.pixRoll = SG.fnvStep(out.pixRoll, ph);
      if (sample) out.pix.push(ph);
    }
    const sh = stateHash(inst, dig);
    out.stateRoll = SG.fnvStep(out.stateRoll, sh.h);
    if (sample) out.state.push(sh.h);
    if (onTick && onTick(t, inst, sample, sh, ph) === false) break;
  }
  out.pixRoll >>>= 0; out.stateRoll >>>= 0;
  return out;
}

function firstDiff(a, b, sample) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i * sample;
  return a.length === b.length ? -1 : n * sample;
}

/* The menu card: the cover drawn through the shim's own wrapper at a tick,
   captured as the RGB it puts on the page, w by h. */
function coverRGB(tick, w, h) {
  const inst = boot({}, {});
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

module.exports = { gpTape: gpTape, golden: golden, scenario: scenario, scenarios: Object.keys(SCENARIOS), coverRGB: coverRGB,
  boot: boot, replay: replay, stateHash: stateHash, firstDiff: firstDiff, KEY: KEY };

if (require.main === module) {
  const cfg = {};
  process.argv.slice(2).forEach(function (s) { const m = /^([\w-]+)=(.*)$/.exec(s); if (m) cfg[m[1]] = m[2]; });
  const names = cfg.golden ? [cfg.golden] : ["desk", "gp"];
  const from = cfg.from ? parseInt(cfg.from, 10) : 0, to = cfg.to ? parseInt(cfg.to, 10) : Infinity;
  const shots = cfg.shots ? cfg.shots.split(",").map(function (n) { return parseInt(n, 10); }) : [];
  const prefix = cfg.out || path.join(__dirname, "sim-mileage");
  let bad = 0;
  names.forEach(function (name) {
    const g = golden(name);
    const trace = [];
    const t0 = Date.now();
    const r = replay(g, function (t, inst, sampled, sh, ph) {
      if (cfg.trace && t >= from && t <= to) trace.push([t].concat(sh.slots, [inst.emu.rngState() >>> 0, sh.h, ph === null ? -1 : ph]));
      if (shots.indexOf(t) >= 0) {
        if (ph === null) inst.game.draw();
        SG.snapshot({ emu: inst.emu, palette: inst.palette }, prefix + "-" + name + "-" + t + ".png", 2);
        fs.writeFileSync(prefix + "-" + name + "-" + t + ".bin", Buffer.from(inst.emu.fb()));
      }
    });
    if (cfg.trace) fs.writeFileSync(names.length > 1 ? cfg.trace + "." + name : cfg.trace, JSON.stringify(trace));
    const st = firstDiff(g.want.state, r.state, g.sample), px = firstDiff(g.want.pix, r.pix, g.sample);
    const ok = st < 0 && px < 0 && r.stateRoll === g.want.stateRoll && (!g.drawEvery || r.pixRoll === g.want.pixRoll);
    if (!ok) bad++;
    console.log("sim-mileage " + g.name + ": " + g.ticks + " ticks in " + (Date.now() - t0) + " ms, state " +
      (st < 0 ? "ok" : "diverges at tick " + st) + ", pixels " + (px < 0 ? "ok" : "diverge at tick " + px) +
      ", state roll " + r.stateRoll + (r.stateRoll === g.want.stateRoll ? " (golden)" : " (golden " + g.want.stateRoll + ")") +
      ", pixel roll " + r.pixRoll + (r.pixRoll === g.want.pixRoll ? " (golden)" : " (golden " + g.want.pixRoll + ")"));
  });
  process.exit(bad ? 1 : 0);
}
