// Asset tool for cartridge 05, Goal Seek.
//
//   node tools/build-goal-seek.js
//
// Reads games/goal-seek/src/** and writes games/goal-seek/assets.js for the
// emulator and firmware/cartridges/goal-seek/assets.h and assets.c for the
// firmware, all generated and never hand edited. Every number the cartridge sees is an
// integer, in 24.8 where it is fractional, and every one of them comes from a
// source file here: the palette and its venue blocks, the kits, the sprite sheets,
// the squads, the surfaces, weather and venues, the super shot programs and the
// season with its round robin.
//
// It follows tools/build-paper-storm.js: deterministic output, a named failure and
// a non zero exit, never a partial file. Super shots are flown here with the shim's
// own sine table and the same integer steps the cartridge runs (shotStart and
// shotPos below are the cartridge's pure shot functions, copied; the unit test holds
// the two to each other), so a program that leaves the world, never arrives or
// misses the goal is refused before the game can fly it.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "games", "goal-seek", "src");
const OUT_JS = path.join(ROOT, "games", "goal-seek", "assets.js");
const OUT_FW = path.join(ROOT, "firmware", "cartridges", "goal-seek");
const LOG = path.join(__dirname, "build-goal-seek.log");

const ONE = 256;
const VERSION = 1;
const STATIC_BUDGET = 64 * 1024;

// The pitch, shared with the cartridge's TUNING block; the shot simulation needs it.
const WORLD_W = 1024, WORLD_H = 384, LEFT_X = 64, RIGHT_X = 960, MID_Y = 208;
const GOAL_Y0 = 180, GOAL_Y1 = 236, BAR_Z = 32;

// Shared with the cartridge: segment kinds, shot flags, positions, backdrops.
const SEG = { TRAVEL: 1, MOVE: 2, LOOP: 3, HOLD: 4 };
const SEG_STRIDE = 8;
const SF = { A: 1, B: 2, W: 4, K: 8, P: 16, G: 32, S: 64, R: 128, F: 256, I: 512, T: 1024 };
const POS = { GK: 0, DEF: 1, MID: 2, FWD: 3 };
const BACKDROPS = ["crowd", "office", "sea", "marquee", "towers", "trees", "flats", "palace", "fair", "skyline"];
const SHAPE = ["GK", "DEF", "DEF", "MID", "FWD", "FWD"];
const BODY_FRAMES = ["stand", "run0", "run1", "run2", "run3", "kick0", "kick1", "jump", "header", "volley", "charge", "throw",
  "celeb0", "celeb1", "gkReady", "gkHold", "getup", "slump"];
const WIDE_FRAMES = ["slide", "flat", "knock", "dive"];
const REQUIRED = { ball: 4, bigball: 2, shadow: 2, flatShadow: 2, ballShadow: 2, dust: 3, splash: 3, stars: 2, spark: 2, cursor: 1, pip: 3, trophy: 1 };
const MUSIC_SLOTS = ["title", "match", "final"];
const MUSIC_FILES = { title: ["audio/theme.mp3"], match: ["audio/match.mp3", "audio/theme.mp3"], final: ["audio/final.mp3", "audio/match.mp3", "audio/theme.mp3"] };
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,:/-!+'?£";

class BuildError extends Error {}
function fail(where, msg) { throw new BuildError(where + ": " + msg); }
function isInt(v) { return Number.isInteger(v); }
function intIn(where, name, v, lo, hi) {
  if (!isInt(v) || v < lo || v > hi) fail(where, name + " must be an integer from " + lo + " to " + hi + ", got " + JSON.stringify(v));
  return v;
}
function glyphSafe(where, s, max) {
  if (typeof s !== "string" || !s.length) fail(where, "needs a name");
  if (s.length > max) fail(where, JSON.stringify(s) + " is longer than " + max + " characters");
  for (const ch of s) if (GLYPHS.indexOf(ch) < 0) fail(where, JSON.stringify(s) + " uses " + JSON.stringify(ch) + ", which the console font cannot draw");
  return s;
}

/* ===== THE SHIM'S ARITHMETIC ===== */
function loadFx() {
  const src = fs.readFileSync(path.join(ROOT, "runtime", "console-shim.js"), "utf8");
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  if (!ctx.HOCUS || !ctx.HOCUS.emu || !ctx.HOCUS.emu.fx) fail("shim", "runtime/console-shim.js did not expose HOCUS.emu.fx");
  return ctx.HOCUS.emu.fx;
}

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
function strs(a) { return "[" + a.map(function (s) { return JSON.stringify(s); }).join(",") + "]"; }
function objLit(o) {
  return "{" + Object.keys(o).map(function (k) {
    const v = o[k];
    if (typeof v === "string") return k + ":" + JSON.stringify(v);
    if (Array.isArray(v)) return k + ":" + ints(v);
    if (typeof v === "boolean") return k + ":" + (v ? 1 : 0);
    return k + ":" + v;
  }).join(",") + "}";
}

/* ===== PALETTE ===== */
function parseHexColour(where, key, s) {
  if (typeof s !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(s)) fail(where, "colour " + key + " must be a six digit hex string, got " + JSON.stringify(s));
  return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
}

function buildPalette(pal, teams, venues) {
  const W = "palette";
  const rgb = new Uint8Array(768);
  const owner = new Array(256).fill(null);
  owner[0] = "transparent";
  const bands = pal.bands || fail(W, "no bands block");
  const order = ["ui", "scenery", "ph", "kits", "gk", "skin", "hair", "fx"];
  order.forEach(function (b) {
    const r = bands[b];
    if (!Array.isArray(r) || r.length !== 2 || !isInt(r[0]) || !isInt(r[1]) || r[0] > r[1] || r[0] < 1 || r[1] > 255) fail(W, "band " + b + " must be a pair of integers inside 1 to 255");
  });
  for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) {
    const a = bands[order[i]], b = bands[order[j]];
    if (a[0] <= b[1] && b[0] <= a[1]) fail(W, "bands " + order[i] + " and " + order[j] + " overlap");
  }
  function put(at, where, colour) {
    const c = parseHexColour(W, where, colour);
    rgb[at * 3] = c[0]; rgb[at * 3 + 1] = c[1]; rgb[at * 3 + 2] = c[2];
    owner[at] = where;
  }
  function placeBlock(band, group, block) {
    const r = bands[band], out = {};
    let at = r[0];
    Object.keys(block || fail(W, "no " + group + " block")).forEach(function (key) {
      if (at > r[1]) fail(W, "band " + band + " is full, cannot place " + group + "." + key);
      put(at, group + "." + key, block[key]);
      out[key] = at++;
    });
    return out;
  }
  const out = { rgb: rgb, owner: owner };
  out.ui = placeBlock("ui", "ui", pal.ui);
  if (out.ui.ink === undefined || out.ui.white === undefined) fail(W, "ui.ink and ui.white are required");
  out.ph = placeBlock("ph", "ph", pal.ph);
  ["shirtHi", "shirt", "shirtLo", "shorts", "shortsLo", "socks", "skinHi", "skin", "skinLo", "hair", "hairLo", "boot", "eye"].forEach(function (k) {
    if (out.ph[k] === undefined) fail(W, "ph." + k + " is required, the sheets are drawn in it");
  });
  out.fx = placeBlock("fx", "fx", pal.fx);

  /* skin and hair: fixed width rows */
  function rows(band, group, list, width) {
    const r = bands[band];
    if (!Array.isArray(list) || !list.length) fail(W, group + " must be a list of colour rows");
    if (list.length * width > r[1] - r[0] + 1) fail(W, group + " does not fit its band");
    list.forEach(function (row, i) {
      if (!Array.isArray(row) || row.length !== width) fail(W, group + " row " + i + " needs exactly " + width + " colours");
      row.forEach(function (c, j) { put(r[0] + i * width + j, group + "." + i + "." + j, c); });
    });
    return { base: r[0], count: list.length };
  }
  out.skin = rows("skin", "skin", pal.skin, 3);
  out.hair = rows("hair", "hair", pal.hair, 2);

  /* kits in team order, then the shared keeper kits */
  const kb = bands.kits, gb = bands.gk;
  if (teams.length * 12 > kb[1] - kb[0] + 1) fail(W, teams.length + " teams need " + teams.length * 12 + " kit colours, the band holds " + (kb[1] - kb[0] + 1));
  teams.forEach(function (t, i) {
    ["home", "away"].forEach(function (side, s) {
      const kit = t[side];
      if (!Array.isArray(kit) || kit.length !== 6) fail("teams", t.key + "." + side + " needs six colours");
      kit.forEach(function (c, j) { put(kb[0] + i * 12 + s * 6 + j, "kit." + t.key + "." + side + "." + j, c); });
    });
  });
  const kk = Object.keys(pal.keepers || fail(W, "no keepers block"));
  if (kk.length * 3 > gb[1] - gb[0] + 1) fail(W, "the keeper band cannot hold " + kk.length + " keeper kits");
  kk.forEach(function (k, i) {
    const row = pal.keepers[k];
    if (!Array.isArray(row) || row.length !== 3) fail(W, "keepers." + k + " needs three colours");
    row.forEach(function (c, j) { put(gb[0] + i * 3 + j, "keepers." + k + "." + j, c); });
  });
  out.kitBase = kb[0]; out.gkBase = gb[0]; out.keeperKeys = kk; out.keeperShirts = kk.map(function (k) { return parseHexColour(W, k, pal.keepers[k][1]); });

  /* scenery: base plus one override block per venue */
  const keys = pal.sceneryKeys, sb = bands.scenery;
  if (!Array.isArray(keys) || !keys.length) fail(W, "sceneryKeys must list the scenery slots");
  if (keys.length > sb[1] - sb[0] + 1) fail(W, keys.length + " scenery keys do not fit the scenery band");
  const blocks = pal.scenery || fail(W, "no scenery blocks");
  const base = blocks.base || fail(W, "scenery needs a base block");
  keys.forEach(function (k) { if (base[k] === undefined) fail(W, "scenery.base is missing " + k); });
  out.sc = {};
  keys.forEach(function (k, i) { out.sc[k] = sb[0] + i; put(sb[0] + i, "scenery." + k, base[k]); });
  out.sceneryCount = keys.length;
  out.sceneryNames = [];
  out.sceneryBlocks = [];
  venues.forEach(function (v) {
    const over = blocks[v.key];
    if (!over) fail(W, "venue " + v.key + " has no scenery block");
    Object.keys(over).forEach(function (k) { if (keys.indexOf(k) < 0) fail(W, "scenery." + v.key + "." + k + " is not one of the scenery keys"); });
    const bytes = new Uint8Array(keys.length * 3);
    keys.forEach(function (k, i) {
      const c = parseHexColour(W, v.key + "." + k, over[k] !== undefined ? over[k] : base[k]);
      bytes[i * 3] = c[0]; bytes[i * 3 + 1] = c[1]; bytes[i * 3 + 2] = c[2];
    });
    out.sceneryNames.push(v.key);
    out.sceneryBlocks.push(bytes);
  });
  Object.keys(blocks).forEach(function (k) { if (k !== "base" && !venues.some(function (v) { return v.key === k; })) fail(W, "scenery block " + k + " names no venue"); });
  return out;
}

/* ===== SPRITES ===== */
// The outline is baked into a one pixel pad the tool adds round every outlined grid,
// so the stored box is two pixels bigger than the grid and the anchor moves by one.
function resolver(W, where, chars, pal, opts) {
  return function (ctx, ch) {
    const spec = chars[ch];
    if (spec === undefined) fail(W, ctx + " is not in the chars map of " + where);
    const dot = spec.indexOf(".");
    if (dot < 0) fail(W, ctx + " names " + JSON.stringify(spec) + ", colours are group.name");
    const group = spec.slice(0, dot), key = spec.slice(dot + 1);
    if (group === "scenery" && !(opts && opts.scenery)) fail(W, ctx + " names a scenery colour; only a sprite marked scenery may, the bank changes per venue");
    if (opts && opts.sheet && group !== "ph" && group !== "fx" && !(group === "ui" && key === "ink")) fail(W, ctx + " in a kit sheet must be a placeholder, ink or fx colour, got " + spec);
    const table = group === "scenery" ? pal.sc : pal[group];
    if (!table || table[key] === undefined) fail(W, ctx + " names colour " + JSON.stringify(spec) + ", which is not in the palette");
    return table[key];
  };
}
function gridToData(W, where, rows, w, h, resolve) {
  if (!Array.isArray(rows) || rows.length !== h) fail(W, where + " needs exactly " + h + " rows, got " + (Array.isArray(rows) ? rows.length : "none"));
  const data = new Uint8Array(w * h);
  rows.forEach(function (row, y) {
    if (typeof row !== "string" || row.length !== w) fail(W, where + " row " + y + " must be " + w + " characters, got " + (typeof row === "string" ? row.length : "none"));
    for (let x = 0; x < w; x++) {
      const ch = row.charAt(x);
      if (ch !== ".") data[y * w + x] = resolve(where + " character " + JSON.stringify(ch), ch);
    }
  });
  return data;
}
function padOutline(data, w, h, ink) {
  const pw = w + 2, ph = h + 2, out = new Uint8Array(pw * ph);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[(y + 1) * pw + x + 1] = data[y * w + x];
  const on = function (x, y) { return x >= 1 && y >= 1 && x <= w && y <= h && data[(y - 1) * w + (x - 1)] !== 0; };
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    if (on(x, y)) continue;
    if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) out[y * pw + x] = ink;
  }
  return out;
}
function makeSprite(W, where, rows, w, h, ax, ay, resolve, ink, outline) {
  const data = gridToData(W, where, rows, w, h, resolve);
  if (outline === false) return { w: w, h: h, ax: ax, ay: ay, data: data };
  return { w: w + 2, h: h + 2, ax: ax + 1, ay: ay + 1, data: padOutline(data, w, h, ink) };
}

function buildSprites(src, pal) {
  const W = "sprites";
  const ink = pal.ui.ink;
  const out = { body: [], bodyNames: BODY_FRAMES.slice(), wide: [], wideNames: WIDE_FRAMES.slice(), heads: [], named: {} };
  const body = src.body || fail(W, "no body sheet");
  const bres = resolver(W, "body", body.chars, pal, { sheet: true });
  const necks = body.necks || {}, views = body.views || {};
  Object.keys(body.frames).forEach(function (k) { if (BODY_FRAMES.indexOf(k) < 0) fail(W, "body frame " + k + " is not one the cartridge draws"); });
  BODY_FRAMES.forEach(function (name) {
    const rows = body.frames[name] || fail(W, "the body sheet needs a frame named " + name);
    const s = makeSprite(W, "body " + name, rows, body.w, body.h, body.ax, body.ay, bres, ink, true);
    const nk = necks[name] || [body.nx, body.ny];
    if (!isInt(nk[0]) || !isInt(nk[1]) || nk[0] < 0 || nk[0] >= body.w || nk[1] < 0 || nk[1] >= body.h) fail(W, "body " + name + " has its neck outside the box");
    s.nx = nk[0] + 1; s.ny = nk[1] + 1;
    s.hv = views[name] === undefined ? -1 : intIn(W, "body " + name + " view", views[name], 0, 2);
    out.body.push(s);
  });
  const wide = src.wide || fail(W, "no wide sheet");
  const wres = resolver(W, "wide", wide.chars, pal, { sheet: true });
  WIDE_FRAMES.forEach(function (name) {
    const rows = wide.frames[name] || fail(W, "the wide sheet needs a frame named " + name);
    out.wide.push(makeSprite(W, "wide " + name, rows, wide.w, wide.h, wide.ax, wide.ay, wres, ink, true));
  });
  const heads = src.heads || fail(W, "no heads");
  const hres = resolver(W, "heads", heads.chars, pal, { sheet: true });
  if (!Array.isArray(heads.styles) || heads.styles.length < 1) fail(W, "heads needs at least one style");
  heads.styles.forEach(function (st, i) {
    if (!Array.isArray(st) || st.length !== 3) fail(W, "head style " + i + " needs side, front and back");
    out.heads.push(st.map(function (rows, v) { return makeSprite(W, "head " + i + " view " + v, rows, heads.w, heads.h, heads.ax, heads.ay, hres, ink, true); }));
  });
  const defs = src.sprites || {};
  Object.keys(defs).forEach(function (key) {
    const d = defs[key];
    if (!isInt(d.w) || !isInt(d.h) || d.w < 2 || d.h < 2 || d.w > 64 || d.h > 64) fail(W, key + " needs w and h from 2 to 64");
    if (!Array.isArray(d.frames) || !d.frames.length) fail(W, key + " needs at least one frame");
    const res = resolver(W, key, d.chars || {}, pal, { scenery: !!d.scenery });
    out.named[key] = d.frames.map(function (rows, i) {
      return makeSprite(W, key + " frame " + i, rows, d.w, d.h, d.ax === undefined ? d.w >> 1 : d.ax, d.ay === undefined ? d.h >> 1 : d.ay, res, ink, d.outline);
    });
  });
  Object.keys(REQUIRED).forEach(function (k) {
    if (!out.named[k]) fail(W, "the cartridge needs a sprite named " + k);
    if (out.named[k].length !== REQUIRED[k]) fail(W, k + " needs " + REQUIRED[k] + " frames, got " + out.named[k].length);
  });
  return out;
}

/* ===== TEAMS AND SQUADS ===== */
function buildTeams(teamSrc, playerSrc, venues, shots, sprites, pal, season) {
  const W = "teams";
  const teams = teamSrc.teams;
  if (!Array.isArray(teams) || teams.length < 2) fail(W, "needs at least two teams");
  const keys = teams.map(function (t) { return t.key; });
  if (keys[0] !== "hocus") fail(W, "Hocus FC must be the first team, the player's side");
  const profiles = teamSrc.profiles || fail(W, "no profiles");
  const outTeams = [], outPlayers = [];
  let shotUse = new Array(shots.keys.length).fill(0);
  teams.forEach(function (t, ti) {
    const where = "team " + t.key;
    if (keys.indexOf(t.key) !== ti) fail(where, "is listed twice");
    glyphSafe(where + " name", t.name, 14);
    glyphSafe(where + " short", t.short, 3);
    if (t.short.length !== 3) fail(where, "short must be three letters");
    const venue = venues.keys.indexOf(t.venue);
    if (venue < 0) fail(where, "venue " + t.venue + " is not in src/venues.js");
    const p = profiles[t.profile] || fail(where, "profile " + t.profile + " is not defined");
    const prof = {
      pace: intIn(where, "pace", p.pace, -2, 2), passRate: intIn(where, "passRate", p.passRate, 0, 16), shootDist: intIn(where, "shootDist", p.shootDist, 64, 320),
      dirty: intIn(where, "dirty", p.dirty, 0, 16), press: intIn(where, "press", p.press, 8, 64), line: intIn(where, "line", p.line, -64, 64),
      rush: intIn(where, "rush", p.rush, 0, 48), superUse: intIn(where, "superUse", p.superUse, 0, 16)
    };
    let teamShot = -1;
    if (ti === 0) { if (t.shot !== null) fail(where, "Hocus players carry their own shots; leave the team shot null"); }
    else {
      teamShot = shots.keys.indexOf(t.shot);
      if (teamShot < 0) fail(where, "shot " + t.shot + " is not in src/shots.js");
    }
    const squad = playerSrc[t.key];
    if (!Array.isArray(squad)) fail(where, "has no squad in src/players.js");
    const want = ti === 0 ? 12 : 6;
    if (squad.length !== want) fail(where, "needs " + want + " players, has " + squad.length);
    let captains = 0, keepers = 0;
    const tags = {};
    const players = squad.map(function (pl, pi) {
      const pw = where + " player " + pi;
      glyphSafe(pw + " name", pl.name, 16);
      glyphSafe(pw + " tag", pl.tag, 8);
      if (tags[pl.tag]) fail(pw, "tag " + pl.tag + " is used twice in the squad");
      tags[pl.tag] = 1;
      if (POS[pl.pos] === undefined) fail(pw, "pos must be GK, DEF, MID or FWD");
      if (ti > 0 && pl.pos !== SHAPE[pi]) fail(pw, "a six man squad is listed GK, DEF, DEF, MID, FWD, FWD; this one is " + pl.pos);
      if (pl.pos === "GK") keepers++;
      if (pl.captain) captains++;
      intIn(pw, "head", pl.head, 0, sprites.heads.length - 1);
      intIn(pw, "skin", pl.skin, 0, pal.skin.count - 1);
      intIn(pw, "hair", pl.hair, 0, pal.hair.count - 1);
      ["spd", "pow", "ctl", "tkl", "sta", "kpr"].forEach(function (s) { intIn(pw, s, pl[s], 1, 15); });
      let shot = teamShot;
      if (ti === 0) {
        shot = shots.keys.indexOf(pl.shot);
        if (shot < 0) fail(pw, "shot " + pl.shot + " is not in src/shots.js");
      } else if (pl.shot !== undefined) fail(pw, "uses its team's shot; leave shot out");
      shotUse[shot]++;
      return { name: pl.name, tag: pl.tag, pos: POS[pl.pos], head: pl.head, skin: pl.skin, hair: pl.hair, spd: pl.spd, pow: pl.pow, ctl: pl.ctl,
        tkl: pl.tkl, sta: pl.sta, kpr: pl.kpr, shot: shot, captain: pl.captain ? 1 : 0 };
    });
    if (ti === 0) {
      if (captains !== 1 || !squad[0].captain || squad[0].name !== "SAM TOTAL") fail(where, "Sam Total is the one captain and is listed first");
      if (keepers < 2) fail(where, "needs at least two keepers");
      const count = function (pos) { return squad.filter(function (pl) { return pl.pos === pos; }).length; };
      if (count("DEF") < 2 || count("MID") < 1 || count("FWD") < 2) fail(where, "cannot field two defenders, a midfielder and two forwards");
    } else if (captains) fail(where, "only Hocus has a captain");
    outTeams.push({ key: t.key, name: t.name, short: t.short, rating: intIn(where, "rating", t.rating, 1, 15), venue: venue, shot: teamShot,
      pace: prof.pace, passRate: prof.passRate, shootDist: prof.shootDist, dirty: prof.dirty, press: prof.press, line: prof.line, rush: prof.rush, superUse: prof.superUse });
    outPlayers.push(players);
  });
  shotUse.forEach(function (n, i) { if (!n) fail("shots", shots.keys[i] + " is not used by any player or team"); });
  return { teams: outTeams, players: outPlayers, keys: keys };
}

/* ===== KIT CLASHES ===== */
// A kit is worn as listed unless the two shirts are too close to tell apart, in which
// case the away side changes. Distance is a weighted RGB sum, integers only.
function colourDist(a, b) {
  const dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return 2 * dr * dr + 4 * dg * dg + 3 * db * db;
}
const CLASH = 3 * 64 * 64 * 3;
// Per fixture, home team h against away team a: byte 0 is 1 when the away side changes
// to its away kit, bytes 1 and 2 are the keeper kits the two keepers wear, the first in
// each team's list that stands out from both outfield shirts and the other keeper.
function buildClash(teams, teamSrc, pal) {
  const n = teams.length, table = new Uint8Array(n * n * 3);
  const prefs = teamSrc.teams.map(function (t) {
    if (!Array.isArray(t.gk) || !t.gk.length) fail("teams", t.key + ".gk must list keeper kits");
    return t.gk.map(function (k) { const i = pal.keeperKeys.indexOf(k); if (i < 0) fail("teams", t.key + " keeper kit " + k + " is not in src/palette.js"); return i; });
  });
  for (let h = 0; h < n; h++) for (let a = 0; a < n; a++) {
    if (h === a) continue;
    const H = teamSrc.teams[h], Aw = teamSrc.teams[a];
    const hs = parseHexColour("kits", H.key, H.home[1]);
    const as = parseHexColour("kits", Aw.key, Aw.home[1]), aa = parseHexColour("kits", Aw.key, Aw.away[1]);
    let pick = 0;
    if (colourDist(hs, as) < CLASH) {
      if (colourDist(hs, aa) < CLASH) fail("kits", H.key + " at home and " + Aw.key + " clash in both of the away side's kits");
      pick = 1;
    }
    const worn = pick ? aa : as;
    const free = function (k, other) {
      const c = pal.keeperShirts[k];
      return colourDist(c, hs) >= CLASH && colourDist(c, worn) >= CLASH && (other < 0 || colourDist(c, pal.keeperShirts[other]) >= CLASH);
    };
    let hk = -1, ak = -1;
    prefs[h].forEach(function (k) { if (hk < 0 && free(k, -1)) hk = k; });
    if (hk < 0) fail("kits", H.key + " has no keeper kit that stands out against " + Aw.key);
    prefs[a].forEach(function (k) { if (ak < 0 && free(k, hk)) ak = k; });
    if (ak < 0) fail("kits", Aw.key + " has no keeper kit that stands out at " + H.key);
    const at = (h * n + a) * 3;
    table[at] = pick; table[at + 1] = hk; table[at + 2] = ak;
  }
  return table;
}

/* ===== VENUES ===== */
function buildVenues(src) {
  const W = "venues";
  const sKeys = Object.keys(src.surfaces || fail(W, "no surfaces"));
  const surfaces = sKeys.map(function (k) {
    const s = src.surfaces[k], w = "surface " + k;
    return { key: k, roll: intIn(w, "roll", s.roll, 128, 256), air: intIn(w, "air", s.air, 200, 256), bounce: intIn(w, "bounce", s.bounce, 0, 240),
      accel: intIn(w, "accel", s.accel, 4, 128), top: intIn(w, "top", s.top, 128, 320), slide: intIn(w, "slide", s.slide, 64, 640), puddle: intIn(w, "puddle", s.puddle, 128, 256) };
  });
  const wKeys = Object.keys(src.weathers || fail(W, "no weathers"));
  const weathers = wKeys.map(function (k) {
    const s = src.weathers[k], w = "weather " + k;
    const bolt = s.bolt === 0 ? [0, 0] : s.bolt;
    if (!Array.isArray(bolt) || bolt.length !== 2 || !isInt(bolt[0]) || !isInt(bolt[1]) || bolt[0] > bolt[1]) fail(w, "bolt must be 0 or [min, max] ticks");
    if (bolt[0] && (s.puddles | 0) === 0) fail(w, "lightning strikes puddles, so a weather with bolts needs puddles");
    if (!Array.isArray(s.tint) || s.tint.length !== 3) fail(w, "tint needs three channels");
    s.tint.forEach(function (c) { intIn(w, "tint", c, 64, 256); });
    const windMin = intIn(w, "windMin", s.windMin, 0, 4), windMax = intIn(w, "windMax", s.windMax, 0, 4);
    if (windMin > windMax) fail(w, "windMin is over windMax");
    return { key: k, rain: intIn(w, "rain", s.rain, 0, 96), snow: intIn(w, "snow", s.snow, 0, 96), windMin: windMin, windMax: windMax, gust: intIn(w, "gust", s.gust, 0, 1),
      puddles: intIn(w, "puddles", s.puddles, 0, 16), boltMin: bolt[0], boltMax: bolt[1], tr: s.tint[0], tg: s.tint[1], tb: s.tint[2] };
  });
  const venues = (src.venues || fail(W, "no venues")).map(function (v, i) {
    const w = "venue " + v.key;
    glyphSafe(w + " name", v.name, 18);
    const surface = sKeys.indexOf(v.surface), weather = wKeys.indexOf(v.weather), backdrop = BACKDROPS.indexOf(v.backdrop);
    if (surface < 0) fail(w, "surface " + v.surface + " is not defined");
    if (weather < 0) fail(w, "weather " + v.weather + " is not defined");
    if (backdrop < 0) fail(w, "backdrop must be one of " + BACKDROPS.join(", "));
    return { key: v.key, name: v.name, surface: surface, weather: weather, backdrop: backdrop, stripes: intIn(w, "stripes", v.stripes, 0, 128), index: i };
  });
  return { surfaces: surfaces, weathers: weathers, venues: venues, keys: venues.map(function (v) { return v.key; }), surfaceKeys: sKeys, weatherKeys: wKeys };
}

/* ===== SHOTS ===== */
// The cartridge's shot functions, as the tool runs them. A shot state is
// [x, y, z, sx, sy, sz, tx, ty, tz, dirU, sgnV, seg, pt, n, dx, dy, dz, wave] in 24.8 where it is a
// position; wave is the bend's last offset across, which the cartridge uses to place decoys.
function shotStart(fx, segs, off, st) {
  const k = off + st[11] * SEG_STRIDE, kind = segs[k];
  st[3] = st[0]; st[4] = st[1]; st[5] = st[2]; st[12] = 0;
  if (kind === SEG.TRAVEL) {
    const frac = segs[k + 1], speed = segs[k + 2] * 16;
    st[14] = fx.mul(st[6] - st[0], frac); st[15] = fx.mul(st[7] - st[1], frac); st[16] = fx.mul(st[8] - st[2], frac);
    const len = fx.dist(fx.dist(st[14], st[15]), st[16]);
    let n = fx.div(len, speed) >> 8;
    if (n < 1) n = 1;
    st[13] = n;
  } else if (kind === SEG.MOVE) {
    st[14] = segs[k + 1] * ONE * st[9]; st[15] = segs[k + 2] * ONE * st[10]; st[16] = segs[k + 3] * ONE;
    st[13] = segs[k + 4];
  } else if (kind === SEG.LOOP) st[13] = segs[k + 2];
  else st[13] = segs[k + 1];
}
function shotPos(fx, segs, off, st) {
  const k = off + st[11] * SEG_STRIDE, kind = segs[k], pt = st[12], n = st[13];
  const f = fx.div(pt, n);
  st[17] = 0;
  if (kind === SEG.TRAVEL || kind === SEG.MOVE) {
    st[0] = st[3] + fx.mul(st[14], f); st[1] = st[4] + fx.mul(st[15], f); st[2] = st[5] + fx.mul(st[16], f);
    if (kind === SEG.TRAVEL && segs[k + 3]) {
      const w = segs[k + 4] * fx.sin((segs[k + 5] * f) >> 1);
      if (segs[k + 3] === 1) { st[1] += w * st[10]; st[17] = w * st[10]; } else st[2] += w;
    }
  } else if (kind === SEG.LOOP) {
    const r = segs[k + 1], a = f & 255, u = r * fx.sin(a), v = r * (ONE - fx.cos(a));
    st[0] = st[3] + u * st[9];
    if (segs[k + 3] === 1) { st[1] = st[4] + v * st[10]; st[2] = st[5]; }
    else { st[1] = st[4]; st[2] = st[5] + v; }
    if (f >= ONE) { st[0] = st[3]; st[1] = st[4]; st[2] = st[5]; }
  } else { st[0] = st[3]; st[1] = st[4]; st[2] = st[5]; }
}
// One tick of a program; returns false when it has finished.
function shotTick(fx, segs, off, len, st) {
  st[12]++;
  shotPos(fx, segs, off, st);
  if (st[12] >= st[13]) {
    st[11]++;
    if (st[11] >= len) return false;
    shotStart(fx, segs, off, st);
  }
  return true;
}

function buildShots(src, fx) {
  const W = "shots";
  const list = src.shots;
  if (!Array.isArray(list) || !list.length) fail(W, "no shots");
  const keys = [], names = [], power = [], tz = [], flags = [], ghosts = [], off = [], len = [], ticks = [], peak = [];
  const segs = [];
  list.forEach(function (s) {
    const w = "shot " + s.key;
    if (keys.indexOf(s.key) >= 0) fail(w, "is listed twice");
    keys.push(s.key);
    names.push(glyphSafe(w + " name", s.name, 18));
    power.push(intIn(w, "power", s.power, 64, 255));
    tz.push(intIn(w, "tz", s.tz, 0, BAR_Z - 4));
    let fl = 0;
    for (const c of (s.flags || "")) { if (SF[c] === undefined) fail(w, "flag " + c + " is not one of " + Object.keys(SF).join("")); fl |= SF[c]; }
    flags.push(fl);
    const g = s.ghosts === undefined ? 0 : intIn(w, "ghosts", s.ghosts, 1, 2);
    if (!!g !== !!(fl & SF.S)) fail(w, "ghosts and the S flag go together");
    ghosts.push(g);
    if (!Array.isArray(s.segs) || !s.segs.length || s.segs.length > 12) fail(w, "needs 1 to 12 segments");
    off.push(segs.length); len.push(s.segs.length);
    s.segs.forEach(function (sg, i) {
      const sw = w + " segment " + i, row = [0, 0, 0, 0, 0, 0, 0, 0];
      if (sg[0] === "travel") {
        row[0] = SEG.TRAVEL; row[1] = intIn(sw, "frac", sg[1], 16, 256); row[2] = intIn(sw, "speed", sg[2], 24, 192);
        row[3] = intIn(sw, "axis", sg[3], 0, 2); row[4] = intIn(sw, "amp", sg[4], -96, 96); row[5] = intIn(sw, "half", sg[5], 0, 6);
        if (row[3] && !row[5]) fail(sw, "a bend needs at least one half turn");
      } else if (sg[0] === "move") {
        row[0] = SEG.MOVE; row[1] = intIn(sw, "du", sg[1], -96, 96); row[2] = intIn(sw, "dv", sg[2], -96, 96); row[3] = intIn(sw, "dz", sg[3], -96, 96);
        row[4] = intIn(sw, "ticks", sg[4], 1, 60);
      } else if (sg[0] === "loop") {
        row[0] = SEG.LOOP; row[1] = intIn(sw, "r", sg[1], 8, 48); row[2] = intIn(sw, "ticks", sg[2], 8, 60); row[3] = intIn(sw, "plane", sg[3], 1, 2);
      } else if (sg[0] === "hold") {
        row[0] = SEG.HOLD; row[1] = intIn(sw, "ticks", sg[1], 1, 30);
      } else fail(sw, "kind must be travel, move, loop or hold");
      Array.prototype.push.apply(segs, row);
    });
    const last = s.segs[s.segs.length - 1];
    if (last[0] !== "travel" || last[1] !== 256) fail(w, "must end with a travel of 256, which is what lands it on the target");
  });

  /* fly each program from nine launch points, both ends and both aims */
  const st = new Int32Array(18);
  keys.forEach(function (key, si) {
    let worst = 0, top = 0;
    [96, 160, 224].forEach(function (d) {
      [-64, 0, 64].forEach(function (lat) {
        [1, -1].forEach(function (dir) {
          [1, -1].forEach(function (aim) {
            const goalX = dir > 0 ? RIGHT_X : LEFT_X;
            st.fill(0);
            st[0] = (goalX - dir * d) * ONE; st[1] = (MID_Y + lat) * ONE; st[2] = 4 * ONE;
            st[6] = (goalX + dir * 6) * ONE; st[7] = (MID_Y + aim * 18) * ONE; st[8] = tz[si] * ONE;
            st[9] = dir; st[10] = aim;
            shotStart(fx, segs, off[si], st);
            let t = 0;
            while (shotTick(fx, segs, off[si], len[si], st)) {
              t++;
              const x = st[0] >> 8, y = st[1] >> 8, z = st[2] >> 8;
              if (x < 4 || x > WORLD_W - 4 || y < 8 || y > WORLD_H - 8 || z < 0 || z > 160) fail("shot " + key, "leaves the world at (" + x + ", " + y + ", " + z + ") from " + d + " px out, " + lat + " across");
              if (z > top) top = z;
              if (t > 240) fail("shot " + key, "has not arrived after 240 ticks from " + d + " px out");
            }
            const fy = st[1] >> 8, fz = st[2] >> 8, fxp = st[0] >> 8;
            if (fy <= GOAL_Y0 || fy >= GOAL_Y1 || fz >= BAR_Z || (dir > 0 ? fxp < RIGHT_X : fxp > LEFT_X)) fail("shot " + key, "misses the goal from " + d + " px out, " + lat + " across, ending at (" + fxp + ", " + fy + ", " + fz + ")");
            if (d === 160 && lat === 0) worst = t > worst ? t : worst;
          });
        });
      });
    });
    ticks.push(worst); peak.push(top);
  });
  return { keys: keys, names: names, power: power, tz: tz, flags: flags, ghosts: ghosts, off: off, len: len, segs: segs, ticks: ticks, peak: peak };
}

/* ===== SEASON ===== */
function buildSeason(src, teamKeys) {
  const W = "season";
  const league = (src.league || fail(W, "no league")).map(function (k) {
    const i = teamKeys.indexOf(k);
    if (i < 0) fail(W, "league team " + k + " is not in src/teams.js");
    return i;
  });
  if (league.length !== 8) fail(W, "the league is eight teams");
  if (league[0] !== 0) fail(W, "Hocus heads the league list");
  const finalist = teamKeys.indexOf(src.finalist);
  if (finalist < 0) fail(W, "finalist " + src.finalist + " is not a team");
  if (league.indexOf(finalist) >= 0) fail(W, "HMRC waits in the final and is not in the league");
  /* the circle method: team 0 stays, the rest rotate */
  const fixtures = [];
  const rest = league.slice(1);
  for (let r = 0; r < 7; r++) {
    const arr = [league[0]].concat(rest.slice(r).concat(rest.slice(0, r)));
    for (let i = 0; i < 4; i++) {
      let a = arr[i], b = arr[7 - i];
      if (((r + i) & 1) === 1) { const t = a; a = b; b = t; }
      fixtures.push(a, b);
    }
  }
  /* each pair once, nobody twice in a round, Hocus alternating */
  const seen = {};
  for (let r = 0; r < 7; r++) {
    const inRound = {};
    for (let i = 0; i < 4; i++) {
      const a = fixtures[(r * 4 + i) * 2], b = fixtures[(r * 4 + i) * 2 + 1];
      if (inRound[a] || inRound[b]) fail(W, "round " + r + " has a team playing twice");
      inRound[a] = inRound[b] = 1;
      const key = a < b ? a + "-" + b : b + "-" + a;
      if (seen[key]) fail(W, "teams " + key + " meet twice");
      seen[key] = 1;
    }
    const mine = fixtures[r * 8] === 0 ? 1 : (fixtures[r * 8 + 1] === 0 ? 2 : 0);
    if (!mine) fail(W, "Hocus is not in the first fixture of round " + r);
    if (r > 0) {
      const prev = fixtures[(r - 1) * 8] === 0 ? 1 : 2;
      if (prev === mine) fail(W, "Hocus plays " + (mine === 1 ? "at home" : "away") + " twice running in round " + r);
    }
  }
  if (Object.keys(seen).length !== 28) fail(W, "the round robin is not complete");
  if (!Array.isArray(src.appeals) || src.appeals.length !== 3) fail(W, "the appeals are three rounds");
  src.appeals.forEach(function (n, i) { glyphSafe(W + " appeal " + i, n, 20); });
  const rg = src.regime || fail(W, "no regime");
  if (!Array.isArray(src.halves) || src.halves.length !== 3) fail(W, "halves lists SHORT, STANDARD and LONG");
  src.halves.forEach(function (h) { intIn(W, "half", h, 1800, 36000); if (h % 6) fail(W, "a half must split into six whole months, " + h + " does not"); });
  if (!Array.isArray(src.months) || src.months.length !== 12) fail(W, "months lists the twelve months of the tax year");
  src.months.forEach(function (m) { glyphSafe(W + " month", m, 3); });
  return {
    league: league, finalist: finalist, fixtures: fixtures,
    win: intIn(W, "win", src.points.win, 1, 9), draw: intIn(W, "draw", src.points.draw, 0, 9), loss: intIn(W, "loss", src.points.loss, 0, 9),
    appeals: src.appeals, lateAppeals: intIn(W, "lateAppeals", src.lateAppeals, 0, 3),
    threshold: intIn(W, "threshold", rg.threshold, 2, 12), foul: intIn(W, "foul", rg.foul, 1, 4), box: intIn(W, "box", rg.box, 1, 6), expireMonths: intIn(W, "expireMonths", rg.expireMonths, 1, 6),
    allowance: intIn(W, "allowance", src.allowance, 0, 9), halves: src.halves, kicks: intIn(W, "kicks", src.shootout.kicks, 3, 10), months: src.months
  };
}

/* ===== EMIT ===== */
const PREAMBLE = [
  "// GENERATED FILE. DO NOT EDIT.",
  "// Produced by tools/build-goal-seek.js from games/goal-seek/src.",
  "// Every number here is an integer, in 24.8 where it is fractional. Edit the",
  "// sources and run the tool; a hand edit is overwritten and cannot be reviewed.",
  "",
  "var GOAL_SEEK_ASSETS = (function () {",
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
const POSTAMBLE = ["  };", "})();", "if (typeof module !== \"undefined\" && module.exports) module.exports = GOAL_SEEK_ASSETS;", ""];
function sprLit(s) {
  let extra = "";
  if (s.nx !== undefined) extra = ",nx:" + s.nx + ",ny:" + s.ny + ",hv:" + s.hv;
  return "{w:" + s.w + ",h:" + s.h + ",ax:" + s.ax + ",ay:" + s.ay + extra + ",data:U8(" + JSON.stringify(hex(s.data)) + ")}";
}

function emit(pal, sprites, tm, clash, ven, shots, season) {
  const L = [];
  L.push("    VERSION: " + VERSION + ", ONE: " + ONE + ",");
  L.push("    SEG: " + objLit(SEG) + ", SEG_STRIDE: " + SEG_STRIDE + ", SF: " + objLit(SF) + ", POS: " + objLit(POS) + ",");
  L.push("    BACKDROPS: " + strs(BACKDROPS) + ",");
  L.push("    palette: U8(" + hexLines(pal.rgb, "      ") + "),");
  ["ui", "ph", "fx", "sc"].forEach(function (g) { L.push("    " + g + ": " + objLit(pal[g]) + ","); });
  L.push("    kitBase: " + pal.kitBase + ", gkBase: " + pal.gkBase + ", skinBase: " + pal.skin.base + ", hairBase: " + pal.hair.base + ",");
  L.push("    scenery: { base: " + pal.sc[Object.keys(pal.sc)[0]] + ", count: " + pal.sceneryCount + ", names: " + strs(pal.sceneryNames) + ", blocks: [");
  pal.sceneryBlocks.forEach(function (b, i) { L.push("      U8(" + hexLines(b, "        ") + ")" + (i === pal.sceneryBlocks.length - 1 ? "" : ",")); });
  L.push("    ] },");
  L.push("    teams: [");
  tm.teams.forEach(function (t, i) { L.push("      " + objLit(t) + (i === tm.teams.length - 1 ? "" : ",")); });
  L.push("    ],");
  L.push("    clash: U8(" + JSON.stringify(hex(clash)) + "),");
  L.push("    players: [");
  tm.players.forEach(function (sq, i) {
    L.push("      [" + sq.map(objLit).join(",\n       ") + "]" + (i === tm.players.length - 1 ? "" : ","));
  });
  L.push("    ],");
  L.push("    surfaces: [" + ven.surfaces.map(objLit).join(",\n      ") + "],");
  L.push("    weathers: [" + ven.weathers.map(objLit).join(",\n      ") + "],");
  L.push("    venues: [" + ven.venues.map(objLit).join(",\n      ") + "],");
  L.push("    shots: { count: " + shots.keys.length + ", keys: " + strs(shots.keys) + ", names: " + strs(shots.names) + ",");
  L.push("      power: " + ints(shots.power) + ", tz: " + ints(shots.tz) + ", flags: " + ints(shots.flags) + ", ghosts: " + ints(shots.ghosts) + ",");
  L.push("      off: " + ints(shots.off) + ", len: " + ints(shots.len) + ", ticks: " + ints(shots.ticks) + ", peak: " + ints(shots.peak) + ",");
  L.push("      segs: I32(" + ints(shots.segs) + ") },");
  L.push("    season: { league: " + ints(season.league) + ", finalist: " + season.finalist + ", fixtures: U8(" + JSON.stringify(hex(season.fixtures)) + "),");
  L.push("      win: " + season.win + ", draw: " + season.draw + ", loss: " + season.loss + ", appeals: " + strs(season.appeals) + ", lateAppeals: " + season.lateAppeals + ",");
  L.push("      threshold: " + season.threshold + ", foul: " + season.foul + ", box: " + season.box + ", expireMonths: " + season.expireMonths + ",");
  L.push("      allowance: " + season.allowance + ", halves: " + ints(season.halves) + ", kicks: " + season.kicks + ", months: " + strs(season.months) + " },");
  L.push("    sprites: {");
  L.push("      bodyNames: " + strs(sprites.bodyNames) + ",");
  L.push("      body: [" + sprites.body.map(sprLit).join(",\n        ") + "],");
  L.push("      wideNames: " + strs(sprites.wideNames) + ",");
  L.push("      wide: [" + sprites.wide.map(sprLit).join(",\n        ") + "],");
  L.push("      heads: [" + sprites.heads.map(function (st) { return "[" + st.map(sprLit).join(",") + "]"; }).join(",\n        ") + "],");
  const names = Object.keys(sprites.named);
  names.forEach(function (k, i) { L.push("      " + k + ": [" + sprites.named[k].map(sprLit).join(",") + "]" + (i === names.length - 1 ? "" : ",")); });
  L.push("    },");
  const music = {};
  MUSIC_SLOTS.forEach(function (slot) {
    music[slot] = null;
    MUSIC_FILES[slot].forEach(function (f) { if (music[slot] === null && fs.existsSync(path.join(ROOT, "games", "goal-seek", f))) music[slot] = f; });
  });
  L.push("    music: { slots: " + strs(MUSIC_SLOTS) + ", files: [" + MUSIC_SLOTS.map(function (s) { return music[s] === null ? "null" : JSON.stringify(music[s]); }).join(",") + "] },");
  L.push("    meta: {name:" + JSON.stringify("GOAL SEEK") + ",teams:" + tm.teams.length + ",venues:" + ven.venues.length + ",shots:" + shots.keys.length + "}");
  return PREAMBLE.concat(L).concat(POSTAMBLE).join("\n");
}

/* ===== EMIT, FIRMWARE ===== */
// The same tables for firmware/cartridges/goal-seek: assets.h declares one const
// struct shaped like GOAL_SEEK_ASSETS, so the C reads A->teams[ti].rating where the
// JS reads A.teams[ti].rating, and assets.c holds every byte in const arrays, which
// the device keeps in flash. Built from the same objects as assets.js in the same
// run. A record's C struct is taken from its keys in order: a string is a
// const char *, a number an int32_t, and a key that is a C word gets a trailing _.
const C_WORDS = ["auto", "break", "case", "char", "const", "continue", "default", "do", "double", "else", "enum", "extern", "float", "for", "goto", "if",
  "inline", "int", "long", "register", "restrict", "return", "short", "signed", "sizeof", "static", "struct", "switch", "typedef", "union", "unsigned", "void",
  "volatile", "while"];
function cIdent(where, k) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(k)) fail("firmware", where + " key " + JSON.stringify(k) + " is not a C identifier");
  return C_WORDS.indexOf(k) >= 0 ? k + "_" : k;
}
function cStr(where, s) {
  if (s === null) return "NULL";
  if (typeof s !== "string") fail("firmware", where + " " + JSON.stringify(s) + " is not a string");
  let out = "\"";
  for (const ch of s) {
    if (ch === "£") out += "\\302\\243";
    else if (/^[\x20-\x7e]$/.test(ch)) out += (ch === "\\" || ch === "\"") ? "\\" + ch : ch;
    else fail("firmware", where + " " + JSON.stringify(s) + " has a character the font does not carry");
  }
  return out + "\"";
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
function cRecordType(where, o, name) {
  const fields = Object.keys(o).map(function (k) {
    const v = o[k];
    if (typeof v === "string") return "const char *" + cIdent(where, k) + ";";
    if (isInt(v) || typeof v === "boolean") return "int32_t " + cIdent(where, k) + ";";
    return fail("firmware", where + "." + k + " is neither a string nor an integer");
  });
  return "typedef struct { " + fields.join(" ") + " } " + name + ";";
}
function cRecord(where, o, keys) {
  if (Object.keys(o).join(",") !== keys.join(",")) fail("firmware", where + " has keys " + Object.keys(o).join(",") + ", the first record " + keys.join(","));
  return "{ " + keys.map(function (k) { const v = o[k]; return typeof v === "string" ? cStr(where, v) : String(typeof v === "boolean" ? (v ? 1 : 0) : v); }).join(", ") + " }";
}
function cStrs(where, a) { return "{ " + a.map(function (s) { return cStr(where, s); }).join(", ") + " }"; }

const C_BANNER = [
  "/* GENERATED FILE. DO NOT EDIT. Produced by tools/build-goal-seek.js from",
  "   games/goal-seek/src, in the same run that writes games/goal-seek/assets.js,",
  "   so the emulator and the firmware carry the same bytes. Edit the sources and run",
  "   the tool; a hand edit is overwritten and cannot be reviewed. */"
];

function emitC(pal, sprites, tm, clash, ven, shots, season, music) {
  const H = [], C = [];
  const groups = ["ui", "ph", "fx", "sc"];
  const named = Object.keys(sprites.named);
  named.forEach(function (k) { cIdent("sprite", k); });
  H.push.apply(H, C_BANNER);
  H.push("#ifndef GOAL_SEEK_ASSETS_H", "#define GOAL_SEEK_ASSETS_H", "#include <stdint.h>", "#include \"console.h\"", "");
  H.push("/* The tool's shared numbers; the cartridge checks its own against these when it compiles. */");
  H.push("#define GS_ASSET_VERSION " + VERSION, "#define GS_ASSET_ONE " + ONE);
  Object.keys(SEG).forEach(function (k) { H.push("#define GS_ASSET_SEG_" + k + " " + SEG[k]); });
  H.push("#define GS_ASSET_SEG_STRIDE " + SEG_STRIDE);
  Object.keys(SF).forEach(function (k) { H.push("#define GS_ASSET_SF_" + k + " " + SF[k]); });
  Object.keys(POS).forEach(function (k) { H.push("#define GS_ASSET_POS_" + k + " " + POS[k]); });
  H.push("", "/* Table sizes: the C form of each JS .length. */");
  H.push("#define GS_TEAM_COUNT " + tm.teams.length, "#define GS_VENUE_COUNT " + ven.venues.length, "#define GS_SURFACE_COUNT " + ven.surfaces.length,
    "#define GS_WEATHER_COUNT " + ven.weathers.length, "#define GS_SHOT_COUNT " + shots.keys.length, "#define GS_SHOT_SEGS " + shots.segs.length,
    "#define GS_SCENERY_BLOCKS " + pal.sceneryBlocks.length, "#define GS_SCENERY_SLOTS " + pal.sceneryCount, "#define GS_CLASH_BYTES " + clash.length,
    "#define GS_FIXTURE_BYTES " + season.fixtures.length, "#define GS_LEAGUE_TEAMS " + season.league.length, "#define GS_APPEALS " + season.appeals.length,
    "#define GS_HALVES " + season.halves.length, "#define GS_MONTHS " + season.months.length, "#define GS_BACKDROPS " + BACKDROPS.length,
    "#define GS_BODY_FRAMES " + sprites.body.length, "#define GS_WIDE_FRAMES " + sprites.wide.length, "#define GS_HEAD_STYLES " + sprites.heads.length,
    "#define GS_HEAD_VIEWS " + sprites.heads[0].length, "#define GS_MUSIC_SLOTS " + MUSIC_SLOTS.length, "#define GS_PALETTE_BYTES " + pal.rgb.length);
  named.forEach(function (k) { H.push("#define GS_SPR_" + cUpper(k) + "_N " + sprites.named[k].length); });
  H.push("");
  sprites.heads.forEach(function (st, i) { if (st.length !== sprites.heads[0].length) fail("firmware", "head style " + i + " has " + st.length + " views, style 0 " + sprites.heads[0].length); });
  H.push("/* Palette indices by name, one struct per group. */");
  groups.forEach(function (g) {
    H.push("typedef struct { uint8_t " + Object.keys(pal[g]).map(function (k) { return cIdent("palette " + g, k); }).join(", ") + "; } gs_pal_" + g + "_t;");
  });
  H.push("typedef struct { int32_t base, count; const char *const *names; const uint8_t *const *blocks; } gs_scenery_t;");
  H.push(cRecordType("team", tm.teams[0], "gs_team_t"));
  H.push(cRecordType("player", tm.players[0][0], "gs_pdef_t"));
  H.push(cRecordType("surface", ven.surfaces[0], "gs_surface_t"));
  H.push(cRecordType("weather", ven.weathers[0], "gs_weather_t"));
  H.push(cRecordType("venue", ven.venues[0], "gs_venue_t"));
  H.push("typedef struct { int32_t count; const char *const *keys, *const *names; const int32_t *power, *tz, *flags, *ghosts, *off, *len, *ticks, *peak, *segs; } gs_shots_t;");
  H.push("typedef struct { const int32_t *league; int32_t finalist; const uint8_t *fixtures; int32_t win, draw, loss; const char *const *appeals; int32_t lateAppeals,",
    "    threshold, foul, box, expireMonths, allowance; const int32_t *halves; int32_t kicks; const char *const *months; } gs_season_t;");
  H.push("/* A body frame: the console sprite and the neck, where the head is drawn, with hv the head's view. */");
  H.push("typedef struct { con_sprite_t s; int16_t nx, ny, hv; } gs_body_t;");
  H.push("typedef struct { const char *const *bodyNames; const gs_body_t *body; const char *const *wideNames; const con_sprite_t *wide;",
    "    const con_sprite_t *const *heads; const con_sprite_t " + named.map(function (k) { return "*" + k; }).join(", ") + "; } gs_sprites_t;");
  H.push("typedef struct { const char *const *slots; const char *const *files; } gs_music_t;");
  H.push("typedef struct { const char *name; int32_t teams, venues, shots; } gs_meta_t;");
  H.push("typedef struct {", "    int32_t VERSION, ONE;", "    const char *const *BACKDROPS;", "    const uint8_t *palette;",
    "    gs_pal_ui_t ui;", "    gs_pal_ph_t ph;", "    gs_pal_fx_t fx;", "    gs_pal_sc_t sc;", "    int32_t kitBase, gkBase, skinBase, hairBase;",
    "    gs_scenery_t scenery;", "    const gs_team_t *teams;", "    const uint8_t *clash;", "    const gs_pdef_t *const *players;", "    const int32_t *squadLen;",
    "    const gs_surface_t *surfaces;", "    const gs_weather_t *weathers;", "    const gs_venue_t *venues;", "    gs_shots_t shots;", "    gs_season_t season;",
    "    gs_sprites_t sprites;", "    gs_music_t music;", "    gs_meta_t meta;", "} gs_assets_t;", "");
  H.push("extern const gs_assets_t GOAL_SEEK_ASSETS;", "", "#endif", "");

  C.push.apply(C, C_BANNER);
  C.push("#include <stddef.h>", "#include \"assets.h\"", "");
  C.push("static const char *const BACKDROPS[" + BACKDROPS.length + "] = " + cStrs("backdrop", BACKDROPS) + ";", "");
  C.push("static const uint8_t PALETTE[" + pal.rgb.length + "] = {", cBytes(pal.rgb, "    "), "};", "");
  pal.sceneryBlocks.forEach(function (b, i) { C.push("static const uint8_t SCENERY_" + i + "[" + b.length + "] = {", cBytes(b, "    "), "};"); });
  C.push("static const uint8_t *const SCENERY[" + pal.sceneryBlocks.length + "] = { " + pal.sceneryBlocks.map(function (b, i) { return "SCENERY_" + i; }).join(", ") + " };");
  C.push("static const char *const SCENERY_NAMES[" + pal.sceneryNames.length + "] = " + cStrs("scenery", pal.sceneryNames) + ";", "");
  const teamKeys = Object.keys(tm.teams[0]);
  C.push("static const gs_team_t TEAMS[" + tm.teams.length + "] = {", tm.teams.map(function (t) { return "    " + cRecord("team " + t.key, t, teamKeys); }).join(",\n"), "};", "");
  C.push("static const uint8_t CLASH[" + clash.length + "] = {", cBytes(clash, "    "), "};", "");
  const pKeys = Object.keys(tm.players[0][0]);
  tm.players.forEach(function (sq, i) {
    C.push("static const gs_pdef_t SQUAD_" + i + "[" + sq.length + "] = {", sq.map(function (p) { return "    " + cRecord("player " + p.tag, p, pKeys); }).join(",\n"), "};");
  });
  C.push("static const gs_pdef_t *const SQUADS[" + tm.players.length + "] = { " + tm.players.map(function (sq, i) { return "SQUAD_" + i; }).join(", ") + " };");
  C.push("static const int32_t SQUAD_LEN[" + tm.players.length + "] = { " + tm.players.map(function (sq) { return sq.length; }).join(", ") + " };", "");
  [["SURFACES", "gs_surface_t", ven.surfaces], ["WEATHERS", "gs_weather_t", ven.weathers], ["VENUES", "gs_venue_t", ven.venues]].forEach(function (r) {
    const keys = Object.keys(r[2][0]);
    C.push("static const " + r[1] + " " + r[0] + "[" + r[2].length + "] = {", r[2].map(function (o) { return "    " + cRecord(r[0].toLowerCase() + " " + o.key, o, keys); }).join(",\n"), "};");
  });
  C.push("");
  C.push("static const char *const SHOT_KEYS[" + shots.keys.length + "] = " + cStrs("shot", shots.keys) + ";");
  C.push("static const char *const SHOT_NAMES[" + shots.names.length + "] = " + cStrs("shot", shots.names) + ";");
  ["power", "tz", "flags", "ghosts", "off", "len", "ticks", "peak", "segs"].forEach(function (f) {
    C.push("static const int32_t SHOT_" + f.toUpperCase() + "[" + shots[f].length + "] = {", cInts(shots[f], "    "), "};");
  });
  C.push("");
  C.push("static const int32_t LEAGUE[" + season.league.length + "] = { " + season.league.join(", ") + " };");
  C.push("static const uint8_t FIXTURES[" + season.fixtures.length + "] = {", cBytes(season.fixtures, "    "), "};");
  C.push("static const char *const APPEALS[" + season.appeals.length + "] = " + cStrs("appeal", season.appeals) + ";");
  C.push("static const int32_t HALVES[" + season.halves.length + "] = { " + season.halves.join(", ") + " };");
  C.push("static const char *const MONTHS[" + season.months.length + "] = " + cStrs("month", season.months) + ";", "");
  function sprData(cname, s) { C.push("static const uint8_t " + cname + "[" + s.data.length + "] = {", cBytes(s.data, "    "), "};"); }
  function sprInit(cname, s) { return "{ " + s.w + ", " + s.h + ", " + s.ax + ", " + s.ay + ", " + cname + " }"; }
  sprites.body.forEach(function (s, i) { sprData("BODY_" + i, s); });
  C.push("static const gs_body_t BODY[" + sprites.body.length + "] = {", sprites.body.map(function (s, i) {
    return "    { " + sprInit("BODY_" + i, s) + ", " + s.nx + ", " + s.ny + ", " + s.hv + " }";
  }).join(",\n"), "};");
  C.push("static const char *const BODY_NAMES[" + sprites.bodyNames.length + "] = " + cStrs("body", sprites.bodyNames) + ";", "");
  sprites.wide.forEach(function (s, i) { sprData("WIDE_" + i, s); });
  C.push("static const con_sprite_t WIDE[" + sprites.wide.length + "] = { " + sprites.wide.map(function (s, i) { return sprInit("WIDE_" + i, s); }).join(", ") + " };");
  C.push("static const char *const WIDE_NAMES[" + sprites.wideNames.length + "] = " + cStrs("wide", sprites.wideNames) + ";", "");
  sprites.heads.forEach(function (st, i) {
    st.forEach(function (s, v) { sprData("HEAD_" + i + "_" + v, s); });
    C.push("static const con_sprite_t HEAD_" + i + "[" + st.length + "] = { " + st.map(function (s, v) { return sprInit("HEAD_" + i + "_" + v, s); }).join(", ") + " };");
  });
  C.push("static const con_sprite_t *const HEADS[" + sprites.heads.length + "] = { " + sprites.heads.map(function (st, i) { return "HEAD_" + i; }).join(", ") + " };", "");
  named.forEach(function (k) {
    const cname = "SPR_" + cUpper(k);
    sprites.named[k].forEach(function (s, i) { sprData(cname + "_" + i, s); });
    C.push("static const con_sprite_t " + cname + "[" + sprites.named[k].length + "] = { " + sprites.named[k].map(function (s, i) { return sprInit(cname + "_" + i, s); }).join(", ") + " };", "");
  });
  C.push("static const char *const MUSIC_SLOTS[" + MUSIC_SLOTS.length + "] = " + cStrs("music", MUSIC_SLOTS) + ";");
  C.push("static const char *const MUSIC_FILES[" + MUSIC_SLOTS.length + "] = { " + MUSIC_SLOTS.map(function (s) { return cStr("music", music[s]); }).join(", ") + " };", "");
  function palInit(g) { return "{ " + Object.keys(pal[g]).map(function (k) { return pal[g][k]; }).join(", ") + " }"; }
  C.push("const gs_assets_t GOAL_SEEK_ASSETS = {");
  C.push("    " + VERSION + ", " + ONE + ",", "    BACKDROPS,", "    PALETTE,");
  groups.forEach(function (g) { C.push("    " + palInit(g) + ","); });
  C.push("    " + [pal.kitBase, pal.gkBase, pal.skin.base, pal.hair.base].join(", ") + ",");
  C.push("    { " + pal.sc[Object.keys(pal.sc)[0]] + ", " + pal.sceneryCount + ", SCENERY_NAMES, SCENERY },");
  C.push("    TEAMS,", "    CLASH,", "    SQUADS,", "    SQUAD_LEN,", "    SURFACES,", "    WEATHERS,", "    VENUES,");
  C.push("    { " + shots.keys.length + ", SHOT_KEYS, SHOT_NAMES, SHOT_POWER, SHOT_TZ, SHOT_FLAGS, SHOT_GHOSTS, SHOT_OFF, SHOT_LEN, SHOT_TICKS, SHOT_PEAK, SHOT_SEGS },");
  C.push("    { LEAGUE, " + season.finalist + ", FIXTURES, " + [season.win, season.draw, season.loss].join(", ") + ", APPEALS, " +
    [season.lateAppeals, season.threshold, season.foul, season.box, season.expireMonths, season.allowance].join(", ") + ", HALVES, " + season.kicks + ", MONTHS },");
  C.push("    { BODY_NAMES, BODY, WIDE_NAMES, WIDE, HEADS, " + named.map(function (k) { return "SPR_" + cUpper(k); }).join(", ") + " },");
  C.push("    { MUSIC_SLOTS, MUSIC_FILES },");
  C.push("    { " + cStr("meta", "GOAL SEEK") + ", " + [tm.teams.length, ven.venues.length, shots.keys.length].join(", ") + " }");
  C.push("};", "");
  return { h: H.join("\n"), c: C.join("\n") };
}

/* each music slot's first file that exists, or null: emit()'s own choice, for the firmware form */
function musicFiles() {
  const music = {};
  MUSIC_SLOTS.forEach(function (slot) {
    music[slot] = null;
    MUSIC_FILES[slot].forEach(function (f) { if (music[slot] === null && fs.existsSync(path.join(ROOT, "games", "goal-seek", f))) music[slot] = f; });
  });
  return music;
}

function staticBytes(pal, sprites, shots) {
  let n = 768 + pal.sceneryBlocks.length * pal.sceneryCount * 3 + shots.segs.length * 4 + 4096;
  const add = function (s) { n += s.w * s.h; };
  sprites.body.forEach(add); sprites.wide.forEach(add);
  sprites.heads.forEach(function (st) { st.forEach(add); });
  Object.keys(sprites.named).forEach(function (k) { sprites.named[k].forEach(add); });
  return n;
}

function load(name) { return require(path.join(SRC, name)); }

function buildAll() {
  const fx = loadFx();
  const palSrc = load("palette.js"), sprSrc = load("sprites.js"), teamSrc = load("teams.js"), playerSrc = load("players.js");
  const venSrc = load("venues.js"), shotSrc = load("shots.js"), seasonSrc = load("season.js");
  const ven = buildVenues(venSrc);
  const pal = buildPalette(palSrc, teamSrc.teams || fail("teams", "no teams list"), ven.venues);
  const sprites = buildSprites(sprSrc, pal);
  const shots = buildShots(shotSrc, fx);
  const tm = buildTeams(teamSrc, playerSrc, ven, shots, sprites, pal, seasonSrc);
  const clash = buildClash(tm.teams, teamSrc, pal);
  const season = buildSeason(seasonSrc, tm.keys);
  return { fx: fx, pal: pal, sprites: sprites, shots: shots, tm: tm, clash: clash, ven: ven, season: season };
}

function buildJs() {
  const b = buildAll();
  return emit(b.pal, b.sprites, b.tm, b.clash, b.ven, b.shots, b.season);
}

function main() {
  const b = buildAll();
  const js = emit(b.pal, b.sprites, b.tm, b.clash, b.ven, b.shots, b.season);
  const bytes = staticBytes(b.pal, b.sprites, b.shots);
  if (bytes > STATIC_BUDGET) fail("budget", "static data " + bytes + " is over " + STATIC_BUDGET);
  const log = ["build-goal-seek report", "",
    "sprites    " + b.sprites.body.length + " body, " + b.sprites.wide.length + " wide, " + b.sprites.heads.length + " head styles, " + Object.keys(b.sprites.named).length + " named",
    "teams      " + b.tm.teams.length + ", " + b.tm.players.reduce(function (n, s) { return n + s.length; }, 0) + " players",
    "venues     " + b.ven.venues.length + " on " + b.ven.surfaces.length + " surfaces, " + b.ven.weathers.length + " weathers",
    "shots      " + b.shots.keys.map(function (k, i) { return k + " " + b.shots.ticks[i] + "t peak " + b.shots.peak[i]; }).join("; "),
    "season     " + (b.season.fixtures.length >> 1) + " fixtures", "",
    "static data about " + bytes + " bytes", ""].join("\n");
  const fw = emitC(b.pal, b.sprites, b.tm, b.clash, b.ven, b.shots, b.season, musicFiles());
  fs.writeFileSync(OUT_JS, js);
  if (!fs.existsSync(OUT_FW)) fs.mkdirSync(OUT_FW, { recursive: true });
  fs.writeFileSync(path.join(OUT_FW, "assets.h"), fw.h);
  fs.writeFileSync(path.join(OUT_FW, "assets.c"), fw.c);
  fs.writeFileSync(LOG, log);
  console.log("build-goal-seek: " + b.tm.teams.length + " teams, " + b.ven.venues.length + " venues, " + b.shots.keys.length + " shots, " + (b.season.fixtures.length >> 1) +
    " fixtures. Static data about " + (bytes / 1024).toFixed(1) + " KB. Wrote " + js.length + " bytes to games/goal-seek/assets.js and " +
    (fw.h.length + fw.c.length) + " to firmware/cartridges/goal-seek/assets.h and assets.c");
}

if (require.main === module) {
  try { main(); } catch (e) {
    if (e instanceof BuildError) { console.error("build-goal-seek failed. " + e.message); process.exit(1); }
    throw e;
  }
}
module.exports = { ONE: ONE, VERSION: VERSION, BuildError: BuildError, SEG: SEG, SEG_STRIDE: SEG_STRIDE, SF: SF, POS: POS, BACKDROPS: BACKDROPS,
  BODY_FRAMES: BODY_FRAMES, WIDE_FRAMES: WIDE_FRAMES, loadFx: loadFx, shotStart: shotStart, shotPos: shotPos, shotTick: shotTick,
  buildAll: buildAll, buildJs: buildJs, emitC: emitC, musicFiles: musicFiles, buildPalette: buildPalette, buildSprites: buildSprites, buildShots: buildShots, buildSeason: buildSeason, buildVenues: buildVenues,
  gridToData: gridToData, padOutline: padOutline };
