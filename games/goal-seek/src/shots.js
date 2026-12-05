// Goal Seek super shots. Read by tools/build-goal-seek.js only.
//
// A super shot is a short program the ball flies instead of its physics. It is
// written in shot space: u runs toward the goal being attacked, v across the pitch
// (its sign follows the aim, so a program written to bend left bends right from the
// other wing), z up. Every program ends at the target: a point on the goal line inside
// the mouth at height tz px, picked at release. Segments:
//
//   ["travel", frac, speed, axis, amp, half]
//       fly frac/256 of the way from here to the target at speed sixteenths of a px a
//       tick, bent by amp px of a sine on axis (0 none, 1 across, 2 up) that makes half
//       half-turns, so it starts and ends on the straight line
//   ["move", du, dv, dz, ticks]   a straight move of du, dv, dz px in shot space
//   ["loop", r, ticks, plane]     a full circle of radius r px that ends where it began,
//                                 plane 1 flat on the pitch, 2 standing up
//   ["hold", ticks]               hang where it is
//
// The last segment must be a travel of 256: that is what lands it on the target, and
// the build tool flies every program from nine launch points to check it does, inside
// the world and inside 240 ticks.
//
// Flags:
//   A  aims at the side of the goal furthest from the keeper (decided at release)
//   B  big ball            W  carries the keeper into the net unless his keeping is 13 or more
//   K  flattens outfield players it touches          P  passes through outfield players
//   G  turns invisible for stretches of its flight    S  flies with ghosts decoys (ghosts says how many)
//   R  comes back once after a save                   F  fire trail   I  ice trail   T  sparkle trail
// power is what a keeper's catch is contested against, out of 256.
module.exports = {
  shots: [
    { key: "goalseek",   name: "GOAL SEEK",          power: 196, tz: 12, flags: "AT",
      segs: [["travel", 256, 104, 1, 36, 1]] },
    { key: "vlookup",    name: "VLOOKUP",            power: 184, tz: 6, flags: "T",
      segs: [["move", 24, 0, 64, 16], ["hold", 6], ["travel", 256, 112, 0, 0, 0]] },
    { key: "pivot",      name: "PIVOT",              power: 176, tz: 10, flags: "",
      segs: [["travel", 96, 96, 0, 0, 0], ["move", 0, 56, 0, 8], ["travel", 256, 112, 0, 0, 0]] },
    { key: "carryfwd",   name: "CARRY FORWARD",      power: 200, tz: 10, flags: "F",
      segs: [["travel", 112, 40, 0, 0, 0], ["travel", 256, 144, 0, 0, 0]] },
    { key: "rounding",   name: "ROUNDING",           power: 172, tz: 8, flags: "",
      segs: [["travel", 64, 96, 0, 0, 0], ["move", 0, 24, 0, 4], ["travel", 96, 96, 0, 0, 0], ["move", 0, -48, 0, 6],
             ["travel", 128, 96, 0, 0, 0], ["move", 0, 24, 0, 4], ["travel", 256, 112, 0, 0, 0]] },
    { key: "circular",   name: "CIRCULAR REF",       power: 180, tz: 12, flags: "T",
      segs: [["travel", 96, 96, 0, 0, 0], ["loop", 26, 32, 1], ["travel", 256, 112, 0, 0, 0]] },
    { key: "marginal",   name: "MARGINAL RELIEF",    power: 176, tz: 2, flags: "",
      segs: [["travel", 256, 104, 2, 22, 1]] },
    { key: "expensing",  name: "FULL EXPENSING",     power: 232, tz: 12, flags: "BWK",
      segs: [["travel", 256, 88, 0, 0, 0]] },
    { key: "patentbox",  name: "PATENT BOX",         power: 176, tz: 10, flags: "",
      segs: [["move", 40, 0, 0, 8], ["move", 0, 40, 0, 8], ["move", 40, 0, 0, 8], ["move", 0, -40, 0, 8], ["travel", 256, 112, 0, 0, 0]] },
    { key: "carryback",  name: "LOSS CARRY BACK",    power: 208, tz: 10, flags: "F",
      segs: [["move", -40, 0, 16, 16], ["hold", 4], ["travel", 256, 144, 0, 0, 0]] },
    { key: "doubletax",  name: "DOUBLE TAX TREATY",  power: 184, tz: 10, flags: "S", ghosts: 1,
      segs: [["travel", 256, 104, 1, 40, 1]] },
    { key: "audittrail", name: "AUDIT TRAIL",        power: 196, tz: 8, flags: "PF",
      segs: [["travel", 256, 120, 0, 0, 0]] },

    { key: "shellgame",  name: "SHELL GAME",         power: 176, tz: 10, flags: "S", ghosts: 2,
      segs: [["travel", 256, 100, 1, 44, 1]] },
    { key: "remittance", name: "REMITTANCE",         power: 180, tz: 12, flags: "",
      segs: [["travel", 128, 96, 1, 72, 1], ["travel", 256, 112, 0, 0, 0]] },
    { key: "pumpdump",   name: "PUMP AND DUMP",      power: 200, tz: 4, flags: "F",
      segs: [["move", 32, 0, 72, 20], ["hold", 8], ["travel", 256, 152, 0, 0, 0]] },
    { key: "umbrella",   name: "UMBRELLA",           power: 168, tz: 14, flags: "I",
      segs: [["move", 32, 0, 56, 16], ["travel", 256, 56, 1, 20, 3]] },
    { key: "offbooks",   name: "OFF THE BOOKS",      power: 184, tz: 10, flags: "G",
      segs: [["travel", 256, 108, 0, 0, 0]] },
    { key: "boxoffice",  name: "BOX OFFICE",         power: 228, tz: 12, flags: "BWK",
      segs: [["travel", 256, 92, 0, 0, 0]] },
    { key: "carousel",   name: "CAROUSEL",           power: 180, tz: 10, flags: "T",
      segs: [["travel", 96, 96, 0, 0, 0], ["loop", 28, 30, 1], ["loop", 28, 30, 1], ["travel", 256, 112, 0, 0, 0]] },
    { key: "discovery",  name: "DISCOVERY",          power: 212, tz: 10, flags: "AR",
      segs: [["travel", 256, 112, 1, 28, 1]] }
  ]
};
