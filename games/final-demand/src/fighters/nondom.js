// Lady Non-Dom, a vampire countess who lives nowhere. Zoning: a boomerang, a sidestep through the
// opponent, a counter stance.
module.exports = {
  id: "nondom", name: "LADY NON-DOM", short: "NON-DOM", stage: "castle", playable: true,
  framePatches: ["nondom-low", "nondom-victory", "nondom-intro", "nondom-settlement", "nondom-flight", "nondom-cross", "nondom-roundhouse", "nondom-heavy", "nondom-air-strike"],
  bio: "DOMICILED NOWHERE FOR FOUR HUNDRED YEARS. SHE CASTS NO REFLECTION AND NO TAX RETURN.",
  jumpAnim: "bound",
  stats: { walkF: 520, walkB: 460, jumpV: 2850, jumpX: 700, width: 22 },
  // Keep the hair and shoulder behind the gloved chopping hand.
  forwardHitSpan: { heavy: 22 },
  // The backhand and long heel strike commit to their painted reach.
  overrides: {
    cross: { seq: [["pchamber", 4], ["cross", 5, "H"], ["pchamber", 10]] },
    roundhouse: { seq: [["kchamber", 12], ["roundhouse", 6, "H"], ["kchamber", 18]] }
  },
  specials: [
    { id: "remittance", name: "REMITTANCE", motion: [4, 6], button: "d", kind: "projectile",
      seq: [["sp1a", 8], ["sp1b", 20]], spawnAt: 1, speed: 1200, dmg: 75, life: 100, boomerang: true, shot: "boomerang" },
    { id: "domicile", name: "DOMICILE", motion: [2, 2], button: "d", kind: "teleport",
      seq: [["sp2a", 8], ["sp2b", 10]], vanish: 10, to: "through" },
    { id: "trust", name: "TRUST", motion: [6, 4], button: "d", kind: "counter",
      seq: [["sp3a", 24], ["stance", 14]], strike: [["sp3b", 8, "H"], ["stance", 10]], dmg: 120, knockdown: true }
  ],
  finisher: { name: "DISINHERITED", motion: [4, 6, 6], button: "d", range: "close", fx: "estate" },
  settlement: {"name":"ROOTED","fx":"roots","setup":"AN ADDRESS CAN START SMALL.","victory":"STAY AS LONG AS YOU LIKE."},
  ai: { aggression: 45, zoning: 70, antiair: 55, combo: 45 },
  placeholder: { scale: 5, colours: { H: "#C8CCD0", S: "#EBC3A3", E: "#1A1A1A", G: "#EBC3A3", J: "#4F6B3A", j: "#3E5530", W: "#1F2E5C", T: "#F2F0E6", P: "#EDE3C8", p: "#D5C9A8", O: "#0F0F0F", D: "#F1EEDC", d: "#9C9A8C", R: "#F1EEDC" } }
};
