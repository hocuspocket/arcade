/* The lake country, as numbers for tools/build-tax-patrol.js. It grows a height map
   that tiles in both directions out of value noise, cuts lakes into it with a slower
   noise, colours it by height, slope and two patch noises, and bakes in the light
   of a low sun in the west with its long shadows.

   Heights are 0 to 255. Fractions are out of 256, so the file stays integer. */
"use strict";

module.exports = {
  size: 512,                     // texels a side; the world wraps
  seed: 20261127,
  /* the shape: octaves of value noise, cell size in texels and weight out of 256 */
  octaves: [[128, 256], [64, 136], [32, 70], [16, 36], [8, 18], [4, 9]],
  lakes: { cell: 256, weight: 150, cell2: 128, weight2: 70 },   // slow noise taken away to open the lakes
  water: 92,                     // the lakes' surface, in height units
  waterShare: 100,               // out of 256: how much of the world is under water
  ridge: 300,                    // above the water the land is raised by this power, out of 256 (steeper hills)
  terrace: 6,                    // terraces every 6 height units, pulled in by
  terraceAmt: 70,                // this much out of 256
  sand: 4,                       // within this of the water, a beach
  rock: 168,                     // above this, rock
  snow: 214,                     // above this, snow (a little noise moves both lines)
  steep: 6,                      // a height change over one texel above this is rock face
  forest: { cell: 24, cell2: 9, over: 118 },   // patch noise; over this out of 255 is forest
  hue: { cell: 40 },             // a third noise picks orange, crimson or gold for a patch
  conifers: { cell: 6, over: 178 },           // a clump noise; over this out of 255, inside a forest, is a stand of dark conifers
                                               // (single scattered conifer texels flickered as the camera moved: 2026-11-27)
  /* the sun: from the west, low. The direction the light travels, x east, y south, z up, out of 256 */
  sun: [230, -40, 96],
  shadowSteps: 96,               // how far a shadow is traced, in texels
  depth: [3, 8, 16, 28, 44],     // water depth band edges, shallow to deep
  glints: 0,                     // out of 256 of open water texels that glint (off: they blinked, 2026-11-27)
  mips: [[1, 40], [2, 110]],     // the far land is read from maps halved once from 40 texels out, twice from 110: it shimmered
  /* the cumulus: world units, heights in height units */
  cloud: { zLo: 150, zHi: 176, puffs: [5, 9], radius: [4, 9],
           /* the high cloud: streaks of cirrus far above the ceiling (300), how many, how wide in texels */
           high: { z: 470, n: 18, w: [50, 130] } }
};
