// Lossless row sharing for painted fighters. A repeated row points directly to
// an earlier inline RLE row, never another reference or a decoded frame.
// Commands: 0 empty; 1 x + byte RLE; 2 x + little-endian 24-bit row offset;
// 3 x + six-bit colour RLE; 4 x + colour count/table + local-index RLE.
// Both colour modes reconstruct rim tags from the complete decoded row.
"use strict";

// Input colours occupy only the low six bits. The two lighting passes use
// horizontal neighbours, so one complete row is enough to restore every tag.
// This integer-only helper is emitted beside the decoder in generated banks.
function restoreRims(data, base, width) {
  for (var x = 0; x < width; x++) {
    var i = base + x;
    if (data[i] <= 1) continue;
    if (x === 0 || data[i - 1] <= 1) data[i] |= 64;
    else if (x === width - 1 || data[i + 1] <= 1) data[i] |= 128;
  }
  for (var x = 0; x < width; x++) {
    var i = base + x;
    if (data[i] <= 1 || (data[i] >> 6)) continue;
    if ((x > 0 && (data[i - 1] >> 6) === 1) || (x < width - 1 && (data[i + 1] >> 6) === 2)) data[i] |= 192;
  }
}

function packColourRuns(row, runs, lo, width, indices) {
  // A short transparent gap can be cheaper as packed zero pixels than another
  // skip/count pair. Include every header and padding byte in the choice.
  const costs = new Array(runs.length + 1).fill(0), ends = [], packed = [];
  for (let i = runs.length - 1; i >= 0; i--) {
    costs[i] = Infinity;
    for (let j = i; j < runs.length; j++) {
      const cost = 2 + Math.ceil((runs[j][1] - runs[i][0]) * width / 8) + costs[j + 1];
      if (cost < costs[i]) { costs[i] = cost; ends[i] = j; }
    }
  }
  let previous = lo;
  for (let start = 0; start < runs.length;) {
    const end = ends[start], first = runs[start][0], last = runs[end][1];
    packed.push(first - previous, last - first);
    let word = 0, bits = 0;
    for (let i = first; i < last; i++) {
      const colour = row[i] & 63;
      word |= (indices ? indices[colour] : colour) << bits; bits += width;
      if (bits >= 8) { packed.push(word & 255); word >>>= 8; bits -= 8; }
    }
    if (bits) packed.push(word);
    previous = last; start = end + 1;
  }
  packed.push(0, 0);
  return packed;
}

function packRows(frames) {
  const bytes = [], rows = new Map();
  let references = 0, packedRows = 0, paletteRows = 0, paletteSavings = 0;
  for (const f of frames) {
    if (!Number.isInteger(f.w) || !Number.isInteger(f.h) || f.w < 1 || f.h < 1 || f.w > 255 || f.h > 255 || f.data.length !== f.w * f.h) throw new Error("row codec: invalid frame");
    for (let y = 0; y < f.h; y++) {
      const row = f.data.subarray(y * f.w, (y + 1) * f.w);
      let lo = 0, hi = f.w;
      while (lo < hi && !row[lo]) lo++;
      while (hi > lo && !row[hi - 1]) hi--;
      if (lo === hi) { bytes.push(0); continue; }
      const rebuilt = Uint8Array.from(row, v => v & 63);
      restoreRims(rebuilt, 0, f.w);
      // Rows whose lighting cannot be reconstructed retain byte RLE. This
      // includes unlit coloured props and arbitrary eight-bit data.
      const canPack = row.every((v, i) => v === rebuilt[i]), rle = [], runs = [];
      let x = lo;
      while (x < hi) {
        let skip = 0;
        while (x < hi && !row[x]) { x++; skip++; }
        const first = x;
        while (x < hi && row[x]) x++;
        rle.push(skip, x - first);
        for (let i = first; i < x; i++) rle.push(row[i]);
        runs.push([first, x]);
      }
      rle.push(0, 0);
      const key = Buffer.from(rle).toString("base64"), at = rows.get(key);
      if (at !== undefined && rle.length > 3) {
        bytes.push(2, lo, at & 255, (at >> 8) & 255, (at >> 16) & 255);
        references++;
      } else {
        let kind = 1, payload = rle;
        if (canPack) {
          const packed = packColourRuns(row, runs, lo, 6);
          if (packed.length < payload.length) { kind = 3; payload = packed; }
          const colours = Array.from(new Set(row.subarray(lo, hi).map(v => v & 63))).filter(v => v !== 0).sort((a, b) => a - b);
          if (colours.length <= 31) {
            const indices = new Uint8Array(64);
            colours.forEach((v, i) => { indices[v] = i + 1; });
            let width = 1;
            while ((1 << width) <= colours.length) width++;
            const local = [colours.length].concat(colours, packColourRuns(row, runs, lo, width, indices));
            if (local.length < payload.length) { paletteSavings += payload.length - local.length; kind = 4; payload = local; }
          }
        }
        bytes.push(kind, lo); rows.set(key, bytes.length);
        for (const value of payload) bytes.push(value);
        if (kind === 3) packedRows++;
        if (kind === 4) paletteRows++;
      }
    }
  }
  if (bytes.length > 0xffffff) throw new Error("row codec: stream exceeds 24-bit offsets");
  return { data: Uint8Array.from(bytes), references: references, packedRows: packedRows, paletteRows: paletteRows, paletteSavings: paletteSavings };
}

// This integer-only function and restoreRims are emitted into banks that benefit
// from the codec. Bounds and padding checks also run in the host verifier.
function unpackRows(bytes, sizes) {
  var frames = [], p = 0, colours = new Uint8Array(32);
  if (sizes.length % 2) throw new Error("row codec: incomplete dimensions");
  for (var f = 0; f < sizes.length; f += 2) {
    var w = sizes[f], h = sizes[f + 1];
    if (w < 1 || h < 1 || w > 255 || h > 255) throw new Error("row codec: invalid dimensions");
    var d = new Uint8Array(w * h);
    for (var y = 0; y < h; y++) {
      if (p >= bytes.length) throw new Error("row codec: missing command");
      var start = p, mode = bytes[p++];
      if (mode === 0) continue;
      if ((mode !== 1 && mode !== 2 && mode !== 3 && mode !== 4) || p >= bytes.length) throw new Error("row codec: invalid command");
      var x = bytes[p++], q = p, limit = bytes.length, kind = mode;
      if (mode === 2) {
        if (p + 3 > bytes.length) throw new Error("row codec: truncated reference");
        q = bytes[p] | (bytes[p + 1] << 8) | (bytes[p + 2] << 16); p += 3;
        if (q < 2 || q >= start || (bytes[q - 2] !== 1 && bytes[q - 2] !== 3 && bytes[q - 2] !== 4)) throw new Error("row codec: invalid reference");
        kind = bytes[q - 2]; limit = start;
      }
      var colourCount = 0, width = 6;
      if (kind === 4) {
        if (q >= limit) throw new Error("row codec: missing palette");
        colourCount = bytes[q++];
        if (colourCount < 1 || colourCount > 31 || q + colourCount > limit) throw new Error("row codec: invalid palette size");
        for (var i = 1; i <= colourCount; i++) {
          var colour = bytes[q++];
          if (colour < 1 || colour > 63) throw new Error("row codec: invalid palette colour");
          for (var j = 1; j < i; j++) if (colours[j] === colour) throw new Error("row codec: duplicate palette colour");
          colours[i] = colour;
        }
        width = 1;
        while ((1 << width) <= colourCount) width++;
      }
      for (;;) {
        if (q + 2 > limit) throw new Error("row codec: truncated row");
        var skip = bytes[q++], count = bytes[q++];
        if (count === 0) {
          if (skip !== 0) throw new Error("row codec: invalid terminator");
          break;
        }
        x += skip;
        var length = kind >= 3 ? (count * width + 7) >> 3 : count;
        if (x + count > w || q + length > limit) throw new Error("row codec: row exceeds bounds");
        if (kind >= 3) {
          var word = 0, bits = 0;
          for (var k = 0; k < count; k++) {
            if (bits < width) { word |= bytes[q++] << bits; bits += 8; }
            var value = word & ((1 << width) - 1); word >>>= width; bits -= width;
            if (kind === 4 && value > colourCount) throw new Error("row codec: invalid palette index");
            d[y * w + x + k] = kind === 4 ? colours[value] : value;
          }
          if (word) throw new Error("row codec: nonzero padding");
        } else {
          for (var k = 0; k < count; k++) d[y * w + x + k] = bytes[q++];
        }
        x += count;
      }
      if (kind >= 3) restoreRims(d, y * w, w);
      if (mode !== 2) p = q;
    }
    frames.push(d);
  }
  if (p !== bytes.length) throw new Error("row codec: trailing data");
  return frames;
}

module.exports = { packRows: packRows, unpackRows: unpackRows, restoreRims: restoreRims };
