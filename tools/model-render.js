/* A small software renderer for the build tools: a low-poly model in, an indexed sprite out.

   It began as the jet's renderer in tools/build-tax-patrol.js and is the same method: every
   face is drawn `ss` times larger into a depth buffer, then each pixel takes the colour most
   of its sub-pixels have, if enough of them are covered. That gives clean edges, no
   stair-steps, and nothing thin is lost. Floats are used here freely; what comes out is a
   grid of palette indices.

   The model: faces = [{ mat, v: [[x, y, z], ...] }], three or four points each, x forward,
   y right, z up, in the model's own units.

   render(faces, opts) -> { w, h, ax, ay, data, pts }
     yaw        the model turned about z, radians; 0 is seen from directly behind, positive
                turns its nose to the right
     elev       how far above the camera looks down from, radians
     scale      pixels a model unit
     persp      the camera's distance in model units for perspective, or 0 for none
     ss         the supersample factor (4)
     cover      the share of a pixel's sub-pixels that must be covered (0.4)
     size       the working canvas, pixels a side (it is trimmed afterwards)
     light      the direction to the light in view space [right, up, toward the camera]
     tones      lambert thresholds, dark to light: tone 0 below the first, and so on
     colour     function (mat, tone, modelPoint) -> palette index (0 leaves a hole)
     outline    a palette index to draw a one pixel outline in, or 0 for none
     points     { name: [x, y, z] } to project too; they come back in pts as offsets from
                the anchor, in the order given
   The anchor (ax, ay) is where the model's origin lands. */
"use strict";

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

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

function render(faces, o) {
  const SS = o.ss || 4, S = o.size || 128, B = S * SS, sc = o.scale * SS;
  const big = new Uint8Array(B * B), zb = new Float32Array(B * B).fill(1e9), cx = B / 2, cy = B / 2;
  const ce = Math.cos(o.elev || 0), se = Math.sin(o.elev || 0), cyw = Math.cos(o.yaw || 0), syw = Math.sin(o.yaw || 0), D = o.persp || 0;
  const tones = o.tones || [0.12, 0.55];
  /* model to view: turn about z, then right, up and depth as the camera sees them */
  function view(v) {
    const x = v[0] * cyw - v[1] * syw, y = v[0] * syw + v[1] * cyw, z = v[2];
    return [y, z * ce + x * se, x * ce - z * se];
  }
  function proj(w) { const f = D ? D / (D + w[2]) : 1; return [cx + w[0] * sc * f, cy - w[1] * sc * f, w[2]]; }
  const toLight = norm(o.light || [-0.45, 0.7, -0.55]);
  faces.forEach(function (f) {
    const w = f.v.map(view);
    const tris = w.length === 4 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 2]];
    tris.forEach(function (t) {
      const a = w[t[0]], b = w[t[1]], d = w[t[2]];
      let n = norm(cross(sub(b, a), sub(d, a)));
      if (n[2] > 0) n = [-n[0], -n[1], -n[2]];           // face the camera, which looks along +depth
      const lam = dot(n, toLight);
      let tone = 0;
      while (tone < tones.length && lam > tones[tone]) tone++;
      const pa = proj(a), pb = proj(b), pd = proj(d);
      const oa = f.v[t[0]], ob = f.v[t[1]], od = f.v[t[2]];
      raster(pa, pb, pd, B, function (x, y, l0, l1, l2) {
        const z = pa[2] * l0 + pb[2] * l1 + pd[2] * l2, i = y * B + x;
        if (z >= zb[i]) return;
        const op = [oa[0] * l0 + ob[0] * l1 + od[0] * l2, oa[1] * l0 + ob[1] * l1 + od[1] * l2, oa[2] * l0 + ob[2] * l1 + od[2] * l2];
        const col = o.colour(f.mat, tone, op);
        if (!col) return;
        zb[i] = z; big[i] = col;
      });
    });
  });
  const c = { w: S, h: S, data: new Uint8Array(S * S) }, cnt = new Uint16Array(256), need = Math.ceil(SS * SS * (o.cover || 0.4));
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
  if (o.outline) outline(c, o.outline);
  const org = proj(view([0, 0, 0])), out = finish(c, org[0] / SS, org[1] / SS);
  if (o.points) {
    out.pts = [];
    Object.keys(o.points).forEach(function (k) {
      const p = proj(view(o.points[k]));
      out.pts.push(Math.round((p[0] - org[0]) / SS), Math.round((p[1] - org[1]) / SS));
    });
  }
  return out;
}

/* a box that may narrow toward its top: the bottom rectangle x0..x1 by -yb..yb at z0, the top
   rectangle inset by fi at the front and ri at the rear and yt wide at z1. Six faces; mats is
   one material or { top, side, front, rear, bottom }. cy moves it sideways. */
function box(mats, x0, x1, yb, yt, z0, z1, fi, ri, cy) {
  const m = typeof mats === "string" ? { top: mats, side: mats, front: mats, rear: mats, bottom: mats } : mats;
  const c = cy || 0, a0 = x0 + (ri || 0), a1 = x1 - (fi || 0);
  const b = [[x0, c - yb, z0], [x1, c - yb, z0], [x1, c + yb, z0], [x0, c + yb, z0]];
  const t = [[a0, c - yt, z1], [a1, c - yt, z1], [a1, c + yt, z1], [a0, c + yt, z1]];
  const F = [];
  F.push({ mat: m.top || m.side, v: [t[0], t[1], t[2], t[3]] });
  if (m.bottom) F.push({ mat: m.bottom, v: [b[3], b[2], b[1], b[0]] });
  F.push({ mat: m.side, v: [b[0], b[1], t[1], t[0]] });
  F.push({ mat: m.side, v: [b[2], b[3], t[3], t[2]] });
  F.push({ mat: m.front || m.side, v: [b[1], b[2], t[2], t[1]] });
  F.push({ mat: m.rear || m.side, v: [b[3], b[0], t[0], t[3]] });
  return F;
}

module.exports = { render: render, box: box, finish: finish, outline: outline, raster: raster, norm: norm, cross: cross, sub: sub, dot: dot };
