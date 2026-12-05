// Audit, the tax authority's masked assassin. Fast and long-reaching: a red-ink
// blade, a magnifier beam that freezes for a moment, a dash.
module.exports = {
  id: "audit", name: "AUDIT", short: "AUDIT", stage: "vault", playable: true,
  framePatches: ["audit-victory", "audit-intro", "audit-settlement", "audit-somersault", "audit-cross", "audit-roundhouse", "audit-heavy"],
  jumpAnim: "somersault",
  bio: "NOBODY HAS SEEN HER FACE. EVERYBODY HAS SEEN HER RED INK. SHE HAS ALREADY READ YOUR RETURN. TWICE.",
  stats: { walkF: 620, walkB: 480, jumpV: 2950, jumpX: 760, width: 22 },
  /* her painted kicks reach furthest of anyone (the sweep about 96 px): they cost time instead */
  overrides: {
    cross: { seq: [["pchamber", 4], ["cross", 5, "H"], ["pchamber", 10]] },
    roundhouse: { seq: [["kchamber", 8], ["roundhouse", 6, "H"], ["kchamber", 14]] },
    frontkick: { dmg: 64, push: 12 }, jab: { dmg: 36, hitstun: 13 },
    sweep: { seq: [["crouch", 7], ["sweep", 5, "H"], ["crouch", 19]], dmg: 70 },
    lowkick: { seq: [["crouch", 4], ["lowkick", 4, "H"], ["crouch", 11]] }
  },
  specials: [
    { id: "redpen", name: "RED INK", motion: [4, 6], button: "a", kind: "strike",
      seq: [["sp1a", 6], ["sp1b", 6, "H"], ["sp1a", 10]], dmg: 100, push: 16, reach: 30, knockdown: true },
    { id: "enquiry", name: "ENQUIRY", motion: [2, 3, 6], button: "d", kind: "projectile",
      seq: [["sp2a", 8], ["sp2b", 22]], spawnAt: 1, speed: 1024, dmg: 30, life: 70, freeze: 45, shot: "beam" },
    { id: "papertrail", name: "PAPER TRAIL", motion: [6, 6], button: "d", kind: "rush",
      seq: [["sp3a", 4], ["sp3b", 16, "H"], ["stance", 10]], vx: 2000, dmg: 90, knockdown: true }
  ],
  finisher: { name: "AUDITED", motion: [4, 4, 6], button: "d", range: "close", fx: "stamp" },
  settlement: {"name":"CLEAN SLATE","fx":"clearance","setup":"ONE LAST CORRECTION.","victory":"YOUR NAME. NOTHING OWED."},
  ai: { aggression: 65, zoning: 40, antiair: 55, combo: 60 },
  placeholder: { scale: 5, colours: { H: "#2B1E18", S: "#E8B28E", E: "#1A1A1A", G: "#C8C8C8", J: "#4A4E55", j: "#383C42", W: "#F4F4F0", T: "#2E8B57", P: "#4A4E55", p: "#383C42", O: "#111111", D: "#F1EEDC", d: "#C0392B", R: "#F1EEDC" } }
};
