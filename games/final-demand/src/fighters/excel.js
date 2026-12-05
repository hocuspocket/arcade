// Excel Marlow, the accountant reborn as a ledger warrior. Balanced: a projectile,
// a rising uppercut and a teleport. See src/moves.js for the shared moves and units.
module.exports = {
  id: "excel", name: "EXCEL MARLOW", short: "EXCEL", stage: "temple", playable: true,
  framePatches: ["excel-victory", "excel-intro", "excel-settlement", "excel-cross", "excel-somersault", "excel-roundhouse", "excel-heavy"],
  jumpAnim: "somersault",
  bio: "THE ACCOUNTANT WHO FILED EIGHTEEN RETURNS BY MIDNIGHT AND WOKE UP WITH THE LEDGER BURNED INTO HIS SKIN.",
  stats: { walkF: 600, walkB: 450, jumpV: 2900, jumpX: 700, width: 24 },
  // Keep the hair and headband behind the overhand contact.
  forwardHitSpan: { heavy: 32 },
  // A planted rear-hand cross trades a longer opening for its extra reach.
  overrides: {
    cross: { seq: [["pchamber", 4], ["cross", 5, "H"], ["pchamber", 10]] },
    roundhouse: { seq: [["kchamber", 10], ["roundhouse", 6, "H"], ["kchamber", 16]] }
  },
  specials: [
    { id: "ref", name: "#REF!", motion: [4, 6], button: "d", kind: "projectile",
      seq: [["sp1a", 8], ["sp1b", 18]], spawnAt: 1, speed: 1280, dmg: 90, life: 120, shot: "cell" },
    { id: "autosum", name: "AUTOSUM", motion: [6, 2, 3], button: "d", kind: "rise",
      seq: [["coil", 4], ["sp2a", 6, "H"], ["sp2b", 20, "H"]], vx: 600, vy: 3200, invul: 8, dmg: 130, launch: 2600 },
    { id: "ctrlz", name: "CTRL+Z", motion: [2, 2], button: "d", kind: "teleport",
      seq: [["sp3a", 10], ["sp3b", 12]], vanish: 14, to: "behind" }
  ],
  finisher: { name: "FILED", motion: [6, 6, 4], button: "d", range: "close", fx: "paperwork" },
  settlement: {"name":"TEA BREAK","fx":"tea","setup":"THE CLOCK CAN WAIT.","victory":"NO ONE GETS WRITTEN OFF."},
  ai: { aggression: 55, zoning: 50, antiair: 60, combo: 50 },
  placeholder: { scale: 5, colours: { H: "#2A1F1A", S: "#E0A47C", E: "#1A1A1A", G: "#101010", J: "#1F2E5C", j: "#15204A", W: "#F2F2EE", T: "#C0392B", P: "#1F2E5C", p: "#15204A", O: "#121212", D: "#F1EEDC", d: "#9C9A8C", R: "#F1EEDC" } }
};
