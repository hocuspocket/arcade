// Enemy roster for cartridge 02, Paper Storm. Read by tools/build-paper-storm.js only.
//
// One record per scheme, in HUD order. The sprite of the same key in src/sprites.js
// and the colour block of the same key in src/palette.js go with it.
//
//   points     for a file at x1
//   hp         hits to file it
//   speed      path clock per tick in 24.8: 256 flies a pattern at its authored pace
//   shot       kind 0 none, 1 a notice straight down, 2 a letter aimed at the drone,
//              3 a fan of n pellets centred on straight down; every N ticks while a
//              segment flagged F is running; speed in 24.8 px per tick
//   contact    bar units taken by flying into it
//   drop       chance in 256 that a file drops a pickup, and the weights (of 16) for
//              shot level, speed, shield, health
//   capturable whether the Voluntary Disclosure beam can turn it

module.exports = {
  enemies: [
    { key: "shell",    name: "SHELL CO",      points: 50, hp: 1, speed: 256, shot: { kind: 1, every: 90,  speed: 320, n: 1 }, contact: 3, drop: { chance: 48,  weights: [4, 2, 4, 6] }, capturable: 1 },
    { key: "yacht",    name: "NON DOM YACHT", points: 40, hp: 1, speed: 288, shot: { kind: 2, every: 120, speed: 288, n: 1 }, contact: 3, drop: { chance: 48,  weights: [6, 2, 4, 4] }, capturable: 1 },
    { key: "crypto",   name: "CRYPTO WALLET", points: 30, hp: 1, speed: 320, shot: { kind: 3, every: 150, speed: 256, n: 3 }, contact: 3, drop: { chance: 40,  weights: [8, 4, 0, 4] }, capturable: 1 },
    { key: "umbrella", name: "UMBRELLA CO",   points: 20, hp: 1, speed: 256, shot: { kind: 2, every: 100, speed: 256, n: 1 }, contact: 3, drop: { chance: 32,  weights: [4, 2, 6, 4] }, capturable: 1 },
    { key: "van",      name: "CASH IN HAND",  points: 10, hp: 1, speed: 224, shot: { kind: 0, every: 0,   speed: 0,   n: 0 }, contact: 3, drop: { chance: 24,  weights: [4, 8, 0, 4] }, capturable: 1 },
    { key: "loan",     name: "LOAN CHARGE",   points: 80, hp: 6, speed: 192, shot: { kind: 3, every: 60,  speed: 320, n: 3 }, contact: 4, drop: { chance: 256, weights: [8, 0, 4, 4] }, capturable: 0 },
    { key: "nudge",    name: "NUDGE LETTER",  points: 15, hp: 1, speed: 256, shot: { kind: 0, every: 0,   speed: 0,   n: 0 }, contact: 2, drop: { chance: 0,   weights: [0, 0, 0, 0] }, capturable: 0 },
    { key: "carousel", name: "VAT CAROUSEL",  points: 60, hp: 2, speed: 288, shot: { kind: 3, every: 80,  speed: 288, n: 4 }, contact: 3, drop: { chance: 128, weights: [4, 4, 4, 4] }, capturable: 1 }
  ]
};
