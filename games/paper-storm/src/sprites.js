// Sprite source for cartridge 02, Paper Storm. Read by tools/build-paper-storm.js only.
//
// Text grids, one character per pixel, "." transparent, every other character named in
// the chars map as group.colour from src/palette.js. Nothing may touch the border of its
// box: the tool bakes a one pixel ink outline and the box does not grow. Frames are the
// animation frames in order; the anchor (ax, ay) is where x, y lands when it is blitted.
//
// The drone, the eight schemes, the title logo and the reworked bosses are not here: they
// are paintings, indexed PNGs under src/art listed in src/art/art.json. What is left is the
// small stuff (shots, pickups, the blast, the bar's icons) and the bosses of the quarters
// still to be reworked, two frames each, at most 64 by 32.
//
// Written by a small painting helper the first time and hand edited since: edit these
// rows directly, the build refuses anything that is not a rectangle of the stated size.

module.exports = {
  ink: "ui.ink",

  sprites: {
    // ---- ground targets (src/grounds.js). ground: true lets a grid name the scenery ramps (rs.*),
    // so an asset is lit by the hour like the city it stands in; it is only placed in a quarter
    // painted in ramps.
    kiosk: {
      w: 12, h: 12, ground: true,
      chars: { h: "rs.slate3", r: "rs.slate2", d: "rs.slate0", w: "rs.stone2", y: "rs.yellow", k: "rs.dark", s: "rs.stone0", l: "rs.stone3" },
      frames: [[
        "............",
        ".hhhhhhhhhh.",
        ".rrrrrrrrrh.",
        ".rrrrrrrrrh.",
        ".dddddddddd.",
        ".wwwwwwwwwl.",
        ".wyyyyyyywl.",
        ".wyyyyyyywl.",
        ".wwwwkkwwwl.",
        ".wwwwkkwwwl.",
        ".ssssssssss.",
        "............"
      ]]
    },
    safe: {
      w: 14, h: 14, ground: true,
      chars: { t: "rs.slate3", f: "rs.slate2", m: "rs.slate1", y: "rs.yellow", d: "rs.dark", r: "rs.red", k: "rs.slate0" },
      frames: [[
        "..............",
        ".tttttttttttt.",
        ".tttttttttttt.",
        ".ffffffffffft.",
        ".fmmmmmmmmmft.",
        ".fmmmyyyymmft.",
        ".fmmyyddyyrft.",
        ".fmmyyddyyrft.",
        ".fmmmyyyymmft.",
        ".fmmmmmmmmmft.",
        ".ffffffffffft.",
        ".kkkkkkkkkkkk.",
        ".kk........kk.",
        ".............."
      ]]
    },
    desk: {
      w: 14, h: 12, ground: true,
      chars: { p: "rs.stone3", k: "rs.dark", t: "rs.earth2", w: "rs.white", y: "rs.yellow", b: "rs.earth1", e: "rs.earth0", r: "rs.red" },
      frames: [[
        "..............",
        ".....pp.......",
        "....kkkk......",
        "...kkrkkk.....",
        ".tttttttttttt.",
        ".twwtttttyytt.",
        ".twwttwttyytt.",
        ".tttttttttttt.",
        ".bbbbbbbbbbbb.",
        ".bbbbbbbbbbbb.",
        ".e..........e.",
        ".............."
      ]]
    },
    cashvan: {
      w: 8, h: 14, ground: true,
      chars: { w: "rs.white", g: "rs.glass", t: "rs.tree2", r: "rs.red", s: "rs.stone2" },
      frames: [[
        "........",
        "..wwww..",
        ".wggggw.",
        ".wggggw.",
        ".wwwwww.",
        ".wttttw.",
        ".wsssss.",
        ".wwwwws.",
        ".wwwwws.",
        ".wttttw.",
        ".wwwwww.",
        ".wrwwrw.",
        "..wwww..",
        "........"
      ]]
    },
    // a superyacht moored on the Thames: a helipad on the bow, a pool amidships, teak at the stern
    superyacht: {
      w: 14, h: 32, ground: true,
      chars: { w: "rs.white", s: "rs.stone2", g: "rs.glass", h: "rs.slate2", y: "rs.yellow", b: "rs.water3", B: "rs.spark", e: "rs.earth2", E: "rs.earth1" },
      frames: [[
        "..............",
        "......ww......",
        ".....wwww.....",
        "....wwwwww....",
        "....wwhhww....",
        "...wwhwwhww...",
        "...wwhwwhww...",
        "...wwwhhwww...",
        "...wwwwwwww...",
        "..wwggggggww..",
        "..wwggggggww..",
        "..wwwwwwwwww..",
        "..wyssssssyw..",
        "..wsggggggsw..",
        "..wsggggggsw..",
        "..wssssssssw..",
        "..wwwwwwwwww..",
        "..wwbbbbbbww..",
        "..wwbBbbbbww..",
        "..wwbbbbbbww..",
        "..wwwwwwwwww..",
        "..wsggggggsw..",
        "..wssssssssw..",
        "..wwwwwwwwww..",
        "..yyyyyyyyyy..",
        "..wwwwwwwwww..",
        "..wweeeeeeww..",
        "..wweEeeEeww..",
        "..wweeeeeeww..",
        "..wwwwwwwwww..",
        "...wwwwwwww...",
        ".............."
      ]]
    },
    // a speedboat racing upstream, its wake fanning out behind: the anchor is the hull, not the wake
    speedboat: {
      w: 9, h: 20, ax: 4, ay: 7, ground: true,
      chars: { r: "rs.red", w: "rs.white", g: "rs.glass", s: "rs.stone3", d: "rs.dark", a: "rs.water3", A: "rs.spark" },
      frames: [[
        ".........",
        "....r....",
        "...rrr...",
        "...rwr...",
        "..rwwwr..",
        "..rgggr..",
        "..rgggr..",
        "..wwwww..",
        "..wsssw..",
        "..wsssw..",
        "..wwwww..",
        "..rrrrr..",
        "...ddd...",
        "..a...a..",
        ".a..A..a.",
        ".a.....a.",
        "..a.A.a..",
        ".a.....a.",
        ".........",
        "........."
      ]]
    },
    // a battery of fireworks on the pier: a crate of tubes, red and yellow caps, a lit fuse
    launcher: {
      w: 12, h: 11, ground: true,
      chars: { d: "rs.dark", s: "rs.slate2", r: "rs.red", y: "rs.yellow", e: "rs.earth1", L: "rs.lamp" },
      frames: [[
        "............",
        "..dddddddd..",
        ".dsrsysrsyd.",
        ".dsdsdsdsdd.",
        ".dsrsysrsyd.",
        ".dsdsdsdsdd.",
        ".dddddddddd.",
        ".deeeeeeeed.",
        ".deLeeeeLed.",
        ".dddddddddd.",
        "............"
      ]]
    },
    // the mark a filed asset leaves: stamped into the ground itself, where it scrolls away with the city
    stamp: {
      w: 25, h: 11, ground: true,
      chars: { R: "rs.red" },
      frames: [[
        ".........................",
        ".RRRRRRRRRRRRRRRRRRRRRRR.",
        ".R.....................R.",
        ".R.RRR.RRR.R...RRR.RR..R.",
        ".R.R....R..R...R...R.R.R.",
        ".R.RR...R..R...RR..R.R.R.",
        ".R.R....R..R...R...R.R.R.",
        ".R.R...RRR.RRR.RRR.RR..R.",
        ".R.....................R.",
        ".RRRRRRRRRRRRRRRRRRRRRRR.",
        "........................."
      ]]
    },
    // smoke off a boss that has taken half its hits: three sizes, the puff growing as it thins
    smoke: {
      w: 12, h: 12,
      chars: { a: "ui.greyL", b: "ui.greyM", c: "ui.greyD" },
      frames: [[
        "............",
        "............",
        "............",
        "....cc......",
        "...cbbc.....",
        "...cbbbc....",
        "....cbc.....",
        "............",
        "............",
        "............",
        "............",
        "............"
      ], [
        "............",
        "............",
        "...ccc......",
        "..cbbbcc....",
        "..cbabbbc...",
        ".cbbabbbc...",
        "..cbbbbc....",
        "...ccbc.....",
        "............",
        "............",
        "............",
        "............"
      ], [
        "............",
        "...c.cc.....",
        "..c.b..bc...",
        ".c.b.ab..c..",
        "..b.a.b.b...",
        ".c.b.b.a.c..",
        "..c.b.b.b...",
        "...c.b..c...",
        "....c.cc....",
        "............",
        "............",
        "............"
      ]]
    },
    // a client in the bar: the drone at a size the bar can hold
    life: {
      w: 11, h: 10, ax: 5, ay: 5,
      chars: { r: "player.rotor", b: "player.body", h: "player.bodyHi", g: "player.glass", t: "player.thrust2" },
      frames: [[
        "...........",
        ".rr.....rr.",
        ".rr..g..rr.",
        "...bhghb...",
        "..bbhghbb..",
        ".bbbhbhbbb.",
        ".rr.bbb.rr.",
        ".rr.t.t.rr.",
        "...........",
        "..........."
      ]]
    },
    wing: {
      w: 16, h: 16, ax: 8, ay: 8,
      chars: {"r": "player.rotor", "b": "player.wingBody", "d": "player.wingDark", "h": "player.wingHi", "g": "player.wingGlass", "T": "player.thrust1", "t": "player.thrust2"},
      frames: [
        [
          "................",
          "................",
          "................",
          "................",
          "...rrr....rrr...",
          "....dddggddd....",
          ".....bhhhhb.....",
          ".....bbbbbb.....",
          ".....bbbbbb.....",
          "......dddd......",
          ".......tT.......",
          "................",
          "................",
          "................",
          "................",
          "................"
        ],
        [
          "................",
          "................",
          "................",
          "................",
          "..rrrr....rrrr..",
          "....dddggddd....",
          ".....bhhhhb.....",
          ".....bbbbbb.....",
          ".....bbbbbb.....",
          "......dddd......",
          ".......Tt.......",
          "................",
          "................",
          "................",
          "................",
          "................"
        ]
      ]
    },
    jet: {
      w: 56, h: 20, ax: 28, ay: 10,
      chars: {"b": "boss.jetBody", "h": "boss.jetHi", "s": "boss.jetShade", "d": "boss.jetDark", "w": "boss.jetWindow", "t": "boss.jetStripe", "f": "boss.jetFlame", "F": "boss.jetFlameHi", "W": "boss.jetWeak"},
      frames: [
        [
          "........................................................",
          "........................................................",
          "........................................................",
          "........................................................",
          ".....hhh................................................",
          ".....bbb............bhhhhhhhhhhhhb......................",
          "....bbbbbb..........bbbbbbbbbbbbbb......................",
          "....bbbbbb..........bbbbbbbbbbbbbb......................",
          "....bbbbbbhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhb........",
          ".fFFFFF.bbbbbbbbbbbbbbbbbbbbbbwwbbwwbbwwbbbbwwwwwbbbb...",
          ".fFFFFF.bbttttttttttttttttttttttttttttttttttttbbbbbbbh..",
          "........bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb...",
          "........ssssssssssssssssssssssssssssssssssssssss........",
          "..................bbbbbbbbbbbbbbbb......................",
          "..................bbbbbbbbbbbbbbbb......................",
          "..................bbbbbbbbbbbbbbbb......................",
          "......................ssssssss..........................",
          "........................................................",
          "........................................................",
          "........................................................"
        ],
        [
          "........................................................",
          "........................................................",
          "........................................................",
          "........................................................",
          ".....hhh................bbbbbbbb........................",
          ".....bbb................bbbbbbbb........................",
          "....bbbbbb..............bbbbbbbb........................",
          "....bbbbbb..............bbbbbbbb........................",
          ".fFFFFFbbbhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhb........",
          ".fFFFFF.bbbbbbbbbbbbbbbbbbbbbbwwbbwwbbwwbbbbwwwwwbbbb...",
          ".fFFFFF.bbttttttttttttttttttttttttttttttttttttbbbbbbbh..",
          "........bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb...",
          "........ssssssssbbbbbbbbbbbbbbbbbbbbbbssssssssss........",
          "................bbbbbbbbbbbbbbbbbbbbbb......WWWWWWWW....",
          "................bbbbbbbbbbbbbbbbbbbbbb......WWWWWWWW....",
          "................bbbbbbbbbbbbbbbbbbbbbb......WWWWWWWW....",
          "..................dddddddddddddddd......................",
          "..................dddddddddddddddd......................",
          "........................................................",
          "........................................................"
        ]
      ]
    },
    smallShell: {
      w: 8, h: 8, ax: 4, ay: 4,
      chars: {"s": "fx.smallShell", "l": "fx.smallShellLo"},
      frames: [
        [
          "........",
          "........",
          "..sssl..",
          "..slls..",
          "..slls..",
          "..lsss..",
          "........",
          "........"
        ]
      ]
    },
    shot: {
      w: 6, h: 10, ax: 3, ay: 5,
      chars: {"s": "fx.shot", "h": "fx.shotHi", "l": "fx.shotLo"},
      frames: [
        [
          "......",
          "..hh..",
          "..hh..",
          "..ss..",
          "..ss..",
          "..ss..",
          "..ss..",
          "..ll..",
          "..ll..",
          "......"
        ]
      ]
    },
    notice: {
      w: 6, h: 10, ax: 3, ay: 5,
      chars: {"n": "fx.notice", "p": "fx.noticePaper", "i": "fx.noticeInk"},
      frames: [
        [
          "......",
          ".nnnn.",
          ".nppn.",
          ".nipn.",
          ".nppn.",
          ".nipn.",
          ".nppn.",
          ".nppn.",
          ".nnnn.",
          "......"
        ]
      ]
    },
    boom: {
      w: 16, h: 16, ax: 8, ay: 8,
      chars: {"1": "fx.boom1", "2": "fx.boom2", "3": "fx.boom3", "4": "fx.boom4", "5": "fx.boom5"},
      frames: [
        [
          "................",
          "................",
          "................",
          "................",
          "................",
          ".......22.......",
          "......1221......",
          ".....222222.....",
          ".....222222.....",
          "......1221......",
          ".......22.......",
          "................",
          "................",
          "................",
          "................",
          "................"
        ],
        [
          "................",
          "................",
          "................",
          "...4...33...4...",
          ".......33.......",
          ".....223322.....",
          ".....213312.....",
          "...3333333333...",
          "...3333333333...",
          ".....213312.....",
          ".....223322.....",
          ".......33.......",
          "...4...33...4...",
          "................",
          "................",
          "................"
        ],
        [
          "................",
          ".......5........",
          "..5..........5..",
          ".......4........",
          "....4......4....",
          "................",
          "......3333......",
          "......3553..4.5.",
          ".5.4..3553......",
          "......3333......",
          "................",
          "....4......4....",
          "........4.......",
          "..5..........5..",
          "........5.......",
          "................"
        ]
      ]
    },
    coin: {
      w: 8, h: 8, ax: 4, ay: 4,
      chars: {"c": "fx.coin", "d": "fx.coinDark", "h": "fx.boom1"},
      frames: [
        [
          "........",
          "..cccc..",
          ".chddcc.",
          ".ccddcc.",
          ".ccddcc.",
          ".ccddcc.",
          "..cccc..",
          "........"
        ]
      ]
    },
    balloon: {
      w: 40, h: 32, ax: 20, ay: 16,
      chars: {"A": "boss.balA", "B": "boss.balB", "C": "boss.balC", "D": "boss.heliDark", "M": "boss.heliRotor", "K": "boss.balBasket", "J": "boss.balBasketLo", "P": "boss.jetFlameHi", "W": "boss.jetHi"},
      frames: [
        [
          "........................................",
          "....................A...................",
          "..............BCCWWWWWWWABB.............",
          "...........BBBBCCCCCAAAAABBBBB..........",
          "..........BBBBBCCCCCAAAAABBBBBC.........",
          "........AABBBBBCCCCCAAAAABBBBBCCC.......",
          "........AABBBBBCCCCCAAAAABBBBBCCC.......",
          ".......AAABBBBBCCCCCAAAAABBBBBCCCC......",
          "......AAAABBBBBCCCCCAAAAABBBBBCCCCC.....",
          "......AAAABBBBBCCCCCAAAAABBBBBCCCCC.....",
          "......AAAABBBBBCCCCCAAAAABBBBBCCCCC.....",
          ".....AAAAABBBBBCCCCCAAAAABBBBBCCCCCA....",
          "......AAAABBBBBCCCCCAAAAABBBBBCCCCC.....",
          "......AAAABBBBBCCCCCAAAAABBBBBCCCCC.....",
          "......AAAABBBBBCCCCCAAAAABBBBBCCCCC.....",
          ".......AAABBBBBCCCCCAAAAABBBBBCCCC......",
          "........AABBBBBCCCCCAAAAABBBBBCCC.......",
          "........AABBBBBCCCCCAAAAABBBBBCCC.......",
          "..........BBBBBCCCCCAAAAABBBBBC.........",
          "...........BBBBCCCCCAAAAABBBBB..........",
          "..............BCCCCCAAAAABB.............",
          ".................DDDDDD.................",
          "..................DDDD..................",
          "...............M........M...............",
          "..............M..........M..............",
          ".............M............M.............",
          ".............KKKKKKKKKKKKKK.............",
          ".............JKJKJKJKJKJKJK.............",
          ".............KKKKKKKKKKKKKK.............",
          ".............JJJJJJJJJJJJJJ.............",
          "........................................",
          "........................................"
        ],
        [
          "........................................",
          "....................A...................",
          "..............CCCWWWWWWWBBB.............",
          "...........BBBCCCCCAAAAABBBBBC..........",
          "..........BBBBCCCCCAAAAABBBBBCC.........",
          "........ABBBBBCCCCCAAAAABBBBBCCCC.......",
          "........ABBBBBCCCCCAAAAABBBBBCCCC.......",
          ".......AABBBBBCCCCCAAAAABBBBBCCCCC......",
          "......AAABBBBBCCCCCAAAAABBBBBCCCCCA.....",
          "......AAABBBBBCCCCCAAAAABBBBBCCCCCA.....",
          "......AAABBBBBCCCCCAAAAABBBBBCCCCCA.....",
          ".....AAAABBBBBCCCCCAAAAABBBBBCCCCCAA....",
          "......AAABBBBBCCCCCAAAAABBBBBCCCCCA.....",
          "......AAABBBBBCCCCCAAAAABBBBBCCCCCA.....",
          "......AAABBBBBCCCCCAAAAABBBBBCCCCCA.....",
          ".......AABBBBBCCCCCAAAAABBBBBCCCCC......",
          "........ABBBBBCCCCCAAAAABBBBBCCCC.......",
          "........ABBBBBCCCCCAAAAABBBBBCCCC.......",
          "..........BBBBCCCCCAAAAABBBBBCC.........",
          "...........BBBCCCCCAAAAABBBBBC..........",
          "..............CCCCCAAAAABBB.............",
          ".................DDDDDD.................",
          "..................DPDD..................",
          "...............M........M...............",
          "..............M..........M..............",
          ".............M............M.............",
          ".............KKKKKKKKKKKKKK.............",
          ".............JKJKJKJKJKJKJK.............",
          ".............KKKKKKKKKKKKKK.............",
          ".............JJJJJJJJJJJJJJ.............",
          "........................................",
          "........................................"
        ]
      ]
    },
    pickup: {
      w: 10, h: 10, ax: 5, ay: 5,
      chars: {"G": "fx.pickBg", "S": "fx.pickS", "V": "fx.pickV", "E": "fx.pickE", "H": "fx.pickH", "W": "fx.pickHi"},
      frames: [
        [
          "..........",
          "..GGGGGG..",
          ".GWGSSSGG.",
          ".GGGSGGGG.",
          ".GGGSSSGG.",
          ".GGGGGSGG.",
          ".GGGSSSGG.",
          ".GGGGGGGG.",
          "..GGGGGG..",
          ".........."
        ],
        [
          "..........",
          "..GGGGGG..",
          ".GWVGVGGG.",
          ".GGGVGGGG.",
          ".GGVGVGGG.",
          ".GGGVGGGG.",
          ".GGVGVGGG.",
          ".GGGVGGGG.",
          "..GGGGGG..",
          ".........."
        ],
        [
          "..........",
          "..GGGGGG..",
          ".GWEEEEGG.",
          ".GGEGGEGG.",
          ".GGEGGEGG.",
          ".GGEGGEGG.",
          ".GGEEEEGG.",
          ".GGGGGGGG.",
          "..GGGGGG..",
          ".........."
        ],
        [
          "..........",
          "..GGGGGG..",
          ".GWGGHGGG.",
          ".GGGGHGGG.",
          ".GGHHHHHG.",
          ".GGGGHGGG.",
          ".GGGGHGGG.",
          ".GGGGGGGG.",
          "..GGGGGG..",
          ".........."
        ]
      ]
    },
    letter: {
      w: 6, h: 8, ax: 3, ay: 4,
      chars: {"W": "fx.letter", "I": "fx.letterInk", "R": "fx.letterSeal"},
      frames: [
        [
          "......",
          "......",
          ".IWWI.",
          ".WIIW.",
          ".WRRW.",
          ".WWWW.",
          "......",
          "......"
        ]
      ]
    },
    pellet: {
      w: 4, h: 4, ax: 2, ay: 2,
      chars: {"P": "fx.pellet", "H": "fx.pelletHi"},
      frames: [
        [
          "....",
          ".HP.",
          ".PP.",
          "...."
        ]
      ]
    },
    aura: {
      w: 20, h: 20, ax: 10, ay: 10,
      chars: {"A": "player.aura1", "B": "player.aura2"},
      frames: [
        [
          "....................",
          ".........BB.........",
          "......A.A.A.A.......",
          ".....A.......A.A....",
          "....A...........A...",
          "...A................",
          "..A.............A...",
          ".................A..",
          "..A.................",
          ".B...............A..",
          ".BA...............A.",
          ".................A..",
          "..A.................",
          "...A.............A..",
          "................A...",
          "...A...........A....",
          "....A.A.......A.....",
          ".......A.A.A.A......",
          "..........A.........",
          "...................."
        ],
        [
          "....................",
          "..........A.........",
          ".......A.A.A.A......",
          "....A.A.......A.....",
          "...A...........A....",
          "................A...",
          "...A.............A..",
          "..A.................",
          ".................A..",
          "..A...............B.",
          ".A...............AB.",
          "..A.................",
          ".................A..",
          "..A.............A...",
          "...A................",
          "....A...........A...",
          ".....A.......A.A....",
          "......A.A.A.A.......",
          ".........BB.........",
          "...................."
        ]
      ]
    }
  }
};
