// Vehicle source for cartridge 03. Read by tools/build-mileage.js only.
// This is the ONLY place a 24.8 vehicle constant is written. game.js holds the
// constants that are not vehicle specific (gravity, jump impulse, the turn
// reference speed, the camera lerp and clamps) and nothing else.
//
// Units:
//   top     24.8 pixels per tick. 256 is one pixel per tick, 60 pixels a second.
//   accel   24.8 pixels per tick per tick.
//   brake   the same, subtracted while the brake is held.
//   turn    heading sub units per tick at the reference speed of 4 pixels per
//           tick. Heading is stored 24.8, so 256 sub units is one of the 256
//           heading units and the sine table is indexed by (h greater-shifted
//           by 8) and 255.
//   latKeep 24.8 multiplier on lateral velocity, applied on top of the tile's
//           own figure. Lower is grippier, so the bicycle has the lowest.
//   mass    1 to 10, the design number. invMass is emitted from it.
//   colW    collision box in whole pixels, separate from the 16 by 16 sprite.
//
// Money, all in pence. band is the benefit in kind band, charged as
// band times 400p times events entered. flat is a cash charge per event, which
// is how the van works because the van benefit is an amount and not a band.
// rate 0 means the tapered car rate, 45p then 25p. A non zero rate is a flat
// approved rate with no step, which is the real position for a motorcycle and
// a bicycle. exempt is a bit field: 1 is ULEZ, 2 is the congestion charge.
//
// The order here is the order in palette.js and the order in assets.js, and
// the tool checks all three agree.

module.exports = [
  {
    key: "electric",
    name: "ELECTRIC COMPANY CAR",
    taxRef: "BENEFIT IN KIND BAND 4 FOR 2026-27",
    chargeLine: "BIK BAND 4, CHARGED AT THE END",
    bars: { top: 7, accel: 9, grip: 7, turn: 7, mass: 5 },
    top: 616, accel: 30, brake: 46, turn: 1152, latKeep: 224,
    mass: 5, colW: 10, colH: 10,
    band: 4, flat: 0, rate: 0, pool: 0, exempt: 1, rival: 0
  },
  {
    key: "diesel",
    name: "DIESEL EXEC SALOON",
    taxRef: "TOP BENEFIT IN KIND BAND, 37",
    chargeLine: "BIK BAND 37, CHARGED AT THE END",
    bars: { top: 10, accel: 6, grip: 5, turn: 4, mass: 8 },
    top: 700, accel: 21, brake: 40, turn: 768, latKeep: 248,
    mass: 8, colW: 11, colH: 11,
    band: 37, flat: 0, rate: 0, pool: 0, exempt: 0, rival: 0
  },
  {
    key: "van",
    name: "PANEL VAN",
    taxRef: "FLAT VAN BENEFIT CHARGE, NOT A BAND",
    chargeLine: "FLAT CHARGE 8000P PER EVENT",
    bars: { top: 6, accel: 5, grip: 8, turn: 3, mass: 10 },
    top: 588, accel: 18, brake: 34, turn: 640, latKeep: 212,
    mass: 10, colW: 12, colH: 14,
    band: 0, flat: 8000, rate: 0, pool: 0, exempt: 0, rival: 0
  },
  {
    key: "pool",
    name: "POOL CAR",
    taxRef: "NO CHARGE IF THE POOL CAR TEST IS MET",
    chargeLine: "NO CHARGE, POOL CAR TEST APPLIES",
    bars: { top: 8, accel: 7, grip: 6, turn: 6, mass: 6 },
    top: 644, accel: 24, brake: 42, turn: 1024, latKeep: 236,
    mass: 6, colW: 10, colH: 10,
    band: 0, flat: 0, rate: 0, pool: 1, exempt: 0, rival: 0
  },
  {
    key: "pickup",
    name: "DOUBLE-CAB PICKUP",
    taxRef: "RECLASSIFIED AS A CAR FROM APRIL 2025",
    chargeLine: "BIK BAND 30, CHARGED AT THE END",
    bars: { top: 7, accel: 6, grip: 7, turn: 5, mass: 9 },
    top: 616, accel: 21, brake: 40, turn: 896, latKeep: 224,
    mass: 9, colW: 12, colH: 12,
    band: 30, flat: 0, rate: 0, pool: 0, exempt: 0, rival: 0
  },
  {
    key: "moped",
    name: "COURIER MOPED",
    taxRef: "APPROVED RATE FOR MOTORCYCLES, 24P",
    chargeLine: "FLAT RATE 24P, NO TAPER",
    bars: { top: 6, accel: 8, grip: 6, turn: 9, mass: 2 },
    top: 588, accel: 27, brake: 44, turn: 1408, latKeep: 236,
    mass: 2, colW: 7, colH: 10,
    band: 0, flat: 0, rate: 24, pool: 0, exempt: 3, rival: 0
  },
  {
    key: "bicycle",
    name: "THE BICYCLE",
    taxRef: "APPROVED RATE FOR A BICYCLE, 20P",
    chargeLine: "FLAT RATE 20P, NO TAPER",
    bars: { top: 5, accel: 10, grip: 9, turn: 10, mass: 1 },
    top: 560, accel: 34, brake: 50, turn: 1536, latKeep: 200,
    mass: 1, colW: 6, colH: 8,
    band: 0, flat: 0, rate: 20, pool: 0, exempt: 3, rival: 0
  },
  {
    key: "hmrcvan",
    name: "HMRC COMPLIANCE VAN",
    taxRef: "RIVAL ONLY",
    chargeLine: "NEVER YIELDS, NEVER FALLS OFF",
    bars: { top: 7, accel: 6, grip: 7, turn: 4, mass: 10 },
    top: 616, accel: 21, brake: 38, turn: 768, latKeep: 224,
    mass: 10, colW: 12, colH: 14,
    band: 0, flat: 0, rate: 0, pool: 0, exempt: 0, rival: 1
  }
];
