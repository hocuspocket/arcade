// Sprite source for cartridge 03. Read by tools/build-mileage.js only.
//
// Vehicles. Five headings are authored here, 0, 16, 32, 48 and 64, which is
// one quadrant from facing right round to facing down. The tool flips them
// into all sixteen headings and bakes the one pixel outline, so nothing flips
// at launch and nothing flips at draw time. One owner for the flips, because a
// tool flip and a runtime flip that disagree by a pixel is a bug nobody finds.
//
//   heading 0 to 64      the grid as written
//   heading 80 to 128    the grid at 128 minus h, mirrored across
//   heading 144 to 176   the grid at h minus 128, mirrored both ways
//   heading 192 to 240   the grid at 256 minus h, mirrored down the page
//
// Two consequences of that, and both are why the grids look the way they do.
// The grid at heading 0 has to be symmetric top to bottom and the grid at 64
// symmetric left to right, or the flips meet themselves and disagree. And a
// car has to be symmetric about its own long axis, with no driver's side, or
// it changes which side the driver sits on when it turns around. Every top
// down racer worth copying did the same thing.
//
// A shape is shared by vehicles that are the same size and told apart by
// colour, exactly as Red Tape shares one pose library across its roster.
// The twelve keys are the ones in palette.js: A body light, B body, C body
// shade, D body dark, E glass, F glass shade, G tyre, H trim, I headlight,
// J lamp, K driver hair, L driver skin. A dot is transparent.
//
// Nothing may touch the border of its 16 by 16 box, because the tool bakes an
// outline around it and the box does not grow. The tool refuses art that does.
//
// Everything else here (pickups, props, particles, the shadow) names colours
// through its own chars map, the way src/tiles.js does.

module.exports = {
  box: 16,
  headings: [0, 16, 32, 48, 64],

  // Which shape each vehicle uses. The order matches src/vehicles.js.
  of: {
    electric: "car",
    diesel: "saloon",
    van: "van",
    pool: "car",
    pickup: "pickup",
    moped: "moped",
    bicycle: "bicycle",
    hmrcvan: "van"
  },

  // One shadow for every vehicle, a fifty per cent checkerboard in a single
  // dark index so it reads over any surface without needing alpha. Drawn at
  // y + 1 on the ground and at y + (z >> 8) in the air, which is the whole
  // airborne cue.
  shadow: {
    ax: 8, ay: 8,
    chars: { s: "ui.shadow" },
    rows: [
      "................",
      "................",
      "................",
      "....s.s.s.s.....",
      "...s.s.s.s.s....",
      "..s.s.s.s.s.s...",
      "...s.s.s.s.s.s..",
      "..s.s.s.s.s.s...",
      "...s.s.s.s.s.s..",
      "..s.s.s.s.s.s...",
      "...s.s.s.s.s....",
      "....s.s.s.s.....",
      "................",
      "................",
      "................",
      "................"
    ]
  },

  shapes: {
    car: [
      [ // heading 0
        "................",
        "................",
        "................",
        "................",
        "....GG...GG.....",
        "...CCCCCCCCCC...",
        "..JCBAAEEBBBCI..",
        "..CCBAAEEBBBCC..",
        "..CCBAAEEBBBCC..",
        "..JCBAAEEBBBCI..",
        "...CCCCCCCCCC...",
        "....GG...GG.....",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 16
        "................",
        "................",
        "................",
        "....C.GG........",
        "...JCCC.........",
        "...CCBACCCGG....",
        "..CCBAAAEECC....",
        "..JCBAAEEBBBCC..",
        "..CCBAAEEBBBCI..",
        "...GCCEEBBBBCC..",
        "....G.CCCBBCC...",
        "........GCCCI...",
        "........G..C....",
        "................",
        "................",
        "................"
      ],
      [ // heading 32
        "................",
        "................",
        "......C.........",
        "....CCCCG.......",
        "...CCCBCC.......",
        "...CCBAACC......",
        "..CCBAAAECCG....",
        "...CCAAEEECCG...",
        "...GCCEEEBBCC...",
        ".....CCEBBBBCC..",
        "......CCBBBCC...",
        "......GCCBCCC...",
        ".......GCCCC....",
        ".........C......",
        "................",
        "................"
      ],
      [ // heading 48
        "................",
        "................",
        "......CJC.......",
        "....JCCCCG......",
        "...CCCBBBCG.....",
        "....CBAAAC......",
        "...GCAAAAEC.....",
        "...G.CAEEEC.....",
        ".....CEEEBCGG...",
        ".....CEBBBBC....",
        ".....GCBBBBC....",
        ".....GCBBBCCC...",
        ".......CCCCI....",
        ".......CIC......",
        "................",
        "................"
      ],
      [ // heading 64
        "................",
        "................",
        "......JCCJ......",
        ".....CCCCCC.....",
        "....GCBBBBCG....",
        "....GCAAAACG....",
        ".....CAAAAC.....",
        ".....CEEEEC.....",
        ".....CEEEEC.....",
        "....GCBBBBCG....",
        "....GCBBBBCG....",
        ".....CBBBBC.....",
        ".....CCCCCC.....",
        "......ICCI......",
        "................",
        "................"
      ]
    ],
    saloon: [
      [ // heading 0
        "................",
        "................",
        "................",
        "................",
        "...GG....GG.....",
        "..CCCCCCCCCCC...",
        ".JCBAAEEBBBBCI..",
        ".CCBAAEEBBBBCC..",
        ".CCBAAEEBBBBCC..",
        ".JCBAAEEBBBBCI..",
        "..CCCCCCCCCCC...",
        "...GG....GG.....",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 16
        "................",
        "................",
        "................",
        ".....G..........",
        "..JCCCG.........",
        "..CCBACC........",
        "..JCBAAECCCG....",
        "..CBAAAEEBBCC...",
        "...CCAEEBBBBBC..",
        "...GGCCCBBBBCI..",
        "........CCBBCC..",
        "........GGCCCI..",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 32
        "................",
        "................",
        "....J...........",
        "...CJCCG........",
        "..JJCBBC........",
        "...CBBAAC.......",
        "...CBAAEEC......",
        "...GCAEEEBCG....",
        ".....CEEBBBC....",
        "......CBBBBBC...",
        ".......CBBBBC...",
        ".......GCBBCII..",
        ".........CCIC...",
        "...........I....",
        "................",
        "................"
      ],
      [ // heading 48
        "................",
        "................",
        "....JCJC........",
        "....CCCBCG......",
        "....CBBACG......",
        "...GCAAAAC......",
        "....GCAAEC......",
        ".....CEEEC......",
        "......CEBBCG....",
        "......CBBBCG....",
        "......CBBBBC....",
        "......GCBBBC....",
        ".......CBCCC....",
        "........CICI....",
        "................",
        "................"
      ],
      [ // heading 64
        "................",
        "......JCCJ......",
        ".....CCCCCC.....",
        "....GCBBBBCG....",
        "....GCAAAACG....",
        ".....CAAAAC.....",
        ".....CEEEEC.....",
        ".....CEEEEC.....",
        ".....CBBBBC.....",
        "....GCBBBBCG....",
        "....GCBBBBCG....",
        ".....CBBBBC.....",
        ".....CCCCCC.....",
        "......ICCI......",
        "................",
        "................"
      ]
    ],
    van: [
      [ // heading 0
        "................",
        "................",
        "................",
        "....GG...GG.....",
        "...CCCCCCCCC....",
        "..JCAAAAHEBCI...",
        "..CCAAAAHEBCC...",
        "..CCAAAAHEBCC...",
        "..CCAAAAHEBCC...",
        "..CCAAAAHEBCC...",
        "..JCAAAAHEBCI...",
        "...CCCCCCCCC....",
        "....GG...GG.....",
        "................",
        "................",
        "................"
      ],
      [ // heading 16
        "................",
        "................",
        "................",
        ".....CGG........",
        "...JJCCCC.......",
        "...CCAAACCCGG...",
        "...CCAAAAHECC...",
        "..JCAAAAAHEBC...",
        "...CAAAAHEBBCI..",
        "...CCAAAHEBCC...",
        "...GGCCCHEBCC...",
        ".......CCCCII...",
        "........GGC.....",
        "................",
        "................",
        "................"
      ],
      [ // heading 32
        "................",
        "................",
        "................",
        ".....CCCGG......",
        "....CCCAC.......",
        "...CCCAAAC......",
        "...CCAAAAAC.G...",
        "...CAAAAAHHCG...",
        "...GCAAAHHEBC...",
        "...G.CAHHEBCC...",
        "......CHEBCCC...",
        ".......CBCCC....",
        "......GGCCC.....",
        "................",
        "................",
        "................"
      ],
      [ // heading 48
        "................",
        "................",
        ".......J........",
        "....JCCCCCG.....",
        "....JCCAACG.....",
        "...CCAAAAAC.....",
        "...GCAAAAAC.....",
        "...GCAAAAACC....",
        "....CCAAHHHCG...",
        ".....CHHEEECG...",
        ".....CEEBBBCC...",
        ".....GCBBCCI....",
        ".....GCCCCCI....",
        "........I.......",
        "................",
        "................"
      ],
      [ // heading 64
        "................",
        "................",
        ".....JCCCCJ.....",
        "....CCCCCCCC....",
        "...GCAAAAAACG...",
        "...GCAAAAAACG...",
        "....CAAAAAAC....",
        "....CAAAAAAC....",
        "....CHHHHHHC....",
        "...GCEEEEEECG...",
        "...GCBBBBBBCG...",
        "....CCCCCCCC....",
        ".....ICCCCI.....",
        "................",
        "................",
        "................"
      ]
    ],
    pickup: [
      [ // heading 0
        "................",
        "................",
        "................",
        "...GGG..GGG.....",
        "...CCCCCCCCC....",
        "..JCDDDHAAEBI...",
        "..CCDDDHAAEBC...",
        "..CCDDDHAAEBC...",
        "..CCDDDHAAEBC...",
        "..CCDDDHAAEBC...",
        "..JCDDDHAAEBI...",
        "...CCCCCCCCC....",
        "...GGG..GGG.....",
        "................",
        "................",
        "................"
      ],
      [ // heading 16
        "................",
        "................",
        ".....G..........",
        ".....CGG........",
        "...JJCCCC.G.....",
        "...CCDDDCCCGG...",
        "...CCDDDHAACC...",
        "..JCDDDDHAAEB...",
        "...CDDDHAAEEBI..",
        "...CCDDHAAEBC...",
        "..GGGCCCAAEBC...",
        ".......CCCBII...",
        ".......GGGC.....",
        "................",
        "................",
        "................"
      ],
      [ // heading 32
        "................",
        "................",
        ".......GG.......",
        ".....CCCGG......",
        "....CCCDC.......",
        "...CCCDDDC.G....",
        "...CCDDDDHCGG...",
        "..GCDDDDHAACG...",
        "..GGCDDHAAAEC...",
        "...G.CHAAAEBB...",
        "......CAAEBBC...",
        ".....GGCEBBC....",
        "......GGCBC.....",
        "................",
        "................",
        "................"
      ],
      [ // heading 48
        "................",
        "................",
        ".......J..G.....",
        "....JCCCCCG.....",
        "....JCCDDCG.....",
        "..GCCDDDDDC.....",
        "...GCDDDDDC.....",
        "...GCDDDHHCCG...",
        "....CCHHAAACG...",
        ".....CAAAAACG...",
        "....GCAAEEEBC...",
        ".....GCEEBBI....",
        ".....GCBBCCI....",
        "........I.......",
        "................",
        "................"
      ],
      [ // heading 64
        "................",
        "................",
        ".....JCCCCJ.....",
        "...GCCCCCCCCG...",
        "...GCDDDDDDCG...",
        "...GCDDDDDDCG...",
        "....CDDDDDDC....",
        "....CHHHHHHC....",
        "...GCAAAAAACG...",
        "...GCAAAAAACG...",
        "...GCEEEEEECG...",
        "....CBBBBBBC....",
        ".....ICCCCI.....",
        "................",
        "................",
        "................"
      ]
    ],
    moped: [
      [ // heading 0
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "....CBBKLBHC....",
        "...JGBBKLBHGI...",
        "...JGBBKLBHGI...",
        "....CBBKLBHC....",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 16
        "................",
        "................",
        "................",
        "................",
        "................",
        ".....C..........",
        "...JGBBB........",
        "....CBBKLBH.....",
        ".....BBKLBHC....",
        "........BBHGI...",
        "..........C.....",
        "................",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 32
        "................",
        "................",
        "................",
        "................",
        "....J.C.........",
        ".....GBB........",
        "....CBBBK.......",
        ".....BBKLL......",
        "......KLLBH.....",
        ".......LBHHC....",
        "........HHG.....",
        ".........C.I....",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 48
        "................",
        "................",
        "................",
        "......J.........",
        "......GC........",
        ".....CBBB.......",
        "......BBB.......",
        "......BKK.......",
        ".......LLB......",
        ".......BBB......",
        ".......HHHC.....",
        "........CG......",
        ".........I......",
        "................",
        "................",
        "................"
      ],
      [ // heading 64
        "................",
        "................",
        "................",
        ".......JJ.......",
        "......CGGC......",
        "......BBBB......",
        "......BBBB......",
        "......KKKK......",
        "......LLLL......",
        "......BBBB......",
        "......HHHH......",
        "......CGGC......",
        ".......II.......",
        "................",
        "................",
        "................"
      ]
    ],
    bicycle: [
      [ // heading 0
        "................",
        "................",
        "................",
        "................",
        "................",
        "................",
        "....CBKLBHC.....",
        "...CGBKLBHGC....",
        "...CGBKLBHGC....",
        "....CBKLBHC.....",
        "................",
        "................",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 16
        "................",
        "................",
        "................",
        "................",
        "................",
        ".....C..........",
        "....CGBK........",
        "....CGBKLBH.....",
        ".....BKLBHGC....",
        "........BHGC....",
        "..........C.....",
        "................",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 32
        "................",
        "................",
        "................",
        "................",
        "................",
        ".....CCB........",
        ".....CBKK.......",
        ".....BKKLB......",
        "......KLBBH.....",
        ".......BBHC.....",
        "........HCC.....",
        "................",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 48
        "................",
        "................",
        "................",
        "................",
        "......CC........",
        ".....CGGB.......",
        "......BBK.......",
        "......KKL.......",
        ".......LBB......",
        ".......BHH......",
        ".......HGGC.....",
        "........CC......",
        "................",
        "................",
        "................",
        "................"
      ],
      [ // heading 64
        "................",
        "................",
        "................",
        ".......CC.......",
        "......CGGC......",
        "......BBBB......",
        "......KKKK......",
        "......LLLL......",
        "......BBBB......",
        "......HHHH......",
        "......CGGC......",
        ".......CC.......",
        "................",
        "................",
        "................",
        "................"
      ]
    ],
  },

  // The three charging props, drawn on the track where the source places them.
  // A camera and a gantry sit on the racing line, so both are drawn tall and
  // read from a distance. The zone is a ring off the line, because it marks an
  // area you choose to enter.
  props: {
    camera: {
      ax: 8, ay: 14,
      chars: { a: "props.camA", b: "props.camB", l: "props.camLens", p: "ui.greyD" },
      rows: [
        "................",
        "................",
        "....aaaaaa......",
        "...abbbbbba.....",
        "...abbbbbbal....",
        "...abbbbbball...",
        "...abbbbbbal....",
        "...aaaaaaaa.....",
        ".....appa.......",
        ".....app........",
        ".....app........",
        ".....app........",
        ".....app........",
        "....apppa.......",
        "...aapppaa......",
        "................"
      ]
    },
    gantry: {
      ax: 8, ay: 14,
      chars: { a: "props.ganA", b: "props.ganB", s: "props.ganSign", w: "ui.white" },
      rows: [
        "................",
        ".aaaaaaaaaaaaaa.",
        ".abbbbbbbbbbbba.",
        ".absswwwwsswwba.",
        ".abssssssssssba.",
        ".abbbbbbbbbbbba.",
        ".aaaaaaaaaaaaaa.",
        "..ab........ba..",
        "..ab........ba..",
        "..ab........ba..",
        "..ab........ba..",
        "..ab........ba..",
        "..ab........ba..",
        ".aab........baa.",
        ".aab........baa.",
        "................"
      ]
    },
    zone: {
      ax: 8, ay: 8,
      chars: { a: "props.zoneA", b: "props.zoneB", r: "props.zoneRing" },
      rows: [
        "................",
        ".....rrrrrr.....",
        "...rrbbbbbbrr...",
        "..rrbbaaaabbrr..",
        "..rbbaa..aabbr..",
        ".rrbaa....aabrr.",
        ".rbba......abbr.",
        ".rba........abr.",
        ".rba........abr.",
        ".rbba......abbr.",
        ".rrbaa....aabrr.",
        "..rbbaa..aabbr..",
        "..rrbbaaaabbrr..",
        "...rrbbbbbbrr...",
        ".....rrrrrr.....",
        "................"
      ]
    }
  },

  // The five pickups, held one at a time and drawn in the HUD slot as well as
  // on the track, so each one has to read at 16 by 16 and at a glance.
  pickups: {
    fuel: {
      ax: 8, ay: 8,
      chars: { a: "props.fuelA", b: "props.fuelB", w: "ui.white", k: "ui.greyD" },
      rows: [
        "................",
        "................",
        "................",
        ".bbbbbbbbbbbbbb.",
        ".baaaaaaaaaaaab.",
        ".bakkkkkkkkkkab.",
        ".bakkkkkkkkkkab.",
        ".baaaaaaaaaaaab.",
        ".bawwwwaaaaaaab.",
        ".bawwwwaaawwwab.",
        ".baaaaaaaaaaaab.",
        ".bbbbbbbbbbbbbb.",
        "................",
        "................",
        "................",
        "................"
      ]
    },
    log: {
      ax: 8, ay: 8,
      chars: { a: "props.logA", b: "props.logB", w: "ui.white", i: "ui.blue" },
      rows: [
        "................",
        ".bbbbbbbbbbbbbb.",
        ".bwwwwwwwwwwwwb.",
        ".bwiiiiiiiiiiwb.",
        ".bwwwwwwwwwwwwb.",
        ".bwiiiiiiiwwwwb.",
        ".bwwwwwwwwwwwwb.",
        ".bwiiiiiiiiiiwb.",
        ".bwwwwwwwwwwwwb.",
        ".bwiiiiiiwwwwwb.",
        ".bwwwwwwwwwwwwb.",
        ".bwiiiiiiiiiiwb.",
        ".bwwwwwwwwwwwwb.",
        ".baaaaaaaaaaaab.",
        ".bbbbbbbbbbbbbb.",
        "................"
      ]
    },
    disc: {
      ax: 8, ay: 8,
      chars: { a: "props.discA", b: "props.discB", w: "ui.white" },
      rows: [
        "................",
        ".....bbbbbb.....",
        "...bbaaaaaabb...",
        "..baaaaaaaaaab..",
        ".baaaawwwwaaaab.",
        ".baaawwwwwwaaab.",
        ".baawwaaaawwaab.",
        ".baawwaaaawwaab.",
        ".baawwaaaawwaab.",
        ".baawwaaaawwaab.",
        ".baaawwwwwwaaab.",
        ".baaaawwwwaaaab.",
        "..baaaaaaaaaab..",
        "...bbaaaaaabb...",
        ".....bbbbbb.....",
        "................"
      ]
    },
    envelope: {
      ax: 8, ay: 8,
      chars: { a: "props.envA", b: "props.envB", w: "ui.white" },
      rows: [
        "................",
        "................",
        "................",
        ".bbbbbbbbbbbbbb.",
        ".baaaaaaaaaaaab.",
        ".babaaaaaaaabab.",
        ".baabaaaaaabaab.",
        ".baaabaaaabaaab.",
        ".baaaabaabaaaab.",
        ".baaaaabbaaaaab.",
        ".baaaaaaaaaaaab.",
        ".bawwaaaaaaaaab.",
        ".baaaaaaaaaaaab.",
        ".bbbbbbbbbbbbbb.",
        "................",
        "................"
      ]
    },
    vat: {
      ax: 8, ay: 8,
      chars: { a: "props.vatA", b: "props.vatB", i: "ui.greyD", r: "ui.red" },
      rows: [
        "................",
        "...baaaaaaaab...",
        "...aaaaaaaaaa...",
        "...aiiiiiiiia...",
        "...aaaaaaaaaa...",
        "...aiiiiiaaaa...",
        "...aaaaaaaaaa...",
        "...aiiiiiiiia...",
        "...aaaaaaaaaa...",
        "...aiiiiaaaaa...",
        "...aaaaaaaaaa...",
        "...arrrraaaaa...",
        "...aaaaaaaaaa...",
        "...abababababa..",
        "...baaaaaaaab...",
        "................"
      ]
    }
  },

  // Particles are 8 by 8, because a skid mark the size of a car would cover the
  // track it is drawn on. Each one leaves a clear border for the baked outline.
  particles: [
    {
      note: "dust puff, off a rough surface",
      box: 8, ax: 4, ay: 4,
      chars: { a: "fx.dustA", b: "fx.dustB" },
      rows: [
        "........",
        "..bbb...",
        ".baaab..",
        ".baaaab.",
        ".baaaab.",
        "..baab..",
        "...bb...",
        "........"
      ]
    },
    {
      note: "skid mark, laid down under a sliding tyre",
      box: 8, ax: 4, ay: 4,
      chars: { s: "fx.skid" },
      rows: [
        "........",
        "........",
        "..ssss..",
        ".ssssss.",
        ".ssssss.",
        "..ssss..",
        "........",
        "........"
      ]
    },
    {
      note: "tea splash, off a puddle",
      box: 8, ax: 4, ay: 4,
      chars: { a: "fx.splashA", b: "fx.splashB" },
      rows: [
        "........",
        "...ab...",
        "..aaab..",
        "..aaaab.",
        "..aaab..",
        "..b.ab..",
        "...b.b..",
        "........"
      ]
    },
    {
      note: "spark, off a collision",
      box: 8, ax: 4, ay: 4,
      chars: { a: "fx.sparkA", b: "fx.sparkB" },
      rows: [
        "........",
        "...a....",
        ".b.a.b..",
        "..aaa...",
        ".baaab..",
        "..aaa...",
        ".b.a.b..",
        "........"
      ]
    },
    {
      note: "the LOST RECEIPT flutter, a scrap of paper coming off a car",
      box: 8, ax: 4, ay: 4,
      chars: { w: "ui.white", s: "props.vatB", i: "ui.greyM" },
      rows: [
        "........",
        "..wwww..",
        ".wiiiws.",
        ".wwwwws.",
        ".wiiws..",
        "..wwws..",
        "...ss...",
        "........"
      ]
    }
  ]
};
