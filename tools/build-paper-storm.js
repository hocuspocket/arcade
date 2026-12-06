// Asset tool for cartridge 02, Paper Storm.
//
//   node tools/build-paper-storm.js
//
// Reads games/paper-storm/src/** and writes games/paper-storm/assets.js for the
// emulator. With --firmware it also writes firmware/cartridges/paper-storm/assets.h
// and assets.c for the device from the same objects in the same run; that side is
// frozen while the cartridge is reworked on the web (FIRMWARE_FROZEN below). All
// of them are generated and must never be hand edited. Every number the cartridge sees is an
// integer, in 24.8 where it is fractional, and every one of them is produced here
// from a source file: the palette and its per stage scenery blocks, the sprite
// grids, the flight patterns, the enemy roster, the boss records and the four
// stage scripts.
//
// It follows tools/build-mileage.js: deterministic output, a named failure and a
// non zero exit, never a partial file, and a budget gate from ROADMAP section 4.
// Two things here do more than copy numbers. Patterns are simulated with the
// shim's own sine table (loaded from runtime/console-shim.js) using the same
// integer arithmetic the cartridge runs, so a pattern's bounds are known before
// a stage may spawn it, and the stage scripts are simulated against those
// lifetimes so the enemy pool can never overflow.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "games", "paper-storm", "src");
const OUT_JS = path.join(ROOT, "games", "paper-storm", "assets.js");
const OUT_BANKS = path.join(ROOT, "games", "paper-storm", "banks");
const SCENERY = require("./evaders-scenery/index.js");
const KIT = require("./evaders-scenery/kit.js");
const PNG = require("./evaders-scenery/png.js");
const PACK = require("./evaders-scenery/pack.js");
const OUT_FW = path.join(ROOT, "firmware", "cartridges", "paper-storm");
const LOG = path.join(__dirname, "build-paper-storm.log");

const ONE = 256;
const BUDGET = { staticData: 64 * 1024, assetsFlash: 2 * 1024 * 1024, heap: 1024 * 1024, bank: 800 * 1024 };
const SCREEN_W = 320, PLAY_TOP = 16, PLAY_BOT = 240;
const EN_POOL = 32, EN_POOL_HEADROOM = 28;
const BG_W = 320, BG_H = 480;
/* The C port is frozen from 2026-11-14: the cartridge is reworked on the web first, so this
   tool writes the emulator's files only and firmware/cartridges/paper-storm keeps the tables
   the C was last ported from. --firmware is the way back in, and it refuses until the port pass. */
const FIRMWARE_FROZEN = true;

// Shared with the cartridge: segment kinds, flags, event ops, pickup kinds.
const SEG = { LINE: 1, ARC: 2, WAVE: 3, HOLD: 4, HOME: 5, LEAVE: 6 };
const SEG_STRIDE = 8;
const SFLAG = { F: 1, V: 2, D: 4 };
const OP = { END: 0, SPAWN: 1, MIDBOSS: 2, BOSS: 3, SPEED: 4, CHECK: 5, TEXT: 6, MUSIC: 7, PALETTE: 8, GROUND: 9 };
const GROUND_POOL = 14, BAND_H = 48;
const EV_STRIDE = 10;
const EFLAG = { MIRROR: 1, BOTH: 2, Y2: 4 };
const MUSIC_SLOTS = ["title", "q1", "q2", "q3", "q4", "boss"];
// Each slot lists its files in order of preference; the first that exists is wired, else null and
// the cartridge falls back to the title track. The quarters share audio/stage.mp3 until each has its own.
const MUSIC_FILES = {
  title: ["audio/theme.mp3"],
  q1: ["audio/q1.mp3", "audio/stage.mp3"], q2: ["audio/q2.mp3", "audio/stage.mp3"], q3: ["audio/q3.mp3", "audio/stage.mp3"], q4: ["audio/q4.mp3", "audio/stage.mp3"],
  boss: ["audio/boss.mp3"]
};
const THEMES = ["london", "riverside", "coast", "snow"];

class BuildError extends Error {}
function fail(where, msg) { throw new BuildError(where + ": " + msg); }
function isInt(v) { return Number.isInteger(v); }

/* ===== THE SHIM'S ARITHMETIC ===== */
// The sine table the cartridge will use, so the simulation here is the game's, not a copy.
function loadEmu() {
  const src = fs.readFileSync(path.join(ROOT, "runtime", "console-shim.js"), "utf8");
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  if (!ctx.HOCUS || !ctx.HOCUS.emu || !ctx.HOCUS.emu.fx || !ctx.HOCUS.emu.rng) fail("shim", "runtime/console-shim.js did not expose HOCUS.emu.fx and rng");
  return ctx.HOCUS.emu;
}
function loadFx() { return loadEmu().fx; }

/* ===== HEX ===== */
const HEXB = [];
for (let i = 0; i < 256; i++) HEXB.push((i < 16 ? "0" : "") + i.toString(16));
function hex(bytes) { let s = ""; for (let i = 0; i < bytes.length; i++) s += HEXB[bytes[i] & 255]; return s; }
function hexLines(bytes, indent) {
  const h = hex(bytes);
  if (h.length <= 96) return JSON.stringify(h);
  const parts = [];
  for (let i = 0; i < h.length; i += 96) parts.push(JSON.stringify(h.slice(i, i + 96)));
  return "\n" + indent + parts.join(" +\n" + indent);
}
function ints(arr) { return "[" + Array.prototype.join.call(arr, ",") + "]"; }

/* ===== COLOUR AND PALETTE ===== */
function parseHexColour(where, key, s) {
  if (typeof s !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(s)) fail(where, "colour " + key + " must be a six digit hex string, got " + JSON.stringify(s));
  return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
}

function buildPalette(pal, enemies) {
  const W = "palette";
  const rgb = new Uint8Array(768);
  const owner = new Array(256).fill(null);
  if (!pal.bands) fail(W, "no bands block");
  const bands = pal.bands;
  ["ui", "scenery", "evaders", "player", "boss", "hero", "fx", "spare"].forEach(function (b) {
    const r = bands[b];
    if (!Array.isArray(r) || r.length !== 2 || !isInt(r[0]) || !isInt(r[1])) fail(W, "band " + b + " must be a pair of integers");
    if (r[0] > r[1] || r[0] < 0 || r[1] > 255) fail(W, "band " + b + " is out of range");
  });
  owner[0] = "reserved.transparent";
  function place(band, group, key, colour) {
    const r = bands[band];
    let at = r[0];
    while (at <= r[1] && owner[at] !== null) at++;
    if (at > r[1]) fail(W, "band " + band + " (" + r[0] + " to " + r[1] + ") is full, cannot place " + group + "." + key);
    const c = parseHexColour(W, group + "." + key, colour);
    rgb[at * 3] = c[0]; rgb[at * 3 + 1] = c[1]; rgb[at * 3 + 2] = c[2];
    owner[at] = group + "." + key;
    return at;
  }
  const out = { rgb: rgb, bands: bands, src: pal, ui: {}, player: {}, boss: {}, fx: {}, sc: {}, sceneryNames: [], sceneryOrder: [], sceneryBlocks: [], evaders: [], owner: owner };
  ["ui", "player", "boss", "fx"].forEach(function (group) {
    const block = pal[group];
    if (!block || typeof block !== "object") fail(W, "no " + group + " block");
    Object.keys(block).forEach(function (key) { out[group][key] = place(group, group, key, block[key]); });
  });
  if (out.ui.ink === undefined) fail(W, "ui.ink is required, it is the baked sprite outline");

  /* scenery: fixed slots, one colour block per stage; block 0 also fills the base table */
  const keys = pal.sceneryKeys;
  const sb = bands.scenery;
  if (!Array.isArray(keys) || !keys.length) fail(W, "sceneryKeys must list the scenery slots");
  if (keys.length > sb[1] - sb[0] + 1) fail(W, keys.length + " scenery keys do not fit the scenery band");
  const blocks = pal.scenery;
  if (!blocks || typeof blocks !== "object" || !Object.keys(blocks).length) fail(W, "scenery needs at least one colour block");
  out.sceneryNames = keys.slice();
  keys.forEach(function (k, i) { out.sc[k] = sb[0] + i; owner[sb[0] + i] = "scenery." + k; });
  Object.keys(blocks).forEach(function (bname) {
    const block = blocks[bname];
    const got = Object.keys(block);
    if (got.length !== keys.length) fail(W, "scenery block " + bname + " has " + got.length + " colours, expected " + keys.length);
    const bytes = new Uint8Array(keys.length * 3);
    keys.forEach(function (k, i) {
      if (!Object.prototype.hasOwnProperty.call(block, k)) fail(W, "scenery block " + bname + " is missing " + k);
      const c = parseHexColour(W, bname + "." + k, block[k]);
      bytes[i * 3] = c[0]; bytes[i * 3 + 1] = c[1]; bytes[i * 3 + 2] = c[2];
    });
    out.sceneryOrder.push(bname);
    out.sceneryBlocks.push(bytes);
  });
  /* the reworked quarters' blocks: the same 48 slots under the ramp names, appended after the old blocks */
  out.rs = {}; out.rampBlocks = {};
  if (pal.rampKeys) {
    const rk = pal.rampKeys;
    if (rk.length !== keys.length) fail(W, "rampKeys names " + rk.length + " slots, the scenery band has " + keys.length);
    if (rk.join(",") !== KIT.SLOTS.join(",")) fail(W, "rampKeys must be the slots of tools/evaders-scenery/kit.js, in its order");
    rk.forEach(function (k, i) { out.rs[k] = sb[0] + i; });
    Object.keys(pal.light || {}).forEach(function (bname) {
      if (blocks[bname]) fail(W, "light block " + bname + " has the name of a scenery block");
      const block = pal.light[bname];
      if (Object.keys(block).length !== rk.length) fail(W, "light block " + bname + " has " + Object.keys(block).length + " colours, expected " + rk.length);
      const bytes = new Uint8Array(rk.length * 3);
      rk.forEach(function (k, i) {
        if (!Object.prototype.hasOwnProperty.call(block, k)) fail(W, "light block " + bname + " is missing " + k);
        const c = parseHexColour(W, bname + "." + k, block[k]);
        bytes[i * 3] = c[0]; bytes[i * 3 + 1] = c[1]; bytes[i * 3 + 2] = c[2];
      });
      out.rampBlocks[bname] = true;
      out.sceneryOrder.push(bname);
      out.sceneryBlocks.push(bytes);
    });
  }
  const first = out.sceneryBlocks[0];
  for (let i = 0; i < keys.length; i++) { const at = sb[0] + i; rgb[at * 3] = first[i * 3]; rgb[at * 3 + 1] = first[i * 3 + 1]; rgb[at * 3 + 2] = first[i * 3 + 2]; }

  /* evaders: a block of slots for each scheme in enemy order; the colours come with the schemes'
     paintings (buildArt) */
  const slots = pal.evaderSlots;
  if (!isInt(slots) || slots < 1) fail(W, "evaderSlots must be a positive integer");
  const band = bands.evaders;
  enemies.forEach(function (t, i) {
    const base = band[0] + i * slots;
    if (base + slots - 1 > band[1]) fail(W, "evader " + t.key + " does not fit the evaders band at base " + base);
    for (let j = 0; j < slots; j++) owner[base + j] = "evaders." + t.key + "." + j;
    out.evaders.push({ key: t.key, base: base, slots: slots });
  });
  out.place = place; out.hero = {};
  return out;
}

/* ===== GRIDS ===== */
function gridToData(W, where, rows, w, h, resolve) {
  if (!Array.isArray(rows) || rows.length !== h) fail(W, where + " needs exactly " + h + " rows, got " + (Array.isArray(rows) ? rows.length : "none"));
  const data = new Uint8Array(w * h);
  rows.forEach(function (row, y) {
    if (typeof row !== "string" || row.length !== w) fail(W, where + " row " + y + " must be " + w + " characters, got " + (typeof row === "string" ? row.length : "none"));
    for (let x = 0; x < w; x++) {
      const ch = row.charAt(x);
      if (ch === ".") continue;
      if (y === 0 || x === 0 || y === h - 1 || x === w - 1) fail(W, where + " draws on the border at row " + y + " column " + x + ". The tool bakes a one pixel outline and the box does not grow, so leave the border clear");
      data[y * w + x] = resolve(where + " character " + JSON.stringify(ch), ch);
    }
  });
  return data;
}
function bakeOutline(data, w, h, ink) {
  const out = Uint8Array.from(data);
  const on = function (x, y) { return x >= 0 && y >= 0 && x < w && y < h && data[y * w + x] !== 0; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (on(x, y)) continue;
    if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) out[y * w + x] = ink;
  }
  return out;
}

const SPR_MAX_W = 240, SPR_MAX_H = 96;      // a painted boss or the title logo; a grid sprite is far smaller

/* ===== PAINTED ART ===== */
// The painted sprites: indexed PNGs under src/art, listed in art.json by the name the
// cartridge and src/bosses.js know them by. Each carries its own colours (index 0 clear,
// the rest in order from 1), which go into the boss band as a block the cartridge loads
// when the sprite is about to be shown, so only one painting's colours are in the bank at
// a time and every painting can spend the whole band. tools/evaders_art.py writes the PNGs.
function readArt(W, file) {
  if (!fs.existsSync(file)) fail(W, path.relative(ROOT, file) + " is missing; tools/evaders_art.py makes it from the painting");
  let img;
  try { img = PNG.decodeIndexed(fs.readFileSync(file)); } catch (e) { fail(W, path.relative(ROOT, file) + ": " + e.message); }
  let top = 0;
  for (let i = 0; i < img.idx.length; i++) if (img.idx[i] > top) top = img.idx[i];
  img.top = top;
  return img;
}
/* The drone's four frames from its one painting: level and banked, each with a short and a long
   thruster flame. Banked is the painting drawn narrower about its middle; the flames are two
   pixels wide under each nozzle, the hot colour nearest it. */
function droneFrames(spr, flames, flame, hot) {
  const w = spr.w, h = spr.h + 3;
  function frame(squeeze, len) {
    const data = new Uint8Array(w * h);
    for (let y = 0; y < spr.h; y++) for (let x = 0; x < w; x++) {
      const sx = squeeze ? Math.round((x - (w - 1) / 2) / 0.74 + (w - 1) / 2) : x;
      if (sx >= 0 && sx < w) data[y * w + x] = spr.data[y * w + sx];
    }
    flames.forEach(function (f) {
      const fx = squeeze ? Math.round((f[0] + 0.5 - (w - 1) / 2) * 0.74 + (w - 1) / 2) : f[0], fw = squeeze ? 1 : 2;
      for (let i = 0; i < len; i++) for (let k = 0; k < fw; k++) if (f[1] + i < h) data[(f[1] + i) * w + fx + k] = i < (len >> 1) ? hot : flame;
    });
    return { w: w, h: h, ax: spr.ax, ay: spr.ay, data: data };
  }
  return [frame(false, 2), frame(false, 3), frame(true, 2), frame(true, 3)];
}
function buildArt(sprites, pal, enemies) {
  const W = "art", dir = path.join(SRC, "art"), list = path.join(dir, "art.json");
  sprites.blocks = []; sprites.blockOf = {};
  if (!fs.existsSync(list)) fail(W, "src/art/art.json is missing");
  const defs = JSON.parse(fs.readFileSync(list, "utf8"));
  const ink = pal.ui.ink;
  Object.keys(defs).forEach(function (name) {
    const d = defs[name];
    if (d.prefix !== undefined) {
      /* the schemes, a painting each named after the scheme: index 1 is the ink, the rest its own colours */
      if (name !== "schemes") fail(W, name + " has a prefix; only schemes is a set");
      enemies.forEach(function (en, i) {
        const ev = pal.evaders[i], img = readArt(W, path.join(dir, d.prefix + en.key + ".png"));
        if (img.w > 32 || img.h > 32) fail(W, "scheme " + en.key + " is " + img.w + " by " + img.h + ", a scheme is at most 32 by 32");
        if (img.top - 1 > ev.slots) fail(W, "scheme " + en.key + " uses " + (img.top - 1) + " colours, a scheme has " + ev.slots);
        const data = new Uint8Array(img.w * img.h);
        for (let k = 0; k < data.length; k++) { const v = img.idx[k]; data[k] = v === 0 ? 0 : (v === 1 ? ink : ev.base + v - 2); }
        for (let k = 2; k <= img.top; k++) { const at = ev.base + k - 2; pal.rgb[at * 3] = img.pal[k * 3]; pal.rgb[at * 3 + 1] = img.pal[k * 3 + 1]; pal.rgb[at * 3 + 2] = img.pal[k * 3 + 2]; }
        const f = { w: img.w, h: img.h, ax: img.w >> 1, ay: img.h >> 1, data: data };
        sprites.evaders.push(trimFrames([f, f]));       // one picture; the cartridge bobs it on the second frame
      });
      return;
    }
    if (sprites.named[name]) fail(W, name + " is also a grid in src/sprites.js");
    const img = readArt(W, path.join(dir, d.file));
    if (img.w > SPR_MAX_W || img.h > SPR_MAX_H) fail(W, d.file + " is " + img.w + " by " + img.h + ", larger than " + SPR_MAX_W + " by " + SPR_MAX_H);
    const bandName = d.band || "boss", band = pal.bands[bandName];
    if (!band) fail(W, name + " names band " + JSON.stringify(bandName));
    const base = band[0], room = band[1] - band[0] + 1;
    const data = new Uint8Array(img.w * img.h);
    const spr = { w: img.w, h: img.h, ax: d.ax === undefined ? img.w >> 1 : d.ax, ay: d.ay === undefined ? img.h >> 1 : d.ay, data: data };
    if (bandName === "boss") {
      /* a block of its own, loaded when it is shown */
      if (img.top > room) fail(W, d.file + " uses " + img.top + " colours, the boss band holds " + room);
      for (let i = 0; i < data.length; i++) data[i] = img.idx[i] ? base + img.idx[i] - 1 : 0;
      const bytes = new Uint8Array(img.top * 3);
      for (let i = 0; i < img.top * 3; i++) bytes[i] = img.pal[3 + i];
      sprites.named[name] = trimFrames([spr]);
      sprites.blockOf[name] = sprites.blocks.length;
      sprites.blocks.push(bytes);
    } else {
      /* in the bank for good: index 1 is the ink, the rest sit in the band from its first slot */
      const named = Object.keys(pal.src[bandName] || {});
      if (img.top - 1 + named.length > room) fail(W, d.file + " uses " + (img.top - 1) + " colours and " + bandName + " names " + named.length + " more, the band holds " + room);
      for (let i = 0; i < data.length; i++) { const v = img.idx[i]; data[i] = v === 0 ? 0 : (v === 1 ? ink : base + v - 2); }
      for (let k = 2; k <= img.top; k++) { const at = base + k - 2; pal.rgb[at * 3] = img.pal[k * 3]; pal.rgb[at * 3 + 1] = img.pal[k * 3 + 1]; pal.rgb[at * 3 + 2] = img.pal[k * 3 + 2]; pal.owner[at] = bandName + "." + name + "." + (k - 2); }
      named.forEach(function (key) { pal[bandName][key] = pal.place(bandName, bandName, key, pal.src[bandName][key]); });
      if (name === "drone") {
        if (!Array.isArray(d.flames) || !d.flames.length) fail(W, "drone needs flames: where its nozzles end, [x, y] each");
        if (pal.hero.flame === undefined || pal.hero.flameHot === undefined) fail(W, "palette hero needs flame and flameHot");
        sprites.named.drone = trimFrames(droneFrames(spr, d.flames, pal.hero.flame, pal.hero.flameHot));
      } else sprites.named[name] = trimFrames([spr]);
    }
  });
  if (sprites.evaders.length !== enemies.length) fail(W, "art.json lists no schemes set");
}

/* A frame cut down to the box of what it draws, its anchor moved to match. The console's blit
   tests every pixel of a sprite's box, so an empty margin is paid for on every frame it is drawn.
   Frames of one animation are cut to their common box, so they stay the same size. Only the
   paintings are cut: a grid sprite is drawn to its box, and a grid boss's hit box is its box. */
function trimFrames(frames) {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  frames.forEach(function (f) { for (let i = 0; i < f.data.length; i++) if (f.data[i]) { const x = i % f.w, y = (i - x) / f.w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
  if (x1 < 0) return frames;
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  return frames.map(function (f) {
    if (w === f.w && h === f.h) return f;
    const data = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data[y * w + x] = f.data[(y + y0) * f.w + x + x0];
    return { w: w, h: h, ax: f.ax - x0, ay: f.ay - y0, data: data };
  });
}

const REQUIRED = { drone: 4, life: 1, wing: 2, smallShell: 1, shot: 1, notice: 1, letter: 1, pellet: 1, boom: 3, coin: 1, pickup: 4, aura: 2 };

function buildSprites(src, pal, enemies) {
  const W = "sprites";
  const ink = pal.ui.ink;
  function named(where, chars, ground) {
    return function (ctx, ch) {
      const spec = chars[ch];
      if (spec === undefined) fail(W, ctx + " is not in the chars map of " + where);
      const dot = spec.indexOf(".");
      if (dot === -1) fail(W, ctx + " names " + JSON.stringify(spec) + ", colours are group.name");
      const group = spec.slice(0, dot), key = spec.slice(dot + 1);
      if (group === "scenery") fail(W, ctx + " names a scenery colour; sprites may not, the scenery bank changes per stage");
      if (group === "rs") {
        if (!ground) fail(W, ctx + " names a scenery ramp; only a ground: true grid may, it is lit with the city");
        if (pal.rs[key] === undefined) fail(W, ctx + " names ramp slot " + JSON.stringify(key) + ", which is not one");
        return pal.rs[key];
      }
      if (!pal[group] || pal[group][key] === undefined) fail(W, ctx + " names colour " + JSON.stringify(spec) + ", which is not in the palette");
      return pal[group][key];
    };
  }
  const out = { named: {}, evaders: [], ground: [] };
  const defs = src.sprites || {};
  Object.keys(defs).forEach(function (key) {
    const d = defs[key];
    if (!isInt(d.w) || !isInt(d.h) || d.w < 4 || d.h < 4 || d.w > SPR_MAX_W || d.h > SPR_MAX_H) fail(W, key + " needs w 4 to " + SPR_MAX_W + " and h 4 to " + SPR_MAX_H);
    if (!Array.isArray(d.frames) || !d.frames.length) fail(W, key + " needs at least one frame");
    const resolve = named(key, d.chars || {}, !!d.ground);
    if (d.ground) out.ground.push(key);
    out.named[key] = d.frames.map(function (rows, i) {
      return { w: d.w, h: d.h, ax: d.ax === undefined ? d.w >> 1 : d.ax, ay: d.ay === undefined ? d.h >> 1 : d.ay,
        data: bakeOutline(gridToData(W, key + " frame " + i, rows, d.w, d.h, resolve), d.w, d.h, ink) };
    });
  });
  buildArt(out, pal, enemies);
  Object.keys(REQUIRED).forEach(function (k) {
    if (!out.named[k]) fail(W, "the cartridge needs a sprite named " + k);
    if (out.named[k].length !== REQUIRED[k]) fail(W, k + " needs " + REQUIRED[k] + " frame" + (REQUIRED[k] === 1 ? "" : "s") + ", got " + out.named[k].length);
  });
  return out;
}

/* ===== PATTERNS ===== */
// The cartridge's pathStep, as the tool runs it: one segment's closed form at clock pt.
// pathStep in game.js must match this line for line; tools/test-paper-storm.js checks
// that the bounds this produces agree with the cartridge's own function.
function segPos(s, pt, seg, fx, mir, targetX) {
  const kind = seg[0];
  let x = s.segX, y = s.segY;
  if (kind === SEG.LINE || kind === SEG.LEAVE) { x += mir * ((seg[2] * pt) >> 8); y += (seg[3] * pt) >> 8; }
  else if (kind === SEG.ARC) {
    const a = (((seg[3] << 8) + ((seg[4] * pt) >> 8)) >> 8) & 255;
    x += mir * (seg[5] + seg[2] * fx.cos(a)); y += seg[6] + seg[2] * fx.sin(a);
  } else if (kind === SEG.WAVE) {
    x += mir * ((seg[2] * pt) >> 8); y += (seg[3] * pt) >> 8;
    const w = seg[4] * fx.sin(((seg[5] * pt) >> 16) & 255);
    if (seg[6] === 0) x += mir * w; else y += w;
  } else if (kind === SEG.HOME) {
    const dx = targetX - s.x, sx = seg[2];
    x = s.x + (dx > sx ? sx : (dx < -sx ? -sx : dx)); y = s.y + seg[3];
  }
  return [x, y];
}

function buildPatterns(src, fx) {
  const W = "patterns";
  const defs = src.patterns;
  if (!defs || typeof defs !== "object" || !Object.keys(defs).length) fail(W, "patterns must be a non empty object");
  const names = Object.keys(defs);
  const segsFlat = [], off = [], len = [], bounds = [], life = [], side = [], homes = [];
  names.forEach(function (name) {
    const d = defs[name];
    if (!Array.isArray(d.segs) || !d.segs.length) fail(W, name + " needs a segs list");
    off.push(segsFlat.length / SEG_STRIDE);
    const compiled = [];
    d.segs.forEach(function (src, i) {
      const where = name + " segment " + i;
      if (!Array.isArray(src)) fail(W, where + " must be an array");
      let flags = 0;
      const parts = src.slice();
      if (typeof parts[parts.length - 1] === "string" && parts.length > 1 && typeof parts[0] === "string" && parts.length > 2 && /^[FVD]*$/.test(parts[parts.length - 1])) {
        const f = parts.pop();
        for (let k = 0; k < f.length; k++) flags |= SFLAG[f.charAt(k)];
      }
      const kind = parts[0];
      for (let k = 1; k < parts.length; k++) if (!isInt(parts[k])) fail(W, where + " argument " + k + " must be an integer");
      const seg = [0, 0, 0, 0, 0, 0, 0, flags];
      const isLast = i === d.segs.length - 1;
      if (kind === "line" || kind === "leave") {
        if (parts.length !== 4) fail(W, where + " " + kind + " takes dx, dy, ticks");
        const dx = parts[1], dy = parts[2], t = parts[3];
        if (t < 1 || t > 600) fail(W, where + " ticks must be 1 to 600");
        seg[0] = kind === "line" ? SEG.LINE : SEG.LEAVE; seg[1] = t;
        seg[2] = Math.round(dx * ONE / t); seg[3] = Math.round(dy * ONE / t);
        if (kind === "leave" && dx === 0 && dy === 0) fail(W, where + " a leave must move");
        if (kind === "leave" && !isLast) fail(W, where + " leave must be the last segment");
      } else if (kind === "arc") {
        if (parts.length !== 5) fail(W, where + " arc takes r, a0, sweep, ticks");
        const r = parts[1], a0 = parts[2], sweep = parts[3], t = parts[4];
        if (r < 8 || r > 96) fail(W, where + " radius must be 8 to 96 px");
        if (a0 < 0 || a0 > 255) fail(W, where + " a0 must be 0 to 255");
        if (sweep === 0 || sweep < -512 || sweep > 512) fail(W, where + " sweep must be within two turns and not zero");
        if (t < 1 || t > 600) fail(W, where + " ticks must be 1 to 600");
        seg[0] = SEG.ARC; seg[1] = t; seg[2] = r; seg[3] = a0; seg[4] = Math.round(sweep * ONE / t);
        seg[5] = -r * fx.cos(a0); seg[6] = -r * fx.sin(a0);
      } else if (kind === "wave") {
        if (parts.length !== 7) fail(W, where + " wave takes dx, dy, ticks, amp, sweep, axis");
        const dx = parts[1], dy = parts[2], t = parts[3], amp = parts[4], sweep = parts[5], axis = parts[6];
        if (t < 1 || t > 600) fail(W, where + " ticks must be 1 to 600");
        if (amp < 1 || amp > 150) fail(W, where + " amp must be 1 to 150 px");
        if (axis !== 0 && axis !== 1) fail(W, where + " axis is 0 for x or 1 for y");
        seg[0] = SEG.WAVE; seg[1] = t; seg[2] = Math.round(dx * ONE / t); seg[3] = Math.round(dy * ONE / t);
        seg[4] = amp; seg[5] = Math.round(sweep * ONE / t); seg[6] = axis;
      } else if (kind === "hold") {
        if (parts.length !== 2) fail(W, where + " hold takes ticks");
        if (parts[1] < 1 || parts[1] > 600) fail(W, where + " ticks must be 1 to 600");
        seg[0] = SEG.HOLD; seg[1] = parts[1];
      } else if (kind === "home") {
        if (parts.length !== 4) fail(W, where + " home takes ticks, sx, vy");
        if (parts[1] < 1 || parts[1] > 900) fail(W, where + " ticks must be 1 to 900");
        if (parts[2] < 1 || parts[2] > 1024 || parts[3] < 0 || parts[3] > 1024) fail(W, where + " sx must be 1 to 1024 and vy 0 to 1024, both 24.8");
        seg[0] = SEG.HOME; seg[1] = parts[1]; seg[2] = parts[2]; seg[3] = parts[3];
      } else fail(W, where + " has unknown kind " + JSON.stringify(kind));
      compiled.push(seg);
    });
    if (compiled[compiled.length - 1][0] !== SEG.LEAVE) fail(W, name + " must end with a leave, or it would hold a pool slot forever");
    /* simulate at speed 256 from (160, 4): bounds over everything but the leave, and the life in ticks */
    const st = { x: 160 * ONE, y: 4 * ONE, segX: 160 * ONE, segY: 4 * ONE };
    let minX = 0, maxX = 0, minY = 0, maxY = 0, ticks = 0, homing = false;
    for (let i = 0; i < compiled.length; i++) {
      const seg = compiled[i];
      if (seg[0] === SEG.HOME) homing = true;
      let pt = 0, guard = 0;
      for (;;) {
        pt += ONE; ticks++;
        const p = segPos(st, pt, seg, fx, 1, 160 * ONE);
        st.x = p[0]; st.y = p[1];
        const px = (st.x >> 8) - 160, py = (st.y >> 8) - 4;
        if (seg[0] === SEG.LEAVE) {
          if ((st.x >> 8) < -24 || (st.x >> 8) > SCREEN_W + 24 || (st.y >> 8) < -8 || (st.y >> 8) > PLAY_BOT + 16) break;
          if (++guard > 600) fail(W, name + " leave never left the screen from the middle; make it faster or longer");
          continue;
        }
        if (seg[0] !== SEG.HOME) { if (px < minX) minX = px; if (px > maxX) maxX = px; }
        if (py < minY) minY = py; if (py > maxY) maxY = py;
        if (pt >= (seg[1] << 8)) { st.segX = st.x; st.segY = st.y; break; }
      }
    }
    if (maxY > PLAY_BOT + 40) fail(W, name + " dives " + maxY + " px below its entry, off the bottom of the screen before its leave");
    compiled.forEach(function (seg) { for (let k = 0; k < SEG_STRIDE; k++) segsFlat.push(seg[k] | 0); });
    len.push(compiled.length);
    bounds.push(minX, maxX, minY, maxY);
    life.push(ticks);
    side.push(d.side ? 1 : 0);
    homes.push(homing ? 1 : 0);
  });
  return { names: names, segs: segsFlat, off: off, len: len, bounds: bounds, life: life, side: side, homes: homes, count: names.length };
}

/* ===== ENEMIES ===== */
function buildEnemies(src, sprites) {
  const W = "enemies";
  const list = src.enemies;
  if (!Array.isArray(list) || list.length < 1) fail(W, "enemies must be a non empty array");
  const seen = {};
  return list.map(function (e, i) {
    const where = "enemy " + (e.key || i);
    if (typeof e.key !== "string" || typeof e.name !== "string") fail(W, where + " needs key and name");
    if (seen[e.key]) fail(W, where + " is listed twice"); seen[e.key] = true;
    if (e.name.length > 14) fail(W, where + " name is longer than 14 characters");
    if (!isInt(e.points) || e.points < 1) fail(W, where + " points must be a positive integer");
    if (!isInt(e.hp) || e.hp < 1) fail(W, where + " hp must be at least 1");
    if (!isInt(e.speed) || e.speed < 64 || e.speed > 1024) fail(W, where + " speed must be 64 to 1024 (24.8)");
    if (!e.shot || !isInt(e.shot.kind) || e.shot.kind < 0 || e.shot.kind > 3) fail(W, where + " shot.kind must be 0 to 3");
    ["every", "speed", "n"].forEach(function (f) { if (!isInt(e.shot[f]) || e.shot[f] < 0) fail(W, where + " shot." + f + " must be a non negative integer"); });
    if (e.shot.kind > 0 && e.shot.every < 1) fail(W, where + " a firing type needs shot.every");
    if (e.shot.kind === 3 && e.shot.n < 2) fail(W, where + " a fan needs at least two pellets");
    if (!isInt(e.contact) || e.contact < 1) fail(W, where + " contact must be a positive integer");
    if (!e.drop || !isInt(e.drop.chance) || e.drop.chance < 0 || e.drop.chance > 256) fail(W, where + " drop.chance must be 0 to 256");
    const wts = e.drop.weights;
    if (!Array.isArray(wts) || wts.length !== 4 || !wts.every(function (v) { return isInt(v) && v >= 0; })) fail(W, where + " drop.weights must be four non negative integers");
    const sum = wts.reduce(function (a, b) { return a + b; }, 0);
    if (e.drop.chance > 0 && sum !== 16) fail(W, where + " drop weights must sum to 16, got " + sum);
    if (e.drop.chance === 0 && sum !== 0) fail(W, where + " has weights but no drop chance");
    if (e.capturable !== 0 && e.capturable !== 1) fail(W, where + " capturable must be 0 or 1");
    return { key: e.key, name: e.name, points: e.points, hp: e.hp, speed: e.speed, shotKind: e.shot.kind, shotEvery: e.shot.every, shotSpeed: e.shot.speed, shotN: e.shot.n,
      contact: e.contact, dropChance: e.drop.chance, drop: wts.slice(), capturable: e.capturable };
  });
}

/* ===== BOSSES ===== */
const BOSS_INTS = ["hp", "points", "y", "move", "sweepMin", "sweepMax", "speed", "bobAmp", "bobPeriod", "openEvery", "openFor", "steel", "weakY0", "weakY1",
  "fireKind", "fireEvery", "fireN", "fireSpeed", "fireOpen", "spawnEvery", "spawnCount", "shells", "shellEvery", "lift", "lowY", "contact", "phase2Bonus", "landY"];
function buildBosses(src, sprites, enemies, patterns) {
  const W = "bosses";
  const defs = src.bosses;
  if (!defs || typeof defs !== "object" || !Object.keys(defs).length) fail(W, "bosses must be a non empty object");
  const keys = Object.keys(defs);
  const ekeys = enemies.map(function (e) { return e.key; });
  return keys.map(function (k) {
    const b = defs[k], where = "boss " + k;
    if (typeof b.name !== "string" || b.name.length > 22) fail(W, where + " needs a name of at most 22 characters");
    if (typeof b.spr !== "string" || !sprites.named[b.spr]) fail(W, where + " names sprite " + JSON.stringify(b.spr) + ", not in src/sprites.js");
    const spr = sprites.named[b.spr][0];
    const painted = sprites.blockOf[b.spr] !== undefined;
    if (!painted && sprites.named[b.spr].length !== 2) fail(W, where + " sprite " + b.spr + " needs exactly two frames");
    ["hw", "hh"].forEach(function (f) { if (b[f] !== undefined && (!isInt(b[f]) || b[f] < 4 || b[f] > 80)) fail(W, where + " " + f + " must be 4 to 80"); });
    if (painted && (b.hw === undefined || b.hh === undefined)) fail(W, where + " is painted, so it must say its hit box: hw and hh, half its hull in pixels");
    BOSS_INTS.forEach(function (f) { if (!isInt(b[f])) fail(W, where + " field " + f + " must be an integer"); });
    if (b.hp < 1) fail(W, where + " needs hp");
    if (b.move < 0 || b.move > 4) fail(W, where + " move must be 0 to 4");
    if (b.sweepMin >= b.sweepMax) fail(W, where + " sweepMin must be below sweepMax");
    if (b.move !== 2 && (b.sweepMin < 0 || b.sweepMax > SCREEN_W)) fail(W, where + " sweeps outside the screen");
    const hh = b.hh === undefined ? spr.h >> 1 : b.hh, hw = b.hw === undefined ? spr.w >> 1 : b.hw;
    if (b.steel & 2) { if (b.weakY0 < 0 || b.weakY1 >= hh * 2 || b.weakY0 > b.weakY1) fail(W, where + " weak rows must lie inside the hit box"); }
    if (b.fireKind < 0 || b.fireKind > 3) fail(W, where + " fireKind must be 0 to 3");
    if (b.fireKind === 3 && b.fireN < 2) fail(W, where + " a fan needs at least two pellets");
    const spawnType = b.spawnType ? ekeys.indexOf(b.spawnType) : -1;
    if (b.spawnType && spawnType < 0) fail(W, where + " spawnType " + JSON.stringify(b.spawnType) + " is not an enemy");
    const spawnPat = b.spawnPat ? patterns.names.indexOf(b.spawnPat) : -1;
    if (b.spawnPat && spawnPat < 0) fail(W, where + " spawnPat " + JSON.stringify(b.spawnPat) + " is not a pattern");
    if (b.spawnEvery > 0 && (spawnType < 0 || spawnPat < 0 || b.spawnCount < 1)) fail(W, where + " spawns but names no type, pattern or count");
    const phase2 = b.phase2 ? keys.indexOf(b.phase2) : -1;
    if (b.phase2 && phase2 < 0) fail(W, where + " phase2 " + JSON.stringify(b.phase2) + " is not a boss");
    if (b.phase2 && defs[b.phase2].phase2) fail(W, where + " phase2 chains further; two phases is the limit");
    if (b.landY < 100 || b.landY > 220) fail(W, where + " landY must be 100 to 220");
    const out = { key: k, name: b.name, spr: b.spr };
    BOSS_INTS.forEach(function (f) { out[f] = b[f]; });
    out.spawnType = spawnType; out.spawnPat = spawnPat; out.phase2 = phase2;
    /* hw and hh are the box a shot must land in and the drone must stay out of; vh is half the picture, for the bar above it */
    out.hw = hw; out.hh = hh; out.vh = spr.h >> 1; out.pal = painted ? sprites.blockOf[b.spr] : -1;
    if (b.arena !== undefined && (!isInt(b.arena) || b.arena < 0 || b.arena > 8)) fail(W, where + " arena must be 0 to 8 bands");
    out.arena = b.arena || 0;
    if (b.rotor !== undefined && (!isInt(b.rotor) || b.rotor < 0 || b.rotor > 60)) fail(W, where + " rotor must be 0 to 60 px");
    out.rotor = b.rotor || 0;
    if (b.faces !== undefined && b.faces !== 0 && b.faces !== 1) fail(W, where + " faces must be 0 or 1");
    if (b.faces && b.move !== 2) fail(W, where + " faces: only a boss that flies across the screen (move 2) turns to face its way");
    out.faces = b.faces || 0;
    if (b.flame !== undefined && (!isInt(b.flame) || b.flame < 0 || b.flame > 32)) fail(W, where + " flame must be 0 to 32 px");
    out.flame = b.flame || 0;
    return out;
  });
}

/* ===== STAGES ===== */
/* ===== GROUND TARGETS ===== */
function buildGrounds(src, sprites) {
  const W = "grounds";
  const list = src.grounds;
  if (!Array.isArray(list) || !list.length) fail(W, "grounds must be a non empty list");
  return list.map(function (g, i) {
    const where = "ground " + (g.key || i);
    if (typeof g.key !== "string" || typeof g.name !== "string" || g.name.length > 14) fail(W, where + " needs a key and a name of at most 14 characters");
    if (!sprites.named[g.spr] || sprites.ground.indexOf(g.spr) < 0) fail(W, where + " sprite " + JSON.stringify(g.spr) + " is not a ground: true grid in src/sprites.js");
    ["hp", "points", "hw", "hh", "fireEvery", "speed", "drop"].forEach(function (f) { if (!isInt(g[f]) || g[f] < 0) fail(W, where + " field " + f + " must be a non negative integer"); });
    if (g.hp < 1 || g.hp > 12) fail(W, where + " hp must be 1 to 12");
    if (g.hw < 3 || g.hh < 3 || g.hw > 20 || g.hh > 20) fail(W, where + " box must be 3 to 20 each way");
    if (g.speed > 192) fail(W, where + " drives faster than the slowest quarter scrolls");
    if (g.fan !== undefined && (!isInt(g.fan) || g.fan < 0 || g.fan > 5 || g.fan === 1)) fail(W, where + " fan must be 0 or 2 to 5 pellets");
    if (g.fan && !g.fireEvery) fail(W, where + " has a fan but never fires");
    return { key: g.key, name: g.name, spr: g.spr, hp: g.hp, points: g.points, hw: g.hw, hh: g.hh, fireEvery: g.fireEvery, speed: g.speed, drop: g.drop ? 1 : 0, fan: g.fan || 0 };
  });
}

/* A stage's light. light is a list of { at, block } keyframes in dist order, the scenery
   colours blended between them as the stage scrolls; without one the stage keeps its scenery
   block (and may still swap it with palette events). cycles are slots whose colour steps
   through a list every so many ticks: { slot, every, colours }. shadow is where a flyer's
   shadow falls on the ground, [dx, dy] in pixels, or absent for no shadows (night). */
function buildLight(W, where, s, pal) {
  const order = pal.sceneryOrder, ramps = !!pal.rampBlocks[s.scenery];
  const keys = [];
  (s.light || []).forEach(function (kf, i) {
    const w = where + " light " + i;
    if (!isInt(kf.at) || kf.at < 0 || kf.at > s.lengthPx) fail(W, w + " at must be 0 to lengthPx");
    if (i === 0 && kf.at !== 0) fail(W, w + " the first keyframe is at 0");
    if (i > 0 && kf.at <= s.light[i - 1].at) fail(W, w + " keyframes must be in rising dist order");
    const bi = order.indexOf(kf.block);
    if (bi < 0) fail(W, w + " block " + JSON.stringify(kf.block) + " is not a colour block");
    if (!!pal.rampBlocks[kf.block] !== ramps) fail(W, w + " mixes the old scenery slots with the ramps");
    keys.push(kf.at, bi);
  });
  if (keys.length && keys[1] !== order.indexOf(s.scenery)) fail(W, where + " light must start on the stage's scenery block");
  const cyc = [];
  (s.cycles || []).forEach(function (cy, i) {
    const w = where + " cycle " + i, names = ramps ? pal.rs : pal.sc;
    if (names[cy.slot] === undefined) fail(W, w + " slot " + JSON.stringify(cy.slot) + " is not a scenery slot of this stage");
    if (!isInt(cy.every) || cy.every < 2 || cy.every > 600) fail(W, w + " every must be 2 to 600 ticks");
    if (!Array.isArray(cy.colours) || cy.colours.length < 2 || cy.colours.length > 8) fail(W, w + " needs 2 to 8 colours");
    const bytes = [];
    cy.colours.forEach(function (c) { const v = parseHexColour(W, w, c); bytes.push(v[0], v[1], v[2]); });
    cyc.push({ slot: names[cy.slot], every: cy.every, n: cy.colours.length, rgb: bytes });
  });
  let sdx = 0, sdy = 0, son = 0;
  if (s.shadow !== undefined) {
    if (!Array.isArray(s.shadow) || s.shadow.length !== 2 || !isInt(s.shadow[0]) || !isInt(s.shadow[1]) || Math.abs(s.shadow[0]) > 40 || Math.abs(s.shadow[1]) > 40) fail(W, where + " shadow must be [dx, dy], each within 40");
    sdx = s.shadow[0]; sdy = s.shadow[1]; son = 1;
  }
  return { ramps: ramps ? 1 : 0, light: keys, cycles: cyc, shadowOn: son, shadowDx: sdx, shadowDy: sdy };
}

function buildStages(src, patterns, enemies, bosses, sceneryOrder, pal, grounds) {
  const gkeys = grounds.map(function (g) { return g.key; });
  const W = "stages";
  if (!Array.isArray(src.stages) || src.stages.length !== 4) fail(W, "exactly four stages, got " + (src.stages ? src.stages.length : 0));
  if (!Array.isArray(src.ranks) || src.ranks.length !== 4) fail(W, "ranks must have four bands");
  for (let i = 1; i < 4; i++) if (src.ranks[i].min >= src.ranks[i - 1].min) fail(W, "ranks must descend");
  if (src.ranks[3].min !== 0) fail(W, "the last rank must start at 0");
  const ekeys = enemies.map(function (e) { return e.key; });
  const bkeys = bosses.map(function (b) { return b.key; });
  const texts = [];
  let totalEnemies = 0, peakAll = 0;
  const stages = src.stages.map(function (s, si) {
    const where = "stage " + (si + 1);
    if (typeof s.name !== "string" || typeof s.quarter !== "string") fail(W, where + " needs name and quarter");
    if (!isInt(s.lengthPx) || s.lengthPx < 1200) fail(W, where + " lengthPx must be at least 1200");
    if (!isInt(s.baseSpeed) || s.baseSpeed < 64 || s.baseSpeed > 640) fail(W, where + " baseSpeed must be 64 to 640 (24.8)");
    const scenery = sceneryOrder.indexOf(s.scenery);
    if (scenery < 0) fail(W, where + " scenery " + JSON.stringify(s.scenery) + " is not a colour block");
    const theme = THEMES.indexOf(s.theme);
    if (theme < 0) fail(W, where + " theme must be one of " + THEMES.join(", "));
    if (si > 0 && s.baseSpeed < src.stages[si - 1].baseSpeed) fail(W, where + " is slower than the stage before it");
    if (!Array.isArray(s.events) || s.events.length < 3) fail(W, where + " needs events");
    const flat = [];
    let lastAt = -1, sawCheck0 = false, sawMid = false, sawBoss = false, spawnEvents = 0, stageEnemies = 0;
    const alive = [];   // [startTick, endTick] per enemy, for the concurrency check
    const onGround = [];   // [enterDist, leaveDist] per ground target
    const zones = [];      // [from, to] of each boss arena, where no event may fall
    let speed = s.baseSpeed, tickAt = 0, distAt = 0;
    s.events.forEach(function (e, ei) {
      const ew = where + " event " + ei;
      if (!isInt(e.at) || e.at < 0) fail(W, ew + " needs an integer at");
      if (e.at < lastAt) fail(W, ew + " is out of order (at " + e.at + " after " + lastAt + ")");
      if (sawBoss) fail(W, ew + " comes after the boss");
      /* the clock: ticks to reach this dist at the current speed */
      tickAt += Math.floor(((e.at - distAt) * ONE) / speed); distAt = e.at;
      lastAt = e.at;
      const row = [e.at, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      zones.forEach(function (z) { if (e.at > z[0] && e.at <= z[1]) fail(W, ew + " at " + e.at + " falls in a boss arena, " + z[0] + " to " + z[1] + ": that stretch repeats under the boss and the script holds through it"); });
      if (e.ground !== undefined) {
        const gi = gkeys.indexOf(e.ground);
        if (gi < 0) fail(W, ew + " ground " + JSON.stringify(e.ground) + " is not in src/grounds.js");
        if (!pal.rampBlocks[s.scenery]) fail(W, ew + " places a ground target in a quarter that is not painted in ramps yet");
        const count = e.count === undefined ? 1 : e.count, dx = e.dx === undefined ? 0 : e.dx, dy = e.dy === undefined ? 0 : e.dy;
        if (!isInt(count) || count < 1 || count > 6) fail(W, ew + " count must be 1 to 6");
        if (!isInt(dx) || !isInt(dy) || dx < 0 || dy < 0 || dx > 64 || dy > 64) fail(W, ew + " dx and dy must be 0 to 64");
        if (count > 1 && dx === 0 && dy === 0) fail(W, ew + " has " + count + " targets on one spot; give it dx or dy");
        const g = grounds[gi];
        if (!isInt(e.x) || e.x - g.hw < 2 || e.x + (count - 1) * dx + g.hw > SCREEN_W - 2) fail(W, ew + " runs off the side of the screen");
        for (let i = 0; i < count; i++) {
          const enter = e.at + i * dy, cross = 224 + 2 * g.hh + 8;
          onGround.push([enter, enter + Math.ceil(cross * speed / (speed - g.speed))]);
        }
        row[1] = OP.GROUND; row[2] = gi; row[3] = e.x; row[4] = count; row[5] = dx; row[6] = dy;
      } else if (e.spawn !== undefined) {
        const pat = patterns.names.indexOf(e.spawn);
        if (pat < 0) fail(W, ew + " pattern " + JSON.stringify(e.spawn) + " does not exist");
        const type = ekeys.indexOf(e.type);
        if (type < 0) fail(W, ew + " type " + JSON.stringify(e.type) + " is not an enemy");
        if (!isInt(e.count) || e.count < 1 || e.count > 12) fail(W, ew + " count must be 1 to 12");
        if (!isInt(e.spacing) || e.spacing < 0) fail(W, ew + " spacing must be a non negative tick count");
        const spread = e.spread === undefined ? 0 : e.spread;
        if (!isInt(spread) || spread < 0 || spread > 160) fail(W, ew + " spread must be 0 to 160 px");
        if (e.count > 1 && e.spacing === 0 && spread === 0) fail(W, ew + " spawns " + e.count + " on top of each other; give it spacing or spread");
        if (!isInt(e.ex)) fail(W, ew + " needs an integer ex");
        const isSide = patterns.side[pat] === 1;
        if (isSide && !isInt(e.ey)) fail(W, ew + " uses side pattern " + e.spawn + " and needs an ey");
        if (!isSide && e.ey !== undefined) fail(W, ew + " sets ey on a pattern that enters from the top");
        if (isSide && (e.ey < PLAY_TOP + 8 || e.ey > 200)) fail(W, ew + " ey must be " + (PLAY_TOP + 8) + " to 200");
        const b = patterns.bounds, bx0 = b[pat * 4], bx1 = b[pat * 4 + 1];
        for (let i = 0; i < e.count; i++) {
          const ox = spread ? ((spread * (2 * i - e.count + 1)) >> 1) : 0;
          const exi = e.ex + ox;
          if (isSide) { if (e.ex > 0) fail(W, ew + " side entries start off screen: ex should be negative (the mirror enters from the right)"); }
          else if (patterns.homes[pat] === 1) { if (exi < 16 || exi > SCREEN_W - 16) fail(W, ew + " member " + i + " enters at x " + exi + ", a homing pattern needs 16 to 304"); }
          else if (exi + bx0 < 8 || exi + bx1 > SCREEN_W - 8) fail(W, ew + " member " + i + " at x " + exi + " leaves the screen: pattern " + e.spawn + " spans " + bx0 + " to " + bx1 + " around its entry");
        }
        let flags = 0;
        if (e.mirror) flags |= EFLAG.MIRROR;
        if (e.both) flags |= EFLAG.BOTH;
        if (e.year2) flags |= EFLAG.Y2;
        row[1] = OP.SPAWN; row[2] = pat; row[3] = type; row[4] = e.count; row[5] = e.spacing; row[6] = e.ex; row[7] = isSide ? e.ey : -1; row[8] = spread; row[9] = flags;
        const each = e.both ? 2 : 1;
        const lifeT = Math.floor((patterns.life[pat] * ONE) / enemies[type].speed) + 8;
        for (let i = 0; i < e.count; i++) for (let m = 0; m < each; m++) { const t0 = tickAt + i * e.spacing; alive.push([t0, t0 + lifeT]); }
        spawnEvents++; stageEnemies += e.count * each;
      } else if (e.midboss !== undefined) {
        const bi = bkeys.indexOf(e.midboss);
        if (bi < 0) fail(W, ew + " midboss " + JSON.stringify(e.midboss) + " is not a boss");
        if (sawMid) fail(W, ew + " is a second mid-boss");
        sawMid = true; row[1] = OP.MIDBOSS; row[2] = bi;
        if (bosses[bi].arena) {
          if (e.at % BAND_H) fail(W, ew + " " + e.midboss + " has an arena, so it must arrive on a multiple of " + BAND_H + ", not at " + e.at);
          zones.push([e.at, e.at + bosses[bi].arena * BAND_H]);
        }
      } else if (e.boss !== undefined) {
        const bi = bkeys.indexOf(e.boss);
        if (bi < 0) fail(W, ew + " boss " + JSON.stringify(e.boss) + " is not a boss");
        if (e.at !== s.lengthPx) fail(W, ew + " the boss must arrive at lengthPx (" + s.lengthPx + "), it is at " + e.at);
        sawBoss = true; row[1] = OP.BOSS; row[2] = bi;
        if (bosses[bi].arena) fail(W, ew + " " + e.boss + " has an arena; an end boss holds the scroll, the quarter's picture ends where it arrives");
      } else if (e.speed !== undefined) {
        if (!isInt(e.speed) || e.speed < 64 || e.speed > 640) fail(W, ew + " speed must be 64 to 640");
        speed = e.speed; row[1] = OP.SPEED; row[2] = e.speed;
      } else if (e.check !== undefined) {
        if (e.check !== true) fail(W, ew + " check is a flag");
        if (e.at === 0) sawCheck0 = true;
        row[1] = OP.CHECK;
      } else if (e.text !== undefined) {
        if (typeof e.text !== "string" || !e.text.length || e.text.length > 26) fail(W, ew + " text must be 1 to 26 characters");
        let ti = texts.indexOf(e.text); if (ti < 0) { ti = texts.length; texts.push(e.text); }
        row[1] = OP.TEXT; row[2] = ti;
      } else if (e.music !== undefined) {
        const mi = MUSIC_SLOTS.indexOf(e.music);
        if (mi < 0) fail(W, ew + " music slot must be one of " + MUSIC_SLOTS.join(", "));
        row[1] = OP.MUSIC; row[2] = mi;
      } else if (e.palette !== undefined) {
        const pi = sceneryOrder.indexOf(e.palette);
        if (pi < 0) fail(W, ew + " palette " + JSON.stringify(e.palette) + " is not a colour block");
        row[1] = OP.PALETTE; row[2] = pi;
      } else fail(W, ew + " is not a spawn, ground, midboss, boss, speed, check, text, music or palette event");
      for (let k = 0; k < EV_STRIDE; k++) flat.push(row[k] | 0);
    });
    if (!sawCheck0) fail(W, where + " needs a check at 0");
    if (!sawMid) fail(W, where + " has no mid-boss");
    if (!sawBoss) fail(W, where + " has no boss");
    for (let k = 0; k < EV_STRIDE; k++) flat.push(0);   // END
    /* peak concurrency: sweep the intervals */
    const marks = [];
    alive.forEach(function (iv) { marks.push([iv[0], 1], [iv[1], -1]); });
    marks.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    let cur = 0, peak = 0;
    marks.forEach(function (m) { cur += m[1]; if (cur > peak) peak = cur; });
    if (peak > EN_POOL_HEADROOM) fail(W, where + " can have " + peak + " enemies alive at once; the pool holds " + EN_POOL + " and the limit is " + EN_POOL_HEADROOM);
    if (peak > peakAll) peakAll = peak;
    totalEnemies += stageEnemies;
    /* ground targets: how many can be on the ground at once */
    const gm = [];
    onGround.forEach(function (iv) { gm.push([iv[0], 1], [iv[1], -1]); });
    gm.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    let gc = 0, gpeak = 0;
    gm.forEach(function (m) { gc += m[1]; if (gc > gpeak) gpeak = gc; });
    if (gpeak > GROUND_POOL) fail(W, where + " can have " + gpeak + " ground targets out at once; the pool holds " + GROUND_POOL);
    const lt = buildLight(W, where, s, pal);
    return { name: s.name, quarter: s.quarter, lengthPx: s.lengthPx, baseSpeed: s.baseSpeed, scenery: scenery, theme: theme,
      evCount: s.events.length, events: flat, spawnEvents: spawnEvents, enemies: stageEnemies, peak: peak, grounds: onGround.length, groundPeak: gpeak,
      ramps: lt.ramps, light: lt.light, cycles: lt.cycles, shadowOn: lt.shadowOn, shadowDx: lt.shadowDx, shadowDy: lt.shadowDy };
  });
  return { stages: stages, ranks: src.ranks, texts: texts, totalEnemies: totalEnemies, peak: peakAll };
}

/* ===== SHADE ===== */
// What gfx.shade needs. A table a stage: dark sends each scenery colour to the colour it
// has in shadow, lite to the colour it has under a flash. A quarter painted in ramps
// steps down or up its ramp, which holds whatever hour is loaded; an old quarter takes
// the nearest colour of its own block to a darkened or brightened copy. Every index
// outside the scenery band maps to itself. And the masks: sprites that are all tag and
// no colour, tag 1 (dark) for shadows and tag 2 (lite) for the glow of a blast. A shadow
// is an oval, never the flyer's own outline: the oval is a quarter of the pixels, and
// the console tests every one of them on every frame.
function buildShade(st, pal) {
  const base = pal.sc[pal.sceneryNames[0]], n = pal.sceneryNames.length;
  function ident() { const t = new Uint8Array(256); for (let i = 0; i < 256; i++) t[i] = i; return t; }
  const UP = new Uint8Array(n);
  for (let i = 0; i < n; i++) UP[i] = i;
  Object.keys(KIT.RAMPS).forEach(function (k) { const b = KIT.RAMPS[k][0], c = KIT.RAMPS[k][1]; for (let i = 0; i < c; i++) UP[b + i] = b + Math.min(c - 1, i + 1); });
  UP[KIT.S.dark] = KIT.S.slate1; UP[KIT.S.glass] = KIT.S.lit; UP[KIT.S.red] = KIT.S.brick3; UP[KIT.S.blue] = KIT.S.slate3;
  const dark = [], lite = [];
  st.stages.forEach(function (stage) {
    const d = ident(), l = ident();
    if (stage.ramps) { for (let i = 0; i < n; i++) { d[base + i] = base + KIT.SHADOW[i]; l[base + i] = base + UP[i]; } }
    else {
      const blk = pal.sceneryBlocks[stage.scenery];
      const lum = function (i) { return blk[i * 3] * 3 + blk[i * 3 + 1] * 6 + blk[i * 3 + 2]; };
      const near = function (i, f, sign) {
        const r = blk[i * 3] * f, g = blk[i * 3 + 1] * f, b = Math.min(255, blk[i * 3 + 2] * (sign < 0 ? f + 0.08 : f));
        let best = i, bd = Infinity;
        for (let j = 0; j < n; j++) {
          if (sign < 0 ? lum(j) > lum(i) : lum(j) < lum(i)) continue;
          const dr = blk[j * 3] - r, dg = blk[j * 3 + 1] - g, db = blk[j * 3 + 2] - b, dd = dr * dr * 3 + dg * dg * 6 + db * db;
          if (dd < bd) { bd = dd; best = j; }
        }
        return best;
      };
      for (let i = 0; i < n; i++) { d[base + i] = base + near(i, 0.62, -1); l[base + i] = base + near(i, 1.45, 1); }
    }
    dark.push(d); lite.push(l);
  });
  function oval(w, h, tag) {
    const data = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + 0.5 - w / 2) / (w / 2), v = (y + 0.5 - h / 2) / (h / 2); if (u * u + v * v <= 1) data[y * w + x] = tag; }
    return { w: w, h: h, ax: w >> 1, ay: h >> 1, data: data };
  }
  /* a blast's glow: solid at the heart, a checker toward the rim, so it thins out */
  function glow(r) {
    const w = r * 2 + 1, data = new Uint8Array(w * w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const dx = x - r, dy = y - r, a = Math.sqrt(dx * dx + dy * dy) / r; if (a <= 0.6 || (a <= 1 && ((x + y) & 1) === 0)) data[y * w + x] = 0x80; }
    return { w: w, h: w, ax: r, ay: r, data: data };
  }
  return { dark: dark, lite: lite, ovals: [oval(10, 5, 0x40), oval(14, 7, 0x40), oval(22, 10, 0x40), oval(34, 14, 0x40), oval(48, 18, 0x40), oval(64, 22, 0x40), oval(88, 28, 0x40)], glows: [glow(10), glow(18)] };
}
/* ===== BACKDROPS ===== */
// A quarter's backdrop is rendered whole by tools/evaders-scenery, cut into the 48 row
// bands the cartridge's ring holds, and each band packed on its own (pack.js) into the
// quarter's bank. The bank is one block of bytes, the same for the emulator and for the
// console's card: int32 n, int32 top, n int32 offsets into the data, then the packed
// bands. Stored band k is world band top - k. Two bands with the same picture share
// their bytes. Every band is unpacked again here with the cartridge's loop and
// compared, so a bank that would draw wrong is never written.
function buildBackdrops(st, pal, emu) {
  const W = "backdrops";
  const bandBytes = SCENERY.BG_W * SCENERY.BAND_H;
  const out = [];
  st.stages.forEach(function (stage, i) {
    const r = SCENERY.render(stage, { fx: emu.fx, rng: emu.rng, sc: pal.sc, base: pal.sc[pal.sceneryNames[0]] });
    if (r.scene !== !!stage.ramps) fail(W, "stage " + (i + 1) + (r.scene ? " has a painted scene but its scenery block is one of the old ones" : " names a ramp block but has no scene under tools/evaders-scenery"));
    const n = r.bands.length;
    if (n < SCENERY.bandCount(stage.lengthPx)) fail(W, "stage " + (i + 1) + " has " + n + " bands, its length needs " + SCENERY.bandCount(stage.lengthPx));
    const offs = new Int32Array(n), parts = [], seen = new Map();
    let at = 0;
    const back = new Uint8Array(bandBytes);
    r.bands.forEach(function (band, k) {
      if (band.length !== bandBytes) fail(W, "stage " + (i + 1) + " band " + k + " is " + band.length + " bytes, not " + bandBytes);
      const key = Buffer.from(band).toString("latin1");
      if (seen.has(key)) { offs[k] = seen.get(key); return; }
      const packed = PACK.pack(band);
      PACK.unpack(packed, 0, back, 0, bandBytes);
      for (let j = 0; j < bandBytes; j++) if (back[j] !== band[j]) fail(W, "stage " + (i + 1) + " band " + k + " does not unpack to itself at byte " + j);
      offs[k] = at; seen.set(key, at); parts.push(packed); at += packed.length;
    });
    const blob = new Uint8Array(8 + 4 * n + at);
    const dv = new DataView(blob.buffer);
    dv.setInt32(0, n, true); dv.setInt32(4, r.top, true);
    for (let k = 0; k < n; k++) dv.setInt32(8 + 4 * k, offs[k], true);
    let o = 8 + 4 * n;
    parts.forEach(function (pk) { blob.set(pk, o); o += pk.length; });
    if (blob.length > BUDGET.bank) fail(W, "stage " + (i + 1) + " packs to " + blob.length + " bytes, over the " + BUDGET.bank + " a quarter may take beside the ring");
    out.push({ rel: "banks/stage-" + (i + 1) + ".js", name: stage.name, n: n, top: r.top, distinct: parts.length, raw: n * bandBytes, blob: blob });
  });
  return out;
}
const BANK_DECODER = [
  "  var T = new Uint8Array(128), A = \"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/\";",
  "  for (var i = 0; i < 64; i++) T[A.charCodeAt(i)] = i;",
  "  function B(s) {",
  "    var n = s.length, pad = s.charAt(n - 1) === \"=\" ? (s.charAt(n - 2) === \"=\" ? 2 : 1) : 0, out = new Uint8Array(((n * 3) >> 2) - pad), o = 0;",
  "    for (var j = 0; j < n; j += 4) {",
  "      var v = (T[s.charCodeAt(j)] << 18) | (T[s.charCodeAt(j + 1)] << 12) | (T[s.charCodeAt(j + 2)] << 6) | T[s.charCodeAt(j + 3)];",
  "      if (o < out.length) out[o++] = (v >> 16) & 255; if (o < out.length) out[o++] = (v >> 8) & 255; if (o < out.length) out[o++] = v & 255;",
  "    }",
  "    return out;",
  "  }"
];
function emitBank(b, i) {
  return ["/* Generated by tools/build-paper-storm.js: the backdrop of quarter " + (i + 1) + ", " + b.name + ", " + b.n + " bands. Do not edit. */",
    "var PAPER_STORM_BANKS = PAPER_STORM_BANKS || {};",
    "PAPER_STORM_BANKS[" + i + "] = (function () {"].concat(BANK_DECODER).concat([
    "  var raw = B(" + JSON.stringify(Buffer.from(b.blob).toString("base64")) + ");",
    "  var head = new Int32Array(raw.buffer, 0, 2), n = head[0];",
    "  return { n: n, top: head[1], offs: new Int32Array(raw.buffer, 8, n), data: raw.subarray(8 + 4 * n) };",
    "})();",
    "if (typeof module !== \"undefined\" && module.exports) module.exports = PAPER_STORM_BANKS[" + i + "];", ""]).join("\n");
}

/* ===== EMIT ===== */
const PREAMBLE = [
  "// GENERATED FILE. DO NOT EDIT.",
  "// Produced by tools/build-paper-storm.js from games/paper-storm/src.",
  "// Every number here is an integer, in 24.8 where it is fractional. Edit the",
  "// sources and run the tool; a hand edit is overwritten and cannot be reviewed.",
  "",
  "var PAPER_STORM_ASSETS = (function () {",
  "  \"use strict\";",
  "  var D = new Uint8Array(128);",
  "  for (var i = 0; i < 10; i++) D[48 + i] = i;",
  "  for (var j = 0; j < 6; j++) D[97 + j] = 10 + j;",
  "  function U8(s) {",
  "    var n = s.length >> 1, a = new Uint8Array(n), p = 0, k = 0;",
  "    for (; k < n; k++) { a[k] = (D[s.charCodeAt(p)] << 4) | D[s.charCodeAt(p + 1)]; p += 2; }",
  "    return a;",
  "  }",
  "  function I32(a) { return Int32Array.from(a); }",
  "  return {"
];
const POSTAMBLE = ["  };", "})();", "if (typeof module !== \"undefined\" && module.exports) module.exports = PAPER_STORM_ASSETS;", ""];

function objLit(o, i32keys) {
  return "{" + Object.keys(o).map(function (k) {
    const v = o[k];
    if (typeof v === "string") return k + ":" + JSON.stringify(v);
    if (Array.isArray(v)) return k + ":" + ((i32keys && i32keys.indexOf(k) >= 0) ? "I32(" + ints(v) + ")" : ints(v));
    return k + ":" + v;
  }).join(",") + "}";
}
function sprLit(s) { return "{w:" + s.w + ",h:" + s.h + ",ax:" + s.ax + ",ay:" + s.ay + ",data:U8(" + JSON.stringify(hex(s.data)) + ")}"; }
function strs(a) { return "[" + a.map(function (s) { return JSON.stringify(s); }).join(",") + "]"; }

/* each music slot's first file that exists, or null */
function musicFiles() {
  const music = {};
  MUSIC_SLOTS.forEach(function (slot) {
    music[slot] = null;
    MUSIC_FILES[slot].forEach(function (f) { if (music[slot] === null && fs.existsSync(path.join(ROOT, "games", "paper-storm", f))) music[slot] = f; });
  });
  return music;
}

function emit(pal, sprites, patterns, enemies, bosses, st, banks, shade, grounds) {
  const L = [];
  L.push("    ONE: " + ONE + ",");
  L.push("    load: " + strs(banks.map(function (b) { return b.rel; })) + ",");
  L.push("    backdrop: { w: " + SCENERY.BG_W + ", bandH: " + SCENERY.BAND_H + " },");
  L.push("    SEG: " + objLit(SEG) + ", SEG_STRIDE: " + SEG_STRIDE + ", SFLAG: " + objLit(SFLAG) + ",");
  L.push("    OP: " + objLit(OP) + ", EV_STRIDE: " + EV_STRIDE + ", EFLAG: " + objLit(EFLAG) + ",");
  L.push("    palette: U8(" + hexLines(pal.rgb, "      ") + "),");
  ["ui", "player", "boss", "hero", "fx", "sc", "rs"].forEach(function (g) { L.push("    " + g + ": " + objLit(pal[g]) + ","); });
  L.push("    shade: { dark: [" + shade.dark.map(function (t) { return "U8(" + JSON.stringify(hex(t)) + ")"; }).join(",") + "],");
  L.push("      lite: [" + shade.lite.map(function (t) { return "U8(" + JSON.stringify(hex(t)) + ")"; }).join(",") + "],");
  L.push("      ovals: [" + shade.ovals.map(sprLit).join(",") + "],");
  L.push("      glows: [" + shade.glows.map(sprLit).join(",") + "] },");
  L.push("    scenery: { names: " + strs(pal.sceneryOrder) + ", base: " + pal.sc[pal.sceneryNames[0]] + ", count: " + pal.sceneryNames.length + ", blocks: [");
  pal.sceneryBlocks.forEach(function (b, i) { L.push("      U8(" + hexLines(b, "        ") + ")" + (i === pal.sceneryBlocks.length - 1 ? "" : ",")); });
  L.push("    ] },");
  L.push("    evaderBase: " + ints(pal.evaders.map(function (e) { return e.base; })) + ",");
  L.push("    bossBand: { base: " + pal.bands.boss[0] + ", count: " + (pal.bands.boss[1] - pal.bands.boss[0] + 1) + " },");
  L.push("    art: { blocks: [" + sprites.blocks.map(function (b) { return "U8(" + JSON.stringify(hex(b)) + ")"; }).join(",") + "], lens: [" + sprites.blocks.map(function (b) { return b.length; }).join(",") + "], of: " + objLit(sprites.blockOf) + " },");
  L.push("    enemies: [");
  enemies.forEach(function (e, i) { L.push("      " + objLit(e) + (i === enemies.length - 1 ? "" : ",")); });
  L.push("    ],");
  L.push("    patterns: { count: " + patterns.count + ", names: " + strs(patterns.names) + ",");
  L.push("      off: " + ints(patterns.off) + ", len: " + ints(patterns.len) + ", life: " + ints(patterns.life) + ", side: " + ints(patterns.side) + ", homes: " + ints(patterns.homes) + ",");
  L.push("      bounds: I32(" + ints(patterns.bounds) + "),");
  L.push("      segs: I32(" + ints(patterns.segs) + ") },");
  L.push("    grounds: [" + grounds.map(function (g) { return objLit(g); }).join(",") + "],");
  L.push("    groundPool: " + GROUND_POOL + ", groundSprites: " + strs(sprites.ground) + ",");
  L.push("    bosses: [");
  bosses.forEach(function (b, i) { L.push("      " + objLit(b) + (i === bosses.length - 1 ? "" : ",")); });
  L.push("    ],");
  L.push("    stages: [");
  st.stages.forEach(function (s, i) {
    L.push("      {name:" + JSON.stringify(s.name) + ",quarter:" + JSON.stringify(s.quarter) + ",lengthPx:" + s.lengthPx + ",baseSpeed:" + s.baseSpeed +
      ",scenery:" + s.scenery + ",theme:" + s.theme + ",evCount:" + s.evCount + ",ramps:" + s.ramps + ",shadowOn:" + s.shadowOn + ",shadowDx:" + s.shadowDx + ",shadowDy:" + s.shadowDy + ",");
    L.push("       light: I32(" + ints(s.light) + "), cycles: [" + s.cycles.map(function (cy) { return "{slot:" + cy.slot + ",every:" + cy.every + ",n:" + cy.n + ",rgb:U8(" + JSON.stringify(hex(cy.rgb)) + ")}"; }).join(",") + "],");
    L.push("       events: I32(" + ints(s.events) + ")}" + (i === st.stages.length - 1 ? "" : ","));
  });
  L.push("    ],");
  L.push("    texts: " + strs(st.texts) + ",");
  L.push("    ranks: [" + st.ranks.map(function (r) { return objLit(r); }).join(",") + "],");
  L.push("    sprites: {");
  const names = Object.keys(sprites.named);
  names.forEach(function (k) { L.push("      " + k + ": [" + sprites.named[k].map(sprLit).join(",") + "],"); });
  L.push("      evaders: [");
  sprites.evaders.forEach(function (set, i) { L.push("        [" + set.map(sprLit).join(",") + "]" + (i === sprites.evaders.length - 1 ? "" : ",")); });
  L.push("      ]");
  L.push("    },");
  const music = musicFiles();
  L.push("    music: { slots: " + strs(MUSIC_SLOTS) + ", files: [" + MUSIC_SLOTS.map(function (s) { return music[s] === null ? "null" : JSON.stringify(music[s]); }).join(",") + "] },");
  L.push("    meta: {name:" + JSON.stringify("PAPER STORM") + ",stages:" + st.stages.length + ",enemies:" + enemies.length + ",bosses:" + bosses.length + ",patterns:" + patterns.count + "}");
  return PREAMBLE.concat(L).concat(POSTAMBLE).join("\n");
}

/* ===== EMIT, FIRMWARE ===== */
// The same tables for firmware/cartridges/paper-storm: assets.h declares one const
// struct shaped like PAPER_STORM_ASSETS, so the C reads A.sprites.drone[fr] where the
// JS reads A.sprites.drone[fr], and assets.c holds every byte in const arrays, which
// the device keeps in flash. Built from the same objects as assets.js in the same run.
const C_WORDS = ["auto", "break", "case", "char", "const", "continue", "default", "do", "double", "else", "enum", "extern", "float", "for", "goto", "if",
  "inline", "int", "long", "register", "restrict", "return", "short", "signed", "sizeof", "static", "struct", "switch", "typedef", "union", "unsigned", "void",
  "volatile", "while"];
function cIdent(where, k) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) || C_WORDS.indexOf(k) >= 0) fail("firmware", where + " key " + JSON.stringify(k) + " is not a C identifier");
  return k;
}
function cStr(where, s) {
  if (s === null) return "NULL";
  if (typeof s !== "string" || !/^[\x20-\x7e]*$/.test(s)) fail("firmware", where + " " + JSON.stringify(s) + " is not printable ASCII");
  return "\"" + s.replace(/\\/g, "\\\\").replace(/"/g, "\\\"") + "\"";
}
function cBytes(bytes, indent) {
  const out = [];
  for (let i = 0; i < bytes.length; i += 24) {
    const row = [];
    for (let k = i; k < i + 24 && k < bytes.length; k++) row.push("0x" + HEXB[bytes[k] & 255]);
    out.push(indent + row.join(","));
  }
  return out.join(",\n");
}
function cInts(arr, indent) {
  const out = [];
  for (let i = 0; i < arr.length; i += 20) out.push(indent + Array.prototype.slice.call(arr, i, i + 20).join(","));
  return out.join(",\n");
}
function cUpper(k) { return k.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase(); }

const C_BANNER = [
  "/* GENERATED FILE. DO NOT EDIT. Produced by tools/build-paper-storm.js from",
  "   games/paper-storm/src, in the same run that writes games/paper-storm/assets.js,",
  "   so the emulator and the firmware carry the same bytes. Edit the sources and run",
  "   the tool; a hand edit is overwritten and cannot be reviewed. */"
];

function emitC(pal, sprites, patterns, enemies, bosses, st, music) {
  const H = [], C = [];
  const groups = ["ui", "player", "boss", "fx", "sc"];
  const gtype = { ui: "te_ui_t", player: "te_player_t", boss: "te_bosscol_t", fx: "te_fx_t", sc: "te_sc_t" };
  const named = Object.keys(sprites.named);
  named.forEach(function (k) { cIdent("sprite", k); });
  H.push.apply(H, C_BANNER);
  H.push("#ifndef PAPER_STORM_ASSETS_H", "#define PAPER_STORM_ASSETS_H", "#include <stdint.h>", "#include \"console.h\"", "");
  H.push("/* The tool's shared numbers; the cartridge checks its own against these when it compiles. */");
  H.push("#define TE_ASSET_ONE " + ONE);
  Object.keys(SEG).forEach(function (k) { H.push("#define TE_ASSET_SEG_" + k + " " + SEG[k]); });
  H.push("#define TE_ASSET_SEG_STRIDE " + SEG_STRIDE);
  Object.keys(SFLAG).forEach(function (k) { H.push("#define TE_ASSET_SFLAG_" + k + " " + SFLAG[k]); });
  Object.keys(OP).forEach(function (k) { H.push("#define TE_ASSET_OP_" + k + " " + OP[k]); });
  H.push("#define TE_ASSET_EV_STRIDE " + EV_STRIDE);
  Object.keys(EFLAG).forEach(function (k) { H.push("#define TE_ASSET_EFLAG_" + k + " " + EFLAG[k]); });
  H.push("", "/* Table sizes: the C form of each JS .length. */");
  H.push("#define PAPER_STORM_STAGE_COUNT " + st.stages.length, "#define PAPER_STORM_ENEMY_COUNT " + enemies.length,
    "#define PAPER_STORM_BOSS_COUNT " + bosses.length, "#define PAPER_STORM_PATTERN_COUNT " + patterns.count,
    "#define PAPER_STORM_SEG_COUNT " + (patterns.segs.length / SEG_STRIDE), "#define PAPER_STORM_TEXT_COUNT " + st.texts.length,
    "#define PAPER_STORM_RANK_COUNT " + st.ranks.length, "#define PAPER_STORM_SCENERY_BLOCKS " + pal.sceneryBlocks.length,
    "#define PAPER_STORM_SCENERY_SLOTS " + pal.sceneryNames.length, "#define PAPER_STORM_MUSIC_SLOTS " + MUSIC_SLOTS.length,
    "#define PAPER_STORM_PALETTE_BYTES " + pal.rgb.length, "#define PAPER_STORM_BG_W " + BG_W, "#define PAPER_STORM_BG_H " + BG_H,
    "#define PAPER_STORM_EN_POOL " + EN_POOL, "");
  H.push("/* Palette indices by name, one struct per group. */");
  groups.forEach(function (g) {
    H.push("typedef struct { uint8_t " + Object.keys(pal[g]).map(function (k) { return cIdent("palette " + g, k); }).join(", ") + "; } " + gtype[g] + ";");
  });
  H.push("typedef struct { const char *const *names; int32_t base, count, nblocks; const uint8_t *const *blocks; } te_scenery_t;");
  const EN_INTS = ["points", "hp", "speed", "shotKind", "shotEvery", "shotSpeed", "shotN", "contact", "dropChance"];
  H.push("typedef struct { const char *key, *name; int32_t " + EN_INTS.join(", ") + "; int32_t drop[4]; int32_t capturable; } te_enemy_t;");
  H.push("typedef struct { int32_t count; const char *const *names; const int32_t *off, *len, *life, *side, *homes, *bounds, *segs; } te_patterns_t;");
  const BOSS_TAIL = ["spawnType", "spawnPat", "phase2", "hw", "hh"];
  H.push("/* frames is the C form of SPR[bs.spr]: the named sprite's frames. */");
  H.push("typedef struct { const char *key, *name, *spr; const con_sprite_t *frames; int32_t " + BOSS_INTS.concat(BOSS_TAIL).join(", ") + "; } te_boss_t;");
  H.push("typedef struct { const char *name, *quarter; int32_t lengthPx, baseSpeed, scenery, theme, evCount; const int32_t *events; } te_stage_t;");
  const rankKeys = Object.keys(st.ranks[0]);
  if (rankKeys.join(",") !== "min,name") fail("firmware", "ranks are {min, name}, got " + rankKeys.join(","));
  H.push("typedef struct { int32_t min; const char *name; } te_rank_t;");
  H.push("typedef struct { const con_sprite_t " + named.map(function (k) { return "*" + k; }).join(", ") + "; const con_sprite_t (*evaders)[2]; } te_sprites_t;");
  H.push("typedef struct { const char *const *slots; const char *const *files; } te_music_t;");
  H.push("typedef struct { const char *name; int32_t stages, enemies, bosses, patterns; } te_meta_t;");
  H.push("typedef struct {", "    int32_t ONE;", "    const uint8_t *palette;", "    te_ui_t ui;", "    te_player_t player;", "    te_bosscol_t boss;", "    te_fx_t fx;", "    te_sc_t sc;",
    "    te_scenery_t scenery;", "    const int32_t *evaderBase;", "    const te_enemy_t *enemies;", "    te_patterns_t patterns;", "    const te_boss_t *bosses;",
    "    const te_stage_t *stages;", "    const char *const *texts;", "    const te_rank_t *ranks;", "    te_sprites_t sprites;", "    te_music_t music;", "    te_meta_t meta;", "} te_assets_t;", "");
  H.push("extern const te_assets_t PAPER_STORM_ASSETS;", "", "#endif", "");

  C.push.apply(C, C_BANNER);
  C.push("#include <stddef.h>", "#include \"assets.h\"", "");
  C.push("static const uint8_t PALETTE[" + pal.rgb.length + "] = {", cBytes(pal.rgb, "    "), "};", "");
  pal.sceneryBlocks.forEach(function (b, i) { C.push("static const uint8_t SCENERY_" + i + "[" + b.length + "] = {", cBytes(b, "    "), "};"); });
  C.push("static const uint8_t *const SCENERY[" + pal.sceneryBlocks.length + "] = { " + pal.sceneryBlocks.map(function (b, i) { return "SCENERY_" + i; }).join(", ") + " };");
  C.push("static const char *const SCENERY_NAMES[" + pal.sceneryOrder.length + "] = { " + pal.sceneryOrder.map(function (s) { return cStr("scenery", s); }).join(", ") + " };", "");
  function sprArray(cname, frames) {
    frames.forEach(function (s, i) { C.push("static const uint8_t " + cname + "_" + i + "[" + s.data.length + "] = {", cBytes(s.data, "    "), "};"); });
    return "{ " + frames.map(function (s, i) { return "{ " + s.w + ", " + s.h + ", " + s.ax + ", " + s.ay + ", " + cname + "_" + i + " }"; }).join(", ") + " }";
  }
  named.forEach(function (k) {
    const cname = "SPR_" + cUpper(k);
    const init = sprArray(cname, sprites.named[k]);
    C.push("static const con_sprite_t " + cname + "[" + sprites.named[k].length + "] = " + init + ";", "");
  });
  const evInits = sprites.evaders.map(function (set, i) { return sprArray("SPR_EVADER_" + i, set); });
  C.push("static const con_sprite_t SPR_EVADERS[" + sprites.evaders.length + "][2] = {", evInits.map(function (s) { return "    " + s; }).join(",\n"), "};", "");
  C.push("static const int32_t EVADER_BASE[" + pal.evaders.length + "] = { " + pal.evaders.map(function (e) { return e.base; }).join(", ") + " };", "");
  C.push("static const te_enemy_t ENEMIES[" + enemies.length + "] = {");
  C.push(enemies.map(function (e) {
    return "    { " + cStr("enemy", e.key) + ", " + cStr("enemy", e.name) + ", " + EN_INTS.map(function (f) { return e[f]; }).join(", ") + ", { " + e.drop.join(", ") + " }, " + e.capturable + " }";
  }).join(",\n"), "};", "");
  C.push("static const char *const PATTERN_NAMES[" + patterns.count + "] = { " + patterns.names.map(function (s) { return cStr("pattern", s); }).join(", ") + " };");
  ["off", "len", "life", "side", "homes", "bounds", "segs"].forEach(function (f) {
    C.push("static const int32_t PATTERN_" + f.toUpperCase() + "[" + patterns[f].length + "] = {", cInts(patterns[f], "    "), "};");
  });
  C.push("");
  C.push("static const te_boss_t BOSSES[" + bosses.length + "] = {");
  C.push(bosses.map(function (b) {
    return "    { " + cStr("boss", b.key) + ", " + cStr("boss", b.name) + ", " + cStr("boss", b.spr) + ", SPR_" + cUpper(b.spr) + ", " +
      BOSS_INTS.concat(BOSS_TAIL).map(function (f) { if (!isInt(b[f])) fail("firmware", "boss " + b.key + " field " + f + " is not an integer"); return b[f]; }).join(", ") + " }";
  }).join(",\n"), "};", "");
  st.stages.forEach(function (s, i) { C.push("static const int32_t STAGE_" + i + "_EVENTS[" + s.events.length + "] = {", cInts(s.events, "    "), "};"); });
  C.push("static const te_stage_t STAGES[" + st.stages.length + "] = {");
  C.push(st.stages.map(function (s, i) {
    return "    { " + cStr("stage", s.name) + ", " + cStr("stage", s.quarter) + ", " + [s.lengthPx, s.baseSpeed, s.scenery, s.theme, s.evCount].join(", ") + ", STAGE_" + i + "_EVENTS }";
  }).join(",\n"), "};", "");
  C.push("static const char *const TEXTS[" + st.texts.length + "] = {", st.texts.map(function (s) { return "    " + cStr("text", s); }).join(",\n"), "};");
  C.push("static const te_rank_t RANKS[" + st.ranks.length + "] = { " + st.ranks.map(function (r) { return "{ " + r.min + ", " + cStr("rank", r.name) + " }"; }).join(", ") + " };");
  C.push("static const char *const MUSIC_SLOTS[" + MUSIC_SLOTS.length + "] = { " + MUSIC_SLOTS.map(function (s) { return cStr("music", s); }).join(", ") + " };");
  C.push("static const char *const MUSIC_FILES[" + MUSIC_SLOTS.length + "] = { " + MUSIC_SLOTS.map(function (s) { return cStr("music", music[s]); }).join(", ") + " };", "");
  function palInit(g) { return "{ " + Object.keys(pal[g]).map(function (k) { return pal[g][k]; }).join(", ") + " }"; }
  C.push("const te_assets_t PAPER_STORM_ASSETS = {");
  C.push("    " + ONE + ",", "    PALETTE,");
  groups.forEach(function (g) { C.push("    " + palInit(g) + ","); });
  C.push("    { SCENERY_NAMES, " + pal.sc[pal.sceneryNames[0]] + ", " + pal.sceneryNames.length + ", " + pal.sceneryBlocks.length + ", SCENERY },");
  C.push("    EVADER_BASE,", "    ENEMIES,");
  C.push("    { " + patterns.count + ", PATTERN_NAMES, PATTERN_OFF, PATTERN_LEN, PATTERN_LIFE, PATTERN_SIDE, PATTERN_HOMES, PATTERN_BOUNDS, PATTERN_SEGS },");
  C.push("    BOSSES,", "    STAGES,", "    TEXTS,", "    RANKS,");
  C.push("    { " + named.map(function (k) { return "SPR_" + cUpper(k); }).join(", ") + ", SPR_EVADERS },");
  C.push("    { MUSIC_SLOTS, MUSIC_FILES },");
  C.push("    { " + cStr("meta", "PAPER STORM") + ", " + [st.stages.length, enemies.length, bosses.length, patterns.count].join(", ") + " }");
  C.push("};", "");
  return { h: H.join("\n"), c: C.join("\n") };
}

/* What the cartridge costs the console. Sprites, tables and palettes are const: they sit in
   flash and take no RAM (the C port keeps its state in under 6 KB of static RAM, which this
   tool cannot see). The backdrop banks are packed bytes too, in flash if the four fit beside
   everything else and on the SD card if they do not; either way one quarter's bank is in
   PSRAM beside the ring while that quarter is flown, so the largest of them is in the heap. */
function budget(pal, sprites, patterns, enemies, bosses, st, banks, shade) {
  let sprBytes = 0;
  Object.keys(sprites.named).forEach(function (k) { sprites.named[k].forEach(function (s) { sprBytes += s.w * s.h; }); });
  sprites.evaders.forEach(function (set) { set.forEach(function (s) { sprBytes += s.w * s.h; }); });
  let events = 0; st.stages.forEach(function (s) { events += s.events.length; });
  let artBytes = 0; sprites.blocks.forEach(function (b) { artBytes += b.length; });
  let shadeBytes = (shade.dark.length + shade.lite.length) * 256;
  shade.ovals.concat(shade.glows).forEach(function (m) { shadeBytes += m.w * m.h; });
  const tableBytes = patterns.segs.length * 4 + patterns.count * 32 + enemies.length * 24 + bosses.length * 64 + st.stages.length * 32 + events * 4 + pal.sceneryBlocks.length * pal.sceneryNames.length * 3 + artBytes + shadeBytes;
  const constData = sprBytes + 768 + 512 + tableBytes;
  let bankMax = 0, bankSum = 0;
  banks.forEach(function (b) { bankSum += b.blob.length; if (b.blob.length > bankMax) bankMax = b.blob.length; });
  const heap = BG_W * BG_H + 16 * 1024 + bankMax;     // the scrolling ring, the fixed pools and the quarter's bank
  const over = [];
  if (constData > BUDGET.assetsFlash) over.push("const data " + constData + " over " + BUDGET.assetsFlash);
  if (heap > BUDGET.heap) over.push("heap " + heap + " over " + BUDGET.heap);
  return { sprBytes: sprBytes, tableBytes: tableBytes, constData: constData, flash: constData + bankSum, banksFit: constData + bankSum <= BUDGET.assetsFlash,
    heap: heap, bankMax: bankMax, bankSum: bankSum, over: over };
}
function kb(n) { return (n / 1024).toFixed(1) + " KB"; }

function main() {
  const emu = loadEmu(), fx = emu.fx;
  const pal = require(path.join(SRC, "palette.js"));
  const sprSrc = require(path.join(SRC, "sprites.js"));
  const patSrc = require(path.join(SRC, "patterns.js"));
  const enSrc = require(path.join(SRC, "enemies.js"));
  const bossSrc = require(path.join(SRC, "bosses.js"));
  const stageSrc = require(path.join(SRC, "stages.js"));
  const enemiesPre = buildEnemies(enSrc);
  const palette = buildPalette(pal, enemiesPre);
  const sprites = buildSprites(sprSrc, palette, enemiesPre);
  const enemies = buildEnemies(enSrc, sprites);
  const patterns = buildPatterns(patSrc, fx);
  const bosses = buildBosses(bossSrc, sprites, enemies, patterns);
  const grounds = buildGrounds(require(path.join(SRC, "grounds.js")), sprites);
  const st = buildStages(stageSrc, patterns, enemies, bosses, palette.sceneryOrder, palette, grounds);
  const banks = buildBackdrops(st, palette, emu);
  const shade = buildShade(st, palette);
  const b = budget(palette, sprites, patterns, enemies, bosses, st, banks, shade);
  const js = emit(palette, sprites, patterns, enemies, bosses, st, banks, shade, grounds);
  const log = ["build-paper-storm report", "",
    "sprites    " + Object.keys(sprites.named).length + " named, " + sprites.evaders.length + " schemes, " + b.sprBytes + " bytes",
    "palette    " + palette.sceneryBlocks.length + " scenery blocks of " + palette.sceneryNames.length + " slots",
    "patterns   " + patterns.count + ", " + (patterns.segs.length / SEG_STRIDE) + " segments",
    "enemies    " + enemies.length + ", bosses " + bosses.length,
    "stages     " + st.stages.map(function (s) { return s.name + " (" + s.spawnEvents + " spawns, " + s.enemies + " enemies, peak " + s.peak + "; " + s.grounds + " ground targets, peak " + s.groundPeak + ")"; }).join("; "),
    "tables     " + b.tableBytes + " bytes",
    "backdrops  " + banks.map(function (k, i) { return "Q" + (i + 1) + " " + k.n + " bands (" + k.distinct + " distinct), " + k.raw + " bytes packed to " + k.blob.length; }).join("; "),
    "           " + b.bankSum + " bytes in all, the largest " + b.bankMax + " of " + BUDGET.bank, "",
    "  const data (sprites, tables, palettes) " + b.constData + " of " + BUDGET.assetsFlash + " in flash",
    "  with the four banks " + b.flash + (b.banksFit ? ", which also fits the flash" : ", over the flash: the banks come off the card"),
    "  heap " + b.heap + " of " + BUDGET.heap + " (the ring, the pools and the largest bank)", ""].join("\n");
  if (b.over.length) fail("budget", b.over.join("; "));
  if (process.argv.indexOf("--firmware") >= 0) {
    if (FIRMWARE_FROZEN) fail("firmware", "the C port is frozen while the cartridge is reworked on the web (docs/PORTS.md, 02); its assets.h and assets.c stay as the port last read them. Clear FIRMWARE_FROZEN in the port pass, once emitC knows the new tables");
    const fw = emitC(palette, sprites, patterns, enemies, bosses, st, musicFiles());
    if (!fs.existsSync(OUT_FW)) fs.mkdirSync(OUT_FW, { recursive: true });
    fs.writeFileSync(path.join(OUT_FW, "assets.h"), fw.h);
    fs.writeFileSync(path.join(OUT_FW, "assets.c"), fw.c);
  }
  fs.writeFileSync(OUT_JS, js);
  if (!fs.existsSync(OUT_BANKS)) fs.mkdirSync(OUT_BANKS, { recursive: true });
  banks.forEach(function (k, i) { fs.writeFileSync(path.join(ROOT, "games", "paper-storm", k.rel), emitBank(k, i)); });
  fs.writeFileSync(LOG, log);
  console.log("build-paper-storm: " + Object.keys(sprites.named).length + " sprites, " + enemies.length + " schemes, " + bosses.length + " bosses, " + patterns.count + " patterns, " +
    st.stages.length + " stages (" + st.totalEnemies + " enemies, peak " + st.peak + " alive). Const data " + kb(b.constData) + ", heap " + kb(b.heap) + " of " + kb(BUDGET.heap) + ". Backdrops: " + banks.map(function (k) { return kb(k.blob.length); }).join(", ") + ". Wrote " + js.length + " bytes to games/paper-storm/assets.js and " + banks.length + " banks");
}

if (require.main === module) {
  try { main(); } catch (e) {
    if (e instanceof BuildError) { console.error("build-paper-storm failed. " + e.message); process.exit(1); }
    throw e;
  }
}
module.exports = { ONE: ONE, BUDGET: BUDGET, BuildError: BuildError, SEG: SEG, SFLAG: SFLAG, OP: OP, EFLAG: EFLAG, SEG_STRIDE: SEG_STRIDE, EV_STRIDE: EV_STRIDE,
  MUSIC_SLOTS: MUSIC_SLOTS, THEMES: THEMES, loadFx: loadFx, loadEmu: loadEmu, buildBackdrops: buildBackdrops, buildShade: buildShade, buildLight: buildLight, segPos: segPos, buildPalette: buildPalette, buildSprites: buildSprites, buildPatterns: buildPatterns,
  buildEnemies: buildEnemies, buildBosses: buildBosses, buildGrounds: buildGrounds, GROUND_POOL: GROUND_POOL, buildStages: buildStages, gridToData: gridToData, bakeOutline: bakeOutline };
