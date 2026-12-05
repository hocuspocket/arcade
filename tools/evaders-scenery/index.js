// The backdrops of cartridge 02, Paper Storm, rendered by the build.
//
// tools/build-paper-storm.js calls render() once a quarter and gets back every 48 row
// band the cartridge can scroll over, as palette indices. The cartridge keeps a ring of
// ten bands and unpacks one each time the screen crosses into the next, so what is
// drawn here costs the console nothing per frame: the backdrop is the same row copy
// whatever is in it.
//
// World bands count downward as the drone climbs: band b covers the 48 rows of scroll
// distance ending at -b * 48, the top row furthest ahead. A quarter starts with the
// screen showing bands 4 down to 0 (the ground behind the start line) and band -1 next
// to come. So a quarter's bands are stored from TOP (4) downward: stored band k is
// world band TOP - k.
//
// A quarter with a scene here (SCENES) is painted whole, as one strip, by kit.js; the
// others are still the old run-time painter, legacy.js, a band at a time.
"use strict";

const BG_W = 320, BAND_H = 48, TOP = 4, MARGIN = 2;
const legacyPainter = require("./legacy.js");
const KIT = require("./kit.js");
const SCENES = { london: require("./london.js"), riverside: require("./riverside.js"), coast: require("./coast.js") };
const THEMES = ["london", "riverside", "coast", "snow"];

/* How many bands a quarter of lengthPx needs: the five on screen at the start, one for
   every 48 pixels up to where the end boss holds the scroll, the band ahead of that,
   and a margin for the pixel or two the scroll can overshoot. */
function bandCount(lengthPx) { return TOP + Math.ceil(lengthPx / BAND_H) + 2 + MARGIN; }

/* A scene's whole strip: slots 0 to 47, row 0 the furthest ahead. Y(d) is the row of
   scroll distance d, so the strip runs from Y(top) = 0 down to distance -239. */
function strip(themeName, lengthPx) {
  const scene = SCENES[themeName];
  if (!scene) return null;
  const n = bandCount(lengthPx), h = n * BAND_H, top = (n - 1 - TOP) * BAND_H;
  const k = KIT.makeKit(BG_W, h, { sun: scene.sun, seed: scene.seed });
  const ctx = { lengthPx: lengthPx, top: top, bottom: top - h + 1, Y: function (d) { return top - d; } };
  scene.paint(k, ctx);
  return { w: BG_W, h: h, n: n, top: top, px: k.finish() };
}

/* stage is the built stage record (theme is its index into the build's THEMES), env is
   { fx, rng, sc, base }: the shim's fixed point and generator, the old scenery slots by
   name and the palette index of scenery slot 0. */
function render(stage, env) {
  const n = bandCount(stage.lengthPx);
  const bands = [];
  const s = strip(THEMES[stage.theme], stage.lengthPx);
  if (s) {
    const base = env.base | 0;
    for (let k = 0; k < n; k++) {
      const band = new Uint8Array(BG_W * BAND_H), r0 = (n - 1 - k) * BAND_H * BG_W;
      for (let i = 0; i < band.length; i++) band[i] = base + s.px[r0 + i];
      bands.push(band);
    }
    return { top: TOP, bands: bands, scene: true };
  }
  const legacy = legacyPainter(env.fx, env.rng, env.sc);
  for (let k = 0; k < n; k++) bands.push(legacy(stage.theme, TOP - k));
  return { top: TOP, bands: bands, scene: false };
}

module.exports = { BG_W: BG_W, BAND_H: BAND_H, TOP: TOP, THEMES: THEMES, SCENES: SCENES, bandCount: bandCount, strip: strip, render: render };
