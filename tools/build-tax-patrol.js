// Builds cartridge 04, Tax Patrol, from games/tax-patrol/src.
//
//   node tools/build-tax-patrol.js            write games/tax-patrol/assets.js and banks/world.js
//   node tools/build-tax-patrol.js --check    build in memory and report, write nothing
//   node tools/build-tax-patrol.js --preview  also write tools/patrol-preview/*.png (the map, the sprites)
//
// What it makes, all integer by the time it is written:
//   the palette and one light block per hour of the day (src/palette.js, src/light.js);
//   the world (src/world.js): a 512 x 512 height map and colour map that tile, value
//   noise cut into lakes, coloured by height, slope and patch noise, the light of a
//   low western sun and its long shadows baked in. It goes into banks/world.js, which
//   the shell fetches on the first launch (the registration's load list);
//   the projection tables the voxel renderer walks: the depth of every step, its
//   reciprocal, its fog, so the game never divides per sample;
//   a 1024 step sine table, finer than the console's 256, so the camera turns smoothly;
//   the sprites: the jet rendered from its mesh (src/jet.js) at every roll and pitch the
//   chase camera shows and every heading the top view shows, the returns, cloud puffs,
//   the sun, smoke, sparks, flames, shadows, each at the sizes the distance needs, so
//   every blit is 1:1.
//
// The console's form of all this, and of the game itself, is written by tools/jsc
// from the files this writes (npm run jsc -- tax-patrol), so the device carries the
// bytes the emulator does.
// Floats are used here freely; nothing written out is one.

"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.resolve(__dirname, "..");
const GAME = path.join(ROOT, "games", "tax-patrol");
const SRC = path.join(GAME, "src");
const PAL = require(path.join(SRC, "palette.js"));
const LIGHT = require(path.join(SRC, "light.js"));
const WORLD = require(path.join(SRC, "world.js"));
const CITY = require(path.join(SRC, "city.js"));
const DORSET = require(path.join(SRC, "dorset.js"));
const DAYS = require(path.join(SRC, "days.js"));
const JET = require(path.join(SRC, "jet.js"));
const LOGO = require(path.join(SRC, "logo.js"));

const CHECK = process.argv.indexOf("--check") >= 0;
const PREVIEW = process.argv.indexOf("--preview") >= 0;

/* the console's budgets, docs/ROADMAP.md section 4 */
const BUDGET = { assetsFlash: 2 * 1024 * 1024, heap: 1024 * 1024 };

/* the projection: the screen is 160 columns two pixels wide; FOCAL is the half width
   in pixels, VS the pixels one height unit spans at a depth of one texel */
const FOCAL = 160, VS = 32, COLS = 160;
const Z_NEAR = 1.5, Z_FAR = 330, FOG_FROM = 105, FOG_TO = 320, BIN = 8;

function hex2rgb(h) { return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function fail(msg) { console.error("build-tax-patrol: " + msg); process.exit(1); }

/* ===================================================================== PALETTE */
const LAND_ORDER = ["sand", "meadow", "orange", "crimson", "gold", "conifer", "rock", "snow"];
const TOWN_ORDER = ["asphalt", "concrete", "brick", "slate", "glass"];
const TOWN_LO = 196, TOWN_HI = 221;     // lit by the hours, like the land
const IDX = {};

function basePalette() {
  const p = new Uint8Array(768), used = new Uint8Array(256);
  function put(i, hex, what) {
    if (i <= 0 || i > 255) fail(what + ": index " + i + " is out of range");
    if (i >= 120 && i < 160) fail(what + ": index " + i + " is the menu cover's");
    if (used[i]) fail(what + ": index " + i + " is used twice");
    used[i] = 1;
    const c = hex2rgb(hex); p[i * 3] = c[0]; p[i * 3 + 1] = c[1]; p[i * 3 + 2] = c[2];
  }
  Object.keys(PAL.ui).forEach(function (k) { put(PAL.ui[k][0], PAL.ui[k][1], "ui." + k); IDX[k] = PAL.ui[k][0]; });
  function ramp(name, r) { r.colours.forEach(function (h, k) { put(r.at + k, h, name + "[" + k + "]"); }); IDX[name] = r.at; }
  ["water", "foam", "glint", "cloud", "jet", "paper", "fx"].forEach(function (n) { ramp(n, PAL[n]); });
  IDX.land = {};
  LAND_ORDER.forEach(function (m, k) {
    const base = PAL.land.at + k * 5;
    PAL.land[m].forEach(function (h, s) { put(base + s, h, "land." + m + "[" + s + "]"); });
    IDX.land[m] = base;
  });
  /* the harbour city's materials */
  IDX.town = {};
  TOWN_ORDER.forEach(function (m, k) {
    const base = PAL.town.at + k * 5;
    PAL.town[m].forEach(function (h, s) { put(base + s, h, "town." + m + "[" + s + "]"); });
    IDX.town[m] = base;
  });
  /* the logo's colours, outside the light's range so it never dims */
  IDX.logo = {};
  Object.keys(LOGO.colours).forEach(function (k) {
    const c = LOGO.colours[k];
    if (Array.isArray(c)) { put(c[0], c[1], "logo." + k); IDX.logo[k] = c[0]; }
    else { c.colours.forEach(function (h, j) { put(c.at + j, h, "logo." + k + "[" + j + "]"); }); IDX.logo[k] = c.at; }
  });
  /* the sky, sun, streak and haze come from the first hour */
  const L0 = LIGHT[0];
  skyRows(L0).forEach(function (c, k) { put(PAL.sky.at + k, c, "sky"); });
  L0.sun.forEach(function (c, k) { put(PAL.sun.at + k, c, "sun"); });
  L0.streak.forEach(function (c, k) { put(PAL.streak.at + k, c, "streak"); });
  L0.haze.forEach(function (c, k) { put(PAL.haze.at + k, c, "haze"); });
  IDX.sky = PAL.sky.at; IDX.sun = PAL.sun.at; IDX.streak = PAL.streak.at; IDX.haze = PAL.haze.at;
  return { p: p, used: used };
}
function lerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function toHex(c) { return c.map(function (v) { return ("0" + clamp(Math.round(v), 0, 255).toString(16)).slice(-2); }).join(""); }
/* sixteen rows: zenith to middle over the first ten, middle to horizon over the last six, which is where the colour is */
function skyRows(L) {
  const a = hex2rgb(L.sky[0]), b = hex2rgb(L.sky[1]), c = hex2rgb(L.sky[2]), out = [];
  for (let k = 0; k < 16; k++) out.push(toHex(k < 10 ? lerp3(a, b, k / 10) : lerp3(b, c, (k - 10) / 5)));
  return out;
}
/* every hour as a whole palette: the UI and the cover's range as in the base, the sky and haze replaced, the rest lit */
function lightBlocks(base) {
  return LIGHT.map(function (L) {
    const p = Uint8Array.from(base.p), tint = hex2rgb(L.tint), ta = L.tintAmt / 256;
    for (let i = 42; i < 120; i++) relight(i);
    for (let i = 160; i < 176; i++) if (base.used[i]) relight(i);
    for (let i = TOWN_LO; i < TOWN_HI; i++) if (base.used[i]) relight(i);
    function relight(i) {
      for (let ch = 0; ch < 3; ch++) {
        const v = base.p[i * 3 + ch] * L.mul[ch] / 256;
        p[i * 3 + ch] = clamp(Math.round(v + (tint[ch] - v) * ta), 0, 255);
      }
    }
    function set(at, list) { list.forEach(function (h, k) { const c = hex2rgb(h); p[(at + k) * 3] = c[0]; p[(at + k) * 3 + 1] = c[1]; p[(at + k) * 3 + 2] = c[2]; }); }
    set(PAL.sky.at, skyRows(L)); set(PAL.sun.at, L.sun); set(PAL.streak.at, L.streak); set(PAL.haze.at, L.haze);
    return p;
  });
}

/* ===================================================================== WORLD */
const N = WORLD.size;
function hash2(x, y, s) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function smooth(t) { return t * t * (3 - 2 * t); }
/* value noise that tiles over the world: the lattice wraps every N / cell points */
function noise(cell, seed) {
  const P = N / cell, out = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    const gy = y / cell, iy = Math.floor(gy), fy = smooth(gy - iy);
    for (let x = 0; x < N; x++) {
      const gx = x / cell, ix = Math.floor(gx), fx = smooth(gx - ix);
      const x0 = ix % P, x1 = (ix + 1) % P, y0 = iy % P, y1 = (iy + 1) % P;
      const a = hash2(x0, y0, seed), b = hash2(x1, y0, seed), c = hash2(x0, y1, seed), d = hash2(x1, y1, seed);
      out[y * N + x] = (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
    }
  }
  return out;
}
function bayer(x, y) { const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; return B[(y & 3) * 4 + (x & 3)]; }

function buildWorld() {
  const S = WORLD.seed;
  const raw = new Float32Array(N * N);
  let wsum = 0;
  WORLD.octaves.forEach(function (o, k) {
    const n = noise(o[0], S + k * 17);
    for (let i = 0; i < N * N; i++) raw[i] += n[i] * o[1];
    wsum += o[1];
  });
  const lk = noise(WORLD.lakes.cell, S + 901), lk2 = noise(WORLD.lakes.cell2, S + 902);
  for (let i = 0; i < N * N; i++) raw[i] = raw[i] / wsum - (lk[i] * WORLD.lakes.weight + lk2[i] * WORLD.lakes.weight2) / 256;
  /* the water level is a share of the texels, so the generator's range cannot drown the map or dry it */
  const sorted = Float32Array.from(raw).sort();
  const lo = sorted[0], hi = sorted[N * N - 1], wl = sorted[Math.floor(N * N * WORLD.waterShare / 256)];
  const W = WORLD.water, height = new Uint8Array(N * N), ground = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) {
    const v = raw[i];
    let h;
    if (v >= wl) {
      const t = (v - wl) / (hi - wl);
      h = W + Math.pow(t, WORLD.ridge / 256) * (255 - W);
      const hT = Math.round(h / WORLD.terrace) * WORLD.terrace;
      h += (hT - h) * WORLD.terraceAmt / 256;
    } else h = W - (wl - v) / (wl - lo) * W;
    ground[i] = clamp(h, 0, 255);
  }
  /* what the renderer walks: the water's surface is flat */
  for (let i = 0; i < N * N; i++) height[i] = ground[i] < W ? W : Math.round(ground[i]);

  const forest = noise(WORLD.forest.cell, S + 31), forest2 = noise(WORLD.forest.cell2, S + 32), hue = noise(WORLD.hue.cell, S + 33), line = noise(16, S + 34), clump = noise(WORLD.conifers.cell, S + 35);
  const colour = new Uint8Array(N * N);
  const sx = -WORLD.sun[0], sy = -WORLD.sun[1], sz = WORLD.sun[2], sl = Math.hypot(sx, sy, sz);
  const L = [sx / sl, sy / sl, sz / sl];
  const HU = VS / FOCAL;                                   // a height unit in texels
  const rise = (L[2] / Math.hypot(L[0], L[1])) / HU;      // height units a shadow ray climbs per texel
  const at = function (x, y) { return height[((y + N) % N) * N + ((x + N) % N)]; };
  const stepx = L[0] / Math.hypot(L[0], L[1]), stepy = L[1] / Math.hypot(L[0], L[1]);
  const counts = {};
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, g = ground[i];
    let c;
    if (g < W) {
      const d = W - g;
      let shore = false;
      for (let k = 0; k < 8 && !shore; k++) { const dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k]; if (ground[((y + dy + N) % N) * N + ((x + dx + N) % N)] >= W) shore = true; }
      if (shore) c = IDX.foam;
      else if (d >= 8 && hash2(x, y, S + 77) * 256 < WORLD.glints) c = IDX.glint + Math.floor(hash2(x, y, S + 78) * 4);
      else {
        let band = 0;
        while (band < WORLD.depth.length && d >= WORLD.depth[band]) band++;
        c = IDX.water + 5 - band;
      }
      counts.water = (counts.water || 0) + 1;
    } else {
      const h = height[i];
      const gx = (at(x + 1, y) - at(x - 1, y)) * HU / 2, gy = (at(x, y + 1) - at(x, y - 1)) * HU / 2;
      const nl = Math.hypot(gx, gy, 1), lam = (-gx * L[0] - gy * L[1] + L[2]) / nl;
      const slope = Math.max(Math.abs(at(x + 1, y) - h), Math.abs(at(x - 1, y) - h), Math.abs(at(x, y + 1) - h), Math.abs(at(x, y - 1) - h));
      const jit = (line[i] - 0.5) * 16;
      let m;
      if (g < W + WORLD.sand) m = "sand";
      else if (h + jit > WORLD.snow) m = "snow";
      else if (h + jit > WORLD.rock || slope > WORLD.steep) m = "rock";
      else {
        const f = (forest[i] * 0.65 + forest2[i] * 0.35) * 255;
        if (f > WORLD.forest.over) {
          if (clump[i] * 255 > WORLD.conifers.over) m = "conifer";
          else m = hue[i] < 0.38 ? "orange" : (hue[i] < 0.62 ? "crimson" : "gold");
        } else m = "meadow";
      }
      counts[m] = (counts[m] || 0) + 1;
      /* lit: flat ground sits between shades two and three; the dither is the terracing */
      const flat = L[2];
      let s = (lam - flat) * 7 + 2.5 + (bayer(x, y) / 16 - 0.47) * 0.9;
      s = clamp(Math.floor(s), 1, 4);
      /* a long shadow: walk toward the sun and see if the land stands above the ray */
      let shadow = false;
      for (let k = 1; k <= WORLD.shadowSteps && !shadow; k++) {
        const hx = Math.round(x + stepx * k), hy = Math.round(y + stepy * k);
        if (at(hx, hy) > h + rise * k + 1) shadow = true;
      }
      if (shadow) s = s >= 3 ? 1 : 0;
      c = IDX.land[m] + s;
    }
    colour[i] = c;
  }
  return { height: height, colour: colour, counts: counts, mips: WORLD.mips.map(function (m) { return mip(height, colour, m[0]); }) };
}
/* ===================================================================== THE HARBOUR CITY
   src/city.js. Low ground with a street grid; each block split into lots with a building
   on each, as tall and of what by the district (towers, mid-rise, houses) and a hash; some
   blocks are parks with trees. A sea band to the north and a bay off it, an island in the
   bay, a promenade or a beach along the shore, piers into the water.
   The renderer draws a building's walls in the colour of its edge texels, so a roof is
   one colour and its rim another: lit where it faces the low western sun, shaded where it
   faces away, between on the north and south. Long shadows are traced as for the lakes.
   No dither: every shade is chosen, so the city stays crisp. */
function buildCity() {
  const C = CITY, S = C.seed, W = WORLD.water;
  const NN = N * N, ground = new Float32Array(NN), height = new Uint8Array(NN), colour = new Uint8Array(NN);
  const KIND = { water: 0, beach: 1, prom: 2, street: 3, pave: 4, park: 5, tree: 6, build: 7, pier: 8, dash: 9 };
  const kind = new Uint8Array(NN), mat = new Uint8Array(NN), roofM = new Uint8Array(NN);
  const wob = noise(32, S + 1), wob2 = noise(12, S + 2), roll = noise(64, S + 3), pick = noise(10, S + 4);
  const wd = function (a, b) { let d = Math.abs(a - b) % N; return d > N / 2 ? N - d : d; };
  const margin = new Float32Array(NN);                     // how far inside the water a texel is (negative on land)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, n = (wob[i] - 0.5) * C.wobble + (wob2[i] - 0.5) * C.wobble * 0.4;
    const mSea = C.sea.half + n - wd(y, C.sea.y);
    const mBay = C.bay.r + n - Math.hypot(wd(x, C.bay.x), wd(y, C.bay.y));
    const mIsl = C.island.r + n * 0.5 - Math.hypot(wd(x, C.island.x), wd(y, C.island.y));
    let m = Math.max(mSea, mBay);
    if (mIsl > 0) m = -mIsl;
    margin[i] = m;
    if (m > 0) { kind[i] = KIND.water; ground[i] = W - Math.min(44, m * 1.4); }
    else ground[i] = W + C.floor + roll[i] * C.hills;
  }
  /* the shore: a beach or a promenade, then the grid behind it */
  const B = C.block, R = C.road;
  const streetAt = function (v) {
    const k = Math.floor(v / B), o = v - k * B;
    return o < ((k % C.avenue) === 0 ? C.avenueW : R);
  };
  const dc = function (x, y) { return Math.hypot(wd(x, C.downtown.x), wd(y, C.downtown.y)) / C.downtown.r; };
  const TOWER = C.tower[0] / 256, MID = C.midrise[0] / 256;   // the district edges, out of 256 in the source
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    if (kind[i] === KIND.water && margin[i] > 0) continue;
    const m = margin[i];
    if (m > -C.promenade) {
      const beach = hash2(Math.floor(x / 40), Math.floor(y / 40), S + 7) * 256 < C.beachShare;
      kind[i] = beach ? KIND.beach : KIND.prom;
      ground[i] = beach ? W + 1 + Math.max(0, -m) : W + C.floor;
      continue;
    }
    if (streetAt(x) || streetAt(y)) {
      kind[i] = KIND.street;
      /* a dashed centre line down the middle of each street */
      const kx = Math.floor(x / B), ky = Math.floor(y / B), wx = (kx % C.avenue) === 0 ? C.avenueW : R, wy = (ky % C.avenue) === 0 ? C.avenueW : R;
      const ox = x - kx * B, oy = y - ky * B;
      if (ox < wx && !(oy < wy) && ox === (wx >> 1) && (y & 7) < 4) kind[i] = KIND.dash;
      if (oy < wy && !(ox < wx) && oy === (wy >> 1) && (x & 7) < 4) kind[i] = KIND.dash;
      continue;
    }
    /* inside a block: a pavement ring, then lots */
    const kx = Math.floor(x / B), ky = Math.floor(y / B);
    const x0 = kx * B + ((kx % C.avenue) === 0 ? C.avenueW : R), y0 = ky * B + ((ky % C.avenue) === 0 ? C.avenueW : R);
    const bw = (kx + 1) * B - x0, bh = (ky + 1) * B - y0, lx = x - x0, ly = y - y0;
    const d = dc(kx * B + B / 2, ky * B + B / 2);
    const parkOdds = C.parkShare[0] + (C.parkShare[1] - C.parkShare[0]) * Math.min(1, d);
    if (hash2(kx, ky, S + 11) * 256 < parkOdds || d > 1.15) {
      kind[i] = hash2(x, y, S + 12) * 256 < C.trees * (0.4 + pick[i]) && lx > 1 && ly > 1 && lx < bw - 2 && ly < bh - 2 ? KIND.tree : KIND.park;
      continue;
    }
    if (lx < 1 || ly < 1 || lx >= bw - 1 || ly >= bh - 1) { kind[i] = KIND.pave; continue; }
    /* lots: one, two or four to a block, a pavement gap between them */
    let split = 1;
    if (d >= TOWER) split = d < MID ? 2 : 4;
    if (hash2(kx, ky, S + 13) < 0.25) split = Math.max(1, split >> 1);
    const ix = split >= 2 ? (lx < (bw >> 1) ? 0 : 1) : 0, iy = split >= 4 ? (ly < (bh >> 1) ? 0 : 1) : 0;
    const gapX = split >= 2 && (lx === (bw >> 1) || lx === (bw >> 1) - 1), gapY = split >= 4 && (ly === (bh >> 1) || ly === (bh >> 1) - 1);
    if (gapX || gapY) { kind[i] = KIND.pave; continue; }
    const lot = hash2(kx * 4 + ix, ky * 4 + iy, S + 14), lot2 = hash2(kx * 4 + ix, ky * 4 + iy, S + 15);
    let bh2, roof, wall;
    if (d < TOWER) { bh2 = C.tower[1] + lot * (C.tower[2] - C.tower[1]); roof = "concrete"; wall = "glass"; }
    else if (d < MID) { bh2 = C.midrise[1] + lot * (C.midrise[2] - C.midrise[1]); roof = lot2 < 0.5 ? "concrete" : "slate"; wall = lot2 < 0.7 ? "brick" : "concrete"; }
    else { bh2 = C.houses[1] + lot * (C.houses[2] - C.houses[1]); roof = lot2 < 0.6 ? "slate" : "brick"; wall = "brick"; }
    kind[i] = KIND.build;
    ground[i] = W + C.floor + Math.round(bh2);
    roofM[i] = TOWN_ORDER.indexOf(roof); mat[i] = TOWN_ORDER.indexOf(wall);
  }
  /* piers into the bay from its southern shore */
  for (let k = 0; k < C.piers; k++) {
    const a = Math.PI * (0.25 + 0.5 * (k + 0.5) / C.piers);
    /* from the bay's middle outward to the first dry texel: the pier starts on the shore itself */
    let rr = 0;
    while (rr < C.bay.r * 2) {
      const tx = ((Math.round(C.bay.x + Math.cos(a) * rr) % N) + N) % N, ty = ((Math.round(C.bay.y + Math.sin(a) * rr) % N) + N) % N;
      if (kind[ty * N + tx] !== KIND.water) break;
      rr++;
    }
    let x = C.bay.x + Math.cos(a) * rr, y = C.bay.y + Math.sin(a) * rr;
    for (let t = 0; t < C.pierLen; t++) {
      for (let w = -(C.pierW >> 1); w <= (C.pierW >> 1); w++) {
        const px = ((Math.round(x - Math.cos(a) * t + Math.sin(a) * w) % N) + N) % N, py = ((Math.round(y - Math.sin(a) * t - Math.cos(a) * w) % N) + N) % N;
        const i = py * N + px;
        if (kind[i] === KIND.water) { kind[i] = KIND.pier; ground[i] = W + 2; }
      }
    }
  }
  /* trees stand a little proud of the park */
  for (let i = 0; i < NN; i++) {
    if (kind[i] === KIND.tree) ground[i] = W + C.floor + 2 + roll[i] * C.hills + 2;
    else if (kind[i] === KIND.park || kind[i] === KIND.pave || kind[i] === KIND.street || kind[i] === KIND.dash) ground[i] = W + C.floor + roll[i] * C.hills;
  }
  for (let i = 0; i < NN; i++) height[i] = ground[i] < W ? W : Math.round(ground[i]);

  /* colour: chosen shades, the walls on the rims, long shadows */
  const sx = -WORLD.sun[0], sy = -WORLD.sun[1], sz = WORLD.sun[2], sl = Math.hypot(sx, sy, sz);
  const L = [sx / sl, sy / sl, sz / sl], HU = VS / FOCAL, rise = (L[2] / Math.hypot(L[0], L[1])) / HU;
  const stepx = L[0] / Math.hypot(L[0], L[1]), stepy = L[1] / Math.hypot(L[0], L[1]);
  const at = function (x, y) { return height[((y + N) % N) * N + ((x + N) % N)]; };
  const counts = {};
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, k = kind[i], h = height[i];
    let c;
    if (k === KIND.water) {
      const d = W - ground[i];
      let shore = false;
      for (let q = 0; q < 4 && !shore; q++) { const dx = [1, -1, 0, 0][q], dy = [0, 0, 1, -1][q]; if (kind[((y + dy + N) % N) * N + ((x + dx + N) % N)] !== KIND.water) shore = true; }
      if (shore) c = IDX.foam;
      else { let band = 0; while (band < WORLD.depth.length && d >= WORLD.depth[band]) band++; c = IDX.water + 5 - band; }
      counts.water = (counts.water || 0) + 1;
      colour[i] = c;
      continue;
    }
    let base, s = 3;
    if (k === KIND.build) {
      /* a rim texel is a wall: which way it faces picks the shade */
      const wW = at(x - 1, y) < h - 1, wE = at(x + 1, y) < h - 1, wN = at(x, y - 1) < h - 1, wS = at(x, y + 1) < h - 1;
      if (wW || wE || wN || wS) { base = IDX.town[TOWN_ORDER[mat[i]]]; s = wW ? 4 : (wE ? 1 : 2); }
      else { base = IDX.town[TOWN_ORDER[roofM[i]]]; s = 3; }
      counts.building = (counts.building || 0) + 1;
    } else if (k === KIND.street) { base = IDX.town.asphalt; s = 2; counts.street = (counts.street || 0) + 1; }
    else if (k === KIND.dash) { base = IDX.town.concrete; s = 4; }
    else if (k === KIND.pave || k === KIND.prom) { base = IDX.town.concrete; s = 2; counts.pavement = (counts.pavement || 0) + 1; }
    else if (k === KIND.pier) { base = IDX.town.concrete; s = 3; }
    else if (k === KIND.beach) { base = IDX.land.sand; s = 3; counts.beach = (counts.beach || 0) + 1; }
    else if (k === KIND.tree) { base = IDX.land.conifer; s = 3; counts.park = (counts.park || 0) + 1; }
    else { base = IDX.land.meadow; s = 2; counts.park = (counts.park || 0) + 1; }
    /* a long shadow, as on the lakes: toward the sun, is anything above the ray */
    let shadow = false;
    for (let q = 1; q <= WORLD.shadowSteps && !shadow; q++) {
      const hx = Math.round(x + stepx * q), hy = Math.round(y + stepy * q);
      if (at(hx, hy) > h + rise * q + 1) shadow = true;
    }
    if (shadow) s = s >= 3 ? 1 : 0;
    colour[i] = base + s;
  }
  return { height: height, colour: colour, counts: counts, mips: C.mips.map(function (m) { return mip(height, colour, m[0], C.mipTallest); }) };
}

/* ===================================================================== THE JURASSIC COAST
   src/dorset.js and the rasters tools/patrol-terrain.js fetched into src/dorset/: real
   heights and land cover. The heights are stretched upward so the chalk stands up; the
   edges sink into the sea so the world still wraps; the famous places are carved a little
   larger than life (Lulworth Cove's ring, the Durdle Door promontory and its gap, Old
   Harry's stacks, Corfe Castle on its hill). Coloured like the city, by chosen shades and
   long shadows with no dither: fields in a patchwork with hedges, heath, woods, towns as
   blocks, white chalk where the ground falls away. */
function buildDorset() {
  const R = DORSET, S = R.seed, W = WORLD.water, NN = N * N;
  const dir = path.join(SRC, "dorset");
  const rd = function (f) { return zlib.inflateSync(fs.readFileSync(path.join(dir, f))); };
  if (!fs.existsSync(path.join(dir, "dem.bin"))) fail("no src/dorset/dem.bin: run node tools/patrol-terrain.js dorset once");
  const demB = rd("dem.bin"), dem = new Int16Array(demB.buffer, demB.byteOffset, NN), cover = rd("cover.bin"), roads = rd("roads.bin");
  const TER = require(path.join(ROOT, "tools", "patrol-terrain.js")), CV = TER.COVER, F = TER.frame(R);
  const at = function (p) { return [Math.round(F.x(p.lon / 1000)), Math.round(F.y(p.lat / 1000))]; };
  const sea = new Uint8Array(NN), metres = new Float32Array(NN);
  for (let i = 0; i < NN; i++) { sea[i] = cover[i] === CV.sea ? 1 : 0; metres[i] = dem[i] / 4; }

  /* the edges sink into the sea, wobbled so the line is not ruled */
  const wob = noise(64, S + 1), wob2 = noise(16, S + 2);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, b = Math.min(x, y, N - 1 - x, N - 1 - y) + (wob[i] - 0.5) * R.edge * 1.2 + (wob2[i] - 0.5) * R.edge * 0.5;
    if (b >= R.edge) continue;
    const f = smooth(clamp(b / R.edge, 0, 1));
    metres[i] = metres[i] * f - 20 * (1 - f);
    if (metres[i] < 1 && !sea[i]) sea[i] = 1;
  }

  /* the places, carved */
  const P = R.places;
  const setSea = function (x, y, on) { if (x < 0 || y < 0 || x >= N || y >= N) return; sea[y * N + x] = on ? 1 : 0; };
  const setM = function (x, y, m) { if (x < 0 || y < 0 || x >= N || y >= N) return; metres[y * N + x] = m; };
  const isSea = function (x, y) { return x < 0 || y < 0 || x >= N || y >= N ? true : sea[y * N + x] === 1; };
  const force = new Uint8Array(NN);                       // 1 chalk, 2 sand, 3 castle wall, 4 castle keep
  /* Lulworth Cove: a round bay behind a narrow mouth, a beach round its back, cliffs round its sides */
  {
    const c = at(P.lulworthCove), r = P.lulworthCove.cove / 2 + 1;
    for (let dy = -r - 3; dy <= r + 3; dy++) for (let dx = -r - 3; dx <= r + 3; dx++) {
      const d = Math.hypot(dx, dy), x = c[0] + dx, y = c[1] + dy;
      if (d <= r) { setSea(x, y, 1); setM(x, y, -3 - (r - d)); }
      else if (d <= r + 1.2 && dy < 0) { setSea(x, y, 0); setM(x, y, 2); force[y * N + x] = 2; }
      else if (d <= r + 3) { setSea(x, y, 0); setM(x, y, Math.max(metres[y * N + x], 30 + (d - r) * 10)); }
    }
    for (let dy = 0; dy <= r + 4; dy++) for (let dx = -1; dx <= 0; dx++) { setSea(c[0] + dx, c[1] + dy, 1); setM(c[0] + dx, c[1] + dy, -4); }
  }
  /* Durdle Door: a stub of the promontory from the cliff, then the arch itself, a 3D landmark
     model standing on low rocks in the water, the sea showing through the door */
  const arch = (function () {
    const c = at(P.durdleDoor);
    let y = c[1];
    while (y > 0 && isSea(c[0], y)) y--;                 // back to the shore
    for (let k = 0; k < 14; k++) {
      const yy = y + k;
      for (let w = -1; w <= 1; w++) {
        const x = c[0] + w, door = k >= 9 && k <= 11;
        if (k < 3) { if (w <= 0) { setSea(x, yy, 0); setM(x, yy, 30 - k * 4); force[yy * N + x] = 1; } continue; }
        setSea(x, yy, door || k > 12 ? 1 : 0); setM(x, yy, door || k > 12 ? -2 : 1);
      }
    }
    return [c[0], y + 8];
  })();
  /* Old Harry: two chalk stacks off the headland at Handfast Point */
  {
    const c = at(P.oldHarry);
    let x = c[0];
    while (x > 0 && isSea(x, c[1])) x--;
    [[3, 0, 30], [5, 1, 24], [7, -1, 14]].forEach(function (s) {
      for (let k = x + 1; k <= x + s[0] + 1; k++) { setSea(k, c[1] + s[1], 1); setM(k, c[1] + s[1], -2); }
      setSea(x + s[0], c[1] + s[1], 0); setM(x + s[0], c[1] + s[1], s[2]); force[(c[1] + s[1]) * N + x + s[0]] = 1;
    });
  }
  /* Corfe Castle: walls round the top of its hill, the keep standing above them */
  const castle = (function () {
    const c = at(P.corfeCastle);
    let best = c, bm = -1e9;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const m = metres[(c[1] + dy) * N + c[0] + dx]; if (m > bm) { bm = m; best = [c[0] + dx, c[1] + dy]; } }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const ring = Math.max(Math.abs(dx), Math.abs(dy)) === 2, x = best[0] + dx, y = best[1] + dy, i = y * N + x;
      metres[i] = bm;
      if (ring && ((dx + dy) & 1) === 0) { force[i] = 3; }
    }
    force[best[1] * N + best[0]] = 4;
    return best;
  })();

  /* the sea's depth: from the elevation data, deepening with the distance from land */
  const dist = new Int16Array(NN).fill(-1), q = [];
  for (let i = 0; i < NN; i++) if (!sea[i]) { dist[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % N, y = (i / N) | 0;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      const xx = (x + d[0] + N) % N, yy = (y + d[1] + N) % N, j = yy * N + xx;
      if (dist[j] < 0) { dist[j] = dist[i] + 1; q.push(j); }
    });
  }
  const UNIT = R.stretch / 256;                           // height units a metre
  const ground = new Float32Array(NN), kind = new Uint8Array(NN);
  const K = { sea: 0, land: 1, town: 2, works: 3, road: 4, rail: 5, water: 6 };
  for (let i = 0; i < NN; i++) {
    if (sea[i]) { ground[i] = W - clamp(Math.max(-metres[i] * 0.6, dist[i] * 1.1), 1.5, R.seaDepth); kind[i] = K.sea; continue; }
    ground[i] = W + 1 + Math.max(0, metres[i]) * UNIT;
    const c = cover[i];
    kind[i] = c === CV.town ? K.town : (c === CV.works ? K.works : (c === CV.water ? K.water : K.land));
    if (roads[i] && kind[i] !== K.water) kind[i] = roads[i] === 2 ? K.rail : (kind[i] === K.town ? K.town : K.road);
  }
  /* towns: blocks of two by two texels between streets every third, the houses a little proud */
  const tall = noise(48, S + 5);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    if (kind[i] !== K.town && kind[i] !== K.works) continue;
    const street = (x % 4) === 0 || (y % 4) === 0;
    if (street) { kind[i] = K.road; continue; }
    const bx = Math.floor(x / 4), by = Math.floor(y / 4), lot = hash2(bx, by, S + 6);
    const up = kind[i] === K.works ? 2 + lot * 2 : 2 + lot * 2 + tall[i] * 3;
    ground[i] += up;
  }
  /* the castle's walls are only coloured here: the castle itself is a landmark billboard */
  const height = new Uint8Array(NN), colour = new Uint8Array(NN);
  for (let i = 0; i < NN; i++) height[i] = ground[i] < W ? W : clamp(Math.round(ground[i]), W, 255);

  /* colour */
  const sx = -WORLD.sun[0], sy = -WORLD.sun[1], sz = WORLD.sun[2], sl = Math.hypot(sx, sy, sz);
  const L = [sx / sl, sy / sl, sz / sl], HU = VS / FOCAL, rise = (L[2] / Math.hypot(L[0], L[1])) / HU;
  const stepx = L[0] / Math.hypot(L[0], L[1]), stepy = L[1] / Math.hypot(L[0], L[1]);
  const hAt = function (x, y) { return height[((y + N) % N) * N + ((x + N) % N)]; };
  const warp = noise(16, S + 7), patch = noise(20, S + 8), clump = noise(6, S + 9);
  const kimW = F.x(-2.17), kimE = F.x(-2.08);           // Kimmeridge's dark shale between these
  const fieldOf = function (x, y) {
    const wx = x + (warp[y * N + x] - 0.5) * 6, wy = y + (warp[((y + 211) % N) * N + x] - 0.5) * 6;
    return [Math.floor(wx / 11), Math.floor(wy / 8)];
  };
  const counts = {};
  const tally = function (k) { counts[k] = (counts[k] || 0) + 1; };
  const seaNear = function (x, y, r) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (kind[((y + dy + N) % N) * N + ((x + dx + N) % N)] === K.sea) return true;
    return false;
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, k = kind[i], h = height[i];
    if (k === K.sea) {
      const d = W - ground[i];
      let shore = false;
      for (let n = 0; n < 4 && !shore; n++) { const dx = [1, -1, 0, 0][n], dy = [0, 0, 1, -1][n]; if (kind[((y + dy + N) % N) * N + ((x + dx + N) % N)] !== K.sea) shore = true; }
      let band = 0; while (band < WORLD.depth.length && d >= WORLD.depth[band]) band++;
      colour[i] = shore ? IDX.foam : IDX.water + 5 - band;
      tally("sea");
      continue;
    }
    const gx = (hAt(x + 1, y) - hAt(x - 1, y)) * HU / 2, gy = (hAt(x, y + 1) - hAt(x, y - 1)) * HU / 2;
    const nl = Math.hypot(gx, gy, 1), lam = (-gx * L[0] - gy * L[1] + L[2]) / nl;
    let s = clamp(Math.floor((lam - L[2]) * 6 + 2.6), 1, 4);
    const drop = Math.max(h - hAt(x + 1, y), h - hAt(x - 1, y), h - hAt(x, y + 1), h - hAt(x, y - 1));
    const nearSea = dist[i] === 0 && (kind[(i + 1) % NN] === K.sea || kind[(i + NN - 1) % NN] === K.sea || kind[(i + N) % NN] === K.sea || kind[(i + NN - N) % NN] === K.sea);
    let base;
    const f = force[i];
    if (f === 1) { base = IDX.land.snow; tally("chalk"); }
    else if (f === 2) { base = IDX.land.sand; s = 3; tally("sand"); }
    else if (f === 3 || f === 4) { base = IDX.land.rock; s = f === 4 ? 3 : 2; tally("castle"); }
    else if (k === K.water) { base = IDX.water; s = 4; tally("water"); }
    else if (k === K.road) { base = IDX.town.asphalt; s = 2; tally("road"); }
    else if (k === K.rail) { base = IDX.land.rock; s = 1; tally("rail"); }
    else if (k === K.town || k === K.works) {
      /* a block's west face lit, its east face shaded, its roof between */
      const wW = hAt(x - 1, y) < h - 1, wE = hAt(x + 1, y) < h - 1;
      const lot = hash2(Math.floor(x / 4), Math.floor(y / 4), S + 10);
      base = k === K.works || lot < 0.3 ? IDX.town.concrete : IDX.town.slate;
      s = wW ? 4 : (wE ? 1 : 3);
      tally("town");
    } else if (drop > R.cliff && seaNear(x, y, 4)) {
      base = x > kimW && x < kimE ? IDX.land.rock : IDX.land.snow; tally("cliff");
    } else if (cover[i] === CV.sand || (nearSea && metres[i] < 8 && cover[i] !== CV.wetland && cover[i] !== CV.town)) {
      base = IDX.land.sand; tally("sand");
    } else {
      const c = cover[i];
      if (c === CV.heath) { base = patch[i] < 0.45 ? IDX.land.meadow : IDX.land.conifer; s = clamp(s - (patch[i] < 0.45 ? 1 : 0), 1, 3); tally("heath"); }
      else if (c === CV.scrub) { base = clump[i] > 0.5 ? IDX.land.conifer : IDX.land.meadow; tally("scrub"); }
      else if (c === CV.wood) { base = IDX.land.conifer; s = clamp(s + (clump[i] > 0.55 ? 1 : 0), 1, 4); tally("wood"); }
      else if (c === CV.wetland) { base = IDX.land.meadow; s = Math.max(1, s - 1); tally("marsh"); }
      else if (c === CV.rock) { base = IDX.land.rock; tally("rock"); }
      else if (c === CV.grass || c === CV.park) { base = IDX.land.meadow; tally("grass"); }
      else {
        /* farmland and the rest: fields in a patchwork, hedges between them */
        const fc = fieldOf(x, y), fr = fieldOf(Math.min(N - 1, x + 1), y), fd = fieldOf(x, Math.min(N - 1, y + 1));
        if ((fc[0] !== fr[0] || fc[1] !== fd[1]) && hash2(fc[0] * 3 + (fc[0] !== fr[0] ? 1 : 2), fc[1], S + 12) < 0.6) { base = IDX.land.conifer; s = 2; tally("hedge"); }
        else {
          const v = hash2(fc[0], fc[1], S + 11) * 0.7 + patch[i] * 0.3;
          /* every field a green, its shade moved a step up or down by the field, so the slope still shows */
          base = IDX.land.meadow;
          s = clamp(s + (v < 0.33 ? -1 : (v < 0.7 ? 0 : 1)), 1, 4);
          tally("fields");
        }
      }
    }
    let shadow = false;
    for (let n = 1; n <= WORLD.shadowSteps && !shadow; n++) {
      const hx = Math.round(x + stepx * n), hy = Math.round(y + stepy * n);
      if (hAt(hx, hy) > h + rise * n + 1) shadow = true;
    }
    if (shadow) s = s >= 3 ? 1 : 0;
    colour[i] = base + s;
  }
  return {
    height: height, colour: colour, counts: counts,
    mips: R.mips.map(function (m) { return mip(height, colour, m[0], R.mipTallest); }),
    marks: [arch[0], arch[1], W, 0, castle[0], castle[1], height[castle[1] * N + castle[0]], 1],
    /* the day opens out at sea south west of Durdle Door, heading east along the cliffs */
    start: [arch[0] - 30, Math.min(N - 1, arch[1] + 6), (65536 + Math.round(Math.atan2(-2, 30) * 65536 / (2 * Math.PI))) & 65535]
  };
}

/* a map halved lvl times: the mean height and the commonest colour of each block */
function mip(height, colour, lvl, tallest) {
  const n = N >> lvl, b = 1 << lvl, h = new Uint8Array(n * n), c = new Uint8Array(n * n), count = new Uint16Array(256);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let sum = 0, best = 0, bc = 0;
    count.fill(0);
    for (let yy = 0; yy < b; yy++) for (let xx = 0; xx < b; xx++) {
      const i = (y * b + yy) * N + x * b + xx, v = colour[i];
      sum += height[i];
      if (++count[v] > bc) { bc = count[v]; best = v; }
    }
    if (tallest) {
      /* a city halves by its tallest texel and that texel's colour, so the skyline survives the distance */
      let top = -1, topC = best;
      for (let yy = 0; yy < b; yy++) for (let xx = 0; xx < b; xx++) { const i = (y * b + yy) * N + x * b + xx; if (height[i] > top) { top = height[i]; topC = colour[i]; } }
      h[y * n + x] = top; c[y * n + x] = topC;
    } else { h[y * n + x] = Math.round(sum / (b * b)); c[y * n + x] = best; }
  }
  return { lvl: lvl, height: h, colour: c };
}

/* what a cloud's shadow does to a colour: two shades down, water two bands deeper */
function shadeLut() {
  const t = new Uint8Array(256);
  for (let i = 0; i < 256; i++) t[i] = i;
  LAND_ORDER.forEach(function (m) { const b = IDX.land[m]; for (let s = 0; s < 5; s++) t[b + s] = b + Math.max(0, s - 2); });
  for (let k = 0; k < 6; k++) t[IDX.water + k] = IDX.water + Math.max(0, k - 2);
  t[IDX.foam] = IDX.water + 3; t[IDX.foam + 1] = IDX.water + 3;
  for (let k = 0; k < 4; k++) t[IDX.glint + k] = IDX.water + 1;
  for (let k = 0; k < 5; k++) t[IDX.cloud + k] = IDX.cloud + Math.max(0, k - 2);
  return t;
}

/* ===================================================================== TABLES */
function projection() {
  const z = [], inv = [], zd = [], fog = [];
  let v = Z_NEAR;
  while (v < Z_FAR) {
    z.push(Math.round(v * 256));
    inv.push(Math.round(VS * 256 / v));
    zd.push(Math.round(v * 256 / (COLS >> 1)));
    fog.push(clamp(Math.round((v - FOG_FROM) / (FOG_TO - FOG_FROM) * 16), 0, 16));
    v += Math.max(0.25, v * 0.03);
  }
  /* each column's angle off the camera's heading, in 1024ths of a turn: the haze and the high streaks are fixed to the sky */
  const ang = [];
  for (let i = 0; i < COLS; i++) ang.push(Math.round(Math.atan((2 * i + 1 - COLS) / COLS) / (2 * Math.PI) * 1024));
  return { z: z, inv: inv, zd: zd, fog: fog, ang: ang, count: z.length, bin: BIN };
}
function sineTable() {
  const s = [];
  for (let i = 0; i < 1024; i++) s.push(Math.round(Math.sin(i * 2 * Math.PI / 1024) * 16384));
  return s;
}

/* ===================================================================== SPRITES */
function canvas(w, h) { return { w: w, h: h, data: new Uint8Array(w * h) }; }
/* trim to the drawn pixels; the anchor stays where (ax, ay) was in the canvas */
function finish(c, ax, ay) {
  let x0 = c.w, y0 = c.h, x1 = -1, y1 = -1;
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.data[y * c.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return { w: 1, h: 1, ax: 0, ay: 0, data: new Uint8Array(1) };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = c.data[(y + y0) * c.w + x + x0];
  return { w: w, h: h, ax: Math.round(ax) - x0, ay: Math.round(ay) - y0, data: d };
}
function outline(c, ink) {
  const o = Uint8Array.from(c.data);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    if (c.data[y * c.w + x]) continue;
    const n = (x > 0 && c.data[y * c.w + x - 1]) || (x < c.w - 1 && c.data[y * c.w + x + 1]) || (y > 0 && c.data[(y - 1) * c.w + x]) || (y < c.h - 1 && c.data[(y + 1) * c.w + x]);
    if (n) o[y * c.w + x] = ink;
  }
  c.data = o;
}

/* --- landmarks: what a height map cannot hold, as small 3D models ---
   Durdle Door's arch (an overhang) and Corfe Castle's broken keep (finer than a texel) are
   voxel models, four voxels to a texel across and one height unit tall each. Like the jet,
   each is rendered here from every heading the camera can look from (MARK_HEADS, a little
   above), at every size distance needs, so the game only picks a sprite: fly round the arch
   and the slab turns end-on, then the door opens. They are lit by the land's western sun in
   world space, in the land's ramps so the hours relight them.
   MARK_W is a size's width in pixels across the model's span; MARK_SPAN that span, texels. */
const MARK_W = [3, 5, 8, 12, 17, 23, 31, 41, 54, 68];
const MARK_SPAN = [10, 5];          // the arch, the castle
const MARK_HEADS = 16, MARK_ELEV = 14;     // views round the compass; the camera's look down, degrees
const VOX = 4;                      // voxels a texel across; one voxel a height unit tall
function archModel() {
  const X = MARK_SPAN[0] * VOX, Y = 10, Z = 32, v = new Uint8Array(X * Y * Z);
  for (let x = 0; x < X; x++) {
    const t = x / (X - 1);
    /* the top: high at the landward (west) end, falling toward the sea, which ends sheer */
    const top = t < 0.45 ? Z - 2 - t * 4 : (t < 0.9 ? Z - 4 - (t - 0.45) * 30 : Z - 18 - (t - 0.9) * 120);
    for (let z = 0; z < Z; z++) {
      if (z > top + (hash2(x, z, 91) - 0.5) * 1.5) continue;
      /* the door: a tall round-headed arch near the seaward end, from the sea up */
      const hx = (t - 0.66) / 0.15, hz = z / 15;
      if (hx * hx + hz * hz < 1) continue;
      /* the slab narrows upward, and its sides are weathered */
      const half = 4.6 - z / 14 + (hash2(x, z, 92) - 0.5) * 0.8;
      for (let y = 0; y < Y; y++) if (Math.abs(y - (Y - 1) / 2) <= half) v[(z * Y + y) * X + x] = 1;
    }
  }
  /* grass on the landward top */
  for (let x = 0; x < X * 0.55; x++) for (let y = 0; y < Y; y++) {
    let z = Z - 1;
    while (z > 0 && !v[(z * Y + y) * X + x]) z--;
    if (v[(z * Y + y) * X + x]) v[(z * Y + y) * X + x] = 2;
  }
  /* its length runs south from the cliff into the sea: model x is world south */
  return { X: X, Y: Y, Z: Z, v: v, mat: [0, IDX.land.rock, IDX.land.meadow], yaw: Math.PI / 2 };
}
function castleModel() {
  const X = MARK_SPAN[1] * VOX, Y = X, Z = 24, v = new Uint8Array(X * Y * Z), c = (X - 1) / 2;
  for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) {
    const ring = Math.max(Math.abs(x - c), Math.abs(y - c));
    let top = -1;
    /* the keep: a square tower, broken at the top, one corner fallen */
    if (Math.abs(x - c - 1) <= 3 && Math.abs(y - c + 1) <= 3) {
      top = Z - 2 - Math.floor(hash2(x, y, 93) * 5);
      if (x > c + 2 && y > c - 2) top -= 9;
    }
    /* the curtain wall round the hilltop, crenellated, breached in two places */
    else if (ring > c - 1.2) {
      top = 7 + ((x + y) & 1);
      if ((x > c + 2 && x < c + 6 && y < 2) || (y > c && y < c + 4 && x > X - 2)) top = 2;
    }
    for (let z = 0; z <= top; z++) {
      /* a window high in the keep */
      if (top > 12 && z > 18 && z < 22 && Math.abs(x - c - 1) < 1 && y < c - 1) continue;
      v[(z * Y + y) * X + x] = 1;
    }
  }
  return { X: X, Y: Y, Z: Z, v: v, mat: [0, IDX.land.rock] };
}
/* a model from one heading: splatted big into a depth buffer, then sampled down to each size */
function renderModel(m, head) {
  const BIG = 24, HUt = VS / FOCAL;                      // pixels a texel in the big render; a height unit in texels
  const phi = head * 2 * Math.PI / MARK_HEADS, e = MARK_ELEV * Math.PI / 180;
  const fwd = [Math.cos(phi), Math.sin(phi)], rgt = [-Math.sin(phi), Math.cos(phi)];
  const sx = -WORLD.sun[0], sy = -WORLD.sun[1], sz = WORLD.sun[2], sl = Math.hypot(sx, sy, sz), L = [sx / sl, sy / sl, sz / sl];
  const ca = Math.cos(m.yaw || 0), sa = Math.sin(m.yaw || 0);
  const at = function (x, y, z) { return x < 0 || y < 0 || z < 0 || x >= m.X || y >= m.Y || z >= m.Z ? 0 : m.v[(z * m.Y + y) * m.X + x]; };
  const pts = [];
  let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
  for (let z = 0; z < m.Z; z++) for (let y = 0; y < m.Y; y++) for (let x = 0; x < m.X; x++) {
    const k = at(x, y, z);
    if (!k) continue;
    let nx = 0, ny = 0, nz = 0;
    if (!at(x - 1, y, z)) nx--; if (!at(x + 1, y, z)) nx++;
    if (!at(x, y - 1, z)) ny--; if (!at(x, y + 1, z)) ny++;
    if (!at(x, y, z - 1) && z > 0) nz--; if (!at(x, y, z + 1)) nz++;
    if (!nx && !ny && !nz) continue;                    // inside
    const mx = (x + 0.5 - m.X / 2) / VOX, my = (y + 0.5 - m.Y / 2) / VOX, pz = (z + 0.5) * HUt;
    const px = mx * ca - my * sa, py = mx * sa + my * ca;
    const u = (px * rgt[0] + py * rgt[1]) * BIG, d = px * fwd[0] + py * fwd[1];
    const w = (-pz * Math.cos(e) - d * Math.sin(e)) * BIG, depth = d * Math.cos(e) - pz * Math.sin(e);
    const wnx = nx * ca - ny * sa, wny = nx * sa + ny * ca;
    const nl = Math.hypot(nx, ny, nz), lam = (wnx * L[0] + wny * L[1] + nz * L[2]) / nl;
    let s = clamp(Math.floor(lam * 3.2 + 2.3), 1, 4);
    if (nz < 0 && !nx && !ny) s = 0;
    const base = k === 2 && nz > 0 ? m.mat[2] : m.mat[1];
    pts.push([u, w, depth, base + s]);
    u0 = Math.min(u0, u); u1 = Math.max(u1, u); w0 = Math.min(w0, w); w1 = Math.max(w1, w);
  }
  const hu = BIG / VOX * 0.75, hw = Math.max(BIG * HUt, BIG / VOX) * 0.75;   // a splat's half size
  const ox = Math.floor(-u0 + hu + 2), oy = Math.floor(-w0 + hw + 2);
  const bw = Math.ceil(u1 - u0 + hu * 2 + 4), bh = Math.ceil(w1 - w0 + hw * 2 + 4);
  const img = new Uint8Array(bw * bh), zb = new Float32Array(bw * bh).fill(1e9);
  pts.forEach(function (p) {
    const cx = p[0] + ox, cy = p[1] + oy;
    for (let y = Math.floor(cy - hw); y <= Math.ceil(cy + hw); y++) for (let x = Math.floor(cx - hu); x <= Math.ceil(cx + hu); x++) {
      if (x < 0 || y < 0 || x >= bw || y >= bh) continue;
      const i = y * bw + x;
      if (p[2] < zb[i]) { zb[i] = p[2]; img[i] = p[3]; }
    }
  });
  /* each size: every pixel takes the colour under its centre, so the edges stay hard */
  return function (wpx, span) {
    const sc = wpx / span / BIG, w = Math.max(1, Math.ceil(bw * sc)), h = Math.max(1, Math.ceil(bh * sc)), c = canvas(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = Math.floor((x + 0.5) / sc), Y = Math.floor((y + 0.5) / sc);
      if (X < bw && Y < bh) c.data[y * w + x] = img[Y * bw + X];
    }
    return finish(c, ox * sc, oy * sc);
  };
}
/* order: kind, then heading, then size */
function markSprites() {
  const out = [];
  [archModel(), castleModel()].forEach(function (m, kind) {
    for (let h = 0; h < MARK_HEADS; h++) {
      const r = renderModel(m, h);
      MARK_W.forEach(function (w) { out.push(r(w, MARK_SPAN[kind])); });
    }
  });
  return out;
}

/* --- the jet, from its mesh --- */
function jetMesh() {
  const F = [], s = function (v) { return [v[0] / 10, v[1] / 10, v[2] / 10]; };
  const add = function (mat, vs) { F.push({ mat: mat, v: vs }); };
  const mir = function (v) { return [v[0], -v[1], v[2]]; };
  /* the fuselage: eight-sided rings, top, upper right, right, lower right, bottom and round again */
  const ring = function (sec) {
    const out = [];
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, c = Math.cos(a), sn = Math.sin(a);
      const z = sec[4] + c * (c > 0 ? sec[2] - sec[4] : sec[4] - sec[3]);
      out.push(s([sec[0], sec[1] * sn, z]));
    }
    return out;
  };
  const rings = JET.sections.map(ring), nose = s(JET.nose);
  for (let k = 0; k < 8; k++) add(JET.sections[0][5], [nose, rings[0][k], rings[0][(k + 1) & 7]]);
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < 8; k++) {
    const a = rings[i], b = rings[i + 1], k1 = (k + 1) & 7;
    add(JET.sections[i + 1][5], [a[k], b[k], b[k1], a[k1]]);
  }
  const last = rings[rings.length - 1], tc = s([JET.sections[JET.sections.length - 1][0], 0, JET.sections[JET.sections.length - 1][4]]);
  for (let k = 0; k < 8; k++) add("camo", [tc, last[k], last[(k + 1) & 7]]);
  /* the nozzles: short dark cans, the exhaust glowing at their ends */
  const NZ = JET.nozzles;
  [1, -1].forEach(function (side) {
    const front = [], back = [];
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      front.push(s([NZ.x + 7, side * NZ.y + Math.sin(a) * NZ.r, NZ.z + Math.cos(a) * NZ.r]));
      back.push(s([NZ.x, side * NZ.y + Math.sin(a) * NZ.r * 0.9, NZ.z + Math.cos(a) * NZ.r * 0.9]));
    }
    for (let k = 0; k < 8; k++) add("radome", [front[k], back[k], back[(k + 1) & 7], front[(k + 1) & 7]]);
    /* the can's dark mouth, the exhaust's glow a smaller disc inside it */
    const c = s([NZ.x, side * NZ.y, NZ.z]), core = [];
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; core.push(s([NZ.x - 0.2, side * NZ.y + Math.sin(a) * NZ.r * 0.45, NZ.z + Math.cos(a) * NZ.r * 0.45])); }
    for (let k = 0; k < 8; k++) add("intake", [c, back[k], back[(k + 1) & 7]]);
    const c2 = s([NZ.x - 0.2, side * NZ.y, NZ.z]);
    for (let k = 0; k < 8; k++) add("nozzle", [c2, core[k], core[(k + 1) & 7]]);
  });
  /* the intakes: boxes under the wing roots, dark at the open front */
  const I = JET.intakes;
  [1, -1].forEach(function (side) {
    const y0 = side * (I.y - I.out), y1 = side * (I.y + 1);
    const p = function (x, y, z) { return s([x, y, z]); };
    add("camo", [p(I.x0, y1, I.z1), p(I.x1, y1, I.z1), p(I.x1, y1, I.z0), p(I.x0, y1, I.z0)]);   // outer side
    add("camo", [p(I.x0, y0, I.z0), p(I.x0, y1, I.z0), p(I.x1, y1, I.z0), p(I.x1, y0, I.z0)]);   // underside
    add("camo", [p(I.x0, y0, I.z1), p(I.x0, y1, I.z1), p(I.x1, y1, I.z1), p(I.x1, y0, I.z1)]);   // top
    add("intake", [p(I.x0, y0, I.z0), p(I.x0, y1, I.z0), p(I.x0, y1, I.z1), p(I.x0, y0, I.z1)]); // the mouth
  });
  /* the flying surfaces, each given its thickness: a top, a bottom and the edges between */
  JET.plates.forEach(function (pl) {
    const mat = pl[0], t = pl[1] / 20, pts = pl.slice(2).map(s);
    [1, -1].forEach(function (side) {
      const P = side > 0 ? pts : pts.map(mir);
      const n = norm(cross(sub(P[1], P[0]), sub(P[2], P[0])));
      const up = P.map(function (v) { return [v[0] + n[0] * t, v[1] + n[1] * t, v[2] + n[2] * t]; });
      const dn = P.map(function (v) { return [v[0] - n[0] * t, v[1] - n[1] * t, v[2] - n[2] * t]; });
      add(mat, up); add(mat, dn.slice().reverse());
      for (let k = 0; k < P.length; k++) { const k1 = (k + 1) % P.length; add(mat, [up[k], up[k1], dn[k1], dn[k]]); }
    });
  });
  /* the canopy */
  const CP = JET.canopy.points;
  JET.canopy.faces.forEach(function (f) {
    const v = f.map(function (k) { return s(CP[k]); });
    add("canopy", v); add("canopy", v.map(mir));
  });
  const P = {};
  Object.keys(JET.points).forEach(function (k) { const v = JET.points[k]; P[k] = s(v); P[k.replace(/R$/, "L")] = s(mir(v)); });
  return { F: F, P: P };
}
const MESH = jetMesh();
function rot(v, roll, pitch, yaw) {
  let x = v[0], y = v[1], z = v[2], t;
  /* roll about x: positive puts the right wing down */
  t = y * Math.cos(roll) + z * Math.sin(roll); z = -y * Math.sin(roll) + z * Math.cos(roll); y = t;
  /* pitch about y: positive is nose up */
  t = x * Math.cos(pitch) - z * Math.sin(pitch); z = x * Math.sin(pitch) + z * Math.cos(pitch); x = t;
  /* yaw, for the top view: x east, y south */
  if (yaw) { t = x * Math.cos(yaw) - y * Math.sin(yaw); y = x * Math.sin(yaw) + y * Math.cos(yaw); x = t; }
  return [x, y, z];
}
function splinter(p) {
  const a = Math.floor((p[0] * 0.55 + p[1] * 0.9 + 40) / 2.2), b = Math.floor((p[0] * -0.4 + p[1] * 0.6 + p[2] * 0.8 + 40) / 2.7);
  return ((a + b) & 1) === 0;
}
/* view: "chase" (behind, elevated, screen x = right, screen up = z) or "top" (x east, y south).
   Drawn JET.supersample times larger into a depth buffer, then each pixel takes the colour most
   of its sub-pixels have, if enough of them are covered: clean edges, no stair-steps, nothing thin lost. */
function renderJet(roll, pitch, yaw, view, scale, elev) {
  const SS = JET.supersample || 1, S = 110, B = S * SS;
  const big = new Uint8Array(B * B), zb = new Float32Array(B * B).fill(1e9), cx = B / 2, cy = B / 2, sc = scale * SS / 10;
  const ce = Math.cos(elev || 0), se = Math.sin(elev || 0), D = 60;
  function proj(v) {
    if (view === "top") return [cx + v[0] * sc, cy + v[1] * sc, -v[2]];
    const depth = v[0] * ce - v[2] * se, up = v[2] * ce + v[0] * se, f = D / (D + depth);
    return [cx + v[1] * sc * f, cy - up * sc * f, depth];
  }
  const toCam = view === "top" ? [0, 0, 1] : [-ce, 0, se];
  const toLight = view === "top" ? norm([-0.55, -0.25, 0.8]) : norm([-0.45, -0.55, 0.7]);
  MESH.F.forEach(function (f) {
    const w = f.v.map(function (v) { return rot(v, roll, pitch, view === "top" ? yaw : 0); });
    const tris = w.length === 4 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]];
    tris.forEach(function (t) {
      const a = w[t[0]], b = w[t[1]], d = w[t[2]];
      let n = norm(cross(sub(b, a), sub(d, a)));
      if (dot(n, toCam) < 0) n = [-n[0], -n[1], -n[2]];
      const lam = dot(n, toLight), tone = lam > 0.55 ? 2 : (lam > 0.12 ? 1 : 0);
      const pa = proj(a), pb = proj(b), pd = proj(d);
      const oa = f.v[t[0]], ob = f.v[t[1]], od = f.v[t[2]];
      raster(pa, pb, pd, B, function (x, y, l0, l1, l2) {
        const z = pa[2] * l0 + pb[2] * l1 + pd[2] * l2, i = y * B + x;
        if (z >= zb[i]) return;
        zb[i] = z;
        const op = [oa[0] * l0 + ob[0] * l1 + od[0] * l2, oa[1] * l0 + ob[1] * l1 + od[1] * l2, oa[2] * l0 + ob[2] * l1 + od[2] * l2];
        big[i] = jetColour(f.mat, tone, op);
      });
    });
  });
  const c = canvas(S, S), cnt = new Uint16Array(256), need = Math.ceil(SS * SS * 0.4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    cnt.fill(0);
    let cov = 0, best = 0, bn = 0;
    for (let v = 0; v < SS; v++) for (let u = 0; u < SS; u++) {
      const k = big[(y * SS + v) * B + x * SS + u];
      if (!k) continue;
      cov++;
      if (++cnt[k] > bn) { bn = cnt[k]; best = k; }
    }
    if (cov >= need) c.data[y * S + x] = best;
  }
  outline(c, IDX.jet);
  const o = proj([0, 0, 0]), out = finish(c, o[0] / SS, o[1] / SS);
  const pts = [];
  ["nozzleL", "nozzleR", "wingL", "wingR"].forEach(function (k) {
    const p = proj(rot(MESH.P[k], roll, pitch, view === "top" ? yaw : 0));
    pts.push(Math.round((p[0] - o[0]) / SS), Math.round((p[1] - o[1]) / SS));
  });
  out.pts = pts;
  return out;
}
function jetColour(mat, tone, p) {
  const J = IDX.jet;
  if (mat === "camo") return splinter(p) ? J + 1 + tone : J + 4 + tone;
  if (mat === "radome") return tone === 0 ? J + 7 : J + 8;
  if (mat === "intake") return J;
  if (mat === "canopy") return J + 9 + tone;
  if (mat === "cap") return tone === 0 ? J + 12 : J + 13;
  if (mat === "nozzle") return tone === 0 ? J + 12 : J + 14;
  fail("jet: unknown material " + mat);
}
function raster(a, b, c, S, put) {
  const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(S - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(S - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-6) return;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const l1 = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / area;
    const l2 = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / area;
    const l0 = 1 - l1 - l2;
    if (l0 < -1e-4 || l1 < -1e-4 || l2 < -1e-4) continue;
    put(x, y, l0, l1, l2);
  }
}
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

/* the chase frames, pitch by pitch, roll by roll; and the tables that pick one from an angle:
   rollIdx by the roll's top eight bits (the nearest frame round the circle), pitchIdx by the
   pitch against the camera's, in steps of 256 from -32 to 32 */
function jetSprites() {
  const C = JET.chase, deg = Math.PI / 180, chase = [];
  C.pitches.forEach(function (p) {
    C.rolls.forEach(function (r) { chase.push(renderJet(r * deg, p * deg, 0, "chase", C.scale, C.elevation * deg)); });
  });
  const rollIdx = new Uint8Array(256);
  for (let a = 0; a < 256; a++) {
    const d = a * 360 / 256;
    let best = 0, bd = 1e9;
    C.rolls.forEach(function (r, k) { let e = Math.abs(r - d) % 360; if (e > 180) e = 360 - e; if (e < bd) { bd = e; best = k; } });
    rollIdx[a] = best;
  }
  const pitchIdx = new Uint8Array(65);
  for (let k = 0; k <= 64; k++) {
    const d = (k - 32) * 256 * 360 / 65536;
    let best = 0, bd = 1e9;
    C.pitches.forEach(function (p, j) { const e = Math.abs(p - d); if (e < bd) { bd = e; best = j; } });
    pitchIdx[k] = best;
  }
  const top = [];
  for (let k = 0; k < JET.top.headings; k++) top.push(renderJet(0, 0, k * 2 * Math.PI / JET.top.headings, "top", JET.top.scale));
  const cover = renderJet(-0.35, 0.12, 0, "chase", JET.cover.scale, 13 * deg);
  return { chase: chase, top: top, cover: cover, rolls: C.rolls.length, pitches: C.pitches.length, rollIdx: rollIdx, pitchIdx: pitchIdx, headings: JET.top.headings };
}

/* --- the returns: a sheet with HMRC's red band and a few lines, two frames to flutter --- */
const RETURN_W = [2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 22, 27];
function returnSprite(w, flap) {
  const h = Math.max(2, Math.round(w * 1.3)), c = canvas(w + 4, h + 4), P = IDX.paper;
  for (let y = 0; y < h; y++) {
    const sk = (flap && w >= 5 && y < (h >> 1)) ? 1 : 0;
    for (let x = 0; x < w; x++) {
      let v = P;
      if (w >= 4 && (x === w - 1 || y === h - 1)) v = P + 1;
      if (y >= 1 && y < 1 + Math.max(1, Math.round(h * 0.14))) v = P + 3;
      else if (w >= 6 && y > h * 0.32 && y < h - 2 && (y & 1) === 0 && x >= 1 && x < w - 2) v = (x < w * 0.7 || y < h * 0.5) ? P + 2 : v;
      if (w <= 3 && y === 0) v = P + 3;
      c.data[(y + 2) * c.w + x + 2 + sk] = v;
    }
  }
  if (w >= 8) outline(c, IDX.ink);
  return finish(c, (w + 4) / 2, (h + 4) / 2);
}

/* --- cloud puffs: lit from above and the west, stepped tones, a dithered rim --- */
const PUFF_R = [2, 3, 4, 5, 7, 9, 12, 16, 21, 27, 34, 42];
/* A puff is a small cumulus, made here so it costs the game nothing: a wide base of
   overlapping rounds with a flat bottom, and lumps heaped on top, three shapes at every
   size. A shape is seeded by its number alone, so a cloud keeps its outline as it grows
   or shrinks from one size to the next. It is shaded as a heap of spheres, lit from the
   side the sun is on and from above and darker underneath, in the five cloud colours as
   solid bands with no dither, so it stays crisp on the console's screen. The two
   lightings (the sun to the left of the view, to the right) are separate sprites, and
   the game picks one each frame. Order: size, then shape, then lighting. */
const PUFF_SHAPES = 3, PUFF_LIGHTS = 2;
function puffLumps(shape) {
  /* in units of the puff's radius, centred: [x, y, radius] */
  const L = [[-0.62, 0.18, 0.5], [0, 0.12, 0.62], [0.62, 0.2, 0.48]];
  const n = 2 + shape;
  for (let k = 0; k < n; k++) {
    const u = hash2(shape, k, 71), v = hash2(shape, k, 72), w = hash2(shape, k, 73);
    L.push([(u * 2 - 1) * 0.68, -0.08 - v * 0.42, 0.34 + w * 0.26]);
  }
  return L;
}
function puff(r, shape, lit) {
  const HW = Math.ceil(r * 1.4) + 2, HH = Math.ceil(r * 1.05) + 2;
  const w = HW * 2 + 1, h = HH * 2 + 1, cx = HW + 0.5, cy = HH + 0.5, c = canvas(w, h);
  const lumps = puffLumps(shape).map(function (l) { return [l[0] * r, l[1] * r, Math.max(1, l[2] * r)]; });
  const bottom = 0.42 * r;                       // the flat base
  /* one surface for the whole heap: the lumps' sphere heights blended by a smooth maximum,
     so where two lumps meet the surface runs on instead of creasing into rings */
  const K = 3 / r;
  const height = function (px, py) {
    let sum = 0, any = false;
    for (const l of lumps) {
      const dx = px - l[0], dy = py - l[1], t = (dx * dx + dy * dy) / (l[2] * l[2]);
      if (t >= 1) continue;
      any = true;
      /* a dome that settles to nothing at its rim, flat there too, so no lump leaves a crease or a step */
      sum += Math.exp(K * l[2] * 1.2 * (1 - t) * (1 - t)) - 1;
    }
    return any ? Math.log(1 + sum) / K : -1;
  };
  let L = [lit ? 0.62 : -0.62, -0.62, 0.48];
  const ll = Math.hypot(L[0], L[1], L[2]); L = [L[0] / ll, L[1] / ll, L[2] / ll];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + 0.5 - cx, py = y + 0.5 - cy;
    if (py > bottom) continue;
    const z = height(px, py);
    if (z < 0) continue;
    /* the slope of the surface, from its neighbours (an edge counts as falling away) */
    const zl = height(px - 1, py), zr = height(px + 1, py), zu = height(px, py - 1), zd = height(px, py + 1);
    const gx = ((zr < 0 ? z - 2 : zr) - (zl < 0 ? z - 2 : zl)) / 2, gy = ((zd < 0 ? z - 2 : zd) - (zu < 0 ? z - 2 : zu)) / 2;
    const n = Math.hypot(gx, gy, 1);
    let b = Math.max(0, (-gx * L[0] - gy * L[1] + L[2]) / n) * 0.82 + 0.2;
    const under = (py - (bottom - 0.38 * r)) / (0.38 * r);
    if (under > 0) b -= Math.min(1, under) * 0.34;
    c.data[y * w + x] = IDX.cloud + clamp(Math.floor(b * 5), 0, 4);
  }
  return finish(c, cx, cy);
}
function puffSprites() {
  const out = [];
  PUFF_R.forEach(function (r) { for (let s = 0; s < PUFF_SHAPES; s++) for (let l = 0; l < PUFF_LIGHTS; l++) out.push(puff(r, s, l)); });
  return out;
}

function disc(r, fillFn) {
  const s = r * 2 + 3, c = canvas(s, s), cx = s / 2, cy = s / 2;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    const v = fillFn(d, x, y);
    if (v) c.data[y * s + x] = v;
  }
  return finish(c, cx, cy);
}
function sunSprite() {
  return disc(17, function (d, x, y) {
    if (d < 5) return IDX.sun;
    if (d < 7.5) return IDX.sun + 1;
    if (d < 9.5) return IDX.sun + 2;
    if (d < 13 && bayer(x, y) < 8) return IDX.sun + 3;
    if (d < 17 && bayer(x, y) < 3) return IDX.sun + 3;
    return 0;
  });
}
function smokeSprites() {
  const out = [];
  for (let tone = 0; tone < 3; tone++) for (let r = 1; r <= 4; r++) out.push(disc(r, function (d, x, y) { return d <= r - 0.2 && !(d > r - 1 && bayer(x, y) < 8) ? IDX.fx + 4 + tone : 0; }));
  return out;
}
function sparkSprites() {
  const out = [];
  [1, 2, 3, 2].forEach(function (k) {
    const s = k * 2 + 3, c = canvas(s, s), m = s >> 1;
    for (let i = -k; i <= k; i++) { c.data[m * s + m + i] = Math.abs(i) < k ? IDX.white : IDX.fx + 7; c.data[(m + i) * s + m] = Math.abs(i) < k ? IDX.white : IDX.fx + 7; }
    if (k >= 2) { c.data[(m - 1) * s + m - 1] = IDX.fx + 7; c.data[(m + 1) * s + m + 1] = IDX.fx + 7; c.data[(m - 1) * s + m + 1] = IDX.fx + 7; c.data[(m + 1) * s + m - 1] = IDX.fx + 7; }
    out.push(finish(c, m, m));
  });
  return out;
}
function flameSprites() {
  /* the afterburner seen from behind: a white core inside yellow and orange, two frames */
  return [3, 4].map(function (r) {
    return disc(r, function (d, x, y) { if (d < r * 0.45) return IDX.fx + 1; if (d < r * 0.75) return IDX.fx + 2; if (d < r) return bayer(x, y) < 10 ? IDX.fx + 3 : 0; return 0; });
  });
}
function glowSprite() { return disc(1, function (d) { return d < 1.2 ? IDX.jet + 14 : 0; }); }
function missileSprite() { return disc(1, function (d) { return d < 0.8 ? IDX.fx : (d < 1.6 ? IDX.ink : 0); }); }
/* a shadow is a mask: the game sends each pixel under it through the shade table */
function shadowSprite(w, h) {
  const c = canvas(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x + 0.5 - w / 2) / (w / 2), dy = (y + 0.5 - h / 2) / (h / 2);
    if (dx * dx + dy * dy <= 1 && !(dx * dx + dy * dy > 0.6 && bayer(x, y) < 8)) c.data[y * w + x] = 1;
  }
  return finish(c, w / 2, h / 2);
}
function pipSprite(full) {
  const c = canvas(3, 7);
  for (let y = 0; y < 7; y++) c.data[y * 3 + 1] = full ? (y === 0 ? IDX.white : (y > 4 ? IDX.red : IDX.fx)) : IDX.panelHi;
  if (full) { c.data[5 * 3] = IDX.grey; c.data[5 * 3 + 2] = IDX.grey; c.data[6 * 3] = IDX.grey; c.data[6 * 3 + 2] = IDX.grey; }
  return finish(c, 0, 0);
}

/* ===================================================================== LOGO
   Each letter of the word is its own sprite, so the game can fly them in one by one. A letter's
   anchor is the top left of its unleaned cell; hy is the horizon's row from the anchor. */
function logoPixels(ch, sc, lean) {
  const g = LOGO.font[ch];
  if (!g) fail("logo: no glyph for " + ch);
  const rows = 9 * sc, out = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) {
    if (g[r][c] !== "1") continue;
    for (let yy = 0; yy < sc; yy++) for (let xx = 0; xx < sc; xx++) {
      const y = r * sc + yy, sh = Math.round((rows - 1 - y) * lean / 100);
      out.push([c * sc + xx + sh, y]);
    }
  }
  return out;
}
function logoLetter(ch) {
  const sc = LOGO.scale, M = 6, rows = 9 * sc, c = canvas(7 * sc + Math.ceil(rows * LOGO.lean / 100) + M * 2 + LOGO.shadow[0], rows + M * 2 + LOGO.shadow[1]);
  const px = logoPixels(ch, sc, LOGO.lean), on = new Uint8Array(c.w * c.h);
  px.forEach(function (p) { on[(p[1] + M) * c.w + p[0] + M] = 1; });
  /* the hard shadow, then a one pixel ink outline, then the fill */
  px.forEach(function (p) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c.data[(p[1] + M + LOGO.shadow[1] + dy) * c.w + p[0] + M + LOGO.shadow[0] + dx] = IDX.logo.shadow;
  });
  px.forEach(function (p) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) c.data[(p[1] + M + dy) * c.w + p[0] + M + dx] = IDX.ink;
  });
  const H0 = LOGO.horizon, L = LOGO.colours;
  px.forEach(function (p) {
    const y = p[1];
    let v;
    if (y < H0) v = IDX.logo.sky + Math.min(L.sky.colours.length - 1, Math.floor(y * L.sky.colours.length / H0));
    else if (y === H0) v = IDX.logo.horizon;
    else if ((y - H0) % LOGO.stripe === 0) v = IDX.logo.stripe;
    else v = IDX.logo.lake + Math.min(L.lake.colours.length - 1, Math.floor((y - H0 - 1) * L.lake.colours.length / (rows - H0 - 1)));
    c.data[(y + M) * c.w + p[0] + M] = v;
  });
  const s = finish(c, M, M);
  s.hy = H0;
  return s;
}
/* TAX on a gold plate with chamfered corners, and one wing (the game mirrors it for the other side) */
function logoBadge() {
  const sc = LOGO.badgeScale, word = LOGO.badge, tw = word.length * 8 * sc - sc, pw = tw + 12, ph = 9 * sc + 8;
  const c = canvas(pw + 4, ph + 4), o = 2;
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    const cut = 3;
    if ((x + y < cut) || (pw - 1 - x + y < cut) || (x + ph - 1 - y < cut) || (pw - 1 - x + ph - 1 - y < cut)) continue;
    c.data[(y + o) * c.w + x + o] = y >= ph - 3 ? IDX.logo.plateDark : IDX.logo.plate;
  }
  outline(c, IDX.ink);
  for (let i = 0; i < word.length; i++) logoPixels(word[i], sc, 0).forEach(function (p) { c.data[(p[1] + o + 4) * c.w + p[0] + i * 8 * sc + o + 6] = IDX.ink; });
  const badge = finish(c, (pw + 4) / 2, (ph + 4) / 2);
  /* the wing: three feathers, longest on top, tapering and rising toward the tip */
  const LEN = [44, 36, 27], wc = canvas(52, 16);
  LEN.forEach(function (len, k) {
    for (let x = 0; x < len; x++) {
      const rise = Math.floor(x / 9), y0 = 2 + k * 4 - rise + 3;
      for (let t = 0; t < 3; t++) {
        if (x > len - 4 && t === 2) continue;
        if (x > len - 2 && t === 1) continue;
        const yy = y0 + t;
        if (yy >= 0 && yy < wc.h) wc.data[yy * wc.w + x + 1] = t === 2 ? IDX.logo.wingDark : IDX.logo.wing;
      }
    }
  });
  outline(wc, IDX.ink);
  const wing = finish(wc, 0, 8);
  return { badge: badge, wing: wing };
}

/* ===================================================================== MUSIC
   Each day plays audio/day<N>.mp3, or the last earlier day's track when its own is not made
   yet; "" when there is none. The cartridge cannot look for a file, so the build does. */
function musicList() {
  const out = [];
  let last = "";
  for (let d = 1; d <= DAYS.length; d++) {
    if (fs.existsSync(path.join(GAME, "audio", "day" + d + ".mp3"))) last = "audio/day" + d + ".mp3";
    out.push(last);
  }
  return out;
}

/* ===================================================================== WRITE */
function hexOf(a) { return Buffer.from(a).toString("hex"); }
function sprLit(s) {
  return "{w:" + s.w + ",h:" + s.h + ",ax:" + s.ax + ",ay:" + s.ay + (s.pts ? ",pts:[" + s.pts.join(",") + "]" : "") + ",data:U8(\"" + hexOf(s.data) + "\")}";
}
function sprList(list) { return "[\n      " + list.map(sprLit).join(",\n      ") + "\n    ]"; }

function emitAssets(o) {
  const lines = [];
  lines.push("// GENERATED FILE. DO NOT EDIT.");
  lines.push("// Produced by tools/build-tax-patrol.js from games/tax-patrol/src.");
  lines.push("// Every number here is an integer. Edit the sources and run the tool.");
  lines.push("");
  lines.push("var TAX_PATROL_ASSETS = (function () {");
  lines.push("  \"use strict\";");
  lines.push("  var D = new Uint8Array(128);");
  lines.push("  for (var i = 0; i < 10; i++) D[48 + i] = i;");
  lines.push("  for (var j = 0; j < 6; j++) D[97 + j] = 10 + j;");
  lines.push("  function U8(s) { var n = s.length >> 1, a = new Uint8Array(n), p = 0; for (var k = 0; k < n; k++) { a[k] = (D[s.charCodeAt(p)] << 4) | D[s.charCodeAt(p + 1)]; p += 2; } return a; }");
  lines.push("  function I32(a) { return Int32Array.from(a); }");
  lines.push("  function I16(a) { return Int16Array.from(a); }");
  lines.push("  return {");
  lines.push("    load: " + JSON.stringify(WORLDS.map(function (w) { return "banks/" + w.file; })) + ",");
  lines.push("    palette: U8(\"" + hexOf(o.base.p) + "\"),");
  lines.push("    light: [\n      " + o.blocks.map(function (b) { return "U8(\"" + hexOf(b) + "\")"; }).join(",\n      ") + "\n    ],");
  lines.push("    sunElev: [" + LIGHT.map(function (L) { return L.sunElev; }).join(",") + "],");
  lines.push("    idx: " + JSON.stringify(IDX).replace(/"(\w+)":/g, "$1:") + ",");
  lines.push("    shade: U8(\"" + hexOf(o.shade) + "\"),");
  lines.push("    proj: { focal: " + FOCAL + ", vs: " + VS + ", hu: " + Math.round(FOCAL * 256 / VS) + ", uh: " + Math.round(VS * 256 / FOCAL) + ", cols: " + COLS + ", count: " + o.proj.count + ", bin: " + o.proj.bin + ",");
  lines.push("      z: I32([" + o.proj.z.join(",") + "]),");
  lines.push("      inv: I32([" + o.proj.inv.join(",") + "]),");
  lines.push("      zd: I32([" + o.proj.zd.join(",") + "]),");
  lines.push("      fog: U8(\"" + hexOf(o.proj.fog) + "\"),");
  lines.push("      ang: I16([" + o.proj.ang.join(",") + "]) },");
  lines.push("    sin: I16([" + o.sin.join(",") + "]),");
  lines.push("    world: { size: " + N + ", water: " + WORLD.water + ", mips: " + JSON.stringify(WORLD.mips) + ", cloud: " + JSON.stringify(WORLD.cloud).replace(/"(\w+)":/g, "$1:") + " },");
  lines.push("    worldClear: [0, " + CITY.returnClear + ", 0],");
  lines.push("    worldMarks: " + JSON.stringify(o.worlds.map(function (w) { return w.marks || []; })) + ",");   // per world, flat: texel x, y, base height, kind (0 the arch, 1 the castle)
  lines.push("    worldMarkN: [" + o.worlds.map(function (w) { return (w.marks || []).length >> 2; }).join(",") + "],");
  lines.push("    worldStart: " + JSON.stringify(o.worlds.map(function (w) { return w.start || [N >> 1, N >> 1, 49152]; })) + ",");   // per world: the jet's first texel and heading   // per world: how far round a return must clear the roofs (0: only where it stands)
  lines.push("    music: " + JSON.stringify(musicList()) + ",");
  lines.push("    logo: { gap: " + (8 * LOGO.scale) + ", h: " + (9 * LOGO.scale) + ",");
  lines.push("      letters: " + sprList(o.logo.letters) + ",");
  lines.push("      hy: " + LOGO.horizon + ", badge: " + sprLit(o.logo.badge) + ", wing: " + sprLit(o.logo.wing) + " },");
  lines.push("    days: " + JSON.stringify(DAYS).replace(/"(\w+)":/g, "$1:") + ",");
  lines.push("    jet: { rolls: " + o.jet.rolls + ", pitches: " + o.jet.pitches + ", headings: " + o.jet.headings + ", headShift: " + Math.round(Math.log2(65536 / o.jet.headings)) + ",");
  lines.push("      rollIdx: U8(\"" + hexOf(o.jet.rollIdx) + "\"), pitchIdx: U8(\"" + hexOf(o.jet.pitchIdx) + "\"),");
  lines.push("      chase: " + sprList(o.jet.chase) + ",");
  lines.push("      top: " + sprList(o.jet.top) + ",");
  lines.push("      cover: " + sprLit(o.jet.cover) + " },");
  lines.push("    returnW: [" + RETURN_W.join(",") + "],");
  lines.push("    returns: " + sprList(o.returns) + ",");
  lines.push("    puffR: [" + PUFF_R.join(",") + "], puffShapes: " + PUFF_SHAPES + ", puffLights: " + PUFF_LIGHTS + ",");
  lines.push("    puffs: " + sprList(o.puffs) + ",");
  lines.push("    sun: " + sprLit(o.sun) + ",");
  lines.push("    smoke: " + sprList(o.smoke) + ",");
  lines.push("    spark: " + sprList(o.spark) + ",");
    lines.push("    markW: [" + MARK_W.join(",") + "], markSpan: [" + MARK_SPAN.join(",") + "], markHeads: " + MARK_HEADS + ", markShift: " + Math.round(Math.log2(65536 / MARK_HEADS)) + ",");
  lines.push("    marks: " + sprList(o.marks) + ",");
  lines.push("    flame: " + sprList(o.flame) + ",");
  lines.push("    glow: " + sprLit(o.glow) + ",");
  lines.push("    missile: " + sprLit(o.missile) + ",");
  lines.push("    shadow: { jet: " + sprLit(o.shadowJet) + ", small: " + sprLit(o.shadowSmall) + " },");
  lines.push("    pip: [" + sprLit(o.pip[0]) + ", " + sprLit(o.pip[1]) + "]");
  lines.push("  };");
  lines.push("})();");
  lines.push("if (typeof module !== \"undefined\") module.exports = TAX_PATROL_ASSETS;");
  return lines.join("\n") + "\n";
}

/* the worlds, in the order src/days.js numbers them, and the bank each is written to */
const WORLDS = [
  { name: "the lake country", file: "world.js", build: function () { return buildWorld(); } },
  { name: "the harbour city", file: "city.js", build: function () { return buildCity(); } },
  { name: "the Jurassic Coast", file: "dorset.js", build: function () { return buildDorset(); } }
];
function emitBank(world, index, name) {
  return "/* Generated by tools/build-tax-patrol.js: " + name + ", " + N + " x " + N + " texels, its heights and its colours. Do not edit. */\n" +
    "var TAX_PATROL_WORLDS = typeof TAX_PATROL_WORLDS !== \"undefined\" ? TAX_PATROL_WORLDS : [];\n" +
    "TAX_PATROL_WORLDS[" + index + "] = (function () {\n" +
    "  var T = new Uint8Array(128), A = \"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/\";\n" +
    "  for (var i = 0; i < 64; i++) T[A.charCodeAt(i)] = i;\n" +
    "  function B(s, n) {\n" +
    "    var out = new Uint8Array(n), o = 0;\n" +
    "    for (var j = 0; j < s.length && o < n; j += 4) {\n" +
    "      var v = (T[s.charCodeAt(j)] << 18) | (T[s.charCodeAt(j + 1)] << 12) | (T[s.charCodeAt(j + 2)] << 6) | T[s.charCodeAt(j + 3)];\n" +
    "      out[o++] = (v >> 16) & 255; if (o < n) out[o++] = (v >> 8) & 255; if (o < n) out[o++] = v & 255;\n" +
    "    }\n" +
    "    return out;\n" +
    "  }\n" +
    "  return {\n" +
    "    size: " + N + ",\n" +
    "    height: B(\"" + Buffer.from(world.height).toString("base64") + "\", " + (N * N) + "),\n" +
    "    colour: B(\"" + Buffer.from(world.colour).toString("base64") + "\", " + (N * N) + "),\n" +
    "    mips: [\n" + world.mips.map(function (m) {
      const n = (N >> m.lvl) * (N >> m.lvl);
      return "      { lvl: " + m.lvl + ", height: B(\"" + Buffer.from(m.height).toString("base64") + "\", " + n + "), colour: B(\"" + Buffer.from(m.colour).toString("base64") + "\", " + n + ") }";
    }).join(",\n") + "\n    ]\n" +
    "  };\n" +
    "})();\n" +
    "if (typeof module !== \"undefined\") module.exports = TAX_PATROL_WORLDS;\n";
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
  const dir = path.join(ROOT, "tools", "patrol-preview");
  fs.mkdirSync(dir, { recursive: true });
  (o.worlds || [o.world]).forEach(function (wld, j) {
    o.blocks.forEach(function (pal, k) {
      const rgb = new Uint8Array(N * N * 3);
      for (let i = 0; i < N * N; i++) { const v = wld.colour[i]; rgb[i * 3] = pal[v * 3]; rgb[i * 3 + 1] = pal[v * 3 + 1]; rgb[i * 3 + 2] = pal[v * 3 + 2]; }
      writePNG(path.join(dir, "map-" + (j ? WORLDS[j].file.replace(/\.js$/, "") + "-" : "") + LIGHT[k].name + ".png"), N, N, rgb);
    });
  });
  /* a sheet of sprites, 3x */
  const all = o.logo.letters.concat([o.logo.badge, o.logo.wing], o.jet.chase, o.jet.top, [o.jet.cover], o.returns, o.puffs, [o.sun], o.smoke, o.spark, o.flame);
  const SW = 640, sc = 3, rows = [];
  let x = 0, y = 0, rh = 0;
  all.forEach(function (s) { if (x + s.w * sc + 4 > SW) { x = 0; y += rh + 4; rh = 0; } rows.push([s, x, y]); x += s.w * sc + 4; rh = Math.max(rh, s.h * sc); });
  const SH = y + rh + 4, rgb = new Uint8Array(SW * SH * 3).fill(40), pal = o.blocks[1];
  rows.forEach(function (r) {
    const s = r[0];
    for (let yy = 0; yy < s.h * sc; yy++) for (let xx = 0; xx < s.w * sc; xx++) {
      const v = s.data[((yy / sc) | 0) * s.w + ((xx / sc) | 0)];
      if (!v) continue;
      const o2 = ((r[2] + yy) * SW + r[1] + xx) * 3;
      rgb[o2] = pal[v * 3]; rgb[o2 + 1] = pal[v * 3 + 1]; rgb[o2 + 2] = pal[v * 3 + 2];
    }
  });
  writePNG(path.join(dir, "sprites.png"), SW, SH, rgb);
  /* the jet: every pitch down the side, a selection of rolls across, 4x, on a sky colour */
  {
    const RS = [0, 2, 4, 6, 9, 11, 13, 15, 17, 20, 24, 27, 30, 33, 36], NP = o.jet.pitches, NR = o.jet.rolls;
    const cw = 76 * 4, ch = 44 * 4, JW = cw * 5, JH = ch * Math.ceil(RS.length * NP / 5);
    const jr = new Uint8Array(JW * JH * 3), pl = o.blocks[1];
    for (let i = 0; i < JW * JH; i++) { jr[i * 3] = 150; jr[i * 3 + 1] = 170; jr[i * 3 + 2] = 205; }
    let n = 0;
    for (let p = 0; p < NP; p++) RS.forEach(function (r) {
      const s = o.jet.chase[p * NR + r], bx = (n % 5) * cw + cw / 2, by = Math.floor(n / 5) * ch + ch / 2;
      for (let yy = 0; yy < s.h * 4; yy++) for (let xx = 0; xx < s.w * 4; xx++) {
        const v = s.data[(yy >> 2) * s.w + (xx >> 2)], X = bx - s.ax * 4 + xx, Y = by - s.ay * 4 + yy;
        if (!v || X < 0 || Y < 0 || X >= JW || Y >= JH) continue;
        const o2 = (Y * JW + X) * 3; jr[o2] = pl[v * 3]; jr[o2 + 1] = pl[v * 3 + 1]; jr[o2 + 2] = pl[v * 3 + 2];
      }
      n++;
    });
    writePNG(path.join(dir, "jet.png"), JW, JH, jr);
  }
  /* the landmarks from every heading, at their largest size, 2x */
  {
    const NS = MARK_W.length, list = [];
    for (let k = 0; k < 2; k++) for (let h = 0; h < MARK_HEADS; h++) list.push(o.marks[(k * MARK_HEADS + h) * NS + NS - 1]);
    const cw = 160, ch = 120, MW = cw * 8, MH = ch * 4, mr = new Uint8Array(MW * MH * 3).fill(60), pl = o.blocks[1];
    list.forEach(function (s, n) {
      const bx = (n % 8) * cw + 80, by = Math.floor(n / 8) * ch + 100;
      for (let yy = 0; yy < s.h * 2; yy++) for (let xx = 0; xx < s.w * 2; xx++) {
        const v = s.data[(yy >> 1) * s.w + (xx >> 1)], X = bx - s.ax * 2 + xx, Y = by - s.ay * 2 + yy;
        if (!v || X < 0 || Y < 0 || X >= MW || Y >= MH) continue;
        const o2 = (Y * MW + X) * 3; mr[o2] = pl[v * 3]; mr[o2 + 1] = pl[v * 3 + 1]; mr[o2 + 2] = pl[v * 3 + 2];
      }
    });
    writePNG(path.join(dir, "landmarks.png"), MW, MH, mr);
  }
  console.log("preview: " + path.relative(ROOT, dir) + "/");
}

/* ===================================================================== MAIN */
function main() {
  const base = basePalette();
  const blocks = lightBlocks(base);
  const worlds = WORLDS.map(function (w) { return w.build(); });
  const world = worlds[0];
  DAYS.forEach(function (d, k) { if (!(d.world >= 0 && d.world < worlds.length)) fail("day " + (k + 1) + " names world " + d.world + ", which there is not"); });
  const o = {
    base: base, blocks: blocks, world: world, worlds: worlds, shade: shadeLut(), proj: projection(), sin: sineTable(),
    jet: jetSprites(),
    returns: [].concat.apply([], RETURN_W.map(function (w) { return [returnSprite(w, false), returnSprite(w, true)]; })),
    puffs: puffSprites(), marks: markSprites(), sun: sunSprite(), smoke: smokeSprites(), spark: sparkSprites(), flame: flameSprites(),
    logo: (function () { const b = logoBadge(); return { letters: LOGO.word.split("").map(logoLetter), badge: b.badge, wing: b.wing }; })(),
    glow: glowSprite(), missile: missileSprite(), shadowJet: shadowSprite(20, 7), shadowSmall: shadowSprite(7, 3), pip: [pipSprite(false), pipSprite(true)]
  };
  const assets = emitAssets(o), banks = worlds.map(function (w, k) { return emitBank(w, k, WORLDS[k].name); });
  let spriteBytes = 0;
  [o.jet.chase, o.jet.top, o.returns, o.puffs, o.marks, o.smoke, o.spark, o.flame].forEach(function (l) { l.forEach(function (s) { spriteBytes += s.w * s.h; }); });
  const flash = worlds.reduce(function (a, w) { return a + N * N * 2 + w.mips.reduce(function (b, m) { return b + m.height.length * 2; }, 0); }, 0) + spriteBytes + 768 * (1 + blocks.length) + 256 + o.proj.count * 13 + 2048;
  const share = {}; const tot = N * N;
  worlds.forEach(function (w, j) {
    const sh = {};
    Object.keys(w.counts).forEach(function (k) { sh[k] = Math.round(w.counts[k] * 100 / tot) + "%"; });
    console.log(WORLDS[j].name + " " + N + "x" + N + ": " + JSON.stringify(sh));
  });
  console.log("projection: " + o.proj.count + " steps, " + o.proj.count * COLS + " samples a frame at most");
  console.log("sprites: " + spriteBytes + " bytes; jet chase frame " + o.jet.chase[0].w + "x" + o.jet.chase[0].h + ", top " + o.jet.top[0].w + "x" + o.jet.top[0].h);
  console.log("flash: " + flash + " of " + BUDGET.assetsFlash + " bytes (" + Math.round(flash * 100 / BUDGET.assetsFlash) + "%)");
  /* the browser has no such limit; the console port must move the worlds to the SD card (as
     Final Demand's banks go) or grow the app partition before this cartridge is flashed again */
  if (flash > BUDGET.assetsFlash) console.warn("build-tax-patrol: warning: over the console's 2 MB flash budget by " + (flash - BUDGET.assetsFlash) + " bytes; the next console pass loads the worlds from the SD card");
  if (PREVIEW) preview(o);
  if (CHECK) return;
  fs.writeFileSync(path.join(GAME, "assets.js"), assets);
  fs.mkdirSync(path.join(GAME, "banks"), { recursive: true });
  banks.forEach(function (b, k) { fs.writeFileSync(path.join(GAME, "banks", WORLDS[k].file), b); });
  console.log("wrote games/tax-patrol/assets.js (" + assets.length + " bytes) and " + banks.map(function (b, k) { return "banks/" + WORLDS[k].file + " (" + b.length + " bytes)"; }).join(", "));
  console.log("the console's form is tools/jsc's: npm run jsc -- tax-patrol");
}

if (require.main === module) main();
module.exports = { FOCAL: FOCAL, VS: VS, COLS: COLS, RETURN_W: RETURN_W, PUFF_R: PUFF_R };
