// Sprite sheet for cartridge 03.
//
//   node tools/sheet-mileage.js
//
// Renders every vehicle's sixteen headings, the shadow and the prop icons out
// of games/mileage/assets.js to tools/sheet-mileage.png, at 4x with an anchor
// mark on each sprite. It reads the generated file rather than the sources, so
// what it shows is exactly what the cartridge will blit, flips included.
//
// No browser and no dependency: the PNG is written straight out with zlib.

"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const A = require("../games/mileage/assets.js");

const SC = 4;
const PAD = 4;
const CELL = 16 * SC + PAD;

/* ===== PNG ===== */

const CRC = (function () {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function writePng(file, w, h, rgb) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  }
  fs.writeFileSync(file, Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0))
  ]));
}

/* ===== SHEET ===== */

function main() {
  if (A.sprites.veh.length === 0) {
    console.error("sheet-mileage: assets.js carries no vehicle sprites yet. Run node tools/build-mileage.js");
    process.exit(1);
  }

  const extras = [A.sprites.shadow].concat(
    Object.keys(A.sprites.props).sort().map(function (k) { return A.sprites.props[k]; }),
    Object.keys(A.sprites.pickups).sort().map(function (k) { return A.sprites.pickups[k]; }),
    A.sprites.particles
  ).filter(Boolean);

  const cols = Math.max(16, extras.length);
  const rows = A.sprites.veh.length + 1;
  const W = cols * CELL + PAD;
  const H = rows * CELL + PAD;
  const img = Buffer.alloc(W * H * 3);

  // A mid grey ground, so both a white sprite and a black outline read.
  for (let i = 0; i < W * H; i++) { img[i * 3] = 58; img[i * 3 + 1] = 63; img[i * 3 + 2] = 75; }

  function px(x, y, r, g, b) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const at = (y * W + x) * 3;
    img[at] = r; img[at + 1] = g; img[at + 2] = b;
  }

  function draw(spr, ox, oy) {
    for (let y = 0; y < spr.h; y++) {
      for (let x = 0; x < spr.w; x++) {
        const idx = spr.data[y * spr.w + x];
        if (idx === 0) continue;
        const r = A.palette[idx * 3], g = A.palette[idx * 3 + 1], b = A.palette[idx * 3 + 2];
        for (let sy = 0; sy < SC; sy++) {
          for (let sx = 0; sx < SC; sx++) px(ox + x * SC + sx, oy + y * SC + sy, r, g, b);
        }
      }
    }
    // Anchor mark, so a flip that moves the centre by a pixel is visible.
    for (let k = 0; k < SC; k++) {
      px(ox + spr.ax * SC + k, oy + spr.ay * SC, 255, 0, 255);
      px(ox + spr.ax * SC, oy + spr.ay * SC + k, 255, 0, 255);
    }
  }

  A.sprites.veh.forEach(function (set, row) {
    set.forEach(function (spr, col) {
      draw(spr, PAD + col * CELL, PAD + row * CELL);
    });
  });
  extras.forEach(function (spr, col) {
    draw(spr, PAD + col * CELL, PAD + A.sprites.veh.length * CELL);
  });

  const out = path.join(__dirname, "sheet-mileage.png");
  writePng(out, W, H, img);

  console.log("sheet-mileage: wrote tools/sheet-mileage.png, " + W + " by " + H);
  console.log("rows, top to bottom: " + A.vehicles.map(function (v) { return v.key; }).join(", ") +
    ", then shadow and props");
  console.log("columns are headings 0 to 240 in steps of 16, right then down then left then up");

  A.tracks.forEach(track);
}

// A whole track at one screen pixel per pixel, which is the screenshot the
// acceptance test asks for: it has to be recognisable without its name on it.
// The racing line and the props are drawn over it in flat colours so a layout
// problem shows up here rather than in play.
function track(t) {
  const W = t.w * 16, H = t.h * 16;
  const img = Buffer.alloc(W * H * 3);

  for (let ty = 0; ty < t.h; ty++) {
    for (let tx = 0; tx < t.w; tx++) {
      const id = t.map[ty * t.w + tx];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const idx = A.tiles.pix[id * 256 + y * 16 + x];
          const at = ((ty * 16 + y) * W + tx * 16 + x) * 3;
          img[at] = A.palette[idx * 3];
          img[at + 1] = A.palette[idx * 3 + 1];
          img[at + 2] = A.palette[idx * 3 + 2];
        }
      }
    }
  }

  function dot(x, y, r, g, b, size) {
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const px = x + dx, py = y + dy;
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        const at = (py * W + px) * 3;
        img[at] = r; img[at + 1] = g; img[at + 2] = b;
      }
    }
  }

  const n = t.path.length / 2;
  for (let i = 0; i < n; i++) {
    const ax = t.path[i * 2] >> 8, ay = t.path[i * 2 + 1] >> 8;
    const bx = t.path[((i + 1) % n) * 2] >> 8, by = t.path[((i + 1) % n) * 2 + 1] >> 8;
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let s = 0; s <= steps; s++) {
      dot(Math.round(ax + (bx - ax) * s / steps), Math.round(ay + (by - ay) * s / steps), 255, 0, 255, 0);
    }
    dot(ax, ay, 255, 255, 0, 1);
  }
  t.props.forEach(function (p) {
    const c = [[255, 60, 60], [60, 255, 160], [255, 200, 60]][p.type];
    dot(p.x * 16 + 8, p.y * 16 + 8, c[0], c[1], c[2], 5);
  });

  const out = path.join(__dirname, "track-" + t.key + ".png");
  writePng(out, W, H, img);
  console.log("  wrote tools/track-" + t.key + ".png, " + t.name + ", " + t.checkCount +
    " checkpoints, " + t.props.length + " props, " + (t.path.length / 2) + " waypoints");
}

main();
