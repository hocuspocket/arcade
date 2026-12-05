// The Bailiff, an armoured enforcer with a wheel clamp for a fist. A slow grappler: a command grab, a ground
// wave that must be jumped or blocked low, a charge that shrugs off one hit.
module.exports = {
  id: "bailiff", name: "THE BAILIFF", short: "BAILIFF", stage: "pit", playable: true,
  framePatches: ["bailiff-victory", "bailiff-intro", "bailiff-settlement", "bailiff-bound", "bailiff-cross", "bailiff-roundhouse", "bailiff-uppercut", "bailiff-heavy", "bailiff-air-strike"],
  jumpAnim: "bound",
  bio: "HALF MAN, HALF SIEGE ENGINE. HE HAS A WARRANT, A CLAMP WHERE HIS HAND USED TO BE, AND ALL DAY.",
  stats: { walkF: 420, walkB: 340, jumpV: 2700, jumpX: 600, width: 28 },
  // Keep the guarded clamp below the arm out of the steel fist's striking span.
  forwardHitSpan: { cross: 45, heavy: 40 },
  overrides: {
    heavy: { dmg: 140 },
    // The steel-fist cross turns his whole weight and takes longer to recover.
    cross: { seq: [["pchamber", 4], ["cross", 5, "H"], ["pchamber", 12]] },
    // The plated rear boot turns his weight through a slow, committed kick.
    roundhouse: { seq: [["kchamber", 12], ["roundhouse", 6, "H"], ["kchamber", 18]] }
  },
  specials: [
    { id: "seizure", name: "SEIZURE", motion: [4, 6], button: "d", kind: "cgrab",
      seq: [["grab", 8, "H"], ["stance", 18]], dmg: 170, throwRange: 70 },
    { id: "clamp", name: "CLAMP", motion: [2, 2], button: "d", kind: "projectile",
      seq: [["sp2a", 10], ["sp2b", 20]], spawnAt: 1, speed: 900, dmg: 80, life: 90, low: true, shot: "wave" },
    { id: "warrant", name: "WARRANT", motion: [4, 6], button: "b", kind: "rush",
      seq: [["sp3a", 8], ["sp3b", 18, "H"], ["stance", 12]], vx: 1700, dmg: 110, armor: 1, knockdown: true }
  ],
  finisher: { name: "REPOSSESSED", motion: [6, 4, 6], button: "d", range: "close", fx: "clamp" },
  settlement: {"name":"KEYS RETURNED","fx":"keys","setup":"THIS WAS NEVER MINE TO KEEP.","victory":"GO HOME. THE DOOR IS YOURS."},
  ai: { aggression: 50, zoning: 30, antiair: 45, combo: 40 },
  placeholder: { scale: 5, colours: { H: "#C98E6A", S: "#C98E6A", E: "#1A1A1A", G: "#C98E6A", J: "#E8D21E", j: "#B8A515", W: "#1A1A1A", T: "#C8C8C8", P: "#222222", p: "#151515", O: "#0E0E0E", D: "#F1EEDC", d: "#9C9A8C", R: "#F1EEDC" } }
};
