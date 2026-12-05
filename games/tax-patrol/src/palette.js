/* Tax Patrol's palette, the source tools/build-tax-patrol.js reads.

   Index 0 is the console's transparent black. 1 to 15 are the HUD's and never
   change with the light. Everything else is the world in the afternoon light; the
   build makes one block per hour from these (light.js) and the game blends them
   as the sun goes down. 120 to 159 are left to the menu cover, which copies the
   colours it draws with into that range on every call (docs/CARTRIDGE-API.md).

   Each entry: [index, "rrggbb"]; a ramp: { at: first index, colours: [...] }, dark first. */
"use strict";

module.exports = {
  ui: {
    ink: [1, "0c0d12"], white: [2, "f4f1ea"], neon: [3, "8cffd1"], amber: [4, "ffd866"], dim: [5, "7a8794"],
    panel: [6, "141822"], red: [7, "e8463c"], green: [8, "5ed68a"], panelHi: [9, "2a3242"], gold: [10, "ffc24a"],
    grey: [11, "a8b0bc"], shadow: [12, "06070a"], lilac: [13, "b8a8e8"], cream: [14, "fff2d0"], radar: [15, "ffa636"]
  },
  /* sixteen rows of sky, top first, and the sun; replaced outright by every hour in light.js */
  sky: { at: 16, count: 16 },
  sun: { at: 32, count: 4 },        // core, inner, rim, glow
  streak: { at: 36, count: 2 },
  haze: { at: 38, count: 4 },       // toward the sun to away from it: gold, peach, rose, lilac
  water: { at: 42, colours: ["1e2a5e", "24407a", "2a5e94", "3486a8", "4ab0b8", "7ad6c8"] },
  foam: { at: 48, colours: ["eef8f2", "8fd8cc"] },          // bright, dim: the game swaps them to make the surf move
  glint: { at: 50, colours: ["ffffff", "fff0c0", "3486a8", "3486a8"] }, // the game cycles which of four is lit
  /* the land, five shades each, the darkest the violet of a long shadow */
  land: {
    at: 54,
    sand:    ["7e6684", "b89a8a", "d8b98e", "ecd3a0", "fae8bc"],
    meadow:  ["5e5e78", "86965a", "a6b664", "c4cd78", "e0e39a"],
    orange:  ["5e4266", "a24e30", "d06e2e", "ec8e36", "ffb256"],
    crimson: ["503256", "862c3a", "b4383a", "d6523e", "ec7a4e"],
    gold:    ["605668", "aa862e", "d2ac34", "eac648", "fae270"],
    conifer: ["2a2a48", "2c463c", "385a42", "486c46", "5a8050"],
    rock:    ["56506e", "76708e", "948ca6", "b2acbe", "d0cad8"],
    snow:    ["9896c0", "bab9da", "d8d6ec", "ececf8", "ffffff"]
  },
  cloud: { at: 94, colours: ["6e5f8e", "a08aaa", "d4aeb4", "f4ceba", "fff0e2"] },
  jet: {
    at: 100,
    colours: [
      "14121c",                         // 100 outline
      "343846", "4a5062", "646c80",     // 101-103 dark camouflage, three tones
      "6a7084", "868ca0", "a6acba",     // 104-106 light camouflage
      "1e1e28", "3a3a48",               // 107-108 radome, two tones
      "a07a2a", "e0b048", "fff0a8",     // 109-111 canopy
      "a82a2a", "e04848",               // 112-113 fin caps
      "ff8a3a", "ffe8b0"                // 114-115 nozzle glow
    ]
  },
  paper: { at: 116, colours: ["ffffff", "e6d8c0", "7e8090", "c8302a"] },  // 116-119; the gold glow is ui.gold
  /* the harbour city's materials, five shades each like the land's, lit by the hours too (196 to 220) */
  town: {
    at: 196,
    asphalt:  ["3a3650", "4a4a5e", "5a5c6e", "6e7080", "868898"],
    concrete: ["5e5874", "8e8a9a", "b0aab4", "cac4c8", "e6e0dc"],
    brick:    ["5a3a52", "8a4a44", "ae5e4c", "c87a5c", "e09a74"],
    slate:    ["3e3a5a", "4e5470", "626c88", "7a86a0", "98a4ba"],
    glass:    ["2e3a5e", "3a5a86", "4e7eaa", "74a6c8", "b4dcec"]
  },
  /* 120 to 159: the menu cover's */
  fx: {
    at: 160,
    colours: [
      "dcdce6",                         // 160 missile
      "ffffe8", "ffd84a", "ff7a2a",     // 161-163 flame, white to orange
      "ece8f0", "b8b2c8", "7e7894",     // 164-166 smoke, light to dark
      "fff2a0", "8a7a5a"                // 167 spark, 168 scorch
    ]
  }
};
