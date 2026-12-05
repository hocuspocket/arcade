// The Algorithm, the final boss: a towering god of green code, HMRC's AI from Red Tape. Floats, fills
// the screen with data, teleports. Not playable.
module.exports = {
  id: "algorithm", name: "THE ALGORITHM", short: "ALGORITHM", stage: "core", playable: false, boss: true,
  framePatches: ["algorithm-motion", "algorithm-special", "algorithm-ground", "algorithm-strikes", "algorithm-victory", "algorithm-reactions", "algorithm-thrown", "algorithm-uppercut", "algorithm-airborne", "algorithm-intro", "algorithm-compression"],
  jumpAnim: "bound",
  // Painted compression keeps the established takeoff and landing targets.
  hurtboxFrom: { hitbody: "hithigh", uppertop: "uppercut", crouchdown: "crouch", jumpcrouch: "crouch" },
  projectileArt: true,
  bio: "MAKING TAX DIGITAL, ONE TAXPAYER AT A TIME. IT HAS ALREADY READ THIS SENTENCE.",
  stats: { walkF: 460, walkB: 460, jumpV: 2700, jumpX: 600, width: 34, health: 1400 },
  // Its range and health are formidable; committing to a read leaves an opening.
  overrides: {
    heavy: { seq: [["heavywind", 16], ["heavy", 6, "H"], ["heavywind", 20]], dmg: 160 },
    frontkick: { seq: [["kchamber", 8], ["frontkick", 5, "H"], ["kchamber", 16]], dmg: 90 },
    // The wider heel strike needs a readable windup and a punishable recovery.
    roundhouse: { seq: [["kchamber", 16], ["roundhouse", 6, "H"], ["kchamber", 24]] },
    jab: { seq: [["pchamber", 5], ["jab", 4, "H"], ["pchamber", 10]] },
    cross: { seq: [["pchamber", 6], ["cross", 5, "H"], ["pchamber", 14]] },
    // Its tall anti-air commits early and leaves time to punish a close block.
    uppercut: { seq: [["coil", 10], ["uppercut", 4, "H"], ["uppertop", 24]] },
    throw: { dmg: 110 }
  },
  specials: [
    { id: "stream", name: "DATA STREAM", motion: [4, 6], button: "d", kind: "projectile",
      // Move the emitter to the open palm. Eight more startup ticks preserve
      // the old travel warning at distance despite the longer launch reach.
      seq: [["sp1a", 22], ["sp1b", 26]], spawnAt: 1, spawnX: 80, chargeX: 34, speed: 1500, dmg: 90, life: 100, shot: "data", shotArt: "stream", sound: "dataHit" },
    { id: "storm", name: "CELL STORM", motion: [2, 2], button: "d", kind: "projectile",
      seq: [["sp2a", 34], ["sp2b", 28]], spawnAt: 1, spawnX: 72, speed: 700, dmg: 110, life: 140, low: true, shot: "wave", shotArt: "storm", sound: "waveHit" },
    { id: "relocate", name: "RELOCATE", motion: [6, 4], button: "d", kind: "teleport",
      // Fold the arms before disappearing: the tell can be interrupted.
      seq: [["sp3a", 6], ["sp3a", 6], ["sp3b", 14]], vanishAt: 1, vanish: 6, to: "behind" }
  ],
  ai: { aggression: 65, zoning: 60, antiair: 65, combo: 60 },
  placeholder: { scale: 6, colours: { H: "#16A35A", S: "#3DFF8B", E: "#FFFFFF", G: "#FFFFFF", J: "#0F5E35", j: "#0A3D23", W: "#3DFF8B", T: "#FFFFFF", P: "#0F5E35", p: "#0A3D23", O: "#16A35A", D: "#3DFF8B", d: "#0F5E35", R: "#3DFF8B" } }
};
