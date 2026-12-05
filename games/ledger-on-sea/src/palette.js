/* Ledger-on-Sea's palette, the source tools/build-ledger-on-sea.js reads.

   Index 0 is the console's transparent black. 1 to 15 are the HUD's. 96 to 119 are left
   to the menu cover, which copies the colours it draws with into that range on every
   call (docs/CARTRIDGE-API.md). Everything else is Ledger-on-Sea on an overcast
   afternoon by the sea.

   Each entry: [index, "rrggbb"]; a ramp: { at: first index, colours: [...] }, dark first. */
"use strict";

module.exports = {
  ui: {
    ink: [1, "0c0d12"], white: [2, "f4f1ea"], neon: [3, "8cffd1"], amber: [4, "ffd866"], dim: [5, "7a8794"],
    panel: [6, "141822"], red: [7, "e8463c"], green: [8, "5ed68a"], panelHi: [9, "2a3242"], gold: [10, "ffc24a"],
    grey: [11, "a8b0bc"], shadow: [12, "06070a"], brown: [13, "b08a52"], cream: [14, "fff2d0"], radar: [15, "ffa636"]
  },
  /* sixteen bands of sky from the top to the horizon, made from these stops */
  sky: { at: 16, count: 16, stops: ["40609a", "7fa2c8", "c9d6dc", "eadfc6"] },
  road: { at: 32, colours: ["2b2d33", "3a3d44", "4a4e56", "e8e6dc", "e0b83a", "9a9a96", "7e7c78", "928f8a"] },   // asphalt x3, white line, yellow line, kerb, paving x2
  nature: { at: 40, colours: ["3f6b3a", "4f8444", "6a9c52", "2c5230", "3e6e3a", "5c8c48", "5a4632", "c9b98a"] }, // grass x3, leaf x3, trunk, sand
  water: { at: 48, colours: ["1f3f5e", "2a5878", "3a7892", "d8ece8", "4a3a2c", "6a5440", "8a7054", "6e7682"] },  // water x3, foam, quay wood x3, iron
  /* building materials, four tones each */
  brickRed: { at: 56, colours: ["5a2f2a", "7e4034", "9a5240", "b46a52"] },
  brickYel: { at: 60, colours: ["6a5a3a", "8c7a4e", "a8955f", "c2b078"] },
  render:   { at: 64, colours: ["8a8478", "b0a898", "d2cab6", "ece4d0"] },
  stone:    { at: 68, colours: ["6c6c70", "8e8e90", "b2b0ac", "d4d0c8"] },
  concrete: { at: 72, colours: ["4e5258", "686c72", "868a8e", "a4a8aa"] },
  glass:    { at: 76, colours: ["1e3246", "2c4a66", "44708e", "7eaec4"] },
  metal:    { at: 80, colours: ["2c3038", "3e444e", "565e6a", "7a8490"] },
  pane:     { at: 84, colours: ["141a24", "22303e", "e8c86a", "e6e2d8"] },   // dark pane, pane, a lit pane, the frame
  /* shop fascias and doors: red, green, blue, navy, teal, mustard, pink, black */
  accent:   { at: 88, colours: ["b03a34", "2f6e48", "2f5a9a", "1e2c4e", "2a7a7c", "c89a2e", "c4607e", "1a1a1e"] },
  /* 96 to 119: the menu cover's */
  /* car paint, four tones each: red, blue, silver, graphite, yellow, green */
  paint:    { at: 120, colours: [
    "5e1a1a", "8e2622", "c03a30", "e8685a",
    "182a5a", "24408a", "3a62c0", "6a92e6",
    "6a6e74", "9a9ea4", "c6cace", "eef0f0",
    "17181c", "26282e", "3a3d46", "5a5e6a",
    "7a5a10", "b0861a", "e0b428", "f8dc6a",
    "1e4a2a", "2c6e3c", "3e9452", "6ac07c"] },
  car:      { at: 144, colours: ["15151a", "2a2a30", "1c2a38", "5a7a92", "8a9098", "d0d4d8", "fff4c8", "d82a2a", "f0a020"] },  // tyre x2, glass x2, chrome x2, headlamp, tail lamp, amber
  /* the townsfolk: skin x3, hair x3 (their coats are the cars' paints, recoloured the same way), and smoke x3 */
  people:   { at: 160, colours: ["8a5a3c", "c68a5e", "e8b68a", "1c1410", "5a3a22", "c8a04a"] },
  smoke:    { at: 168, colours: ["3a3a40", "6a6a72", "a4a4ac"] },
  /* the street furniture's own (src/stacks.js): cast iron, timber, a traffic cone's orange */
  iron:     { at: 172, colours: ["121318", "1e2026", "2e3138", "4a4e58"] },
  wood:     { at: 176, colours: ["4a3424", "6e4e30", "8f6a40", "b08a58"] },
  orange:   { at: 180, colours: ["8a4a10", "c86a14", "f08a1e", "ffb04a"] }
};
