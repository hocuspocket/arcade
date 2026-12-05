// The painter the reworked quarters of Paper Storm are drawn with.
//
// This runs in the build, never on the console, so it may use floats, noise and as
// many passes as it likes; what leaves it is a strip of palette slots, 320 wide and
// as long as the quarter, which tools/build-paper-storm.js cuts into bands and packs.
//
// The picture is a city seen from above with its south faces showing, the way the
// old arcade shooters drew one: a building is a roof with a strip of wall under it,
// and everything tall is pushed up the screen by half its height. A scene paints the
// ground first (grass, paving, tarmac, water and what lies on them), then declares
// what stands on it. finish() throws every standing thing's shadow along the
// quarter's sun, darkens the ground under the shadows, and draws the standing things
// from the far end of the strip to the near, so a near roof covers what is behind it.
//
// Colour is by ramp. The 48 scenery slots are nine ramps from dark to light, five
// accents and eight lights (SLOTS below, the same order as rampKeys in
// games/paper-storm/src/palette.js). A shadow is one step down a ramp, a lit face one
// step up, so the same strip can be shown at dawn or at dusk by loading another
// block of colours, and the cartridge's darken table is the same idea at run time.
"use strict";

const SLOTS = [
  "grass0", "grass1", "grass2", "grass3",
  "tree0", "tree1", "tree2", "tree3",
  "road0", "road1", "road2", "road3",
  "pave0", "pave1", "pave2", "pave3",
  "stone0", "stone1", "stone2", "stone3",
  "brick0", "brick1", "brick2", "brick3",
  "slate0", "slate1", "slate2", "slate3",
  "water0", "water1", "water2", "water3",
  "earth0", "earth1", "earth2",
  "red", "blue", "yellow", "white", "dark",
  "glass", "lit", "lamp", "glowPave", "glowRoad", "neon", "spark", "beacon"
];
const S = {};
SLOTS.forEach(function (n, i) { S[n] = i; });
const RAMPS = { grass: [0, 4], tree: [4, 4], road: [8, 4], pave: [12, 4], stone: [16, 4], brick: [20, 4], slate: [24, 4], water: [28, 4], earth: [32, 3] };
/* what a slot becomes in shadow: one step down its ramp; the accents go to the nearest dark ramp
   colour; the lights are left alone, a lamp does not get darker for standing in a shadow */
const SHADOW = new Uint8Array(48);
(function () {
  for (let i = 0; i < 48; i++) SHADOW[i] = i;
  Object.keys(RAMPS).forEach(function (k) { const b = RAMPS[k][0], n = RAMPS[k][1]; for (let i = 0; i < n; i++) SHADOW[b + i] = b + (i > 0 ? i - 1 : 0); });
  SHADOW[S.red] = S.brick1; SHADOW[S.blue] = S.slate1; SHADOW[S.yellow] = S.earth1; SHADOW[S.white] = S.pave2; SHADOW[S.dark] = S.dark; SHADOW[S.glass] = S.slate0;
})();

function hash3(x, y, s) {
  let h = (Math.imul(x | 0, 0x9E3779B1) ^ Math.imul(y | 0, 0x85EBCA6B) ^ Math.imul(s | 0, 0xC2B2AE35)) | 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15;
  return h >>> 0;
}

/* w by h slots. sun is where a shadow falls for each pixel of height: { dx, dy } in pixels. */
function makeKit(w, h, opts) {
  const o = opts || {};
  const sun = o.sun || { dx: -1.2, dy: 0.4 };
  const seed = o.seed | 0;
  const px = new Uint8Array(w * h);
  const sh = new Uint8Array(w * h);        // 1 where a shadow falls
  const objs = [];
  const lightRight = sun.dx < 0;           // a shadow to the left means the light is on the right

  function inb(x, y) { return x >= 0 && y >= 0 && x < w && y < h; }
  function put(x, y, c) { x |= 0; y |= 0; if (inb(x, y)) px[y * w + x] = c; }
  function get(x, y) { x |= 0; y |= 0; return inb(x, y) ? px[y * w + x] : 0; }
  function rect(x, y, ww, hh, c) {
    x |= 0; y |= 0; ww |= 0; hh |= 0;
    const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(w, x + ww), y1 = Math.min(h, y + hh);
    for (let yy = y0; yy < y1; yy++) px.fill(c, yy * w + x0, yy * w + Math.max(x0, x1));
  }
  function rnd(x, y, s) { return hash3(x, y, seed + (s | 0)) / 4294967296; }
  /* smooth noise in 0..1 with features about scale pixels across */
  function noise(x, y, scale, s) {
    const fx = x / scale, fy = y / scale, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = rnd(x0, y0, s), b = rnd(x0 + 1, y0, s), c = rnd(x0, y0 + 1, s), d = rnd(x0 + 1, y0 + 1, s);
    return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
  }
  function ramp(name, shade) { const r = RAMPS[name]; return r[0] + Math.max(0, Math.min(r[1] - 1, shade | 0)); }
  function darker(c) { return SHADOW[c]; }
  function dim(x, y) { x |= 0; y |= 0; if (inb(x, y)) px[y * w + x] = SHADOW[px[y * w + x]]; }
  function each(x, y, ww, hh, f) {
    x |= 0; y |= 0; ww |= 0; hh |= 0;
    const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(w, x + ww), y1 = Math.min(h, y + hh);
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const c = f(xx, yy); if (c !== undefined && c >= 0) px[yy * w + xx] = c; }
  }
  function disc(cx, cy, r, f) {
    const c = typeof f === "function" ? f : function () { return f; };
    for (let dy = -r; dy <= r; dy++) { const hw = Math.floor(Math.sqrt(r * r - dy * dy) + 0.5); for (let dx = -hw; dx <= hw; dx++) { const v = c(dx, dy); if (v !== undefined && v >= 0) put(cx + dx, cy + dy, v); } }
  }
  function ring(cx, cy, r, thick, c) { disc(cx, cy, r, function (dx, dy) { return dx * dx + dy * dy >= (r - thick) * (r - thick) ? c : -1; }); }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
  }

  /* ---------------- ground ---------------- */
  /* lawn: slow blotches of two greens, flecks of the others, and mowing stripes if asked */
  function grass(x, y, ww, hh, g) {
    const q = g || {};
    each(x, y, ww, hh, function (xx, yy) {
      let v;
      if (q.stripes) v = (((q.stripes === "v" ? xx : yy) >> 3) & 1 ? 2.3 : 1.7) + (noise(xx, yy, 40, 11) - 0.5) * 0.3;
      else if (q.rough) v = 1.9 + (noise(xx, yy, 37, 11) - 0.5) * 1.0 + (noise(xx, yy, 5, 14) - 0.5) * 0.7;
      else v = 1.95 + (noise(xx, yy, 29, 11) - 0.5) * 0.7 + (noise(xx, yy, 6, 12) - 0.5) * 0.4;
      const f = rnd(xx, yy, 13);
      if (f < 0.03) v -= 1; else if (f > 0.97) v += 1;
      return ramp("grass", Math.round(v));
    });
  }
  /* paving: slabs with darker joints, the odd slab lighter or darker, grit */
  function paving(x, y, ww, hh, g) {
    const q = g || {}, slab = q.slab || 8, base = q.base === undefined ? 2 : q.base, mat = q.mat || "pave";
    each(x, y, ww, hh, function (xx, yy) {
      const row = Math.floor(yy / slab), ox = (row & 1) ? slab >> 1 : 0;
      const jx = ((xx + ox) % slab) === 0, jy = (yy % slab) === 0;
      if (jx || jy) return ramp(mat, base - 1);
      const t = rnd(Math.floor((xx + ox) / slab), row, 21);
      let v = base + (t < 0.14 ? -1 : (t > 0.88 ? 1 : 0));
      if (rnd(xx, yy, 22) < 0.03) v -= 1;
      return ramp(mat, v);
    });
  }
  /* tarmac: dark, worn lighter where the wheels run, patched and gritty */
  function tarmac(x, y, ww, hh, g) {
    const q = g || {};
    each(x, y, ww, hh, function (xx, yy) {
      let v = 1 + (noise(xx, yy, 31, 31) - 0.5) * 0.9;
      const f = rnd(xx, yy, 32);
      if (f < 0.05) v -= 1; else if (f > 0.96) v += 1;
      if (q.patch && noise(xx, yy, 13, 33) > 0.78) v -= 0.6;
      return ramp("road", Math.round(v));
    });
  }
  /* gravel and bare earth */
  function gravel(x, y, ww, hh, g) {
    const q = g || {}, base = q.base === undefined ? 1 : q.base;
    each(x, y, ww, hh, function (xx, yy) {
      const f = rnd(xx, yy, 41);
      return ramp("earth", base + (f < 0.16 ? -1 : (f > 0.82 ? 1 : 0)));
    });
  }
  /* water: bands of swell, darker deeps, lighter shallows near depth 0, glitter down the sun's path.
     depth(x, y) is 0 at a bank and grows to 1 in mid stream; glint(x, y) is 0..1, how strong the glitter is */
  function water(x, y, ww, hh, g) {
    const q = g || {};
    each(x, y, ww, hh, function (xx, yy) {
      const dp = q.depth ? q.depth(xx, yy) : 1;
      let v = 1.25 - (dp > 0.6 ? 0.25 : 0) + (dp < 0.16 ? 0.9 : 0);
      v += (noise(xx * 0.5, yy * 2.2, 15, 51) - 0.5) * 0.9;
      const wave = Math.sin((yy + Math.sin(xx / 9 + noise(xx, yy, 40, 52) * 6) * 2.2) * 0.9);
      if (wave > 0.86 && noise(xx, yy, 11, 54) > 0.34) v += 1;
      const c = ramp("water", Math.round(v));
      const gl = q.glint ? q.glint(xx, yy) : 0;
      if (gl > 0 && wave > 0.55 && rnd(xx, yy, 53) < gl) return S.spark;
      return c;
    });
  }

  /* ---------------- shadows ---------------- */
  function markShadow(x, y) { x |= 0; y |= 0; if (inb(x, y)) sh[y * w + x] = 1; }
  /* a footprint with its top left at x, y throws its shadow as far as its height says */
  function castRect(x, y, ww, hh, H) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(sun.dx), Math.abs(sun.dy)) * H));
    for (let i = 0; i <= n; i++) {
      const ox = Math.round(sun.dx * H * i / n), oy = Math.round(sun.dy * H * i / n);
      const x0 = Math.max(0, x + ox), y0 = Math.max(0, y + oy), x1 = Math.min(w, x + ox + ww), y1 = Math.min(h, y + oy + hh);
      for (let yy = y0; yy < y1; yy++) if (x1 > x0) sh.fill(1, yy * w + x0, yy * w + x1);
    }
  }
  function castDisc(cx, cy, r, H) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(sun.dx), Math.abs(sun.dy)) * H));
    for (let i = 0; i <= n; i++) {
      const ox = Math.round(sun.dx * H * i / n), oy = Math.round(sun.dy * H * i / n);
      for (let dy = -r; dy <= r; dy++) { const hw = Math.floor(Math.sqrt(r * r - dy * dy) + 0.5); for (let dx = -hw; dx <= hw; dx++) markShadow(cx + ox + dx, cy + oy + dy); }
    }
  }
  /* a thin thing's shadow: a line from its foot */
  function castPole(x, y, H) { const n = Math.ceil(Math.abs(sun.dx * H) + Math.abs(sun.dy * H)); for (let i = 1; i <= n; i++) markShadow(Math.round(x + sun.dx * H * i / n), Math.round(y + sun.dy * H * i / n)); }
  function noShadow(x, y, ww, hh) {
    const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0), x1 = Math.min(w, (x | 0) + (ww | 0)), y1 = Math.min(h, (y | 0) + (hh | 0));
    for (let yy = y0; yy < y1; yy++) if (x1 > x0) sh.fill(0, yy * w + x0, yy * w + x1);
  }

  /* ---------------- things on the ground, drawn at once ---------------- */
  const CAR_COLOURS = [S.red, S.blue, S.white, S.dark, S.slate2, S.stone2, S.yellow, S.slate3, S.brick2, S.stone3];
  /* a car seen from above, nose up the strip (dir -1) or down it (dir 1); x, y its top left; 5 by 9 */
  function car(x, y, col, dir) {
    const c = col === undefined ? CAR_COLOURS[hash3(x, y, 61) % CAR_COLOURS.length] : col, d = dir || -1;
    for (let i = 0; i < 9; i++) { dim(x - 1, y + i + 1); }
    for (let i = 0; i < 5; i++) dim(x + i - 1, y + 9);
    rect(x, y + 1, 5, 7, c); rect(x + 1, y, 3, 9, c);
    const front = d < 0 ? y + 2 : y + 5, back = d < 0 ? y + 6 : y + 2;
    rect(x + 1, front, 3, 2, S.glass); rect(x + 1, back, 3, 1, S.glass);
    put(x + (lightRight ? 3 : 1), d < 0 ? y + 4 : y + 4, S.white === c ? S.stone2 : (c === S.dark ? S.slate1 : S.white));
    put(x, d < 0 ? y + 8 : y, S.red); put(x + 4, d < 0 ? y + 8 : y, S.red);
  }
  function cab(x, y, dir) { car(x, y, S.dark, dir); put(x + 2, y + 4, S.yellow); }
  /* a London bus: 9 by 22, red, a pale roof panel, the windows at each end */
  function bus(x, y, dir) {
    const d = dir || -1;
    for (let i = 0; i < 22; i++) { dim(x - 1, y + i + 1); dim(x - 2, y + i + 2); }
    for (let i = 0; i < 9; i++) { dim(x + i - 1, y + 22); dim(x + i - 2, y + 23); }
    rect(x, y + 1, 9, 20, S.red); rect(x + 1, y, 7, 22, S.red);
    rect(x + 2, y + 4, 5, 14, S.brick3); rect(x + 3, y + 5, 3, 12, S.red);
    rect(x + 1, d < 0 ? y + 1 : y + 19, 7, 2, S.glass); rect(x + 2, d < 0 ? y + 20 : y + 1, 5, 1, S.glass);
    for (let i = 5; i < 18; i += 3) { put(x, y + i, S.glass); put(x + 8, y + i, S.glass); }
    put(x + 4, y + 8, S.white); put(x + 4, y + 9, S.white); put(x + 4, y + 13, S.white);
  }
  function van(x, y, dir) {
    const d = dir || -1;
    for (let i = 0; i < 11; i++) dim(x - 1, y + i + 1);
    for (let i = 0; i < 6; i++) dim(x + i - 1, y + 11);
    rect(x, y, 6, 11, S.white); rect(x + 1, d < 0 ? y + 1 : y + 8, 4, 2, S.glass); rect(x + 1, d < 0 ? y + 4 : y + 1, 4, 6, S.stone3);
  }
  /* a car lying across the strip: 9 by 5 */
  function carAcross(x, y, col, dir) {
    const c = col === undefined ? CAR_COLOURS[hash3(x, y, 62) % CAR_COLOURS.length] : col, d = dir || 1;
    for (let i = 0; i < 9; i++) dim(x + i - 1, y + 5);
    rect(x + 1, y, 7, 5, c); rect(x, y + 1, 9, 3, c);
    rect(d > 0 ? x + 5 : x + 2, y + 1, 2, 3, S.glass); rect(d > 0 ? x + 2 : x + 6, y + 1, 1, 3, S.glass);
  }
  const COATS = [S.red, S.blue, S.dark, S.slate1, S.brick1, S.white, S.yellow, S.tree1, S.earth0, S.slate3];
  function person(x, y, k) {
    const c = COATS[(k === undefined ? hash3(x, y, 71) : k) % COATS.length];
    dim(x - 1, y + 1); dim(x - 2, y + 1);
    put(x, y, hash3(x, y, 72) & 1 ? S.earth2 : S.stone3); put(x, y + 1, c);
  }
  function crowd(x, y, ww, hh, n, s) { for (let i = 0; i < n; i++) person(x + (hash3(i, s, 73) % ww), y + (hash3(i, s, 74) % hh)); }
  function lamp(x, y, pool) {
    castPole(x, y, 9);
    if (pool) disc(x, y, 4, function (dx, dy) { const d2 = dx * dx + dy * dy; if (d2 > 16 || (d2 > 4 && ((dx + dy) & 1))) return -1; const g = get(x + dx, y + dy); return g >= S.road0 && g <= S.road3 ? S.glowRoad : (g >= S.pave0 && g <= S.pave3 ? S.glowPave : -1); });
    put(x, y, S.slate0); put(x, y - 1, S.lamp);
  }
  function bench(x, y) { rect(x, y, 5, 2, S.earth1); rect(x, y, 5, 1, S.earth2); dim(x - 1, y + 2); dim(x, y + 2); dim(x + 1, y + 2); }
  function postbox(x, y) { dim(x - 1, y + 1); rect(x, y - 1, 2, 3, S.red); put(x, y - 1, S.brick3); }
  function phonebox(x, y) { dim(x - 1, y + 2); dim(x - 2, y + 2); rect(x, y - 1, 3, 4, S.red); put(x + 1, y, S.glass); put(x + 1, y + 1, S.glass); }
  function zebra(x, y, ww, hh, across) {
    if (across) for (let xx = x; xx < x + ww; xx += 4) rect(xx, y, 2, hh, S.white);
    else for (let yy = y; yy < y + hh; yy += 4) rect(x, yy, ww, 2, S.white);
  }
  function dashes(x, y, len, c, on, off) { for (let yy = y; yy < y + len; yy += on + off) rect(x, yy, 1, Math.min(on, y + len - yy), c === undefined ? S.white : c); }
  function flowerbed(x, y, ww, hh, c) {
    each(x, y, ww, hh, function (xx, yy) { const f = rnd(xx, yy, 81); return f < 0.3 ? c : (f < 0.5 ? S.tree2 : (f < 0.62 ? S.yellow : S.tree1)); });
    for (let i = 0; i < ww; i++) { dim(x + i, y + hh); }
  }
  function hedge(x, y, ww, hh) {
    each(x, y, ww, hh, function (xx, yy) { const f = rnd(xx, yy, 82); return f < 0.25 ? S.tree0 : (f > 0.8 ? S.tree2 : S.tree1); });
    castRect(x, y, ww, hh, 3);
  }

  /* ---------------- things that stand, drawn by finish() ---------------- */
  /* a tree: its foot at x, y, canopy radius r */
  function tree(x, y, r, g) { objs.push({ kind: "tree", x: x | 0, y: y | 0, r: r | 0, lift: Math.round(r * 0.9), south: y | 0, opt: g || {} }); castDisc(x | 0, y | 0, r - 1, r * 1.6 + 3); }
  function drawTree(t) {
    const cx = t.x, cy = t.y - t.lift, r = t.r, lx = lightRight ? 1 : -1, dark = t.opt.dark ? -1 : 0;
    disc(cx, cy, r, function (dx, dy) {
      const d = Math.sqrt(dx * dx + dy * dy) / r;
      const lit = (dx * lx - dy) / (r * 1.42);                 // +1 on the lit shoulder, -1 on the far side
      let v = 1.5 + lit * 1.35 + (noise(cx + dx, cy + dy, 3.2, 91) - 0.5) * 1.5 + dark;
      if (d > 0.82 && lit < 0.2) v -= 0.7;
      if (d > 0.9 && rnd(cx + dx, cy + dy, 92) < 0.35) return -1;   // a ragged edge
      return ramp("tree", Math.round(v));
    });
  }
  /* a building. x is its left, y its south edge on the ground (the bottom row of its wall), w across,
     d deep, H tall; the wall shows as H / 2 rows. roof: flat, ns, ew, hip or dome. mat and wall are ramps. */
  function building(b) { const q = Object.assign({ roof: "flat", mat: "stone", H: 24, seed: 0 }, b); q.kind = "building"; q.wall = q.wall || q.mat; q.rows = Math.round(q.H / 2); q.south = q.y; objs.push(q); castRect(q.x, q.y - q.d + 1, q.w, q.d, q.H); return q; }
  function drawFacade(b) {
    const x = b.x, y1 = b.y, rows = b.rows, y0 = y1 - rows + 1, wm = b.wall, s = b.seed | 0;
    const tone = b.wallTone === undefined ? 1 : b.wallTone;
    rect(x, y0, b.w, rows, ramp(wm, tone));
    for (let xx = x; xx < x + b.w; xx++) { put(xx, y0, ramp(wm, tone + 1)); put(xx, y1, ramp(wm, tone - 1)); }
    put(x, y1, ramp(wm, 0)); put(x + b.w - 1, y1, ramp(wm, 0));
    if (lightRight) for (let yy = y0; yy <= y1; yy++) put(x + b.w - 1, yy, ramp(wm, tone + 1)); else for (let yy = y0; yy <= y1; yy++) put(x, yy, ramp(wm, tone + 1));
    if (b.plain) return;
    const step = b.bay || 5, floor = b.floor || 4;
    const litRate = b.lit === undefined ? 0.12 : b.lit;
    const groundRow = y1 - 3;
    for (let fy = y0 + 2; fy + 1 < groundRow - (b.shop ? 1 : 0) + 1; fy += floor) {
      for (let wx = x + 2; wx + 1 < x + b.w - 1; wx += step) {
        const c = rnd(wx, fy, 101 + s) < litRate ? S.lit : S.glass;
        put(wx, fy, c); put(wx + 1, fy, c); put(wx, fy + 1, c); put(wx + 1, fy + 1, c === S.lit ? S.lit : S.slate0);
        if (b.sill) { put(wx, fy + 2, ramp(wm, tone + 1)); put(wx + 1, fy + 2, ramp(wm, tone + 1)); }
      }
    }
    if (b.columns) for (let cx = x + 2; cx < x + b.w - 2; cx += b.columns) for (let yy = y0 + 1; yy < y1; yy++) put(cx, yy, ramp(wm, tone + 2));
    if (b.shop) {
      /* a row of shop fronts: glass, a door now and then, an awning over each */
      const AWN = [S.red, S.blue, S.yellow, S.tree1, S.white, S.brick1];
      for (let sx = x + 1; sx + 6 < x + b.w; sx += 8) {
        const k = hash3(sx, y1, 102 + s), aw = AWN[k % AWN.length];
        rect(sx, y1 - 2, 6, 2, (k >> 4) & 1 ? S.lit : S.glass); put(sx + 2 + ((k >> 6) & 1), y1 - 1, S.dark); put(sx + 2 + ((k >> 6) & 1), y1 - 2, S.dark);
        rect(sx - 1 < x ? x : sx - 1, y1 - 3, 8, 1, aw);
        if ((k >> 8) & 1) for (let i = 0; i < 8; i += 2) put(sx - 1 + i, y1 - 3, S.white);
      }
    } else if (b.door !== false) {
      const dx = x + (b.w >> 1) - 1;
      rect(dx, y1 - 2, 3, 3, S.dark); put(dx + 1, y1 - 3, ramp(wm, tone + 2));
    }
  }
  function roofClutter(b, x, y, ww, hh) {
    const s = b.seed | 0;
    const n = b.clutter === undefined ? Math.max(1, (ww * hh) >> 9) : b.clutter;
    for (let i = 0; i < n; i++) {
      const k = hash3(i, x + y * 7, 111 + s);
      const cx = x + 3 + (k % Math.max(1, ww - 9)), cy = y + 3 + ((k >> 8) % Math.max(1, hh - 8)), kind = (k >> 16) % 5;
      if (kind === 0) { rect(cx, cy, 5, 4, S.slate1); rect(cx, cy, 5, 1, S.slate3); put(cx + 2, cy + 2, S.slate0); dim(cx - 1, cy + 4); dim(cx, cy + 4); dim(cx + 1, cy + 4); }       // plant
      else if (kind === 1) { rect(cx, cy, 4, 3, S.glass); put(cx + (lightRight ? 3 : 0), cy, S.white); }                                              // a skylight
      else if (kind === 2) { rect(cx, cy, 3, 3, ramp(b.mat, 3)); rect(cx, cy + 3, 3, 1, ramp(b.mat, 0)); put(cx + 1, cy + 1, S.dark); }               // a stair head
      else if (kind === 3) { disc(cx + 2, cy + 2, 2, S.slate2); put(cx + (lightRight ? 3 : 1), cy + 1, S.slate3); dim(cx, cy + 5); dim(cx + 1, cy + 5); }   // a tank
      else if (kind === 4) { for (let j = 0; j < 3; j++) { rect(cx + j * 3, cy, 2, 4, S.blue); put(cx + j * 3 + (lightRight ? 1 : 0), cy, S.slate3); } }     // panels
      else { rect(cx, cy, 6, 3, S.tree1); put(cx + 1, cy + 1, S.tree2); put(cx + 4, cy, S.tree3); put(cx + 3, cy + 2, S.tree0); }                     // a planter
    }
  }
  function drawRoof(b) {
    const x = b.x, y0 = b.y - b.rows - b.d + 1, ww = b.w, hh = b.d, m = b.mat, s = b.seed | 0;
    const hiX = lightRight ? x + ww - 1 : x, loX = lightRight ? x : x + ww - 1;
    if (b.roof === "flat") {
      each(x, y0, ww, hh, function (xx, yy) {
        const stain = noise(xx, yy, 9, 124 + s), f = rnd(xx, yy, 121 + s);
        return ramp(m, 2 + (stain > 0.86 && f < 0.5 ? -1 : (f > 0.996 ? 1 : (f < 0.006 ? -1 : 0))));
      });
      for (let xx = x; xx < x + ww; xx++) { put(xx, y0, ramp(m, 3)); put(xx, y0 + hh - 1, ramp(m, 1)); }
      for (let yy = y0; yy < y0 + hh; yy++) { put(hiX, yy, ramp(m, 3)); put(loX, yy, ramp(m, 1)); }
      if (ww > 8 && hh > 8) { for (let xx = x + 2; xx < x + ww - 2; xx++) { put(xx, y0 + 2, ramp(m, 1)); } for (let yy = y0 + 2; yy < y0 + hh - 2; yy++) put(lightRight ? x + 2 : x + ww - 3, yy, ramp(m, 1)); }
      if (b.clutter !== 0 && ww > 14 && hh > 12) roofClutter(b, x + 2, y0 + 2, ww - 4, hh - 4);
    } else if (b.roof === "ns") {
      /* the ridge runs up the strip: one slope faces the light, the other away */
      const mid = x + (ww >> 1);
      each(x, y0, ww, hh, function (xx, yy) {
        const litSide = lightRight ? xx >= mid : xx < mid;
        const course = ((yy - y0) % 3) === 2;
        return ramp(m, (litSide ? 3 : 1) - (course ? 1 : 0) + (rnd(xx, yy, 122 + s) < 0.04 ? -1 : 0));
      });
      for (let yy = y0; yy < y0 + hh; yy++) put(mid, yy, ramp(m, 3));
      for (let xx = x; xx < x + ww; xx++) put(xx, y0 + hh - 1, ramp(m, 0));
      if (b.chimneys !== 0) for (let cy = y0 + 3; cy < y0 + hh - 4; cy += (b.chimneys || 12)) { rect(mid - 1, cy, 3, 3, S.brick1); put(mid + (lightRight ? 1 : -1), cy, S.brick3); put(mid, cy + 1, S.dark); dim(mid - 2, cy + 3); dim(mid - 3, cy + 3); }
    } else if (b.roof === "ew") {
      /* the ridge runs across: the near slope catches more light than the far one */
      const mid = y0 + (hh >> 1);
      each(x, y0, ww, hh, function (xx, yy) {
        const near = yy >= mid;
        const course = ((xx - x) % 4) === 3;
        return ramp(m, (near ? 2 : 1) - (course && near ? 1 : 0) + (rnd(xx, yy, 123 + s) < 0.04 ? -1 : 0));
      });
      for (let xx = x; xx < x + ww; xx++) { put(xx, mid, ramp(m, 3)); put(xx, y0 + hh - 1, ramp(m, 0)); }
      for (let yy = y0; yy < y0 + hh; yy++) put(hiX, yy, ramp(m, 3));
      if (b.chimneys !== 0) for (let cx = x + 4; cx < x + ww - 4; cx += (b.chimneys || 14)) { rect(cx, mid - 1, 3, 3, S.brick1); put(cx + (lightRight ? 2 : 0), mid - 1, S.brick3); put(cx + 1, mid, S.dark); dim(cx - 1, mid + 2); dim(cx - 2, mid + 2); }
    } else if (b.roof === "hip") {
      each(x, y0, ww, hh, function (xx, yy) {
        const l = xx - x, r = x + ww - 1 - xx, t = yy - y0, bt = y0 + hh - 1 - yy, mn = Math.min(l, r, t, bt);
        let v;
        if (mn === l) v = lightRight ? 1 : 3; else if (mn === r) v = lightRight ? 3 : 1; else if (mn === t) v = 1; else v = 2;
        if ((mn % 3) === 2) v -= 1;
        return ramp(m, v);
      });
      const in0 = Math.min(ww, hh) >> 1;
      if (ww > hh) for (let xx = x + in0; xx < x + ww - in0; xx++) put(xx, y0 + (hh >> 1), ramp(m, 3)); else for (let yy = y0 + in0; yy < y0 + hh - in0; yy++) put(x + (ww >> 1), yy, ramp(m, 3));
    } else if (b.roof === "dome") {
      rect(x, y0, ww, hh, ramp(m, 2));
      for (let xx = x; xx < x + ww; xx++) { put(xx, y0, ramp(m, 3)); put(xx, y0 + hh - 1, ramp(m, 1)); }
      const r = (Math.min(ww, hh) >> 1) - 2, cx = x + (ww >> 1), cy = y0 + (hh >> 1), dm = b.dome || "slate", lx = lightRight ? 1 : -1;
      disc(cx, cy, r, function (dx, dy) { const lit = (dx * lx - dy) / (r * 1.42); const d = Math.sqrt(dx * dx + dy * dy) / r; return ramp(dm, Math.round(1.6 + lit * 1.6 - (d > 0.85 ? 0.6 : 0))); });
      for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4; line(cx, cy, Math.round(cx + Math.cos(ang) * r), Math.round(cy + Math.sin(ang) * r), ramp(dm, Math.cos(ang) * lx - Math.sin(ang) > 0 ? 3 : 0)); }
      disc(cx, cy, 1, S.white);
    }
    if (b.sign) b.sign(x, y0, ww, hh);
  }
  function drawBuilding(b) { drawRoof(b); drawFacade(b); if (b.after) b.after(b); }
  /* something a scene draws itself, in its place among the standing things: south is its near edge */
  function custom(south, f) { objs.push({ kind: "custom", south: south | 0, draw: f }); }

  function finish() {
    for (let i = 0; i < px.length; i++) if (sh[i]) px[i] = SHADOW[px[i]];
    objs.sort(function (a, b) { return a.south - b.south; });
    objs.forEach(function (ob) { if (ob.kind === "tree") drawTree(ob); else if (ob.kind === "building") drawBuilding(ob); else ob.draw(); });
    for (let i = 0; i < px.length; i++) if (px[i] > 47) throw new Error("evaders-scenery: slot " + px[i] + " is not a scenery slot, at " + (i % w) + "," + Math.floor(i / w));
    return px;
  }

  return { w: w, h: h, px: px, S: S, sun: sun, lightRight: lightRight,
    put: put, get: get, rect: rect, each: each, disc: disc, ring: ring, line: line, rnd: rnd, noise: noise, ramp: ramp, darker: darker, dim: dim,
    grass: grass, paving: paving, tarmac: tarmac, gravel: gravel, water: water,
    castRect: castRect, castDisc: castDisc, castPole: castPole, noShadow: noShadow, markShadow: markShadow,
    car: car, cab: cab, bus: bus, van: van, carAcross: carAcross, person: person, crowd: crowd, lamp: lamp, bench: bench, postbox: postbox, phonebox: phonebox,
    zebra: zebra, dashes: dashes, flowerbed: flowerbed, hedge: hedge,
    tree: tree, building: building, custom: custom, finish: finish };
}

module.exports = { SLOTS: SLOTS, S: S, RAMPS: RAMPS, SHADOW: SHADOW, hash3: hash3, makeKit: makeKit };
