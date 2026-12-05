// Shell, an offshore sea-sorcerer: a crustacean demon in a spiral shell. Tricky: a
// teleport into the shell, three shells of which two are decoys, a pincer.
module.exports = {
  id: "shell", name: "SHELL", short: "SHELL", stage: "abyss", playable: true,
  framePatches: ["shell-victory", "shell-intro", "shell-settlement", "shell-recoil", "shell-hop", "shell-cross", "shell-roundhouse", "shell-heavy"],
  // Sheet 02 left a detached neighbour above walk2. Keep the body at its native anchor.
  frameCrops: { walk2: [0, 35, 71, 140] },
  bio: "REGISTERED IN SIX JURISDICTIONS AND NONE. WHAT LIVES IN THE SHELL HAS NEVER PAID A PENNY.",
  jumpAnim: "bound",
  stats: { walkF: 560, walkB: 500, jumpV: 2900, jumpX: 720, width: 23 },
  // Narrow limb searches keep the guarded claw and robe out of each strike.
  forwardHitSpan: { cross: 31, roundhouse: 22, heavy: 34 },
  overrides: {
    cross: { seq: [["pchamber", 4], ["cross", 5, "H"], ["pchamber", 11]] },
    // His heavy shell turns over a planted foot before returning to guard.
    roundhouse: { seq: [["kchamber", 10], ["roundhouse", 6, "H"], ["kchamber", 16]] }
  },
  specials: [
    { id: "offshore", name: "OFFSHORE", motion: [2, 2], button: "d", kind: "teleport",
      seq: [["sp1a", 10], ["sp1b", 12]], vanish: 16, to: "behind" },
    { id: "shellgame", name: "SHELL GAME", motion: [4, 6], button: "d", kind: "projectile",
      seq: [["sp2a", 8], ["sp2b", 20]], spawnAt: 1, speed: 1100, dmg: 80, life: 110, decoys: 2, shot: "shell" },
    { id: "pincer", name: "PINCER", motion: [6, 2, 3], button: "a", kind: "strike",
      seq: [["sp3a", 8], ["sp3b", 6, "H"], ["sp3a", 12]], dmg: 120, push: 20, reach: 24, knockdown: true }
  ],
  finisher: { name: "STRUCK OFF", motion: [2, 2, 6], button: "d", range: "far", fx: "offshore" },
  settlement: {"name":"SAFE HARBOUR","fx":"boat","setup":"THERE IS ROOM FOR ONE MORE.","victory":"A HAVEN SHOULD NOT HAVE A PRICE."},
  ai: { aggression: 45, zoning: 60, antiair: 50, combo: 45 },
  placeholder: { scale: 5, colours: { H: "#F0E6C8", S: "#B07850", E: "#1A1A1A", G: "#3A6EA5", J: "#F2EFE6", j: "#D8D2C2", W: "#2EC4B6", T: "#2EC4B6", P: "#F2EFE6", p: "#D8D2C2", O: "#A0703C", D: "#3A2A1A", d: "#C8A040", R: "#3A2A1A" } }
};
