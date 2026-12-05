// Final Demand's palette bands. One 256-entry palette for the whole screen:
//
//   0          transparent in a blit, black in a fill
//   1 to 15    UI: ink, text, the health bars, the clock, the banners
//   16 to 31   FX: sparks, dust, shadows, paper, stamps, the generic projectile tones
//   32 to 79   the left fighter's 48 colours (P1)
//   80 to 127  the right fighter's 48 colours (P2, or a boss)
//   128 to 255 the stage's 128 colours
//
// A fighter's frames store local indices 1 to 48; the blit's remap moves them
// into the P1 or P2 band, so a mirror match only loads the other band with the
// fighter's alternate colours. The hit flash is a remap that sends every index
// to FX white. Colours are "#RRGGBB"; tools/build-final-demand.js places them.
module.exports = {
  bands: { ui: 1, fx: 16, p1: 32, p2: 80, stage: 128 },
  fighterColours: 48,
  stageColours: 128,
  ui: {
    ink: "#0C0D12", black: "#000000", white: "#F4F6F0", grey: "#8A9097", dark: "#2A2F36",
    barBack: "#3A1414", barHp: "#E8C232", barHpLo: "#B8862A", barDrain: "#C0392B",
    gold: "#F2B632", mint: "#7CE29A", neon: "#2BF0A0", red: "#E4463C", amber: "#F2913D"
  },
  fx: {
    white: "#FFFFFF", spark: "#FFF2A8", sparkHot: "#FFB13B", sparkRed: "#F2552C",
    block: "#9FE8FF", blockDeep: "#3FA8E0", dust: "#B9A88E", dustLo: "#7D6E5A",
    shadow: "#101216", paper: "#F1EEDC", paperLine: "#9C9A8C", stamp: "#C8281E",
    neon: "#3DFF8B", neonLo: "#16A35A", gold: "#FFD54A", flash: "#FFFFFF"
  }
};
