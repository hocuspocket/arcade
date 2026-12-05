// A software canvas for tools/sim-red-tape.js: the slice of the 2D context that
// cartridge 01 uses (fillRect with CSS colours, clearRect, drawImage between canvases,
// getImageData, globalAlpha, translate and a mirror scale, a rectangle clip, one filled
// triangle), on RGBA bytes, so the cartridge runs under node with no browser.
//
// Every canvas also keeps a mask byte a pixel. It is set where the pixel's colour came
// through an alpha operation that the console cannot do as a blit: an rgba() fill or a
// fill under globalAlpha on the screen, or a semi-transparent pixel of an offscreen
// canvas landing on it. A blend baked into an offscreen canvas over an opaque pixel is
// not masked: the background layers are built once per level, so the port carries those
// colours exactly. The replay holds unmasked pixels to the C exactly and reports the rest.
//
// Blending is source-over on straight (not premultiplied) bytes with the alpha rounded to
// 8 bits; Chrome's own rounding differs by a unit here and there, which only matters to
// pixels this canvas masks anyway.

"use strict";

const COLOURS = new Map();
function parseColour(s) {
  let c = COLOURS.get(s);
  if (c) return c;
  let m = /^#([0-9a-fA-F]{6})$/.exec(s);
  if (m) {
    const v = parseInt(m[1], 16);
    c = { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255, a: 1 };
  } else if ((m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)$/.exec(s))) {
    c = { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : parseFloat(m[4]) };
  } else throw new Error("sim canvas: colour " + JSON.stringify(s) + " is not one this canvas parses");
  COLOURS.set(s, c);
  return c;
}

/* Straight-alpha source-over of one colour channel set, everything in bytes. Over an
   opaque pixel it is round((s * a + d * (255 - a)) / 255); C can do the same in ints. */
const DIV255 = new Uint8Array(255 * 255 + 128);   // DIV255[v] = floor(v / 255)
for (let v = 0; v < DIV255.length; v++) DIV255[v] = Math.floor(v / 255);
function blendInto(d, i, r, g, b, a8) {
  const dA = d[i + 3];
  if (dA === 255) {
    const na = 255 - a8;
    d[i] = DIV255[r * a8 + d[i] * na + 127];
    d[i + 1] = DIV255[g * a8 + d[i + 1] * na + 127];
    d[i + 2] = DIV255[b * a8 + d[i + 2] * na + 127];
    return;
  }
  const ao = a8 * 255 + dA * (255 - a8);   // out alpha times 255
  if (ao === 0) return;
  const k = dA * (255 - a8);
  d[i] = Math.floor((2 * (r * a8 * 255 + d[i] * k) + ao) / (2 * ao));
  d[i + 1] = Math.floor((2 * (g * a8 * 255 + d[i + 1] * k) + ao) / (2 * ao));
  d[i + 2] = Math.floor((2 * (b * a8 * 255 + d[i + 2] * k) + ao) / (2 * ao));
  d[i + 3] = Math.floor((ao + 127) / 255);
}

/* The mask byte names the alpha effect a pixel came through, so a report can say which
   effect differs: 0 is none, then one id per colour and 8-bit alpha, in the order met. */
const EFFECTS = [null], EFFECT_ID = new Map();
function effectId(r, g, b, a8) {
  const k = r + "," + g + "," + b + "," + a8;
  let id = EFFECT_ID.get(k);
  if (id === undefined) { id = EFFECTS.length < 255 ? EFFECTS.length : 255; if (id < 255) EFFECTS.push({ rgb: [r, g, b], a8: a8 }); EFFECT_ID.set(k, id); }
  return id;
}

class Canvas {
  constructor(w, h, screen) {
    this.screen = !!screen;   // the console's screen: opaque, black at launch
    this._w = 0; this._h = 0; this._ctx = null;
    this.stats = { fractional: 0 };
    this.resize(w || 0, h || 0);
  }
  resize(w, h) {
    this._w = w | 0; this._h = h | 0;
    this.data = new Uint8ClampedArray(this._w * this._h * 4);
    this.u32 = new Uint32Array(this.data.buffer);   // little endian: R in the low byte
    this.mask = new Uint8Array(this._w * this._h);
    if (this.screen) for (let i = 3; i < this.data.length; i += 4) this.data[i] = 255;
  }
  get width() { return this._w; }
  set width(v) { this.resize(v, this._h); }
  get height() { return this._h; }
  set height(v) { this.resize(this._w, v); }
  getContext() { return this._ctx || (this._ctx = new Context(this)); }
}

class Context {
  constructor(cv) {
    this.canvas = cv;
    this.fillStyle = "#000000";
    this.globalAlpha = 1;
    this.imageSmoothingEnabled = false;
    this.a = 1; this.d = 1; this.e = 0; this.f = 0;   // x scale, y scale, translation
    this.clipR = null;
    this.stack = [];
    this.path = [];
  }
  save() { this.stack.push([this.fillStyle, this.globalAlpha, this.a, this.d, this.e, this.f, this.clipR]); }
  restore() {
    const s = this.stack.pop(); if (!s) return;
    this.fillStyle = s[0]; this.globalAlpha = s[1]; this.a = s[2]; this.d = s[3]; this.e = s[4]; this.f = s[5]; this.clipR = s[6];
  }
  translate(x, y) { this.e += this.a * x; this.f += this.d * y; }
  scale(x, y) { this.a *= x; this.d *= y; }

  /* the device rectangle a user rectangle covers, by pixel centres, clipped */
  _rect(x, y, w, h) {
    if (w < 0) { x += w; w = -w; }
    if (h < 0) { y += h; h = -h; }
    let X0, X1;
    if (this.a > 0) { X0 = this.e + x; X1 = X0 + w; } else { X1 = this.e - x; X0 = X1 - w; }
    const Y0 = this.f + y, Y1 = Y0 + h;
    if (X0 !== Math.floor(X0) || X1 !== Math.floor(X1) || Y0 !== Math.floor(Y0) || Y1 !== Math.floor(Y1)) this.canvas.stats.fractional++;
    let x0 = Math.ceil(X0 - 0.5), x1 = Math.ceil(X1 - 0.5), y0 = Math.ceil(Y0 - 0.5), y1 = Math.ceil(Y1 - 0.5);
    const c = this.clipR;
    const cx0 = c ? c[0] : 0, cy0 = c ? c[1] : 0, cx1 = c ? c[2] : this.canvas.width, cy1 = c ? c[3] : this.canvas.height;
    if (x0 < cx0) x0 = cx0; if (y0 < cy0) y0 = cy0;
    if (x1 > cx1) x1 = cx1; if (y1 > cy1) y1 = cy1;
    if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0;
    if (x1 > this.canvas.width) x1 = this.canvas.width; if (y1 > this.canvas.height) y1 = this.canvas.height;
    /* a rectangle wholly off one edge covers nothing (an empty span, never a negative end that a
       typed array's fill would count from the far end of the screen) */
    if (x1 < x0) x1 = x0; if (y1 < y0) y1 = y0;
    return [x0, y0, x1, y1];
  }
  _span(y, x0, x1, col, a8) {
    const cv = this.canvas, d = cv.data, m = cv.mask, W = cv.width;
    if (a8 >= 255) {
      if (col.u32 === undefined) col.u32 = ((255 << 24) | (col.b << 16) | (col.g << 8) | col.r) >>> 0;
      cv.u32.fill(col.u32, y * W + x0, y * W + x1);
      m.fill(0, y * W + x0, y * W + x1);
      return;
    }
    for (let x = x0; x < x1; x++) {
      const p = y * W + x, i = p * 4;
      if (a8 >= 255) { d[i] = col.r; d[i + 1] = col.g; d[i + 2] = col.b; d[i + 3] = 255; m[p] = 0; continue; }
      const wasOpaque = d[i + 3] === 255 && m[p] === 0;
      blendInto(d, i, col.r, col.g, col.b, a8);
      m[p] = cv.screen || !wasOpaque ? (col.eid8 === a8 ? col.eid : (col.eid8 = a8, col.eid = effectId(col.r, col.g, col.b, a8))) : 0;
      if (cv.hist) { const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; cv.hist.set(k, (cv.hist.get(k) || 0) + 1); }
    }
  }
  fillRect(x, y, w, h) {
    const col = parseColour(this.fillStyle);
    const a8 = Math.round(col.a * this.globalAlpha * 255);
    if (a8 <= 0) return;
    const r = this._rect(x, y, w, h);
    if (this.canvas.seen && a8 >= 255 && r[2] > r[0] && r[3] > r[1]) this.canvas.seen.add((col.r << 16) | (col.g << 8) | col.b);
    for (let yy = r[1]; yy < r[3]; yy++) this._span(yy, r[0], r[2], col, a8);
  }
  clearRect(x, y, w, h) {
    const r = this._rect(x, y, w, h), cv = this.canvas, d = cv.data, W = cv.width;
    for (let yy = r[1]; yy < r[3]; yy++) for (let xx = r[0]; xx < r[2]; xx++) {
      const p = yy * W + xx, i = p * 4;
      d[i] = d[i + 1] = d[i + 2] = 0; d[i + 3] = cv.screen ? 255 : 0; cv.mask[p] = 0;
    }
  }
  getImageData(x, y, w, h) {
    const cv = this.canvas, out = new Uint8ClampedArray(w * h * 4);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const sx = x + i, sy = y + j;
      if (sx < 0 || sy < 0 || sx >= cv.width || sy >= cv.height) continue;
      const s = (sy * cv.width + sx) * 4, o = (j * w + i) * 4;
      out[o] = cv.data[s]; out[o + 1] = cv.data[s + 1]; out[o + 2] = cv.data[s + 2]; out[o + 3] = cv.data[s + 3];
    }
    return { width: w, height: h, data: out };
  }
  /* drawImage(img, dx, dy), (img, dx, dy, dw, dh) or (img, sx, sy, sw, sh, dx, dy, dw, dh);
     img is a Canvas or a decoded image ({ width, height, data }). Scaling is nearest
     neighbour by whole factors, which is all the cartridge asks for. */
  drawImage(img, a1, a2, a3, a4, a5, a6, a7, a8) {
    let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw, dh;
    if (arguments.length === 3) { dx = a1; dy = a2; dw = sw; dh = sh; }
    else if (arguments.length === 5) { dx = a1; dy = a2; dw = a3; dh = a4; }
    else { sx = a1; sy = a2; sw = a3; sh = a4; dx = a5; dy = a6; dw = a7; dh = a8; }
    if (dw <= 0 || dh <= 0 || sw <= 0 || sh <= 0) return;
    const r = this._rect(dx, dy, dw, dh);
    const cv = this.canvas, d = cv.data, m = cv.mask, W = cv.width, src = img.data, smask = img.mask || null, iw = img.width;
    const ga = this.globalAlpha;
    const X0 = this.a > 0 ? this.e + dx : this.e - dx - dw, Y0 = this.f + dy;
    if (sw === dw && sh === dh && ga === 1 && X0 === Math.floor(X0) && Y0 === Math.floor(Y0)) {
      /* the common case, a 1:1 copy: whole rows, opaque pixels as words */
      const su = img.u32 || new Uint32Array(src.buffer, src.byteOffset, src.length >> 2), du = cv.u32, flip = this.a < 0;
      for (let yy = r[1]; yy < r[3]; yy++) {
        const syy = sy + (yy - Y0);
        if (syy < 0 || syy >= img.height) continue;
        /* the columns whose source pixel exists */
        let xa = r[0], xb = r[2];
        if (!flip) { xa = Math.max(xa, X0 - sx); xb = Math.min(xb, X0 - sx + iw); }
        else { xa = Math.max(xa, X0 + sw - 1 + sx - (iw - 1)); xb = Math.min(xb, X0 + sw + sx); }
        const rowS = syy * iw, base = flip ? sx + sw - 1 + X0 : sx - X0;
        for (let xx = xa; xx < xb; xx++) {
          const sp = rowS + (flip ? base - xx : base + xx), w32 = su[sp], sa = w32 >>> 24;
          if (sa === 0) continue;
          const p = yy * W + xx;
          if (sa === 255) { du[p] = w32; m[p] = smask ? smask[sp] : 0; continue; }
          blendInto(d, p * 4, w32 & 255, (w32 >>> 8) & 255, (w32 >>> 16) & 255, sa);
          m[p] = smask && smask[sp] ? smask[sp] : effectId(w32 & 255, (w32 >>> 8) & 255, (w32 >>> 16) & 255, sa);
          if (cv.hist) { const k = (d[p * 4] << 16) | (d[p * 4 + 1] << 8) | d[p * 4 + 2]; cv.hist.set(k, (cv.hist.get(k) || 0) + 1); }
        }
      }
      return;
    }
    for (let yy = r[1]; yy < r[3]; yy++) {
      const syy = sy + Math.floor((yy - Y0) * sh / dh);
      if (syy < 0 || syy >= img.height) continue;
      for (let xx = r[0]; xx < r[2]; xx++) {
        let u = Math.floor((xx - X0) * sw / dw);
        if (this.a < 0) u = sw - 1 - u;
        const sxx = sx + u;
        if (sxx < 0 || sxx >= iw) continue;
        const s = (syy * iw + sxx) * 4, p = yy * W + xx, i = p * 4;
        const sa = Math.round(src[s + 3] * ga);
        if (sa <= 0) continue;
        if (sa >= 255) {
          d[i] = src[s]; d[i + 1] = src[s + 1]; d[i + 2] = src[s + 2]; d[i + 3] = 255;
          m[p] = smask ? smask[syy * iw + sxx] : 0;
          continue;
        }
        blendInto(d, i, src[s], src[s + 1], src[s + 2], sa);
        m[p] = smask && smask[syy * iw + sxx] ? smask[syy * iw + sxx] : effectId(src[s], src[s + 1], src[s + 2], sa);
      }
    }
  }
  beginPath() { this.path = []; }
  moveTo(x, y) { this.path.push([[this.a * x + this.e, this.d * y + this.f]]); }
  lineTo(x, y) { if (!this.path.length) this.moveTo(x, y); else this.path[this.path.length - 1].push([this.a * x + this.e, this.d * y + this.f]); }
  closePath() {}
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); }
  clip() {
    const p = this.path.length === 1 && this.path[0].length === 4 ? this.path[0] : null;
    if (!p) throw new Error("sim canvas: only a rectangle clip is supported");
    const xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; });
    let r = [Math.ceil(Math.min.apply(null, xs) - 0.5), Math.ceil(Math.min.apply(null, ys) - 0.5), Math.ceil(Math.max.apply(null, xs) - 0.5), Math.ceil(Math.max.apply(null, ys) - 0.5)];
    if (this.clipR) r = [Math.max(r[0], this.clipR[0]), Math.max(r[1], this.clipR[1]), Math.min(r[2], this.clipR[2]), Math.min(r[3], this.clipR[3])];
    this.clipR = r;
  }
  /* a filled polygon, a pixel lit when its centre is inside (nonzero rule), no antialiasing:
     the GO arrow is the one path the cartridge fills */
  fill() {
    const col = parseColour(this.fillStyle);
    const a8 = Math.round(col.a * this.globalAlpha * 255);
    if (a8 <= 0) return;
    const edges = [];
    this.path.forEach(function (sp) { for (let k = 0; k < sp.length; k++) edges.push([sp[k], sp[(k + 1) % sp.length]]); });
    const r = this._rect(-1e6, -1e6, 2e6, 2e6);
    for (let y = r[1]; y < r[3]; y++) {
      const cy = y + 0.5, xs = [];
      edges.forEach(function (e) {
        const p = e[0], q = e[1];
        if ((p[1] <= cy && q[1] > cy) || (q[1] <= cy && p[1] > cy)) xs.push(p[0] + (cy - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      });
      xs.sort(function (u, v) { return u - v; });
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const x0 = Math.max(r[0], Math.ceil(xs[k] - 0.5)), x1 = Math.min(r[2], Math.ceil(xs[k + 1] - 0.5));
        if (x1 > x0) this._span(y, x0, x1, col, a8);
      }
    }
  }
}

/* A PNG decoder for 8-bit RGBA, non-interlaced, which is what tools/pixelate.py writes. */
function decodePNG(buf) {
  const zlib = require("zlib");
  let w = 0, h = 0, depth = 0, type = 0;
  const idat = [];
  for (let i = 8; i < buf.length;) {
    const n = buf.readUInt32BE(i), t = buf.toString("latin1", i + 4, i + 8);
    if (t === "IHDR") { w = buf.readUInt32BE(i + 8); h = buf.readUInt32BE(i + 12); depth = buf[i + 16]; type = buf[i + 17]; if (buf[i + 20]) throw new Error("decodePNG: interlaced"); }
    if (t === "IDAT") idat.push(buf.slice(i + 8, i + 8 + n));
    i += 12 + n;
  }
  if (depth !== 8 || type !== 6) throw new Error("decodePNG: only 8-bit RGBA");
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * 4, out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const v = raw[row + x], a = x >= 4 ? out[y * stride + x - 4] : 0, b = y > 0 ? out[(y - 1) * stride + x] : 0, c = x >= 4 && y > 0 ? out[(y - 1) * stride + x - 4] : 0;
      let p = v;
      if (f === 1) p = v + a; else if (f === 2) p = v + b; else if (f === 3) p = v + ((a + b) >> 1);
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); p = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      out[y * stride + x] = p & 255;
    }
  }
  return { width: w, height: h, data: out };
}

module.exports = { EFFECTS: EFFECTS, Canvas: Canvas, Context: Context, parseColour: parseColour, blendInto: blendInto, decodePNG: decodePNG };
