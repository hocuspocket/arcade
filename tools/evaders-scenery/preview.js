#!/usr/bin/env node
// Pictures of a quarter's backdrop, for the eye.
//
//   node tools/evaders-scenery/preview.js london [block] [from] [to]
//
// Paints the scene and writes it to tools/evaders-preview/ in a block of colours from
// games/paper-storm/src/palette.js (light): <theme>-<block>-NN.png, two screens side
// by side at twice the size, the left one nearer the start, and <theme>-<block>-all.png,
// the whole strip in columns, start at the bottom left. from and to are scroll
// distances; the default is the whole quarter.
"use strict";
const fs = require("fs");
const path = require("path");
const SCN = require("./index.js");
const PNG = require("./png.js");
const ROOT = path.resolve(__dirname, "..", "..");
const PAL = require(path.join(ROOT, "games", "paper-storm", "src", "palette.js"));
const STAGES = require(path.join(ROOT, "games", "paper-storm", "src", "stages.js")).stages;
const OUT = path.join(ROOT, "tools", "evaders-preview");

const theme = process.argv[2] || "london";
const stage = STAGES.find(function (s) { return s.theme === theme; });
if (!stage || !SCN.SCENES[theme]) { console.error("preview: no scene for " + theme); process.exit(1); }
const blockName = process.argv[3] || Object.keys(PAL.light)[0];
const block = PAL.light[blockName];
if (!block) { console.error("preview: no light block " + blockName); process.exit(1); }
const rgbOf = PAL.rampKeys.map(function (k) { const h = block[k]; return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; });

const t0 = Date.now();
const s = SCN.strip(theme, stage.lengthPx);
const from = process.argv[4] !== undefined ? parseInt(process.argv[4], 10) : s.top - s.h + 1;
const to = process.argv[5] !== undefined ? parseInt(process.argv[5], 10) : s.top;
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

/* the 320 by rows window whose bottom row is distance d, scaled, into an RGB buffer at ox */
function window_(buf, bw, ox, d, rows, scale) {
  for (let r = 0; r < rows; r++) {
    const sy = s.top - (d + rows - 1 - r);
    for (let x = 0; x < 320; x++) {
      const c = sy >= 0 && sy < s.h ? rgbOf[s.px[sy * 320 + x]] : [0, 0, 0];
      for (let j = 0; j < scale; j++) for (let i = 0; i < scale; i++) { const o = ((r * scale + j) * bw + ox + x * scale + i) * 3; buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2]; }
    }
  }
}
let page = 0;
const files = [];
for (let d = from; d < to; d += 448) {
  const bw = 1280 + 8, bh = 448, buf = new Uint8Array(bw * bh * 3);
  window_(buf, bw, 0, d, 224, 2); window_(buf, bw, 648, d + 224, 224, 2);
  const name = theme + "-" + blockName + "-" + String(page).padStart(2, "0") + ".png";
  fs.writeFileSync(path.join(OUT, name), PNG.encodeRGB(bw, bh, buf));
  files.push(name + " (" + d + " to " + (d + 447) + ")");
  page++;
}
/* the whole strip, 1:1, in columns of 896 rows */
const colH = 896, cols = Math.ceil(s.h / colH), bw = cols * 328, all = new Uint8Array(bw * colH * 3);
for (let c = 0; c < cols; c++) window_(all, bw, c * 328, s.top - s.h + 1 + c * colH, colH, 1);
fs.writeFileSync(path.join(OUT, theme + "-" + blockName + "-all.png"), PNG.encodeRGB(bw, colH, all));
console.log("preview: " + theme + " in " + blockName + ", " + s.h + " rows painted in " + (Date.now() - t0) + " ms; " + files.length + " pages and the whole strip in tools/evaders-preview/");
if (process.argv.indexOf("--list") >= 0) console.log(files.join("\n"));
