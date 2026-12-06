// Builds cartridge 07, Ledger-on-Sea, from games/ledger-on-sea/src.
//
//   node tools/build-ledger-on-sea.js            write games/ledger-on-sea/assets.js
//   node tools/build-ledger-on-sea.js --check    build in memory and report, write nothing
//   node tools/build-ledger-on-sea.js --preview  also write tools/ledger-preview/*.png (the map, the textures, the cars)
//
// What it makes, all integer by the time it is written:
//   the palette (src/palette.js) and a table that darkens any colour one step, for the
//   walls that face away from the light and for shadows on the road;
//   the district (src/district1.js): a 128 x 128 tile map of what is underfoot, how many
//   storeys stand on each tile, which facade they wear, which way each lot fronts, which
//   way each lane runs, and the street furniture;
//   the textures: 16 x 16 for the ground, 32 x 32 for a storey of wall, painted here pixel
//   by pixel, the shopfronts with their names in the shell's 5x7 font; each also halved
//   twice and as one colour, for the distance;
//   a 1024 step sine, finer than the console's 256, so the camera turns smoothly;
//   the vehicles (src/vehicles.js), each a model of boxes rendered by tools/model-render.js
//   from every heading at every size, and the lamp posts, trees and pillar boxes.
//
// The console's form of all this, and of the game, is tools/jsc's.
// Floats are used here freely; nothing written out is one.

"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const MR = require("./model-render.js");
const SR = require("./stack-render.js");
const CM = require("./car-model.js");

const ROOT = path.resolve(__dirname, "..");
const GAME = path.join(ROOT, "games", "ledger-on-sea");
const SRC = path.join(GAME, "src");
const PAL = require(path.join(SRC, "palette.js"));
const D = require(path.join(SRC, "district1.js"));
const D2 = require(path.join(SRC, "district2.js"));
const VEH = require(path.join(SRC, "vehicles.js"));
const STK = require(path.join(SRC, "stacks.js"));

const CHECK = process.argv.indexOf("--check") >= 0;
const PREVIEW = process.argv.indexOf("--preview") >= 0;
const BUDGET = { assetsFlash: 2 * 1024 * 1024 };

function fail(msg) { console.error("build-ledger-on-sea: " + msg); process.exit(1); }
function hex2rgb(h) { return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function hash2(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ===================================================================== PALETTE */
const IDX = {};
function basePalette() {
  const p = new Uint8Array(768), used = new Uint8Array(256);
  function put(i, hex, what) {
    if (i <= 0 || i > 255) fail(what + ": index " + i + " is out of range");
    if (i >= 96 && i < 120) fail(what + ": index " + i + " is the menu cover's");
    if (used[i]) fail(what + ": index " + i + " is used twice");
    used[i] = 1;
    const c = hex2rgb(hex); p[i * 3] = c[0]; p[i * 3 + 1] = c[1]; p[i * 3 + 2] = c[2];
  }
  Object.keys(PAL.ui).forEach(function (k) { put(PAL.ui[k][0], PAL.ui[k][1], "ui." + k); IDX[k] = PAL.ui[k][0]; });
  Object.keys(PAL).forEach(function (n) {
    if (n === "ui" || n === "sky") return;
    PAL[n].colours.forEach(function (h, k) { put(PAL[n].at + k, h, n + "[" + k + "]"); });
    IDX[n] = PAL[n].at;
  });
  /* the sky: bands from the top to the horizon, through the stops */
  const S = PAL.sky.stops.map(hex2rgb), n = PAL.sky.count;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1) * (S.length - 1), a = Math.min(S.length - 2, Math.floor(t)), f = t - a;
    const c = [0, 1, 2].map(function (ch) { return Math.round(S[a][ch] + (S[a + 1][ch] - S[a][ch]) * f); });
    put(PAL.sky.at + k, c.map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join(""), "sky");
  }
  IDX.sky = PAL.sky.at;
  return { p: p, used: used };
}
/* the nearest colour of the world's (not the HUD's) to an rgb */
function nearest(base, r, g, b) {
  let best = 0, bd = 1e9;
  for (let i = 32; i < 256; i++) {
    if (!base.used[i]) continue;
    const dr = base.p[i * 3] - r, dg = base.p[i * 3 + 1] - g, db = base.p[i * 3 + 2] - b, d = dr * dr * 3 + dg * dg * 4 + db * db * 2;
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
/* every colour one step darker and a little cooler: a wall facing away from the light, a shadow */
function shadeLut(base) {
  const t = new Uint8Array(256);
  for (let i = 0; i < 256; i++) t[i] = i;
  for (let i = 16; i < 256; i++) if (base.used[i]) t[i] = nearest(base, base.p[i * 3] * 0.68, base.p[i * 3 + 1] * 0.7, base.p[i * 3 + 2] * 0.78);
  return t;
}

/* ===================================================================== THE FONT
   the shell's own 5x7 glyphs, read from index.html as tools/build-console-tables.js does */
function font() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const start = html.indexOf("const G = {"), end = html.indexOf("};", start);
  if (start < 0 || end < 0) fail("the font table was not found in index.html");
  return new Function("return " + html.slice(start + "const G = ".length, end + 1) + ";")();
}
const G = font();
/* text into a strip 7 tall: the columns that are lit, as a function of x */
function textBits(s) {
  const cols = [];
  for (let i = 0; i < s.length; i++) {
    const g = G[s[i]];
    if (!g) fail("the font has no glyph for " + JSON.stringify(s[i]) + " in " + JSON.stringify(s));
    for (let x = 0; x < 5; x++) { let m = 0; for (let y = 0; y < 7; y++) if (g[y][x] === "1") m |= 1 << y; cols.push(m); }
    cols.push(0);
  }
  cols.pop();
  return cols;
}

/* ===================================================================== TEXTURES */
function tex(n) {
  const d = new Uint8Array(n * n);
  return {
    n: n, d: d,
    px: function (x, y, c) { if (x >= 0 && y >= 0 && x < n && y < n) d[y * n + x] = c; },
    rect: function (x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, c); },
    fill: function (c) { d.fill(c); }
  };
}
/* --- the ground, 16 x 16. A lane's line and a pavement's kerb lie along one edge: 0 north, 1 east, 2 south, 3 west --- */
function edge(t, side, depth, c, dashed) {
  for (let k = 0; k < 16; k++) {
    if (dashed && (k & 15) >= 9) continue;
    for (let q = 0; q < depth; q++) {
      if (side === 0) t.px(k, q, c); else if (side === 2) t.px(k, 15 - q, c);
      else if (side === 3) t.px(q, k, c); else t.px(15 - q, k, c);
    }
  }
}
function asphalt(t, seed) {
  const R = IDX.road;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const h = hash2(x, y, seed); t.px(x, y, h < 0.08 ? R : (h > 0.93 ? R + 2 : R + 1)); }
}
const FLOORS = [];                       // { name, d }
const FLOOR_ID = {};
function floorTex(name, paint) {
  const t = tex(16);
  paint(t);
  FLOOR_ID[name] = FLOORS.length;
  FLOORS.push({ name: name, d: t.d });
}
function makeFloors() {
  const R = IDX.road, Nt = IDX.nature, Wt = IDX.water;
  floorTex("void", function (t) { t.fill(Wt); });
  floorTex("asphalt", function (t) { asphalt(t, 1); });
  for (let s = 0; s < 4; s++) floorTex("lane" + s, function (t) { asphalt(t, 2 + s); edge(t, s, 1, R + 3, true); });
  for (let s = 0; s < 4; s++) floorTex("centre" + s, function (t) { asphalt(t, 6 + s); edge(t, s, 1, R + 3, false); });
  for (let s = 0; s < 4; s++) floorTex("kerb" + s, function (t) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, ((x & 7) === 0 || (y & 7) === 0) ? R + 6 : R + 7);
    edge(t, s, 2, R + 5, false);
    edge(t, s, 1, R + 4, false);                        // a yellow line in the gutter: no waiting, least of all for HMRC
  });
  floorTex("paving", function (t) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, ((x & 7) === 0 || (y & 7) === 0) ? R + 6 : R + 7); });
  floorTex("grass", function (t) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const h = hash2(x, y, 21); t.px(x, y, h < 0.2 ? Nt : (h > 0.85 ? Nt + 2 : Nt + 1)); } });
  floorTex("water", function (t) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, ((x + (y >> 1) * 3) & 7) === 0 && (y & 3) === 1 ? Wt + 2 : ((y & 3) === 3 ? Wt : Wt + 1)); });
  floorTex("planks", function (t) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, (y & 3) === 3 ? Wt + 4 : (hash2(x >> 2, y >> 2, 31) < 0.5 ? Wt + 5 : Wt + 6)); });
  floorTex("yard", function (t) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const h = hash2(x, y, 41); t.px(x, y, h < 0.1 ? IDX.concrete : (h > 0.9 ? IDX.concrete + 2 : IDX.concrete + 1)); } });
  floorTex("path", function (t) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, hash2(x, y, 51) < 0.25 ? Nt + 6 : Nt + 7); });
}
/* --- a storey of wall, 32 x 32, row 0 at the top --- */
const WALLS = [null];                    // 1-based: 0 on the map means no texture
const WALL_ID = {};
const WALL_BY_PIXELS = {};
function wallTex(name, paint, share) {
  if (WALL_ID[name]) return WALL_ID[name];
  const t = tex(32);
  paint(t);
  /* shopfronts that come out the same (a window with no letters over it) are one texture */
  if (share) {
    const k = Buffer.from(t.d).toString("latin1");
    if (WALL_BY_PIXELS[k]) { WALL_ID[name] = WALL_BY_PIXELS[k]; return WALL_ID[name]; }
    WALL_BY_PIXELS[k] = WALLS.length;
  }
  WALL_ID[name] = WALLS.length;
  WALLS.push({ name: name, d: t.d });
  if (WALLS.length > 255) fail("more than 254 wall textures: " + name);
  return WALL_ID[name];
}
function surface(t, mat, seed) {
  const m = IDX[mat === "shed" ? "metal" : mat];
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    let c;
    if (mat === "brickRed" || mat === "brickYel") {
      const row = y >> 2, off = (row & 1) * 4;
      if ((y & 3) === 3 || ((x + off) & 7) === 7) c = m;
      else c = hash2((x + off) >> 3, row, seed) < 0.3 ? m + 1 : (hash2((x + off) >> 3, row, seed + 1) < 0.15 ? m + 3 : m + 2);
    } else if (mat === "stone") {
      const row = y >> 3, off = (row & 1) * 8;
      c = (y & 7) === 7 || ((x + off) & 15) === 15 ? m + 1 : (hash2((x + off) >> 4, row, seed) < 0.3 ? m + 3 : m + 2);
    } else if (mat === "render") c = hash2(x, y, seed) < 0.05 ? m + 1 : m + 2;
    else if (mat === "concrete") c = (x & 15) === 15 || y === 31 ? m : (hash2(x, y, seed) < 0.08 ? m + 1 : m + 2);
    else if (mat === "shed") c = (x & 3) === 3 ? m : ((x & 3) === 0 ? m + 2 : m + 1);
    else if (mat === "glass") c = m + 1;
    else fail("no such material: " + mat);
    t.px(x, y, c);
  }
}
function windowAt(t, x, y, w, h) {
  const Wd = IDX.pane;
  t.rect(x - 1, y - 1, w + 2, h + 2, Wd + 3);
  t.rect(x, y, w, h, Wd + 1);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (i + j < (w >> 1)) t.px(x + i, y + j, IDX.glass + 2);   // a little sky in the corner of the pane
  t.rect(x, y + (h >> 1), w, 1, Wd + 3);
  t.rect(x + (w >> 1), y, 1, h, Wd + 3);
  t.rect(x - 2, y + h + 1, w + 4, 1, Wd + 3);                 // the sill
}
function upper(mat) {
  return wallTex(mat + ".win", function (t) {
    surface(t, mat, 7);
    if (mat === "glass") {
      for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) t.px(x, y, (x & 7) === 7 || (y & 15) === 15 ? IDX.metal + 1 : (y >= 24 ? IDX.glass : ((x + y) % 23 < 4 ? IDX.glass + 3 : IDX.glass + (((x >> 3) + (y >> 4)) & 1 ? 1 : 2))));
    } else if (mat === "concrete") { t.rect(0, 9, 32, 12, IDX.pane + 1); t.rect(0, 8, 32, 1, IDX.metal + 2); t.rect(0, 21, 32, 1, IDX.metal + 2); for (let x = 7; x < 32; x += 8) t.rect(x, 9, 1, 12, IDX.metal + 2); }
    else if (mat === "shed") { /* no windows upstairs in a shed */ }
    else windowAt(t, 10, 7, 12, 15);
  });
}
function blank(mat) { return wallTex(mat + ".blank", function (t) { surface(t, mat === "glass" ? "concrete" : mat, 9); }); }
function houseGround(mat, door, accent) {
  return wallTex(mat + (door ? ".door" + accent : ".gwin"), function (t) {
    surface(t, mat, 11);
    if (door) {
      const A = IDX.accent + accent;
      t.rect(10, 6, 12, 26, IDX.pane + 3); t.rect(11, 7, 10, 25, A);
      t.rect(13, 9, 6, 6, IDX.pane + 1);                     // the fanlight
      t.px(19, 20, IDX.car + 5);                               // the knob
      t.rect(8, 31, 16, 1, IDX.stone + 2);                     // the step
    } else windowAt(t, 9, 8, 14, 16);
  });
}
/* a shopfront: the fascia with a slice of the shop's name, the window under it, or the door */
function shopGround(mat, accent, bits, from, door, key) {
  return wallTex("shop." + key, function (t) {
    const A = IDX.accent + accent, Wd = IDX.pane;
    surface(t, mat, 13);
    t.rect(0, 2, 32, 11, A);
    t.rect(0, 2, 32, 1, IDX.pane + 3); t.rect(0, 12, 32, 1, IDX.accent + 7);
    for (let x = 0; x < 32; x++) {
      const m = from + x >= 0 && from + x < bits.length ? bits[from + x] : 0;
      for (let y = 0; y < 7; y++) if (m & (1 << y)) t.px(x, 4 + y, accent === 5 ? IDX.accent + 7 : IDX.cream);
    }
    t.rect(0, 13, 32, 15, Wd + 3);
    if (door) { t.rect(1, 14, 8, 13, Wd + 1); t.rect(23, 14, 8, 13, Wd + 1); t.rect(11, 14, 10, 18, A); t.rect(13, 16, 6, 9, Wd + 1); }
    else {
      t.rect(1, 14, 30, 13, Wd + 1);
      for (let y = 14; y < 27; y++) for (let x = 1; x < 31; x++) if (((x - y + 64) % 19) < 3) t.px(x, y, IDX.glass + 2);   // reflections
      for (let x = 4; x < 28; x += 6) t.rect(x, 22, 4, 5, IDX.accent + ((x + accent) % 7));                                // the goods
    }
    t.rect(0, 28, 32, 4, door ? IDX.stone + 1 : IDX.accent + 7);
    if (door) t.rect(11, 28, 10, 4, A);
  }, true);
}
/* a texture halved by the commonest colour of each block, and its one colour */
function halve(d, n, by) {
  const m = n / by, out = new Uint8Array(m * m), cnt = new Uint16Array(256);
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
    cnt.fill(0);
    let best = 0, bn = 0;
    for (let j = 0; j < by; j++) for (let i = 0; i < by; i++) { const c = d[(y * by + j) * n + x * by + i]; if (++cnt[c] > bn) { bn = cnt[c]; best = c; } }
    out[y * m + x] = best;
  }
  return out;
}
function meanColour(base, d) {
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i++) { r += base.p[d[i] * 3]; g += base.p[d[i] * 3 + 1]; b += base.p[d[i] * 3 + 2]; }
  return nearest(base, r / d.length, g / d.length, b / d.length);
}

/* ===================================================================== THE DISTRICT */
const N = D.size;
const FACE = { N: 0, E: 1, S: 2, W: 3 };
function buildDistrict() {
  const NN = N * N, S = D.seed;
  const floor = new Uint8Array(NN), bh = new Uint8Array(NN), bt = new Uint8Array(NN), gt = new Uint8Array(NN), fd = new Uint8Array(NN), lane = new Uint8Array(NN), prop = new Uint8Array(NN);
  const taken = new Uint8Array(NN);                       // 1 street, 2 built or laid out
  const ZONES = ["terrace", "shops", "civic", "park", "docks"], zoneOf = new Uint8Array(NN);   // 1 + the zone, 0 beyond the ring
  const FDX = [0, 1, 0, -1], FDY = [-1, 0, 1, 0];         // a step the way a face looks
  /* stand a thing on a tile: what it is in the low six bits, the way it faces in the top two */
  function stand(x, y, name, face) {
    if (!PROP_ID[name]) fail("the district wants a " + name + ", which is not among the street furniture");
    if (x >= 0 && y >= 0 && x < N && y < N) prop[y * N + x] = PROP_ID[name] | (face << 6);
  }
  const F = FLOOR_ID, at = function (x, y) { return y * N + x; };
  const inside = function (x, y) { return x >= 0 && y >= 0 && x < N && y < N; };
  /* the sea, the quay, the pier */
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) floor[at(x, y)] = y >= D.coast ? F.water : (y >= D.quay ? F.planks : F.yard);
  for (let y = D.quay; y <= D.pier.to; y++) for (let x = D.pier.x; x < D.pier.x + D.pier.w; x++) { floor[at(x, y)] = F.planks; taken[at(x, y)] = 2; }
  /* the streets. A street's rows (or columns): pavement, lanes, pavement. Lanes carry a direction:
     1 north, 2 east, 3 south, 4 west; traffic keeps left, so on an east-west street the northern
     lanes run east. */
  const H = D.streets.h, V = D.streets.v;
  const x0 = V[0][0], x1 = V[V.length - 1][0] + V[V.length - 1][1] + 1, y0 = H[0][0], y1 = H[H.length - 1][0] + H[H.length - 1][1] + 1;
  H.forEach(function (s) {
    const lanes = s[1];
    for (let k = 0; k < lanes + 2; k++) for (let x = x0; x <= x1; x++) {
      const i = at(x, s[0] + k);
      taken[i] = 1;
      if (k === 0) floor[i] = F.kerb2; else if (k === lanes + 1) floor[i] = F.kerb0;
      else {
        const half = lanes >> 1, east = k <= half;
        lane[i] = east ? 2 : 4;
        /* a line along the lane's southern edge: the centre line, a lane line, or none on the last */
        floor[i] = k === lanes ? F.asphalt : (k === half ? F.centre2 : F.lane2);
      }
    }
  });
  V.forEach(function (s) {
    const lanes = s[1];
    for (let k = 0; k < lanes + 2; k++) for (let y = y0; y <= y1; y++) {
      const i = at(s[0] + k, y), was = taken[i];
      const half = lanes >> 1, north = k >= 1 && k <= half, isLane = k >= 1 && k <= lanes;
      if (was === 1) {
        /* a crossing: lanes over lanes is open asphalt, a pavement gives way to a lane, corners stay paved */
        const crossLane = lane[i] !== 0;
        if (isLane && crossLane) { floor[i] = F.asphalt; lane[i] = 5; }
        else if (isLane) { floor[i] = F.asphalt; lane[i] = north ? 1 : 3; }
        else if (crossLane) { floor[i] = F.asphalt; }
        else floor[i] = F.paving;
        continue;
      }
      taken[i] = 1;
      if (k === 0) floor[i] = F.kerb1; else if (k === lanes + 1) floor[i] = F.kerb3;
      else {
        lane[i] = north ? 1 : 3;
        floor[i] = k === lanes ? F.asphalt : (k === half ? F.centre1 : F.lane1);
      }
    }
  });
  /* the ring's outer pavement runs unbroken: the streets that meet it end there, they do not cross it */
  for (let x = x0; x <= x1; x++) {
    lane[at(x, y0)] = 0; floor[at(x, y0)] = x === x0 || x === x1 ? F.paving : F.kerb2;
    lane[at(x, y1)] = 0; floor[at(x, y1)] = x === x0 || x === x1 ? F.paving : F.kerb0;
  }
  for (let y = y0 + 1; y < y1; y++) {
    lane[at(x0, y)] = 0; floor[at(x0, y)] = F.kerb1;
    lane[at(x1, y)] = 0; floor[at(x1, y)] = F.kerb3;
  }
  /* a lot: a building standing on a rectangle, fronting one way */
  const signs = D.signs.slice(), usedSigns = [];
  let lots = 0, yards = 0;
  function building(bx, by, w, h, face, storeys, mat, ground) {
    const up = upper(mat);
    blank(mat);
    for (let y = by; y < by + h; y++) for (let x = bx; x < bx + w; x++) {
      if (!inside(x, y) || taken[at(x, y)]) continue;
      const i = at(x, y);
      taken[i] = 2; bh[i] = storeys; bt[i] = up; fd[i] = face; gt[i] = 0;
    }
    /* the front row, as the street sees it from left to right */
    const n = face === FACE.N || face === FACE.S ? w : h;
    for (let k = 0; k < n; k++) {
      let x, y;
      if (face === FACE.S) { x = bx + k; y = by + h - 1; } else if (face === FACE.N) { x = bx + w - 1 - k; y = by; }
      else if (face === FACE.W) { x = bx; y = by + k; } else { x = bx + w - 1; y = by + h - 1 - k; }
      if (inside(x, y) && bh[at(x, y)] === storeys) gt[at(x, y)] = ground(k, n);
    }
    lots++;
  }
  function houseFront(mat, seed) {
    const accent = Math.floor(hash2(seed, 3, S) * 7);
    return function (k, n) { return houseGround(mat, k === (n >> 1), accent); };
  }
  function shopFront(mat, w, seed) {
    /* the longest unused name that fits: five letters a tile, a letter's gap at each end */
    let pick = -1;
    for (let k = 0; k < signs.length; k++) if (signs[k].length <= w * 5 - 2 && (pick < 0 || signs[k].length > signs[pick].length)) pick = k;
    const name = pick >= 0 ? signs.splice(pick, 1)[0] : "";
    if (name) usedSigns.push(name);
    const bits = name ? textBits(name) : [], accent = Math.floor(hash2(seed, 5, S) * 7), start = -((w * 32 - bits.length) >> 1);
    const door = w >> 1;
    return function (k, n) { return shopGround(mat, accent, bits, start + k * 32, k === door, (name || "plain" + accent + mat) + "." + mat + "." + accent + "." + k + "." + n); };
  }
  function fillSide(rx, ry, rw, rh, face, Z, zone) {
    /* march lots along the side that fronts the street */
    const along = face === FACE.N || face === FACE.S ? rw : rh;
    let k = 0;
    while (k < along) {
      const seed = lots * 7 + yards * 13 + k + rx * 31 + ry * 17;
      let w = Z.lot[0] + Math.floor(hash2(seed, 1, S) * (Z.lot[1] - Z.lot[0] + 1));
      if (along - k - w < Z.lot[0]) w = along - k;
      const bx = face === FACE.N || face === FACE.S ? rx + k : rx, by = face === FACE.N || face === FACE.S ? ry : ry + k;
      const bw = face === FACE.N || face === FACE.S ? w : rw, bhh = face === FACE.N || face === FACE.S ? rh : w;
      if (hash2(seed, 2, S) * 256 < Z.gap) {
        for (let y = by; y < by + bhh; y++) for (let x = bx; x < bx + bw; x++) if (!taken[at(x, y)]) { taken[at(x, y)] = 2; floor[at(x, y)] = F.yard; }
        yards++;
        /* what is left in an open yard: n along its front, depth rows in from the street */
        const front = face === FACE.N || face === FACE.S ? bw : bhh;
        const put = function (n, depth, name) {
          const x = face === FACE.W ? bx + depth : (face === FACE.E ? bx + bw - 1 - depth : bx + n);
          const y = face === FACE.N ? by + depth : (face === FACE.S ? by + bhh - 1 - depth : by + n);
          if (n >= 0 && n < front && inside(x, y) && floor[at(x, y)] === F.yard && !bh[at(x, y)]) stand(x, y, name, face);
        };
        if (zone === "docks") {
          for (let n = 0; n < front; n++) for (let dp = 0; dp < 2; dp++) {
            const h = hash2(seed + n * 5 + dp, 7, S) * 256;
            if (h < D.yard.crates) put(n, dp, "crates"); else if (h < D.yard.crates + D.yard.barrels) put(n, dp, "barrel");
          }
        } else if (hash2(seed, 6, S) * 256 < D.yard.skip) {
          const mid = front >> 1;
          put(mid, 0, "skip"); put(mid - 1, 0, "cone"); put(mid + 1, 1, "filingCabinet");
        }
      } else {
        const storeys = Z.storeys[0] + Math.floor(hash2(seed, 3, S) * (Z.storeys[1] - Z.storeys[0] + 1));
        const mat = Z.mats[Math.floor(hash2(seed, 4, S) * Z.mats.length)];
        const ground = zone === "shops" ? shopFront(mat, w, seed) : (zone === "docks" ? function () { return 0; } : houseFront(mat, seed));
        building(bx, by, bw, bhh, face, storeys, mat, ground);
      }
      k += w;
    }
  }
  /* the blocks between the streets */
  const xs = [], ys = [];
  for (let k = 0; k + 1 < V.length; k++) xs.push([V[k][0] + V[k][1] + 2, V[k + 1][0] - 1]);
  for (let k = 0; k + 1 < H.length; k++) ys.push([H[k][0] + H[k][1] + 2, H[k + 1][0] - 1]);
  const marks = {};
  ys.forEach(function (yr, r) {
    xs.forEach(function (xr, c) {
      const zone = D.zones[r][c], bx = xr[0], by = yr[0], bw = xr[1] - xr[0] + 1, bhh = yr[1] - yr[0] + 1;
      if (ZONES.indexOf(zone) < 0) fail("the district has no kind of block called " + zone);
      for (let y = by; y < by + bhh; y++) for (let x = bx; x < bx + bw; x++) zoneOf[at(x, y)] = 1 + ZONES.indexOf(zone);
      if (zone === "park") {
        const mx = bx + (bw >> 1), my = by + (bhh >> 1);
        for (let y = by; y < by + bhh; y++) for (let x = bx; x < bx + bw; x++) {
          const i = at(x, y), mid = x === mx || y === my;
          taken[i] = 2; floor[i] = mid ? F.path : F.grass;
          if (mid) continue;
          /* beside a path: a bench looking onto it, or a bin */
          const onto = x === mx - 1 ? FACE.E : (x === mx + 1 ? FACE.W : (y === my - 1 ? FACE.S : (y === my + 1 ? FACE.N : -1)));
          const h = hash2(x, y, S + 11) * 256;
          if (onto >= 0 && h < D.park.bench) stand(x, y, "bench", onto);
          else if (onto >= 0 && h < D.park.bench + D.park.litterBin) stand(x, y, "litterBin", onto);
          else if (hash2(x, y, S + 3) * 256 < D.trees && ((x + y) & 1) === 0) stand(x, y, "tree", FACE.N);
        }
        marks.park = [bx + (bw >> 1), by + (bhh >> 1)];
        return;
      }
      if (zone === "civic") {
        /* Ledger House, alone in its square, its name over the door on the High Street side */
        for (let y = by; y < by + bhh; y++) for (let x = bx; x < bx + bw; x++) { taken[at(x, y)] = 0; floor[at(x, y)] = F.paving; }
        const L = D.ledgerHouse, lx = bx + ((bw - L.w) >> 1), ly = by + bhh - L.d - 3;
        const bits = textBits(L.sign), start = -((L.w * 32 - bits.length) >> 1);
        building(lx, ly, L.w, L.d, FACE.S, L.storeys, L.mat, function (k, n) { return shopGround(L.mat, 3, bits, start + k * 32, k === (n >> 1), "ledger." + k); });
        /* tubs round the square's edge, benches against the front either side of the door */
        for (let y = by; y < by + bhh; y++) for (let x = bx; x < bx + bw; x++) {
          const ns = y === by || y === by + bhh - 1, we = x === bx || x === bx + bw - 1;
          if (!taken[at(x, y)] && ((ns && (x - bx) % 3 === 1) || (we && (y - by) % 3 === 1))) stand(x, y, "planter", FACE.S);
        }
        [-5, -3, 3, 5].forEach(function (k) { stand(lx + (L.w >> 1) + k, ly + L.d, "bench", FACE.S); });
        for (let y = by; y < by + bhh; y++) for (let x = bx; x < bx + bw; x++) if (!taken[at(x, y)]) taken[at(x, y)] = 2;
        marks.ledgerHouse = [lx + (L.w >> 1), ly + L.d + 1];
        return;
      }
      const Z = D.build[zone], dpt = Math.min(Z.depth, bhh >> 1, bw >> 1);
      fillSide(bx, by, bw, dpt, FACE.N, Z, zone);
      fillSide(bx, by + bhh - dpt, bw, dpt, FACE.S, Z, zone);
      fillSide(bx, by + dpt, dpt, bhh - dpt * 2, FACE.W, Z, zone);
      fillSide(bx + bw - dpt, by + dpt, dpt, bhh - dpt * 2, FACE.E, Z, zone);
      for (let y = by; y < by + bhh; y++) for (let x = bx; x < bx + bw; x++) if (!taken[at(x, y)]) { taken[at(x, y)] = 2; floor[at(x, y)] = F.yard; }
    });
  });
  /* beyond the ring: a wall of the town that goes on, so no street ends in nothing */
  const B = D.build.border;
  for (let y = 0; y < D.quay; y++) for (let x = 0; x < N; x++) {
    const i = at(x, y);
    if (taken[i]) continue;
    const cx = x >> 2, cy = y >> 2, seed = cx * 131 + cy * 17;
    const mat = B.mats[Math.floor(hash2(seed, 1, S) * B.mats.length)];
    taken[i] = 2; bh[i] = B.storeys[0] + Math.floor(hash2(seed, 2, S) * (B.storeys[1] - B.storeys[0] + 1)); bt[i] = upper(mat); blank(mat);
    fd[i] = x < x0 ? FACE.E : (x > x1 ? FACE.W : FACE.S);
    gt[i] = houseGround(mat, ((x + y) & 3) === 1, Math.floor(hash2(seed, 3, S) * 7));
  }
  /* street furniture on the pavements: a lamp every sixth tile, and between them what suits the
     block the pavement runs along. It faces the street, or turns its back on it. */
  const toStreet = {};
  toStreet[F.kerb0] = FACE.N; toStreet[F.kerb1] = FACE.E; toStreet[F.kerb2] = FACE.S; toStreet[F.kerb3] = FACE.W;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = at(x, y), f = floor[i];
    if (f < F.kerb0 || f > F.kerb3) continue;
    const face = toStreet[f], run = face === FACE.N || face === FACE.S ? x : y;
    if ((run % 6) === 2) { stand(x, y, "lamp", face); continue; }
    const ix = x - FDX[face], iy = y - FDY[face], zi = inside(ix, iy) ? zoneOf[at(ix, iy)] : 0;
    const list = D.furniture[zi ? ZONES[zi - 1] : "edge"];
    let h = hash2(x, y, S + 9) * 256;
    for (let k = 0; k < list.length; k++) {
      if (h < list[k][1]) { stand(x, y, list[k][0], PROP_KINDS[PROP_ID[list[k][0]] - 1].back ? (face + 2) & 3 : face); break; }
      h -= list[k][1];
    }
  }
  /* the quay: mooring bollards along the edge, benches looking out to sea, what came off the boats */
  const Q = D.quayside, pierL = D.pier.x, pierR = D.pier.x + D.pier.w - 1;
  for (let x = x0; x <= x1; x++) {
    const byPier = x >= pierL - 1 && x <= pierR + 1;
    if (!byPier && x % Q.bollards === 0) stand(x, D.coast - 1, "bollard", FACE.S);
    if (!byPier && x % Q.benches === 3) stand(x, D.quay + 1, "bench", FACE.S);
    for (let y = D.quay; y < D.coast - 1 && !byPier; y++) {
      if (prop[at(x, y)]) continue;
      const h = hash2(x, y, S + 13) * 256;
      if (h < Q.crates) stand(x, y, "crates", FACE.S); else if (h < Q.crates + Q.barrels) stand(x, y, "barrel", FACE.S);
    }
  }
  for (let y = D.coast; y < D.pier.to; y++) if ((y - D.coast) % 3 === 1) { stand(pierL, y, "bollard", FACE.W); stand(pierR, y, "bollard", FACE.E); }
  stand(pierL + 1, D.pier.to, "bench", FACE.S); stand(pierR - 1, D.pier.to, "bench", FACE.S); stand(pierL, D.pier.to, "litterBin", FACE.S);
  /* the goods yard gate: a pair of cones at each mouth of the yard between Accrual Avenue and Receipts Row,
     the cut-through the collector will not take (the game knows the yard by the same numbers) */
  [35, 56].forEach(function (gx) { stand(gx, 88, "cone", FACE.S); stand(gx, 93, "cone", FACE.S); });
  /* channel markers out in the water */
  for (let y = D.coast + 2; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    if (floor[at(x, y)] === F.water && (x < pierL - 2 || x > pierR + 2) && hash2(x, y, S + 15) * 256 < D.buoys) stand(x, y, "buoy", FACE.S);
  }
  return { floor: floor, bh: bh, bt: bt, gt: gt, fd: fd, lane: lane, prop: prop, lots: lots, yards: yards, signs: usedSigns, marks: marks };
}

/* ===================================================================== SPRITES */
function canvas(w, h) { return { w: w, h: h, data: new Uint8Array(w * h) }; }
/* every vehicle is drawn in the first paint; the game recolours it through a table */
function vehicleSprites(v) {
  const faces = CM.faces(v.shape), out = [];
  const colour = CM.colour(v.shape, {
    paint: IDX.paint, glass: IDX.glass, iron: IDX.iron, tyre: IDX.car, chrome: IDX.car + 4,
    lamp: IDX.car + 6, tail: IDX.car + 7, amber: IDX.car + 8, plateF: IDX.road + 3, plateR: IDX.road + 4
  });
  VEH.headings.forEach(function (deg) {
    VEH.sizes.forEach(function (S) {
      out.push(MR.render(faces, {
        yaw: deg * Math.PI / 180, elev: VEH.elevation * Math.PI / 180, scale: S / 400, persp: 0, ss: 4,
        size: Math.ceil(S * 1.6) + 8, colour: colour, outline: IDX.ink, tones: [-0.1, 0.3, 0.7], light: [-0.35, 0.7, -0.62]
      }));
    });
  });
  return out;
}
/* which sprite a heading against the camera's shows, by its top eight bits: the index into the
   headings, with 128 added where the sprite is mirrored (the car's nose to the left) */
function headingTable() {
  const t = new Uint8Array(256);
  for (let a = 0; a < 256; a++) {
    let d = a * 360 / 256, flip = 0;
    if (d > 180) { d = 360 - d; flip = 128; }
    let best = 0, bd = 1e9;
    VEH.headings.forEach(function (h, k) { const e = Math.abs(h - d); if (e < bd) { bd = e; best = k; } });
    t[a] = best | (VEH.headings[best] === 0 || VEH.headings[best] === 180 ? 0 : flip);
  }
  return t;
}
/* --- a lamp post. The column is drawn by the game, a few pixels wide and as tall as the distance
   makes it, so it is sharp at any range and costs no sprite; this is what sits on top: a neck,
   an arm that curves out over the road and a lantern, modelled in centimetres from the top of
   the column and seen from below, since the lantern is well above the eye. Order: heading,
   then size. --- */
const LAMP_POLE = 358;                       // the column's height, 256ths of a tile: 5.6 metres
function tube(F, pts, r, mat) {
  for (let k = 0; k + 1 < pts.length; k++) {
    const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * r, nz = dx / l * r;
    const ring = function (p) { return [[p[0] + nx, -r, p[1] + nz], [p[0] + nx, r, p[1] + nz], [p[0] - nx, r, p[1] - nz], [p[0] - nx, -r, p[1] - nz]]; };
    const A = ring(a), B = ring(b);
    for (let j = 0; j < 4; j++) F.push({ mat: mat, v: [A[j], A[(j + 1) & 3], B[(j + 1) & 3], B[j]] });
  }
}
function lampFaces() {
  const F = [];
  tube(F, [[0, -6], [0, 26], [8, 58], [30, 80], [62, 92], [100, 95]], 5, "post");
  MR.box({ top: "hood", side: "hood", front: "hood", rear: "hood", bottom: "glow" }, 86, 176, 17, 12, 88, 101, 10, 4, 0).forEach(function (f) { F.push(f); });
  MR.box("post", -9, 9, 9, 7, -8, 2, 0, 0, 0).forEach(function (f) { F.push(f); });        // the collar at the column's top
  return F;
}
function lampSprites(K) {
  const faces = lampFaces(), out = [], M = IDX.metal;
  const colour = function (mat, tone, p) {
    if (mat === "glow") return Math.abs(p[1]) > 11 || p[0] < 94 || p[0] > 168 ? IDX.iron + 2 : IDX.car + 6;
    if (mat === "hood") return IDX.iron + (tone >= 3 ? 3 : (tone >= 1 ? 2 : 1));
    return M + (tone >= 3 ? 3 : (tone >= 2 ? 2 : 1));
  };
  TURNS[K.turn].forEach(function (deg) {
    K.sizes.forEach(function (S) {
      const o = { yaw: deg * Math.PI / 180, elev: -12 * Math.PI / 180, scale: S / 400, persp: 0, ss: 4, size: Math.ceil(S * 1.1) + 12, colour: colour, outline: 0, tones: [-0.2, 0.25, 0.65], light: [-0.45, 0.8, -0.4] };
      let spr = MR.render(faces, o);
      if (Math.max(spr.w, spr.h) >= 9) { o.outline = IDX.ink; spr = MR.render(faces, o); }
      out.push(spr);
    });
  });
  return out;
}
/* --- a tree, painted at each size (pixels a tile), standing on its anchor: a crown of six
   overlapping balls of leaf lit from the upper left, mottled in clumps, over a trunk --- */
const CROWN = [[0, 0, 0.8], [-0.52, 0.2, 0.52], [0.52, 0.24, 0.5], [-0.28, -0.44, 0.52], [0.3, -0.4, 0.5], [0.02, 0.46, 0.5]];
function tree(S) {
  const R = Math.max(2, S * 0.5), th = Math.max(2, Math.round(S * 0.62)), tw = Math.max(1, Math.round(S * 0.085));
  const c = canvas(Math.ceil(R * 2.3) + 6, Math.ceil(R * 2.2) + th + 6), Nt = IDX.nature, Wd = IDX.wood;
  const cx = c.w >> 1, cy = Math.ceil(R * 1.05) + 2, foot = cy + Math.round(R * 0.55) + th;
  /* the trunk, lighter on its left, and two boughs into the crown */
  for (let y = cy; y < foot; y++) {
    const flare = y > foot - Math.max(1, tw >> 1) ? 1 : 0;
    for (let x = -flare; x < tw + flare; x++) c.data[y * c.w + cx - (tw >> 1) + x] = tw < 3 ? Wd + 1 : (x < tw * 0.34 ? Wd + 2 : (x < tw * 0.7 ? Wd + 1 : Wd));
  }
  const clump = Math.max(1, Math.round(S / 26)), Lx = -0.5, Ly = -0.66, Lz = 0.56;
  for (let y = 0; y < foot; y++) for (let x = 0; x < c.w; x++) {
    let bz = -1e9, nx = 0, ny = 0, nz = 0;
    for (let k = 0; k < CROWN.length; k++) {
      const b = CROWN[k], r = b[2] * R, dx = x - (cx + b[0] * R), dy = y - (cy + b[1] * R);
      /* each ball's edge wanders a little, so the crown is not a row of circles */
      const rr = r * (0.93 + 0.14 * hash2(Math.floor(Math.atan2(dy, dx) * 5), k, 71)), d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr) continue;
      const z = Math.sqrt(rr * rr - d2) + (k === 0 ? R * 0.12 : 0);
      if (z > bz) { bz = z; nx = dx / rr; ny = dy / rr; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); }
    }
    if (bz < -1e8) continue;
    const lit = nx * Lx + ny * Ly + nz * Lz + (hash2(Math.floor(x / clump), Math.floor(y / clump), 78) - 0.5) * 0.5 + (hash2(x, y, 79) - 0.5) * (S >= 36 ? 0.16 : 0);
    c.data[y * c.w + x] = lit > 0.78 ? Nt + 2 : (lit > 0.42 ? Nt + 5 : (lit > 0.02 ? Nt + 4 : Nt + 3));
  }
  if (S >= 11) MR.outline(c, IDX.ink);
  return MR.finish(c, cx, foot);
}
/* --- the townsfolk, painted at each size: seen from behind, from the front, from the side (mirrored
   for the other side), two steps of a walk each, and lying down after diving clear of a car.
   The coat is the cars' first paint, recoloured by the game the same way. Order: size, then
   back 0 1, front 0 1, side 0 1, down. --- */
const PEOPLE_SIZES = [8, 11, 15, 20, 27, 36, 48, 66, 100];
function person(S, view, step, hair) {
  const h = Math.max(3, Math.round(S * 0.44)), w = Math.max(2, Math.round(h * 0.46)), c = canvas(w + 4, h + 4);
  const P = IDX.people, coat = IDX.paint, leg = IDX.metal, ox = 2, oy = 2, cx = (w - 1) / 2;
  const put = function (x, y, v) { if (x >= 0 && y >= 0 && x < w && y < h) c.data[(y + oy) * c.w + x + ox] = v; };
  const small = h < 12;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x - cx) / (w / 2), t = (y + 0.5) / h;       // across, -1 to 1; down, 0 to 1
    if (t < 0.2) {
      /* the head, round */
      const e = (u / 0.46) * (u / 0.46) + ((t - 0.105) / 0.105) * ((t - 0.105) / 0.105);
      if (e > 1.05) continue;
      const hairy = view === 0 ? true : (view === 1 ? t < 0.085 : (u < -0.08 || t < 0.08));
      put(x, y, hairy ? P + 3 + hair : (u < -0.12 ? P + 2 : P + 1));
    } else if (t < 0.24 && !small) {
      if (Math.abs(u) < 0.2) put(x, y, view === 0 ? P + 1 : P);
    } else if (t < 0.62) {
      const k = (t - 0.24) / 0.38;                          // down the coat
      if (view === 2) {
        /* side on: a narrow body and one arm that swings */
        const sw = (step ? 0.5 : -0.3) * k;
        if (Math.abs(u - sw) < 0.2 && k > 0.06) { put(x, y, k > 0.9 ? P + 1 : coat + 1); continue; }
        if (Math.abs(u) > 0.46 - (k < 0.12 ? 0.1 : 0)) continue;
        put(x, y, u < -0.1 ? coat + 3 : coat + 2);
      } else {
        const body = (k < 0.1 ? 0.56 : 0.68) - k * 0.1, arm = body + 0.26;
        const au = Math.abs(u);
        if (au > arm || (k < 0.08 && au > body)) continue;
        if (au > body) { put(x, y, k > 0.9 ? P + 1 : (u < 0 ? coat + 2 : coat + 1)); continue; }      // a sleeve, a hand at the cuff
        put(x, y, u < -0.3 ? coat + 3 : (u < 0.34 ? coat + 2 : coat + 1));
        if (view === 1 && !small && Math.abs(u) < 0.07 && k > 0.12) put(x, y, coat + 1);              // the coat's opening
      }
    } else {
      const k = (t - 0.62) / 0.38, last = y >= h - (small ? 1 : Math.max(1, Math.round(h * 0.05)));
      if (view === 2) {
        const spread = (step ? 0.62 : 0.12) * k;
        const a = Math.abs(u - spread) < 0.26, b2 = Math.abs(u + spread) < 0.26;
        if (a || b2) put(x, y, last ? IDX.ink : (a ? leg + 1 : leg + 2));
      } else {
        const au = Math.abs(u);
        if (au < 0.1 && w > 3) continue;
        if (au > 0.62) continue;
        const up = (u < 0) === (step === 0);                 // this leg is lifted
        if (up && !small && k > 0.88) continue;
        const sole = up && !small ? (k > 0.76) : last;
        put(x, y, sole ? IDX.ink : (u < 0 ? leg + 2 : leg + 1));
      }
    }
  }
  if (h >= 9) MR.outline(c, IDX.ink);
  return MR.finish(c, ox + w / 2, oy + h);
}
function personDown(S, hair) {
  const len = Math.max(3, Math.round(S * 0.44)), th = Math.max(2, Math.round(len * 0.3)), c = canvas(len + 4, th + 4);
  const P = IDX.people, coat = IDX.paint;
  for (let y = 0; y < th; y++) for (let x = 0; x < len; x++) {
    const t = x / len;
    c.data[(y + 2) * c.w + x + 2] = t < 0.2 ? (y < th * 0.5 ? P + 3 + hair : P + 1) : (t < 0.62 ? (y < th * 0.5 ? coat + 2 : coat + 1) : (y === th - 1 && th > 2 ? 0 : IDX.metal + 1));
  }
  if (len >= 9) MR.outline(c, IDX.ink);
  return MR.finish(c, 2 + len / 2, th + 2);
}
function peopleSprites() {
  const out = [];
  PEOPLE_SIZES.forEach(function (S) {
    for (let view = 0; view < 3; view++) for (let step = 0; step < 2; step++) out.push(person(S, view, step, 1));
    out.push(personDown(S, 1));
  });
  return out;
}
/* smoke from a hurt engine: round puffs in three greys, at each radius in pixels */
const SMOKE_R = [1, 2, 3, 4, 6, 8, 11, 15];
function smokeSprites() {
  const out = [];
  for (let tone = 0; tone < 2; tone++) SMOKE_R.forEach(function (r) {
    const c = canvas(r * 2 + 1, r * 2 + 1);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y) + (hash2(x, y, 55 + r) - 0.5) * r * 0.5;
      if (d <= r) c.data[(y + r) * c.w + x + r] = IDX.smoke + tone + (x + y < -r * 0.5 ? 1 : 0);
    }
    out.push(MR.finish(c, r, r));
  });
  return out;
}
/* --- sprite stacks (src/stacks.js): each baked from every heading its symmetry leaves it, at
   every size. Order: heading, then size. --- */
const TURNS = { round: [0], quad: [0, 22.5, 45], half: [0, 22.5, 45, 67.5, 90], mirror: [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180] };
const TURN_ID = { round: 0, quad: 1, half: 2, mirror: 3 };
function stackColour(mat, tone) {
  const m = STK.mats[mat];
  if (!m || IDX[m[0]] === undefined) fail("the stacks use a material " + mat + " that palette.js cannot colour");
  return IDX[m[0]] + m[1 + tone];
}
function stackSprites(st) {
  if (!TURNS[st.turn]) fail(st.name + ": no way of turning called " + st.turn);
  const P = SR.parse(st, fail), out = [], elev = STK.elevation * Math.PI / 180;
  TURNS[st.turn].forEach(function (deg) {
    st.sizes.forEach(function (S) {
      /* an outline only once there is something for it to go round */
      const o = { yaw: deg * Math.PI / 180, elev: elev, px: S, colour: stackColour, outline: 0 };
      let spr = SR.render(P, o);
      if (Math.max(spr.w, spr.h) >= 10) { o.outline = IDX.ink; spr = SR.render(P, o); }
      out.push(spr);
    });
  });
  return out;
}
/* which sprite a thing shows by its facing against the line of sight, top eight bits, for each
   way of turning: the index into its headings, 128 added where the sprite is mirrored */
function turnTable() {
  const t = new Uint8Array(1024);
  Object.keys(TURN_ID).forEach(function (name) {
    const k = TURN_ID[name], n = TURNS[name].length, period = name === "quad" ? 90 : (name === "half" ? 180 : 360);
    for (let a = 0; a < 256 && n > 1; a++) {
      let d = (a * 360 / 256) % period, flip = 0;
      if (d > period / 2) { d = period - d; flip = 128; }
      const best = Math.round(d / 22.5);
      t[k * 256 + a] = best | (best === 0 || best === n - 1 ? 0 : flip);
    }
  });
  return t;
}
/* the angle whose tangent is k over 64, for k from -128 to 128: which way a thing off to one
   side of the view is really being looked at from */
function atanTable() {
  const t = [];
  for (let k = -128; k <= 128; k++) t.push(Math.round(Math.atan(k / 64) * 32768 / Math.PI));
  return t;
}
const PROP_KINDS = [
  { name: "lamp", make: lampSprites, sizes: [6, 8, 11, 15, 20, 27, 36, 48, 66, 100, 140, 200], turn: "mirror", off: 3, far: 0, pole: LAMP_POLE, dbl: 0 },
  { name: "tree", paint: tree, sizes: [6, 8, 11, 15, 20, 27, 36, 48, 66, 100], turn: "round", off: 0, far: 0, pole: 0, dbl: 1 }
].concat(STK.list.map(function (st) { return { name: st.name, stack: st, sizes: st.sizes, turn: st.turn, off: st.off || 0, far: st.far || 0, back: !!st.back, pole: 0, dbl: 1 }; }));
const PROP_ID = {};
PROP_KINDS.forEach(function (k, n) { if (PROP_ID[k.name]) fail("two things called " + k.name); PROP_ID[k.name] = n + 1; });
if (PROP_KINDS.length > 63) fail("more kinds of street furniture than a map tile can name");

/* ===================================================================== EMIT */
function hexOf(a) { return Buffer.from(a).toString("hex"); }
function sprLit(s) { return "{w:" + s.w + ",h:" + s.h + ",ax:" + s.ax + ",ay:" + s.ay + ",data:U8(\"" + hexOf(s.data) + "\")}"; }
function sprList(list) { return "[\n      " + list.map(sprLit).join(",\n      ") + "\n    ]"; }
function cat(list) { const n = list.reduce(function (a, b) { return a + b.length; }, 0), out = new Uint8Array(n); let o = 0; list.forEach(function (b) { out.set(b, o); o += b.length; }); return out; }
function emitAssets(o) {
  const L = [];
  L.push("// GENERATED FILE. DO NOT EDIT.");
  L.push("// Produced by tools/build-ledger-on-sea.js from games/ledger-on-sea/src.");
  L.push("// Every number here is an integer. Edit the sources and run the tool.");
  L.push("");
  L.push("var LEDGER_ON_SEA_ASSETS = (function () {");
  L.push("  \"use strict\";");
  L.push("  var D = new Uint8Array(128);");
  L.push("  for (var i = 0; i < 10; i++) D[48 + i] = i;");
  L.push("  for (var j = 0; j < 6; j++) D[97 + j] = 10 + j;");
  L.push("  function U8(s) { var n = s.length >> 1, a = new Uint8Array(n), p = 0; for (var k = 0; k < n; k++) { a[k] = (D[s.charCodeAt(p)] << 4) | D[s.charCodeAt(p + 1)]; p += 2; } return a; }");
  L.push("  function I16(a) { return Int16Array.from(a); }");
  L.push("  return {");
  L.push("    palette: U8(\"" + hexOf(o.base.p) + "\"),");
  L.push("    idx: " + JSON.stringify(IDX).replace(/"(\w+)":/g, "$1:") + ",");
  L.push("    shade: U8(\"" + hexOf(o.shade) + "\"),");
  L.push("    sin: I16([" + o.sin.join(",") + "]),");
  L.push("    district: { name: " + JSON.stringify(D.name) + ", w: " + WORLD_W + ", h: " + WORLD_H + ", shift: " + WORLD_SHIFT + ", start: [" + D.start.join(",") + "],");
  L.push("      districts: [" + o.map.districts.map(function (e) { return "{ name: " + JSON.stringify(e.name) + ", x0: " + e.x0 + ", w: " + e.w + ", nj: " + e.nj + " }"; }).join(", ") + "],");
  L.push("      jx: [" + o.map.jx.join(",") + "], jy: [" + o.map.jy.join(",") + "],");
  L.push("      jxn: " + JSON.stringify(o.map.jxn) + ", jyn: " + JSON.stringify(o.map.jyn) + ",");
  LAYERS.forEach(function (k) { L.push("      " + k + ": U8(\"" + hexOf(o.map[k]) + "\"),"); });
  L.push("      marks: " + JSON.stringify(o.map.marks).replace(/"(\w+)":/g, "$1:") + " },");
  L.push("    floorId: " + JSON.stringify(FLOOR_ID).replace(/"(\w+)":/g, "$1:") + ",");
  L.push("    floors: { count: " + FLOORS.length + ", full: U8(\"" + hexOf(o.floorFull) + "\"), mid: U8(\"" + hexOf(o.floorMid) + "\"), flat: U8(\"" + hexOf(o.floorFlat) + "\") },");
  /* each also a step darker, for the faces turned from the light, so the game looks nothing up twice */
  const dk = function (a) { return Uint8Array.from(a, function (v) { return o.shade[v]; }); };
  L.push("    walls: { count: " + WALLS.length + ", full: U8(\"" + hexOf(o.wallFull) + "\"), mid: U8(\"" + hexOf(o.wallMid) + "\"), flat: U8(\"" + hexOf(o.wallFlat) + "\"),");
  L.push("      fullDark: U8(\"" + hexOf(dk(o.wallFull)) + "\"), midDark: U8(\"" + hexOf(dk(o.wallMid)) + "\"), flatDark: U8(\"" + hexOf(dk(o.wallFlat)) + "\") },");
  L.push("    carSizes: [" + VEH.sizes.join(",") + "], carHeadings: " + VEH.headings.length + ", headIdx: U8(\"" + hexOf(o.headIdx) + "\"),");
  L.push("    vehicles: [");
  o.vehicles.forEach(function (v, k) {
    const s = VEH.list[k];
    L.push("      { name: " + JSON.stringify(s.name) + ", top: " + s.top + ", accel: " + s.accel + ", brake: " + s.brake + ", turn: " + s.turn + ", keep: " + s.keep + ", radius: " + s.radius + ", paint: " + s.paint + ", weight: " + s.weight + ", mass: " + s.mass + ",");
    L.push("        sprites: " + sprList(v) + " }" + (k + 1 < o.vehicles.length ? "," : ""));
  });
  L.push("    ],");
  L.push("    people: { sizes: [" + PEOPLE_SIZES.join(",") + "], per: 7, sprites: " + sprList(o.people) + " },");
  L.push("    smoke: { radii: [" + SMOKE_R.join(",") + "], sprites: " + sprList(o.smoke) + " },");
  L.push("    paints: " + (PAL.paint.colours.length >> 2) + ",");
  /* street furniture: turn says which rows of turnIdx pick its heading, heads how many it has, off
     where on its tile it stands (eighths of a tile toward its front), far the pixels a tile below
     which it is left out, stack whether it is a sprite stack, dbl whether it is drawn doubled
     close up, pole the height of a column the game draws under it (256ths of a tile; a lamp's) */
  L.push("    propCount: " + o.props.length + ", turnIdx: U8(\"" + hexOf(o.turnIdx) + "\"), atan: I16([" + o.atan.join(",") + "]),");
  L.push("    props: [");
  o.props.forEach(function (p, k) {
    const K = PROP_KINDS[k];
    L.push("      { name: " + JSON.stringify(K.name) + ", turn: " + TURN_ID[K.turn] + ", heads: " + TURNS[K.turn].length + ", nsz: " + K.sizes.length + ", off: " + K.off + ", far: " + K.far + ", stack: " + (K.stack ? 1 : 0) + ", dbl: " + K.dbl + ", pole: " + K.pole + ",");
    L.push("        sizes: [" + K.sizes.join(",") + "], sprites: " + sprList(p) + " }" + (k + 1 < o.props.length ? "," : ""));
  });
  L.push("    ]");
  L.push("  };");
  L.push("})();");
  L.push("if (typeof module !== \"undefined\") module.exports = LEDGER_ON_SEA_ASSETS;");
  return L.join("\n") + "\n";
}

/* ===================================================================== PREVIEW */
function writePNG(file, w, h, rgb) {
  const CRC = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); CRC[n] = c; }
  function crc32(buf) { let c = -1; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
  function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body), 0);
    return Buffer.concat([len, body, crc]);
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1);
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}
function preview(o) {
  const dir = path.join(ROOT, "tools", "ledger-preview");
  fs.mkdirSync(dir, { recursive: true });
  const P = o.base.p;
  const put = function (rgb, W, x, y, v) { const i = (y * W + x) * 3; rgb[i] = P[v * 3]; rgb[i + 1] = P[v * 3 + 1]; rgb[i + 2] = P[v * 3 + 2]; };
  /* the map, a tile as 4 x 4 of its ground's middle texture, a roof in its wall's one colour, lighter the taller */
  {
    const Z = 4, W = WORLD_W * Z, HH = WORLD_H * Z, rgb = new Uint8Array(W * HH * 3);
    for (let y = 0; y < WORLD_H; y++) for (let x = 0; x < WORLD_W; x++) {
      const i = y * WORLD_W + x;
      for (let j = 0; j < Z; j++) for (let k = 0; k < Z; k++) {
        let v = o.floorMid[o.map.floor[i] * 16 + j * 4 + k];
        if (o.map.bh[i]) v = j === 0 || k === 0 ? IDX.ink : o.wallFlat[o.map.bt[i]];
        if (o.map.prop[i] && j === 1 && k === 1) v = (o.map.prop[i] & 63) === 2 ? IDX.nature + 5 : ((o.map.prop[i] & 63) === 1 ? IDX.amber : IDX.red);
        put(rgb, W, x * Z + k, y * Z + j, v);
      }
    }
    writePNG(path.join(dir, "map.png"), W, HH, rgb);
  }
  /* every wall texture, 2x, twelve to a row */
  {
    const per = 12, Z = 2, cell = 32 * Z + 4, rows = Math.ceil((WALLS.length - 1) / per), W = per * cell, Hh = rows * cell, rgb = new Uint8Array(W * Hh * 3).fill(30);
    for (let t = 1; t < WALLS.length; t++) {
      const bx = ((t - 1) % per) * cell + 2, by = Math.floor((t - 1) / per) * cell + 2;
      for (let y = 0; y < 32 * Z; y++) for (let x = 0; x < 32 * Z; x++) put(rgb, W, bx + x, by + y, WALLS[t].d[((y / Z) | 0) * 32 + ((x / Z) | 0)]);
    }
    writePNG(path.join(dir, "walls.png"), W, Hh, rgb);
  }
  /* the first vehicle from every heading at its largest size, 2x */
  {
    const NS = VEH.sizes.length, list = VEH.headings.map(function (h, k) { return o.vehicles[0][k * NS + NS - 1]; });
    const Z = 2, cw = 180 * Z, ch = 90 * Z, per = 5, W = cw * per, Hh = ch * Math.ceil(list.length / per), rgb = new Uint8Array(W * Hh * 3);
    for (let i = 0; i < W * Hh; i++) { rgb[i * 3] = 70; rgb[i * 3 + 1] = 74; rgb[i * 3 + 2] = 82; }
    list.forEach(function (s, n) {
      const bx = (n % per) * cw + cw / 2, by = Math.floor(n / per) * ch + ch * 0.75;
      for (let y = 0; y < s.h * Z; y++) for (let x = 0; x < s.w * Z; x++) {
        const v = s.data[((y / Z) | 0) * s.w + ((x / Z) | 0)], X = Math.round(bx - s.ax * Z + x), Y = Math.round(by - s.ay * Z + y);
        if (v && X >= 0 && Y >= 0 && X < W && Y < Hh) put(rgb, W, X, Y, v);
      }
    });
    writePNG(path.join(dir, "cars.png"), W, Hh, rgb);
  }
  /* every vehicle from four headings at its largest size, and the townsfolk, 2x */
  {
    const NS = VEH.sizes.length, Z = 2, cw = 170 * Z, ch = 80 * Z, picks = [0, 6, 12, 18];
    const W = cw * picks.length, Hh = ch * (o.vehicles.length + 1), rgb = new Uint8Array(W * Hh * 3);
    for (let i = 0; i < W * Hh; i++) { rgb[i * 3] = 70; rgb[i * 3 + 1] = 74; rgb[i * 3 + 2] = 82; }
    const stamp = function (s, bx, by) {
      for (let y = 0; y < s.h * Z; y++) for (let x = 0; x < s.w * Z; x++) {
        const v = s.data[((y / Z) | 0) * s.w + ((x / Z) | 0)], X = Math.round(bx - s.ax * Z + x), Y = Math.round(by - s.ay * Z + y);
        if (v && X >= 0 && Y >= 0 && X < W && Y < Hh) put(rgb, W, X, Y, v);
      }
    };
    o.vehicles.forEach(function (v, k) { picks.forEach(function (h, n) { stamp(v[h * NS + NS - 1], n * cw + cw / 2, k * ch + ch * 0.8); }); });
    const PS = PEOPLE_SIZES.length;
    for (let n = 0; n < 7; n++) stamp(o.people[(PS - 1) * 7 + n], 40 * Z + n * 44 * Z, o.vehicles.length * ch + ch * 0.8);
    for (let n = 0; n < 7; n++) stamp(o.people[(PS - 4) * 7 + n], 360 * Z + n * 24 * Z, o.vehicles.length * ch + ch * 0.8);
    writePNG(path.join(dir, "fleet.png"), W, Hh, rgb);
  }
  /* every vehicle close to, 4x: astern, three quarters, abeam and ahead at the largest size, then astern at the sizes traffic is mostly seen at */
  {
    const NS = VEH.sizes.length, Z = 4, cw = 130 * Z, ch = 62 * Z, picks = [0, 5, 9, 12, 15, 18];
    const W = cw * (picks.length + 1), Hh = ch * o.vehicles.length, rgb = new Uint8Array(W * Hh * 3);
    for (let i = 0; i < W * Hh; i++) { rgb[i * 3] = 74; rgb[i * 3 + 1] = 78; rgb[i * 3 + 2] = 86; }
    const stamp = function (s, bx, by) {
      for (let y = 0; y < s.h * Z; y++) for (let x = 0; x < s.w * Z; x++) {
        const v = s.data[((y / Z) | 0) * s.w + ((x / Z) | 0)], X = Math.round(bx - s.ax * Z + x), Y = Math.round(by - s.ay * Z + y);
        if (v && X >= 0 && Y >= 0 && X < W && Y < Hh) put(rgb, W, X, Y, v);
      }
    };
    o.vehicles.forEach(function (v, k) {
      picks.forEach(function (h, n) { stamp(v[h * NS + NS - 1], n * cw + cw / 2, k * ch + ch * 0.8); });
      [NS - 2, NS - 3, NS - 4, NS - 5].forEach(function (sz, n) { stamp(v[sz], picks.length * cw + 40 * Z + n * 26 * Z, k * ch + ch * 0.8); });
    });
    writePNG(path.join(dir, "cars-close.png"), W, Hh, rgb);
  }
  /* every sprite stack: its slices laid out bottom to top, as it is drawn in src/stacks.js, then
     the stack baked from each heading at its largest size, 2x */
  {
    const kinds = PROP_KINDS.map(function (k, n) { return { k: k, spr: o.props[n] }; }).filter(function (e) { return e.k.stack; });
    const Z = 2, V = 3, W = 2300, tops = [];
    let Hh = 0;
    kinds.forEach(function (e) {
      const nsz = e.k.sizes.length;
      let tall = 0;
      for (let hd = 0; hd < TURNS[e.k.turn].length; hd++) tall = Math.max(tall, e.spr[hd * nsz + nsz - 1].h);
      tops.push(Hh); e.rowH = Math.max(tall * Z, 60) + 20; Hh += e.rowH;
    });
    const rgb = new Uint8Array(W * Hh * 3);
    for (let i = 0; i < W * Hh; i++) { rgb[i * 3] = 70; rgb[i * 3 + 1] = 74; rgb[i * 3 + 2] = 82; }
    kinds.forEach(function (e, row) {
      const P = SR.parse(e.k.stack, fail), top = tops[row], rowH = e.rowH;
      /* the slices, each distinct one once, its count of repeats as ticks under it */
      let x = 8, last = null, run = 0, startX = 8;
      const flush = function () { for (let n = 0; n < run; n++) put(rgb, W, startX + n * 2, top + 6 + P.d * V + 2, IDX.amber); };
      for (let z = 0; z < P.h && x + P.w * V < 800; z++) {
        const same = last && last === P.slices[z];
        if (same) { run++; continue; }
        if (last) flush();
        last = P.slices[z]; run = 1; startX = x;
        for (let r = 0; r < P.d; r++) for (let c = 0; c < P.w; c++) {
          const v = P.grid[(z * P.d + r) * P.w + c];
          for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) put(rgb, W, x + c * V + i, top + 6 + r * V + j, v ? stackColour(P.mats[v - 1], 2) : IDX.panel);
        }
        x += P.w * V + 4;
      }
      flush();
      const nsz = e.k.sizes.length, heads = TURNS[e.k.turn].length;
      let wide = 0;
      for (let hd = 0; hd < heads; hd++) wide = Math.max(wide, e.spr[hd * nsz + nsz - 1].w);
      for (let hd = 0; hd < heads; hd++) {
        const s = e.spr[hd * nsz + nsz - 1], bx = 860 + wide + hd * (wide * Z + 12), by = top + rowH - 10;
        for (let y = 0; y < s.h * Z; y++) for (let xx = 0; xx < s.w * Z; xx++) {
          const v = s.data[((y / Z) | 0) * s.w + ((xx / Z) | 0)], X = Math.round(bx - s.ax * Z + xx), Y = Math.round(by - (s.h - 1) * Z + y);
          if (v && X >= 0 && Y >= top && X < W && Y < Hh) put(rgb, W, X, Y, v);
        }
      }
    });
    writePNG(path.join(dir, "stacks.png"), W, Hh, rgb);
  }
  console.log("preview: " + path.relative(ROOT, dir) + "/");
}

/* ===================================================================== THE WORLD */
/* The districts side by side in one map, each a power of two wide, a row WORLD_W tiles long
   (the game indexes a tile as (y << WORLD_SHIFT) | x). The second is open sea until it is built. */
const WORLD_SHIFT = 8, WORLD_W = 1 << WORLD_SHIFT, WORLD_H = 128;
const LAYERS = ["floor", "bh", "bt", "gt", "fd", "lane", "prop"];
/* the errands' junctions of a district, row by row: where each street crosses each, and what the game calls the crossing */
function junctionsOf(d, x0) {
  const J = { x: [], y: [], xn: [], yn: [] };
  if (!d.streets) return J;
  d.streets.h.forEach(function (h, r) {
    d.streets.v.forEach(function (v, c) {
      J.x.push(x0 + v[0] + ((v[1] + 2) >> 1)); J.y.push(h[0] + ((h[1] + 2) >> 1));
      J.xn.push(d.junctionNames.v[c]); J.yn.push(d.junctionNames.h[r]);
    });
  });
  return J;
}
function composeWorld(m1) {
  const districts = [{ d: D, x0: 0 }, { d: D2, x0: D.size }];
  const last = districts[districts.length - 1];
  if (last.x0 + last.d.size > WORLD_W) fail("the districts do not fit in a world " + WORLD_W + " tiles wide");
  districts.forEach(function (e) {
    if ((e.d.size & (e.d.size - 1)) !== 0) fail(e.d.name + " is not a power of two wide");
    if (e.d.size > WORLD_H) fail(e.d.name + " is taller than the world");
  });
  const w = { lots: m1.lots, yards: m1.yards, signs: m1.signs, marks: m1.marks, districts: [], jx: [], jy: [], jxn: [], jyn: [] };
  LAYERS.forEach(function (k) { w[k] = new Uint8Array(WORLD_W * WORLD_H); });
  for (let y = 0; y < WORLD_H; y++) for (let x = 0; x < WORLD_W; x++) w.floor[y * WORLD_W + x] = FLOOR_ID.water;
  for (let y = 0; y < D.size; y++) for (let x = 0; x < D.size; x++) LAYERS.forEach(function (k) { w[k][y * WORLD_W + x] = m1[k][y * D.size + x]; });
  districts.forEach(function (e) {
    const J = junctionsOf(e.d, e.x0);
    w.districts.push({ name: e.d.name, x0: e.x0, w: e.d.size, nj: J.x.length });
    J.x.forEach(function (x, i) { w.jx.push(x); w.jy.push(J.y[i]); w.jxn.push(J.xn[i]); w.jyn.push(J.yn[i]); });
  });
  return w;
}

/* ===================================================================== MAIN */
function main() {
  const base = basePalette();
  makeFloors();
  const map = composeWorld(buildDistrict());
  const floorFull = cat(FLOORS.map(function (f) { return f.d; }));
  const floorMid = cat(FLOORS.map(function (f) { return halve(f.d, 16, 4); }));
  const floorFlat = Uint8Array.from(FLOORS.map(function (f) { return meanColour(base, f.d); }));
  const zero = new Uint8Array(1024);
  const wallFull = cat(WALLS.map(function (w) { return w ? w.d : zero; }));
  const wallMid = cat(WALLS.map(function (w) { return w ? halve(w.d, 32, 4) : new Uint8Array(64); }));
  const wallFlat = Uint8Array.from(WALLS.map(function (w) { return w ? meanColour(base, w.d) : 0; }));
  const sin = [];
  for (let i = 0; i < 1024; i++) sin.push(Math.round(Math.sin(i * 2 * Math.PI / 1024) * 16384));
  const o = {
    base: base, shade: shadeLut(base), sin: sin, map: map,
    floorFull: floorFull, floorMid: floorMid, floorFlat: floorFlat, wallFull: wallFull, wallMid: wallMid, wallFlat: wallFlat,
    headIdx: headingTable(), turnIdx: turnTable(), atan: atanTable(),
    vehicles: VEH.list.map(vehicleSprites),
    props: PROP_KINDS.map(function (k) { return k.stack ? stackSprites(k.stack) : (k.make ? k.make(k) : k.sizes.map(k.paint)); }),
    people: peopleSprites(), smoke: smokeSprites()
  };
  /* a blank wall's texture follows its windowed one, which the game relies on */
  Object.keys(WALL_ID).forEach(function (k) { if (/\.win$/.test(k) && WALL_ID[k.replace(/\.win$/, ".blank")] !== WALL_ID[k] + 1) fail(k + " is not followed by its blank wall"); });
  let spriteBytes = 0;
  o.vehicles.concat(o.props, [o.people, o.smoke]).forEach(function (l) { l.forEach(function (s) { spriteBytes += s.w * s.h; }); });
  const flash = WORLD_W * WORLD_H * 7 + floorFull.length + floorMid.length + (wallFull.length + wallMid.length) * 2 + spriteBytes + 768 + 256 + 2048 + 1024 + 1024 + 514;
  let built = 0;
  for (let i = 0; i < WORLD_W * WORLD_H; i++) if (map.bh[i]) built++;
  console.log(D.name + " " + N + "x" + N + ": " + map.lots + " buildings, " + map.yards + " yards, " + Math.round(built * 100 / (N * N)) + "% built on, " + map.signs.length + " shop names up (" + (D.signs.length - map.signs.length) + " unused)");
  console.log("textures: " + FLOORS.length + " ground, " + (WALLS.length - 1) + " wall (" + wallFull.length + " bytes)");
  console.log("sprites: " + spriteBytes + " bytes; the first car astern at its largest " + o.vehicles[0][VEH.sizes.length - 1].w + "x" + o.vehicles[0][VEH.sizes.length - 1].h);
  console.log("flash: " + flash + " of " + BUDGET.assetsFlash + " bytes (" + Math.round(flash * 100 / BUDGET.assetsFlash) + "%)");
  if (flash > BUDGET.assetsFlash) fail("over the flash budget");
  if (PREVIEW) preview(o);
  if (CHECK) return;
  const assets = emitAssets(o);
  fs.writeFileSync(path.join(GAME, "assets.js"), assets);
  console.log("wrote games/ledger-on-sea/assets.js (" + assets.length + " bytes)");
}

if (require.main === module) main();
module.exports = { VEH: VEH };
