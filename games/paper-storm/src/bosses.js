// Boss records for cartridge 02, Paper Storm. Read by tools/build-paper-storm.js only.
//
// One shape for all eight; the cartridge's boss machine branches on move.
//   spr        sprite name: a grid in src/sprites.js (two frames) or a painting in src/art/art.json (one)
//   hw, hh     the hit box, half the hull in pixels: a shot lands inside it, the drone stays out of
//              it, bullets leave from its lower edge. A grid sprite may leave them out and take
//              half its own size; a painting must say, since its wings and fins lie outside the hull
//   arena      0 or left out: the scroll holds while it flies. Otherwise the number of 48 row
//              bands of backdrop, straight above its arrival point, that repeat under it while it
//              is fought, so the ground keeps moving. The scene must paint those bands to loop,
//              the boss must arrive on a multiple of 48, and no event may fall inside them.
//   rotor      0 or left out, or the radius in px of a main rotor the cartridge spins over the
//              painting, centred on the boss (a painting is one frame, so blades painted on it
//              would stand still): the helicopter is painted with only the hub
//   flame      0 or left out, or the length in px of an exhaust the cartridge flickers under the
//              painting while the engine burns (the rocket: rising and hanging, not falling)
//   faces      1: the painting faces right and is mirrored while the boss flies left (the seaplane,
//              which crosses the screen nose first); only for move 2
//   hp, points served at zero hp; y is the hover height in px
//   move       0 sweep left and right between sweepMin and sweepMax at speed (24.8)
//              1 the same with a vertical bob of bobAmp px over bobPeriod ticks
//              2 seaplane: a low strafe across the screen at lowY, then a climb and a
//                hover of openFor ticks, then back
//              3 rocket: rises from below the screen in a random lane, hangs openFor
//                ticks drifting toward the drone, falls off the bottom, returns
//              4 phoenix: sweeps, and every openEvery ticks swoops down to lowY and
//                back over openFor ticks, firing at the bottom
//   openEvery, openFor   the SWEEP to OPEN cycle (a hover, a bank, a swoop); 0 never
//   steel      bit 0 hits count only while OPEN; bit 1 hits count only on sprite rows
//              weakY0 to weakY1; 0 always open
//   fire       kind as enemies (1 straight, 2 aimed, 3 fan of n), every N ticks, at
//              speed 24.8; fireOpen 1 fires only while OPEN
//   spawn      drops spawnCount enemies of spawnType on pattern spawnPat every spawnEvery
//   shells     1 fires the jet's splitting Shell Co every shellEvery ticks
//   lift       px the boss rises per hit (the balloon), sinking back slowly
//   contact    bar units for flying into it
//   phase2     key of the record it re-forms as at zero hp, "" to land; phase2Bonus the
//              points for forcing the change
//   landY      where it comes to rest under the FILED banner

module.exports = {
  bosses: {
    glider:   { name: "GIFT AID GLIDER",       spr: "glider",   hw: 42, hh: 10, arena: 5, hp: 22, points: 300,  y: 60,  move: 1, sweepMin: 40, sweepMax: 280, speed: 192, bobAmp: 24, bobPeriod: 160,
                openEvery: 0,   openFor: 0,   steel: 0, weakY0: 0, weakY1: 0, fireKind: 2, fireEvery: 150, fireN: 2, fireSpeed: 288, fireOpen: 0,
                spawnEvery: 0, spawnType: "", spawnPat: "", spawnCount: 0, shells: 0, shellEvery: 0, lift: 0, lowY: 0, contact: 3, phase2: "", phase2Bonus: 0, landY: 196 },
    zeppelin: { name: "FILM SCHEME ZEPPELIN",  spr: "zeppelin", hw: 54, hh: 19, hp: 60, points: 1000, y: 56,  move: 0, sweepMin: 62, sweepMax: 258, speed: 96,  bobAmp: 0,  bobPeriod: 0,
                openEvery: 0,   openFor: 0,   steel: 0, weakY0: 0, weakY1: 0, fireKind: 3, fireEvery: 180, fireN: 3, fireSpeed: 320, fireOpen: 0,
                spawnEvery: 420, spawnType: "umbrella", spawnPat: "dive", spawnCount: 2, shells: 0, shellEvery: 0, lift: 0, lowY: 0, contact: 3, phase2: "", phase2Bonus: 0, landY: 196 },
    seaplane: { name: "SDLT SEAPLANE",         spr: "seaplane", hw: 22, hh: 37, faces: 1, arena: 5, hp: 26, points: 400,  y: 56,  move: 2, sweepMin: -36, sweepMax: 356, speed: 384, bobAmp: 0,  bobPeriod: 0,
                openEvery: 0,   openFor: 120, steel: 1, weakY0: 0, weakY1: 0, fireKind: 3, fireEvery: 30,  fireN: 3, fireSpeed: 288, fireOpen: 1,
                spawnEvery: 0, spawnType: "", spawnPat: "", spawnCount: 0, shells: 0, shellEvery: 0, lift: 0, lowY: 150, contact: 4, phase2: "", phase2Bonus: 0, landY: 196 },
    heli:     { name: "BIG FOUR HELICOPTER",   spr: "heli",     hw: 16, hh: 31, rotor: 36, hp: 54, points: 1500, y: 58,  move: 0, sweepMin: 60, sweepMax: 260, speed: 192, bobAmp: 0,  bobPeriod: 0,
                openEvery: 300, openFor: 90,  steel: 1, weakY0: 0, weakY1: 0, fireKind: 2, fireEvery: 45,  fireN: 1, fireSpeed: 288, fireOpen: 1,
                spawnEvery: 240, spawnType: "umbrella", spawnPat: "dive", spawnCount: 1, shells: 0, shellEvery: 0, lift: 0, lowY: 0, contact: 3, phase2: "", phase2Bonus: 0, landY: 196 },
    rocket:   { name: "R AND D ROCKET",        spr: "rocket",   hw: 14, hh: 40, flame: 12, arena: 5, hp: 26, points: 500,  y: 60,  move: 3, sweepMin: 48, sweepMax: 272, speed: 512, bobAmp: 0,  bobPeriod: 0,
                openEvery: 60,  openFor: 120, steel: 2, weakY0: 66, weakY1: 79, fireKind: 3, fireEvery: 52,  fireN: 3, fireSpeed: 320, fireOpen: 1,
                spawnEvery: 0, spawnType: "", spawnPat: "", spawnCount: 0, shells: 0, shellEvery: 0, lift: 0, lowY: 290, contact: 4, phase2: "", phase2Bonus: 0, landY: 196 },
    phoenix:  { name: "PHOENIX CO",            spr: "phoenix",  hw: 42, hh: 14, hp: 60, points: 2000, y: 48,  move: 4, sweepMin: 40, sweepMax: 280, speed: 256, bobAmp: 0,  bobPeriod: 0,
                openEvery: 240, openFor: 90,  steel: 0, weakY0: 0, weakY1: 0, fireKind: 3, fireEvery: 0,   fireN: 5, fireSpeed: 320, fireOpen: 1,
                spawnEvery: 0, spawnType: "", spawnPat: "", spawnCount: 0, shells: 0, shellEvery: 0, lift: 0, lowY: 140, contact: 4, phase2: "phoenix2", phase2Bonus: 500, landY: 196 },
    phoenix2: { name: "PHOENIX CO",            spr: "phoenix2", hw: 40, hh: 14, hp: 32, points: 2000, y: 48,  move: 4, sweepMin: 40, sweepMax: 280, speed: 320, bobAmp: 0,  bobPeriod: 0,
                openEvery: 180, openFor: 90,  steel: 1, weakY0: 0, weakY1: 0, fireKind: 3, fireEvery: 0,   fireN: 7, fireSpeed: 320, fireOpen: 1,
                spawnEvery: 0, spawnType: "", spawnPat: "", spawnCount: 0, shells: 0, shellEvery: 0, lift: 0, lowY: 140, contact: 4, phase2: "", phase2Bonus: 0, landY: 196 },
    balloon:  { name: "OFFSHORE TRUST BALLOON", spr: "balloon", hp: 24, points: 600,  y: 64,  move: 1, sweepMin: 60, sweepMax: 260, speed: 96,  bobAmp: 8,  bobPeriod: 128,
                openEvery: 0,   openFor: 0,   steel: 2, weakY0: 24, weakY1: 31, fireKind: 1, fireEvery: 90,  fireN: 1, fireSpeed: 256, fireOpen: 0,
                spawnEvery: 200, spawnType: "shell", spawnPat: "dive", spawnCount: 1, shells: 0, shellEvery: 0, lift: 6, lowY: 0, contact: 3, phase2: "", phase2Bonus: 0, landY: 196 },
    jet:      { name: "PANAMA JET",            spr: "jet",      hp: 56, points: 3000, y: 40,  move: 0, sweepMin: 40, sweepMax: 280, speed: 320, bobAmp: 0,  bobPeriod: 0,
                openEvery: 240, openFor: 80,  steel: 1, weakY0: 0, weakY1: 0, fireKind: 3, fireEvery: 30,  fireN: 3, fireSpeed: 352, fireOpen: 1,
                spawnEvery: 0, spawnType: "", spawnPat: "", spawnCount: 0, shells: 1, shellEvery: 70, lift: 0, lowY: 0, contact: 4, phase2: "", phase2Bonus: 0, landY: 196 }
  }
};
