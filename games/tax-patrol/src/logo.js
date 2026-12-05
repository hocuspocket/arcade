/* The title logotype, the source tools/build-tax-patrol.js renders into sprites.

   PATROL is a heavy 7 x 9 face at scale 4, leaning forward, filled like a sunset over a
   lake: sky colours above a bright horizon line, the reflection below it in stripes. TAX
   sits on a winged badge above it, the logo face at scale 2. The game animates the parts:
   the letters fly in, the badge's wings unfold, the reflection ripples, a glint runs the
   horizon and a sheen crosses the sky half.

   Colours live at 176 and up, outside the range the day's light blends, so the logo does not
   dim at dusk. Each: [index, "rrggbb"]. */
"use strict";

module.exports = {
  font: {
    P: ["1111110", "1100011", "1100011", "1100011", "1111110", "1100000", "1100000", "1100000", "1100000"],
    A: ["0111110", "1100011", "1100011", "1100011", "1111111", "1100011", "1100011", "1100011", "1100011"],
    T: ["1111111", "1111111", "0011100", "0011100", "0011100", "0011100", "0011100", "0011100", "0011100"],
    R: ["1111110", "1100011", "1100011", "1100011", "1111110", "1101100", "1100110", "1100011", "1100011"],
    O: ["0111110", "1100011", "1100011", "1100011", "1100011", "1100011", "1100011", "1100011", "0111110"],
    L: ["1100000", "1100000", "1100000", "1100000", "1100000", "1100000", "1100000", "1100000", "1111111"],
    X: ["1100011", "1100011", "0110110", "0011100", "0011100", "0011100", "0110110", "1100011", "1100011"]
  },
  word: "PATROL",
  badge: "TAX",
  scale: 4,
  badgeScale: 2,
  lean: 35,                       // out of 100: pixels of lean per row of the scaled letter
  horizon: 20,                    // the scaled row the horizon line sits on (of 36)
  stripe: 3,                      // below the horizon every third row is a dark stripe
  shadow: [3, 3],
  colours: {
    shadow: [176, "1a0f2e"],
    sheen: [177, "fff8e0"],
    sky: { at: 178, colours: ["fff3c4", "ffe08a", "ffc45a", "ff9e48", "ff7a44", "f2564a"] },
    horizon: [184, "fffbe8"],
    lake: { at: 185, colours: ["c23a6a", "9a2f74", "742c78", "4f2a72", "34245e"] },
    stripe: [190, "241a46"],
    plate: [191, "ffc24a"],
    plateDark: [192, "c8862a"],
    wing: [193, "fff2d0"],
    wingDark: [194, "e0a848"]
  }
};
