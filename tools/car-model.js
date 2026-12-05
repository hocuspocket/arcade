/* A car's body for the build tools: a shape as a few lines of numbers in, the faces
   tools/model-render.js draws out.

   The first cars were boxes with boxes for wheels, and looked it. This lofts a body the way a
   car is drawn: a lower hull whose top follows the deck line (boot, scuttle, bonnet) and whose
   plan rounds in at the nose and tail, a cabin over it whose sides lean in, and wheels that are
   cylinders. The hull's section has a chamfer along the shoulder and another along the sill, so
   the light picks out a line down the side, and the cabin's has one along the roof's edge,
   which is the pillars and the rail the glass sits in.

   Detail is not modelled, it is painted where the renderer asks what colour a point is: wheel
   arches, lamps, the grille, the plates, the bumpers' dark plastic, door seams, the window
   pillars, a glint on the glass.

   A shape, in centimetres, x forward, z up from the road:
     rear, front   the ends
     half          half the width
     sill          the underside's height
     deck          the hull's top line from tail to nose: [x, z], ...
     roof          the cabin's line from its back to the windscreen's foot: [x, z, cover], ...
                   where cover is what lies between this point and the next: "glass" or "paint"
     tumble        how far each side of the cabin leans in at the roof
     round         [tail, nose]: how much of the half width is rounded off each end, percent
     wheels        [x, radius], ...; tyre: a tyre's width
     pillars       [x0, x1], ...: where the cabin's side is metal, not glass
     doors         x, ...: the seams down the side
     lampZ, grilleZ, tailZ, plateZ   [z0, z1] bands at the ends; noseDark, tailDark: below
                   these the bumper is black plastic
     tailWide      the tail lamps run right across (a sports car's)
     boxes         extras, as model-render's box(): [material, x0, x1, yb, yt, z0, z1, fi, ri, cy]

   faces(shape)            -> [{ mat, v }]
   colour(shape, C)        -> function (mat, tone, point) for model-render; C gives the palette:
                              { paint, glass, iron, tyre, chrome, lamp, tail, amber, plateF, plateR } */
"use strict";

const MR = require("./model-render.js");

function line(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let k = 1; k < pts.length; k++) if (x <= pts[k][0]) {
    const a = pts[k - 1], b = pts[k];
    return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
  }
  return pts[pts.length - 1][1];
}
/* the half width at x: full along the middle, rounded in over the last of each end */
function halfAt(S, x) {
  const R = 46, dr = x - S.rear, df = S.front - x, round = S.round || [22, 26];
  let w = S.half;
  if (dr < R) { const t = 1 - dr / R; w = Math.min(w, S.half * (1 - round[0] / 100 * (1 - Math.sqrt(1 - t * t)))); }
  if (df < R) { const t = 1 - df / R; w = Math.min(w, S.half * (1 - round[1] / 100 * (1 - Math.sqrt(1 - t * t)))); }
  return w;
}
/* the underside tucks up toward the ends */
function sillAt(S, x) {
  const d = Math.min(x - S.rear, S.front - x);
  return S.sill + (d < 40 ? (1 - d / 40) * 9 : 0);
}
function stations(S, xs, a, b, step) {
  const set = {};
  xs.forEach(function (x) { if (x >= a && x <= b) set[x] = 1; });
  set[a] = 1; set[b] = 1;
  let list = Object.keys(set).map(Number).sort(function (p, q) { return p - q; });
  const out = [list[0]];
  for (let k = 1; k < list.length; k++) {
    const gap = list[k] - list[k - 1], n = Math.max(1, Math.ceil(gap / step));
    for (let j = 1; j <= n; j++) out.push(list[k - 1] + gap * j / n);
  }
  return out;
}
function loft(F, secs, mats) {
  for (let i = 0; i + 1 < secs.length; i++) {
    const A = secs[i], B = secs[i + 1];
    for (let j = 0; j + 1 < A.p.length; j++) {
      const m = typeof mats[j] === "function" ? mats[j]((A.x + B.x) / 2) : mats[j];
      [1, -1].forEach(function (s) {
        F.push({ mat: m, v: [[A.x, s * A.p[j][0], A.p[j][1]], [B.x, s * B.p[j][0], B.p[j][1]], [B.x, s * B.p[j + 1][0], B.p[j + 1][1]], [A.x, s * A.p[j + 1][0], A.p[j + 1][1]]] });
      });
    }
  }
}
function cap(F, sec, mat) {
  for (let j = 1; j + 1 < sec.p.length; j++) [1, -1].forEach(function (s) {
    F.push({ mat: mat, v: [[sec.x, 0, sec.p[0][1]], [sec.x, s * sec.p[j][0], sec.p[j][1]], [sec.x, s * sec.p[j + 1][0], sec.p[j + 1][1]]] });
  });
}

function faces(S) {
  const F = [], deckXs = S.deck.map(function (p) { return p[0]; }), roofXs = S.roof.map(function (p) { return p[0]; });
  /* the hull */
  const hull = stations(S, deckXs.concat(roofXs), S.rear, S.front, 12).map(function (x) {
    const w = halfAt(S, x), zb = sillAt(S, x), zt = line(S.deck, x), h = zt - zb, sh = Math.max(6, h * 0.17);
    return { x: x, p: [[0, zb], [Math.max(1, w - 8), zb], [w, zb + Math.min(10, h * 0.3)], [w + 2, zb + h * 0.5], [w, zt - sh], [Math.max(1, w - 9), zt], [0, zt + 2]] };
  });
  loft(F, hull, ["under", "sill", "side", "side", "shoulder", "deck"]);
  cap(F, hull[0], "end"); cap(F, hull[hull.length - 1], "end");
  /* the cabin */
  const r0 = S.roof[0][0], r1 = S.roof[S.roof.length - 1][0];
  const cover = function (x) { for (let k = S.roof.length - 2; k >= 0; k--) if (x >= S.roof[k][0]) return S.roof[k][2] === "glass" ? "screen" : "roof"; return "roof"; };
  const cabin = stations(S, roofXs, r0, r1, 14).map(function (x) {
    const zd = line(S.deck, x), zr = Math.max(zd, line(S.roof, x)), up = zr - zd;
    const wb = Math.max(1, halfAt(S, x) - 10), wt = Math.max(1, wb - (S.tumble || 12) * Math.min(1, up / 40)), ch = Math.min(5, up * 0.5);
    return { x: x, p: [[wb, zd], [wt + ch * 0.3, zr - ch], [Math.max(0.5, wt - ch), zr], [0, zr + (up > 8 ? 1.5 : 0)]] };
  });
  loft(F, cabin, ["window", "rail", cover]);
  /* the wheels: a tread and the face that shows */
  const N = 16, out = S.half + 3, tw = S.tyre || 20;
  S.wheels.forEach(function (wh) {
    const cx = wh[0], r = wh[1];
    for (let k = 0; k < N; k++) {
      const a0 = k * 2 * Math.PI / N, a1 = (k + 1) * 2 * Math.PI / N;
      const p0 = [cx + r * Math.cos(a0), r + r * Math.sin(a0)], p1 = [cx + r * Math.cos(a1), r + r * Math.sin(a1)];
      [1, -1].forEach(function (s) {
        F.push({ mat: "tread", v: [[p0[0], s * out, p0[1]], [p1[0], s * out, p1[1]], [p1[0], s * (out - tw), p1[1]], [p0[0], s * (out - tw), p0[1]]] });
        F.push({ mat: "wheel", v: [[cx, s * out, r], [p0[0], s * out, p0[1]], [p1[0], s * out, p1[1]]] });
        F.push({ mat: "tread", v: [[cx, s * (out - tw), r], [p0[0], s * (out - tw), p0[1]], [p1[0], s * (out - tw), p1[1]]] });
      });
    }
  });
  /* door mirrors at the windscreen's foot */
  if (!S.noMirrors) {
    const mx = r1 - 8, mz = line(S.deck, mx) + 3, w = halfAt(S, mx);
    [1, -1].forEach(function (s) { MR.box("mirror", mx - 6, mx + 6, 8, 8, mz, mz + 10, 0, 0, s * (w + 6)).forEach(function (f) { F.push(f); }); });
  }
  (S.boxes || []).forEach(function (b) { MR.box(b[0], b[1], b[2], b[3], b[4], b[5], b[6], b[7], b[8], b[9]).forEach(function (f) { F.push(f); }); });
  return F;
}

function colour(S, C) {
  const P = C.paint, dk = function (t) { return C.iron + (t >= 3 ? 2 : (t >= 1 ? 1 : 0)); };
  const paint = function (t) { return P + t; };
  const glass = function (t, p) {
    /* the sky in the upper part of the pane, a glint slanting across it */
    const zd = line(S.deck, p[0]), zr = line(S.roof, p[0]), u = zr > zd + 1 ? (p[2] - zd) / (zr - zd) : 1;
    let g = t >= 2 ? 1 : 0;
    if (u > 0.5) g++;
    const st = (((p[0] * 0.8 + p[2] * 1.3 + p[1] * 0.9) % 110) + 110) % 110;
    if (st < 13) g++;
    return C.glass + Math.min(3, g);
  };
  const inBand = function (z, b) { return b && z >= b[0] && z <= b[1]; };
  return function (mat, tone, p) {
    const x = p[0], y = Math.abs(p[1]), z = p[2];
    if (mat === "paint") return paint(tone);
    if (mat === "under") return C.iron;
    if (mat === "tread") return C.tyre + (tone >= 3 ? 1 : 0);
    if (mat === "wheel") {
      let best = S.wheels[0];
      S.wheels.forEach(function (w) { if (Math.abs(x - w[0]) < Math.abs(x - best[0])) best = w; });
      const rho = Math.hypot(x - best[0], z - best[1]) / best[1];
      if (rho > 0.64) return C.tyre + (tone >= 2 && rho < 0.9 ? 1 : 0);
      if (rho < 0.2) return C.iron + 2;
      /* five spokes */
      const a = ((Math.atan2(z - best[1], x - best[0]) / (2 * Math.PI) * 5) % 1 + 1) % 1;
      return rho < 0.52 && a > 0.72 ? C.iron + 1 : C.chrome + (tone >= 2 ? 1 : 0);
    }
    if (mat === "mirror") return z > line(S.deck, x) + 11 ? paint(Math.min(3, tone + 1)) : paint(tone);
    if (mat === "glass") return glass(tone, p);
    if (mat === "tyre") return C.tyre + (tone >= 2 ? 1 : 0);
    if (mat === "dark") return dk(tone);
    if (mat === "chrome") return C.chrome + (tone >= 2 ? 1 : 0);
    if (mat === "lamp") return C.lamp;
    if (mat === "amber") return C.amber;
    if (mat === "tail") return C.tail;
    /* the cabin */
    if (mat === "rail") return paint(tone);
    if (mat === "roof") return S.panel && x < S.rear + 8 && y < 1.8 ? paint(Math.max(0, tone - 2)) : paint(tone);
    if (mat === "screen") {
      /* the rear doors of a van are metal with a join down the middle */
      if (S.panel && x < S.panel[1]) return y < 1.6 ? paint(Math.max(0, tone - 2)) : paint(tone);
      return glass(tone, p);
    }
    if (mat === "window") {
      const zd = line(S.deck, x), zr = line(S.roof, x);
      if (S.panel && x >= S.panel[0] && x <= S.panel[1]) return paint(tone);
      if (zr - zd < 16 || z > zr - 7 || z < zd + 2) return paint(tone);
      for (let k = 0; k < (S.pillars || []).length; k++) if (x >= S.pillars[k][0] && x <= S.pillars[k][1]) return paint(tone);
      return glass(tone, p);
    }
    /* the hull: what is painted on it */
    const hullSide = mat === "side" || mat === "sill" || mat === "shoulder" || mat === "end" || mat === "deck";
    if (hullSide) {
      /* wheel arches */
      if (mat !== "end" && mat !== "deck") for (let k = 0; k < S.wheels.length; k++) {
        const w = S.wheels[k], d = Math.hypot(x - w[0], z - w[1]);
        if (d < w[1] + 7) return C.iron;
      }
      const nose = x > S.front - (S.noseDepth || 26), tail = x < S.rear + (S.tailDepth || 9);
      if (nose) {
        if (inBand(z, S.lampZ) && y > S.half * 0.46) return y > S.half * 0.86 ? C.amber : C.lamp;
        if (inBand(z, S.grilleZ) && y < S.half * 0.4) return dk(tone);
        if (x > S.front - 3 && inBand(z, S.plateZ) && y < 25) return C.plateF;
        if (z < (S.noseDark || 0)) return y < S.half * 0.62 || z < S.noseDark - 10 ? dk(tone) : paint(tone);
      }
      if (tail) {
        const ty = S.half * (S.tailY || 50) / 100;
        if (inBand(z, S.tailZ) && (S.tailWide || y > ty)) {
          /* a cluster: a clear lamp inboard, red, amber at the corner */
          const f = S.tailWide ? 0.5 : (y - ty) / (S.half - ty), low = z < (S.tailZ[0] + S.tailZ[1]) / 2;
          return f > 0.7 && !low ? C.amber : (f < 0.26 && low ? C.lamp : C.tail);
        }
        if (inBand(z, S.plateR || S.plateZ) && y < 27) return C.plateR;
        if (z < (S.tailDark || 0)) return dk(tone);
      }
      if (mat === "sill") return dk(tone);
      if (mat === "side") for (let k = 0; k < (S.doors || []).length; k++) if (Math.abs(x - S.doors[k]) < 1.4 && z > S.sill + 12) return paint(Math.max(0, tone - 1));
      return paint(tone);
    }
    throw new Error("car-model: no colour for " + mat);
  };
}

module.exports = { faces: faces, colour: colour, line: line, halfAt: halfAt };
