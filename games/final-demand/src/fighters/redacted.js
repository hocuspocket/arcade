// The unlisted witness. A carbon copy survived the Core's first deletion.
module.exports = {
  id: "redacted", name: "REDACTED", short: "REDACTED", stage: "archive",
  playable: false, boss: true, secret: true, portraitSource: "redacted.portrait.png",
  framePatches: ["redacted-intro"],
  bio: "THE CORE ERASED THE WITNESS. IT FORGOT THE CARBON COPY.",
  stats: { walkF: 550, walkB: 460, jumpV: 2850, jumpX: 740, width: 22, health: 1100 },
  overrides: {
    jab: { seq: [["pchamber", 4], ["jab", 4, "H"], ["pchamber", 7]] },
    cross: { seq: [["pchamber", 4], ["cross", 5, "H"], ["pchamber", 10]] },
    heavy: { seq: [["heavywind", 12], ["heavy", 5, "H"], ["heavywind", 16]], dmg: 120 },
    uppercut: { seq: [["coil", 7], ["uppercut", 4, "H"], ["uppertop", 20]], dmg: 130 }
  },
  specials: [
    { id: "sealed", name: "SEALED FILE", motion: [4, 6], button: "d", kind: "projectile",
      seq: [["sp1a", 20], ["sp1b", 24]], spawnAt: 1, spawnX: 64, chargeX: 12,
      speed: 1100, dmg: 75, life: 110, shot: "file", sound: "paperHit" },
    { id: "omitted", name: "OMITTED", motion: [2, 2], button: "d", kind: "teleport",
      seq: [["sp2a", 10], ["sp2a", 6], ["sp2b", 16]], vanishAt: 1, vanish: 6, to: "behind" },
    { id: "objection", name: "OBJECTION", motion: [6, 4], button: "d", kind: "counter",
      seq: [["sp3a", 18], ["stance", 22]], strike: [["sp3b", 6, "H"], ["stance", 18]],
      dmg: 105, knockdown: true }
  ],
  ai: { aggression: 52, zoning: 55, antiair: 55, combo: 48 }
};
