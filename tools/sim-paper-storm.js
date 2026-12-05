// Headless runner for cartridge 02, Paper Storm.
//
//   node tools/sim-paper-storm.js [key=value ...]
//   node tools/sim-paper-storm.js start=stage stage=1 ticks=3600 tape=golden
//   node tools/sim-paper-storm.js start=stage stage=3 god=1 ticks=20000 tape=seed:7 dump=/tmp/js.txt
//
// Loads the real console shim, games/paper-storm/assets.js, its banks and game.js into a node
// vm with no browser, the way the other headless runners do: the
// framebuffer is real, the shell's glyphs are lifted out of index.html so text
// draws, audio schedules and never sounds, the save blob starts blank. The
// cartridge sees ?dev and the key=value pairs as its con.arg.
//
// Each tick is the shim's replay tick: feed the tape, update, draw, then hash the
// framebuffer (FNV-1a over 76,800 bytes) and the state (FNV-1a over the digest
// slots, then the generator), the two lists tools/replays/evaders-stage.golden.json
// holds. tape=golden replays the golden's own tape and checks the lists against it;
// tape=seed:N makes tools/replay-paper-storm.js's tape from seed N; tape=none idles.
// dump=FILE writes "t pix state slot0 .. slot31 rng=R" a line, the format of the C
// harness's --digest, so the two can be diffed to the first differing slot. The
// instance's palette() is the bank as the cartridge set it, every palSet recorded.
//
// Used by tools/host-replay-paper-storm.js --sim, which holds the C cartridge to
// this runner wherever there is no browser golden.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const KEYS = ["up", "down", "left", "right", "a", "b", "c", "start", "select", "d"];   // the tape order: D appended, so old tapes keep their meaning
const KEY = { up: 0, down: 1, left: 2, right: 3, a: 4, b: 5, c: 6, start: 7, select: 8, d: 9 };
const SHIM = fs.readFileSync(path.join(ROOT, "runtime", "console-shim.js"), "utf8");
const GAME_FILE = path.join(ROOT, "games", "paper-storm", "game.js");
const ASSETS_FILE = path.join(ROOT, "games", "paper-storm", "assets.js");
const TAPE = path.join(ROOT, "tools", "replays", "evaders-stage.tape.json");
const GOLDEN = path.join(ROOT, "tools", "replays", "evaders-stage.golden.json");

/* The shell's 5x7 glyphs, lifted out of index.html, so a headless frame carries text. */
let GLYPHS = null;
function glyphs() {
  if (GLYPHS) return GLYPHS;
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const m = /const G = (\{[\s\S]*?\n  \});/.exec(html);
  if (!m) throw new Error("sim-paper-storm: the glyph table was not found in index.html");
  GLYPHS = vm.runInNewContext("(" + m[1] + ")");
  return GLYPHS;
}

/* tools/replay-paper-storm.js's makeTape, copied so this runner needs no playwright:
   fire held, eight way runs of 12 to 48 ticks, the beam 60 ticks in every 400, the
   freeze every 900. */
function makeTape(seed, ticks) {
  let s = seed >>> 0 || 1;
  function next() { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; }
  const out = [];
  let steer = 0, climb = 0, hold = 0;
  for (let t = 0; t < ticks; t++) {
    if (hold <= 0) {
      const r = next() % 100, c = next() % 100;
      steer = r < 40 ? -1 : (r < 80 ? 1 : 0);
      climb = c < 30 ? -1 : (c < 60 ? 1 : 0);
      hold = 12 + (next() % 36);
    }
    hold--;
    let held = 1 << KEY.a;
    if (steer < 0) held |= 1 << KEY.left;
    if (steer > 0) held |= 1 << KEY.right;
    if (climb < 0) held |= 1 << KEY.up;
    if (climb > 0) held |= 1 << KEY.down;
    if ((t % 400) >= 200 && (t % 400) < 260) held |= 1 << KEY.b;
    /* the Penalty Notice: D held long enough to arm it, and once every 700 ticks held to the full */
    if (((t % 700) >= 130 && (t % 700) < 180) || ((t % 700) >= 480 && (t % 700) < 580)) held |= 1 << KEY.d;
    let take = 0;
    if ((t % 400) === 200) take |= 1 << KEY.b;
    if ((t % 900) === 700) take |= 1 << KEY.c;
    out.push(held | (take << 16));
  }
  return out;
}
/* "golden", "seed:N" or "none" to a tape of at least ticks entries (past the end the pad idles) */
function tapeFor(spec, ticks) {
  if (!spec || spec === "golden") return JSON.parse(fs.readFileSync(TAPE, "utf8")).ticks;
  if (spec === "none") return [];
  const m = /^seed:(\d+)$/.exec(spec);
  if (m) return makeTape(parseInt(m[1], 10), ticks);
  throw new Error("sim-paper-storm: tape must be golden, seed:N or none, got " + spec);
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
/* the shim's replay feed: held in bits 0 to 8, take in bits 16 to 24, an 8 tick press */
function feed(input, v) {
  const h = v & 1023, k = (v >>> 16) & 1023;
  for (let i = 0; i < KEYS.length; i++) {
    const name = KEYS[i];
    input.held[name] = (h & (1 << i)) !== 0;
    if (input.buf[name] > 0) input.buf[name]--;
    if (k & (1 << i)) input.buf[name] = 8;
  }
}
/* FNV-1a over the framebuffer, the shim's hashFB, computed out here: the shim's own
   loop calls this realm's Math.imul from inside the vm and costs 15 ms a tick */
function hashBytes(b) {
  let h = 0x811c9dc5;
  for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 0x01000193) >>> 0;
  return h >>> 0;
}
function fnvStep(h, v) {
  h = Math.imul(h ^ (v & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 8) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 16) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 24) & 255), 0x01000193) >>> 0;
  return h >>> 0;
}

/* The draw's cost in the units the device pays in, counted on the way into the shim and
   never changing what is drawn: blit and shade test every pixel of the sprite's box that
   lands on the screen, layer copies rows, rect and clear fill. m is { blit, shade, layer,
   rect, text }, added to on every call; tools/cost-paper-storm.js reads and zeroes it a frame. */
function meterGfx(g, m) {
  function box(spr, x, y, flipX) {
    if (!spr || !spr.data) return 0;
    const w = spr.w | 0, h = spr.h | 0;
    const ax = flipX ? w - 1 - (spr.ax | 0) : (spr.ax | 0);
    const x0 = Math.max(0, (x | 0) - ax), y0 = Math.max(0, (y | 0) - (spr.ay | 0));
    const x1 = Math.min(320, (x | 0) - ax + w), y1 = Math.min(240, (y | 0) - (spr.ay | 0) + h);
    return x1 > x0 && y1 > y0 ? (x1 - x0) * (y1 - y0) : 0;
  }
  function area(x, y, w, h) {
    const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0), x1 = Math.min(320, (x | 0) + (w | 0)), y1 = Math.min(240, (y | 0) + (h | 0));
    return x1 > x0 && y1 > y0 ? (x1 - x0) * (y1 - y0) : 0;
  }
  const blit = g.blit, shade = g.shade, layer = g.layer, rect = g.rect, clear = g.clear;
  g.blit = function (spr, x, y, f, r) { m.blit += box(spr, x, y, f); return blit(spr, x, y, f, r); };
  if (shade) g.shade = function (spr, x, y, f, l) { m.shade += box(spr, x, y, f); return shade(spr, x, y, f, l); };
  g.layer = function (sf, sx, sy, dx, dy, w, h) { m.layer += area(dx, dy, w, h); return layer(sf, sx, sy, dx, dy, w, h); };
  g.rect = function (x, y, w, h, c) { m.rect += area(x, y, w, h); return rect(x, y, w, h, c); };
  g.clear = function (c) { m.rect += 320 * 240; return clear(c); };
  ["text", "textC", "textR"].forEach(function (k) { const f = g[k]; g[k] = function (t, x, y, c, sc) { m.text += String(t).length; return f(t, x, y, c, sc); }; });
}

/* Boot one cartridge instance with cfg as its dev arguments. */
function boot(cfg, opts) {
  const o = opts || {};
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array, Uint32Array: Uint32Array,
    Error: Error, String: String, Array: Array, Object: Object, JSON: JSON, Number: Number };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(SHIM, ctx, { filename: "console-shim.js" });
  const REAL = ctx.HOCUS;
  if (o.text !== false) ctx.window = { ROM: { font: { glyphs: glyphs() } } };
  const cap = { digest: null, stats: null };
  /* the palette as the cartridge sets it: every palSet recorded, since the shim keeps its bank private */
  const PALB = new Uint8Array(768);
  const args = {};
  Object.keys(cfg || {}).forEach(function (k) { args[k] = String(cfg[k]); });
  function WRAP(api) {
    const c = REAL(api);
    const palSet = c.gfx.palSet;
    c.gfx.palSet = function (i, r, g, b) { PALB[(i & 255) * 3] = r & 255; PALB[(i & 255) * 3 + 1] = g & 255; PALB[(i & 255) * 3 + 2] = b & 255; palSet(i, r, g, b); };
    if (o.meter) meterGfx(c.gfx, o.meter);
    c.dev = true;
    c.arg = function (name) { return Object.prototype.hasOwnProperty.call(args, name) ? args[name] : null; };
    cap.con = c;
    return c;
  }
  WRAP.cover = REAL.cover; WRAP.emu = REAL.emu;
  WRAP.run = function (g, d, s) { cap.digest = d; cap.stats = s; return g; };
  ctx.HOCUS = WRAP;
  const defs = [];
  ctx.ROM = { register: function (def) { defs.push(def); } };
  vm.runInContext(o.assetsSrc || fs.readFileSync(ASSETS_FILE, "utf8"), ctx, { filename: "assets.js" });
  /* the registration's load list: the quarters' backdrops, which the shell fetches at the first launch */
  if (o.banks !== false) (ctx.PAPER_STORM_ASSETS.load || []).forEach(function (rel) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, "games", "paper-storm", rel), "utf8"), ctx, { filename: rel });
  });
  vm.runInContext(o.gameSrc || fs.readFileSync(GAME_FILE, "utf8"), ctx, { filename: "game.js" });
  if (defs.length !== 1) throw new Error("sim-paper-storm: game.js registered " + defs.length + " cartridges");
  const input = makeInput();
  const status = { text: "", homed: false };
  const api = { canvas: null, ctx: null, W: 320, H: 240, input: input, font: null, base: "games/paper-storm/", muted: function () { return true; },
    setStatus: function (t) { status.text = t; }, home: function () { status.homed = true; } };
  const game = defs[0].create(api);
  return { def: defs[0], game: game, input: input, cap: cap, status: status, emu: REAL.emu, ctx: ctx, palette: function () { return PALB; } };
}

/* Run ticks of the replay's tick; returns the two lists, their rolls and, with dump, the digest lines. */
function run(inst, ticks, tape, opts) {
  const o = opts || {};
  const dig = new Int32Array(256);
  const pix = [], state = [], lines = o.dump ? [] : null;
  let pr = 0x811c9dc5, sr = 0x811c9dc5;
  const fb = inst.emu.fb();
  for (let i = 0; i < ticks; i++) {
    feed(inst.input, i < tape.length ? tape[i] | 0 : 0);
    inst.game.update();
    inst.game.draw();
    const ph = hashBytes(fb);
    const r = inst.cap.digest(dig);
    const buf = (typeof r === "number") ? dig : r, n = (typeof r === "number") ? r : r.length;
    let h = 0x811c9dc5;
    for (let k = 0; k < n; k++) h = fnvStep(h, buf[k] | 0);
    const rng = inst.emu.rngState() >>> 0;
    h = fnvStep(h, rng);
    pix.push(ph); state.push(h);
    pr = fnvStep(pr, ph); sr = fnvStep(sr, h);
    if (lines) lines.push(i + " " + ph + " " + h + " " + Array.prototype.slice.call(buf, 0, n).join(" ") + " rng=" + rng);
  }
  return { pix: pix, state: state, pixRoll: pr >>> 0, stateRoll: sr >>> 0, lines: lines, stats: inst.cap.stats ? inst.cap.stats() : null };
}

module.exports = { KEYS: KEYS, makeTape: makeTape, tapeFor: tapeFor, boot: boot, run: run, feed: feed, fnvStep: fnvStep, glyphs: glyphs };

if (require.main === module) {
  const cfg = {};
  process.argv.slice(2).forEach(function (a) { const m = /^([\w-]+)=(.*)$/.exec(a); if (m) cfg[m[1]] = m[2]; });
  const ticks = cfg.ticks ? parseInt(cfg.ticks, 10) : 3600; delete cfg.ticks;
  const tapeSpec = cfg.tape || "golden"; delete cfg.tape;
  const dump = cfg.dump || null; delete cfg.dump;
  const t0 = Date.now();
  const inst = boot(cfg);
  const r = run(inst, ticks, tapeFor(tapeSpec, ticks), { dump: !!dump });
  if (dump) fs.writeFileSync(dump, r.lines.join("\n") + "\n");
  console.log(JSON.stringify(r.stats));
  console.log("sim-paper-storm: " + ticks + " ticks in " + (Date.now() - t0) + " ms, pixel roll " + r.pixRoll + ", state roll " + r.stateRoll + (dump ? ", slots in " + dump : ""));
  if (tapeSpec === "golden" && cfg.start === "stage" && cfg.stage === "1" && Object.keys(cfg).length === 2) {
    const want = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
    const n = Math.min(ticks, want.ticks);
    let ds = -1, dp = -1;
    for (let i = 0; i < n; i++) { if (ds < 0 && r.state[i] !== want.state[i]) ds = i; if (dp < 0 && r.pix[i] !== want.pix[i]) dp = i; }
    console.log("  against the browser golden over " + n + " ticks: state " + (ds < 0 ? "matches" : "diverges at tick " + ds) + ", pixels " + (dp < 0 ? "match" : "diverge at tick " + dp));
    if (ds >= 0 || dp >= 0) process.exit(1);
  }
}
