// The arcade ladder: eight rungs named after HMRC's escalation letters. The
// first six are the other five fighters and a mirror match in an order seeded
// per run; then the two bosses. "level" is the AI's difficulty, 0 to 7.
module.exports = {
  rungs: [
    { name: "REMINDER", level: 0 },
    { name: "PENALTY NOTICE", level: 1 },
    { name: "ENQUIRY", level: 2 },
    { name: "INFORMATION NOTICE", level: 3 },
    { name: "DISCOVERY", level: 4 },
    { name: "TRIBUNAL", level: 5 },
    { name: "VAT", level: 6, boss: "vat" },
    { name: "THE ALGORITHM", level: 7, boss: "algorithm" }
  ],
  appeals: 3,
  bonus: { after: [3, 6], ticks: 720, seals: 3, maxAppeals: 5, windows: [[58, 80], [62, 78]], speed: [2, 3] },
  /* the AI's levers per level: ticks before it reacts, per cent chances */
  ai: [
    { react: 16, block: 15, punish: 10, antiair: 10, special: 10, throwChance: 5 },
    { react: 14, block: 25, punish: 20, antiair: 20, special: 15, throwChance: 10 },
    { react: 12, block: 35, punish: 30, antiair: 30, special: 20, throwChance: 15 },
    { react: 10, block: 45, punish: 40, antiair: 40, special: 25, throwChance: 20 },
    { react: 9, block: 55, punish: 50, antiair: 50, special: 30, throwChance: 25 },
    { react: 7, block: 65, punish: 60, antiair: 60, special: 35, throwChance: 30 },
    { react: 6, block: 70, punish: 70, antiair: 70, special: 40, throwChance: 35 },
    { react: 5, block: 75, punish: 80, antiair: 75, special: 45, throwChance: 40 }
  ]
};
