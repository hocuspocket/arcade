/* The hours of a filing day, the source of the light blocks tools/build-tax-patrol.js
   writes. The game blends from one to the next as the day's clock runs, so the first
   is the moment the sortie starts and the last the moment the sun is down.

   sky: three stops, zenith, middle, horizon, spread over the sixteen sky rows.
   sun: core, inner, rim, glow. streak: two tones for the thin high cloud.
   haze: toward the sun to away from it.
   mul: per channel, out of 256, applied to the land, the water, the clouds, the jet,
   the paper and the effects. tint and tintAmt (out of 256): what they then lean toward.
   sunElev: the sun's height above the horizon in screen pixels at the start of the hour. */
"use strict";

module.exports = [
  { name: "afternoon",
    sky: ["4e62a8", "98acd6", "f2d6b4"], sun: ["fffaea", "fff0bc", "ffe08a", "f8d8a0"], streak: ["fff4e4", "e8d8d8"],
    haze: ["f4dcae", "eac9b4", "d8bccb", "bab4da"],
    mul: [256, 256, 256], tint: "ffe0b0", tintAmt: 0, sunElev: 64 },
  { name: "golden",
    sky: ["4a5498", "b49ab8", "ffd090"], sun: ["fff6d8", "ffe8a0", "ffc860", "f8c088"], streak: ["fff0d8", "f0c4b8"],
    haze: ["ffd296", "f4b49a", "d4a0b4", "a89ccc"],
    mul: [272, 246, 214], tint: "ffb060", tintAmt: 24, sunElev: 40 },
  { name: "sunset",
    sky: ["3a3c7c", "b07898", "ff9e68"], sun: ["ffeab0", "ffc878", "ff8a4a", "f08a6a"], streak: ["ffd8b0", "e89090"],
    haze: ["ffb070", "f08c7c", "c47c9a", "8a7ab0"],
    mul: [256, 206, 186], tint: "ff7a50", tintAmt: 40, sunElev: 18 },
  { name: "dusk",
    sky: ["1c1e46", "5c4478", "d06a68"], sun: ["ffb878", "ff8a58", "d0504a", "a8506a"], streak: ["e89a8a", "a06a8a"],
    haze: ["d8805e", "a8607a", "785a8a", "4a4878"],
    mul: [150, 136, 186], tint: "3a2e6e", tintAmt: 56, sunElev: 0 }
];
