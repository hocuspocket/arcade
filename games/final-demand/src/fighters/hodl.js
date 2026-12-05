// Hodl, a glitching cyber-ninja miner. Aerial and erratic: a rocketing rise, a dive kick from
// the air, a low slide.
module.exports = {
  id: "hodl", name: "HODL", short: "HODL", stage: "wastes", playable: true,
  framePatches: ["hodl-victory", "hodl-intro", "hodl-settlement", "hodl-somersault", "hodl-cross", "hodl-roundhouse", "hodl-heavy", "hodl-air-strike"],
  bio: "MINED HIMSELF INTO THE CHAIN. UP FOUR THOUSAND PER CENT SINCE TUESDAY, DOWN SINCE LUNCH.",
  jumpAnim: "somersault",
  stats: { walkF: 600, walkB: 520, jumpV: 3150, jumpX: 820, width: 22 },
  // The strapped pick is behind the punch, outside its striking span.
  forwardHitSpan: { cross: 33, heavy: 32 },
  overrides: {
    cross: { seq: [["pchamber", 3], ["cross", 5, "H"], ["pchamber", 9]] },
    // The planted turn extends his boot while committing to a visible recovery.
    roundhouse: { seq: [["kchamber", 8], ["roundhouse", 6, "H"], ["kchamber", 14]] }
  },
  specials: [
    { id: "pump", name: "PUMP", motion: [6, 2, 3], button: "d", kind: "rise",
      seq: [["coil", 4], ["sp1a", 8, "H"], ["sp1b", 22, "H"]], vx: 300, vy: 3600, invul: 6, dmg: 120, launch: 2800 },
    { id: "dump", name: "DUMP", motion: [2], button: "d", kind: "dive", air: true,
      seq: [["sp2a", 4], ["sp2b", 40, "H"]], vx: 1400, vy: -2200, dmg: 95, knockdown: true },
    { id: "rugpull", name: "RUG PULL", motion: [4, 6], button: "b", kind: "rush",
      seq: [["sp3a", 4], ["sp3b", 18, "H"], ["crouch", 14]], vx: 1800, dmg: 70, zone: "low", knockdown: true, sweep: true }
  ],
  finisher: { name: "LIQUIDATED", motion: [6, 6, 6], button: "d", range: "far", fx: "crash" },
  settlement: {"name":"COLD STORAGE","fx":"ice","setup":"TIME TO COOL THE MARKET.","victory":"SOME THINGS ARE BETTER SHARED."},
  ai: { aggression: 70, zoning: 25, antiair: 40, combo: 55 },
  placeholder: { scale: 5, colours: { H: "#F2E38B", S: "#E2A982", E: "#1A1A1A", G: "#58D6FF", J: "#151515", j: "#0A0A0A", W: "#2BD46F", T: "#E4463C", P: "#8A8F96", p: "#6A6F76", O: "#F4F4F4", D: "#F2B632", d: "#B8862A", R: "#F2B632" } }
};
