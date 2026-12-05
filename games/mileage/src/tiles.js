// Tile source for cartridge 03. Read by tools/build-mileage.js only.
//
// A tile is 16 by 16 pixels. A tile id carries only a look and a physics, so
// anything with state (a pickup that has been taken, a camera that has fired)
// is a prop in the track source and never a tile.
//
// Each entry is one of two shapes:
//   flat        fill, and optionally border, naming colours in palette.tiles
//   drawn       chars, a character to colour map, and rows, 16 strings of 16
//
// Physics, written the way a person thinks about it and converted by the tool:
//   grip  0 to 255, higher is grippier. The tool emits 256 minus grip as the
//         24.8 multiplier the physics applies to lateral velocity, so a grippy
//         surface keeps little sideways speed.
//   drag  0 to 255, the forward speed lost per tick. The tool emits 256 minus
//         drag as the 24.8 multiplier applied to forward velocity.
//
// Flags are named here and packed into a byte by the tool:
//   WALL FALL JUMP ROUGH SLICK HAZARD SPAWN CHECK
//
// aux is the hazard id when HAZARD is set and is zero otherwise. Checkpoint
// indexes are not stored on the tile: the tool numbers checkpoints in path
// order, which is the only order that can be right.
//
// Hazard ids: 1 pothole or broken cell, 2 circular reference.
//
// Tiles are drawn to repeat cleanly, because a track is a field of them and a
// seam shows up immediately once the camera moves. Anything with a strong
// diagonal does not tile, which is why the grain here runs along the rows.
//
// A tile that looks like its surface but carries SPAWN or CHECK is deliberate.
// The tool deduplicates on the pixels AND the attributes, so a spawn tile that
// is invisible in play still gets its own id and its own flag.

module.exports = [

  /* ===== SHARED ===== */

  {
    key: "void", note: "no surface. A car at height zero falls",
    chars: { v: "voidDark", e: "edge" },
    rows: [
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvevvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvevvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvevvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvevvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv"
    ],
    grip: 0, drag: 0, flags: ["FALL"]
  },

  /* ===== THE DESK, 6 APRIL ===== */

  {
    key: "table", note: "polished oak, the drivable surface",
    chars: { o: "oak", d: "oakDark", l: "oakLight" },
    rows: [
      "oooooooooooooooo",
      "ooooddoooooooooo",
      "oooooooooodddooo",
      "oooooooooooooooo",
      "ollooooooooooooo",
      "oooooooddoooooll",
      "oooooooooooooooo",
      "ooodddoooooooooo",
      "oooooooooooooooo",
      "ooooooooollooooo",
      "oodoooooooooddoo",
      "oooooooooooooooo",
      "ooooooooddoooooo",
      "oooooooooooooooo",
      "ollooooooooooddo",
      "oooooooooooooooo"
    ],
    grip: 200, drag: 6, flags: []
  },
  {
    key: "spawn", note: "reads as oak and carries SPAWN, so a pickup can appear",
    chars: { o: "oak", d: "oakDark", l: "oakLight" },
    rows: [
      "oooooooooooooooo",
      "ooooddoooooooooo",
      "oooooooooodddooo",
      "oooooooooooooooo",
      "ollooooooooooooo",
      "oooooooddoooooll",
      "oooooooooooooooo",
      "ooodddoooooooooo",
      "oooooooooooooooo",
      "ooooooooollooooo",
      "oodoooooooooddoo",
      "oooooooooooooooo",
      "ooooooooddoooooo",
      "oooooooooooooooo",
      "ollooooooooooddo",
      "oooooooooooooooo"
    ],
    grip: 200, drag: 6, flags: ["SPAWN"]
  },
  {
    key: "check", note: "the painted band across the lane. Path order numbers it",
    chars: { w: "paper", k: "edge" },
    rows: [
      "wwwwkkkkwwwwkkkk",
      "wwwwkkkkwwwwkkkk",
      "wwwwkkkkwwwwkkkk",
      "wwwwkkkkwwwwkkkk",
      "kkkkwwwwkkkkwwww",
      "kkkkwwwwkkkkwwww",
      "kkkkwwwwkkkkwwww",
      "kkkkwwwwkkkkwwww",
      "wwwwkkkkwwwwkkkk",
      "wwwwkkkkwwwwkkkk",
      "wwwwkkkkwwwwkkkk",
      "wwwwkkkkwwwwkkkk",
      "kkkkwwwwkkkkwwww",
      "kkkkwwwwkkkkwwww",
      "kkkkwwwwkkkkwwww",
      "kkkkwwwwkkkkwwww"
    ],
    grip: 200, drag: 6, flags: ["CHECK"]
  },
  {
    key: "blotter", note: "the leather blotter, grippier than bare oak",
    chars: { b: "blotter", l: "blotterLight" },
    rows: [
      "llllllllllllllll",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "lbbbbbbbbbbbbbbl",
      "llllllllllllllll"
    ],
    grip: 214, drag: 8, flags: []
  },
  {
    key: "paper", note: "a loose sheet, slides a little",
    chars: { p: "paper", s: "paperShade", i: "inkBlue" },
    rows: [
      "pppppppppppppppp",
      "pppppppppppppppp",
      "ppiiiiiiiiiippps",
      "pppppppppppppppp",
      "ppiiiiiiiiiiipps",
      "pppppppppppppppp",
      "ppiiiiiiiippppps",
      "pppppppppppppppp",
      "ppiiiiiiiiiiiips",
      "pppppppppppppppp",
      "ppiiiiiippppppps",
      "pppppppppppppppp",
      "ppiiiiiiiiiippps",
      "pppppppppppppppp",
      "ssssssssssssssss",
      "pppppppppppppppp"
    ],
    grip: 184, drag: 6, flags: []
  },
  {
    key: "objDark", note: "the monitor, the keyboard, the phone. Solid",
    chars: { d: "steelDark", e: "edge", h: "steel" },
    rows: [
      "dddddddddddddddd",
      "ddedddddddddhddd",
      "dddddddddddddddd",
      "ddddddhddddddddd",
      "dddddddddddedddd",
      "dddddddddddddddd",
      "dhdddddddddddddd",
      "ddddddddedddddhd",
      "dddddddddddddddd",
      "ddddeddddddddddd",
      "ddddddddddhddddd",
      "dddddddddddddddd",
      "dddhddddddeddddd",
      "dddddddddddddddd",
      "ddddddddddddeddd",
      "dddddddddddddddd"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "objBook", note: "a stack of ring binders and paperwork. Solid",
    chars: { r: "bookRed", d: "oakDark", b: "inkBlue", p: "paper" },
    rows: [
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "dddddddddddddddd",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "dddddddddddddddd",
      "pppppppppppppppp",
      "pppppppppppppppp",
      "pppppppppppppppp",
      "dddddddddddddddd",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "dddddddddddddddd"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "objPale", note: "the in tray and the mug. Solid",
    chars: { p: "paperShade", w: "paper", d: "oakDark" },
    rows: [
      "pppppppppppppppp",
      "ppppwppppppppppp",
      "pppppppppppppppp",
      "ppppppppppwppppp",
      "ppdppppppppppppp",
      "pppppppppppppppp",
      "ppppppppppppppdp",
      "pppppwpppppppppp",
      "pppppppppppppppp",
      "ppppppppwppppppp",
      "ppdppppppppppppp",
      "pppppppppppppppp",
      "ppppppppppppwppp",
      "ppppwppppppppppp",
      "pppppppppppppppp",
      "ppppppppppdppppp"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "tape", note: "red tape. Drag doubles while you are on it",
    chars: { t: "tape", p: "paperShade", o: "oak" },
    rows: [
      "oooooooooooooooo",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tppttppttppttppt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tppttppttppttppt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tppttppttppttppt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "oooooooooooooooo"
    ],
    grip: 200, drag: 12, flags: ["ROUGH"]
  },
  {
    key: "tea", note: "a spilt mug. Grip near zero and the car slides",
    chars: { t: "tea", d: "oakDark", l: "oakLight", o: "oak" },
    rows: [
      "oootttttttttttoo",
      "otttttttttttttto",
      "tttttttttttttttt",
      "ttttllttttttttdt",
      "tttlllttttttttdt",
      "ttttllttttttttdt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tdttttttttllltdt",
      "tdttttttttllltdt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "ttdttttttttttttt",
      "tttttttttttttttt",
      "otttttttttttttto",
      "oootttttttttttoo"
    ],
    grip: 24, drag: 5, flags: ["SLICK"]
  },
  {
    key: "crumb", note: "crumbs and dust. Rougher, slower",
    chars: { o: "oak", c: "crumb", d: "oakDark" },
    rows: [
      "ooocooooooocoooo",
      "oooooooccoooooco",
      "ocoooooooooooooo",
      "ooooocooooocoodo",
      "oocoooooooooooco",
      "ooooooodcooooooo",
      "ocooooooooocoooo",
      "oooocoooooooooco",
      "ooooooocoooooooo",
      "ocoooooooodcoooo",
      "oooocooooooooooo",
      "oooooooocoooocoo",
      "ocoooooooooooooo",
      "ooooocooooocooco",
      "oooooooooooooooo",
      "oocooooocoooooco"
    ],
    grip: 176, drag: 9, flags: ["ROUGH"]
  },
  {
    key: "ramp", note: "a stack of paper. Launches a car above the speed floor",
    chars: { p: "paper", s: "paperShade", o: "oak" },
    rows: [
      "oooooooooooooooo",
      "osssssssssssssso",
      "osppppppppppppso",
      "osppppppppppppso",
      "osssssssssssssso",
      "osppppppppppppso",
      "osppppppppppppso",
      "osssssssssssssso",
      "osppppppppppppso",
      "osppppppppppppso",
      "osssssssssssssso",
      "osppppppppppppso",
      "osppppppppppppso",
      "osssssssssssssso",
      "osssssssssssssso",
      "oooooooooooooooo"
    ],
    grip: 200, drag: 6, flags: ["JUMP"]
  },
  {
    key: "pothole", note: "hazard 1, a gouge in the veneer. Hard stop",
    chars: { o: "oak", d: "oakDark", e: "edge" },
    rows: [
      "oooooooooooooooo",
      "ooodddddddddoooo",
      "ooddeeeeeeeddooo",
      "odddeeeeeeeeeddo",
      "oddeeeeeeeeeeedo",
      "oddeeeeeeeeeeedo",
      "odeeeeeeeeeeeedo",
      "odeeeeeeeeeeeedo",
      "odeeeeeeeeeeeedo",
      "odeeeeeeeeeeeedo",
      "oddeeeeeeeeeeedo",
      "oddeeeeeeeeeeedo",
      "odddeeeeeeeeeddo",
      "ooddeeeeeeeddooo",
      "ooodddddddddoooo",
      "oooooooooooooooo"
    ],
    grip: 200, drag: 6, flags: ["HAZARD"], aux: 1
  },

  /* ===== THE KITCHEN TABLE, 31 OCTOBER ===== */

  {
    key: "cloth", note: "checked oilcloth, the drivable surface",
    chars: { a: "oilcloth", b: "clothCheck", l: "clothLine" },
    rows: [
      "laaaaaaalbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "lbbbbbbblaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa"
    ],
    grip: 192, drag: 7, flags: []
  },
  {
    key: "clothSpawn", note: "reads as oilcloth and carries SPAWN",
    chars: { a: "oilcloth", b: "clothCheck", l: "clothLine" },
    rows: [
      "laaaaaaalbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "lbbbbbbblaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa"
    ],
    grip: 192, drag: 7, flags: ["SPAWN"]
  },
  {
    key: "receipt", note: "loose receipts. Rougher, slower",
    chars: { p: "paper", s: "paperShade", a: "oilcloth", i: "inkBlue" },
    rows: [
      "aappppppppaaaaaa",
      "aapiiiiipsaaaaaa",
      "aappppppppaaappp",
      "aapiiipppsaappii",
      "aappppppppaappip",
      "aassssssssaapppp",
      "aaaaaaaaaaaassss",
      "ppppppaaaaaaaaaa",
      "piiiipaaaaaaaaaa",
      "ppppppaaapppppaa",
      "piipppaaapiiippa",
      "ppppppaaappppppa",
      "ssssssaaapiipppa",
      "aaaaaaaaappppppa",
      "aaaaaaaaassssssa",
      "aaaaaaaaaaaaaaaa"
    ],
    grip: 176, drag: 9, flags: ["ROUGH"]
  },
  {
    key: "cable", note: "the laptop cable run. Solid",
    chars: { c: "cable", a: "oilcloth", b: "clothCheck", g: "steelDark" },
    rows: [
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "aaaaaaaabbbbbbbb",
      "gggggggggggggggg",
      "cccccccccccccccc",
      "cccccccccccccccc",
      "cccccccccccccccc",
      "gggggggggggggggg",
      "bbbbbbbbaaaaaaaa",
      "bbbbbbbbaaaaaaaa",
      "gggggggggggggggg",
      "cccccccccccccccc",
      "cccccccccccccccc",
      "cccccccccccccccc",
      "gggggggggggggggg",
      "bbbbbbbbaaaaaaaa"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "teaSpill", note: "spilt tea on the cloth. Grip near zero",
    chars: { t: "tea", d: "oakDark", l: "oakLight", a: "oilcloth" },
    rows: [
      "aaatttttttttttaa",
      "attttttttttttlta",
      "tttttttttttttttt",
      "ttttllttttttttdt",
      "tttlllttttttttdt",
      "ttttllttttttttdt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tdttttttttllltdt",
      "tdttttttttllltdt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "ttdttttttttttttt",
      "tttttttttttttttt",
      "atttttttttttttta",
      "aaatttttttttttaa"
    ],
    grip: 24, drag: 5, flags: ["SLICK"]
  },
  {
    key: "biscuit", note: "biscuit crumbs. Rougher, slower",
    chars: { a: "oilcloth", b: "clothCheck", c: "biscuit", d: "oakDark" },
    rows: [
      "aaacaaaabbbcbbbb",
      "aaaaaaccbbbbbbcb",
      "acaaaaaabbbbbbbb",
      "aaaaacaaabbcbbdb",
      "aacaaaaabbbbbbcb",
      "aaaaaaadcbbbbbbb",
      "acaaaaaabbbcbbbb",
      "aaaacaaabbbbbbcb",
      "bbbbbbbcaaaaaaaa",
      "bcbbbbbbaadcaaaa",
      "bbbbcbbbaaaaaaaa",
      "bbbbbbbcaaaacaaa",
      "bcbbbbbbaaaaaaaa",
      "bbbbbcbbaaacaaca",
      "bbbbbbbbaaaaaaaa",
      "bbcbbbbbacaaaaca"
    ],
    grip: 176, drag: 9, flags: ["ROUGH"]
  },
  {
    key: "rampK", note: "a stack of coasters. Launches a car",
    chars: { p: "paper", s: "paperShade", a: "oilcloth" },
    rows: [
      "aaaaaaaaaaaaaaaa",
      "assssssssssssssa",
      "asppppppppppppsa",
      "assssssssssssssa",
      "asppppppppppppsa",
      "assssssssssssssa",
      "asppppppppppppsa",
      "assssssssssssssa",
      "asppppppppppppsa",
      "assssssssssssssa",
      "asppppppppppppsa",
      "assssssssssssssa",
      "asppppppppppppsa",
      "assssssssssssssa",
      "aaaaaaaaaaaaaaaa",
      "aaaaaaaaaaaaaaaa"
    ],
    grip: 200, drag: 6, flags: ["JUMP"]
  },
  {
    key: "tableEdge", note: "the rim of the table. Solid",
    chars: { d: "oakDark", e: "edge", o: "oak" },
    rows: [
      "oooooooooooooooo",
      "dddddddddddddddd",
      "dddddddddddddddd",
      "eeeeeeeeeeeeeeee",
      "eeeeeeeeeeeeeeee",
      "dddddddddddddddd",
      "dddddddddddddddd",
      "eeeeeeeeeeeeeeee",
      "eeeeeeeeeeeeeeee",
      "dddddddddddddddd",
      "dddddddddddddddd",
      "eeeeeeeeeeeeeeee",
      "eeeeeeeeeeeeeeee",
      "dddddddddddddddd",
      "dddddddddddddddd",
      "oooooooooooooooo"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },

  /* ===== THE SPREADSHEET, 31 JANUARY ===== */

  {
    key: "cellFill", note: "a filled cell. This is the track",
    chars: { f: "cellFill", a: "cellFillAlt", l: "cellLine" },
    rows: [
      "llllllllllllllll",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa"
    ],
    grip: 208, drag: 6, flags: []
  },
  {
    key: "cellSpawn", note: "a filled cell that carries SPAWN",
    chars: { f: "cellFill", a: "cellFillAlt", l: "cellLine" },
    rows: [
      "llllllllllllllll",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "lfffffffffffffff",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa",
      "laaaaaaaaaaaaaaa"
    ],
    grip: 208, drag: 6, flags: ["SPAWN"]
  },
  {
    key: "cellEmpty", note: "an empty cell. Off the print path, slow but drivable",
    chars: { c: "cell", l: "cellLine" },
    rows: [
      "llllllllllllllll",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc",
      "lccccccccccccccc"
    ],
    grip: 120, drag: 22, flags: ["ROUGH"]
  },
  {
    key: "cellHeader", note: "the column letters and row numbers down the edge",
    chars: { h: "cellHead", l: "cellLine", d: "steelDark" },
    rows: [
      "llllllllllllllll",
      "lhhhhhhhhhhhhhhh",
      "lhhhhhhhhhhhhhhh",
      "lhhhhddddddhhhhh",
      "lhhhdhhhhhdhhhhh",
      "lhhhdhhhhhdhhhhh",
      "lhhhdhhhhhdhhhhh",
      "lhhhddddddhhhhhh",
      "lhhhdhhhhhhhhhhh",
      "lhhhdhhhhhhhhhhh",
      "lhhhdhhhhhhhhhhh",
      "lhhhdhhhhhhhhhhh",
      "lhhhhhhhhhhhhhhh",
      "lhhhhhhhhhhhhhhh",
      "lhhhhhhhhhhhhhhh",
      "lhhhhhhhhhhhhhhh"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "refErr", note: "hazard 1, a broken cell. Hard stop",
    chars: { r: "refRed", l: "cellLine", w: "cell", d: "bookRed" },
    rows: [
      "llllllllllllllll",
      "lrrrrrrrrrrrrrrr",
      "lrwwrrrrrrrrwwrr",
      "lrrwwrrrrrrwwrrr",
      "lrrrwwrrrrwwrrrr",
      "lrrrrwwrrwwrrrrr",
      "lrrrrrwwwwrrrrrr",
      "lrrrrrrwwrrrrrrr",
      "lrrrrrwwwwrrrrrr",
      "lrrrrwwrrwwrrrrr",
      "lrrrwwrrrrwwrrrr",
      "lrrwwrrrrrrwwrrr",
      "lrwwrrrrrrrrwwrr",
      "lrrrrrrrrrrrrrrr",
      "lddddddddddddddd",
      "lrrrrrrrrrrrrrrr"
    ],
    grip: 200, drag: 6, flags: ["HAZARD"], aux: 1
  },
  {
    key: "circular", note: "hazard 2, a circular reference. It spins you",
    chars: { g: "cellFlag", l: "cellLine", w: "cell", d: "oakDark" },
    rows: [
      "llllllllllllllll",
      "lggggggggggggggg",
      "lggwwwwwwwwwwggg",
      "lgwwddddddddwwgg",
      "lgwddwwwwwwddwgg",
      "lgwdwwwwwwwwdwgg",
      "lgwdwwwddwwwdwgg",
      "lgwdwwddddwwdwgg",
      "lgwdwwddddwwdwgg",
      "lgwdwwwddwwwdwgg",
      "lgwdwwwwwwwwdwgg",
      "lgwwddwwwwddwwgg",
      "lggwwddddddwwggg",
      "lgggwwwwwwwwgggg",
      "lggggggggggggggg",
      "lggggggggggggggg"
    ],
    grip: 200, drag: 6, flags: ["HAZARD"], aux: 2
  },
  {
    key: "hiddenRow", note: "a hidden row. There is nothing under it",
    chars: { g: "cellGap", l: "cellLine", d: "steelDark" },
    rows: [
      "llllllllllllllll",
      "lddddddddddddddd",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lggggggggggggggg",
      "lddddddddddddddd",
      "lggggggggggggggg"
    ],
    grip: 0, drag: 0, flags: ["FALL"]
  },
  {
    key: "rampS", note: "a merged cell standing proud. Launches a car",
    chars: { g: "cellFlag", l: "cellLine", w: "cell" },
    rows: [
      "llllllllllllllll",
      "lwwwwwwwwwwwwwww",
      "lggggggggggggggg",
      "lwwwwwwwwwwwwwww",
      "lggggggggggggggg",
      "lwwwwwwwwwwwwwww",
      "lggggggggggggggg",
      "lwwwwwwwwwwwwwww",
      "lggggggggggggggg",
      "lwwwwwwwwwwwwwww",
      "lggggggggggggggg",
      "lwwwwwwwwwwwwwww",
      "lggggggggggggggg",
      "lwwwwwwwwwwwwwww",
      "lggggggggggggggg",
      "lwwwwwwwwwwwwwww"
    ],
    grip: 200, drag: 6, flags: ["JUMP"]
  },
  {
    key: "cellFlag", note: "a conditional format on the emissions cell. Rough",
    chars: { g: "cellFlag", l: "cellLine", d: "oakDark" },
    rows: [
      "llllllllllllllll",
      "lggggggggggggggg",
      "lggdgggggggdgggg",
      "lggggggggggggggg",
      "lgdggggggdggggdg",
      "lggggggggggggggg",
      "lggggdgggggggggg",
      "lgggggggggdggggg",
      "lgdgggggggggggdg",
      "lggggggggggggggg",
      "lggggggdgggggggg",
      "lgggdgggggggggdg",
      "lggggggggggggggg",
      "lggggggggdgggggg",
      "lgdgggggggggggdg",
      "lggggggggggggggg"
    ],
    grip: 176, drag: 9, flags: ["ROUGH"]
  },

  {
    key: "tarmac", note: "tarmac, medium grip",
    chars: { t: "tarmac", d: "tarmacDark", g: "gravel" },
    rows: [
      "ttttttttttdttttt",
      "ttttdttttttttttt",
      "ttttttttttttdttt",
      "tdtttttttttttttt",
      "ttdttttttttttttt",
      "tttdtttttttttttt",
      "tttttttttttdtttt",
      "tdtttttttttttttt",
      "ttttttdttttttttt",
      "tdtttttttttttttt",
      "ttdttttttttttttt",
      "tttttttttttttdtt",
      "tttttttttttttdtt",
      "ttdttttttttttttt",
      "tttttttdtttttttt",
      "ttdttttttttttttt"
    ],
    grip: 176, drag: 8, flags: []
  },
  {
    key: "tarmacSpawn", note: "tarmac that carries SPAWN",
    chars: { t: "tarmac", d: "tarmacDark", g: "gravel" },
    rows: [
      "ttttttttttdttttt",
      "ttttdttttttttttt",
      "ttttttttttttdttt",
      "tdtttttttttttttt",
      "ttdttttttttttttt",
      "tttdtttttttttttt",
      "tttttttttttdtttt",
      "tdtttttttttttttt",
      "ttttttdttttttttt",
      "tdtttttttttttttt",
      "ttdttttttttttttt",
      "tttttttttttttdtt",
      "tttttttttttttdtt",
      "ttdttttttttttttt",
      "tttttttdtttttttt",
      "ttdttttttttttttt"
    ],
    grip: 176, drag: 8, flags: ["SPAWN"]
  },
  {
    key: "bay", note: "a painted parking bay",
    chars: { t: "tarmac", w: "tarmacLine" },
    rows: [
      "tttttttttttttttt",
      "wwwwwwwwwwwwwwww",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt"
    ],
    grip: 176, drag: 8, flags: []
  },
  {
    key: "speedBump", note: "a speed bump. Launches a car",
    chars: { t: "tarmac", y: "cellFlag", d: "tarmacDark" },
    rows: [
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "dddddddddddddddd",
      "yyyyyyyyyyyyyyyy",
      "yyyyyyyyyyyyyyyy",
      "yyyyyyyyyyyyyyyy",
      "dddddddddddddddd",
      "yyyyyyyyyyyyyyyy",
      "yyyyyyyyyyyyyyyy",
      "yyyyyyyyyyyyyyyy",
      "dddddddddddddddd",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt",
      "tttttttttttttttt"
    ],
    grip: 176, drag: 8, flags: ["JUMP"]
  },
  {
    key: "parkedCar", note: "a parked car. Solid",
    chars: { b: "inkBlue", d: "tarmacDark", w: "cell", g: "steelDark" },
    rows: [
      "dddddddddddddddd",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "dddddddddddddddd",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "gggggggggggggggg"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "drain", note: "hazard 1, an open drain. Hard stop",
    chars: { d: "drainDark", g: "steelDark", t: "tarmac" },
    rows: [
      "tttttttttttttttt",
      "tggggggggggggggt",
      "tgddddddddddddgt",
      "tgdgggggggggggdt",
      "tgdddddddddddddt",
      "tgdgggggggggggdt",
      "tgdddddddddddddt",
      "tgdgggggggggggdt",
      "tgdddddddddddddt",
      "tgdgggggggggggdt",
      "tgdddddddddddddt",
      "tgdgggggggggggdt",
      "tgdddddddddddddt",
      "tgddddddddddddgt",
      "tggggggggggggggt",
      "tttttttttttttttt"
    ],
    grip: 176, drag: 8, flags: ["HAZARD"], aux: 1
  },
  {
    key: "barrier", note: "the car park barrier. Solid",
    chars: { r: "tape", w: "cell", g: "steelDark" },
    rows: [
      "gggggggggggggggg",
      "gggggggggggggggg",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "gggggggggggggggg"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "kerb", note: "the kerb. Solid",
    chars: { k: "steel", d: "steelDark", t: "tarmac" },
    rows: [
      "tttttttttttttttt",
      "tttttttttttttttt",
      "dddddddddddddddd",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "dddddddddddddddd",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "dddddddddddddddd",
      "tttttttttttttttt"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "grass", note: "grass, low grip",
    chars: { g: "grass", d: "grassDark" },
    rows: [
      "ggggdgggggdggggg",
      "gdggggggggggdggg",
      "ggddgggggggggggg",
      "gdgggggggggdgggg",
      "gdggggdggggggggg",
      "ggdggggggggggdgg",
      "ggdggggggggggdgg",
      "ggdggggdgggggggg",
      "gdgggggggggggdgg",
      "gggdgggdgggggggg",
      "gdggggggggggdggg",
      "gdgggggdgggggggg",
      "gdggdggggggggggg",
      "gggggggggdgggdgg",
      "gggddggggggggggg",
      "gggggdgggdgggggg"
    ],
    grip: 144, drag: 10, flags: []
  },
  {
    key: "grassSpawn", note: "grass that carries SPAWN",
    chars: { g: "grass", d: "grassDark" },
    rows: [
      "ggggdgggggdggggg",
      "gdggggggggggdggg",
      "ggddgggggggggggg",
      "gdgggggggggdgggg",
      "gdggggdggggggggg",
      "ggdggggggggggdgg",
      "ggdggggggggggdgg",
      "ggdggggdgggggggg",
      "gdgggggggggggdgg",
      "gggdgggdgggggggg",
      "gdggggggggggdggg",
      "gdgggggdgggggggg",
      "gdggdggggggggggg",
      "gggggggggdgggdgg",
      "gggddggggggggggg",
      "gggggdgggdgggggg"
    ],
    grip: 144, drag: 10, flags: ["SPAWN"]
  },
  {
    key: "gravelPatch", note: "gravel. Rougher, slower",
    chars: { v: "gravel", d: "oakDark", g: "grass" },
    rows: [
      "vvvvdvvvvvdvdvvv",
      "vdddvvvvvvvvvvvv",
      "vdvvvvdvvvvdvvvv",
      "vddvvvvvvvvvvdvv",
      "vvdvvvvdvvvvvdvv",
      "vddvvvvvvvvvvdvv",
      "vdvdvvvdvvvvvvvv",
      "vdvvvvvdvvvvdvvv",
      "vdvvdvvvvdvvvvvv",
      "vvvddvvvvvvvvdvv",
      "vvvdvdvvvdvvvvvv",
      "vvvdvvdvvvvdvvvv",
      "vddvvvdvvvvvvvvv",
      "vvvvvvvvvvdvvdvd",
      "vvvvvvvvvvvdvvdv",
      "vvvvvdvdvdvvvvvv"
    ],
    grip: 144, drag: 11, flags: ["ROUGH"]
  },
  {
    key: "pint", note: "a spilt pint. Grip near zero",
    chars: { p: "pint", w: "cell", g: "grass" },
    rows: [
      "ggppppppppppppgg",
      "gpppppppppppppwg",
      "pppppppppppppppp",
      "ppppwwpppppppppp",
      "pppwwwpppppppppp",
      "ppppwwpppppppppp",
      "pppppppppppppppp",
      "pppppppppppppppp",
      "pppppppppwwwpppp",
      "pppppppppwwwpppp",
      "pppppppppppppppp",
      "pppppppppppppppp",
      "pppppppppppppppp",
      "pppppppppppppppp",
      "gpppppppppppppwg",
      "ggppppppppppppgg"
    ],
    grip: 24, drag: 5, flags: ["SLICK"]
  },
  {
    key: "bench", note: "a picnic bench. Solid",
    chars: { b: "oak", d: "oakDark", g: "grass" },
    rows: [
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "dddddddddddddddd",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "dddddddddddddddd",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbb",
      "dddddddddddddddd",
      "bbbbbbbbbbbbbbbb"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "step", note: "the step down to the lane. Launches a car",
    chars: { s: "gravel", d: "oakDark", g: "grass" },
    rows: [
      "gggggggggggggggg",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "dddddddddddddddd",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "dddddddddddddddd",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "dddddddddddddddd"
    ],
    grip: 176, drag: 9, flags: ["JUMP"]
  },
  {
    key: "steelTop", note: "brushed steel, low grip and narrow",
    chars: { s: "steel", d: "steelDark" },
    rows: [
      "sssssssdssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "sssssssdssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "sssssssdssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "sssssssdssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss"
    ],
    grip: 152, drag: 6, flags: []
  },
  {
    key: "steelSpawn", note: "steel that carries SPAWN",
    chars: { s: "steel", d: "steelDark" },
    rows: [
      "sssssssdssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "sssssssdssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "sssssssdssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "sssssssdssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss"
    ],
    grip: 152, drag: 6, flags: ["SPAWN"]
  },
  {
    key: "drawerGap", note: "an open drawer. There is nothing under it",
    chars: { v: "voidDark", d: "steelDark", s: "steel" },
    rows: [
      "dddddddddddddddd",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "vvvvvvvvvvvvvvvv",
      "dddddddddddddddd",
      "ssssssssssssssss"
    ],
    grip: 0, drag: 0, flags: ["FALL"]
  },
  {
    key: "drawerLip", note: "the drawer lip. Launches a car over the gap",
    chars: { s: "steel", d: "steelDark", k: "cellHead" },
    rows: [
      "ssssssssssssssss",
      "ssssssssssssssss",
      "ssssssssssssssss",
      "dddddddddddddddd",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "dddddddddddddddd",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "dddddddddddddddd",
      "ssssssssssssssss",
      "ssssssssssssssss"
    ],
    grip: 152, drag: 6, flags: ["JUMP"]
  },
  {
    key: "binder", note: "a dropped ring binder. Solid",
    chars: { r: "bookRed", d: "oakDark", w: "paper" },
    rows: [
      "dddddddddddddddd",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "dddddddddddddddd",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "dddddddddddddddd"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "dust", note: "dust drifts. Rougher, slower",
    chars: { s: "steel", g: "gravel", d: "steelDark" },
    rows: [
      "sgssgsssssgsgsss",
      "sgggsssssssgssss",
      "sggsssgssssssgss",
      "ssgssssgsssssgss",
      "sgsgsssgsssssgss",
      "sgsssssgssssgsss",
      "sgssgssssgsssgss",
      "sssgggsssgssssss",
      "sssgssgssssgssss",
      "sggsssgssssssssg",
      "ssssssssssgssggs",
      "sssssgsgsgsgssss",
      "ssgssssgsgsssssg",
      "ssgssssssggsssgs",
      "sssgsgssssgssgss",
      "sgssgssssssssgsg"
    ],
    grip: 152, drag: 10, flags: ["ROUGH"]
  },
  {
    key: "lino", note: "lino, medium grip",
    chars: { l: "lino", d: "paperShade" },
    rows: [
      "lllllllllldlllll",
      "lllldlllllllllll",
      "lllllllllllldlll",
      "ldllllllllllllll",
      "lldlllllllllllll",
      "llldllllllllllll",
      "llllllllllldllll",
      "ldllllllllllllll",
      "lllllldlllllllll",
      "ldllllllllllllll",
      "lldlllllllllllll",
      "llllllllllllldll",
      "llllllllllllldll",
      "lldlllllllllllll",
      "llllllldllllllll",
      "lldlllllllllllll"
    ],
    grip: 184, drag: 7, flags: []
  },
  {
    key: "linoSpawn", note: "lino that carries SPAWN",
    chars: { l: "lino", d: "paperShade" },
    rows: [
      "lllllllllldlllll",
      "lllldlllllllllll",
      "lllllllllllldlll",
      "ldllllllllllllll",
      "lldlllllllllllll",
      "llldllllllllllll",
      "llllllllllldllll",
      "ldllllllllllllll",
      "lllllldlllllllll",
      "ldllllllllllllll",
      "lldlllllllllllll",
      "llllllllllllldll",
      "llllllllllllldll",
      "lldlllllllllllll",
      "llllllldllllllll",
      "lldlllllllllllll"
    ],
    grip: 184, drag: 7, flags: ["SPAWN"]
  },
  {
    key: "queueTape", note: "queue barriers in red tape. Drag doubles",
    chars: { r: "tape", l: "lino", w: "paper" },
    rows: [
      "llllllllllllllll",
      "llllllllllllllll",
      "llllllllllllllll",
      "llllllllllllllll",
      "llllllllllllllll",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "wwwwwwwwwwwwwwww",
      "rrrrrrrrrrrrrrrr",
      "rrrrrrrrrrrrrrrr",
      "llllllllllllllll",
      "llllllllllllllll",
      "llllllllllllllll",
      "llllllllllllllll",
      "llllllllllllllll",
      "llllllllllllllll"
    ],
    grip: 184, drag: 13, flags: ["ROUGH"]
  },
  {
    key: "ticketMachine", note: "the ticket machine. Solid",
    chars: { g: "steelDark", k: "steel", w: "cell", r: "tape" },
    rows: [
      "kkkkkkkkkkkkkkkk",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "rrrrrrrrrrrrrrrr",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "gggggggggggggggg",
      "kkkkkkkkkkkkkkkk"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "wetFloor", note: "a wet floor sign and the wet floor. Grip near zero",
    chars: { w: "water", y: "cellFlag", l: "lino" },
    rows: [
      "llwwwwwwwwwwwwll",
      "lwwwwwwwwwwwwwwl",
      "wwwwwwwwwwwwwwww",
      "wwwyywwwwwwwwwww",
      "wwyyyywwwwwwwwww",
      "wwwyywwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwyywwwww",
      "wwwwwwwwyyyywwww",
      "wwwwwwwwwyywwwww",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "lwwwwwwwwwwwwwwl",
      "llwwwwwwwwwwwwll"
    ],
    grip: 24, drag: 5, flags: ["SLICK"]
  },
  {
    key: "counterEdge", note: "the counter itself. Solid",
    chars: { o: "oak", d: "oakDark", k: "steel" },
    rows: [
      "kkkkkkkkkkkkkkkk",
      "dddddddddddddddd",
      "oooooooooooooooo",
      "oooooooooooooooo",
      "oooooooooooooooo",
      "oooooooooooooooo",
      "oooooooooooooooo",
      "dddddddddddddddd",
      "oooooooooooooooo",
      "oooooooooooooooo",
      "oooooooooooooooo",
      "oooooooooooooooo",
      "oooooooooooooooo",
      "oooooooooooooooo",
      "dddddddddddddddd",
      "kkkkkkkkkkkkkkkk"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "enamel", note: "enamel, very low grip",
    chars: { e: "enamel", w: "water" },
    rows: [
      "eeeeeeeeeeweeeee",
      "eeeeweeeeeeeeeee",
      "eeeeeeeeeeeeweee",
      "eweeeeeeeeeeeeee",
      "eeweeeeeeeeeeeee",
      "eeeweeeeeeeeeeee",
      "eeeeeeeeeeeweeee",
      "eweeeeeeeeeeeeee",
      "eeeeeeweeeeeeeee",
      "eweeeeeeeeeeeeee",
      "eeweeeeeeeeeeeee",
      "eeeeeeeeeeeeewee",
      "eeeeeeeeeeeeewee",
      "eeweeeeeeeeeeeee",
      "eeeeeeeweeeeeeee",
      "eeweeeeeeeeeeeee"
    ],
    grip: 96, drag: 5, flags: []
  },
  {
    key: "enamelSpawn", note: "enamel that carries SPAWN",
    chars: { e: "enamel", w: "water" },
    rows: [
      "eeeeeeeeeeweeeee",
      "eeeeweeeeeeeeeee",
      "eeeeeeeeeeeeweee",
      "eweeeeeeeeeeeeee",
      "eeweeeeeeeeeeeee",
      "eeeweeeeeeeeeeee",
      "eeeeeeeeeeeweeee",
      "eweeeeeeeeeeeeee",
      "eeeeeeweeeeeeeee",
      "eweeeeeeeeeeeeee",
      "eeweeeeeeeeeeeee",
      "eeeeeeeeeeeeewee",
      "eeeeeeeeeeeeewee",
      "eeweeeeeeeeeeeee",
      "eeeeeeeweeeeeeee",
      "eeweeeeeeeeeeeee"
    ],
    grip: 96, drag: 5, flags: ["SPAWN"]
  },
  {
    key: "standingWater", note: "standing water. Grip near zero",
    chars: { w: "water", d: "waterDark", e: "enamel" },
    rows: [
      "wwwwwwwwwwwwwwww",
      "wwdwwwwwwwwwwwww",
      "wwwwwwwwwddwwwww",
      "wwwwwwwwwwwwwwww",
      "wdwwwwwwwwwwwwdw",
      "wwwwwwwwwwwwwwww",
      "wwwwwddwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "wwwwwwwwwwwwwwww",
      "wwdwwwwwwwwwwwww",
      "wwwwwwwwwwddwwww",
      "wwwwwwwwwwwwwwww",
      "wdwwwwwwwwwwwwdw",
      "wwwwwwwwwwwwwwww",
      "wwwwwddwwwwwwwww",
      "wwwwwwwwwwwwwwww"
    ],
    grip: 16, drag: 5, flags: ["SLICK"]
  },
  {
    key: "duck", note: "the rubber duck. Solid, and it does not move",
    chars: { y: "duck", o: "orangeDuck", d: "oakDark", e: "enamel" },
    rows: [
      "eeeeyyyyyyyyeeee",
      "eeyyyyyyyyyyyyee",
      "eyyyyyyyyyyyyyye",
      "yyyyddyyyyyyyyyy",
      "yyyyddyyyyyyyyyy",
      "yyyyyyyyyyyyyyyy",
      "yyyyyyyyyyyyyyyy",
      "yyyyyyyyyoooooyy",
      "yyyyyyyyyoooooyy",
      "yyyyyyyyyyyyyyyy",
      "yyyyyyyyyyyyyyyy",
      "yyyyyyyyyyyyyyyy",
      "eyyyyyyyyyyyyyye",
      "eyyyyyyyyyyyyyye",
      "eeyyyyyyyyyyyyee",
      "eeeeyyyyyyyyeeee"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  },
  {
    key: "plughole", note: "hazard 1, the plughole. Hard stop",
    chars: { d: "drainDark", k: "steel", e: "enamel", w: "water" },
    rows: [
      "wwwwwwwwwwwwwwww",
      "wwwwwkkkkkkwwwww",
      "wwwkkddddddkkwww",
      "wwkkddddddddkkww",
      "wkkddddddddddkkw",
      "wkddddkkkkddddkw",
      "wkddddkkkkddddkw",
      "wkdddkkkkkkdddkw",
      "wkdddkkkkkkdddkw",
      "wkddddkkkkddddkw",
      "wkddddkkkkddddkw",
      "wkkddddddddddkkw",
      "wwkkddddddddkkww",
      "wwwkkddddddkkwww",
      "wwwwwkkkkkkwwwww",
      "wwwwwwwwwwwwwwww"
    ],
    grip: 176, drag: 8, flags: ["HAZARD"], aux: 1
  },
  {
    key: "overflow", note: "the overflow and the bath wall. Solid",
    chars: { k: "steel", d: "steelDark", e: "enamel" },
    rows: [
      "eeeeeeeeeeeeeeee",
      "eeeeeeeeeeeeeeee",
      "dddddddddddddddd",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "dddddddddddddddd",
      "kkkkkkkkkkkkkkkk",
      "dddddddddddddddd",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkk",
      "dddddddddddddddd",
      "eeeeeeeeeeeeeeee"
    ],
    grip: 200, drag: 6, flags: ["WALL"]
  }
];
