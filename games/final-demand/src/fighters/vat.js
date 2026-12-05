// VAT, the sub-boss: a giant of bubbling green sludge in a cracked iron vat. Slow,
// heavy, and it adds itself to everything. Not playable.
module.exports = {
  id: "vat", name: "VAT", short: "VAT", stage: "vat", playable: false, boss: true,
  framePatches: ["vat-motion", "vat-strikes", "vat-cross", "vat-victory", "vat-reactions", "vat-thrown", "vat-uppercut", "vat-airborne", "vat-intro", "vat-compression", "vat-roundhouse"],
  jumpAnim: "bound",
  // Recoil and compression can fold the silhouette without changing target geometry.
  hurtboxFrom: { hitbody: "hithigh", dizzy2: "stance", uppertop: "uppercut", crouchdown: "crouch", jumpcrouch: "crouch" },
  projectileArt: true,
  bio: "TWENTY PER CENT OF EVERYTHING, FOREVER. IT HAS BEEN BUBBLING SINCE 1973 AND IT IS STILL GROWING.",
  stats: { walkF: 380, walkB: 300, jumpV: 2500, jumpX: 520, width: 38, health: 1200 },
  // Giant reach buys damage, not player-speed startup. The heavy can be baited.
  overrides: {
    heavy: { seq: [["heavywind", 20], ["heavy", 8, "H"], ["heavywind", 24]], dmg: 170 },
    frontkick: { seq: [["kchamber", 10], ["frontkick", 6, "H"], ["kchamber", 18]], dmg: 95 },
    roundhouse: { seq: [["kchamber", 12], ["roundhouse", 6, "H"], ["kchamber", 20]], dmg: 110 },
    jab: { seq: [["pchamber", 6], ["jab", 5, "H"], ["pchamber", 12]], dmg: 55 },
    cross: { seq: [["pchamber", 8], ["cross", 5, "H"], ["pchamber", 18]] },
    // The quick grab is weaker than the committed REVERSE CHARGE.
    throw: { dmg: 100 }
  },
  specials: [
    { id: "standard", name: "STANDARD RATE", motion: [4, 6], button: "b", kind: "rush",
      seq: [["sp1a", 20], ["sp1b", 22, "H"], ["stance", 24]], vx: 1500, dmg: 140, armor: 2, knockdown: true },
    { id: "added", name: "ADDED VALUE", motion: [4, 6], button: "d", kind: "projectile",
      seq: [["sp2a", 28], ["sp2b", 30]], spawnAt: 1, spawnX: 100, spawnY: 106, chargeX: 50, speed: 1000, dmg: 100, life: 130, shot: "cell", shotArt: "sludge", sound: "sludgeHit" },
    { id: "reverse", name: "REVERSE CHARGE", motion: [2, 2], button: "d", kind: "cgrab",
      seq: [["grab", 10], ["grab", 2, "H"], ["stance", 28]], dmg: 190, throwRange: 80 }
  ],
  ai: { aggression: 60, zoning: 45, antiair: 50, combo: 50 },
  placeholder: { scale: 6, colours: { H: "#3DFF8B", S: "#5BD46F", E: "#FFE14A", G: "#5BD46F", J: "#4A4E55", j: "#2E3136", W: "#3DFF8B", T: "#16A35A", P: "#4A4E55", p: "#2E3136", O: "#2A2C30", D: "#3DFF8B", d: "#16A35A", R: "#3DFF8B" } }
};
