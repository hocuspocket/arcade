// Sprite sheet for cartridge 08.
//
//   node tools/sheet-goal-seek.js
//
// Renders Goal Seek's sprites out of games/goal-seek/assets.js to
// tools/sheet-goal-seek.png at 4x: every body pose with a head on it in Hocus's
// kit, the wide poses, every head style in its three views, one assembled player per
// team in its home kit, and the named sprites. It reads the generated file, so what
// it shows is exactly what the cartridge blits, the kit remap included.
//
// No browser and no dependency: the PNG is written straight out with zlib.

"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const A = require("../games/goal-seek/assets.js");

const SC = 4, CELL = 30, PAD = 2;
const OUT = path.join(__dirname, "sheet-goal-seek.png");

const CRC = (function () {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); t[n] = c; }
  return t;
})();
function crc32(buf) { let c = -1; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
function writePng(file, w, h, rgb) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}

/* an indexed canvas in sheet pixels, scaled up at the end */
const COLS = 20, ROWS = 12;
const W = COLS * CELL, H = ROWS * CELL;
const FB = new Uint8Array(W * H);
const BG0 = 1, BG1 = A.ui.panelHi;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) FB[y * W + x] = (((x >> 3) + (y >> 3)) & 1) ? A.ui.panel : BG0;
void BG1;
function blit(s, x, y, flip, remap) {
  const ax = flip ? s.w - 1 - s.ax : s.ax;
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const v = s.data[j * s.w + (flip ? s.w - 1 - i : i)];
    if (!v) continue;
    const px = x - ax + i, py = y - s.ay + j;
    if (px >= 0 && py >= 0 && px < W && py < H) FB[py * W + px] = remap ? remap[v] : v;
  }
}
function kitMap(team, side, keeper, skin, hair) {
  const m = new Uint8Array(256);
  for (let i = 0; i < 256; i++) m[i] = i;
  const kb = A.kitBase + team * 12 + side * 6;
  const P = A.ph;
  m[P.shirtHi] = kb; m[P.shirt] = kb + 1; m[P.shirtLo] = kb + 2; m[P.shorts] = kb + 3; m[P.shortsLo] = kb + 4; m[P.socks] = kb + 5;
  if (keeper >= 0) { const g = A.gkBase + keeper * 3; m[P.shirtHi] = g; m[P.shirt] = g + 1; m[P.shirtLo] = g + 2; }
  const sb = A.skinBase + skin * 3; m[P.skinHi] = sb; m[P.skin] = sb + 1; m[P.skinLo] = sb + 2;
  const hb = A.hairBase + hair * 2; m[P.hair] = hb; m[P.hairLo] = hb + 1;
  return m;
}
function figure(frame, head, view, x, y, flip, remap) {
  const b = A.sprites.body[frame];
  blit(b, x, y, flip, remap);
  const v = b.hv >= 0 ? b.hv : view;
  const hs = A.sprites.heads[head][v];
  const dx = b.nx - b.ax;
  blit(hs, x + (flip ? -dx : dx), y + (b.ny - b.ay), flip && v === 0, remap);
}
function cell(c, r) { return [c * CELL + (CELL >> 1), r * CELL + CELL - 4]; }

const alp = kitMap(0, 0, -1, 0, 1);
/* row 0: every body pose with Sam's head; row 1 the same flipped */
A.sprites.bodyNames.forEach(function (n, i) {
  const p = cell(i, 0); figure(i, 1, 0, p[0], p[1], false, alp);
  const q = cell(i, 1); figure(i, 1, 0, q[0], q[1], true, alp);
});
/* row 2: wide poses, both ways */
A.sprites.wide.forEach(function (s, i) {
  const p = cell(i * 2, 2); blit(s, p[0] + 4, p[1], false, alp);
  const q = cell(i * 2 + 1, 2); blit(s, q[0] + 8, q[1], true, alp);
});
/* rows 3 and 4: heads, three views each */
A.sprites.heads.forEach(function (st, i) {
  for (let v = 0; v < 3; v++) {
    const c = (i * 3 + v) % COLS, r = 3 + (((i * 3 + v) / COLS) | 0);
    const p = cell(c, r); blit(st[v], p[0], p[1] - 6, false, alp);
  }
});
/* row 5: one player per team, home kit, then away; row 6 the keepers with their first kit */
A.players.forEach(function (sq, t) {
  const pl = sq[sq.length > 6 ? 0 : 4];
  const p = cell(t * 2, 5); figure(1, pl.head, 0, p[0], p[1], false, kitMap(t, 0, -1, pl.skin, pl.hair));
  const q = cell(t * 2 + 1, 5); figure(3, pl.head, 1, q[0], q[1], false, kitMap(t, 1, -1, pl.skin, pl.hair));
  const gk = sq.filter(function (x) { return x.pos === 0; })[0];
  const g = cell(t * 2, 6); figure(A.sprites.bodyNames.indexOf("gkReady"), gk.head, 1, g[0], g[1], false, kitMap(t, 0, A.clash[(t * A.teams.length + (t ? 0 : 1)) * 3 + (t ? 1 : 2)], gk.skin, gk.hair));
});
/* rows 7 on: named sprites */
let c = 0, r = 7;
Object.keys(A.sprites).forEach(function (k) {
  if (["body", "wide", "heads", "bodyNames", "wideNames"].indexOf(k) >= 0) return;
  A.sprites[k].forEach(function (s) {
    const wide = s.w > CELL - 4 ? 2 : 1;
    if (c + wide > COLS) { c = 0; r++; }
    const p = cell(c, r);
    blit(s, p[0] + (wide > 1 ? CELL >> 1 : 0), p[1] - 2, false, null);
    c += wide;
  });
});

const rgb = Buffer.alloc(W * SC * H * SC * 3);
for (let y = 0; y < H * SC; y++) for (let x = 0; x < W * SC; x++) {
  const v = FB[((y / SC) | 0) * W + ((x / SC) | 0)], o = (y * W * SC + x) * 3;
  rgb[o] = A.palette[v * 3]; rgb[o + 1] = A.palette[v * 3 + 1]; rgb[o + 2] = A.palette[v * 3 + 2];
}
writePng(OUT, W * SC, H * SC, rgb);
console.log("sheet-goal-seek: wrote " + path.relative(process.cwd(), OUT) + " (" + W * SC + " x " + H * SC + ")");
void PAD;
