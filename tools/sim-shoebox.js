// Headless runner for Shoebox (slot 06 on the web since 2026-11-27, still 04 in the firmware), the JavaScript the C port is held to.
//
//   node tools/sim-shoebox.js [tape=attract|walker:N|random:N|none] [seed=N] [ticks=N] [dump=FILE]
//
// Shoebox predates the console shim: it draws with canvas calls and CSS colours,
// uses floats, Math.random, setTimeout, WebAudio, an <audio> theme and
// localStorage. This loads games/shoebox/game.js unchanged into a node vm with a
// stub of everything it reaches for:
//
//   - a small software canvas: fillRect with CSS colours parsed to RGB, clearRect,
//     drawImage between canvases, and for the three things a console cannot do
//     (alpha, the rotate of the death spin, the envelope's triangular path) enough
//     to draw them and to record that they were asked for. Rects at fractional
//     coordinates fill the pixels whose centres they cover (a browser would blend
//     the edge pixels); the C port uses the same rule.
//   - the shell's api: the 60 Hz tick, input.held and input.take as index.html has
//     them, fed from a tape the way the shim's replay feeds it (held in bits 0 to 8,
//     take in bits 16 to 24, a take arms an 8 tick press).
//   - Math.random as the console's xorshift32 (con_seed and con_next in
//     firmware/console/console.c), next() / 2^32, so the C draws the same numbers.
//   - setTimeout and setInterval on the tick clock, a recording AudioContext and an
//     <audio> element that plays at once, as a console with no autoplay rule would.
//
// The loader adds one line to create(), just before its init block, that hands the
// closure's tables and state to the harness (the HOOK below); nothing else in the
// cartridge changes. tools/build-shoebox.js loads the cartridge through the same
// loader to pull its tables out.
//
// Each tick: timers that are due, feed the tape, update, draw, then FNV-1a over
// the screen's RGB bytes and FNV-1a over the state digest followed by the
// generator's state, the hashes firmware/cartridges/shoebox/host/replay_main.c
// prints for the C. Used by tools/host-replay-shoebox.js.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const GAME_FILE = path.join(ROOT, "games", "shoebox", "game.js");
const KEYS = ["up", "down", "left", "right", "a", "b", "c", "start", "select", "d"];   // the tape order: D appended, so old tapes keep their meaning
const KEY = { up: 0, down: 1, left: 2, right: 3, a: 4, b: 5, c: 6, start: 7, select: 8, d: 9 };
const TICK_MS = 1000 / 60;

/* =====================================================================
   SOFTWARE CANVAS
   RGBA, row major. Every offscreen canvas starts transparent; the screen is
   filled by the cartridge's own draw() before anything reads it.
   ===================================================================== */
const COLOURS = new Map();
function parseColour(s) {
  let c = COLOURS.get(s);
  if (c) return c;
  let m = /^#([0-9a-fA-F]{6})$/.exec(s);
  if (m) {
    const v = parseInt(m[1], 16);
    c = { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255, a: 1, css: s.toUpperCase() };
  } else if ((m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)$/.exec(s))) {
    c = { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4], css: s };
  } else {
    throw new Error("sim-shoebox: a colour the stub does not parse: " + s);
  }
  COLOURS.set(s, c);
  return c;
}
/* src over an opaque dst at alpha a, each channel rounded: the one blend rule, which
   tools/build-shoebox.js also uses to bake the palette entries that stand in for it */
function blend(src, dst, a) {
  return Math.round(src * a + dst * (1 - a));
}
function hex(r, g, b) {
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase();
}

/* data is RGBA bytes; px is the same memory a pixel at a time, 0xAABBGGRR on this
   little endian machine */
class Canvas {
  constructor(w, h) { this._w = w; this._h = h; this._alloc(); this._ctx = null; }
  _alloc() { this.data = new Uint8Array(this._w * this._h * 4); this.px = new Uint32Array(this.data.buffer); }
  get width() { return this._w; }
  set width(v) { this._w = v; this._alloc(); }
  get height() { return this._h; }
  set height(v) { this._h = v; this._alloc(); }
  getContext() { if (!this._ctx) this._ctx = new Ctx2D(this); return this._ctx; }
}
function packed(c) { return (0xFF000000 | (c.b << 16) | (c.g << 8) | c.r) >>> 0; }

/* What a frame asked for that a console has no call for. Cleared by the harness
   every tick; the blends are kept for the asset tool. */
function makeRecord() {
  return { alphaFills: 0, fractional: 0, paths: 0, transformed: [], blends: new Map(), fills: new Set() };
}

class Ctx2D {
  constructor(cv) {
    this.canvas = cv;
    this.fillStyle = "#000000";
    this.globalAlpha = 1;
    this.imageSmoothingEnabled = false;
    this.m = [1, 0, 0, 1, 0, 0];
    this.stack = [];
    this.path = [];
    this.rec = null;
  }
  save() { this.stack.push({ fillStyle: this.fillStyle, globalAlpha: this.globalAlpha, m: this.m.slice() }); }
  restore() { const s = this.stack.pop(); if (s) { this.fillStyle = s.fillStyle; this.globalAlpha = s.globalAlpha; this.m = s.m; } }
  translate(x, y) { const m = this.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; }
  rotate(t) {
    const m = this.m, c = Math.cos(t), s = Math.sin(t);
    const a = m[0] * c + m[2] * s, b = m[1] * c + m[3] * s, cc = m[0] * -s + m[2] * c, d = m[1] * -s + m[3] * c;
    m[0] = a; m[1] = b; m[2] = cc; m[3] = d;
  }
  identity() { const m = this.m; return m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1; }

  /* the pixels whose centres fall inside [x, x + w) by [y, y + h), clamped */
  span(x, y, w, h) {
    const cv = this.canvas;
    if (this.rec && (x !== Math.floor(x) || y !== Math.floor(y) || w !== Math.floor(w) || h !== Math.floor(h))) this.rec.fractional++;
    let x0 = Math.ceil(x - 0.5), x1 = Math.ceil(x + w - 0.5), y0 = Math.ceil(y - 0.5), y1 = Math.ceil(y + h - 0.5);
    if (x0 < 0) x0 = 0;
    if (y0 < 0) y0 = 0;
    if (x1 > cv.width) x1 = cv.width;
    if (y1 > cv.height) y1 = cv.height;
    return [x0, y0, x1, y1];
  }
  /* the blends seen, by source colour and alpha, then by destination: what the asset
     tool bakes into palette entries */
  seen(c, a, kind) {
    if (!this.rec) return null;
    const k = kind + "|" + c.css + "|" + a;
    let m = this.rec.blends.get(k);
    if (!m) { m = { kind: kind, src: c.css, a: a, dst: new Map() }; this.rec.blends.set(k, m); }
    return m.dst;
  }
  put(i, c, a, seen) {
    const d = this.canvas.data;
    if (a >= 1) { d[i] = c.r; d[i + 1] = c.g; d[i + 2] = c.b; d[i + 3] = 255; return; }
    const r = blend(c.r, d[i], a), g = blend(c.g, d[i + 1], a), b = blend(c.b, d[i + 2], a);
    if (seen) { const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; if (!seen.has(k)) seen.set(k, (r << 16) | (g << 8) | b); }
    d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
  }
  fillRect(x, y, w, h) {
    if (!this.identity()) throw new Error("sim-shoebox: fillRect under a rotation, which Shoebox never asks for");
    x += this.m[4]; y += this.m[5];
    const c = parseColour(this.fillStyle), a = c.a * this.globalAlpha;
    const s = this.span(x, y, w, h), W = this.canvas.width;
    if (a >= 1) {
      const v = packed(c), px = this.canvas.px;
      if (this.rec) this.rec.fills.add(c.css);
      for (let yy = s[1]; yy < s[3]; yy++) px.fill(v, yy * W + s[0], yy * W + s[2]);
      return;
    }
    if (this.rec) this.rec.alphaFills++;
    const seen = this.seen(c, a, "fill");
    for (let yy = s[1]; yy < s[3]; yy++) for (let xx = s[0]; xx < s[2]; xx++) this.put((yy * W + xx) * 4, c, a, seen);
  }
  clearRect(x, y, w, h) {
    const s = this.span(x + this.m[4], y + this.m[5], w, h), W = this.canvas.width, d = this.canvas.data;
    for (let yy = s[1]; yy < s[3]; yy++) d.fill(0, (yy * W + s[0]) * 4, (yy * W + s[2]) * 4);
  }
  /* three argument drawImage only. Straight: a copy of the opaque pixels. Under a
     rotation or an alpha: every destination pixel whose centre maps back inside the
     source takes the source pixel there, nearest neighbour, as imageSmoothingEnabled
     false asks, blended by globalAlpha. */
  drawImage(img, dx, dy) {
    if (arguments.length !== 3) throw new Error("sim-shoebox: drawImage with " + arguments.length + " arguments");
    const sw = img.width, sh = img.height, sd = img.data, d = this.canvas.data, W = this.canvas.width, H = this.canvas.height;
    if (this.identity() && this.globalAlpha >= 1) {
      const ox = dx + this.m[4], oy = dy + this.m[5];
      if (ox !== Math.floor(ox) || oy !== Math.floor(oy)) throw new Error("sim-shoebox: drawImage at a fractional point");
      const sp = img.px, dp = this.canvas.px;
      for (let j = 0; j < sh; j++) {
        const y = oy + j;
        if (y < 0 || y >= H) continue;
        for (let i = 0; i < sw; i++) {
          const x = ox + i, v = sp[j * sw + i];
          if (x < 0 || x >= W || (v >>> 24) === 0) continue;
          dp[y * W + x] = (v | 0xFF000000) >>> 0;
        }
      }
      return;
    }
    const m = this.m, det = m[0] * m[3] - m[1] * m[2];
    if (this.rec) this.rec.transformed.push({ m: m.slice(), alpha: this.globalAlpha, dx: dx, dy: dy, w: sw, h: sh });
    const xs = [], ys = [];
    [[dx, dy], [dx + sw, dy], [dx, dy + sh], [dx + sw, dy + sh]].forEach(function (p) { xs.push(m[0] * p[0] + m[2] * p[1] + m[4]); ys.push(m[1] * p[0] + m[3] * p[1] + m[5]); });
    const x0 = Math.max(0, Math.floor(Math.min.apply(null, xs)) - 1), x1 = Math.min(W, Math.ceil(Math.max.apply(null, xs)) + 1);
    const y0 = Math.max(0, Math.floor(Math.min.apply(null, ys)) - 1), y1 = Math.min(H, Math.ceil(Math.max.apply(null, ys)) + 1);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const X = x + 0.5 - m[4], Y = y + 0.5 - m[5];
      const u = (m[3] * X - m[2] * Y) / det - dx, v = (-m[1] * X + m[0] * Y) / det - dy;
      const i = Math.floor(u), j = Math.floor(v);
      if (i < 0 || j < 0 || i >= sw || j >= sh) continue;
      const si = (j * sw + i) * 4;
      if (sd[si + 3] === 0) continue;
      const c = { r: sd[si], g: sd[si + 1], b: sd[si + 2], css: hex(sd[si], sd[si + 1], sd[si + 2]) };
      this.put((y * W + x) * 4, c, this.globalAlpha, this.seen(c, this.globalAlpha, "image"));
    }
  }
  /* paths: a polygon filled by the pixel centre rule, even-odd, no antialiasing */
  beginPath() { this.path = []; }
  moveTo(x, y) { this.path.push([x + this.m[4], y + this.m[5]]); }
  lineTo(x, y) { this.path.push([x + this.m[4], y + this.m[5]]); }
  closePath() {}
  fill() {
    if (this.rec) this.rec.paths++;
    const P = this.path, c = parseColour(this.fillStyle), a = c.a * this.globalAlpha, W = this.canvas.width;
    if (P.length < 3) return;
    let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    P.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
    for (let y = Math.max(0, Math.floor(miny)); y < Math.min(this.canvas.height, Math.ceil(maxy)); y++) {
      for (let x = Math.max(0, Math.floor(minx)); x < Math.min(W, Math.ceil(maxx)); x++) {
        const px = x + 0.5, py = y + 0.5;
        let inside = false;
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
          const xi = P[i][0], yi = P[i][1], xj = P[j][0], yj = P[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.put((y * W + x) * 4, c, a, this.seen(c, a, "path"));
      }
    }
  }
}

/* =====================================================================
   LOADER
   game.js as it is, plus the HOOK line before create()'s init block.
   ===================================================================== */
const HOOK_AT = "\n  loadBest();\n  buildGrid();\n  resetActors();\n";
const HOOK = "\n  if (typeof __TM_HOOK === \"function\") __TM_HOOK({ S: S, MAZE_SRC: MAZE_SRC, MAZE_B: MAZE_B, COLS: COLS, ROWS: ROWS, T: T, OX: OX, OY: OY, MW: MW," +
  " DOOR_X: DOOR_X, DOOR_Y: DOOR_Y, HOUSE_Y: HOUSE_Y, UP: UP, LEFT: LEFT, DOWN: DOWN, RIGHT: RIGHT, C: C, HEAD: HEAD, BODY_PAC: BODY_PAC," +
  " BODY_INS: BODY_INS, BODY_FRIGHT: BODY_FRIGHT, BODY_CASE: BODY_CASE, PAL_PAC: PAL_PAC, PAL_INS: PAL_INS, PAL_FRIGHT: PAL_FRIGHT, PAL_CASE: PAL_CASE," +
  " G: G, GHOST_DEFS: GHOST_DEFS, DESK_PLAN: DESK_PLAN, FRIGHT_SECS: FRIGHT_SECS, BONUS_VALUE: BONUS_VALUE, LOGO_FONT: LOGO_FONT, GOLD: GOLD," +
  " LOGO_SC: LOGO_SC, LOGO_W: LOGO_W, LOGO_H: LOGO_H, Snd: Snd, Bgm: Bgm, pacSprite: pacSprite, insSprite: insSprite, frightSprite: frightSprite," +
  " caseSprite: caseSprite, renderMaze: renderMaze, buildLogo: buildLogo, drawEnvelope: drawEnvelope, drawText: drawText, money: money, pad: pad," +
  " taxYear: taxYear, ghostSpeed: ghostSpeed, buildGrid: buildGrid, get grid() { return grid; }, get mazeCache() { return mazeCache; }," +
  " get logoCache() { return logoCache; }, get logoPixels() { return logoPixels; } });";
let GAME_SRC = null;
function gameSource() {
  if (GAME_SRC) return GAME_SRC;
  const src = fs.readFileSync(GAME_FILE, "utf8");
  const at = src.indexOf(HOOK_AT);
  if (at < 0 || src.indexOf(HOOK_AT, at + 1) >= 0) throw new Error("sim-shoebox: create()'s init block (loadBest, buildGrid, resetActors) was not found once in game.js");
  GAME_SRC = src.slice(0, at) + HOOK + src.slice(at);
  return GAME_SRC;
}

/* xorshift32, con_seed and con_next exactly */
function makeRng(seed) {
  let s = (seed >>> 0) === 0 ? 0x9E3779B9 : (seed >>> 0);
  return {
    next: function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; },
    state: function () { return s >>> 0; },
    set: function (v) { s = v >>> 0; }
  };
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
/* the shim's replay feed and con_input_feed: every pending press ages a tick, then a take bit arms its button */
function feed(input, v) {
  const h = v & 1023, k = (v >>> 16) & 1023;
  for (let i = 0; i < KEYS.length; i++) {
    const name = KEYS[i];
    input.held[name] = (h & (1 << i)) !== 0;
    if (input.buf[name] > 0) input.buf[name]--;
    if (k & (1 << i)) input.buf[name] = 8;
  }
}

/* Boot one cartridge. opts.seed seeds the generator (as ?dev&seed=N does the C's);
   opts.best is a best score already in localStorage (the C's save blob). */
function boot(opts) {
  const o = opts || {};
  const rng = makeRng(o.seed || 0);
  const M = Object.create(null);
  Object.getOwnPropertyNames(Math).forEach(function (k) { M[k] = Math[k]; });
  M.random = function () { return rng.next() / 4294967296; };

  /* timers on the tick clock: due at the first tick at least ms after the call */
  const clock = { tick: 0, origin: null, call: -1 };
  let timers = [], timerId = 1;
  function addTimer(fn, ms, every) {
    const id = timerId++, n = Math.max(1, Math.ceil((ms || 0) / TICK_MS));
    timers.push({ id: id, due: clock.tick + n, fn: fn, every: every ? n : 0, origin: { tick: clock.tick, ms: ms || 0, call: clock.call } });
    return id;
  }
  function clearTimer(id) { timers = timers.filter(function (t) { return t.id !== id; }); }
  function runTimers() {
    for (;;) {
      let next = null;
      for (const t of timers) if (t.due <= clock.tick && (!next || t.due < next.due || (t.due === next.due && t.id < next.id))) next = t;
      if (!next) return;
      if (next.every) next.due += next.every; else clearTimer(next.id);
      const was = clock.origin;
      clock.origin = next.origin;
      next.fn();
      clock.origin = was;
    }
  }

  /* WebAudio that records each tone() as it starts: origin tick, delay, frequency, slide, volume, length */
  const tones = [];
  function Param(v) { this.value = v; this.ev = []; }
  Param.prototype.setValueAtTime = function (v, t) { this.ev.push(["set", v, t]); };
  Param.prototype.exponentialRampToValueAtTime = function (v, t) { this.ev.push(["exp", v, t]); };
  function Node() { this.out = null; }
  Node.prototype.connect = function (n) { this.out = n; };
  function FakeAudioContext() { this.currentTime = 0; this.state = "running"; this.destination = new Node(); }
  FakeAudioContext.prototype.resume = function () {};
  FakeAudioContext.prototype.createGain = function () { const n = new Node(); n.gain = new Param(1); return n; };
  FakeAudioContext.prototype.createOscillator = function () {
    const n = new Node(), ac = this;
    n.type = "sine"; n.frequency = new Param(440);
    n.start = function () {
      const f = n.frequency.ev, g = n.out && n.out.gain ? n.out.gain.ev : [];
      const ramps = g.filter(function (e) { return e[0] === "exp"; });
      const slide = f.filter(function (e) { return e[0] === "exp"; })[0];
      const org = clock.origin || { tick: clock.tick, ms: 0, call: clock.call };
      tones.push({ tick: org.tick, ms: org.ms, call: org.call, type: n.type, freq: f[0][1], slide: slide ? slide[1] : 0,
        vol: ramps.length ? ramps[0][1] : 0, dur: ramps.length > 1 ? ramps[ramps.length - 1][2] - ac.currentTime : 0 });
    };
    n.stop = function () {};
    return n;
  };
  function FakeAudio() { this.src = ""; this.loop = false; this.preload = ""; this.volume = 1; this.paused = true; this.currentTime = 0; this.muted = false; }
  FakeAudio.prototype.play = function () { this.paused = false; return { catch: function () {} }; };
  FakeAudio.prototype.pause = function () { this.paused = true; };
  FakeAudio.prototype.remove = function () {};
  const store = Object.create(null), audios = [], calls = [];
  if (o.best) store["shoebox.best"] = String(o.best);

  const ctx = {
    console: console, Math: M,
    document: {
      createElement: function (tag) {
        if (tag === "canvas") return new Canvas(300, 150);
        if (tag === "audio") { const a = new FakeAudio(); audios.push(a); return a; }
        throw new Error("sim-shoebox: createElement(" + tag + ")");
      },
      body: { appendChild: function () {} }
    },
    window: { AudioContext: FakeAudioContext },
    setTimeout: function (fn, ms) { return addTimer(fn, ms, false); },
    setInterval: function (fn, ms) { return addTimer(fn, ms, true); },
    clearTimeout: clearTimer, clearInterval: clearTimer,
    localStorage: {
      getItem: function (k) { return k in store ? store[k] : null; },
      setItem: function (k, v) { store[k] = String(v); calls.push({ tick: clock.tick, what: "save", value: String(v) }); }
    }
  };
  /* every Snd and Bgm call and every save, with the tick it was made on: the C's are held to these */
  const cap = { T: null };
  ctx.__TM_HOOK = function (t) {
    cap.T = t;
    ["waka", "power", "eat", "bonus", "die", "clear", "start", "sting", "hunt", "filed"].forEach(function (k) {
      const f = t.Snd[k];
      t.Snd[k] = function () {
        calls.push({ tick: clock.tick, what: "snd." + k });
        const was = clock.call;
        clock.call = calls.length - 1;
        try { return f.apply(this, arguments); } finally { clock.call = was; }
      };
    });
    ["play", "stop", "pause", "resume"].forEach(function (k) {
      const f = t.Bgm[k];
      t.Bgm[k] = function () { calls.push({ tick: clock.tick, what: "bgm." + k }); return f.apply(this, arguments); };
    });
  };
  const defs = [];
  ctx.ROM = { register: function (def) { defs.push(def); } };
  vm.createContext(ctx);
  vm.runInContext(gameSource(), ctx, { filename: "game.js" });
  if (defs.length !== 1) throw new Error("sim-shoebox: game.js registered " + defs.length + " cartridges");

  const screen = new Canvas(320, 240);
  const rec = makeRecord();
  screen.getContext().rec = rec;
  const input = makeInput();
  const status = { text: "" };
  const api = { canvas: screen, ctx: screen.getContext(), W: 320, H: 240, input: input, font: null, base: "games/shoebox/",
    muted: function () { return false; }, setStatus: function (t) { status.text = t; }, home: function () {} };

  const game = defs[0].create(api);
  if (!cap.T) throw new Error("sim-shoebox: the hook did not run");
  return { def: defs[0], game: game, T: cap.T, screen: screen, rec: rec, input: input, rng: rng, clock: clock,
    runTimers: runTimers, tones: tones, calls: calls, store: store, status: status, ctx: ctx, audios: audios, api: api };
}

/* =====================================================================
   DIGEST
   The gameplay state, a slot per number. A double goes in as its two 32 bit
   halves, high first, so a difference in the last bit shows. The C's digest()
   in firmware/cartridges/shoebox/shoebox.c fills the same slots in the same order.
   ===================================================================== */
const MODES = ["attract", "ready", "play", "dying", "cleared", "over"];
const GSTATES = ["house", "leave", "out", "eyes", "enter"];
const SLOT_NAMES = ["mode", "t", "tick", "score", "best", "lives", "level", "owed", "dots", "dotsEaten", "frightT", "frightChain",
  "modeIdx", "modeT", "bonusT", "bonusShownAt", "bonusFlash", "freeze", "flash", "paused", "lost",
  "pac.x hi", "pac.x lo", "pac.y hi", "pac.y lo", "pac.dir", "pac.want", "pac.speed hi", "pac.speed lo", "pac.anim", "pac.dead"];
for (let i = 0; i < 4; i++) ["x hi", "x lo", "y hi", "y lo", "dir", "want", "state", "releaseDots", "houseT", "bob hi", "bob lo", "fright", "eaten", "phase"]
  .forEach(function (k) { SLOT_NAMES.push("ghost" + i + "." + k); });
SLOT_NAMES.push("popups");
const F64 = new Float64Array(1), U32 = new Uint32Array(F64.buffer);
function int(v, what) {
  if (typeof v === "boolean") return v ? 1 : 0;
  if (!Number.isInteger(v) || v < -2147483648 || v > 2147483647) throw new Error("sim-shoebox: " + what + " is not a 32 bit integer: " + v);
  return v;
}
function dbl(out, v) { F64[0] = v; out.push(U32[1] | 0, U32[0] | 0); }
function digest(T) {
  const S = T.S, out = [];
  const head = [MODES.indexOf(S.mode), S.t, S.tick, S.score, S.best, S.lives, S.level, S.owed, S.dots, S.dotsEaten, S.frightT, S.frightChain,
    S.modeIdx, S.modeT, S.bonusT, S.bonusShownAt, S.bonusFlash, S.freeze, S.flash, S.paused, S.lost];
  head.forEach(function (v, i) { out.push(int(v, SLOT_NAMES[i])); });
  const p = S.pac;
  dbl(out, p.x); dbl(out, p.y); out.push(int(p.dir, "pac.dir"), int(p.want, "pac.want")); dbl(out, p.speed); out.push(int(p.anim, "pac.anim"), int(p.dead, "pac.dead"));
  S.ghosts.forEach(function (g) {
    dbl(out, g.x); dbl(out, g.y);
    out.push(int(g.dir, "dir"), int(g.want, "want"), GSTATES.indexOf(g.state), int(g.releaseDots, "releaseDots"), int(g.houseT, "houseT"));
    dbl(out, g.bob);
    out.push(int(g.fright, "fright"), int(g.eaten, "eaten"), int(g.phase, "phase"));
  });
  out.push(S.popups.length);
  S.popups.forEach(function (q) { dbl(out, q.x); dbl(out, q.y); out.push(int(q.t, "popup.t"), int(q.text === "1UP" ? -1 : q.text === "ALL 4" ? -2 : parseInt(q.text, 10), "popup.text"), q.col === T.C.cyan ? 1 : 0); });
  let h = 0x811c9dc5;
  const grid = T.grid;
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid[r].length; c++) h = Math.imul(h ^ grid[r][c].charCodeAt(0), 0x01000193) >>> 0;
  out.push(h | 0);
  return out;
}
function slotName(k, n) {
  if (k === n - 1) return "grid hash";
  if (k < SLOT_NAMES.length) return SLOT_NAMES[k];
  const j = k - SLOT_NAMES.length;
  return "popup" + Math.floor(j / 7) + "." + ["x hi", "x lo", "y hi", "y lo", "t", "text", "col"][j % 7];
}

function fnvStep(h, v) {
  h = Math.imul(h ^ (v & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 8) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 16) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 24) & 255), 0x01000193) >>> 0;
  return h >>> 0;
}
/* FNV-1a over the screen's RGB bytes, alpha skipped */
function hashRGB(px) {
  let h = 0x811c9dc5;
  for (let i = 0; i < px.length; i++) {
    const v = px[i];
    h = Math.imul(h ^ (v & 255), 0x01000193);
    h = Math.imul(h ^ ((v >>> 8) & 255), 0x01000193);
    h = Math.imul(h ^ ((v >>> 16) & 255), 0x01000193);
  }
  return h >>> 0;
}

/* A draw the C cannot reproduce pixel for pixel: one under a rotation that is not a
   whole quarter turn, or at an alpha the C dithers. The attract veil, the sheen,
   the envelope's path and the half pixel rects are reproduced exactly. */
function effectOf(rec) {
  for (const t of rec.transformed) {
    const m = t.m, straight = m[1] === 0 && m[2] === 0 && m[0] === 1 && m[3] === 1;
    const quarter = Math.abs(m[0]) < 1e-12 && Math.abs(m[3]) < 1e-12 && Math.abs(Math.abs(m[1]) - 1) < 1e-12;
    if (t.alpha < 1) return "alpha " + t.alpha.toFixed(2);
    if (!straight && !quarter) return "rotate " + (Math.atan2(m[1], m[0]) * 180 / Math.PI).toFixed(1) + " deg";
  }
  return null;
}

/* =====================================================================
   RUN
   ===================================================================== */
function run(inst, ticks, tape, opts) {
  const o = opts || {};
  const pix = [], state = [], lines = o.dump ? [] : null, effects = [];
  let pr = 0x811c9dc5, sr = 0x811c9dc5;
  for (let i = 0; i < ticks; i++) {
    inst.clock.tick = i;
    inst.runTimers();
    feed(inst.input, i < tape.length ? tape[i] | 0 : 0);
    inst.rec.alphaFills = 0; inst.rec.fractional = 0; inst.rec.paths = 0; inst.rec.transformed.length = 0;
    const was = inst.T.S.mode;
    inst.game.update();
    /* opts.level: every new game starts in that year, as ?dev&level=N does in the C */
    if (o.level && (was === "attract" || was === "over") && inst.T.S.mode === "ready") { inst.T.S.level = o.level; inst.T.buildGrid(); }
    inst.game.draw();
    const ph = hashRGB(inst.screen.px);
    const d = digest(inst.T);
    let h = 0x811c9dc5;
    for (let k = 0; k < d.length; k++) h = fnvStep(h, d[k]);
    const rng = inst.rng.state();
    h = fnvStep(h, rng);
    pix.push(ph); state.push(h);
    pr = fnvStep(pr, ph); sr = fnvStep(sr, h);
    const e = effectOf(inst.rec);
    if (e) effects.push({ tick: i, what: e, dead: inst.T.S.pac.dead });
    if (lines) lines.push(i + " " + ph + " " + h + " " + d.join(" ") + " rng=" + rng);
    if (o.frames && o.frames.has(i)) o.frames.get(i)(inst.screen);
    if (o.each) o.each(i, inst, e);
  }
  /* let the sound a late call scheduled play out, so its tones are all logged */
  if (o.flush) for (let k = 1; k <= 60; k++) { inst.clock.tick = ticks + k; inst.runTimers(); }
  return { pix: pix, state: state, pixRoll: pr >>> 0, stateRoll: sr >>> 0, lines: lines, effects: effects };
}

/* The seed a tape names in its query (seed=N), as the portal's player reads it; 0, the console
   default, when it names none. */
function seedOf(query) {
  const m = /(?:^|&)seed=(\d{1,10})(?:&|$)/.exec(query || "");
  return m ? Number(m[1]) >>> 0 : 0;
}

/* The game as a player sees it, for tools/clip.js: tape is a tape.json. step(v) plays one tick as
   run() does; rgb() is the screen, three bytes a pixel. */
function player(tape) {
  const inst = boot({ seed: seedOf(tape.query) });
  let i = 0;
  return {
    step: function (v) {
      inst.clock.tick = i++;
      inst.runTimers();
      feed(inst.input, v | 0);
      inst.game.update();
      inst.game.draw();
    },
    rgb: function () {
      const d = inst.screen.data, out = new Uint8Array(d.length / 4 * 3);
      for (let p = 0, q = 0; p < d.length; p += 4, q += 3) { out[q] = d[p]; out[q + 1] = d[p + 1]; out[q + 2] = d[p + 2]; }
      return out;
    }
  };
}

function writePPM(file, cv) {
  const W = cv.width, H = cv.height, out = Buffer.alloc(W * H * 3), d = cv.data;
  for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { out[j] = d[i]; out[j + 1] = d[i + 1]; out[j + 2] = d[i + 2]; }
  fs.writeFileSync(file, Buffer.concat([Buffer.from("P6\n" + W + " " + H + "\n255\n"), out]));
}

/* =====================================================================
   TAPES
   A tape is one integer a tick: held in bits 0 to 8, take in bits 16 to 24.
   "walker:N" is played in closed loop against this runner with the run's own
   seed, so it reads the maze: breadth first to the nearest receipt around tiles
   an inspector can reach soon, chasing inspectors in a deduction window, and
   now and then a few ticks of a random heading so it also dies. "random:N" just
   wanders. Both press Start on the title, and with ",pause" they pause now and
   then; with ",mash" they press Start or A at random in every mode (the title,
   ready, a death, a clear, game over). A tape is input only: the C replays it blind.
   ===================================================================== */
let w_margin = 1;
const DXS = [0, -1, 0, 1], DYS = [-1, 0, 1, 0], DIRKEY = [KEY.up, KEY.left, KEY.down, KEY.right];
function press(k) { return (1 << k) | (1 << (16 + k)); }

function passable(grid, c, r) {
  if (r < 0 || r >= 17) return false;
  const ch = grid[r][((c % 26) + 26) % 26];
  return ch !== "#" && ch !== "-";
}
/* blocked is a tile mask, or with race a per tile arrival time to beat */
function bfs(grid, c0, r0, blocked, race) {
  const dist = new Int16Array(26 * 17).fill(-1), first = new Int8Array(26 * 17).fill(-1), q = [];
  dist[r0 * 26 + c0] = 0; q.push(r0 * 26 + c0);
  for (let qi = 0; qi < q.length; qi++) {
    const at = q[qi], c = at % 26, r = (at / 26) | 0;
    for (let d = 0; d < 4; d++) {
      const nc = ((c + DXS[d]) % 26 + 26) % 26, nr = r + DYS[d];
      if (!passable(grid, nc, nr)) continue;
      const k = nr * 26 + nc;
      if (dist[k] >= 0 || (blocked && blocked[k])) continue;
      if (race && race[k] >= 0 && race[k] <= dist[at] + 1 + w_margin) continue;
      dist[k] = dist[at] + 1; first[k] = at === r0 * 26 + c0 ? d : first[at];
      q.push(k);
    }
  }
  return { dist: dist, first: first };
}
/* the tile whose centre the player reaches next, where a queued turn takes */
function nextCentre(p) {
  const c = Math.floor(p.x / 12), r = Math.floor(p.y / 12), off = (p.x - (c * 12 + 6)) * DXS[p.dir] + (p.y - (r * 12 + 6)) * DYS[p.dir];
  return off > 0 ? [((c + DXS[p.dir]) % 26 + 26) % 26, r + DYS[p.dir]] : [((c % 26) + 26) % 26, r];
}
function walkerChoice(T, w) {
  const S = T.S, grid = T.grid, p = S.pac;
  if (w.wander > 0) { w.wander--; return w.dir; }
  if (w.rng.next() % 1000 < w.wanderRate) { w.wander = 6 + w.rng.next() % 20; w.dir = w.rng.next() % 4; return w.dir; }
  const at = nextCentre(p);
  if (!passable(grid, at[0], at[1])) return p.dir;
  const danger = new Uint8Array(26 * 17), race = w.smart ? new Int16Array(26 * 17).fill(-1) : null;
  S.ghosts.forEach(function (g) {
    if (g.fright || g.state === "eyes" || g.state === "enter" || g.state === "house") return;
    const gc = ((Math.floor(g.x / 12) % 26) + 26) % 26, gr = Math.floor(g.y / 12);
    if (!passable(grid, gc, gr)) return;
    const b = bfs(grid, gc, gr, null);
    for (let k = 0; k < b.dist.length; k++) {
      if (b.dist[k] >= 0 && b.dist[k] <= w.fear) danger[k] = 1;
      if (race && b.dist[k] >= 0 && (race[k] < 0 || b.dist[k] < race[k])) race[k] = b.dist[k];
    }
  });
  danger[at[1] * 26 + at[0]] = 0;
  w_margin = w.margin;
  const b = bfs(grid, at[0], at[1], race ? null : danger, race);
  let best = -1, bestD = 1e9;
  const hunt = S.frightT > 90 ? S.ghosts.filter(function (g) { return g.fright && g.state === "out"; }) : [];
  hunt.forEach(function (g) {
    const k = Math.floor(g.y / 12) * 26 + ((Math.floor(g.x / 12) % 26) + 26) % 26;
    if (b.dist[k] > 0 && b.dist[k] < bestD && b.dist[k] < 9) { bestD = b.dist[k]; best = k; }
  });
  if (best < 0) for (let k = 0; k < b.dist.length; k++) {
    const ch = grid[(k / 26) | 0][k % 26];
    if ((ch === "." || ch === "o") && b.dist[k] > 0 && b.dist[k] < bestD) { bestD = b.dist[k]; best = k; }
  }
  if (best >= 0) return b.first[best];
  /* nowhere safe: the open neighbour furthest from danger */
  const all = bfs(grid, at[0], at[1], null);
  let pick = p.dir, far = -1;
  for (let d = 0; d < 4; d++) {
    const nc = ((at[0] + DXS[d]) % 26 + 26) % 26, nr = at[1] + DYS[d];
    if (!passable(grid, nc, nr)) continue;
    const k = nr * 26 + nc, score = danger[k] ? 0 : 1 + (all.dist[k] >= 0 ? 1 : 0);
    if (score > far) { far = score; pick = d; }
  }
  return pick;
}

function makeTape(spec, seed, ticks, level) {
  const m = /^(walker|random|none|attract)(?::(\d+))?((?:,\w+)*)$/.exec(spec || "none");
  if (!m) throw new Error("sim-shoebox: tape must be none, attract, walker:N or random:N, got " + spec);
  if (m[1] === "none" || m[1] === "attract") return [];
  const flags = m[3] || "", pauses = /,pause/.test(flags), mash = /,mash/.test(flags);
  const w = { rng: makeRng((parseInt(m[2] || "1", 10) * 2654435761) >>> 0), wander: 0, dir: 1,
    wanderRate: m[1] === "random" ? 1000 : (/,(careful|smart)/.test(flags) ? 0 : (/,w(\d+)/.test(flags) ? +/,w(\d+)/.exec(flags)[1] : 15)),
    fear: /,careful/.test(flags) ? 5 : (/,f(\d+)/.test(flags) ? +/,f(\d+)/.exec(flags)[1] : 3),
    smart: /,smart/.test(flags), margin: /,bold/.test(flags) ? 0 : 1,
    wait: 30, games: 0, pauseT: 0 };
  const inst = boot({ seed: seed });
  const tape = [];
  for (let i = 0; i < ticks; i++) {
    inst.clock.tick = i;
    inst.runTimers();
    const S = inst.T.S;
    let v = 0;
    if (S.mode === "attract") {
      if (--w.wait <= 0) { v = press(KEY.start); w.wait = 40 + w.rng.next() % 80; w.games++; }
    } else if (S.mode === "play" && S.paused) {
      if (--w.pauseT <= 0) v = press(w.rng.next() & 1 ? KEY.a : KEY.start);
    } else if (S.mode === "play" || S.mode === "ready") {
      const d = walkerChoice(inst.T, w);
      v = 1 << DIRKEY[d];
      if (pauses && S.mode === "play" && w.rng.next() % 900 === 0) { v |= press(KEY.start); w.pauseT = 20 + w.rng.next() % 60; }
    }
    if (mash && w.rng.next() % 150 === 0) v |= press(w.rng.next() & 1 ? KEY.a : KEY.start);
    tape.push(v);
    feed(inst.input, v);
    const was = S.mode;
    inst.game.update();
    if (level && (was === "attract" || was === "over") && inst.T.S.mode === "ready") { inst.T.S.level = level; inst.T.buildGrid(); }
  }
  return tape;
}

module.exports = { KEYS: KEYS, KEY: KEY, Canvas: Canvas, parseColour: parseColour, blend: blend, hex: hex, boot: boot, run: run,
  feed: feed, makeTape: makeTape, player: player, seedOf: seedOf, digest: digest, slotName: slotName, fnvStep: fnvStep, writePPM: writePPM, makeRng: makeRng, MODES: MODES };

if (require.main === module) {
  const cfg = {};
  process.argv.slice(2).forEach(function (a) { const mm = /^([\w-]+)=(.*)$/.exec(a); if (mm) cfg[mm[1]] = mm[2]; });
  const ticks = cfg.ticks ? parseInt(cfg.ticks, 10) : 3600, seed = cfg.seed ? parseInt(cfg.seed, 10) >>> 0 : 1;
  const t0 = Date.now();
  const tape = makeTape(cfg.tape || "none", seed, ticks);
  const t1 = Date.now();
  const inst = boot({ seed: seed });
  const r = run(inst, ticks, tape, { dump: !!cfg.dump });
  if (cfg.dump) fs.writeFileSync(cfg.dump, r.lines.join("\n") + "\n");
  const S = inst.T.S;
  console.log("sim-shoebox: " + ticks + " ticks (tape " + (t1 - t0) + " ms, run " + (Date.now() - t1) + " ms), pixel roll " + r.pixRoll + ", state roll " + r.stateRoll);
  console.log("  ends in " + S.mode + ", level " + S.level + ", score " + S.score + ", best " + S.best + ", lives " + S.lives + ", dots left " + S.dots +
    "; " + r.effects.length + " effect ticks; " + inst.calls.length + " sound calls, " + inst.tones.length + " tones");
}
