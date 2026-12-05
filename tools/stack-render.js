/* Sprite stacking for the build tools: an object drawn as a pile of flat slices, each a little
   plan of it seen from above, the ground slice first. Draw the slices bottom to top, each turned
   the same way, squashed by the camera's pitch and lifted a step, and the pile reads as a solid
   thing that can be seen from any side without anybody modelling it.

   The console does not turn slices while it plays: a slice turned is a test for every pixel of
   every slice, and the street view has dozens of things in it. So the piles are baked here, as
   the technique's own notes advise for crowds, into plain sprites at each heading and size.
   A pile of slices squashed by sin(elevation) and spaced by cos(elevation) is the object's
   voxels seen from that elevation, so the bake hands each voxel's outer faces to
   tools/model-render.js, which draws 4x and reduces: clean edges, a lit side and a dark side,
   and an outline traced round the finished sprite, never round a slice.

   A stack: {
     vox      voxels a tile (a tile is four metres), so the size of one
     key      { character: material } for the rows below; "." is always empty
     layers   bottom first, each [count, row, row, ...]: the slice count times; its rows are the
              plan from the object's back (first) to its front (last), left to right as seen
              from above with the front toward you; a number after a row repeats that row to
              that many. Layers may differ in size and are centred on the object's axis, so every
              layer's width must be odd or every one even, and the same for the depth.
   }

   parse(stack, fail)  -> { w, d, h, vox, mats: [names], grid: Uint8Array (0 empty, else 1 + mat), slices }
   faces(parsed)       -> the faces model-render takes, in voxels, the origin under the centre
   render(parsed, o)   -> a sprite; o: yaw (radians), elev, px (pixels a tile), colour, outline */
"use strict";

const MR = require("./model-render.js");

function parse(stack, fail) {
  const slices = [], mats = [], matId = {};
  stack.layers.forEach(function (L, li) {
    const rows = [];
    for (let k = 1; k < L.length; k++) {
      if (typeof L[k] === "number") { if (!rows.length) fail(stack.name + ": layer " + li + " repeats a row it has not got"); for (let r = 1; r < L[k]; r++) rows.push(rows[rows.length - 1]); }
      else rows.push(L[k]);
    }
    if (!rows.length || !(L[0] >= 1)) fail(stack.name + ": layer " + li + " is empty");
    rows.forEach(function (r, k) { if (r.length !== rows[0].length) fail(stack.name + ": layer " + li + ", row " + k + " is " + r.length + " wide, the first is " + rows[0].length); });
    for (let n = 0; n < L[0]; n++) slices.push(rows);
  });
  let w = 0, d = 0;
  slices.forEach(function (s) { w = Math.max(w, s[0].length); d = Math.max(d, s.length); });
  slices.forEach(function (s, z) {
    if (((w - s[0].length) & 1) || ((d - s.length) & 1)) fail(stack.name + ": slice " + z + " is " + s[0].length + " by " + s.length + " and cannot be centred on " + w + " by " + d);
  });
  const h = slices.length, grid = new Uint8Array(w * d * h);
  slices.forEach(function (s, z) {
    const ox = (w - s[0].length) >> 1, oy = (d - s.length) >> 1;
    s.forEach(function (row, r) {
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        const m = stack.key[ch];
        if (!m) fail(stack.name + ": slice " + z + " uses " + JSON.stringify(ch) + ", which its key does not name");
        if (matId[m] === undefined) { matId[m] = mats.length; mats.push(m); }
        grid[(z * d + r + oy) * w + c + ox] = 1 + matId[m];
      }
    });
  });
  return { name: stack.name, w: w, d: d, h: h, vox: stack.vox, mats: mats, grid: grid, slices: slices, key: stack.key };
}

/* every voxel face that has nothing against it. x is forward (toward the last row), y is to the
   object's right (the first column, seen from above with the front toward you), z is up. */
function faces(P) {
  const w = P.w, d = P.d, h = P.h, g = P.grid, out = [];
  const at = function (c, r, z) { return c < 0 || r < 0 || z < 0 || c >= w || r >= d || z >= h ? 0 : g[(z * d + r) * w + c]; };
  for (let z = 0; z < h; z++) for (let r = 0; r < d; r++) for (let c = 0; c < w; c++) {
    const v = at(c, r, z);
    if (!v) continue;
    const mat = P.mats[v - 1], x0 = r - d / 2, x1 = x0 + 1, y1 = w / 2 - c, y0 = y1 - 1, z0 = z, z1 = z + 1;
    if (!at(c, r, z + 1)) out.push({ mat: mat, v: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]] });
    if (!at(c, r, z - 1) && z > 0) out.push({ mat: mat, v: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]] });
    if (!at(c, r + 1, z)) out.push({ mat: mat, v: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]] });
    if (!at(c, r - 1, z)) out.push({ mat: mat, v: [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]] });
    if (!at(c - 1, r, z)) out.push({ mat: mat, v: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]] });
    if (!at(c + 1, r, z)) out.push({ mat: mat, v: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]] });
  }
  return out;
}

function render(P, o) {
  if (!P.faces) P.faces = faces(P);
  const sc = o.px / P.vox, reach = Math.hypot(P.w, P.d) + P.h;
  return MR.render(P.faces, {
    yaw: o.yaw || 0, elev: o.elev || 0, scale: sc, persp: 0, ss: o.ss || 4, cover: o.cover || 0.4,
    size: Math.ceil(reach * sc) + 8, colour: o.colour, outline: o.outline || 0,
    tones: o.tones || [-0.2, 0.3, 0.7], light: o.light || [-0.5, 0.8, -0.3]
  });
}

module.exports = { parse: parse, faces: faces, render: render };
