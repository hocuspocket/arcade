// Goal Seek squads. Read by tools/build-goal-seek.js only.
//
// Hocus FC carries twelve and picks six for each match; every other side has
// exactly six: a keeper, two defenders, a midfielder and two forwards, in that order.
// name is the full name for the lineup screen (16 characters at most), tag the short
// one for banners and the HUD (8 at most). head is a style in src/sprites.js, skin
// and hair are rows of the palette's skin and hair tables. Stats run 1 to 15:
//   spd  running speed        pow  shot and pass power    ctl  first touch, dribbling
//   tkl  tackling             sta  stamina                kpr  goalkeeping
// shot names a super shot in src/shots.js. Hocus players each have their own; the
// other teams' players all use their team's shot, so theirs is left out.
module.exports = {
  hocus: [
    { name: "SAM TOTAL",  tag: "SAM",    pos: "FWD", head: 1, skin: 0, hair: 1, spd: 11, pow: 12, ctl: 11, tkl: 8,  sta: 11, kpr: 3,  shot: "goalseek", captain: true },
    { name: "MO PIVOT",     tag: "MO",     pos: "FWD", head: 4, skin: 2, hair: 0, spd: 12, pow: 10, ctl: 10, tkl: 6,  sta: 10, kpr: 3,  shot: "pivot" },
    { name: "RITA ROUNDING", tag: "RITA",  pos: "FWD", head: 2, skin: 0, hair: 3, spd: 11, pow: 10, ctl: 12, tkl: 5,  sta: 9,  kpr: 3,  shot: "rounding" },
    { name: "CARRIE FORWARD", tag: "CARRIE", pos: "MID", head: 5, skin: 1, hair: 2, spd: 10, pow: 9, ctl: 11, tkl: 8,  sta: 13, kpr: 4,  shot: "carryfwd" },
    { name: "VIC LOOKUP",   tag: "VIC",    pos: "MID", head: 0, skin: 3, hair: 0, spd: 9,  pow: 11, ctl: 12, tkl: 9,  sta: 11, kpr: 4,  shot: "vlookup" },
    { name: "CIRCE REFERENCE", tag: "CIRCE", pos: "MID", head: 6, skin: 2, hair: 0, spd: 10, pow: 10, ctl: 11, tkl: 9, sta: 12, kpr: 4, shot: "circular" },
    { name: "MARGIE RELIEF", tag: "MARGIE", pos: "DEF", head: 5, skin: 0, hair: 4, spd: 9, pow: 9,  ctl: 8,  tkl: 12, sta: 12, kpr: 5,  shot: "marginal" },
    { name: "AL LOWANCE",   tag: "AL",     pos: "DEF", head: 3, skin: 1, hair: 0, spd: 8,  pow: 13, ctl: 7,  tkl: 13, sta: 13, kpr: 5,  shot: "expensing" },
    { name: "PAT BOX",      tag: "PAT",    pos: "DEF", head: 7, skin: 3, hair: 0, spd: 10, pow: 10, ctl: 8,  tkl: 11, sta: 11, kpr: 5,  shot: "patentbox" },
    { name: "CARL BACK",    tag: "CARL",   pos: "DEF", head: 0, skin: 0, hair: 3, spd: 9,  pow: 10, ctl: 9,  tkl: 12, sta: 11, kpr: 5,  shot: "carryback" },
    { name: "DOUG TREATY",  tag: "DOUG",   pos: "GK",  head: 8, skin: 1, hair: 1, spd: 7,  pow: 11, ctl: 8,  tkl: 8,  sta: 10, kpr: 12, shot: "doubletax" },
    { name: "AUDREY TRAIL", tag: "AUDREY", pos: "GK",  head: 2, skin: 2, hair: 0, spd: 8,  pow: 9,  ctl: 9,  tkl: 7,  sta: 10, kpr: 11, shot: "audittrail" }
  ],
  shell: [
    { name: "OYSTER",   tag: "OYSTER",  pos: "GK",  head: 3, skin: 0, hair: 4, spd: 7,  pow: 9,  ctl: 7,  tkl: 7,  sta: 9,  kpr: 9 },
    { name: "CLAM",     tag: "CLAM",    pos: "DEF", head: 0, skin: 1, hair: 1, spd: 8,  pow: 9,  ctl: 8,  tkl: 9,  sta: 10, kpr: 4 },
    { name: "WHELK",    tag: "WHELK",   pos: "DEF", head: 7, skin: 2, hair: 0, spd: 8,  pow: 8,  ctl: 8,  tkl: 9,  sta: 10, kpr: 4 },
    { name: "CONCH",    tag: "CONCH",   pos: "MID", head: 4, skin: 0, hair: 2, spd: 9,  pow: 8,  ctl: 10, tkl: 7,  sta: 10, kpr: 3 },
    { name: "COWRIE",   tag: "COWRIE",  pos: "FWD", head: 2, skin: 1, hair: 3, spd: 10, pow: 9,  ctl: 9,  tkl: 5,  sta: 9,  kpr: 3 },
    { name: "NAUTILUS", tag: "NAUTILUS", pos: "FWD", head: 1, skin: 3, hair: 0, spd: 9, pow: 10, ctl: 9,  tkl: 5,  sta: 9,  kpr: 3 }
  ],
  nondoms: [
    { name: "BARTY",    tag: "BARTY",   pos: "GK",  head: 4, skin: 0, hair: 2, spd: 8,  pow: 9,  ctl: 8,  tkl: 6,  sta: 9,  kpr: 10 },
    { name: "TARQUIN",  tag: "TARQUIN", pos: "DEF", head: 4, skin: 0, hair: 1, spd: 10, pow: 9,  ctl: 9,  tkl: 7,  sta: 9,  kpr: 4 },
    { name: "RUPERT",   tag: "RUPERT",  pos: "DEF", head: 0, skin: 0, hair: 2, spd: 10, pow: 8,  ctl: 9,  tkl: 7,  sta: 9,  kpr: 4 },
    { name: "CRESSIDA", tag: "CRESSIDA", pos: "MID", head: 5, skin: 1, hair: 2, spd: 11, pow: 9, ctl: 11, tkl: 6,  sta: 10, kpr: 3 },
    { name: "HUGO",     tag: "HUGO",    pos: "FWD", head: 1, skin: 0, hair: 1, spd: 12, pow: 10, ctl: 10, tkl: 5,  sta: 9,  kpr: 3 },
    { name: "FENELLA",  tag: "FENELLA", pos: "FWD", head: 2, skin: 1, hair: 2, spd: 12, pow: 9,  ctl: 11, tkl: 5,  sta: 9,  kpr: 3 }
  ],
  crypto: [
    { name: "HODL",     tag: "HODL",    pos: "GK",  head: 7, skin: 1, hair: 0, spd: 7,  pow: 10, ctl: 7,  tkl: 7,  sta: 9,  kpr: 9 },
    { name: "WHALE",    tag: "WHALE",   pos: "DEF", head: 3, skin: 0, hair: 4, spd: 7,  pow: 12, ctl: 7,  tkl: 10, sta: 10, kpr: 4 },
    { name: "GAS FEE",  tag: "GAS",     pos: "DEF", head: 9, skin: 2, hair: 5, spd: 9,  pow: 9,  ctl: 8,  tkl: 9,  sta: 9,  kpr: 4 },
    { name: "LAMBO",    tag: "LAMBO",   pos: "MID", head: 4, skin: 0, hair: 2, spd: 10, pow: 11, ctl: 8,  tkl: 7,  sta: 8,  kpr: 3 },
    { name: "FOMO",     tag: "FOMO",    pos: "FWD", head: 1, skin: 1, hair: 0, spd: 11, pow: 12, ctl: 8,  tkl: 6,  sta: 8,  kpr: 3 },
    { name: "MOONBOY",  tag: "MOONBOY", pos: "FWD", head: 9, skin: 0, hair: 2, spd: 10, pow: 13, ctl: 7,  tkl: 5,  sta: 8,  kpr: 3 }
  ],
  umbrella: [
    { name: "BROLLY",   tag: "BROLLY",  pos: "GK",  head: 8, skin: 0, hair: 1, spd: 8,  pow: 9,  ctl: 8,  tkl: 7,  sta: 10, kpr: 10 },
    { name: "CANOPY",   tag: "CANOPY",  pos: "DEF", head: 0, skin: 2, hair: 0, spd: 9,  pow: 9,  ctl: 8,  tkl: 10, sta: 11, kpr: 4 },
    { name: "GAMP",     tag: "GAMP",    pos: "DEF", head: 3, skin: 0, hair: 4, spd: 8,  pow: 10, ctl: 8,  tkl: 10, sta: 11, kpr: 4 },
    { name: "DRIZZLE",  tag: "DRIZZLE", pos: "MID", head: 6, skin: 3, hair: 0, spd: 10, pow: 9,  ctl: 10, tkl: 8,  sta: 11, kpr: 3 },
    { name: "MAC",      tag: "MAC",     pos: "FWD", head: 1, skin: 0, hair: 3, spd: 10, pow: 10, ctl: 9,  tkl: 6,  sta: 10, kpr: 3 },
    { name: "PARASOL",  tag: "PARASOL", pos: "FWD", head: 2, skin: 1, hair: 2, spd: 11, pow: 9,  ctl: 10, tkl: 5,  sta: 10, kpr: 3 }
  ],
  cash: [
    { name: "DEL",      tag: "DEL",     pos: "GK",  head: 7, skin: 0, hair: 0, spd: 7,  pow: 10, ctl: 7,  tkl: 8,  sta: 9,  kpr: 8 },
    { name: "BAZ",      tag: "BAZ",     pos: "DEF", head: 3, skin: 1, hair: 0, spd: 9,  pow: 10, ctl: 7,  tkl: 12, sta: 10, kpr: 4 },
    { name: "TEL",      tag: "TEL",     pos: "DEF", head: 0, skin: 0, hair: 4, spd: 8,  pow: 11, ctl: 6,  tkl: 12, sta: 10, kpr: 4 },
    { name: "KEV",      tag: "KEV",     pos: "MID", head: 7, skin: 2, hair: 1, spd: 9,  pow: 9,  ctl: 8,  tkl: 10, sta: 10, kpr: 3 },
    { name: "GAZ",      tag: "GAZ",     pos: "FWD", head: 1, skin: 0, hair: 3, spd: 10, pow: 10, ctl: 8,  tkl: 8,  sta: 9,  kpr: 3 },
    { name: "MICK",     tag: "MICK",    pos: "FWD", head: 9, skin: 1, hair: 1, spd: 10, pow: 9,  ctl: 8,  tkl: 8,  sta: 9,  kpr: 3 }
  ],
  film: [
    { name: "GAFFER",   tag: "GAFFER",  pos: "GK",  head: 8, skin: 2, hair: 4, spd: 8,  pow: 10, ctl: 8,  tkl: 7,  sta: 10, kpr: 11 },
    { name: "GRIP",     tag: "GRIP",    pos: "DEF", head: 3, skin: 0, hair: 0, spd: 8,  pow: 12, ctl: 7,  tkl: 11, sta: 11, kpr: 4 },
    { name: "BOOM OP",  tag: "BOOM",    pos: "DEF", head: 0, skin: 3, hair: 0, spd: 8,  pow: 12, ctl: 7,  tkl: 11, sta: 11, kpr: 4 },
    { name: "CAMEO",    tag: "CAMEO",   pos: "MID", head: 5, skin: 0, hair: 2, spd: 10, pow: 11, ctl: 10, tkl: 7,  sta: 10, kpr: 3 },
    { name: "STUNT",    tag: "STUNT",   pos: "FWD", head: 6, skin: 1, hair: 0, spd: 11, pow: 12, ctl: 9,  tkl: 7,  sta: 10, kpr: 3 },
    { name: "AUTEUR",   tag: "AUTEUR",  pos: "FWD", head: 4, skin: 0, hair: 0, spd: 10, pow: 13, ctl: 10, tkl: 5,  sta: 9,  kpr: 3 }
  ],
  vat: [
    { name: "MISSING",  tag: "MISSING", pos: "GK",  head: 9, skin: 1, hair: 5, spd: 8,  pow: 9,  ctl: 8,  tkl: 7,  sta: 10, kpr: 10 },
    { name: "INPUT",    tag: "INPUT",   pos: "DEF", head: 0, skin: 0, hair: 1, spd: 10, pow: 9,  ctl: 9,  tkl: 9,  sta: 11, kpr: 4 },
    { name: "OUTPUT",   tag: "OUTPUT",  pos: "DEF", head: 0, skin: 2, hair: 0, spd: 10, pow: 9,  ctl: 9,  tkl: 9,  sta: 11, kpr: 4 },
    { name: "BROKER",   tag: "BROKER",  pos: "MID", head: 4, skin: 0, hair: 2, spd: 11, pow: 9,  ctl: 12, tkl: 7,  sta: 11, kpr: 3 },
    { name: "TRADER",   tag: "TRADER",  pos: "FWD", head: 1, skin: 3, hair: 0, spd: 11, pow: 10, ctl: 11, tkl: 6,  sta: 10, kpr: 3 },
    { name: "RECLAIM",  tag: "RECLAIM", pos: "FWD", head: 2, skin: 0, hair: 3, spd: 12, pow: 10, ctl: 11, tkl: 5,  sta: 10, kpr: 3 }
  ],
  hmrc: [
    { name: "ENQUIRY",  tag: "ENQUIRY", pos: "GK",  head: 8, skin: 0, hair: 4, spd: 9,  pow: 11, ctl: 10, tkl: 9,  sta: 12, kpr: 15 },
    { name: "PENALTY",  tag: "PENALTY", pos: "DEF", head: 3, skin: 2, hair: 0, spd: 11, pow: 12, ctl: 10, tkl: 14, sta: 13, kpr: 5 },
    { name: "NOTICE",   tag: "NOTICE",  pos: "DEF", head: 0, skin: 0, hair: 0, spd: 11, pow: 11, ctl: 10, tkl: 14, sta: 13, kpr: 5 },
    { name: "NUDGE",    tag: "NUDGE",   pos: "MID", head: 5, skin: 1, hair: 4, spd: 12, pow: 11, ctl: 13, tkl: 11, sta: 13, kpr: 4 },
    { name: "DISCOVERY", tag: "DISCOVRY", pos: "FWD", head: 6, skin: 3, hair: 0, spd: 13, pow: 13, ctl: 12, tkl: 9, sta: 12, kpr: 3 },
    { name: "ASSESSOR", tag: "ASSESSOR", pos: "FWD", head: 1, skin: 0, hair: 1, spd: 13, pow: 13, ctl: 12, tkl: 9,  sta: 12, kpr: 3 }
  ]
};
