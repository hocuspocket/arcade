// Palette source for cartridge 03, Mileage Allowance.
// Read by tools/build-mileage.js only. The game never loads this file.
//
// Band layout, fixed by the plan and enforced by the tool:
//   0         transparent in a blit, black in a fill
//   1 to 15   shell and UI colours
//   16 to 63  track surfaces and tiles
//   64 to 159 vehicles, exactly 12 indices each, in vehicle order
//   160 to 191 props and pickups
//   192 to 207 particles and effects
//   208 to 255 spare
//
// Colours are hex strings here because a human edits them. The tool resolves
// each one to an index and emits a flat 768 byte RGB table into assets.js.

module.exports = {
  bands: {
    ui: [1, 15],
    tiles: [16, 63],
    vehicles: [64, 159],
    props: [160, 191],
    fx: [192, 207],
    spare: [208, 255]
  },

  // Every vehicle uses the same twelve keys, so one sprite grid reads for any
  // of them and only the colours change. A is the lightest body tone, L is skin.
  vehicleSlots: 12,
  vehicleKeys: ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"],
  vehicleKeyNames: {
    A: "body light", B: "body", C: "body shade", D: "body dark",
    E: "glass", F: "glass shade", G: "tyre", H: "trim",
    I: "headlight", J: "lamp", K: "driver hair", L: "driver skin"
  },

  // 1 to 15. ink is the baked sprite outline, so no vehicle spends a slot on it.
  ui: {
    ink: "#0C0D12",
    white: "#EDF3EE",
    mint: "#8CFFD1",
    amber: "#FFD866",
    dim: "#6E8378",
    bg: "#050A07",
    red: "#C0392B",
    green: "#19C97F",
    greyL: "#B8BEC8",
    greyM: "#7A8290",
    greyD: "#3A4048",
    blue: "#3A5FA8",
    orange: "#F08A2A",
    shadow: "#1A1E26",
    panel: "#10161C"
  },

  // 16 to 63. Named by what they are, not by which track uses them, because
  // the tool deduplicates tile definitions across tracks into one atlas.
  tiles: {
    oak: "#8A5A2B",
    oakDark: "#6B4420",
    oakLight: "#A8703A",
    blotter: "#2E4A3A",
    blotterLight: "#3C5E4A",
    paper: "#E8E2D0",
    paperShade: "#C9C2AC",
    edge: "#1C1410",
    voidDark: "#05070A",
    tape: "#B02A2A",
    tea: "#7A5230",
    crumb: "#C9A05A",
    steel: "#8A8F99",
    steelDark: "#5A6068",
    cell: "#F4F6F8",
    cellLine: "#C3CBD4",
    cellHead: "#D8DEE6",
    oilcloth: "#2F6F5A",
    oilclothDark: "#245647",
    lino: "#D8D2C0",
    tarmac: "#3A3E44",
    grass: "#2F7A35",
    gravel: "#9A8F78",
    enamel: "#DCE8EE",
    water: "#7FB6D6",
    cellFill: "#A8C8E8",
    cellFillAlt: "#8CB2D8",
    refRed: "#E85A4A",
    clothCheck: "#3C8A70",
    clothLine: "#1E4A3C",
    inkBlue: "#2E4A7A",
    biscuit: "#C08A48",
    cable: "#23252E",
    bookRed: "#8E3A2A",
    cellFlag: "#E8B84A",
    cellGap: "#2A2E36",
    tarmacLine: "#D8D5CC",
    tarmacDark: "#2A2E34",
    duck: "#FFD34A",
    pint: "#D8A845",
    grassDark: "#1F5A26",
    drainDark: "#14161C",
    waterDark: "#4F86A6",
    orangeDuck: "#E8892A"
  },

  // 64 to 159. Declaration order is the vehicle order and the tool checks it
  // against src/vehicles.js, so palBase is 64 plus twelve times the index.
  vehicles: {
    electric: {
      A: "#C8E86A", B: "#A8D24A", C: "#86A83A", D: "#5E7A28",
      E: "#9FD8E8", F: "#6FA8C0", G: "#2E323C", H: "#B8BEC8",
      I: "#FFF3C0", J: "#E85A3A", K: "#3B2A1E", L: "#E8B98C"
    },
    diesel: {
      A: "#E8554A", B: "#C0392B", C: "#8E2A20", D: "#5E1C15",
      E: "#9FD8E8", F: "#6FA8C0", G: "#2E323C", H: "#C8CED8",
      I: "#FFF3C0", J: "#FF7A5A", K: "#9AA3A8", L: "#F0C9A0"
    },
    van: {
      A: "#F2F0EA", B: "#D8D5CC", C: "#A8A59C", D: "#7A776E",
      E: "#9FD8E8", F: "#6FA8C0", G: "#2E323C", H: "#8A8F99",
      I: "#FFF3C0", J: "#E85A3A", K: "#8A6A45", L: "#D9B08C"
    },
    pool: {
      A: "#5A86C8", B: "#3A5FA8", C: "#2A4580", D: "#1B2C52",
      E: "#9FD8E8", F: "#6FA8C0", G: "#2E323C", H: "#B8BEC8",
      I: "#FFF3C0", J: "#E85A3A", K: "#8A6A45", L: "#E8B98C"
    },
    pickup: {
      A: "#565C68", B: "#383C46", C: "#262930", D: "#191B21",
      E: "#8FC8E0", F: "#5E96B0", G: "#2E323C", H: "#19C97F",
      I: "#FFF3C0", J: "#E85A3A", K: "#B5562A", L: "#F0C9A0"
    },
    moped: {
      A: "#7FE8E8", B: "#35C6D0", C: "#2394A0", D: "#165E68",
      E: "#EDF3EE", F: "#B8BEC8", G: "#2E323C", H: "#C8CED8",
      I: "#FFF3C0", J: "#E85A3A", K: "#9AA3A8", L: "#F0C9A0"
    },
    bicycle: {
      A: "#FFD866", B: "#E8A830", C: "#B07E20", D: "#6E4E14",
      E: "#EDF3EE", F: "#B8BEC8", G: "#2E323C", H: "#C8CED8",
      I: "#FFF3C0", J: "#E85A3A", K: "#3B2A1E", L: "#E8B98C"
    },
    hmrcvan: {
      A: "#FFE873", B: "#E8C232", C: "#B8951C", D: "#7A6210",
      E: "#9FD8E8", F: "#6FA8C0", G: "#2E323C", H: "#B8BEC8",
      I: "#FFF3C0", J: "#E85A3A", K: "#C98E5F", L: "#C98E5F"
    }
  },

  // 160 to 191. Pickups and the three charging props.
  props: {
    fuelA: "#F0A030",
    fuelB: "#C07018",
    logA: "#2E6FB0",
    logB: "#1B4A7A",
    discA: "#C8E85A",
    discB: "#8AA83A",
    vatA: "#F2EEE0",
    vatB: "#C9C2AC",
    envA: "#B08A50",
    envB: "#7A5C30",
    camA: "#6E7480",
    camB: "#3A4048",
    camLens: "#E8E8F0",
    ganA: "#9AA0AA",
    ganB: "#5A6068",
    ganSign: "#19C97F",
    zoneA: "#E85A3A",
    zoneB: "#A03020",
    zoneRing: "#FFD866",
    hazA: "#C0392B",
    hazB: "#FFD866"
  },

  // 192 to 207. Skid marks, dust, spray and the racing line overlay.
  fx: {
    skid: "#2A2A30",
    dustA: "#C9BFA8",
    dustB: "#9A917E",
    sparkA: "#FFF3C0",
    sparkB: "#FFD866",
    splashA: "#9FD8E8",
    splashB: "#6FA8C0",
    lineA: "#FFD866",
    lineB: "#8A6A20",
    flashW: "#FFFFFF",
    flashD: "#3A3E48"
  }
};
