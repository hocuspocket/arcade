// Q3, Poole Bay from sunset into night. The districts sit at the scroll distances the
// stage script's banners name (games/paper-storm/src/stages.js): Poole Quay to 1200, the
// Sandbanks spit to 2000, the chines and the beach east to 3650, Bournemouth's cliff-top
// hotels and the Lower Gardens, and the pier, where Phoenix Co waits at 6000.
//
// The sea is on the right the whole way. seaAt(d) is the column where the water starts,
// the harbour's edge at the quay and the surf line on the beaches; on the spit the harbour
// comes in on the left as well, to harbourAt(d). The R and D Rocket's arena, 2784 to 3024,
// is a stretch of cliff, promenade, huts and groynes that repeats exactly: the shore is
// straight there, the groynes stand every 48 rows and the huts every 12, and the five bands
// are copied over the five above them when everything else is drawn.
//
// The quarter goes from sunset to night (baySunset, bayDusk, bayNight in palette.js), so the
// lights are painted generously: a window in the lit slot is a dark pane by day and lit at
// night, a lamp throws a pool of glowPave or glowRoad round it. Off the pier the fireworks
// are painted into the beacon and neon slots, which the stage's cycles flash on and off.
//
// The sun is low in the west, behind the drone and to the right, so shadows are long and
// fall up the screen and a little to the left.
"use strict";

const ARENA0 = 2784, ARENA1 = 3024, ARENA2 = 3264;
function ease(t) { return t <= 0 ? 0 : (t >= 1 ? 1 : t * t * (3 - 2 * t)); }
function lerpPts(P, d) {
  let i = 0;
  while (i < P.length - 2 && d > P[i + 1][0]) i++;
  const a = P[i], b = P[i + 1], t = ease((d - a[0]) / (b[0] - a[0]));
  return Math.round(a[1] + (b[1] - a[1]) * t);
}
/* where the water starts on the right: the quay's edge, then the surf on the spit and the beaches */
const SEA = [[-300, 152], [1000, 152], [1180, 220], [1600, 236], [1950, 226], [2300, 232], [2700, 228], [3400, 228], [3700, 236], [4600, 244], [5400, 240], [6400, 240]];
/* the harbour on the left of the spit, 0 where there is none */
const HARB = [[-300, 0], [1060, 0], [1200, 86], [1500, 92], [1840, 80], [1980, 0], [6400, 0]];
/* the top of the cliff, where the gardens stop and the cliff face starts; the promenade runs at its foot */
const CLIFF = [[1900, 150], [2400, 150], [2700, 146], [3400, 146], [3800, 140], [4600, 150], [5600, 150], [6400, 150]];
function seaAt(d) { return lerpPts(SEA, d); }
function harbourAt(d) { return d < 1060 || d > 1980 ? 0 : lerpPts(HARB, d); }
function cliffAt(d) { return lerpPts(CLIFF, d); }

module.exports = {
  seed: 20261015,
  sun: { dx: -0.35, dy: -1.25 },
  seaAt: seaAt, harbourAt: harbourAt, cliffAt: cliffAt,
  ARENA: [ARENA0, ARENA1],
  paint: function (k, c) {
    const S = k.S, Y = c.Y, W = k.w;
    const h3 = function (a, b, s) { return Math.floor(k.rnd(a, b, 3000 + s) * 65536); };
    function g(fn, x, d0, w, len, opt) { if (w > 0 && len > 0) fn(x, Y(d0 + len - 1), w, len, opt); }
    function fill(x, d0, w, len, col) { if (w > 0 && len > 0) k.rect(x, Y(d0 + len - 1), w, len, col); }
    function bld(x, d, w, depth, o) { if (w < 6 || depth < 6) return null; return k.building(Object.assign({ x: x, y: Y(d), w: w, d: depth, seed: h3(x, d, 1), lit: 0.3 }, o || {})); }
    function walkers(x, d0, w, len, per, s) { if (w > 0 && len > 0) k.crowd(x, Y(d0 + len - 1), w, len, Math.max(1, Math.round(w * len * per / 100)), s); }
    /* Shadows fall up the screen here, so a thing and its shadow run from its foot to well above it.
       Nothing, shadow and all, may cross the arena's ends: the loop joins them, and the copy above
       the arena would cut whatever straddled its top. d0 to d1 is the thing's whole reach. */
    function clear(d0, d1) {
      const spans = [[ARENA0 - 44, ARENA0 + 2], [ARENA1 - 2, ARENA1 + 2], [ARENA2 - 30, ARENA2 + 2]];
      for (let i = 0; i < spans.length; i++) if (d1 > spans[i][0] && d0 < spans[i][1]) return false;
      if (d0 < ARENA1 && d1 >= ARENA1) return false;
      return true;
    }
    function tree(x, d, r, o) { if (clear(d - r - 2, d + 4 * r + 4)) k.tree(x, Y(d), r, o); }
    function bclear(dS, depth, H) { return clear(dS - 2, dS + depth + Math.round(H * 0.5 + H * 1.3) + 2); }
    function pine(x, d, r) { tree(x, d, r, { dark: true }); }
    function road(x, w, d0, d1, lampsEvery) {
      g(k.tarmac, x, d0, w, d1 - d0, { patch: true });
      fill(x - 1, d0, 1, d1 - d0, S.pave3); fill(x + w, d0, 1, d1 - d0, S.pave0);
      k.dashes(x + (w >> 1), Y(d1 - 1), d1 - d0, S.white, 5, 7);
      if (lampsEvery) for (let d = d0 + 6; d < d1; d += lampsEvery) { k.lamp(x - 3, Y(d), true); k.lamp(x + w + 2, Y(d + (lampsEvery >> 1)), true); }
    }
    function roadAcross(d, h, x0, x1) {
      if (x1 - x0 < 2) return;
      k.tarmac(x0, Y(d + h - 1), x1 - x0, h, { patch: true });
      k.rect(x0, Y(d + h), x1 - x0, 1, S.pave3); k.rect(x0, Y(d - 1), x1 - x0, 1, S.pave0);
    }
    function traffic(x, w, d0, d1, s) {
      for (let lane = 0; lane < 2; lane++) {
        const dir = lane ? 1 : -1, lx = x + (lane ? w - 7 : 2);
        let d = d0 + (h3(lane, s, 2) % 40);
        while (d < d1 - 12) { if (clear(d - 1, d + 10)) k.car(lx, Y(d + 8), undefined, dir); d += 16 + (h3(lane, d + s, 3) % 50); }
      }
    }
    function palm(x, d) {
      const y = Y(d);
      k.castPole(x, y, 10);
      k.custom(y, function () {
        for (let i = 0; i < 6; i++) k.put(x, y - i, S.earth1);
        for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3 + 0.3; for (let r = 1; r < 6; r++) k.put(Math.round(x + Math.cos(an) * r), Math.round(y - 7 + Math.sin(an) * r * 0.7), r > 3 ? S.tree3 : S.tree2); }
        k.put(x, y - 7, S.tree0);
      });
    }
    /* a villa on the spit: a white or pale box, a flat roof terrace, a pool in the garden, a car on the drive */
    function villa(x, d, w, s) {
      const white = h3(x, d + s, 4) & 1, depth = 26 + (h3(x, d + s, 5) % 10);
      g(k.grass, x, d - 22, w, 22, { stripes: "v" });
      const px = x + 4 + (h3(x, d, 6) % Math.max(1, w - 30)), kind = h3(x, d + s, 11) % 4;
      k.rect(px - 1, Y(d - 3), 22, 14, S.white); k.rect(px, Y(d - 4), 20, 12, S.water2); k.rect(px + 1, Y(d - 5), 18, 4, S.water3); k.rect(px + 3, Y(d - 10), 14, 1, S.water3);
      k.rect(px + 22, Y(d - 6), 4, 6, S.white); k.rect(px + 23, Y(d - 7), 2, 4, S.blue);
      const ROOF = [["flat", "stone", "stone"], ["hip", "slate", "stone"], ["ns", "brick", "pave"], ["flat", "pave", "pave"]][kind];
      bld(x + 2, d + depth, w - 4, depth, { mat: ROOF[1], wall: ROOF[2], roof: ROOF[0], H: 20 + (kind & 1) * 6, wallTone: 2, clutter: 1, lit: 0.4, chimneys: 0 });
      k.car(x + w - 8, Y(d - 2), undefined, -1);
      if (h3(x, d, 7) & 1) palm(x + 3, d - 16);
    }
    function hut(x, d) {
      const y = Y(d), col = [S.red, S.blue, S.yellow, S.white, S.tree2][((d / 12) | 0) % 5];   // five colours, so the run repeats every 60 rows
      k.rect(x, y - 6, 8, 7, col); k.rect(x, y - 8, 8, 2, S.white); k.rect(x + 1, y - 9, 6, 1, S.white);
      k.rect(x + 3, y - 3, 2, 4, S.dark); k.dim(x + 8, y - 6); k.dim(x + 8, y - 5);
    }
    function groyne(d, x0, x1) {
      for (let x = x0; x < x1; x++) { k.put(x, Y(d), (x & 3) ? S.earth0 : S.dark); k.put(x, Y(d + 1), S.earth1); }
      for (let x = x0; x < x1; x += 4) k.put(x, Y(d + 2), S.earth1);
    }
    function boat(x, d, kind) {
      const y = Y(d);
      if (kind === "yacht") {         // a sailing yacht on its mooring, mast down the middle
        k.rect(x, y - 12, 6, 14, S.white); k.rect(x + 1, y - 14, 4, 2, S.white); k.put(x + 2, y - 15, S.white);
        k.rect(x + 1, y - 8, 4, 4, S.stone3); k.rect(x + 2, y - 7, 2, 2, S.glass); k.rect(x + 2, y - 13, 2, 10, S.slate3);
        for (let i = 0; i < 14; i++) k.dim(x - 1, y - 11 + i);
      } else if (kind === "fishing") {
        k.rect(x, y - 13, 7, 15, S.blue); k.rect(x + 1, y - 12, 5, 13, S.slate1); k.rect(x + 1, y - 4, 5, 4, S.white); k.rect(x + 2, y - 3, 3, 2, S.glass);
        k.put(x + 2, y - 10, S.red); k.put(x + 4, y - 9, S.yellow); k.put(x + 3, y - 11, S.dark);
        for (let i = 0; i < 15; i++) k.dim(x - 1, y - 12 + i);
      } else if (kind === "launch") {
        k.rect(x, y - 7, 4, 9, S.white); k.put(x + 1, y - 9, S.white); k.put(x + 2, y - 9, S.white); k.rect(x + 1, y - 5, 2, 3, S.glass);
        for (let i = 2; i < 12; i += 2) { k.put(x - 1 - (i >> 2), y + 2 + i, S.water3); k.put(x + 4 + (i >> 2), y + 2 + i, S.water3); }
      } else if (kind === "ferry") {  // the Brownsea ferry, yellow, crossing
        k.rect(x, y - 3, 22, 7, S.yellow); k.rect(x + 2, y - 2, 18, 5, S.white); k.rect(x + 4, y - 1, 6, 3, S.glass); k.rect(x + 12, y - 1, 6, 3, S.glass);
        for (let i = 2; i < 16; i += 2) { k.put(x + 22 + i, y - 2 + (i >> 3), S.water3); k.put(x + 22 + i, y + 4 - (i >> 3), S.water3); }
      } else if (kind === "lifeboat") {
        k.rect(x, y - 13, 8, 15, S.blue); k.rect(x + 1, y - 12, 6, 13, S.blue); k.rect(x + 1, y - 9, 6, 6, S.red); k.rect(x + 2, y - 8, 4, 3, S.glass); k.rect(x + 2, y - 3, 4, 3, S.white);
      }
    }
    function pontoon(x0, x1, d, fingers, s) {
      for (let x = x0; x < x1; x++) { k.put(x, Y(d), S.stone2); k.put(x, Y(d + 1), S.stone3); k.put(x, Y(d - 1), S.dark); }
      for (let x = x0 + 6; x < x1 - 4; x += fingers) {
        for (let dd = d + 2; dd < d + 18; dd++) { k.put(x, Y(dd), S.stone3); k.put(x + 1, Y(dd), S.stone2); }
        const kind = h3(x, d + s, 8) % 4;
        if (kind < 2) boat(x + 3, d + 16, "yacht"); else if (kind === 2) boat(x + 3, d + 17, "fishing");
        if ((h3(x, d + s, 9) % 3) === 0) boat(x - 8, d + 16, "yacht");
      }
    }
    const onWater = [];
    function later(f) { onWater.push(f); }

    /* ================= the ground everywhere ================= */
    k.paving(0, 0, W, k.h, { slab: 6, base: 2 });

    /* ================= Poole Quay, to 1200: the old town and the quay, the harbour on the right ================= */
    (function poole() {
      const qx = 152;
      /* the quay itself: a wide paved front, bollards and benches, the road behind it, the old town beyond */
      g(k.paving, 96, -300, qx - 96, 1500, { slab: 8, base: 2, mat: "stone" });
      road(72, 20, -300, 1180, 46);
      traffic(72, 20, -300, 1180, 31);
      for (let d = -290; d < 1180; d += 14) k.put(qx - 3, Y(d), S.dark);
      for (let d = -280; d < 1180; d += 50) { k.bench(qx - 18, Y(d)); k.lamp(qx - 10, Y(d + 25), true); }
      walkers(96, -290, qx - 100, 1460, 1.5, 51);
      /* tables outside the pubs along the front, umbrellas */
      for (let d = -260; d < 1150; d += 120) for (let i = 0; i < 4; i++) { const ux = 100 + (i % 2) * 12, ud = d + ((i / 2) | 0) * 10; k.disc(ux + 3, Y(ud), 3, i & 1 ? S.white : S.red); k.put(ux + 3, Y(ud), S.dark); }
      /* the old town: lanes running across, pubs, cottages, the Custom House with its double stair */
      for (let d = -260; d < 1150; d += 160) roadAcross(d, 9, 0, 72);
      let d = -248;
      for (let i = 0; d < 1150; i++) {
        if (((d + 260) % 160) > 150) { d += 12; continue; }
        const dep = 26 + (h3(i, 1, 10) % 14), w1 = 30 + (h3(i, 2, 10) % 12);
        bld(2, d, w1, dep, { mat: (i & 1) ? "slate" : "brick", wall: (i % 3) ? "brick" : "stone", roof: (i & 1) ? "ew" : "ns", H: 20 + (h3(i, 3, 10) % 8), chimneys: 9 });
        bld(w1 + 4, d + 4, 66 - w1, dep - 4, { mat: "slate", wall: (i % 3) === 1 ? "stone" : "brick", roof: (i & 2) ? "hip" : "ew", H: 20, chimneys: 10 });
        d += dep + 4;
      }
      const ch = bld(100, 440, 40, 30, { mat: "slate", wall: "brick", roof: "hip", H: 30, wallTone: 2, columns: 6, sill: true });
      if (ch) ch.after = function () { const y = Y(440); k.rect(108, y + 1, 24, 2, S.stone3); k.rect(110, y + 3, 4, 2, S.stone2); k.rect(126, y + 3, 4, 2, S.stone2); };
      /* the lifeboat station on the front, its slipway into the harbour */
      bld(100, 600, 44, 34, { mat: "slate", wall: "stone", roof: "ew", H: 24, wallTone: 2, chimneys: 0 });
      later(function () {
        k.each(qx, Y(588), 30, 14, function (xx, yy) { return ((yy) & 1) ? S.stone2 : S.stone1; });
        boat(qx + 10, 600, "lifeboat");
        /* the marina: pontoons with yachts and fishing boats along them */
        [[-180, 9], [40, 10], [260, 9], [700, 10], [900, 11]].forEach(function (p, i) { pontoon(qx + 8, W - 6, p[0], p[1], i); });
        boat(qx + 40, 520, "ferry"); boat(qx + 90, 1050, "launch"); boat(qx + 120, 820, "fishing"); boat(qx + 60, 160, "launch");
      });
      /* the quay's end: the land narrows toward the spit */
      for (let i = 0; i < 6; i++) tree(10 + i * 14, 1160 + (i & 1) * 10, 5);
    })();

    /* ================= Sandbanks, 1200 to 2000: harbour left, villas on the spit, the beach and the sea right ================= */
    (function sandbanks() {
      /* Banks Road up the middle, villas both sides of it */
      road(150, 18, 1100, 1990, 40);
      traffic(150, 18, 1100, 1990, 61);
      for (let d = 1230; d < 1960; d += 44) {
        const hl = harbourAt(d) + 10, se = seaAt(d) - 46;
        if (150 - hl > 26) villa(hl, d, 146 - hl, 1);
        if (se - 172 > 26) villa(172, d + 20, se - 172, 2);
      }
      /* the beach on the sea side of the spit: sand, a row of huts, people at sunset */
      for (let d = 1180; d < 1990; d++) { const s0 = seaAt(d); k.gravel(s0 - 40, Y(d), 40, 1, { base: 2 }); }
      for (let d = 1260, i = 0; d < 1960; d += 12, i++) hut(seaAt(d) - 46, d);
      walkers(seaAt(1600) - 34, 1200, 28, 760, 0.9, 62);
      /* the Haven at the tip: the chain ferry's slipway and the ferry across the harbour mouth */
      later(function () {
        const fd = 1240;
        for (let x = 0; x < harbourAt(fd); x += 2) { k.put(x, Y(fd + 3), S.slate1); k.put(x, Y(fd - 3), S.slate1); }
        k.rect(20, Y(fd + 8), 34, 17, S.slate1); k.rect(22, Y(fd + 6), 30, 13, S.stone2);
        for (let i = 0; i < 3; i++) k.carAcross(24 + i * 9, Y(fd + 2), undefined, 1);
        k.rect(30, Y(fd + 10), 14, 3, S.white);
        /* Brownsea Island across the harbour: pines, the castle by the water */
        k.each(0, Y(1720), 34, 300, function (xx, yy) { const d = c.top - yy, t = (d - 1420) / 300, edge = 18 + Math.sin(t * Math.PI) * 16 + Math.sin(d / 13) * 2; return xx < edge ? (xx > edge - 2 ? S.earth2 : k.ramp("grass", 1 + (k.rnd(xx, yy, 71) < 0.3 ? 1 : 0))) : -1; });
        for (let i = 0; i < 10; i++) k.tree(4 + (h3(i, 1, 63) % 18), Y(1440 + (h3(i, 2, 63) % 260)), 5, { dark: true });
        k.rect(14, Y(1600), 16, 14, S.stone2); k.rect(14, Y(1600), 16, 2, S.stone3); for (let x = 14; x < 30; x += 2) k.put(x, Y(1600) - 1, S.stone3); k.put(21, Y(1592), S.lit);
        /* moorings and the rich men's boats on the harbour side */
        for (let d = 1300; d < 1900; d += 46) { const hl = harbourAt(d); if (hl > 50) { boat(hl - 14, d, "yacht"); if (d % 92 < 46) boat(hl - 30, d + 20, "launch"); } }
      });
    })();

    /* ================= the beach east, 2000 to 3650: cliff-top gardens and pines, the cliff, the promenade, huts, groynes ================= */
    function beach(d0, d1, s) {
      for (let d = d0; d < d1; d++) {
        const cl = cliffAt(d), se = seaAt(d), y = Y(d);
        /* the cliff face: sandy, scrubby, a path cut across it now and then */
        k.each(cl, y, 26, 1, function (xx) {
          const u = (xx - cl) / 26, sc = k.noise(xx, d, 7, 81 + s), r = k.rnd(xx, d, 82 + s);
          if (sc > 0.62 - u * 0.25 && u < 0.8) return sc > 0.74 ? S.tree2 : S.tree1;          // scrub, in clumps, thinning toward the foot
          const v = u * 2.6 + (r < 0.12 ? -1 : 0) + ((d + Math.round(xx * 0.4)) % 9 === 0 ? -1 : 0);  // the sandstone's strata
          return k.ramp("earth", Math.max(0, Math.min(2, Math.round(v))));
        });
        k.put(cl, y, S.tree0); k.put(cl + 1, y, S.tree1);
        /* the promenade at the cliff foot, then the huts' strip, then the sand */
        k.paving(cl + 26, y, 12, 1, { slab: 6, base: 2 });
        k.put(cl + 26, y, S.stone1); k.put(cl + 37, y, S.stone3);
        k.gravel(cl + 38, y, se - cl - 38, 1, { base: 2 });
        if (se - cl - 38 > 30) k.gravel(se - 10, y, 10, 1, { base: 1 });
      }
    }
    (function chines() {
      const d0 = 1980, d1 = 3650;
      beach(d0, d1, 1);
      /* the cliff top: houses among the pines, the clifftop road */
      road(96, 16, d0, d1, 40);
      traffic(96, 16, d0, d1, 71);
      for (let d = d0 + 10; d < d1; d += 52) {
        if (d > ARENA0 - 60 && d < ARENA2 + 10) continue;
        if (!bclear(d, 44, 24)) continue;
        bld(4, d, 86, 36 + (h3(d, 1, 12) % 8), { mat: (d >> 4) & 1 ? "brick" : "slate", wall: (d >> 3) & 1 ? "stone" : "brick", roof: ["hip", "ew", "ns"][(d / 52 | 0) % 3], H: 24, chimneys: 10, lit: 0.35 });
        g(k.grass, 118, d, cliffAt(d) - 120, 44, { rough: true });
        pine(124 + (h3(d, 2, 12) % 14), d + 20, 6);
      }
      /* Branksome Chine: the gully through the cliff, a stream down it, the cafe at the bottom */
      const bc = 2060;
      k.each(0, Y(bc + 40), W, 80, function (xx, yy) { const d = c.top - yy, cl = cliffAt(d); if (xx < cl - 40 || xx > cl + 40) return -1; const dx = (d - bc) - Math.sin(xx / 14) * 6; return Math.abs(dx) < 14 ? (Math.abs(dx) < 2 ? S.water2 : (Math.abs(dx) < 5 ? S.earth1 : (k.rnd(xx, yy, 82) < 0.5 ? S.tree1 : S.tree2))) : -1; });
      bld(cliffAt(bc) + 30, bc + 14, 30, 22, { mat: "slate", wall: "stone", roof: "flat", H: 18, wallTone: 2, clutter: 0, lit: 0.6 });
      /* the cliff lift: two cars on their rails down the cliff face */
      const lf = 2560, lx = cliffAt(lf);
      k.custom(Y(lf - 6), function () { for (let x = lx - 4; x < lx + 30; x++) { k.put(x, Y(lf), S.slate1); k.put(x, Y(lf + 4), S.slate1); } k.rect(lx + 2, Y(lf + 3), 7, 7, S.red); k.rect(lx + 3, Y(lf + 2), 5, 3, S.lit); k.rect(lx + 18, Y(lf + 3), 7, 7, S.red); k.rect(lx + 19, Y(lf + 2), 5, 3, S.lit); });
      /* the cafe and huts and groynes along the whole stretch, the huts every 12 and the groynes every 48 so the arena repeats */
      for (let d = d0 + 24, i = 0; d < d1; d += 12, i++) { if (Math.abs(d - bc) < 20) continue; hut(cliffAt(d) + 40, d); }
      later(function () {
        for (let d = ARENA0 - 48 * 14; d < d1; d += 48) groyne(d + 30, seaAt(d) - 30, seaAt(d) + 34);
      });
      /* the arena's cliff top: gardens and pines in a pattern that repeats */
      g(k.grass, 4, ARENA0 - 50, 88, ARENA2 - ARENA0 + 100, { stripes: "h" });
      for (let i = 0; i < 3; i++) { const d = ARENA0 + 4 + i * 62; bld(6, d, 40, 30, { mat: "brick", wall: "stone", roof: "hip", H: 22, chimneys: 10, lit: 0.35 }); pine(62, d + 24, 6); pine(82, d + 48, 5); }
      for (let i = 0; i < 4; i++) { const d = ARENA0 + 30 + i * 52; k.flowerbed(116, Y(d + 9), 14, 10, [S.red, S.yellow][i & 1]); }
      g(k.gravel, 50, ARENA0 - 60, 4, ARENA2 - ARENA0 + 120, { base: 2 });
      for (let d = ARENA0 - 240; d < ARENA2 + 60; d += 40) { k.bench(55, Y(d + 6)); k.lamp(49, Y(d + 26), true); }
      for (let d = ARENA0 - 240; d < ARENA2 + 60; d += 60) k.flowerbed(28, Y(d + 46), 14, 6, (d / 60 | 0) & 1 ? S.white : S.red);
      walkers(cliffAt(2500) + 27, d0, 10, d1 - d0, 1.4, 72);
      walkers(cliffAt(2500) + 44, d0, seaAt(2500) - cliffAt(2500) - 60, d1 - d0, 0.25, 73);
    })();

    /* ================= Bournemouth, 3650 to the end: hotels on the cliff, the Lower Gardens, the pier ================= */
    (function bournemouth() {
      const d0 = 3650, d1 = 6400, lg0 = 4680, lg1 = 5420, pd = 5880;
      beach(d0, lg0, 2); beach(lg1, d1, 3);
      road(96, 18, d0, lg0, 36); road(96, 18, lg1, d1, 36);
      traffic(96, 18, d0, lg0, 81); traffic(96, 18, lg1, d1, 82);
      /* the grand hotels along the West Cliff: white, many windows, gardens and a palm or two in front */
      const hotel = function (d, w, depth, i) {
        bld(4, d, w, depth, { mat: i & 1 ? "slate" : "stone", wall: "stone", roof: i % 3 === 2 ? "hip" : "flat", H: 34 + (i % 3) * 6, wallTone: 2, bay: 4, floor: 4, sill: true, lit: 0.45, clutter: 6 });
      };
      let d = d0 + 10, i = 0;
      while (d < lg0 - 40) { const dep = 50 + (h3(i, 1, 14) % 30); hotel(d, 88, dep, i); d += dep + 14; i++; }
      d = lg1 + 20;
      while (d < d1 - 40) { const dep = 46 + (h3(i, 1, 14) % 30); hotel(d, 88, dep, i); d += dep + 14; i++; }
      for (let dd = d0; dd < d1; dd += 30) { if (dd > lg0 - 10 && dd < lg1 + 10) continue; g(k.grass, 118, dd, cliffAt(dd) - 120, 26, { stripes: "v" }); if ((dd / 30) & 1) palm(126, dd + 12); else k.flowerbed(120, Y(dd + 9), 16, 8, [S.red, S.yellow, S.white][(dd / 30 | 0) % 3]); }
      for (let dd = d0, j = 0; dd < d1; dd += 12, j++) { if (dd > lg0 && dd < lg1) continue; if (Math.abs(dd - pd) < 50) continue; hut(cliffAt(dd) + 40, dd); }
      walkers(cliffAt(4000) + 27, d0, 10, d1 - d0, 1.8, 83);
      /* the Lower Gardens: the valley of lawns where the Bourne runs down to the sea, the bandstand, the mini golf,
         the tethered balloon, the Pavilion at the top; the road and the cliff give way to them */
      g(k.grass, 0, lg0, seaAt(5000) - 60, lg1 - lg0, { stripes: "h" });
      k.each(0, Y(lg1 - 1), W, lg1 - lg0, function (xx, yy) { const dd = c.top - yy, cx = 70 + Math.sin(dd / 40) * 18 + (dd - lg0) * 0.02; const a = Math.abs(xx - cx); return a < 3 ? (a < 1.5 ? S.water1 : S.water2) : (a < 5 ? S.stone2 : -1); });
      k.each(0, Y(lg1 - 1), W, lg1 - lg0, function (xx, yy) { const dd = c.top - yy, cx = 70 + Math.sin(dd / 40) * 18 + (dd - lg0) * 0.02 + 14; return Math.abs(xx - cx) < 2 ? S.earth2 : -1; });
      for (let dd = lg0 + 20; dd < lg1; dd += 34) { k.lamp(110, Y(dd), true); k.flowerbed(118, Y(dd + 8), 22, 8, [S.red, S.yellow, S.blue, S.white][(dd / 34 | 0) % 4]); }
      for (let n = 0; n < 30; n++) tree(4 + (h3(n, 1, 15) % 40), lg0 + 10 + (h3(n, 2, 15) % (lg1 - lg0 - 20)), 5 + (h3(n, 3, 15) % 3));
      for (let n = 0; n < 12; n++) tree(130 + (h3(n, 4, 15) % 40), lg0 + 10 + (h3(n, 5, 15) % (lg1 - lg0 - 20)), 5);
      k.disc(150, Y(4820), 12, function (dx, dy) { const a = dx * dx + dy * dy; return a > 120 ? S.stone3 : (a > 80 ? S.red : (((dx + dy) & 1) ? S.white : S.stone2)); });
      k.custom(Y(4820), function () { k.disc(150, Y(4820) - 6, 10, function (dx, dy) { return dx - dy > 2 ? S.slate3 : S.slate1; }); k.put(150, Y(4820) - 6, S.lit); });
      g(k.grass, 120, 4880, 60, 60, { stripes: "v" });
      for (let n = 0; n < 6; n++) { const x = 126 + (n % 3) * 18, dd = 4890 + ((n / 3) | 0) * 30; k.disc(x, Y(dd), 2, S.white); k.put(x, Y(dd), S.dark); k.put(x + 3, Y(dd + 4), S.red); k.put(x + 3, Y(dd + 5), S.slate1); }
      /* the tethered balloon: a great striped ball over the gardens on its cable */
      k.castDisc(150, Y(5020), 14, 30);
      k.custom(Y(5020), function () {
        const x = 150, y = Y(5020) - 30;
        k.line(x, Y(5020), x, y + 14, S.slate1);
        k.disc(x, y, 15, function (dx, dy) { const lit = (dx - dy) / 21; const band = Math.floor((dx + 15) / 5) & 1; return k.ramp(band ? "brick" : "stone", Math.round(1.6 + lit * 1.4)); });
        k.rect(x - 4, y + 15, 8, 4, S.earth1); k.rect(x - 3, y + 16, 6, 2, S.lit);
      });
      k.disc(150, Y(5020), 4, S.slate1);
      /* the Pavilion: a long building with a green copper roof, at the top of the gardens */
      bld(6, lg1 - 10, 104, 60, { mat: "tree", wall: "stone", roof: "hip", H: 32, wallTone: 2, columns: 8, sill: true, lit: 0.5 });
      /* the Oceanarium beside the pier, by the beach */
      bld(cliffAt(5700) + 40, 5760, 50, 40, { mat: "slate", wall: "stone", roof: "dome", dome: "water", H: 22, wallTone: 2, lit: 0.6 });
      /* the pier: out from the promenade into the sea, lamps strung along it, kiosks, the theatre at the end */
      later(function () {
        const x0 = cliffAt(pd) + 26, x1 = W, h = 24;
        k.castRect(x0, Y(pd + h), x1 - x0, h, 8); k.noShadow(x0, Y(pd + h + 1), x1 - x0, h + 2);
        for (let x = x0; x < x1; x++) for (let r = 0; r < h; r++) k.put(x, Y(pd + r), (x % 6) ? ((r & 3) ? S.earth1 : S.earth0) : S.earth2);
        for (let x = x0; x < x1; x++) { k.put(x, Y(pd + h), S.white); k.put(x, Y(pd - 1), S.white); }
        for (let x = x0 + 8; x < x1; x += 6) { k.put(x, Y(pd + h + 1), (x / 6 | 0) % 3 === 0 ? S.lamp : ((x / 6 | 0) % 3 === 1 ? S.lit : S.neon)); k.put(x + 3, Y(pd - 2), (x / 6 | 0) % 2 ? S.lamp : S.lit); }
        for (let x = x0 + 12; x < x1 - 40; x += 34) { k.rect(x, Y(pd + 17), 8, 6, S.white); k.rect(x + 1, Y(pd + 16), 6, 2, S.red); k.rect(x + 2, Y(pd + 13), 4, 2, S.lit); }
        walkers(x0, pd + 2, x1 - x0 - 30, h - 4, 1.2, 84);
        for (let x = x0 + 20; x < x1; x += 30) { k.rect(x, Y(pd - 2), 2, 6, S.dark); }
        /* the theatre at the end, off the edge of the screen */
        k.rect(x1 - 30, Y(pd + h + 14), 30, h + 26, S.stone3); k.rect(x1 - 28, Y(pd + h + 12), 28, h + 22, S.white);
        for (let yy = Y(pd + h + 10); yy < Y(pd) - 2; yy += 5) for (let x = x1 - 26; x < x1; x += 5) k.rect(x, yy, 2, 2, S.lit);
        k.rect(x1 - 30, Y(pd + h + 14), 30, 2, S.neon);
      });
      /* boats in the bay */
      later(function () {
        [[3800, "launch"], [4300, "yacht"], [4560, "fishing"], [5200, "yacht"], [5600, "launch"]].forEach(function (b, n) { boat(seaAt(b[0]) + 30 + (h3(n, 1, 16) % 40), b[0], b[1]); });
      });
    })();

    /* ================= the sea, over everything on the ground ================= */
    (function sea() {
      for (let d = c.bottom; d <= c.top; d++) {
        const se = seaAt(d), y = Y(d), surf = d > 1150;
        k.water(se, y, W - se, 1, {
          depth: function (xx) { return Math.min(1, (xx - se) / (surf ? 46 : 30)); },
          glint: function (xx) { const a = 1 - Math.abs(xx - (se + 60 + Math.sin(d / 90) * 20)) / 22; return a > 0 ? a * 0.18 : 0; }
        });
        if (surf) {
          /* the surf: a white line that wanders, foam behind it */
          const sx = se + Math.round(Math.sin(d / 7) * 1.5 + Math.sin(d / 23) * 2);
          for (let j = 0; j < 3; j++) { const r = k.rnd(sx + j, d, 91); if (r < 0.75 - j * 0.2) k.put(sx + j, y, j ? S.water3 : S.white); }
          if (k.rnd(d, 3, 92) < 0.3) k.put(sx + 5 + (h3(d, 1, 17) % 4), y, S.white);
          k.put(se - 1, y, S.earth0); k.put(se - 2, y, S.earth1);
        } else {
          k.put(se - 1, y, S.stone3); k.put(se, y, S.stone1); k.put(se + 1, y, S.dark);
        }
        const hl = harbourAt(d);
        if (hl > 0) {
          k.water(0, y, hl, 1, { depth: function (xx) { return Math.min(1, (hl - xx) / 26); } });
          k.put(hl - 1, y, S.earth1); k.put(hl, y, S.earth2);
        }
      }
      /* buoys in a line off the beaches, every 48 rows so the arena repeats */
      for (let d = 1300; d < 5800; d += 48) { const bx = seaAt(d) + 34; k.put(bx, Y(d), (d / 48 | 0) & 1 ? S.yellow : S.red); k.put(bx, Y(d) + 1, S.dark); }
      /* the bay's traffic: sailing dinghies, a paddle steamer, swimmers by the shore; none over the arena */
      const dinghy = function (x, d) { const y = Y(d); k.rect(x, y - 5, 3, 6, S.white); k.put(x + 1, y - 6, S.white); k.line(x + 1, y - 4, x + 5, y - 9, S.white); k.line(x + 1, y - 3, x + 6, y - 8, S.stone3); k.put(x - 1, y + 2, S.water3); k.put(x + 3, y + 3, S.water3); };
      const steamer = function (x, d) { const y = Y(d); k.rect(x, y - 30, 12, 32, S.dark); k.rect(x + 1, y - 29, 10, 30, S.white); k.rect(x + 2, y - 22, 8, 14, S.stone3); k.rect(x + 4, y - 18, 4, 4, S.red); k.put(x + 5, y - 19, S.dark); k.rect(x - 3, y - 12, 3, 6, S.brick1); k.rect(x + 12, y - 12, 3, 6, S.brick1); for (let i = 2; i < 24; i += 2) { k.put(x - 1 - (i >> 2), y + 2 + i, S.water3); k.put(x + 12 + (i >> 2), y + 2 + i, S.water3); } for (let i = 0; i < 32; i++) k.dim(x - 1, y - 29 + i); };
      [[1350, 0], [1620, 1], [2200, 0], [2420, 1], [3500, 0], [3900, 1], [4400, 0], [4980, 1], [5300, 0]].forEach(function (b, n) { if (d0ok(b[0])) dinghy(seaAt(b[0]) + 50 + (h3(n, 3, 19) % 30) + b[1] * 20, b[0]); });
      steamer(seaAt(2300) + 50, 2330); steamer(seaAt(4700) + 44, 4720);
      for (let d = 1300; d < 5800; d += 23) { if (!d0ok(d)) continue; if ((h3(d, 1, 20) % 4) === 0) { const x = seaAt(d) + 4 + (h3(d, 2, 20) % 12); k.put(x, Y(d), S.stone3); k.put(x + 1, Y(d) + 1, S.water3); } }
      function d0ok(d) { return d < ARENA0 - 30 || d > ARENA2 + 20; }
      /* the fireworks off the pier: bursts painted into the beacon and neon slots, flashed by the stage's cycles */
      [[262, 5940, 15, "beacon"], [296, 6040, 12, "neon"], [228, 6070, 10, "beacon"], [280, 6110, 14, "neon"], [300, 5990, 9, "beacon"]].forEach(function (f) {
        const cx = f[0], cy = Y(f[1]), r = f[2], col = S[f[3]];
        for (let a = 0; a < 16; a++) { const an = a * Math.PI / 8; for (let t = 3; t <= r; t += 2) k.put(Math.round(cx + Math.cos(an) * t), Math.round(cy + Math.sin(an) * t * 0.9), col); }
        k.ring(cx, cy, r + 2, 1, col);
      });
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
