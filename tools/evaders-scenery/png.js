// A PNG writer and reader small enough to own: 8 bit RGB out, for the previews, and
// 8 bit indexed out and in, for sprite sheets. zlib is node's.
"use strict";
const zlib = require("zlib");

const CRC = new Uint32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
function crc(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0); out.write(type, 4, "latin1"); Buffer.from(data).copy(out, 8);
  out.writeUInt32BE(crc(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
const SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
function head(w, h, type) { const b = Buffer.alloc(13); b.writeUInt32BE(w, 0); b.writeUInt32BE(h, 4); b[8] = 8; b[9] = type; return b; }
function rows(data, w, h, bpp) {
  const raw = Buffer.alloc((w * bpp + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(data.buffer, data.byteOffset + y * w * bpp, w * bpp).copy(raw, y * (w * bpp + 1) + 1);
  return zlib.deflateSync(raw, { level: 9 });
}
/* rgb is w * h * 3 bytes */
function encodeRGB(w, h, rgb) { return Buffer.concat([SIG, chunk("IHDR", head(w, h, 2)), chunk("IDAT", rows(rgb, w, h, 3)), chunk("IEND", Buffer.alloc(0))]); }
/* idx is w * h palette indices, pal is 3 bytes a colour; transparent0 makes index 0 clear */
function encodeIndexed(w, h, idx, pal, transparent0) {
  const parts = [SIG, chunk("IHDR", head(w, h, 3)), chunk("PLTE", Buffer.from(pal))];
  if (transparent0) parts.push(chunk("tRNS", Buffer.from([0])));
  parts.push(chunk("IDAT", rows(idx, w, h, 1)), chunk("IEND", Buffer.alloc(0)));
  return Buffer.concat(parts);
}
/* an 8 bit indexed PNG, not interlaced: { w, h, idx, pal } */
function decodeIndexed(buf) {
  if (buf.subarray(0, 8).compare(SIG) !== 0) throw new Error("not a PNG");
  let p = 8, w = 0, h = 0, pal = null;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString("latin1", p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); if (data[8] !== 8 || data[9] !== 3 || data[12] !== 0) throw new Error("want an 8 bit indexed PNG that is not interlaced"); }
    else if (type === "PLTE") pal = Uint8Array.from(data);
    else if (type === "IDAT") idat.push(data);
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), idx = new Uint8Array(w * h), stride = w + 1;
  for (let y = 0; y < h; y++) {
    const f = raw[y * stride];
    for (let x = 0; x < w; x++) {
      const v = raw[y * stride + 1 + x];
      const a = x > 0 ? idx[y * w + x - 1] : 0, b = y > 0 ? idx[(y - 1) * w + x] : 0, c = x > 0 && y > 0 ? idx[(y - 1) * w + x - 1] : 0;
      let pr = 0;
      if (f === 1) pr = a; else if (f === 2) pr = b; else if (f === 3) pr = (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); pr = pa <= pb && pa <= pc ? a : (pb <= pc ? b : c); }
      idx[y * w + x] = (v + pr) & 255;
    }
  }
  return { w: w, h: h, idx: idx, pal: pal };
}
module.exports = { encodeRGB: encodeRGB, encodeIndexed: encodeIndexed, decodeIndexed: decodeIndexed };
