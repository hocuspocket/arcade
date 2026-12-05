/* The harbour city, Tax Patrol's second world, as numbers for tools/build-tax-patrol.js.
   A street grid on low ground, districts by the distance from downtown (glass towers,
   then brick and concrete mid-rise, then slate-roofed houses and parks), and a sea bay
   that bites into it from the open water to the north, with an island in it, a
   promenade and beaches along its shore and piers into it.
   The world is 512 texels a side and wraps, as the lake country does. Heights are in
   height units over the water's surface (92), fractions out of 256. */
"use strict";
module.exports = {
  seed: 20261128,
  floor: 6,                        // the streets stand this far above the water
  hills: 5,                        // and roll by up to this much, gently
  /* the coast: a band of open sea, and a round bay opening off it, edges moved by noise */
  sea: { y: 64, half: 40 },        // the band's centre row and half width
  bay: { x: 248, y: 150, r: 72 },
  island: { x: 300, y: 136, r: 15 },
  wobble: 22,                      // how far the coast wanders, in texels
  beachShare: 120,                 // out of 256: how much of the shore is beach rather than promenade
  promenade: 3,                    // its width, in texels
  piers: 6, pierLen: 22, pierW: 3, // into the bay from its south shore
  /* the grid */
  block: 26, road: 4,              // a block's pitch, and the street inside it
  avenue: 3, avenueW: 6,           // every third street is an avenue this wide
  /* districts, by the distance from downtown over radius, out of 256, then the heights */
  downtown: { x: 300, y: 250, r: 220 },
  tower: [56, 36, 72],             // within this, glass towers this tall
  midrise: [141, 10, 26],          // brick and concrete
  houses: [243, 3, 7],             // slate roofs
  parkShare: [20, 70],             // out of 256: blocks that are parks, downtown and at the edge
  trees: 150,                      // out of 256: how thick a park's trees stand
  returnClear: 12,                 // a return floats clear of every roof within this many texels, never down a canyon
  mips: [[1, 40], [2, 110]],       // as the lake country's, halved by the tallest so the skyline survives
  mipTallest: true
};
