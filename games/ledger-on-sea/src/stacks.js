/* Ledger-on-Sea's street furniture as sprite stacks, the source tools/build-ledger-on-sea.js
   reads and tools/stack-render.js bakes.

   A stack is an object drawn as a pile of slices, each a little plan of it from above. To add
   one, draw its slices here, bottom first, and name it in district1.js where it should stand.

   A layer is [count, row, row, ...]: the slice, count times, one on the other. Its rows run
   from the object's back (first) to its front (last), as seen from above with the front toward
   you. A number after a row repeats that row to that many. "." is empty, every other character
   is a material by the stack's key. Layers of different sizes are centred on the object's axis.

   Each stack:
     vox     voxels a tile (a tile is four metres): 48 is 8 cm a voxel, 32 is 12 cm
     turn    how many views it needs: "round" (one), "quad" (the same from all four sides),
             "half" (front and back alike), "mirror" (left and right alike)
     sizes   the pixels a tile it is baked at; far: it is not drawn smaller than this
     off     where it stands on its tile, eighths of a tile from the middle toward its front
     back    true if it turns its back on the street (a bench, a pillar box)

   Materials are four tones of a ramp in palette.js, dark to light: [ramp, tone, tone, tone, tone].
   Everything here is a whole number. */
"use strict";

const MATS = {
  red:     ["paint", 0, 1, 2, 3],
  blue:    ["paint", 4, 5, 6, 7],
  hoop:    ["paint", 5, 6, 7, 7],
  steel:   ["paint", 8, 9, 10, 11],
  yellow:  ["paint", 16, 17, 18, 19],
  ochre:   ["paint", 16, 16, 17, 18],
  gold:    ["paint", 17, 18, 19, 19],
  green:   ["paint", 20, 21, 22, 23],
  glass:   ["glass", 0, 1, 2, 3],
  iron:    ["iron", 0, 1, 2, 3],
  pit:     ["iron", 0, 0, 0, 1],
  cream:   ["render", 2, 3, 3, 3],
  paper:   ["render", 1, 2, 3, 3],
  stone:   ["stone", 0, 1, 2, 3],
  rubble:  ["concrete", 0, 1, 2, 3],
  grit:    ["concrete", 0, 0, 1, 2],
  lid:     ["metal", 0, 1, 2, 3],
  brick:   ["brickRed", 0, 1, 2, 3],
  plank:   ["wood", 1, 2, 3, 3],
  slat:    ["wood", 0, 1, 2, 2],
  beam:    ["wood", 0, 0, 1, 1],
  orange:  ["orange", 0, 1, 2, 3],
  leaf:    ["nature", 3, 3, 4, 5],
  sprig:   ["nature", 3, 4, 5, 5],
  soil:    ["nature", 6, 6, 6, 6]
};

/* ------------------------------------------------------------------ the telephone box */
const BOX_GLASS = [3,
  "RGGGGRGGGGR",
  "GKKKKKKKKKG", 4,
  "RKKKKKKKKKR",
  "GKKKKKKKKKG", 4,
  "RGGGGRGGGGR"];
const BOX_BAR = [1, "RRRRRRRRRRR", 11];
const phoneBox = {
  name: "phoneBox", vox: 48, turn: "quad", sizes: [8, 11, 15, 20, 27, 36, 48, 66, 100], far: 6, off: 2,
  key: { R: "red", G: "glass", K: "pit", W: "cream" },
  layers: [
    [1, "KKKKKKKKKKK", 11],
    [3, "RRRRRRRRRRR", 11],
    BOX_GLASS, BOX_BAR, BOX_GLASS, BOX_BAR, BOX_GLASS, BOX_BAR, BOX_GLASS, BOX_BAR, BOX_GLASS,
    [1, "RRRRRRRRRRR", 11],
    [2, "RWWWWWWWWWR", "WKKKKKKKKKW", 9, "RWWWWWWWWWR"],
    [1, "RRRRRRRRRRR", 11],
    [1, ".RRRRRRR.", "RRRRRRRRR", 7, ".RRRRRRR."],
    [1, ".RRRRR.", "RRRRRRR", 5, ".RRRRR."]
  ]
};

/* ------------------------------------------------------------------ the bench: iron ends, wooden slats */
const bench = {
  name: "bench", vox: 48, turn: "mirror", sizes: [11, 15, 20, 27, 36, 48, 66, 100], far: 9, off: -3, back: true,
  key: { K: "iron", P: "plank", Q: "slat" },
  layers: [
    [4, "......................", ".K..................K.", 6, "......................"],
    [1, "......................", ".KQQQQQQQQQQQQQQQQQQK.", "PPPPPPPPPPPPPPPPPPPPPP", "QQQQQQQQQQQQQQQQQQQQQQ", "PPPPPPPPPPPPPPPPPPPPPP", "QQQQQQQQQQQQQQQQQQQQQQ", "PPPPPPPPPPPPPPPPPPPPPP", "QQQQQQQQQQQQQQQQQQQQQQ"],
    [1, "......................", ".K..................K.", "......................", 4, ".K..................K.", "......................"],
    [1, "......................", ".KPPPPPPPPPPPPPPPPPPK.", "......................", 4, ".K..................K.", "......................"],
    [1, "......................", ".K..................K.", 6, "......................"],
    [1, ".KPPPPPPPPPPPPPPPPPPK.", "......................", 7],
    [2, ".KQQQQQQQQQQQQQQQQQQK.", "......................", 7]
  ]
};

/* ------------------------------------------------------------------ the wheelie bin, put out for Thursday */
const wheelieBin = {
  name: "wheelieBin", vox: 48, turn: "mirror", sizes: [15, 20, 27, 36, 48, 66, 100], far: 12, off: -3,
  key: { E: "green", K: "iron", N: "lid" },
  layers: [
    [2, "K.....K", "KEEEEEK", ".EEEEE.", 6, "......."],
    [8, ".......", "EEEEEEE", 7, "......."],
    [1, ".KKKKK.", "EEEEEEE", 8],
    [1, ".......", "NNNNNNN", 8],
    [1, ".......", ".......", ".NNNNN.", 6, "......."]
  ]
};

/* ------------------------------------------------------------------ round things */
const litterBin = {
  name: "litterBin", vox: 48, turn: "round", sizes: [15, 20, 27, 36, 48, 66, 100], far: 12, off: 3,
  key: { K: "iron", A: "gold", V: "pit" },
  layers: [
    [7, "..KKK..", ".KKKKK.", "KKKKKKK", 3, ".KKKKK.", "..KKK.."],
    [1, "..AAA..", ".AAAAA.", "AAAAAAA", 3, ".AAAAA.", "..AAA.."],
    [2, ".VVV.", "VVVVV", 3, ".VVV."],
    [1, "..KKK..", ".KKKKK.", "KKKKKKK", 3, ".KKKKK.", "..KKK.."],
    [1, ".KKK.", "KKKKK", 3, ".KKK."],
    [1, "A"]
  ]
};
const bollard = {
  name: "bollard", vox: 48, turn: "round", sizes: [15, 20, 27, 36, 48, 66, 100], far: 13, off: 3,
  key: { K: "iron", A: "gold" },
  layers: [
    [1, ".KKK.", "KKKKK", 3, ".KKK."],
    [8, "KKK", 3],
    [1, "AAA", 3],
    [1, "KKK", 3],
    [1, ".KKK.", "KKKKK", 3, ".KKK."],
    [1, "KKK", 3],
    [1, "K"]
  ]
};
const cone = {
  name: "cone", vox: 48, turn: "round", sizes: [20, 27, 36, 48, 66, 100], far: 16, off: 3,
  key: { O: "orange", W: "cream", K: "iron" },
  layers: [
    [1, "KKKKKK", 6],
    [3, ".OO.", "OOOO", 2, ".OO."],
    [2, ".WW.", "WWWW", 2, ".WW."],
    [1, ".OO.", "OOOO", 2, ".OO."],
    [3, "OO", 2]
  ]
};
const barrel = {
  name: "barrel", vox: 48, turn: "round", sizes: [15, 20, 27, 36, 48, 66, 100], far: 12, off: -2,
  key: { B: "blue", H: "hoop", N: "lid", K: "pit" },
  layers: [
    [3, "..BBB..", ".BBBBB.", "BBBBBBB", 3, ".BBBBB.", "..BBB.."],
    [1, "..HHH..", ".HHHHH.", "HHHHHHH", 3, ".HHHHH.", "..HHH.."],
    [3, "..BBB..", ".BBBBB.", "BBBBBBB", 3, ".BBBBB.", "..BBB.."],
    [1, "..HHH..", ".HHHHH.", "HHHHHHH", 3, ".HHHHH.", "..HHH.."],
    [2, "..BBB..", ".BBBBB.", "BBBBBBB", 3, ".BBBBB.", "..BBB.."],
    [1, "..BBB..", ".BNNNB.", "BNNNNNB", "BNNKNNB", "BNNNNNB", ".BNNNB.", "..BBB.."]
  ]
};
/* a channel marker off the quay: everything here is offshore */
const buoy = {
  name: "buoy", vox: 32, turn: "round", sizes: [8, 11, 15, 20, 27, 36, 48, 66, 100], far: 6, off: 0,
  key: { R: "red", W: "cream", A: "gold", K: "iron" },
  layers: [
    [2, "..RRRRR..", ".RRRRRRR.", "RRRRRRRRR", 5, ".RRRRRRR.", "..RRRRR.."],
    [2, "..RRR..", ".RRRRR.", "RRRRRRR", 3, ".RRRRR.", "..RRR.."],
    [3, ".WWW.", "WWWWW", 3, ".WWW."],
    [3, "RRR", 3],
    [1, "K"],
    [1, "A"]
  ]
};

/* ------------------------------------------------------------------ the pillar box: its slot to the pavement */
const pillarBox = {
  name: "pillarBox", vox: 48, turn: "mirror", sizes: [11, 15, 20, 27, 36, 48, 66, 100], far: 9, off: -3, back: true,
  key: { R: "red", K: "iron", W: "cream", V: "pit" },
  layers: [
    [2, "..KKK..", ".KKKKK.", "KKKKKKK", 3, ".KKKKK.", "..KKK.."],
    [7, "..RRR..", ".RRRRR.", "RRRRRRR", 3, ".RRRRR.", "..RRR.."],
    [2, "..RRR..", ".RRRRR.", "RRRRRRR", 3, ".RRRRR.", "..WWW.."],
    [1, "..RRR..", ".RRRRR.", "RRRRRRR", 3, ".RRRRR.", "..RRR.."],
    [1, "..RRR..", ".RRRRR.", "RRRRRRR", 3, ".VVVVV.", "..VVV.."],
    [2, "..RRR..", ".RRRRR.", "RRRRRRR", 3, ".RRRRR.", "..RRR.."],
    [1, "..RRRRR..", ".RRRRRRR.", "RRRRRRRRR", 5, ".RRRRRRR.", "..RRRRR.."],
    [1, "..RRR..", ".RRRRR.", "RRRRRRR", 3, ".RRRRR.", "..RRR.."],
    [1, ".RRR.", "RRRRR", 3, ".RRR."]
  ]
};

/* ------------------------------------------------------------------ a builder's skip, somebody's records in it */
const skip = {
  name: "skip", vox: 32, turn: "half", sizes: [8, 11, 15, 20, 27, 36, 48, 66, 100], far: 6, off: 0,
  key: { Y: "yellow", y: "ochre", U: "rubble", C: "grit", r: "brick", W: "paper", N: "steel", P: "plank" },
  layers: [
    [2, "yyyyyyyyyyyyyyyyyyy", 14],
    [2, "YYYYYYYYYYYYYYYYYYYYY", 14],
    [2, "YYYYYYYYYYYYYYYYYYYYYYY", 14],
    [1, "YYYYYYYYYYYYYYYYYYYYYYYYY", 14],
    [1, "YYYYYYYYYYYYYYYYYYYYYYYYY",
        "YUUUCUUUUUUrrUUUUUCCUUUUY",
        "YUUNNNNNNNNUUrUUWWWUUUCUY",
        "YUCNNNNNNNNUUUUUWWWUUUUUY",
        "YUUNNNNNNNNUCUUUWWWUrrUUY",
        "YUUNNNNNNNNUUUUUUUUUUrUUY",
        "YUUUUUUCUUUUUPPPPPPPPUUUY",
        "YrUUUUUUUUrUUPPPPPPPPUCUY",
        "YrrUUWWUUUUUUUUUUCUUUUUUY",
        "YUUUUWWUUCUUUUUUUUUUWWUUY",
        "YUCUUUUUUUUUrrUUUUUUWWUUY",
        "YUUUUUUCUUUUrUUUUCUUUUUUY",
        "YUUUCUUUUUUUUUUUUUUUUCUUY",
        "YYYYYYYYYYYYYYYYYYYYYYYYY"],
    [1, "YYYYYYYYYYYYYYYYYYYYYYYYYYY",
        "Y.........................Y",
        "Y...NNNNNNNN.....WWW......Y", 3,
        "Y...NNNNNNNN..............Y",
        "Y.........................Y", 7,
        "YYYYYYYYYYYYYYYYYYYYYYYYYYY"],
    [1, "YYYYYYYYYYYYYYYYYYYYYYYYYYY",
        "Y.........................Y", 12,
        "YYYYYYYYYYYYYYYYYYYYYYYYYYY"]
  ]
};

/* ------------------------------------------------------------------ two crates off a boat */
const CRATE_P = ["DPPPPPPPPPPD", "PPPPPPPPPPPP", 10, "DPPPPPPPPPPD"];
const CRATE_Q = ["DQQQQQQQQQQD", "QQQQQQQQQQQQ", 10, "DQQQQQQQQQQD"];
const CRATE_LID = ["DDDDDDDDDDDD", "DPPPPPPPPPPD", 10, "DDDDDDDDDDDD"];
const crates = {
  name: "crates", vox: 48, turn: "quad", sizes: [11, 15, 20, 27, 36, 48, 66, 100], far: 8, off: -1,
  key: { D: "beam", P: "plank", Q: "slat", R: "red" },
  layers: [
    [1, "DDDDDDDDDDDD", 12],
    [3].concat(CRATE_P), [1].concat(CRATE_Q), [3].concat(CRATE_P), [1].concat(CRATE_Q), [2].concat(CRATE_P),
    [1].concat(CRATE_LID),
    [1, "DDDDDDDDDD", 10],
    [3, "DPPPPPPPPD", "PPPPPPPPPP", 8, "DPPPPPPPPD"],
    [1, "DQQQQQQQQD", "QQQQQQQQQQ", 8, "DQQQQQQQQD"],
    [2, "DPPPPPPPPD", "PPPPPPPPPP", 8, "DPPPPPPPPD"],
    [1, "DDDDDDDDDD", "DPPPPPPPPD", 3, "DPPPRRPPPD", 2, "DPPPPPPPPD", 3, "DDDDDDDDDD"]
  ]
};

/* ------------------------------------------------------------------ a stone tub with a clipped shrub */
const planter = {
  name: "planter", vox: 48, turn: "quad", sizes: [11, 15, 20, 27, 36, 48, 66, 100], far: 9, off: 2,
  key: { S: "stone", T: "soil", L: "leaf", l: "sprig" },
  layers: [
    [1, "SSSSSSSSSS", 10],
    [4, "SSSSSSSSSSSS", 12],
    [1, "SSSSSSSSSSSS", "STTTTTTTTTTS", 10, "SSSSSSSSSSSS"],
    [1, "..LLLL..", ".LLLLLL.", "LLLLLLLL", 4, ".LLLLLL.", "..LLLL.."],
    [3, "...LlLL...", ".LLLLLLlL.", ".LlLLLLLL.", "LLLLLlLLLL", "LLlLLLLLlL", "LLLLLLLLLL", "LlLLLLlLLL", ".LLLlLLLL.", ".LLLLLLlL.", "...LLlL..."],
    [2, "..LlLL..", ".LLLLLl.", "LLLLLLLL", "LlLLLLLL", "LLLLlLLL", "LLLLLLlL", ".LLlLLL.", "..LLLL.."],
    [1, ".LLlL.", "LLLLLL", "LlLLLL", "LLLLlL", "LLLLLL", ".LlLL."],
    [1, ".Ll.", "LLLL", 2, ".LL."]
  ]
};

/* ------------------------------------------------------------------ a filing cabinet, fly-tipped, the top drawer left open */
const CAB_FACE = ["NNNNNN", 8, "......", 3];
const CAB_PULL = ["NNNNNN", 7, "NNKKNN", "......", 3];
const CAB_GAP = ["NNNNNN", 7, "NVVVVN", "......", 3];
const filingCabinet = {
  name: "filingCabinet", vox: 48, turn: "mirror", sizes: [11, 15, 20, 27, 36, 48, 66, 100], far: 10, off: -2,
  key: { N: "steel", K: "iron", V: "pit", W: "paper" },
  layers: [
    [1].concat(CAB_FACE),
    [1].concat(CAB_FACE), [1].concat(CAB_PULL), [1].concat(CAB_FACE), [1].concat(CAB_GAP),
    [1].concat(CAB_FACE), [1].concat(CAB_PULL), [1].concat(CAB_FACE), [1].concat(CAB_GAP),
    [1].concat(CAB_FACE), [1].concat(CAB_PULL), [1].concat(CAB_FACE), [1].concat(CAB_GAP),
    [1, "NNNNNN", 7, "NVVVVN", "NNNNNN", 3],
    [1, "NNNNNN", 7, "NVVVVN", "NNNNNN", 2, "NNKKNN"],
    [1, "NNNNNN", 7, "NVVVVN", "NWWWWN", 2, "NNNNNN"],
    [1, "NNNNNN", 8, "......", 3]
  ]
};

/* the flood: the council's striped bar across the road (the water itself is drawn by the game) */
const roadBar = {
  name: "roadBar", vox: 32, turn: "half", sizes: [8, 11, 15, 20, 27, 36, 48, 66, 100], far: 8, off: 0,
  key: { K: "iron", R: "red", W: "cream" },
  layers: [
    [6, "KK.................KK", 3],
    [2, "RRRWWWRRRWWWRRRWWWRRR", 3],
    [1, "KK.................KK"]
  ]
};

module.exports = {
  mats: MATS,
  /* the camera looks down on the street's things from about this many degrees */
  elevation: 12,
  list: [pillarBox, phoneBox, bench, wheelieBin, litterBin, bollard, cone, barrel, buoy, skip, crates, planter, filingCabinet, roadBar]
};
