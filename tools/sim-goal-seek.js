// Headless runner for cartridge 05, Goal Seek.
//
//   node tools/sim-goal-seek.js [key=value ...]
//   node tools/sim-goal-seek.js away=crypto venue=richmond seed=7 ticks=30000
//
// Loads the real console shim, games/goal-seek/assets.js and games/goal-seek/game.js
// into a node vm, with no browser at all: the shim already guards every browser
// global, so the framebuffer is real, text draws nothing (the glyphs live in the
// shell), audio schedules but never sounds and the save blob lives in memory. The
// cartridge sees ?dev and the key=value pairs as its con.arg, exactly as the page
// would hand them over, so `start=match away=shell auto=1` is a whole AI match.
//
// The pad is fed the way the shim's replay feeds it: one value per tick, held
// buttons in bits 0 to 8 and fresh presses in bits 16 to 24, with the same 8 tick
// press buffer. stateRoll is the shim's own state hash rolled over every tick, so a
// tape run here and in the browser can be held to the same number.
//
// Used by tools/test-goal-seek.js, tools/match-check-goal-seek.js and the replay tool.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const KEYS = ["up", "down", "left", "right", "a", "b", "c", "start", "select", "d"];   // the tape order: D appended, so old tapes keep their meaning
const SHIM = fs.readFileSync(path.join(ROOT, "runtime", "console-shim.js"), "utf8");
const GAME = fs.readFileSync(path.join(ROOT, "games", "goal-seek", "game.js"), "utf8");

/* The shell's 5x7 glyphs, lifted out of index.html, so a headless frame can carry text. */
let GLYPHS = null;
function glyphs() {
  if (GLYPHS) return GLYPHS;
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const m = /const G = (\{[\s\S]*?\n  \});/.exec(html);
  GLYPHS = m ? vm.runInNewContext("(" + m[1] + ")") : {};
  return GLYPHS;
}

/* ===== PNG, for snapshots ===== */
const zlib = require("zlib");
const CRC = (function () {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c; }
  return t;
})();
function crc32(buf) { let c = -1; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
/* The framebuffer through the palette the cartridge loaded, scaled up. */
function snapshot(inst, file, scale) {
  const sc = scale || 2, W = 320, H = 240, fb = inst.emu.fb(), pal = inst.palette();
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W * sc, 0); ihdr.writeUInt32BE(H * sc, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc((W * sc * 3 + 1) * H * sc);
  for (let y = 0; y < H * sc; y++) {
    const ro = y * (W * sc * 3 + 1);
    raw[ro] = 0;
    for (let x = 0; x < W * sc; x++) {
      const v = fb[((y / sc) | 0) * W + ((x / sc) | 0)], o = ro + 1 + x * 3;
      raw[o] = pal[v * 3]; raw[o + 1] = pal[v * 3 + 1]; raw[o + 2] = pal[v * 3 + 2];
    }
  }
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}

function makeInput() {
  const held = {}, buf = {};
  KEYS.forEach(function (k) { held[k] = false; buf[k] = 0; });
  return {
    held: held, buf: buf,
    take: function (k) { if (buf[k] > 0) { buf[k] = 0; return true; } return false; },
    peek: function (k) { return buf[k] > 0; }
  };
}
function feed(input, v) {
  const h = v & 1023, k = (v >>> 16) & 1023;
  for (let i = 0; i < KEYS.length; i++) {
    const name = KEYS[i];
    input.held[name] = (h & (1 << i)) !== 0;
    if (input.buf[name] > 0) input.buf[name]--;
    if (k & (1 << i)) input.buf[name] = 8;
  }
}
function fnvStep(h, v) {
  h = Math.imul(h ^ (v & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 8) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 16) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 24) & 255), 0x01000193) >>> 0;
  return h >>> 0;
}

/* Boot one cartridge instance. cfg holds the dev arguments; opts.assets swaps the generated file. */
function boot(cfg, opts) {
  const o = opts || {};
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array, Uint32Array: Uint32Array,
    Error: Error, String: String, Array: Array, Object: Object, JSON: JSON, Number: Number };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(SHIM, ctx, { filename: "console-shim.js" });
  const REAL = ctx.HOCUS;
  /* text needs the shell's glyphs; nothing else in the shim reads this window */
  if (o.text) ctx.window = { ROM: { font: { glyphs: glyphs() } } };
  /* the palette as the cartridge sets it, for snapshots */
  const PALB = new Uint8Array(768);
  const cap = { digest: null, stats: null };
  const args = {};
  Object.keys(cfg || {}).forEach(function (k) { args[k] = String(cfg[k]); });
  function WRAP(api) {
    const c = REAL(api);
    const palSet = c.gfx.palSet;
    c.gfx.palSet = function (i, r, g, b) { PALB[(i & 255) * 3] = r & 255; PALB[(i & 255) * 3 + 1] = g & 255; PALB[(i & 255) * 3 + 2] = b & 255; palSet(i, r, g, b); };
    c.dev = true;
    c.arg = function (name) { return Object.prototype.hasOwnProperty.call(args, name) ? args[name] : null; };
    if (o.save) c.save.write(o.save);
    cap.con = c;
    return c;
  }
  WRAP.cover = REAL.cover; WRAP.emu = REAL.emu;
  WRAP.run = function (g, d, s) { cap.digest = d; cap.stats = s; return g; };
  ctx.HOCUS = WRAP;
  const defs = [];
  ctx.ROM = { register: function (def) { defs.push(def); } };
  const assets = o.assetsSrc || fs.readFileSync(path.join(ROOT, "games", "goal-seek", "assets.js"), "utf8");
  vm.runInContext(assets, ctx, { filename: "assets.js" });
  vm.runInContext(GAME, ctx, { filename: "game.js" });
  if (defs.length !== 1) throw new Error("sim-goal-seek: game.js registered " + defs.length + " cartridges");
  const def = defs[0];
  const input = makeInput();
  const status = { text: "", homed: false };
  const api = { canvas: null, ctx: null, W: 320, H: 240, input: input, font: null, base: "games/goal-seek/", muted: function () { return true; },
    setStatus: function (t) { status.text = t; }, home: function () { status.homed = true; } };
  const game = def.create(api);
  return { def: def, game: game, input: input, cap: cap, status: status, emu: REAL.emu, ctx: ctx, palette: function () { return PALB; } };
}

/* Run a booted cartridge for ticks, feeding the tape; draws every drawEvery ticks (0 never). */
function run(inst, ticks, tape, drawEvery, onTick) {
  const t = tape || [];
  const dig = new Int32Array(256);
  let roll = 0x811c9dc5;
  for (let i = 0; i < ticks; i++) {
    feed(inst.input, i < t.length ? t[i] | 0 : 0);
    inst.game.update();
    if (drawEvery && (i % drawEvery) === 0) inst.game.draw();
    if (inst.cap.digest) {
      const r = inst.cap.digest(dig);
      const buf = (typeof r === "number") ? dig : r, n = (typeof r === "number") ? r : r.length;
      let h = 0x811c9dc5;
      for (let k = 0; k < n; k++) h = fnvStep(h, buf[k] | 0);
      h = fnvStep(h, inst.emu.rngState() >>> 0);
      roll = fnvStep(roll, h);
    }
    if (onTick && onTick(i, inst) === false) break;
  }
  return { stateRoll: roll >>> 0, stats: inst.cap.stats ? inst.cap.stats() : null };
}

/* One whole AI match from config, until full time or the tick limit. */
function match(cfg, opts) {
  const c = Object.assign({ start: "match", auto: "1", stay: "1" }, cfg || {});
  const inst = boot(c, opts);
  const limit = (opts && opts.limit) || 60000;
  let done = false;
  const res = run(inst, limit, opts && opts.tape, (opts && opts.drawEvery) || 0, function (i, it) {
    const st = it.cap.stats();
    if (st.mode === 4) { done = true; return false; }
    return true;
  });
  res.done = done;
  return res;
}

/* ===== THE GOLDENS, AS THE BROWSER RAN THEM =====
   tools/replay-goal-seek.js needs playwright on require, so its three cases are
   restated here and checked against the stored tapes: the page's query (dev is on),
   the tape, one sample a tick and a draw every tick. The C port is held to these. */
const REPLAYS = path.join(ROOT, "tools", "replays");
const GOLDENS = {
  match: { name: "goal-seek-match", cfg: { start: "match", away: "shell", venue: "hurlingham", weather: "clear", seed: "20260406", half: "0" } },
  storm: { name: "goal-seek-storm", cfg: { start: "match", away: "umbrella", venue: "richmond", weather: "storm", seed: "20270131", half: "0" } },
  penalties: { name: "goal-seek-penalties", cfg: { start: "match", pens: "1", away: "hmrc", venue: "roof", seed: "20280405", half: "0" } }
};
function queryOf(args) { return Object.keys(args).map(function (k) { return k + "=" + args[k]; }).join("&"); }
function golden(name) {
  const c = GOLDENS[name];
  if (!c) throw new Error("sim-goal-seek: no golden called " + name);
  const tape = JSON.parse(fs.readFileSync(path.join(REPLAYS, c.name + ".tape.json"), "utf8"));
  const want = JSON.parse(fs.readFileSync(path.join(REPLAYS, c.name + ".golden.json"), "utf8"));
  if (tape.ticks.length !== want.ticks) throw new Error("sim-goal-seek: " + c.name + " has a tape of " + tape.ticks.length + " ticks and a golden of " + want.ticks);
  const args = Object.assign({}, c.cfg, { replay: "1" });
  return { name: c.name, query: queryOf(args), args: args, tape: tape.ticks, ticks: want.ticks, sample: want.sample || 1, drawEvery: 1, want: want };
}

/* ===== PARITY SCENARIOS =====
   What the goldens do not reach: whole AI matches against several sides at
   several grounds and in every weather, the attract loop from the title, every
   menu screen driven by the pad, a season played by the bot with the table, the
   appeals and the end, a shootout against an AI side the captain dives in, a
   long half with the captain dashing about, and a launch over a saved season.
   No stored golden: tools/host-replay-goal-seek.js parity runs each here and in
   C and holds the two to each other. */
function tapTape(ticks, taps, base) {
  const t = base ? base.slice(0, ticks) : new Array(ticks).fill(0);
  while (t.length < ticks) t.push(0);
  taps.forEach(function (tp) { if (tp[0] < ticks) t[tp[0]] |= (1 << KEY[tp[1]]) << 16; });
  return t;
}
function every(from, to, stepT, key) { const r = []; for (let t = from; t < to; t += stepT) r.push([t, key]); return r; }
/* tools/replay-goal-seek.js's captain, restated so this runner needs no playwright */
function captainTape(seed, ticks) {
  let s = seed >>> 0 || 1;
  function next() { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; }
  const out = [];
  let dx = 0, dy = 0, hold = 0, nextA = 50, nextB = 80, tapT = -1, tapDir = 0;
  for (let t = 0; t < ticks; t++) {
    if (hold <= 0) {
      const r = next() % 100, c = next() % 100;
      dx = r < 45 ? 1 : (r < 75 ? -1 : 0);
      dy = c < 30 ? -1 : (c < 60 ? 1 : 0);
      hold = 10 + (next() % 40);
      if (dx !== 0 && (next() % 4) === 0) { tapT = t; tapDir = dx; }
    }
    hold--;
    let held = 0, take = 0;
    const inTap = tapT >= 0 && t - tapT < 6;
    const tapOff = inTap && t - tapT >= 2 && t - tapT < 4;
    if (dx < 0 && !tapOff) held |= 1 << KEY.left;
    if (dx > 0 && !tapOff) held |= 1 << KEY.right;
    if (dy < 0) held |= 1 << KEY.up;
    if (dy > 0) held |= 1 << KEY.down;
    if (inTap && t - tapT === 4) take |= 1 << (tapDir < 0 ? KEY.left : KEY.right);
    if (t === nextA) { take |= 1 << KEY.a; nextA = t + 40 + (next() % 50); }
    if (t === nextB) { take |= 1 << KEY.b; nextB = t + 60 + (next() % 60); }
    if ((t % 300) === 250) take |= 1 << KEY.c;
    if (t === 1800) take |= 1 << KEY.select;
    out.push(held | (take << 16));
  }
  return out;
}
const KEY = { up: 0, down: 1, left: 2, right: 3, a: 4, b: 5, c: 6, start: 7, select: 8, d: 9 };
function aiMatch(name, away, venue, weather, seed, ticks, sample) {
  return { name: name, args: { start: "match", away: away, venue: venue, weather: weather, seed: String(seed), auto: "1", stay: "1", half: "0" },
    tape: [], ticks: ticks, sample: sample, drawEvery: 0 };
}
const SCENARIOS = {
  crypto: function () { return aiMatch("crypto", "crypto", "canary", "wind", 7, 12000, 3); },
  cash: function () { return aiMatch("cash", "cash", "hackney", "rain", 11, 12000, 3); },
  film: function () { return aiMatch("film", "film", "somerset", "clear", 12, 12000, 3); },
  vat: function () { return aiMatch("vat", "vat", "hydepark", "snow", 13, 12000, 3); },
  blizzard: function () { return aiMatch("blizzard", "hmrc", "roof", "blizzard", 14, 12000, 3); },
  sand: function () { return aiMatch("sand", "nondoms", "sandbanks", "wind", 15, 12000, 3); },
  carpark: function () { return aiMatch("carpark", "shell", "carpark", "storm", 16, 12000, 3); },
  /* the title, its attract match, a button that ends it, the title again over the demo's ground, a second demo */
  attract: function () { return { name: "attract", args: {}, tape: tapTape(5200, [[2000, "a"]]), ticks: 5200, sample: 2, drawEvery: 0 }; },
  menus: function () {
    const taps = [[30, "start"], [60, "down"], [80, "down"], [100, "down"], [120, "left"], [140, "right"], [160, "up"], [180, "up"],
      [200, "start"], [230, "right"], [250, "right"], [270, "down"], [290, "left"], [310, "down"], [330, "right"], [350, "right"],
      [370, "down"], [390, "right"], [410, "b"], [440, "down"], [460, "start"], [490, "down"], [500, "right"], [520, "down"], [540, "left"],
      [560, "b"], [600, "up"], [620, "up"], [640, "start"], [670, "start"], [700, "up"], [720, "right"], [740, "up"], [760, "left"], [780, "down"],
      [800, "right"], [820, "b"], [850, "start"], [880, "b"], [900, "b"], [940, "start"], [960, "down"], [980, "start"], [1010, "start"],
      [1040, "start"], [1400, "start"], [1500, "select"], [1600, "start"], [1700, "start"], [2200, "select"]];
    return { name: "menus", args: {}, tape: tapTape(2600, taps), ticks: 2600, sample: 2, drawEvery: 0 };
  },
  season: function () {
    return { name: "season", args: { auto: "1", autoseason: "1", half: "0", month: "100" }, tape: [], ticks: 60000, sample: 25, drawEvery: 0 };
  },
  round: function () {
    return { name: "round", args: { start: "season", round: "6", auto: "1", autoseason: "1", half: "0", month: "100", seed: "99" }, tape: [], ticks: 30000, sample: 10, drawEvery: 0 };
  },
  shootout: function () {
    const t = [];
    for (let i = 0; i < 4000; i++) t.push(((i >> 6) & 1) ? 1 << KEY.up : (((i >> 7) & 1) ? 1 << KEY.down : 0));
    return { name: "shootout", args: { start: "match", pens: "1", away: "vat", seed: "31" }, tape: tapTape(4000, every(30, 4000, 37, "a"), t),
      ticks: 4000, sample: 1, drawEvery: 0 };
  },
  /* the golden's captain for longer, in the rain, with the dev overlay, a pause and the tactics */
  captain: function () {
    return { name: "captain", args: { start: "match", away: "crypto", venue: "hackney", weather: "rain", seed: "4242", half: "0", over: "1" },
      tape: tapTape(9000, [[3000, "start"], [3100, "start"], [5000, "select"], [6000, "select"]], captainTape(77, 9000)), ticks: 9000, sample: 2, drawEvery: 0 };
  },
  /* the Supreme Court against HMRC from a saved season, the bot playing it, a shootout if it is drawn, the end */
  final: function () {
    return { name: "final", args: { auto: "1", autoseason: "1" }, save: seasonBlob(1, 3, 8, 3), tape: [], ticks: 30000, sample: 15, drawEvery: 0 };
  },
  /* the first tribunal with the late appeal spent: a loss ends the season, a win goes on */
  cup: function () {
    return { name: "cup", args: { auto: "1", autoseason: "1", seed: "5" }, save: seasonBlob(1 | 2, 1, 4, 6), tape: [], ticks: 30000, sample: 15, drawEvery: 0 };
  },
  /* the late appeal offered after a lost tie, taken by the pad */
  late: function () {
    return { name: "late", args: {}, save: seasonBlob(1 | 4, 2, 6, 6), tape: tapTape(2000, every(30, 2000, 45, "start")), ticks: 2000, sample: 2, drawEvery: 0 };
  },
  saved: function () {
    const save = Buffer.alloc(256);
    save[0] = 0x47; save[1] = 2; save[2] = 1; save[3] = 3; save.writeUInt32LE(0x12345679, 4);
    [10, 7, 9, 3, 0, 2].forEach(function (v, i) { save[8 + i] = v; });
    save[14] = 0; save[15] = 255; save[44] = 255; save[45] = 5; save[46] = 2; save[47] = 1; save[48] = 3; save[49] = 1;
    for (let i = 0; i < 28; i++) save[16 + i] = i < 12 ? ((i * 37) & 0x33) : 255;
    return { name: "saved", args: {}, save: save, tape: tapTape(3000, [[30, "start"], [60, "start"], [100, "start"], [140, "start"], [200, "down"], [220, "start"], [260, "start"],
      [300, "start"], [2400, "select"], [2500, "start"]]), ticks: 3000, sample: 2, drawEvery: 0 };
  }
};
/* a season blob as packSeason leaves it after the league: flags, the cup round, its opponent and the other semi */
function seasonBlob(flags, cup, cupOpp, other) {
  const save = Buffer.alloc(256);
  save[0] = 0x47; save[1] = 0; save[2] = flags; save[3] = 7; save.writeUInt32LE(0x5EA50001, 4);
  [10, 6, 8, 4, 0, 1].forEach(function (v, i) { save[8 + i] = v; });
  save[14] = cup; save[15] = cupOpp; save[44] = other; save[45] = 3; save[46] = cup; save[47] = 0; save[48] = 1; save[49] = 1;
  for (let i = 0; i < 28; i++) save[16 + i] = ((i * 53) % 5) << 4 | ((i * 31) % 4);
  return save;
}
function scenario(name) {
  if (!SCENARIOS[name]) throw new Error("sim-goal-seek: no scenario called " + name);
  const g = SCENARIOS[name]();
  g.query = queryOf(g.args);
  return g;
}

/* The shim's stateHash, over the digest's slots and then the generator. */
function stateHash(inst, dig) {
  const r = inst.cap.digest(dig);
  const buf = (typeof r === "number") ? dig : r, n = (typeof r === "number") ? r : r.length;
  let h = 0x811c9dc5;
  for (let k = 0; k < n; k++) h = fnvStep(h, buf[k] | 0);
  h = fnvStep(h, inst.emu.rngState() >>> 0);
  return { h: h >>> 0, slots: Array.prototype.slice.call(buf, 0, n) };
}
/* One golden's or scenario's run, as the shim's replay wrapper makes it: feed,
   update, draw when drawEvery or sampled, hash the framebuffer, hash the state.
   Text draws, so the pixels are the browser's. onTick(t, inst, sampled, sh, ph)
   sees every tick after its hashes and may return false to stop. */
function replay(g, onTick) {
  const inst = boot(g.args, { text: true, save: g.save });
  const dig = new Int32Array(256);
  const out = { pix: [], state: [], pixRoll: 0x811c9dc5, stateRoll: 0x811c9dc5, inst: inst };
  for (let t = 0; t < g.ticks; t++) {
    feed(inst.input, t < g.tape.length ? g.tape[t] | 0 : 0);
    inst.game.update();
    const sample = (t % g.sample) === 0;
    let ph = null;
    if (g.drawEvery || sample) {
      inst.game.draw();
      ph = inst.emu.hashFB();
      out.pixRoll = fnvStep(out.pixRoll, ph);
      if (sample) out.pix.push(ph);
    }
    const sh = stateHash(inst, dig);
    out.stateRoll = fnvStep(out.stateRoll, sh.h);
    if (sample) out.state.push(sh.h);
    if (onTick && onTick(t, inst, sample, sh, ph) === false) break;
  }
  out.pixRoll >>>= 0; out.stateRoll >>>= 0;
  out.stats = inst.cap.stats ? inst.cap.stats() : null;
  return out;
}

/* The menu card: the cover drawn through the shim's own wrapper at a tick before
   any launch, as the first menu draws it, captured as the RGB it puts on the page. */
function coverRGB(tick, w, h) {
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array, Uint32Array: Uint32Array,
    Uint8ClampedArray: Uint8ClampedArray, Int8Array: Int8Array, Error: Error, String: String, Array: Array, Object: Object, JSON: JSON, Number: Number };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(SHIM, ctx, { filename: "console-shim.js" });
  const defs = [];
  ctx.ROM = { register: function (def) { defs.push(def); } };
  vm.runInContext(fs.readFileSync(path.join(ROOT, "games", "goal-seek", "assets.js"), "utf8"), ctx, { filename: "assets.js" });
  vm.runInContext(GAME, ctx, { filename: "game.js" });
  let img = null;
  const c2 = {
    createImageData: function (iw, ih) { return { width: iw, height: ih, data: new Uint8ClampedArray(iw * ih * 4) }; },
    putImageData: function (im) { img = im; }
  };
  defs[0].cover(c2, 0, 0, w, h, tick, null);
  const out = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) { out[i * 3] = img.data[i * 4]; out[i * 3 + 1] = img.data[i * 4 + 1]; out[i * 3 + 2] = img.data[i * 4 + 2]; }
  return out;
}

module.exports = { KEYS: KEYS, boot: boot, run: run, match: match, makeInput: makeInput, feed: feed, fnvStep: fnvStep, snapshot: snapshot, glyphs: glyphs,
  golden: golden, goldens: Object.keys(GOLDENS), scenario: scenario, scenarios: Object.keys(SCENARIOS), replay: replay, stateHash: stateHash, coverRGB: coverRGB,
  captainTape: captainTape };

if (require.main === module) {
  const cfg = {};
  process.argv.slice(2).forEach(function (a) { const m = /^([\w-]+)=(.*)$/.exec(a); if (m) cfg[m[1]] = m[2]; });
  const limit = cfg.ticks ? parseInt(cfg.ticks, 10) : 60000;
  delete cfg.ticks;
  const draw = cfg.draw ? parseInt(cfg.draw, 10) : 0;
  delete cfg.draw;
  const shots = cfg.shots ? cfg.shots.split(",").map(function (n) { return parseInt(n, 10); }) : [];
  delete cfg.shots;
  const prefix = cfg.out || path.join(__dirname, "sim-goal-seek");
  delete cfg.out;
  const t0 = Date.now();
  let r;
  if (shots.length) {
    const inst = boot(Object.assign({ start: "match", auto: "1", stay: "1" }, cfg), { text: true });
    r = run(inst, limit, null, 0, function (i, it) {
      if (shots.indexOf(i) >= 0) { it.game.draw(); snapshot(it, prefix + "-" + i + ".png", 2); }
      return it.cap.stats().mode !== 4;
    });
    r.done = r.stats.mode === 4;
  } else r = match(cfg, { limit: limit, drawEvery: draw });
  const ms = Date.now() - t0;
  console.log(JSON.stringify(r.stats));
  console.log("sim-goal-seek: " + (r.done ? "full time" : "stopped") + " after " + r.stats.ticks + " ticks in " + ms + " ms, state roll " + r.stateRoll.toString(16));
}
