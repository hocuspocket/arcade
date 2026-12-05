#!/usr/bin/env node
/* Red Tape's paintings for the console's SD card.

     node tools/red-tape-card.js            write firmware/sdcard/hocus/red-tape/story/
     python3 tools/sd-sync.py               then put them on the card

   Every painting games/red-tape/story.js lists (the story panels, made by
   tools/story_art.py) and the victory pose become one file each,
   <key>.tp and hero-win.tp:

     "TORP", u16 width, u16 height, u8 colours, u8 transparent (0 or 1),
     then the colours as RGB, then one byte per pixel, row by row.

   With transparent 1, index 0 is see-through and is not a colour (its RGB
   is written as zeros). The cartridge reads a file the first time it is
   shown and draws the level's own backdrop where the card lacks one, as the
   JavaScript does until its paintings load. The host build has no card, so
   tools/host-replay-red-tape.js always holds the stand-ins. */
"use strict";
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.join(__dirname, "..");
const GAME = path.join(ROOT, "games", "red-tape");
const OUT = path.join(ROOT, "firmware", "sdcard", "hocus", "red-tape", "story");
const MAX_COLOURS = 64;          /* the cartridge lends a painting 64 palette entries at most */

function fail(msg) { console.error("red-tape-card: " + msg); process.exit(1); }

/* an 8-bit RGB or RGBA PNG, not interlaced, as RGBA */
function decodePNG(file) {
  const buf = fs.readFileSync(file), what = path.relative(ROOT, file);
  if (buf.readUInt32BE(0) !== 0x89504e47) fail(what + " is not a PNG");
  let p = 8, w = 0, h = 0, depth = 0, type = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), t = buf.toString("ascii", p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; if (d[12]) fail(what + " is interlaced"); }
    else if (t === "IDAT") idat.push(d);
    else if (t === "IEND") break;
    p += 12 + len;
  }
  if (depth !== 8 || (type !== 2 && type !== 6)) fail(what + " must be 8-bit RGB or RGBA (type " + type + ", depth " + depth + ")");
  const bpp = type === 6 ? 4 : 3, stride = w * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idat)), out = new Uint8Array(w * h * 4);
  let prev = new Uint8Array(stride), cur = new Uint8Array(stride), q = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++];
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0, v = raw[q++];
      let r;
      if (f === 0) r = v; else if (f === 1) r = v + a; else if (f === 2) r = v + b; else if (f === 3) r = v + ((a + b) >> 1);
      else { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); r = v + (pa <= pb && pa <= pc ? a : (pb <= pc ? b : c)); }
      cur[x] = r & 255;
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      out[o] = cur[x * bpp]; out[o + 1] = cur[x * bpp + 1]; out[o + 2] = cur[x * bpp + 2];
      out[o + 3] = bpp === 4 ? cur[x * bpp + 3] : 255;
    }
    const t = prev; prev = cur; cur = t;
  }
  return { w: w, h: h, rgba: out, what: what };
}

/* the image as indices into its own colours; alpha below 128 is see-through */
function indexed(img, keyed) {
  const cols = [], at = new Map(), px = new Uint8Array(img.w * img.h);
  if (keyed) cols.push(0);
  for (let i = 0; i < px.length; i++) {
    const o = i * 4;
    if (img.rgba[o + 3] < 128) {
      if (!keyed) fail(img.what + " has see-through pixels; a panel must be opaque");
      px[i] = 0; continue;
    }
    const c = (img.rgba[o] << 16) | (img.rgba[o + 1] << 8) | img.rgba[o + 2];
    let k = at.get(c);
    if (k === undefined) { k = cols.length; cols.push(c); at.set(c, k); }
    px[i] = k;
  }
  if (cols.length > MAX_COLOURS) fail(img.what + " has " + cols.length + " colours, more than " + MAX_COLOURS + "; run tools/story_art.py");
  return { cols: cols, px: px };
}

function write(name, img, keyed) {
  const ix = indexed(img, keyed), n = ix.cols.length;
  const head = Buffer.alloc(10);
  head.write("TORP", 0, "ascii");
  head.writeUInt16LE(img.w, 4); head.writeUInt16LE(img.h, 6);
  head[8] = n; head[9] = keyed ? 1 : 0;
  const pal = Buffer.alloc(n * 3);
  ix.cols.forEach(function (c, i) { pal[i * 3] = c >> 16; pal[i * 3 + 1] = (c >> 8) & 255; pal[i * 3 + 2] = c & 255; });
  const file = path.join(OUT, name + ".tp");
  fs.writeFileSync(file, Buffer.concat([head, pal, Buffer.from(ix.px)]));
  return { name: name, w: img.w, h: img.h, n: keyed ? n - 1 : n, bytes: 10 + pal.length + ix.px.length };
}

const manifest = fs.readFileSync(path.join(GAME, "story.js"), "utf8");
const m = /RED_TAPE_ART\s*=\s*(\{[\s\S]*?\});/.exec(manifest);
if (!m) fail("games/red-tape/story.js has no RED_TAPE_ART");
const art = JSON.parse(m[1]);
fs.mkdirSync(OUT, { recursive: true });
const made = [];
(art.panels || []).forEach(function (key) {
  const img = decodePNG(path.join(GAME, "img", "story", key + ".png"));
  if (img.w < 320 || img.h < 176) fail(img.what + " is " + img.w + " x " + img.h + ", smaller than the 320 x 176 band");
  made.push(write(key, img, false));
});
if (art.heroWin) made.push(write("hero-win", decodePNG(path.join(GAME, "img", "hero-win.png")), true));
let total = 0;
made.forEach(function (f) { total += f.bytes; console.log("   " + f.name + ".tp: " + f.w + " x " + f.h + ", " + f.n + " colours, " + f.bytes + " bytes"); });
console.log("   " + made.length + " paintings in " + path.relative(ROOT, OUT) + ", " + total + " bytes (put them on the card with python3 tools/sd-sync.py)");
