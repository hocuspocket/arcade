// Q2, up the Thames from Kew to Kingston on a July afternoon. The districts sit at the
// scroll distances the stage script's banners name (games/paper-storm/src/stages.js):
// Kew Gardens to 1000, Richmond to 2100, Petersham Meadows to 3050, Teddington Lock to
// 3850, then Kingston, where the helicopter waits over the town at 5400.
//
// The river is the spine. riverAt(d) gives its centre and half width at every distance,
// eased between a few control points, and everything else is placed against it. It runs
// dead straight through two stretches: the SDLT Seaplane's arena, 2688 to 2928, five
// bands that the cartridge plays round and round while it is fought (bosses.js), and
// Kingston's reach from 4200 to 5000, where the speedboats race (stages.js). The arena's
// bands are copied over the five above them when everything else is drawn, so whichever
// row the loop is on when the seaplane goes down, what comes next is what was there.
//
// The sun is high in the south west, ahead and to the right of the flight, so shadows are
// short and fall to the left and toward the viewer, the way the flyers' own do (shadow:
// [-7, 9] in stages.js).
"use strict";

const ARENA0 = 2688, ARENA1 = 2928, ARENA2 = 3168;
const PTS = [
  [-300, 198, 50], [260, 204, 52], [720, 190, 50], [1060, 200, 48], [1440, 208, 46], [1620, 208, 46],
  [1920, 182, 50], [2240, 160, 62], [2440, 162, 60], [2600, 164, 50], [3260, 164, 50], [3560, 178, 48],
  [3920, 158, 48], [4200, 166, 50], [5000, 166, 50], [5700, 166, 50]
];
function ease(t) { return t <= 0 ? 0 : (t >= 1 ? 1 : t * t * (3 - 2 * t)); }
function riverAt(d) {
  let i = 0;
  while (i < PTS.length - 2 && d > PTS[i + 1][0]) i++;
  const a = PTS[i], b = PTS[i + 1], t = ease((d - a[0]) / (b[0] - a[0]));
  return { cx: Math.round(a[1] + (b[1] - a[1]) * t), hw: Math.round(a[2] + (b[2] - a[2]) * t) };
}

module.exports = {
  seed: 20260715,
  sun: { dx: -0.55, dy: 0.7 },
  riverAt: riverAt,
  ARENA: [ARENA0, ARENA1],
  paint: function (k, c) {
    const S = k.S, Y = c.Y, W = k.w;
    const h3 = function (a, b, s) { return Math.floor(k.rnd(a, b, 2000 + s) * 65536); };
    function g(fn, x, d0, w, len, opt) { if (w > 0 && len > 0) fn(x, Y(d0 + len - 1), w, len, opt); }
    function fill(x, d0, w, len, col) { k.rect(x, Y(d0 + len - 1), w, len, col); }
    function bld(x, d, w, depth, o) { if (w < 6) return null; return k.building(Object.assign({ x: x, y: Y(d), w: w, d: depth, seed: h3(x, d, 1) }, o || {})); }
    function walkers(x, d0, w, len, per, s) { if (w > 0 && len > 0) k.crowd(x, Y(d0 + len - 1), w, len, Math.max(1, Math.round(w * len * per / 100)), s); }
    function L(d) { const r = riverAt(d); return r.cx - r.hw; }       // where the left bank meets the water
    function R(d) { const r = riverAt(d); return r.cx + r.hw; }       // and the right
    /* nothing that stands may sit across the arena's ends, where the loop joins, or cast a shadow over them */
    function clear(d0, d1) {
      const spans = [[ARENA0 - 2, ARENA0 + 26], [ARENA1 - 26, ARENA1 + 44], [ARENA2 - 30, ARENA2 + 10]];
      for (let i = 0; i < spans.length; i++) if (d1 > spans[i][0] && d0 < spans[i][1]) return false;
      return true;
    }
    function tree(x, d, r, o) { if (clear(d - r - 6, d + r * 2)) k.tree(x, Y(d), r, o); }
    function road(x, w, d0, d1) {
      g(k.tarmac, x, d0, w, d1 - d0, { patch: true });
      fill(x - 1, d0, 1, d1 - d0, S.pave3); fill(x + w, d0, 1, d1 - d0, S.pave0);
      k.dashes(x + (w >> 1), Y(d1 - 1), d1 - d0, S.white, 5, 7);
    }
    function roadAcross(d, h, x0, x1) {
      k.tarmac(x0, Y(d + h - 1), x1 - x0, h, { patch: true });
      k.rect(x0, Y(d + h), x1 - x0, 1, S.pave3); k.rect(x0, Y(d - 1), x1 - x0, 1, S.pave0);
      for (let x = x0 + 2; x < x1; x += 12) k.rect(x, Y(d + (h >> 1)), 6, 1, S.white);
    }
    function trafficAcross(d, h, x0, x1, s, rate) {
      for (let lane = 0; lane < 2; lane++) {
        let x = x0 + (h3(lane, s, 2) % 30);
        while (x < x1 - 24) {
          const kind = h3(lane, x + s, 3) % 100;
          if (kind < 16) { k.rect(x, Y(d + (lane ? h - 3 : 10)), 22, 9, S.red); k.rect(x + 3, Y(d + (lane ? h - 5 : 8)), 15, 5, S.brick3); k.rect(lane ? x + 19 : x + 1, Y(d + (lane ? h - 4 : 9)), 2, 7, S.glass); x += 24; }
          else k.carAcross(x, Y(d + (lane ? h - 3 : 7)), undefined, lane ? 1 : -1);
          x += 12 + (h3(lane, x + s, 4) % (rate || 34));
        }
      }
    }
    function cow(x, d) {
      const y = Y(d), dark = h3(x, d, 5) & 1, brown = (h3(x, d, 6) % 3) === 0;
      for (let i = -1; i < 5; i++) k.dim(x + i - 1, y + 3);
      k.dim(x - 2, y + 1); k.dim(x - 2, y + 2);
      k.rect(x, y, 5, 3, brown ? S.earth1 : S.white);
      if (!brown) { k.put(x + (dark ? 1 : 3), y, S.dark); k.put(x + (dark ? 3 : 1), y + 2, S.dark); k.put(x + 2, y + 1, S.dark); }
      k.rect(x + 5, y, 2, 2, brown ? S.earth0 : S.dark); k.put(x - 1, y + 1, S.earth0);
    }
    function fence(x, d0, d1) { for (let d = d0; d < d1; d++) k.put(x, Y(d), (d % 6) ? S.earth1 : S.earth0); }
    function fenceAcross(x0, x1, d) { for (let x = x0; x < x1; x++) k.put(x, Y(d), (x % 6) ? S.earth1 : S.earth0); }
    function bed(x, d, w, h, col) { k.flowerbed(x, Y(d + h - 1), w, h, col); }
    function path(x0, d0, x1, d1, wd) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(d1 - d0));
      for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), d = Math.round(d0 + (d1 - d0) * i / n); for (let j = 0; j < wd; j++) k.put(x + j, Y(d), k.rnd(x + j, d, 7) < 0.25 ? S.earth1 : S.earth2); }
    }
    /* a stand of trees: n of them scattered over a box, the odd dark one */
    function wood(x0, x1, d0, d1, n, s, rmin, rmax) {
      for (let i = 0; i < n; i++) {
        const x = x0 + (h3(i, s, 8) % Math.max(1, x1 - x0)), d = d0 + (h3(i, s + 1, 8) % Math.max(1, d1 - d0)), r = (rmin || 5) + (h3(i, s + 2, 8) % ((rmax || 8) - (rmin || 5) + 1));
        tree(x, d, r, { dark: (h3(i, s + 3, 8) % 3) === 0 });
      }
    }
    /* fields: a patchwork between hedgerows, each grazed, mown or left long, cattle in the pasture */
    function fields(x0, x1, d0, d1, s) {
      let d = d0, row = 0;
      while (d < d1 - 20) {
        const hgt = Math.min(d1 - d, 60 + (h3(row, s, 9) % 60));
        const cols = 1 + (h3(row, s + 1, 9) % 2), cw = Math.floor((x1 - x0) / cols);
        for (let ci = 0; ci < cols; ci++) {
          const fx = x0 + ci * cw, fw = ci === cols - 1 ? x1 - fx : cw, kind = h3(row * 3 + ci, s + 2, 9) % 4;
          if (kind === 0) g(k.grass, fx, d, fw, hgt, { rough: true });
          else if (kind === 1) g(k.grass, fx, d, fw, hgt, { stripes: (row + ci) & 1 ? "v" : "h" });
          else if (kind === 2) k.each(fx, Y(d + hgt - 1), fw, hgt, function (xx, yy) { const r = k.rnd(xx, yy, 601 + s); return ((xx >> 2) & 1) ? (r < 0.5 ? S.grass3 : S.earth2) : (r < 0.7 ? S.grass2 : S.grass3); });
          else k.each(fx, Y(d + hgt - 1), fw, hgt, function (xx, yy) { const r = k.rnd(xx, yy, 602 + s); return r < 0.04 ? S.yellow : (r < 0.08 ? S.white : -1); });
          if (kind === 0 || kind === 3) for (let i = 0; i < 1 + (fw * hgt) / 1600; i++) cow(fx + 6 + (h3(i, d + ci, 10) % Math.max(1, fw - 14)), d + 6 + (h3(i, d + ci + 1, 10) % Math.max(1, hgt - 12)));
          if (ci > 0) { k.hedge(fx, Y(d + hgt - 1), 3, hgt); if (h3(row, ci, 11) & 1) tree(fx + 1, d + (hgt >> 1), 6, { dark: true }); }
        }
        k.hedge(x0, Y(d + hgt + 1), x1 - x0, 3);
        if (h3(row, s, 12) & 1) tree(x0 + 8 + (h3(row, s, 13) % Math.max(1, x1 - x0 - 16)), d + hgt, 6);
        d += hgt + 3; row++;
      }
    }
    /* allotments: a grid of plots between grass paths, rows of veg, bare earth, a shed now and then */
    function allotments(x0, x1, d0, d1, s) {
      g(k.grass, x0, d0, x1 - x0, d1 - d0, { stripes: "h" });
      for (let pd = d0 + 2; pd + 12 <= d1; pd += 14) for (let px = x0 + 2; px + 12 <= x1; px += 15) {
        const kind = h3(px, pd + s, 21) % 5, y = Y(pd + 11);
        if (kind === 0) k.each(px, y, 12, 11, function (xx, yy) { return ((yy - y) % 3) === 0 ? S.earth0 : S.earth1; });
        else if (kind === 1) k.each(px, y, 12, 11, function (xx, yy) { return ((xx - px) % 3) === 0 ? S.earth1 : (k.rnd(xx, yy, 22) < 0.5 ? S.tree2 : S.tree1); });
        else if (kind === 2) k.each(px, y, 12, 11, function (xx, yy) { return ((yy - y) % 4) < 2 ? S.tree3 : S.earth1; });
        else if (kind === 3) { k.each(px, y, 12, 11, function (xx, yy) { return k.rnd(xx, yy, 23) < 0.7 ? S.earth1 : S.grass3; }); k.rect(px + 1, y + 1, 5, 4, S.slate1); k.rect(px + 1, y + 1, 5, 1, S.slate3); k.dim(px, y + 5); k.dim(px + 1, y + 5); }
        else k.each(px, y, 12, 11, function (xx, yy) { const r = k.rnd(xx, yy, 24); return r < 0.15 ? S.red : (r < 0.55 ? S.tree2 : S.tree1); });
      }
    }
    function bale(x, d) { const y = Y(d); k.dim(x - 3, y + 2); k.dim(x - 2, y + 3); k.dim(x - 1, y + 3); k.disc(x, y, 2, function (dx, dy) { return dx - dy > 1 ? S.earth2 : (dx + dy > 1 ? S.earth1 : S.yellow); }); }
    /* a stone bridge across the whole strip: deck and road, parapets with balusters, lamps, piers with
       cutwaters in the stream, and its shadow lying on the water to the left */
    function bridgeAcross(d, h, piers, s) {
      roadAcross(d, h, 0, W);
      k.castRect(0, Y(d + h - 1), W, h, 9); k.noShadow(0, Y(d + h + 2), W, h + 6);
      for (let x = 0; x < W; x++) {
        k.put(x, Y(d + h + 1), (x % 4) ? S.stone3 : S.stone2); k.put(x, Y(d + h + 2), S.stone2);
        k.put(x, Y(d - 2), (x % 4) ? S.stone2 : S.stone1); k.put(x, Y(d - 3), S.stone1); k.put(x, Y(d - 4), S.stone0);
      }
      for (let x = 6; x < W; x += 24) { k.lamp(x, Y(d + h + 1), false); k.put(x + 12, Y(d - 2), S.lamp); }
      trafficAcross(d, h, 0, W, s);
      walkers(0, d + h - 2, W, 2, 1.6, s + 5); walkers(0, d, W, 2, 1.6, s + 6);
      const l = L(d), r = R(d);
      for (let p = 1; p <= piers; p++) {
        const px = Math.round(l + (r - l) * p / (piers + 1));
        for (let i = 0; i < 6; i++) { const hw = 4 - (i >> 1); k.rect(px - hw, Y(d - 5 - i), hw * 2, 1, i < 2 ? S.stone2 : S.stone1); k.rect(px - hw, Y(d + h + 3 + i), hw * 2, 1, i < 2 ? S.stone3 : S.stone2); }
        k.put(px - 1, Y(d - 11), S.water3); k.put(px, Y(d - 12), S.water3);
      }
    }
    /* what lies on the water (bridges, the weir, moored boats) waits until the river is painted */
    const onWater = [];
    function later(f) { onWater.push(f); }

    /* ---- boats ---- */
    function wakeV(x, y, len, w) { for (let i = 2; i < len; i += 2) { k.put(x - 1 - (i >> 2), y + i, i % 4 ? S.water3 : S.spark); k.put(x + w + (i >> 2), y + i, S.water3); } }
    function boat(x, d, kind, up) {
      const y = Y(d);
      if (kind === "launch") {
        k.rect(x, y - 7, 4, 9, S.white); k.put(x + 1, y - 9, S.white); k.put(x + 2, y - 9, S.white); k.rect(x + 1, y - 5, 2, 3, S.glass); k.rect(x, y + 1, 4, 1, k.rnd(x, d, 15) < 0.5 ? S.red : S.blue);
        if (up) wakeV(x, y + 2, 12, 4);
      } else if (kind === "cruiser") {
        k.rect(x, y - 14, 7, 16, S.white); k.rect(x + 1, y - 16, 5, 2, S.white); k.put(x + 3, y - 17, S.white);
        k.rect(x + 1, y - 10, 5, 6, S.glass); k.rect(x + 2, y - 3, 3, 3, S.stone3); k.rect(x, y + 1, 7, 1, S.blue);
        for (let i = 0; i < 16; i++) k.dim(x - 1, y - 13 + i);
        if (up) wakeV(x, y + 2, 20, 7);
      } else if (kind === "narrow") {        // a narrowboat moored along the bank: long, thin, painted
        const col = [S.red, S.blue, S.tree1, S.dark, S.brick1][h3(x, d, 6) % 5];
        k.rect(x, y - 30, 5, 32, col); k.rect(x + 1, y - 28, 3, 26, S.slate1); k.rect(x + 1, y - 30, 3, 2, S.yellow);
        for (let yy = y - 26; yy < y - 4; yy += 5) k.put(x + 2, yy, S.glass);
        k.rect(x + 1, y - 3, 3, 3, S.earth1); k.put(x + 2, y - 15, S.tree2); k.put(x + 2, y - 16, S.red);
        for (let i = 0; i < 32; i++) k.dim(x - 1, y - 29 + i);
      } else if (kind === "rowing") {        // a rowing boat for hire, oars shipped
        k.rect(x, y - 5, 3, 7, S.earth2); k.rect(x + 1, y - 4, 1, 5, S.earth0); k.put(x + 1, y - 6, S.earth2);
        k.put(x - 1, y - 2, S.earth1); k.put(x + 3, y - 2, S.earth1);
      } else if (kind === "eight") {         // a rowing eight heading upstream, oars out
        k.rect(x, y - 30, 2, 32, S.white); k.put(x, y - 31, S.red);
        for (let i = 2; i < 30; i += 4) { k.put(x - 1, y - 30 + i, S.blue); k.put(x + 2, y - 30 + i, S.blue); for (let j = 2; j < 5; j++) { k.put(x - j, y - 29 + i + (j >> 1), S.earth2); k.put(x + 1 + j, y - 29 + i + (j >> 1), S.earth2); } }
        wakeV(x, y + 2, 14, 2);
      } else if (kind === "swans") {
        for (let i = 0; i < 3; i++) { const sx = x + i * 5, sy = y + (i & 1) * 3; k.rect(sx, sy, 2, 3, S.white); k.put(sx, sy - 1, S.white); k.put(sx, sy - 2, S.dark); k.put(sx + 1, sy + 3, S.water3); }
      } else if (kind === "house") {         // a houseboat, timber on a pontoon, pots on the deck
        k.rect(x, y - 26, 12, 28, S.slate1); k.rect(x + 1, y - 25, 10, 26, S.earth2); k.each(x + 1, y - 25, 10, 26, function (xx, yy) { return ((yy - y) & 3) === 0 ? S.earth1 : -1; });
        k.rect(x + 2, y - 22, 8, 8, S.white); k.rect(x + 3, y - 20, 2, 2, S.glass); k.rect(x + 7, y - 20, 2, 2, S.glass);
        k.put(x + 3, y - 6, S.tree1); k.put(x + 8, y - 4, S.red); k.put(x + 5, y - 9, S.tree2);
        for (let i = 0; i < 28; i++) { k.dim(x - 1, y - 25 + i); k.dim(x - 2, y - 24 + i); }
      }
    }
    /* a ferry across: two landing stages and the little boat half way over */
    function ferry(d) {
      g(k.paving, L(d) - 10, d - 3, 12, 6, { slab: 3, base: 1, mat: "earth" }); g(k.paving, R(d) - 2, d - 3, 12, 6, { slab: 3, base: 1, mat: "earth" });
      const fx = L(d) + Math.round((R(d) - L(d)) * 0.4), y = Y(d);
      k.rect(fx, y - 2, 12, 5, S.earth2); k.rect(fx + 1, y - 1, 10, 3, S.earth0); k.rect(fx + 4, y - 1, 3, 2, S.white);
      k.person(fx + 2, y - 1, 1); k.person(fx + 8, y, 4);
      for (let i = 2; i < 14; i += 2) { k.put(fx - i, y - 1 + (i >> 2), S.water3); k.put(fx - i, y + 3 - (i >> 2), S.water3); }
    }
    /* a quadrangle of four wings round a courtyard, a squat tower at each corner (Syon) */
    function quad(x, d, sz, H, mat, wall) {
      const t = 10, wing = 9;
      bld(x, d, sz, wing, { mat: mat, wall: wall, roof: "flat", H: H, clutter: 0, columns: 5, door: true });
      bld(x, d + sz - wing, sz, wing, { mat: mat, wall: wall, roof: "flat", H: H, clutter: 0 });
      bld(x, d + sz - wing, wing, sz - 2 * wing, { mat: mat, wall: wall, roof: "flat", H: H, clutter: 0, plain: true });
      bld(x + sz - wing, d + sz - wing, wing, sz - 2 * wing, { mat: mat, wall: wall, roof: "flat", H: H, clutter: 0, plain: true });
      [[x - 2, d + 1], [x + sz - t + 2, d + 1], [x - 2, d + sz - 1], [x + sz - t + 2, d + sz - 1]].forEach(function (p) { const b = bld(p[0], p[1], t, t, { mat: mat, wall: wall, roof: "flat", H: H + 6, clutter: 0, door: false }); if (b) b.after = function (q) { const yy = Y(p[1]) - Math.round((H + 6) / 2) - t + 1; for (let xx = p[0]; xx < p[0] + t; xx += 2) k.put(xx, yy, S.stone3); }; });
    }

    /* ================= the ground everywhere: summer grass ================= */
    k.grass(0, 0, W, k.h, { rough: true });

    /* ================= Kew, to 1000: Kew Green, Kew Bridge, the Gardens on the left, Syon on the right ================= */
    (function kew() {
      const lx = function (d) { return L(d) - 10; };
      /* Kew Green at the start: the cricket square, the church, the houses round it */
      g(k.grass, 0, -300, 150, 120, { stripes: "v" });
      fill(54, -268, 12, 30, S.earth2); k.rect(55, Y(-240), 10, 2, S.white);
      for (let i = 0; i < 8; i++) k.person(30 + (h3(i, 1, 40) % 80), Y(-300 + (h3(i, 2, 40) % 100)), 5);
      bld(0, -176, 46, 34, { mat: "slate", wall: "stone", roof: "ew", H: 22, columns: 6, chimneys: 0 });
      bld(52, -176, 30, 30, { mat: "slate", wall: "brick", roof: "ns", H: 22, chimneys: 9 });
      bld(88, -176, 40, 30, { mat: "slate", wall: "brick", roof: "ew", H: 22, chimneys: 9 });
      /* the Gardens: mown lawns, the Broad Walk up the middle, beds either side of it */
      g(k.grass, 0, -110, 150, 1110, { stripes: "h" });
      g(k.gravel, 58, -110, 8, 1110, { base: 2 });
      for (let d = -100; d < 1000; d += 26) { if (d > 300 && d < 480) continue; bed(40, d + 4, 14, 9, (d / 26) & 1 ? S.red : S.yellow); bed(70, d + 4, 14, 9, (d / 26) & 1 ? S.yellow : S.blue); }
      for (let d = -90; d < 1000; d += 60) { k.bench(52, Y(d)); k.bench(68, Y(d + 30)); }
      walkers(56, -100, 12, 1100, 1.4, 101);
      path(66, 560, lx(640), 640, 3); path(0, 820, 56, 860, 3); path(66, 160, lx(220), 220, 3); path(0, 120, 56, 80, 3);
      /* the Pond and the Palm House behind it: a long glasshouse with round ends and white ribs */
      k.each(8, Y(298), 108, 26, function (xx, yy) { const dx = (xx - 62) / 52, dy = (yy - Y(285)) / 12, a = dx * dx + dy * dy; return a < 1 ? (a > 0.86 ? S.stone3 : (a < 0.6 ? S.water1 : S.water2)) : -1; });
      boat(36, 288, "swans");
      const ph = { x: 10, d0: 320, d1: 470 };
      k.castRect(ph.x + 6, Y(ph.d1), 100, ph.d1 - ph.d0, 14);
      k.custom(Y(ph.d0), function () {
        const y0 = Y(ph.d1), y1 = Y(ph.d0), lift = 7;
        k.each(ph.x, y0 - lift, 104, y1 - y0, function (xx, yy) {
          const u = (xx - ph.x) / 104, v = (yy - y0 + lift) / (y1 - y0);
          const end = (u < 0.18 ? (0.18 - u) / 0.18 : (u > 0.82 ? (u - 0.82) / 0.18 : 0));
          if (end > 0 && (v - 0.5) * (v - 0.5) * 4 + end * end > 1) return -1;
          const rib = ((xx - ph.x) % 6) === 0 || ((yy - y0) % 7) === 0;
          return rib ? S.white : (u > 0.55 ? S.lit : S.glass);
        });
        k.each(ph.x + 34, y0 - lift - 12, 36, (y1 - y0) - 10, function (xx, yy) { const rib = ((xx - ph.x) % 4) === 0 || ((yy - y0) % 5) === 0; return rib ? S.white : ((xx - ph.x - 34) > 18 ? S.lit : S.glass); });
        k.rect(ph.x + 34, y1 - lift - 2, 36, 3, S.stone3); k.rect(ph.x + 50, y1 - lift - 3, 4, 4, S.dark);
      });
      walkers(10, 300, 104, 18, 1.8, 102);
      /* the Lake, an island in it, the bridge over */
      k.each(6, Y(650), 120, 90, function (xx, yy) { const dx = (xx - 66) / 58, dy = (yy - Y(605)) / 42, a = dx * dx + dy * dy + Math.sin(xx / 9) * 0.06; if (a >= 1) return -1; const isl = ((xx - 50) * (xx - 50)) / 200 + ((yy - Y(612)) * (yy - Y(612))) / 90; return isl < 1 ? (isl > 0.8 ? S.earth1 : -1) : (a > 0.88 ? S.earth1 : (a > 0.6 ? S.water2 : S.water1)); });
      tree(50, 612, 6, { dark: true }); boat(84, 590, "swans");
      for (let x = 82; x < 100; x++) { k.put(x, Y(630), S.earth2); k.put(x, Y(631), S.earth0); }
      /* the Pagoda: ten octagonal tiers, each a little smaller, red roofs with green eaves */
      const pg = { x: 30, d: 720 };
      g(k.gravel, 12, 708, 40, 14, { base: 2 });
      k.castRect(pg.x - 6, Y(pg.d) - 10, 22, 12, 80);
      k.custom(Y(pg.d), function () {
        const cx = pg.x + 4;
        for (let t = 0; t < 10; t++) {
          const hw = 12 - t, y = Y(pg.d) - t * 9;
          k.rect(cx - hw + 2, y - 6, (hw - 2) * 2, 6, t & 1 ? S.stone2 : S.stone3);
          for (let wx = cx - hw + 4; wx < cx + hw - 4; wx += 3) k.put(wx, y - 4, S.dark);
          k.rect(cx - hw, y - 9, hw * 2, 3, S.brick1); k.rect(cx - hw, y - 9, hw * 2, 1, S.brick3);
          k.rect(cx - hw - 1, y - 7, hw * 2 + 2, 1, S.tree1); k.put(cx - hw - 1, y - 8, S.yellow); k.put(cx + hw, y - 8, S.yellow);
        }
        k.rect(cx - 1, Y(pg.d) - 96, 2, 6, S.yellow); k.put(cx, Y(pg.d) - 97, S.white);
      });
      /* the Temperate House: long and low, a raised centre */
      const th = { x: 8, d0: 860, d1: 940 };
      k.castRect(th.x, Y(th.d1), 110, th.d1 - th.d0, 10);
      k.custom(Y(th.d0), function () {
        const y0 = Y(th.d1) - 5, y1 = Y(th.d0) - 5;
        k.each(th.x, y0, 110, y1 - y0, function (xx, yy) { return (((xx - th.x) % 5) === 0 || ((yy - y0) % 6) === 0) ? S.white : ((xx - th.x) > 60 ? S.lit : S.glass); });
        k.each(th.x + 40, y0 - 8, 30, y1 - y0 - 6, function (xx, yy) { return (((xx - th.x) % 4) === 0 || ((yy - y0) % 4) === 0) ? S.white : ((xx - th.x) > 58 ? S.lit : S.glass); });
        k.rect(th.x, y1, 110, 3, S.stone2);
      });
      /* Kew Palace by the river: red brick, Dutch gables */
      bld(lx(150) - 40, 140, 36, 26, { mat: "slate", wall: "brick", roof: "ns", H: 30, chimneys: 7, wallTone: 2 });
      /* cedars, oaks and planes all over the lawns, a wood along the river */
      for (let i = 0; i < 110; i++) {
        const d = -100 + (h3(i, 1, 7) % 1100), x = 2 + (h3(i, 2, 7) % 140);
        if (x > lx(d)) continue;
        if (x > 26 && x < 100 && ((d > 270 && d < 480) || (d > 560 && d < 660) || (d > 700 && d < 820) || (d > 850 && d < 960))) continue;
        if (x > 48 && x < 76) continue;
        tree(x, d, 5 + (h3(i, 3, 7) % 5), { dark: (i % 3) === 0 });
      }
      /* the right bank: Syon's water meadows, the house round its courtyard, the Great Conservatory */
      const rx = function (d) { return R(d) + 8; };
      g(k.grass, rx(500), -110, W - rx(500), 1110, { rough: true });
      g(k.gravel, rx(440) + 4, 380, W - rx(440) - 8, 30, { base: 2 });
      quad(rx(440) + 6, 412, 44, 26, "stone", "stone");
      const cd = 720;
      g(k.paving, rx(cd), cd - 20, W - rx(cd), 70, { slab: 5, base: 2 });
      k.castRect(rx(cd) + 8, Y(cd + 30), 40, 30, 12);
      k.custom(Y(cd), function () {
        const x0 = rx(cd) + 6, y1 = Y(cd) - 4, y0 = y1 - 30;
        k.each(x0, y0, 46, 30, function (xx, yy) { return (((xx - x0) % 4) === 0 || ((yy - y0) % 5) === 0) ? S.white : (xx - x0 > 24 ? S.lit : S.glass); });
        k.disc(x0 + 23, y0 + 8, 9, function (dx, dy) { return ((dx + dy) & 3) === 0 ? S.white : (dx - dy > 0 ? S.lit : S.glass); });
        k.rect(x0, y1, 46, 2, S.stone3);
      });
      for (let d = 500; d < 700; d += 40) { cow(rx(d) + 10 + (h3(d, 1, 8) % 30), d); cow(rx(d) + 20 + (h3(d, 2, 8) % 20), d + 20); }
      wood(rx(0), W - 4, -100, 360, 26, 41); wood(rx(800), W - 4, 800, 1000, 14, 42);
      /* Kew Bridge at the start */
      later(function () { bridgeAcross(-150, 24, 2, 5); });
      bld(0, -126, 50, 26, { mat: "slate", wall: "brick", roof: "ew", H: 20, shop: true });
      bld(56, -126, 34, 24, { mat: "brick", wall: "brick", roof: "ns", H: 20, chimneys: 9 });
      bld(R(-120) + 10, -128, W - R(-120) - 12, 26, { mat: "slate", wall: "stone", roof: "ew", H: 22 });
    })();

    /* ================= Richmond, 1000 to 2100 ================= */
    (function richmond() {
      /* the Old Deer Park and the King's Observatory, white with its dome, on the lawn */
      g(k.grass, 0, 1000, 150, 180, { stripes: "v" });
      bld(28, 1080, 40, 30, { mat: "slate", wall: "stone", roof: "dome", dome: "slate", H: 24, wallTone: 2, columns: 6 });
      path(48, 1000, 48, 1078, 3); path(0, 1130, 140, 1100, 2);
      wood(0, 130, 1120, 1176, 10, 51); wood(80, 140, 1000, 1076, 6, 52);
      /* Richmond Lock: a footbridge of three iron arches with the sluice gates hung under it */
      later(function () {
        const ld = 1040;
        for (let x = L(ld) - 6; x < R(ld) + 6; x++) { k.put(x, Y(ld + 6), S.slate1); k.put(x, Y(ld + 5), S.slate3); k.put(x, Y(ld), S.slate0); }
        k.each(L(ld), Y(ld + 4), R(ld) - L(ld), 4, function (xx) { return ((xx >> 2) & 1) ? S.slate2 : S.stone1; });
        k.castRect(L(ld), Y(ld + 6), R(ld) - L(ld), 7, 10); k.noShadow(L(ld) - 6, Y(ld + 6), R(ld) - L(ld) + 12, 7);
        for (let a = 0; a < 3; a++) { const ax = L(ld) + 16 + a * Math.round((R(ld) - L(ld) - 32) / 2); k.ring(ax, Y(ld + 3), 6, 1, S.slate3); }
        k.each(L(ld), Y(ld - 2), R(ld) - L(ld), 6, function (xx, yy) { return k.rnd(xx, yy, 61) < 0.3 ? S.white : -1; });
      });
      /* the riverside: Georgian terraces facing the water, lawns stepping down, the White Cross */
      g(k.paving, 0, 1180, L(1300) - 6, 320, { slab: 6, base: 2 });
      g(k.grass, 96, 1200, L(1300) - 104, 250, { stripes: "v" });
      for (let d = 1210; d < 1450; d += 34) { k.bench(100, Y(d)); bed(116, d + 8, 20, 6, (d >> 4) & 1 ? S.red : S.white); }
      walkers(92, 1190, L(1300) - 96, 300, 2.2, 201);
      const TERR = [["brick", "slate", 34, 28], ["stone", "slate", 28, 30], ["brick", "brick", 30, 26], ["stone", "slate", 36, 32], ["brick", "slate", 26, 24]];
      let dd = 1196;
      for (let i = 0; dd < 1440; i++) {
        const t = TERR[i % TERR.length];
        bld(4, dd, 86, t[2], { mat: t[1], wall: t[0], roof: i & 1 ? "ns" : "ew", H: t[3], sill: true, columns: t[0] === "stone" ? 6 : 0, chimneys: 10 });
        dd += t[2] + 3;
      }
      bld(98, 1470, 30, 20, { mat: "slate", wall: "stone", roof: "hip", H: 18, wallTone: 2 });
      for (let i = 0; i < 6; i++) { const ux = 98 + (i % 3) * 11, ud = 1438 + ((i / 3) | 0) * 9; k.disc(ux + 4, Y(ud), 3, i & 1 ? S.white : S.red); k.put(ux + 4, Y(ud), S.dark); }
      later(function () {
        g(k.paving, L(1330) - 2, 1310, 10, 50, { slab: 4, base: 1, mat: "earth" });
        for (let i = 0; i < 6; i++) boat(L(1330) + 12 + (i % 3) * 6, 1316 + ((i / 3) | 0) * 14, "rowing");
        bridgeAcross(1500, 22, 4, 21);
      });
      /* the town up the hill: shops, then houses, the Terrace Gardens, the Star and Garter on top */
      road(62, 16, 1528, 2100);
      for (let d = 1530; d < 1760; d += 46) { bld(4, d, 52, 38, { mat: "slate", wall: (d >> 3) & 1 ? "brick" : "stone", roof: "ew", H: 24, shop: true }); bld(84, d + 6, 58, 34, { mat: (d >> 4) & 1 ? "slate" : "brick", wall: "brick", roof: (d >> 3) & 1 ? "ns" : "hip", H: 26, chimneys: 10 }); }
      g(k.grass, 84, 1770, L(1880) - 92, 222, { stripes: "h" });
      k.each(84, Y(1985), 60, 210, function (xx, yy) { const d = c.top - yy, u = ((d - 1775) % 70) / 70, p = 86 + (Math.floor((d - 1775) / 70) & 1 ? (1 - u) : u) * 54; return Math.abs(xx - p) < 2 ? S.earth2 : -1; });
      for (let i = 0; i < 8; i++) bed(88 + (i & 1) * 30, 1790 + i * 24, 14, 6, [S.red, S.yellow, S.white, S.blue][i & 3]);
      k.disc(112, Y(1880), 6, function (dx, dy) { const a = dx * dx + dy * dy; return a > 30 ? S.stone3 : (a > 12 ? S.water2 : S.white); });
      wood(86, L(1880) - 12, 1772, 1990, 16, 53);
      for (let d = 1774; d < 1990; d += 46) bld(4, d, 52, 38, { mat: "slate", wall: (d >> 3) & 1 ? "brick" : "stone", roof: "hip", H: 26, chimneys: 10 });
      bld(6, 2002, L(2030) - 18, 66, { mat: "slate", wall: "brick", roof: "hip", H: 40, bay: 5, sill: true, columns: 12 });
      /* the Twickenham bank: houses with gardens, then Marble Hill's lawns and its white villa */
      for (let d = 1100; d < 1520; d += 42) {
        const x = R(d) + 30; if (x > 296) continue;
        g(k.grass, R(d) + 8, d - 12, x - R(d) - 8, 38, { stripes: "v" }); tree(R(d) + 16, d + 8, 5);
        bld(x, d + 20, W - x - 2, 28, { mat: "slate", wall: (d >> 3) & 1 ? "brick" : "stone", roof: (d >> 4) & 1 ? "ew" : "hip", H: 22, chimneys: 9 });
      }
      g(k.grass, R(1700) + 8, 1540, W, 520, { stripes: "v" });
      path(R(1720) + 34, 1580, R(1720) + 34, 1700, 3);
      bld(R(1720) + 16, 1740, 38, 30, { mat: "slate", wall: "stone", roof: "hip", H: 26, wallTone: 2, columns: 6 });
      for (let d = 1560; d < 2060; d += 30) { if (d > 1690 && d < 1790) continue; tree(R(d) + 20, d, 6); tree(W - 14, d + 15, 6); }
      later(function () { ferry(2064); });
    })();

    /* ================= Petersham, 2100 to 3050: the meadows, Ham House, Eel Pie Island ================= */
    (function petersham() {
      g(k.grass, 0, 2080, 160, 1100, { rough: true });
      fields(4, L(2250) - 12, 2100, 2400, 61);
      /* Ham House: red brick, an H of wings round a forecourt, formal squares of gravel and lawn before it */
      const hd = 2470;
      g(k.gravel, 6, hd - 46, L(2450) - 18, 46, { base: 2 });
      for (let i = 0; i < 6; i++) g(k.grass, 10 + (i % 3) * 28, hd - 42 + ((i / 3) | 0) * 20, 24, 16, { stripes: (i & 1) ? "h" : "v" });
      bld(10, hd, 22, 58, { mat: "slate", wall: "brick", roof: "ns", H: 30, chimneys: 10 });
      bld(76, hd, 22, 58, { mat: "slate", wall: "brick", roof: "ns", H: 30, chimneys: 10 });
      bld(32, hd + 20, 44, 38, { mat: "slate", wall: "brick", roof: "ew", H: 32, columns: 6, chimneys: 12 });
      wood(4, L(2560) - 12, 2540, 2670, 18, 62);
      path(98, 2440, L(2440) - 6, 2440, 3);
      /* the meadow through the seaplane's arena: a pattern that repeats */
      const a0 = ARENA0;
      k.hedge(46, Y(ARENA2 + 260), 3, ARENA2 + 260 - (a0 - 160));
      k.each(4, Y(a0 + 220), 40, 200, function (xx, yy) { const r = k.rnd(xx, yy, 611); return ((xx >> 2) & 1) ? (r < 0.5 ? S.grass3 : S.earth2) : (r < 0.7 ? S.grass2 : S.grass3); });
      for (let i = 0; i < 6; i++) bale(10 + (i % 3) * 13, a0 + 40 + ((i / 3) | 0) * 90 + (i % 3) * 14);
      [[18, a0 + 60], [30, a0 + 150], [62, a0 + 110], [86, a0 + 50], [80, a0 + 190]].forEach(function (p) { tree(p[0], p[1], 7, { dark: true }); });
      [[56, a0 + 40], [70, a0 + 80], [92, a0 + 130], [60, a0 + 170], [20, a0 + 100], [100, a0 + 200]].forEach(function (p) { cow(p[0], p[1]); });
      path(L(a0) - 12, a0 - 200, L(a0) - 12, ARENA2 + 200, 2);
      /* the Twickenham bank: houses with long gardens down to the water, Orleans House, then meadows */
      for (let d = 2100; d < 2600; d += 44) {
        const x = R(d) + 36; if (x > 296) continue;
        g(k.grass, R(d) + 8, d - 14, x - R(d) - 8, 40, { stripes: (d >> 4) & 1 ? "v" : "h" }); tree(R(d) + 18, d, 5);
        bld(x, d + 18, W - x - 2, 22, { mat: "slate", wall: (d >> 3) & 1 ? "brick" : "stone", roof: "ew", H: 20, chimneys: 8 });
      }
      g(k.grass, R(a0) + 8, a0 - 80, W, 600, { rough: true });
      allotments(R(a0) + 30, W - 2, a0 + 28, a0 + 212, 15);
      k.hedge(R(a0) + 26, Y(ARENA2 + 200), 3, ARENA2 + 280 - a0);
      [[R(a0) + 16, a0 + 80], [R(a0) + 16, a0 + 170]].forEach(function (p) { tree(p[0], p[1], 5); });
      allotments(R(2620) + 30, W - 2, 2560, a0 - 30, 16);
    })();

    /* ================= Teddington, 3050 to 3850: the locks and the weir, the footbridge ================= */
    (function teddington() {
      fields(4, L(3200) - 12, 3176, 3256, 71);
      g(k.grass, 0, 3250, L(3360) + 2, 600, { stripes: "h" });
      /* the lock cut on the left: the barge lock and the launch lock side by side, the island between them and the weir */
      const c0 = 3260, c1 = 3460, lx = L(3360) - 46;
      g(k.paving, lx - 10, c0 - 10, 56, c1 - c0 + 20, { slab: 6, base: 2 });
      k.water(lx, Y(c1 - 1), 14, c1 - c0, {}); k.water(lx + 20, Y(c1 - 1), 8, c1 - c0, {});
      [[lx - 1, 14], [lx + 19, 8]].forEach(function (q) { for (let d = c0; d < c1; d++) { k.put(q[0], Y(d), S.stone3); k.put(q[0] + q[1] + 1, Y(d), S.stone1); } for (let x = q[0]; x <= q[0] + q[1] + 1; x++) { k.put(x, Y(c0 + 40), S.dark); k.put(x, Y(c0 + 41), S.earth1); k.put(x, Y(c1 - 40), S.dark); k.put(x, Y(c1 - 41), S.earth1); } });
      boat(lx + 4, c0 + 100, "cruiser"); boat(lx + 22, c0 + 120, "launch"); boat(lx + 4, c0 + 150, "launch");
      bld(lx - 30, c0 + 70, 22, 18, { mat: "slate", wall: "brick", roof: "ns", H: 18, chimneys: 6 });
      bld(lx - 30, c0 + 130, 22, 18, { mat: "slate", wall: "stone", roof: "ns", H: 18, chimneys: 6 });
      walkers(lx - 8, c0, 50, c1 - c0, 0.8, 301);
      wood(4, lx - 36, c0, c1, 14, 72);
      later(function () {
        const wd = 3478, fd = 3550;
        /* the weir across the main stream: white water and the slick above it */
        k.each(L(wd), Y(wd + 3), R(wd) - L(wd), 12, function (xx, yy) { const r = k.rnd(xx, yy, 311); return yy < Y(wd) - 1 ? (r < 0.55 ? S.white : S.water3) : (r < 0.25 ? S.white : (r < 0.6 ? S.water3 : -1)); });
        for (let x = L(wd) - 4; x < R(wd) + 4; x++) { k.put(x, Y(wd + 4), S.slate1); k.put(x, Y(wd + 5), S.slate3); }
        /* Teddington footbridge: a slender span */
        for (let x = L(fd) - 8; x < R(fd) + 8; x++) { k.put(x, Y(fd + 2), S.slate3); k.put(x, Y(fd + 1), S.stone2); k.put(x, Y(fd), S.slate1); }
        k.castRect(L(fd) - 8, Y(fd + 2), R(fd) - L(fd) + 16, 3, 8); k.noShadow(L(fd) - 8, Y(fd + 2), R(fd) - L(fd) + 16, 3);
        walkers(L(fd), fd, R(fd) - L(fd), 2, 3, 302);
        for (let x = L(fd) + 20; x < R(fd); x += 40) { k.rect(x, Y(fd + 10), 2, 10, S.slate2); k.put(x, Y(fd + 11), S.slate3); }
      });
      /* the left bank above the lock: boathouses on the water, gardens */
      for (let d = 3600; d < 3840; d += 50) bld(4, d, L(d) - 18, 38, { mat: "slate", wall: (d >> 4) & 1 ? "brick" : "stone", roof: (d >> 3) & 1 ? "ew" : "ns", H: 22, chimneys: 10 });
      /* the Teddington bank: trees on the towpath, houses behind, the studios by the water */
      for (let d = 3200; d < 3840; d += 34) tree(R(d) + 14 + (h3(d, 1, 15) % 20), d, 6);
      for (let d = 3220; d < 3600; d += 54) bld(R(d) + 44, d, W - R(d) - 46, 30, { mat: "slate", wall: "brick", roof: (d >> 3) & 1 ? "ns" : "hip", H: 20, chimneys: 9 });
      bld(R(3700) + 30, 3660, W - R(3700) - 32, 120, { mat: "slate", wall: "stone", roof: "flat", H: 30, bay: 5 });
    })();

    /* ================= Kingston, 3850 to the end: Canbury Gardens, the reach, the market, the bridge ================= */
    (function kingston() {
      /* Canbury Gardens: lawns, the bandstand, tennis courts, plane trees */
      g(k.grass, 0, 3850, L(4000) - 6, 370, { stripes: "v" });
      path(4, 3860, L(3900) - 20, 4200, 3); path(4, 4100, L(4000) - 20, 3900, 3);
      k.disc(40, Y(3990), 9, function (dx, dy) { const a = dx * dx + dy * dy; return a > 72 ? S.slate1 : (a > 40 ? S.slate3 : (((dx + dy) & 1) ? S.white : S.red)); });
      [[10, 4120], [50, 4120]].forEach(function (p) { fill(p[0], p[1], 34, 60, S.tree1); k.each(p[0], Y(p[1] + 59), 34, 60, function (xx, yy) { const u = xx - p[0], v = c.top - yy - p[1]; return (u === 2 || u === 31 || v === 2 || v === 57 || v === 30 || u === 17) ? S.white : -1; }); });
      wood(4, L(4000) - 14, 3860, 4100, 16, 81);
      walkers(4, 3860, 90, 360, 0.6, 401);
      /* the town along the reach, a street of varied blocks with lanes between them */
      const lb = function (d) { return L(d) - 16; };
      g(k.paving, 0, 4220, lb(4600) + 6, 1500, { slab: 6, base: 2 });
      walkers(lb(4600), 4230, 14, 940, 2.4, 402);
      for (let d = 4240; d < 5170; d += 40) { k.lamp(lb(d) + 10, Y(d), true); if ((d / 40) & 1) k.bench(lb(d) + 2, Y(d + 8)); }
      const BLK = [["stone", "flat", 30, 24], ["brick", "ew", 26, 26], ["stone", "hip", 34, 28], ["brick", "ns", 22, 22], ["slate", "flat", 40, 30]];
      let d = 4240, i = 0;
      const lanes = [4570, 4752, 4964];
      while (d < 5160) {
        if (lanes.some(function (q) { return d >= q - 2 && d < q + 14; })) { d += 14; continue; }
        if (d >= 4590 && d < 4740) { d = 4740; continue; }
        const b = BLK[i % BLK.length], dep = Math.min(b[2], 5170 - d);
        const lane = lanes.find(function (q) { return q > d && q < d + dep + 2; });
        const dd2 = lane ? lane - d - 2 : dep;
        if (dd2 >= 14) bld(4, d, lb(d) - 6, dd2, { mat: b[1] === "flat" ? (b[0] === "slate" ? "slate" : "stone") : (b[0] === "brick" ? "brick" : "slate"), wall: b[0] === "slate" ? "stone" : b[0], roof: b[1], H: b[3], shop: (i % 3) !== 1, chimneys: 10 });
        d += dd2 + 2; i++;
      }
      lanes.forEach(function (q, j) { roadAcross(q, 12, 0, lb(q)); k.carAcross(14 + j * 20, Y(q + 9), undefined, 1); });
      /* the department store by the water, plant on its roof */
      bld(4, 4590, lb(4600) - 6, 140, { mat: "slate", wall: "stone", roof: "flat", H: 40, bay: 4, floor: 4, lit: 0.06, clutter: 9 });
      /* the market place: the Market House in the middle, All Saints beyond */
      /* the Hampton Wick bank: houses and gardens, a marina, terraces toward the bridge */
      const rb = function (dd) { return R(dd) + 16; };
      g(k.paving, rb(4600) - 4, 3850, W, 1800, { slab: 6, base: 2 });
      for (let dd = 3880; dd < 4300; dd += 50) { g(k.grass, rb(dd), dd - 10, 40, 44, { stripes: "v" }); tree(rb(dd) + 10, dd + 10, 6); bld(rb(dd) + 44, dd + 24, W - rb(dd) - 46, 30, { mat: "slate", wall: (dd >> 3) & 1 ? "brick" : "stone", roof: (dd >> 4) & 1 ? "hip" : "ew", H: 22, chimneys: 9 }); }
      for (let dd = 4320; dd < 4520; dd += 6) { if ((dd / 6) % 6 === 0) for (let x = R(dd) - 18; x < R(dd); x++) k.put(x, Y(dd), S.stone2); }
      g(k.paving, rb(4420), 4300, W - rb(4420), 220, { slab: 8, base: 1, mat: "road" });
      for (let dd = 4310; dd < 4510; dd += 12) for (let x = rb(4420) + 6; x < W - 10; x += 9) k.car(x, Y(dd + 8), undefined, (dd / 12) & 1 ? 1 : -1);
      for (let dd = 4540; dd < 5170; dd += 46) bld(rb(dd), dd, W - rb(dd) - 2, 38, { mat: (dd >> 3) & 1 ? "slate" : "brick", wall: (dd >> 4) & 1 ? "brick" : "stone", roof: ["ew", "hip", "ns", "flat"][(dd / 46 | 0) % 4], H: 22 + ((dd / 46 | 0) % 3) * 4, chimneys: 10, shop: ((dd / 46 | 0) % 3) === 0 });
      later(function () {
        /* houseboats and narrowboats along both banks above and below the reach; the race keeps the middle */
        for (let dd = 3900; dd < 5150; dd += 38) {
          if (dd > 4300 && dd < 4520) continue;
          const kd = h3(dd, 1, 17) % 4;
          if (kd === 0) boat(L(dd) + 2, dd, "narrow"); else if (kd === 1) boat(L(dd) + 2, dd, "house");
          const kr = h3(dd, 2, 17) % 4;
          if (kr === 0) boat(R(dd) - 7, dd + 14, "narrow"); else if (kr === 1) boat(R(dd) - 14, dd + 14, "house");
        }
        for (let dd = 4330; dd < 4510; dd += 36) boat(R(dd) - 16, dd + 10, "cruiser");
        bridgeAcross(5200, 28, 4, 41);
      });
      /* the market: the Market House on its square, All Saints with its tower */
      g(k.paving, 4, 4990, lb(5000) - 8, 70, { slab: 5, base: 2, mat: "stone" });
      walkers(4, 4990, lb(5000) - 8, 70, 2.5, 403);
      bld(30, 5030, 40, 26, { mat: "slate", wall: "stone", roof: "hip", H: 28, wallTone: 2, columns: 5, door: true });
      for (let s2 = 0; s2 < 6; s2++) { k.rect(10 + s2 * 13, Y(5000), 9, 6, [S.red, S.white, S.blue, S.yellow, S.tree1, S.white][s2]); k.put(14 + s2 * 13, Y(4998), S.dark); }
      bld(10, 5150, 70, 26, { mat: "slate", wall: "stone", roof: "ew", H: 28, chimneys: 0, columns: 8 });
      const tw = bld(76, 5156, 16, 16, { mat: "stone", wall: "stone", roof: "flat", H: 52, clutter: 0, door: false });
      if (tw) tw.after = function () { const yy = Y(5156) - 26 - 16 + 1; for (let x = 76; x < 92; x += 2) k.put(x, yy, S.stone3); k.rect(83, yy + 6, 2, 4, S.slate2); k.put(84, yy + 5, S.yellow); };
      /* the town beyond the bridge, where the helicopter waits */
      for (let dd = 5240; dd < 5660; dd += 46) {
        bld(4, dd, lb(dd) - 6, 38, { mat: "slate", wall: (dd >> 3) & 1 ? "brick" : "stone", roof: ["ew", "flat", "hip"][(dd / 46 | 0) % 3], H: 24 + ((dd / 46 | 0) % 2) * 6, chimneys: 10, shop: true });
        bld(rb(dd), dd + 10, W - rb(dd) - 2, 36, { mat: "slate", wall: (dd >> 4) & 1 ? "stone" : "brick", roof: ["hip", "ew", "flat"][(dd / 46 | 0) % 3], H: 24 });
      }
      g(k.paving, 0, 5230, lb(5300) + 6, 440, { slab: 6, base: 2 });
    })();

    /* ================= the river, over everything on the ground ================= */
    (function river() {
      for (let d = c.bottom; d <= c.top; d++) {
        const r = riverAt(d), x0 = r.cx - r.hw, y = Y(d), gc = x0 + r.hw * (1.1 + 0.5 * Math.sin(d / 140));
        k.water(x0, y, r.hw * 2, 1, {
          depth: function (xx) { return Math.min(1, Math.min(xx - x0, x0 + r.hw * 2 - xx) / 30); },
          glint: function (xx) { const a = 1 - Math.abs(xx - gc) / 26; return a > 0 ? a * 0.16 : 0; }
        });
        /* the towpath and the bank: gravel, a stone edge in the towns, reeds in the country */
        const town = (d > 1180 && d < 1530) || d > 4200;
        k.gravel(x0 - 8, y, 7, 1, { base: town ? 2 : 1 }); k.gravel(x0 + r.hw * 2 + 1, y, 7, 1, { base: town ? 2 : 1 });
        if (town) { k.put(x0 - 1, y, S.stone3); k.put(x0 + r.hw * 2, y, S.stone1); k.put(x0 - 2, y, S.stone2); k.put(x0 + r.hw * 2 + 1, y, S.stone2); }
        else {
          for (let j = 0; j < 3; j++) { if (k.rnd(d, j, 503) < 0.55 - j * 0.15) k.put(x0 + j, y, j ? S.tree2 : S.tree1); if (k.rnd(d, j, 504) < 0.55 - j * 0.15) k.put(x0 + r.hw * 2 - 1 - j, y, j ? S.tree2 : S.tree1); }
          k.put(x0 - 1, y, S.earth0); k.put(x0 + r.hw * 2, y, S.earth0);
        }
        if (d % 41 === 0 && !town && clear(d - 4, d + 4)) k.person(x0 - 5, y, h3(d, 1, 18));
        if (d % 67 === 0 && !town && clear(d - 4, d + 4)) k.person(x0 + r.hw * 2 + 3, y, h3(d, 2, 18));
      }
      /* willows along the banks in the country stretches */
      for (let d = -100; d < 4200; d += 29) {
        if ((d > 1180 && d < 1530) || (d > ARENA0 - 30 && d < ARENA2 + 30)) continue;
        if (h3(d, 1, 19) % 3 !== 0) tree(L(d) - 13, d, 7, { dark: true });
        if (h3(d, 2, 19) % 3 !== 0) tree(R(d) + 13, d + 15, 7, { dark: true });
      }
      /* in the arena, a willow at each end of the loop on both banks, spaced to repeat */
      [ARENA0 + 50, ARENA0 + 130, ARENA0 + 200].forEach(function (d, j) { tree(L(d) - 13, d, 7, { dark: true }); tree(R(d) + 13, d + 30 - j * 10, 7, { dark: true }); });
      /* Eel Pie Island: boatyards and bungalows under the trees */
      const ed0 = 2230, ed1 = 2350;
      k.each(0, Y(ed1), W, ed1 - ed0, function (xx, yy) {
        const d = c.top - yy, r = riverAt(d), mid = r.cx + 8, t = (d - ed0) / (ed1 - ed0), hw = Math.sin(t * Math.PI) * 22, dx = Math.abs(xx - mid);
        if (dx >= hw) return -1;
        return dx > hw - 2 ? S.earth1 : k.ramp("grass", 1 + (k.rnd(xx, yy, 71) < 0.3 ? 1 : 0));
      });
      for (let i = 0; i < 4; i++) { const dd = ed0 + 26 + i * 22, r = riverAt(dd); bld(r.cx + (i & 1) * 8, dd, 12, 14, { mat: "slate", wall: "earth", roof: "ew", H: 12, chimneys: 0, door: false, clutter: 0 }); }
      for (let i = 0; i < 5; i++) { const dd = ed0 + 14 + i * 22, r = riverAt(dd); tree(r.cx + 22 - (i & 1) * 30, dd, 5); }
      later(function () { const r = riverAt(2290); boat(r.cx - 14, 2300, "narrow"); boat(r.cx + 30, 2270, "cruiser"); });
      /* the river's own traffic */
      [[60, "cruiser", 1], [180, "launch", 1], [400, "eight", 1], [620, "cruiser", 1], [860, "swans", 0], [1140, "launch", 1], [1280, "cruiser", 1], [1680, "eight", 1],
       [1900, "launch", 1], [2150, "swans", 0], [2560, "cruiser", 1], [ARENA0 + 120, "swans", 0], [3620, "launch", 1], [3720, "cruiser", 1], [3990, "launch", 1], [4140, "eight", 1]]
        .forEach(function (b, i) { later(function () { const r = riverAt(b[0]); boat(r.cx - 18 + (h3(i, 1, 20) % 36), b[0], b[1], b[2]); }); });
    })();

    onWater.forEach(function (f) { f(); });

    /* ================= the arena's five bands over the five above them, last of all ================= */
    k.custom(k.h + 100000, function () {
      const y0 = Y(ARENA1 - 1), n = ARENA1 - ARENA0;
      for (let i = 0; i < n; i++) {
        const src = (y0 + i) * W, dst = (y0 + i - n) * W;
        for (let x = 0; x < W; x++) k.px[dst + x] = k.px[src + x];
      }
    });
  }
};
