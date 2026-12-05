// Palette source for cartridge 02, Paper Storm.
// Read by tools/build-paper-storm.js only. The game never loads this file.
//
// Band layout, enforced by the tool:
//   0          transparent in a blit, black in a fill
//   1 to 15    shell and UI colours
//   16 to 63   scenery: 48 named slots, one colour block per stage, loaded with
//              palLoad when a stage starts (the device swaps a palette bank the
//              same way): central London, the Thames riverside, Poole Bay in the
//              afternoon and after dark, and the snow
//   64 to 127  the eight schemes, exactly 8 indices each, in enemy order
//   128 to 143 the drone, the wingman and the shield aura
//   144 to 191 the bosses: the grid bosses' shared tones, or a painted boss's own block of
//              colours, loaded when it arrives (one boss is on screen at a time)
//   192 to 207 the drone: the painting's own colours, then its two thruster flames
//   208 to 247 shots, notices, letters, pellets, explosions, the beam, pickups, coins
//   248 to 255 spare
//
// Colours are hex strings here because a human edits them. The tool resolves
// each one to an index and emits a flat 768 byte RGB table into assets.js plus
// one 144 byte block per scenery palette.

module.exports = {
  bands: {
    ui: [1, 15],
    scenery: [16, 63],
    evaders: [64, 127],
    player: [128, 143],
    boss: [144, 191],
    hero: [192, 207],
    fx: [208, 247],
    spare: [248, 255]
  },

  ui: {
    ink: "#0C0D12",
    white: "#EDF3EE",
    mint: "#8CFFD1",
    amber: "#FFD866",
    dim: "#6E8378",
    bg: "#050A07",
    red: "#E4463C",
    green: "#19C97F",
    greyL: "#B8BEC8",
    greyM: "#7A8290",
    greyD: "#3A4048",
    blue: "#3A5FA8",
    orange: "#F08A2A",
    shadow: "#1A1E26",
    panel: "#10161C"
  },

  // The 48 scenery slots, in index order. Every block below names all of them.
  sceneryKeys: [
    "ground0", "ground1", "ground2", "ground3",
    "lane", "laneLo", "laneLine", "kerb",
    "blockA", "blockAHi", "blockALo", "blockB", "blockBHi", "blockBLo", "blockC", "blockCHi", "blockCLo",
    "detail0", "detail1", "detail2", "detail3",
    "glass", "glassLit", "glassLitWarm",
    "tree", "treeHi", "treeLo", "treeShadow",
    "water0", "water1", "water2", "water3",
    "edge", "edgeHi",
    "light", "lightWarm", "lightRed",
    "shadow",
    "accent0", "accent1", "accent2", "accent3",
    "snow", "snowLo", "snowShade",
    "special0", "special1", "special2"
  ],

  // The reworked quarters paint in ramps. These 48 names fill the same scenery slots,
  // 16 to 63, in the order of SLOTS in tools/evaders-scenery/kit.js: nine ramps from
  // dark to light, five accents, eight lights. A shadow is a step down a ramp and a
  // lit face a step up, so one picture serves every hour and the hour is the block
  // that is loaded. The lights are painted where a lamp, a lit window or a glint on
  // the water is: in a daylight block they take the colour of what they sit on, and
  // in a dawn or night block they glow.
  rampKeys: [
    "grass0", "grass1", "grass2", "grass3",
    "tree0", "tree1", "tree2", "tree3",
    "road0", "road1", "road2", "road3",
    "pave0", "pave1", "pave2", "pave3",
    "stone0", "stone1", "stone2", "stone3",
    "brick0", "brick1", "brick2", "brick3",
    "slate0", "slate1", "slate2", "slate3",
    "water0", "water1", "water2", "water3",
    "earth0", "earth1", "earth2",
    "red", "blue", "yellow", "white", "dark",
    "glass", "lit", "lamp", "glowPave", "glowRoad", "neon", "spark", "beacon"
  ],

  // The hours, a block each. A stage's light keyframes name them (src/stages.js).
  light: {
    // Q1 opens before sunrise has cleared the rooftops: gold on whatever faces east,
    // mauve in the shadows, the street lamps and a few windows still on.
    londonDawn: {
      grass0: "#30503E", grass1: "#4A6E4A", grass2: "#6A8C56", grass3: "#96AE64",
      tree0: "#182E34", tree1: "#24463C", tree2: "#3C6A40", tree3: "#7E9E50",
      road0: "#2B2A3C", road1: "#3B394B", road2: "#4E4A5A", road3: "#6A6370",
      pave0: "#544E63", pave1: "#766C7C", pave2: "#A09496", pave3: "#D4C2B0",
      stone0: "#665C70", stone1: "#94868C", stone2: "#CCB8A4", stone3: "#F6E0B8",
      brick0: "#442834", brick1: "#743A3A", brick2: "#A6563C", brick3: "#E08E50",
      slate0: "#2A3046", slate1: "#414A62", slate2: "#606C84", slate3: "#96A0AE",
      water0: "#2A3A5A", water1: "#3C5474", water2: "#5E7C94", water3: "#A8B8B8",
      earth0: "#4A3838", earth1: "#765A48", earth2: "#B48E60",
      red: "#D8402C", blue: "#3C64B4", yellow: "#F0BE3C", white: "#F6EEDC", dark: "#1A1828",
      glass: "#7A7488", lit: "#FFD488", lamp: "#FFE9A8", glowPave: "#C2AE9C", glowRoad: "#655C66",
      neon: "#FF6FA8", spark: "#FFE8B8", beacon: "#FF3A3A"
    },
    // By the time the drone is over the park the sun is up.
    londonDay: {
      grass0: "#345E34", grass1: "#52823E", grass2: "#74A24C", grass3: "#9EC25E",
      tree0: "#183A24", tree1: "#28582E", tree2: "#447E38", tree3: "#7CAA48",
      road0: "#32353E", road1: "#43464F", road2: "#575A62", road3: "#74767C",
      pave0: "#6A6A70", pave1: "#8E8E90", pave2: "#B2B0AA", pave3: "#DAD6CA",
      stone0: "#7C766E", stone1: "#A8A090", stone2: "#D4CAB4", stone3: "#F4EEDA",
      brick0: "#582C28", brick1: "#863E2E", brick2: "#B25A3A", brick3: "#DA8658",
      slate0: "#333A48", slate1: "#4C5666", slate2: "#6C7888", slate3: "#9AA6B0",
      water0: "#2C4E66", water1: "#3E6A82", water2: "#5A8AA0", water3: "#A6CAD6",
      earth0: "#523E2E", earth1: "#806240", earth2: "#B6945E",
      red: "#D83A2C", blue: "#3A68BC", yellow: "#F2C43C", white: "#F8F4E8", dark: "#1C1E28",
      glass: "#5A84A6", lit: "#8AB2CA", lamp: "#A6AAB0", glowPave: "#B2B0AA", glowRoad: "#575A62",
      neon: "#FF5A9A", spark: "#FFFFFF", beacon: "#E03030"
    },
    // Q2 is a July afternoon up the river: high sun, full summer greens, the Thames a
    // muddy green-blue, glitter on the water. Lights take the colour they sit on.
    riversideNoon: {
      grass0: "#3A6A30", grass1: "#5A8C38", grass2: "#7EAC44", grass3: "#A8C85A",
      tree0: "#1A3A1E", tree1: "#2C5C28", tree2: "#4A8434", tree3: "#86B248",
      road0: "#34363C", road1: "#46484E", road2: "#5C5E62", road3: "#7A7A7C",
      pave0: "#6E6A64", pave1: "#949088", pave2: "#BAB4A6", pave3: "#E2DCC8",
      stone0: "#7E7668", stone1: "#AAA08A", stone2: "#D6CCAE", stone3: "#F6F0D6",
      brick0: "#5C2C24", brick1: "#8C4430", brick2: "#B8623E", brick3: "#E09060",
      slate0: "#343A46", slate1: "#4E5664", slate2: "#6E7886", slate3: "#A0A8B0",
      water0: "#24434A", water1: "#33605E", water2: "#4E8274", water3: "#9CC4AE",
      earth0: "#5A4430", earth1: "#8A6A44", earth2: "#C2A066",
      red: "#D83C2C", blue: "#3A6CC0", yellow: "#F4C83E", white: "#FAF6EA", dark: "#1C1E26",
      glass: "#5C88A8", lit: "#8CB4CC", lamp: "#A8ACB0", glowPave: "#BAB4A6", glowRoad: "#5C5E62",
      neon: "#FF5A9A", spark: "#FFFFFF", beacon: "#E03030"
    },
    // By Kingston the sun is low in the west: everything warmer, the shadows bluer, the
    // water gold where it catches the light, the first windows and lamps coming on.
    riversideGold: {
      grass0: "#3A5A2C", grass1: "#5E7E36", grass2: "#8CA044", grass3: "#C0BC5A",
      tree0: "#1C3020", tree1: "#30502A", tree2: "#567A34", tree3: "#A2A84A",
      road0: "#32303C", road1: "#46424C", road2: "#5E5860", road3: "#80766E",
      pave0: "#6A5E5E", pave1: "#928276", pave2: "#C0AA8C", pave3: "#EED4A6",
      stone0: "#76685E", stone1: "#A68E76", stone2: "#D8B88C", stone3: "#FCE2AA",
      brick0: "#58282A", brick1: "#8C3E30", brick2: "#C0603A", brick3: "#F0985A",
      slate0: "#302F46", slate1: "#4A4A62", slate2: "#6E6C80", slate3: "#A69C9E",
      water0: "#26384E", water1: "#38525E", water2: "#5E7468", water3: "#D8BC80",
      earth0: "#5A3E2E", earth1: "#8E6640", earth2: "#D0A060",
      red: "#E0442C", blue: "#4064B0", yellow: "#FFC83A", white: "#FFF2DA", dark: "#1E1A26",
      glass: "#6A7690", lit: "#FFC878", lamp: "#FFE0A0", glowPave: "#D2B690", glowRoad: "#6A6062",
      neon: "#FF6FA8", spark: "#FFF0C0", beacon: "#FF3A3A"
    },
    // Q3 opens at sunset over Poole Harbour: the sun low behind the drone, everything
    // facing west burning orange, the shadows long and violet, the sea pink and gold.
    baySunset: {
      grass0: "#2E3A2A", grass1: "#4A5A30", grass2: "#76803C", grass3: "#B0A452",
      tree0: "#1A2220", tree1: "#2C3A28", tree2: "#4E5E30", tree3: "#94904A",
      road0: "#2E2A38", road1: "#423A48", road2: "#5E5258", road3: "#8A746A",
      pave0: "#5E4E5A", pave1: "#8A7270", pave2: "#BC9C84", pave3: "#F0CC9E",
      stone0: "#6A5664", stone1: "#9C7E7C", stone2: "#D6AE8E", stone3: "#FFDCA8",
      brick0: "#4E2430", brick1: "#843A36", brick2: "#BC5E3E", brick3: "#F49456",
      slate0: "#2A2A40", slate1: "#443E58", slate2: "#6A5E74", slate3: "#A48E92",
      water0: "#2A3460", water1: "#44507E", water2: "#7C7096", water3: "#F6B482",
      earth0: "#6A4A3E", earth1: "#A8784E", earth2: "#E8B472",
      red: "#E4442E", blue: "#3E5EAE", yellow: "#FFC23E", white: "#FFF0DC", dark: "#1C1824",
      glass: "#7A6680", lit: "#FFC070", lamp: "#FFDC9A", glowPave: "#CEA88A", glowRoad: "#6A585E",
      neon: "#FF6FA8", spark: "#FFE2A8", beacon: "#FF3A3A"
    },
    // Past the chines the sun is down: violet and blue, the sea holding the last pink, the
    // first windows and the promenade lamps on.
    bayDusk: {
      grass0: "#1E2834", grass1: "#2C3A3E", grass2: "#445448", grass3: "#68725A",
      tree0: "#121822", tree1: "#1C2630", tree2: "#2E3C3A", tree3: "#56604C",
      road0: "#201E30", road1: "#2E2A3E", road2: "#40384E", road3: "#5C4E62",
      pave0: "#3A3450", pave1: "#54486A", pave2: "#7A6886", pave3: "#A88EA4",
      stone0: "#3E3858", stone1: "#5E5276", stone2: "#8C7C9C", stone3: "#C4AEC4",
      brick0: "#30203A", brick1: "#523044", brick2: "#7A4650", brick3: "#A86A68",
      slate0: "#1C1C32", slate1: "#2C2A48", slate2: "#44405E", slate3: "#6E6680",
      water0: "#1A2244", water1: "#283660", water2: "#46507E", water3: "#C888A8",
      earth0: "#3E3044", earth1: "#625068", earth2: "#968098",
      red: "#B8364A", blue: "#344C96", yellow: "#E8B04A", white: "#D8CCE0", dark: "#100E1C",
      glass: "#3E3C5E", lit: "#FFC872", lamp: "#FFE6A4", glowPave: "#C8A684", glowRoad: "#7A6264",
      neon: "#FF6FA8", spark: "#E8C8E0", beacon: "#FF3A3A"
    },
    // Bournemouth after dark: navy, the hotels' windows, pools of lamplight on the prom,
    // moonlight on the water, the pier in coloured lights.
    bayNight: {
      grass0: "#0C1620", grass1: "#122028", grass2: "#1A2C30", grass3: "#283C3C",
      tree0: "#070C16", tree1: "#0C141E", tree2: "#142228", tree3: "#223434",
      road0: "#0E0E1C", road1: "#161626", road2: "#202032", road3: "#2E2C40",
      pave0: "#1A1A2E", pave1: "#24243C", pave2: "#32324E", pave3: "#46465E",
      stone0: "#1C1E36", stone1: "#282C48", stone2: "#3A3E5E", stone3: "#545A78",
      brick0: "#1A1426", brick1: "#261C32", brick2: "#382840", brick3: "#4E3A52",
      slate0: "#0E0E20", slate1: "#16182E", slate2: "#22243E", slate3: "#343852",
      water0: "#080E22", water1: "#0E162E", water2: "#18243E", water3: "#5A6C96",
      earth0: "#1E1C2C", earth1: "#2C283C", earth2: "#423C52",
      red: "#8A2A36", blue: "#24346E", yellow: "#C8A040", white: "#8C90AA", dark: "#06060E",
      glass: "#20223A", lit: "#FFD27A", lamp: "#FFF0B8", glowPave: "#B88E62", glowRoad: "#6E5444",
      neon: "#FF6FA8", spark: "#C8D8FF", beacon: "#FF3A3A"
    }
  },

  // Block order is the order the cartridge indexes: 0 london, 1 riverside, 2 coast, 3 coastNight, 4 snow.
  scenery: {
    london: {
      ground0: "#6B8F4A", ground1: "#789C54", ground2: "#8FAE62", ground3: "#4E7236",
      lane: "#3C3E44", laneLo: "#2E3036", laneLine: "#D8D5CC", kerb: "#A8A8A0",
      blockA: "#8E4A3A", blockAHi: "#A85C48", blockALo: "#6E362A",
      blockB: "#5A6472", blockBHi: "#727C8A", blockBLo: "#444C58",
      blockC: "#D8CFB4", blockCHi: "#EAE2CC", blockCLo: "#B0A788",
      detail0: "#23252E", detail1: "#8A6A48", detail2: "#6E7482", detail3: "#E8E4D0",
      glass: "#6FA8C0", glassLit: "#FFE28A", glassLitWarm: "#FFB84A",
      tree: "#2F7A35", treeHi: "#4E9C48", treeLo: "#1F5A26", treeShadow: "#2A4E2A",
      water0: "#4A6E7A", water1: "#547A86", water2: "#5E8692", water3: "#C8DDE4",
      edge: "#9A9C94", edgeHi: "#C0C2BA",
      light: "#FFF3C0", lightWarm: "#FFD866", lightRed: "#FF3B3B",
      shadow: "#2A2E30",
      accent0: "#EDF3EE", accent1: "#C0392B", accent2: "#3A8A4A", accent3: "#E8B84A",
      snow: "#EDF3EE", snowLo: "#C9D3CC", snowShade: "#B8BEB4",
      special0: "#B0433A", special1: "#19C97F", special2: "#F4A7C0"
    },
    riverside: {
      ground0: "#4F8A3C", ground1: "#5C9A46", ground2: "#7BA85A", ground3: "#3E6E30",
      lane: "#4A4B50", laneLo: "#3C3D42", laneLine: "#D8D5CC", kerb: "#9A9C9A",
      blockA: "#9E4E38", blockAHi: "#B86048", blockALo: "#7A3A2A",
      blockB: "#5A6472", blockBHi: "#727C8A", blockBLo: "#444C58",
      blockC: "#E0D6B8", blockCHi: "#F0E8D0", blockCLo: "#B8AE90",
      detail0: "#23252E", detail1: "#8A6A48", detail2: "#6E7482", detail3: "#E8E4D0",
      glass: "#9FD8E8", glassLit: "#FFFFFF", glassLitWarm: "#FFE28A",
      tree: "#2F7A35", treeHi: "#6FB05A", treeLo: "#1F5A26", treeShadow: "#2A4E2A",
      water0: "#3E6A5A", water1: "#467664", water2: "#50826E", water3: "#B8D8C8",
      edge: "#C9B98A", edgeHi: "#E0D2A4",
      light: "#FFF3C0", lightWarm: "#FFD866", lightRed: "#FF3B3B",
      shadow: "#2A3A2A",
      accent0: "#FFFFFF", accent1: "#E85A4A", accent2: "#3A5FA8", accent3: "#FFD34A",
      snow: "#EDF3EE", snowLo: "#D8D5CC", snowShade: "#B8BEB4",
      special0: "#8A8F99", special1: "#6E7482", special2: "#F4A7C0"
    },
    coast: {
      ground0: "#6E9A4A", ground1: "#7CA856", ground2: "#8FB868", ground3: "#4E7236",
      lane: "#4A4B50", laneLo: "#3C3D42", laneLine: "#D8D5CC", kerb: "#B8B0A0",
      blockA: "#B85A48", blockAHi: "#D0705C", blockALo: "#8E4232",
      blockB: "#6E7482", blockBHi: "#8A8F99", blockBLo: "#565C68",
      blockC: "#F0E8D0", blockCHi: "#FFFFFF", blockCLo: "#C8BEA0",
      detail0: "#23252E", detail1: "#8A6A48", detail2: "#6E7482", detail3: "#E8E4D0",
      glass: "#5FB8D8", glassLit: "#FFE28A", glassLitWarm: "#FFB84A",
      tree: "#2F7A35", treeHi: "#4E9C48", treeLo: "#1F5A26", treeShadow: "#2A4E2A",
      water0: "#2E7FA8", water1: "#3A93BE", water2: "#4AA8D0", water3: "#E8F4FA",
      edge: "#E8D8A8", edgeHi: "#F4E8C4",
      light: "#FFF3C0", lightWarm: "#FFD866", lightRed: "#FF3B3B",
      shadow: "#3A4A3A",
      accent0: "#FFFFFF", accent1: "#E85A4A", accent2: "#3A5FA8", accent3: "#FFD34A",
      snow: "#EDF3EE", snowLo: "#D8D5CC", snowShade: "#C8C4B8",
      special0: "#A8865A", special1: "#6E5230", special2: "#F4A7C0"
    },
    coastNight: {
      ground0: "#3E6030", ground1: "#48703A", ground2: "#568040", ground3: "#2A4420",
      lane: "#2A2B30", laneLo: "#1E1F24", laneLine: "#A8A59C", kerb: "#78726A",
      blockA: "#7A3A2E", blockAHi: "#8E4A3A", blockALo: "#5A2A20",
      blockB: "#3E4450", blockBHi: "#565C68", blockBLo: "#2A2E36",
      blockC: "#B8AE98", blockCHi: "#D0C8B4", blockCLo: "#8E8670",
      detail0: "#16181E", detail1: "#5A4430", detail2: "#464C57", detail3: "#A8A49A",
      glass: "#2E6A88", glassLit: "#FFE28A", glassLitWarm: "#FFB84A",
      tree: "#1E4A24", treeHi: "#2E6A30", treeLo: "#142E18", treeShadow: "#182E1A",
      water0: "#1E4E70", water1: "#26608A", water2: "#2E72A0", water3: "#B8D0E0",
      edge: "#B89A70", edgeHi: "#C8AC84",
      light: "#FFF3C0", lightWarm: "#FFD866", lightRed: "#FF3B3B",
      shadow: "#1A2A1A",
      accent0: "#D8D8D8", accent1: "#B84A3A", accent2: "#2E4A88", accent3: "#D0A838",
      snow: "#C8CED0", snowLo: "#A8AEB0", snowShade: "#8A8880",
      special0: "#7A6040", special1: "#4A3620", special2: "#C88898"
    },
    snow: {
      ground0: "#D9DEE6", ground1: "#E6EAF0", ground2: "#C9D0DA", ground3: "#B8C2D0",
      lane: "#2E3038", laneLo: "#1E2026", laneLine: "#8A93AB", kerb: "#6E7482",
      blockA: "#4A4E58", blockAHi: "#5E6370", blockALo: "#3A3F4C",
      blockB: "#3A3F4C", blockBHi: "#4A4E58", blockBLo: "#2A2D33",
      blockC: "#2E3038", blockCHi: "#3A3F4C", blockCLo: "#23252E",
      detail0: "#23252E", detail1: "#5E6370", detail2: "#454C57", detail3: "#2A2D33",
      glass: "#3A5FA8", glassLit: "#FFE28A", glassLitWarm: "#FFB84A",
      tree: "#2E3A30", treeHi: "#D9DEE6", treeLo: "#1E2A20", treeShadow: "#A8B4C0",
      water0: "#1E2E44", water1: "#26384E", water2: "#2E4258", water3: "#A8D4EE",
      edge: "#6E7482", edgeHi: "#8A93AB",
      light: "#FFF3C0", lightWarm: "#FFD866", lightRed: "#FF3B3B",
      shadow: "#A8B4C0",
      accent0: "#19C97F", accent1: "#8CFFD1", accent2: "#0B1512", accent3: "#2A3A34",
      snow: "#EDF3EE", snowLo: "#D9DEE6", snowShade: "#B8C2D0",
      special0: "#6E7482", special1: "#8A93AB", special2: "#FF3B3B"
    }
  },

  // Every scheme uses the same eight keys, so a grid reads for any of them and
  // only the colours change. A is the lightest body tone, H the darkest detail.
  evaderSlots: 8,
  evaderKeys: ["A", "B", "C", "D", "E", "F", "G", "H"],
  evaderKeyNames: { A: "body light", B: "body", C: "body shade", D: "body dark", E: "inner", F: "accent", G: "accent two", H: "detail" },

  // In enemy order. tools/build-paper-storm.js pairs these with src/enemies.js and src/sprites.js.
  // The drone is a painting and brings its colours with it (src/art/drone.png); these two are
  // the thruster flames the build draws under its nozzles, placed after them in the hero band.
  hero: { flame: "#FF9A2E", flameHot: "#FFE9A0" },

  player: {
    body: "#2E4A7A", bodyHi: "#4F7AC0", bodyDark: "#1E3358", glass: "#8CFFD1", glassHi: "#FFFFFF",
    thrust1: "#FFD866", thrust2: "#F45F26", rotor: "#B8BEC8",
    wingBody: "#7A7F8C", wingHi: "#B8BEC8", wingDark: "#4E525C", wingGlass: "#8CFFD1",
    aura1: "#6FB6E8", aura2: "#A8D4EE", aura3: "#2B4FD6"
  },

  // Shared tones first (every boss may use them), then one block of accents per boss.
  boss: {
    heliBody: "#23252E", heliHi: "#3A4050", heliDark: "#14161C", heliGlass: "#6FB6E8", heliGlassHi: "#A8D4EE",
    heliRotor: "#B8BEC8", heliLogo: "#FFD866", heliRed: "#E4463C", heliSkid: "#8A93AB",
    jetBody: "#F4F0E2", jetHi: "#FFFFFF", jetShade: "#B8BEC8", jetDark: "#6E7482",
    jetWindow: "#3A5FA8", jetStripe: "#C9A227", jetFlame: "#F45F26", jetFlameHi: "#FFD866", jetWeak: "#FF3B3B",
    gliderWing: "#F4F0E2", gliderStripe: "#3A5FA8", gliderShade: "#B8BEC8",
    zepBody: "#B03A3A", zepHi: "#D85A4A", zepLo: "#7A2424", zepGold: "#C9A227", zepGondola: "#3A3F4C",
    seaBody: "#F0B838", seaHi: "#FFE28A", seaLo: "#C98E1A", seaFloat: "#3A5FA8",
    rocBody: "#E6ECF2", rocHi: "#FFFFFF", rocLo: "#B8BEC8", rocFin: "#E4463C", rocBell: "#6E7482",
    phxBody: "#F08A2A", phxHi: "#FFD866", phxLo: "#B8562A", phxFlame: "#FF3B3B", phxAsh: "#6E7482",
    balA: "#E4463C", balB: "#FFD866", balC: "#3A5FA8", balBasket: "#8A6A48", balBasketLo: "#5E4620"
  },

  fx: {
    shot: "#8CFFD1", shotHi: "#FFFFFF", shotLo: "#19C97F",
    notice: "#E4463C", noticePaper: "#F4F0E2", noticeInk: "#3C3C46",
    letter: "#F4F0E2", letterInk: "#3C3C46", letterSeal: "#E4463C",
    pellet: "#FFD866", pelletHi: "#FFFFFF",
    boom1: "#FFFFFF", boom2: "#FFD866", boom3: "#F45F26", boom4: "#E4463C", boom5: "#6E7482",
    beam: "#8CFFD1", beamLo: "#19C97F", beamCore: "#FFFFFF",
    coin: "#FFD866", coinDark: "#C9A227",
    freeze: "#6FB6E8", freezeLo: "#2B4FD6",
    smallShell: "#A9B8CC", smallShellLo: "#4B586E",
    pickBg: "#10161C", pickS: "#8CFFD1", pickV: "#FFD866", pickE: "#6FB6E8", pickH: "#19C97F", pickHi: "#FFFFFF",
    hpGreen: "#19C97F", hpAmber: "#FFD866", hpRed: "#E4463C", hpBack: "#23252E"
  }
};
