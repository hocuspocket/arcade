// Verify lossless fighter row sharing against actual bank pixels in JavaScript
// and an independent C decoder, including transparency, rim tags and bad input.
"use strict";
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path");
const {execFileSync, spawnSync} = require("child_process");
const {packRows, unpackRows, restoreRims} = require("./final-demand-row-codec"), {ROSTER} = require("./build-final-demand");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tk-bank-")), binary = path.join(tmp, "decode");
function fixture(bytes, sizes) {
  const head = Buffer.alloc(10 + sizes.length * 2);
  head.write("TKR1"); head.writeUInt16LE(sizes.length / 2, 4);
  sizes.forEach((n, i) => head.writeUInt16LE(n, 6 + i * 2));
  head.writeUInt32LE(bytes.length, head.length - 4);
  return Buffer.concat([head, Buffer.from(bytes)]);
}
let frames = 0, references = 0, packedRows = 0, paletteRows = 0, paletteSavings = 0;
function verifyEncoded(bytes, images) {
  const sizes = images.flatMap(f => [f.w, f.h]), js = unpackRows(bytes, sizes);
  images.forEach((f, i) => assert.deepEqual(js[i], f.data));
  const native = execFileSync(binary, [], {input: fixture(bytes, sizes), maxBuffer: 8 * 1024 * 1024});
  assert.deepEqual(native, Buffer.concat(images.map(f => Buffer.from(f.data))));
  frames += images.length;
}
function verify(images) {
  const p = packRows(images);
  verifyEncoded(p.data, images); references += p.references; packedRows += p.packedRows;
  paletteRows += p.paletteRows; paletteSavings += p.paletteSavings;
  return p;
}
try {
  execFileSync("cc", ["-O2", "-std=c99", "-Wall", "-Wextra", "-Werror", path.join(__dirname, "decode-final-demand-rows.c"), "-o", binary]);
  for (const id of ROSTER) {
    const bank = require("../games/final-demand/banks/" + id), seen = new Set();
    const images = bank.frames.filter(f => { if (seen.has(f.data)) return false; seen.add(f.data); return true; });
    const p = verify(images);
    const source = fs.readFileSync(path.join(__dirname, "../games/final-demand/banks/" + id + ".js"), "utf8");
    const encoded = /, rle = B\("([^"]+)"\);/.exec(source);
    assert(encoded, id + " contains a generated row stream");
    assert.deepEqual(p.data, Uint8Array.from(Buffer.from(encoded[1], "base64")), id + " native-verified stream is the shipped stream");
    assert(p.packedRows > 0, id + " exercises six-bit rows");
    assert(p.paletteRows > 0 && p.paletteSavings > 0, id + " exercises smaller local palettes");
    console.log(id + ": " + images.length + " frames, " + p.references + " shared rows, " + p.packedRows + " six-bit rows, " + p.paletteRows + " local-palette rows; JS and C pixels match");
  }
  verify(require("../games/final-demand/banks/bonus").frames);
  for (const id of ["pit", "vat"]) {
    const prop = require("../games/final-demand/banks/stage-" + id).arena;
    verify([prop.back, prop.front]);
  }
  // A known colour stream, with explicit expected lighting bytes, pins the
  // least-significant-bit-first packing independently of the encoder.
  const lit = Uint8Array.from([1, 66, 195, 4, 5, 198, 135, 1]);
  const known = Uint8Array.from([3, 0, 0, 8, 129, 48, 16, 133, 113, 4, 0, 0]);
  const shifted = new Uint8Array(14); shifted.set(lit, 3);
  const plain = Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 1]), different = Uint8Array.from(lit); different[2] ^= 64;
  const small = verify([{w:8,h:1,data:lit},{w:14,h:1,data:shifted},{w:8,h:1,data:plain},{w:8,h:1,data:different}]);
  assert.deepEqual(small.data.slice(0, known.length), known);
  assert.deepEqual(small.data.slice(known.length, known.length + 5), Uint8Array.from([2, 3, 2, 0, 0]));
  assert.equal(small.references, 1); assert.equal(small.packedRows, 1, "untagged and different lighting stays raw");
  verifyEncoded(Uint8Array.from([3,0,0,1,2,0,0]), [{w:1,h:1,data:Uint8Array.from([66])}]);
  verifyEncoded(Uint8Array.from([3,0,0,2,194,0,0,0]), [{w:2,h:1,data:Uint8Array.from([66,131])}]);
  verifyEncoded(Uint8Array.from([3,0,0,3,194,64,0,0,0]), [{w:3,h:1,data:Uint8Array.from([66,195,132])}]);
  // A hand-written one-colour stream pins the new command, implicit zero,
  // little-endian bit order and independently specified lighting bytes.
  const localLit = new Uint8Array(24).fill(2);
  localLit[0] = 66; localLit[1] = 194; localLit[22] = 194; localLit[23] = 130;
  const localKnown = Uint8Array.from([4,0,1,2,0,24,255,255,255,0,0]);
  verifyEncoded(localKnown, [{w:24,h:1,data:localLit}]);
  const localShifted = new Uint8Array(30); localShifted.set(localLit, 3);
  const localShared = verify([{w:24,h:1,data:localLit},{w:30,h:1,data:localShifted}]);
  assert.deepEqual(localShared.data, Uint8Array.from([...localKnown,2,3,2,0,0]));
  assert.equal(localShared.paletteRows,1); assert.equal(localShared.references,1);
  // Every index width crosses byte boundaries, including the largest row.
  // Tables that cost more than they save must leave the old modes available.
  for (const colours of [1,2,3,4,7,8,15,16,31]) for (const w of [17,31,32,33,63,64,65,127,128,129,254,255]) {
    const data = Uint8Array.from({length:w}, (_,i) => 2 + (i % colours));
    restoreRims(data,0,w);
    const p = verify([{w,h:1,data}]);
    if (w === 255) assert.equal(p.paletteRows,colours===31?0:1,'table cost and index width for '+colours+' colours');
  }
  verifyEncoded(Uint8Array.from([4,0,31,...Array.from({length:31},(_,i)=>i+1),0,1,31,0,0]), [{w:1,h:1,data:Uint8Array.from([95])}]);
  verifyEncoded(Uint8Array.from([4,0,1,63,0,1,1,0,0]), [{w:1,h:1,data:Uint8Array.from([127])}]);
  const holes = new Uint8Array(40).fill(2); holes.fill(0,12,16); holes.fill(0,27,30); restoreRims(holes,0,40);
  assert.equal(verify([{w:40,h:1,data:holes}]).paletteRows,1,'transparent zero inside local-palette runs');
  assert.equal(verify([{w:40,h:1,data:new Uint8Array(40).fill(2)}]).data[0],1,'unlit colours retain raw bytes');
  // Short holes may be carried as transparent pixels inside one packed run.
  // Check both decoders and the exact minimum size for separated five-pixel
  // islands, including a shifted row reference to the merged representation.
  for (let gap = 1; gap <= 8; gap++) {
    const w = 10 + gap, data = new Uint8Array(w);
    data.set([1,66,195,132,1]); data.set([1,70,199,136,1], 5 + gap);
    const shifted = new Uint8Array(w + 4); shifted.set(data, 3);
    const p = verify([{w,h:1,data},{w:w+4,h:1,data:shifted}]);
    const inline = 4 + Math.min(2 + Math.ceil(w * 6 / 8), 12);
    assert.equal(p.data.length, inline + 5, 'minimum size for transparent gap ' + gap);
    assert.equal(p.references, 1, 'shifted gap row shares the same pixels');
  }
  // Every padding length, byte crossing and the maximum row width. Only the
  // two boundary colours and their immediate neighbours carry lighting tags.
  for (const w of [8,9,10,11,63,64,65,254,255]) {
    const data = Uint8Array.from({length:w}, (_,i) => i === 0 || i === w - 1 ? 1 : 2 + ((i * 17) % 62));
    data[1] |= 64; data[2] |= 192; data[w - 3] |= 192; data[w - 2] |= 128;
    assert.equal(verify([{w,h:1,data}]).packedRows, 1);
  }
  // A shared shape moves horizontally and changes canvas width. Keep interior
  // transparency and all eight pixel bits, including the two lighting flags.
  const rows = [];
  for (let offset = 0; offset < 15; offset++) {
    const w = offset + 24, h = 7, data = new Uint8Array(w * h);
    for (let y = 1; y < h; y++) for (let x = 0; x < 20; x++) data[y * w + offset + x] = x % 4 === 0 ? 0 : (x * 13) & 255;
    rows.push({w, h, data});
  }
  const wide = new Uint8Array(255 * 255);
  for (let y = 0; y < 255; y++) { wide[y * 255] = 255; wide[y * 255 + 254] = 193; }
  rows.push({w: 255, h: 255, data: wide}, {w: 1, h: 1, data: new Uint8Array(1)});
  assert(verify(rows).references > 250, "the fixture exercises row references");
  const invalid = [
    [[], [1, 1]], [[3], [1, 1]], [[1, 0, 0], [1, 1]],
    [[2, 0, 255, 255, 255], [1, 1]], [[2, 0, 0], [1, 1]],
    [[1, 0, 0, 2, 3, 4, 0, 0], [1, 1]], [[1, 0, 1, 0], [1, 1]],
    [[0, 0], [1, 1]], [[1, 0, 0, 1, 49, 0, 0, 2, 0, 9, 0, 0], [1, 2]],
    [[4,0], [1,1]], [[3,0], [1,1]], [[3,0,0,4,129,48], [4,1]],
    [[3,0,0,2,194,0,0,0], [1,1]], [[3,0,2,1,2,0,0], [1,1]],
    [[3,0,0,1,194,0,0], [1,1]], [[3,0,0,2,194,16,0,0], [2,1]],
    [[3,0,0,3,194,64,4,0,0], [3,1]], [[3,0,0,1,2,1,0], [1,1]],
    [[...known,2,0,2,0,0,2,0,14,0,0], [8,3]],
    [[...known,2,0,2,0,0], [8,1,7,1]],
    [[4,0,0], [1,1]], [[4,0,32], [1,1]], [[4,0,2,1], [1,1]],
    [[4,0,1,0,0,1,1,0,0], [1,1]], [[4,0,1,64,0,1,1,0,0], [1,1]],
    [[4,0,2,2,2,0,1,1,0,0], [1,1]], [[4,0,2,2,3,0,1,3,0,0], [1,1]],
    [[4,0,1,2,0,1,3,0,0], [1,1]], [[4,0,1,2,0,9,255], [9,1]],
    [[4,0,1,2,0,24,255,255,255,1,0], [24,1]],
    [[...localKnown,2,0,2,0,0], [24,1,23,1]],
    [[...localKnown,2,0,localKnown.length+2,0,0], [24,2]]
  ];
  for (const [i, [data, sizes]] of invalid.entries()) {
    assert.throws(() => unpackRows(Uint8Array.from(data), sizes), "JS rejects malformed stream " + i);
    const r = spawnSync(binary, [], {input: fixture(data, sizes)});
    assert(!r.error && r.status !== 0, "C rejects malformed stream " + i);
  }
  console.log("bank-check-final-demand: " + frames + " frames, " + references + " row references, " + packedRows + " six-bit rows and " + paletteRows + " local-palette rows match in JS/C; " + invalid.length + " malformed streams rejected; " + paletteSavings + " bytes saved by local palettes");
} finally { fs.rmSync(tmp, {recursive: true, force: true}); }
