// Ground targets for cartridge 02, Paper Storm. Read by tools/build-paper-storm.js only.
//
// An evader's assets do not fly. They sit on the ground and scroll with the city: a brass
// plate office, a safe on a roof, a tax counsel at a desk who answers back, a cash van on
// its rounds, a superyacht moored on the Thames, a speedboat racing up it, a battery of
// fireworks on Bournemouth Pier that answers with a fan of sparks. A stage places them with { at, ground, x } events (src/stages.js). The drone's
// own shot files one when nothing in the air is in its way, and a filed asset leaves a
// stamp on the ground that scrolls away with it. They are not schemes: they pay flat
// points, never join a squad, and a file keeps a chain alive without adding to it.
//
//   spr        the grid in src/sprites.js (ground: true, so it may use the scenery ramps)
//   hp         hits to file it
//   points     flat, no chain multiplier
//   hw, hh     half the box a shot must land in, in pixels
//   fireEvery  0, or ticks between aimed letters while it is on screen
//   speed      0, or how fast it drives up the strip, 24.8 px a tick (a convoy)
//   drop       1 if filing it always drops a pickup
//   fan        0, or fire a fan of this many pellets instead of an aimed letter (the pier's fireworks)

module.exports = {
  grounds: [
    { key: "kiosk",   name: "BRASS PLATE", spr: "kiosk",   hp: 1, points: 20,  hw: 6, hh: 6, fireEvery: 0,   speed: 0,  drop: 0 },
    { key: "safe",    name: "SAFE",        spr: "safe",    hp: 3, points: 100, hw: 7, hh: 7, fireEvery: 0,   speed: 0,  drop: 1 },
    { key: "desk",    name: "TAX COUNSEL", spr: "desk",    hp: 2, points: 60,  hw: 7, hh: 6, fireEvery: 110, speed: 0,  drop: 0 },
    { key: "cashvan", name: "CASH VAN",    spr: "cashvan", hp: 1, points: 30,  hw: 4, hh: 7, fireEvery: 0,   speed: 96, drop: 0 },
    { key: "superyacht", name: "SUPERYACHT", spr: "superyacht", hp: 4, points: 150, hw: 6, hh: 14, fireEvery: 0, speed: 0,   drop: 1 },
    { key: "speedboat", name: "SPEEDBOAT",   spr: "speedboat",  hp: 1, points: 40,  hw: 3, hh: 6,  fireEvery: 0, speed: 192, drop: 0 },
    { key: "launcher",  name: "FIREWORKS",   spr: "launcher",   hp: 2, points: 80,  hw: 5, hh: 5,  fireEvery: 80, speed: 0, drop: 0, fan: 3 }
  ]
};
