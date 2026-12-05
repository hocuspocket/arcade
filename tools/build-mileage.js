// Asset tool for cartridge 03, Mileage Allowance.
//
//   node tools/build-mileage.js
//
// Reads games/mileage/src/** and writes games/mileage/assets.js, which is
// generated and must never be hand edited. Every number the cartridge sees is
// an integer, in 24.8 where it is fractional, and every one of them is
// produced here from a source file.
//
// The tool is deterministic: the same sources produce a byte identical
// assets.js. Nothing in the output depends on the clock, the filesystem order
// or the machine. It fails loudly, with a named error and a non zero exit, and
// it never writes a partial file.
//
// It is also the single home of three things the game cannot be allowed to
// restate: the three charging rates, the mileage rates, and the per track
// count table transcribed from section 3 of the plan. A track source that
// disagrees with that table fails the build and names the track and the type.

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "games", "mileage", "src");
const OUT_JS = path.join(ROOT, "games", "mileage", "assets.js");
// The console's form of all this, and of the game, is written by tools/jsc from
// games/mileage (npm run jsc -- mileage).
const LOG = path.join(__dirname, "build-mileage.log");

/* ===== CONSTANTS ===== */

const ONE = 256;           // 24.8 unit
const TILE = 16;           // pixels per tile edge
const MAP_W = 64;
const MAP_H = 48;
const SEG = 4096;          // progress units per path segment
const MAX_TILES = 256;     // a tile id is one byte

const FLAG = {
  WALL: 1, FALL: 2, JUMP: 4, ROUGH: 8,
  SLICK: 16, HAZARD: 32, SPAWN: 64, CHECK: 128
};

// Money, in pence. These three rates live here and nowhere else. A track
// source never carries a money figure.
const RATES = {
  camera: 10000,
  gantry: 1250,
  zone: 1800,
  mileFirst: 45,
  mileAfter: 25,
  taperAt: 10000,
  lapMiles: 600,
  posBonus: [900, 600, 300, 0],
  bikUnit: 400,
  envelopePenalty: 4000,
  pickupMiles: 300
};

const PROP_TYPE = { camera: 0, gantry: 1, zone: 2 };

// Transcribed from the tracks table in section 3 of the plan, which is the
// single source for every charging prop. In Grand Prix order.
const EXPECT = [
  { file: "desk.txt", cameras: 1, gantries: 1, zones: 0, laps: 3 },
  { file: "carpark.txt", cameras: 3, gantries: 1, zones: 1, laps: 3 },
  { file: "pubgarden.txt", cameras: 1, gantries: 1, zones: 0, laps: 3 },
  { file: "filing.txt", cameras: 1, gantries: 0, zones: 0, laps: 2 },
  { file: "kitchen.txt", cameras: 2, gantries: 0, zones: 1, laps: 3 },
  { file: "counter.txt", cameras: 2, gantries: 0, zones: 1, laps: 3 },
  { file: "spreadsheet.txt", cameras: 3, gantries: 1, zones: 0, laps: 3 },
  { file: "bath.txt", cameras: 1, gantries: 0, zones: 0, laps: 2 }
];

const EVENTS = EXPECT.length;
const RANK_PCT = { clean: 95, accepted: 80, enquiry: 50 };

// Budgets from ROADMAP section 4, in bytes. The tool exits non zero if a
// measured figure exceeds one.
const BUDGET = {
  staticData: 64 * 1024,
  assetsFlash: 2 * 1024 * 1024,
  heap: 1024 * 1024
};

/* ===== FAILURE ===== */

class BuildError extends Error {}

function fail(where, msg) {
  throw new BuildError(where + ": " + msg);
}

/* ===== HEX ===== */

const HEXB = [];
for (let i = 0; i < 256; i++) HEXB.push((i < 16 ? "0" : "") + i.toString(16));

function hex(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += HEXB[bytes[i] & 255];
  return s;
}

// Wrap a long hex string so assets.js diffs by line instead of by file.
function hexLines(bytes, indent) {
  const h = hex(bytes);
  if (h.length <= 96) return JSON.stringify(h);
  const parts = [];
  for (let i = 0; i < h.length; i += 96) parts.push(JSON.stringify(h.slice(i, i + 96)));
  return "\n" + indent + parts.join(" +\n" + indent);
}

function ints(arr) {
  return "[" + Array.prototype.join.call(arr, ",") + "]";
}

/* ===== COLOUR ===== */

function parseHexColour(where, key, s) {
  if (typeof s !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(s)) {
    fail(where, "colour " + key + " must be a six digit hex string, got " + JSON.stringify(s));
  }
  return [
    parseInt(s.slice(1, 3), 16),
    parseInt(s.slice(3, 5), 16),
    parseInt(s.slice(5, 7), 16)
  ];
}

/* ===== PALETTE ===== */

// The band layout is enforced here rather than trusted. Every entry is placed
// in its band in declaration order, a band that overflows is fatal, and the
// vehicle blocks are exactly twelve indices each so palBase is arithmetic.
function buildPalette(pal, vehicles) {
  const W = "palette";
  const rgb = new Uint8Array(768);
  const owner = new Array(256).fill(null);

  if (!pal.bands) fail(W, "no bands block");
  const bands = pal.bands;
  ["ui", "tiles", "vehicles", "props", "fx", "spare"].forEach(function (b) {
    const r = bands[b];
    if (!Array.isArray(r) || r.length !== 2 || !Number.isInteger(r[0]) || !Number.isInteger(r[1])) {
      fail(W, "band " + b + " must be a pair of integers");
    }
    if (r[0] > r[1] || r[0] < 0 || r[1] > 255) fail(W, "band " + b + " is out of range");
  });

  function place(band, group, key, colour) {
    const r = bands[band];
    let at = r[0];
    while (at <= r[1] && owner[at] !== null) at++;
    if (at > r[1]) {
      fail(W, "band " + band + " (" + r[0] + " to " + r[1] + ") is full, cannot place " + group + "." + key);
    }
    const c = parseHexColour(W, group + "." + key, colour);
    rgb[at * 3] = c[0];
    rgb[at * 3 + 1] = c[1];
    rgb[at * 3 + 2] = c[2];
    owner[at] = group + "." + key;
    return at;
  }

  // Index 0 is transparent in a blit and black in a fill. It is never assigned.
  owner[0] = "reserved.transparent";

  const out = { rgb: rgb, ui: {}, tiles: {}, props: {}, fx: {}, veh: [], owner: owner };

  ["ui", "tiles", "props", "fx"].forEach(function (group) {
    const block = pal[group];
    if (!block || typeof block !== "object") fail(W, "no " + group + " block");
    Object.keys(block).forEach(function (key) {
      out[group][key] = place(group === "ui" ? "ui" : group, group, key, block[key]);
    });
  });

  // Vehicles: fixed size blocks, in the same order as src/vehicles.js.
  const slots = pal.vehicleSlots;
  const keys = pal.vehicleKeys;
  if (!Number.isInteger(slots) || slots < 1) fail(W, "vehicleSlots must be a positive integer");
  if (!Array.isArray(keys) || keys.length !== slots) {
    fail(W, "vehicleKeys must list exactly " + slots + " keys, found " + (keys ? keys.length : 0));
  }
  const palVehNames = Object.keys(pal.vehicles || {});
  const srcVehNames = vehicles.map(function (v) { return v.key; });
  if (palVehNames.length !== srcVehNames.length) {
    fail(W, "palette declares " + palVehNames.length + " vehicles, src/vehicles.js declares " + srcVehNames.length);
  }
  for (let i = 0; i < srcVehNames.length; i++) {
    if (palVehNames[i] !== srcVehNames[i]) {
      fail(W, "vehicle order differs at position " + i + ": palette has " + palVehNames[i] + ", src/vehicles.js has " + srcVehNames[i]);
    }
  }

  const vBand = bands.vehicles;
  palVehNames.forEach(function (name, i) {
    const base = vBand[0] + i * slots;
    if (base + slots - 1 > vBand[1]) {
      fail(W, "vehicle " + name + " does not fit the vehicle band at base " + base);
    }
    const block = pal.vehicles[name];
    const got = Object.keys(block);
    if (got.length !== slots) {
      fail(W, "vehicle " + name + " has " + got.length + " colours, expected exactly " + slots);
    }
    const map = {};
    keys.forEach(function (k, j) {
      if (!Object.prototype.hasOwnProperty.call(block, k)) {
        fail(W, "vehicle " + name + " is missing colour key " + k);
      }
      const at = base + j;
      const c = parseHexColour(W, name + "." + k, block[k]);
      rgb[at * 3] = c[0];
      rgb[at * 3 + 1] = c[1];
      rgb[at * 3 + 2] = c[2];
      owner[at] = "vehicles." + name + "." + k;
      map[k] = at;
    });
    out.veh.push({ key: name, base: base, map: map });
  });

  if (out.ui.ink === undefined) fail(W, "ui.ink is required, it is the baked sprite outline");
  return out;
}

/* ===== TILES ===== */

// A tile is 16 by 16 indices plus four attribute bytes. Identical definitions
// collapse to one id, so a surface shared by three tracks costs 256 bytes once.
// The attribute bytes are [latKeep, fwdKeep, flags, aux]: the source says how
// grippy a surface is and the tool emits the multiplier the physics applies,
// so the cartridge multiplies and never converts.
function buildTiles(defs, pal) {
  const W = "tiles";
  if (!Array.isArray(defs) || defs.length === 0) fail(W, "src/tiles.js must export a non empty array");

  const pix = [];
  const attrs = [];
  const byKey = {};
  const seen = {};

  function colourOf(where, name) {
    if (name === ".") return 0;
    if (!Object.prototype.hasOwnProperty.call(pal.tiles, name)) {
      fail(W, where + " names colour " + JSON.stringify(name) + ", which is not in palette.tiles");
    }
    return pal.tiles[name];
  }

  function clampByte(v) { return v < 0 ? 0 : (v > 255 ? 255 : v); }

  defs.forEach(function (def, i) {
    const where = "tile " + (def && def.key ? def.key : "at index " + i);
    if (!def || typeof def.key !== "string" || def.key === "") fail(W, "tile at index " + i + " has no key");
    if (byKey[def.key] !== undefined) fail(W, "duplicate tile key " + def.key);

    for (const f of ["grip", "drag"]) {
      if (!Number.isInteger(def[f]) || def[f] < 0 || def[f] > 255) {
        fail(W, where + " needs an integer " + f + " from 0 to 255, got " + JSON.stringify(def[f]));
      }
    }

    let flags = 0;
    const names = def.flags || [];
    if (!Array.isArray(names)) fail(W, where + " flags must be an array");
    names.forEach(function (n) {
      if (!Object.prototype.hasOwnProperty.call(FLAG, n)) {
        fail(W, where + " has unknown flag " + JSON.stringify(n) + ", expected one of " + Object.keys(FLAG).join(", "));
      }
      flags |= FLAG[n];
    });
    if ((flags & FLAG.CHECK) && (flags & FLAG.HAZARD)) {
      fail(W, where + " is both CHECK and HAZARD. A checkpoint index and a hazard id cannot share the aux byte");
    }
    const aux = def.aux === undefined ? 0 : def.aux;
    if (!Number.isInteger(aux) || aux < 0 || aux > 255) fail(W, where + " aux must be a byte");
    if ((flags & FLAG.HAZARD) && aux === 0) fail(W, where + " is HAZARD so it needs a non zero aux hazard id");
    if (!(flags & FLAG.HAZARD) && aux !== 0) fail(W, where + " sets aux but is not HAZARD");

    // Pixels: a flat fill with an optional one pixel border, or a drawn grid.
    const px = new Uint8Array(TILE * TILE);
    const hasFill = def.fill !== undefined;
    const hasRows = def.rows !== undefined;
    if (hasFill === hasRows) fail(W, where + " needs exactly one of fill or rows");

    if (hasFill) {
      px.fill(colourOf(where + " fill", def.fill));
      if (def.border !== undefined) {
        const b = colourOf(where + " border", def.border);
        for (let x = 0; x < TILE; x++) { px[x] = b; px[(TILE - 1) * TILE + x] = b; }
        for (let y = 0; y < TILE; y++) { px[y * TILE] = b; px[y * TILE + TILE - 1] = b; }
      }
    } else {
      const chars = def.chars;
      if (!chars || typeof chars !== "object") fail(W, where + " has rows but no chars map");
      if (!Array.isArray(def.rows) || def.rows.length !== TILE) {
        fail(W, where + " needs exactly " + TILE + " rows, got " + (Array.isArray(def.rows) ? def.rows.length : "none"));
      }
      def.rows.forEach(function (row, y) {
        if (typeof row !== "string" || row.length !== TILE) {
          fail(W, where + " row " + y + " must be " + TILE + " characters, got " + (typeof row === "string" ? row.length : "none"));
        }
        for (let x = 0; x < TILE; x++) {
          const ch = row.charAt(x);
          if (ch === ".") continue;
          if (!Object.prototype.hasOwnProperty.call(chars, ch)) {
            fail(W, where + " row " + y + " column " + x + " uses character " + JSON.stringify(ch) + ", which is not in its chars map");
          }
          px[y * TILE + x] = colourOf(where + " character " + ch, chars[ch]);
        }
      });
    }

    const attr = [clampByte(256 - def.grip), clampByte(256 - def.drag), flags, aux];
    const sig = hex(px) + ":" + attr.join(",");
    if (seen[sig] !== undefined) {
      byKey[def.key] = seen[sig];
      return;
    }
    if (pix.length >= MAX_TILES) fail(W, "the atlas is full at " + MAX_TILES + " tile ids");
    const id = pix.length;
    pix.push(px);
    attrs.push(attr);
    seen[sig] = id;
    byKey[def.key] = id;
  });

  const flat = new Uint8Array(pix.length * TILE * TILE);
  pix.forEach(function (p, i) { flat.set(p, i * TILE * TILE); });
  const attrTable = new Uint8Array(MAX_TILES * 4);
  attrs.forEach(function (a, i) { attrTable.set(a, i * 4); });

  return { count: pix.length, pix: flat, attr: attrTable, byKey: byKey, attrs: attrs };
}

/* ===== MONEY ===== */

// Every figure below is in pence and every one of them is derived, so a change
// to the tracks table moves the rank thresholds and nothing has to be retyped.
const GP = (function () {
  let laps = 0, cam = 0, gan = 0, zon = 0;
  EXPECT.forEach(function (t) {
    laps += t.laps;
    cam += t.cameras * t.laps;
    gan += t.gantries * t.laps;
    zon += t.zones * t.laps;
  });
  return {
    events: EVENTS,
    totalLaps: laps,
    cameraPasses: cam,
    gantryPasses: gan,
    zonePasses: zon,
    flawlessMiles: laps * RATES.lapMiles + EVENTS * RATES.posBonus[0],
    cameraTotal: cam * RATES.camera,
    gantryTotal: gan * RATES.gantry,
    zoneTotal: zon * RATES.zone,
    maxDeduction: cam * RATES.camera + gan * RATES.gantry + zon * RATES.zone
  };
})();

// The claim. rate 0 is the tapered car rate, 45p on the first 10,000 cumulative
// miles and 25p after. A non zero rate is a flat approved rate with no step,
// which is the real position for a motorcycle and a bicycle.
function claimOf(miles, rate) {
  if (rate > 0) return miles * rate;
  if (miles <= RATES.taperAt) return miles * RATES.mileFirst;
  return RATES.taperAt * RATES.mileFirst + (miles - RATES.taperAt) * RATES.mileAfter;
}

// The benefit in kind charge over a whole championship. The van pays a cash
// amount per event because the van benefit is an amount and not a band.
function chargeOf(v, events) {
  if (v.flat > 0) return v.flat * events;
  return v.band * RATES.bikUnit * events;
}

/* ===== VEHICLES ===== */

function buildVehicles(defs, pal) {
  const W = "vehicles";
  if (!Array.isArray(defs) || defs.length === 0) fail(W, "src/vehicles.js must export a non empty array");

  const intFields = ["top", "accel", "brake", "turn", "latKeep", "mass", "colW", "colH",
    "band", "flat", "rate", "pool", "exempt", "rival"];
  const barFields = ["top", "accel", "grip", "turn", "mass"];
  const seen = {};
  const out = [];

  defs.forEach(function (v, i) {
    const where = "vehicle " + (v && v.key ? v.key : "at index " + i);
    if (!v || typeof v.key !== "string" || v.key === "") fail(W, "vehicle at index " + i + " has no key");
    if (seen[v.key]) fail(W, "duplicate vehicle key " + v.key);
    seen[v.key] = true;

    ["name", "taxRef", "chargeLine"].forEach(function (f) {
      if (typeof v[f] !== "string" || v[f] === "") fail(W, where + " needs a " + f + " string");
      if (v[f].length > 53) fail(W, where + " " + f + " is " + v[f].length + " characters, the screen fits 53");
      if (/[%#]/.test(v[f])) fail(W, where + " " + f + " uses a character the shared font has no glyph for");
      if (v[f] !== v[f].toUpperCase()) fail(W, where + " " + f + " must be upper case, the font has no lower case");
    });

    intFields.forEach(function (f) {
      if (!Number.isInteger(v[f])) fail(W, where + " field " + f + " must be an integer, got " + JSON.stringify(v[f]));
      if (v[f] < 0) fail(W, where + " field " + f + " must not be negative");
    });
    if (v.mass < 1 || v.mass > 10) fail(W, where + " mass must be 1 to 10");
    if (v.latKeep > 255) fail(W, where + " latKeep must fit a byte");
    if (v.exempt > 3) fail(W, where + " exempt is a two bit field: 1 is ULEZ, 2 is the congestion charge");
    if (v.band > 0 && v.flat > 0) fail(W, where + " cannot carry both a benefit in kind band and a flat charge");
    if (v.rate > 0 && (v.band > 0 || v.flat > 0)) {
      fail(W, where + " claims a flat approved rate, so it cannot also carry a benefit charge");
    }
    if (!v.bars) fail(W, where + " has no bars block");
    barFields.forEach(function (f) {
      if (!Number.isInteger(v.bars[f]) || v.bars[f] < 1 || v.bars[f] > 10) {
        fail(W, where + " bar " + f + " must be an integer from 1 to 10");
      }
    });

    const palBase = pal.veh[i].base;
    const events = GP.events;
    const claim = claimOf(GP.flawlessMiles, v.rate);
    const charge = chargeOf(v, events);
    const gantries = (v.exempt & 1) ? 0 : GP.gantryTotal;
    const net = claim - charge - gantries;
    if (net <= 0) fail(W, where + " has a flawless net of " + net + "p, which cannot be graded");

    function pct(p) {
      const n = net * p;
      if (n % 100 !== 0) {
        // Keep it exact where the plan's table is exact and floor otherwise,
        // so a threshold never rounds up past a reachable net.
        return Math.floor(n / 100);
      }
      return n / 100;
    }

    out.push({
      key: v.key, name: v.name, taxRef: v.taxRef, chargeLine: v.chargeLine,
      rival: v.rival, palBase: palBase,
      bars: [v.bars.top, v.bars.accel, v.bars.grip, v.bars.turn, v.bars.mass],
      top: v.top, accel: v.accel, brake: v.brake, turn: v.turn, latKeep: v.latKeep,
      mass: v.mass, invMass: Math.floor(2048 / v.mass), colW: v.colW, colH: v.colH,
      band: v.band, flat: v.flat, rate: v.rate, pool: v.pool, exempt: v.exempt,
      flawlessNet: net,
      rankClean: pct(RANK_PCT.clean),
      rankAccepted: pct(RANK_PCT.accepted),
      rankEnquiry: pct(RANK_PCT.enquiry)
    });
  });

  const players = out.filter(function (v) { return v.rival === 0; });
  if (players.length !== 7) fail(W, "expected 7 player vehicles, found " + players.length);
  return out;
}

/* ===== EMIT ===== */

// assets.js decodes its own hex at load, so game.js sees typed arrays with no
// init step and reaches them by the bare global name. It names no browser
// object, and the module.exports tail lets the node tools require it.
const PREAMBLE = [
  "// GENERATED FILE. DO NOT EDIT.",
  "// Produced by tools/build-mileage.js from games/mileage/src.",
  "// Every number here is an integer, in 24.8 where it is fractional. Edit the",
  "// sources and run the tool; a hand edit is overwritten and cannot be reviewed.",
  "",
  "var MILEAGE_ASSETS = (function () {",
  "  \"use strict\";",
  "  var D = new Uint8Array(128);",
  "  for (var i = 0; i < 10; i++) D[48 + i] = i;",
  "  for (var j = 0; j < 6; j++) D[97 + j] = 10 + j;",
  "  function U8(s) {",
  "    var n = s.length >> 1, a = new Uint8Array(n), p = 0, k = 0;",
  "    for (; k < n; k++) { a[k] = (D[s.charCodeAt(p)] << 4) | D[s.charCodeAt(p + 1)]; p += 2; }",
  "    return a;",
  "  }",
  "  function I32(a) { return Int32Array.from(a); }",
  "  function U16(a) { return Uint16Array.from(a); }",
  "  return {"
];

const POSTAMBLE = [
  "  };",
  "})();",
  "if (typeof module !== \"undefined\" && module.exports) module.exports = MILEAGE_ASSETS;",
  ""
];

function objLit(o) {
  return "{" + Object.keys(o).map(function (k) {
    const v = o[k];
    if (typeof v === "string") return k + ":" + JSON.stringify(v);
    if (Array.isArray(v)) return k + ":" + ints(v);
    return k + ":" + v;
  }).join(",") + "}";
}

function emit(pal, tiles, vehicles, tracks, sprites) {
  const L = [];
  L.push("    SEG: " + SEG + ",");
  L.push("    ONE: " + ONE + ",");
  L.push("    palette: U8(" + hexLines(pal.rgb, "      ") + "),");
  L.push("    ui: " + objLit(pal.ui) + ",");

  L.push("    tiles: {");
  L.push("      count: " + tiles.count + ",");
  L.push("      FLAG: " + objLit(FLAG) + ",");
  L.push("      attr: U8(" + hexLines(tiles.attr, "        ") + "),");
  L.push("      pix: U8(" + hexLines(tiles.pix, "        ") + ")");
  L.push("    },");

  L.push("    rates: {" + Object.keys(RATES).map(function (k) {
    return k + ":" + (Array.isArray(RATES[k]) ? ints(RATES[k]) : RATES[k]);
  }).join(",") + "},");
  L.push("    gp: " + objLit(GP) + ",");

  L.push("    vehicles: [");
  vehicles.forEach(function (v, i) {
    L.push("      " + objLit(v) + (i === vehicles.length - 1 ? "" : ","));
  });
  L.push("    ],");

  L.push("    tracks: [");
  tracks.forEach(function (t, i) {
    const tail = i === tracks.length - 1 ? "" : ",";
    L.push("      {");
    L.push("        key:" + JSON.stringify(t.key) + ", name:" + JSON.stringify(t.name) + ",");
    L.push("        date:" + JSON.stringify(t.date) + ", event:" + JSON.stringify(t.event) + ",");
    L.push("        surface:" + JSON.stringify(t.surface) + ", laps:" + t.laps + ",");
    L.push("        w:" + t.w + ", h:" + t.h + ", pathLen:" + t.pathLen + ",");
    L.push("        map: U8(" + hexLines(t.map, "          ") + "),");
    L.push("        path: I32(" + ints(t.path) + "),");
    L.push("        segHead: U8(" + JSON.stringify(hex(t.segHead)) + "),");
    L.push("        segLen: I32(" + ints(t.segLen) + "),");
    L.push("        segRecip: I32(" + ints(t.segRecip) + "),");
    L.push("        checkCount:" + t.checkCount + ",");
    L.push("        checkTiles: U16(" + ints(t.checkTiles) + "),");
    L.push("        checkIndex: U8(" + JSON.stringify(hex(t.checkIndex)) + "),");
    L.push("        checkProg: I32(" + ints(t.checkProg) + "),");
    L.push("        spawnTiles: U16(" + ints(t.spawnTiles) + "),");
    L.push("        spawn: I32(" + ints(t.spawn) + "),");
    L.push("        props: [" + t.props.map(objLit).join(",") + "]");
    L.push("      }" + tail);
  });
  L.push("    ],");

  L.push("    sprites: {");
  L.push("      veh: [");
  sprites.veh.forEach(function (set, i) {
    L.push("        [" + set.map(sprLit).join(",") + "]" + (i === sprites.veh.length - 1 ? "" : ","));
  });
  L.push("      ],");
  L.push("      shadow: " + (sprites.shadow ? sprLit(sprites.shadow) : "null") + ",");
  L.push("      pickups: {" + Object.keys(sprites.pickups).map(function (k) {
    return k + ":" + sprLit(sprites.pickups[k]);
  }).join(",") + "},");
  L.push("      props: {" + Object.keys(sprites.props).map(function (k) {
    return k + ":" + sprLit(sprites.props[k]);
  }).join(",") + "},");
  L.push("      particles: [" + sprites.particles.map(sprLit).join(",") + "]");
  L.push("    },");

  // The cartridge plays the stream only when this says there is one, so the
  // page never asks for a file that is not in the repo and the smoke test's
  // console error count stays honest.
  const musicFile = path.join(ROOT, "games", "mileage", "audio", "race.mp3");
  const meta = {
    name: "MILEAGE ALLOWANCE",
    tracks: tracks.length,
    vehicles: vehicles.length,
    tileCount: tiles.count
  };
  L.push("    meta: {" + Object.keys(meta).map(function (k) {
    return k + ":" + (typeof meta[k] === "string" ? JSON.stringify(meta[k]) : meta[k]);
  }).join(",") + ",music:" + (fs.existsSync(musicFile) ? JSON.stringify("audio/race.mp3") : "null") + "}");

  return PREAMBLE.concat(L).concat(POSTAMBLE).join("\n");
}

function sprLit(s) {
  return "{w:" + s.w + ",h:" + s.h + ",ax:" + s.ax + ",ay:" + s.ay +
    ",data:U8(" + JSON.stringify(hex(s.data)) + ")}";
}

/* ===== TRACKS ===== */

// Track sources land in task 4. The count check is deliberately scoped to the
// sources that exist, so a milestone with one track authored builds clean and
// the eight row table still governs every track that is there.
function loadTracks(tiles, vehicles) {
  const dir = path.join(SRC, "tracks");
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter(function (f) { return f.endsWith(".txt"); }).sort();
  if (files.length === 0) return [];
  return files.map(function (f) {
    return parseTrack(f, fs.readFileSync(path.join(dir, f), "utf8"), tiles, vehicles);
  }).sort(function (a, b) { return a.order - b.order; });
}

// The eight row table in EXPECT is the single source for every charging prop.
// This is what turns that claim into a check. It is scoped to the sources that
// exist so an early milestone builds, and it is exhaustive over them, so a
// camera added to a track by accident fails the build and names the track and
// the type rather than quietly moving every rank threshold.
function checkTrackCounts(tracks) {
  const W = "tracks";
  tracks.forEach(function (t) {
    const want = EXPECT[t.order];
    const got = { cameras: 0, gantries: 0, zones: 0 };
    t.props.forEach(function (p) {
      if (p.type === PROP_TYPE.camera) got.cameras++;
      else if (p.type === PROP_TYPE.gantry) got.gantries++;
      else got.zones++;
    });
    ["cameras", "gantries", "zones"].forEach(function (k) {
      if (got[k] !== want[k]) {
        fail(W, t.file + " declares " + got[k] + " " + k.replace(/s$/, "") +
          " props, the tracks table requires " + want[k] +
          ". The table is the single source for every charging prop");
      }
    });
    if (t.laps !== want.laps) {
      fail(W, t.file + " declares " + t.laps + " laps, the tracks table requires " + want.laps);
    }
  });
}

// A track source is five blocks: the scalars, @legend, @map, @path and @props.
// The legend maps a character to a tile key in src/tiles.js and nothing else,
// so the physics of a surface is authored once and shared by every track that
// uses it. @props carries exactly the three charging types and none of them
// carries money: the rates live in RATES above and nowhere else.
function readBlocks(W, text) {
  const scalars = {};
  const blocks = { legend: [], map: [], path: [], props: [] };
  const BLOCK = { legend: 1, map: 1, path: 1, props: 1 };
  let current = null;

  text.split("\n").forEach(function (raw, n) {
    const line = raw.replace(/\r$/, "");
    const lineNo = n + 1;
    const trimmed = line.trim();
    if (trimmed === "") return;

    if (trimmed.charAt(0) === "@") {
      // The plan's example puts several scalars on one line, so honour that.
      const parts = trimmed.split("@").slice(1);
      parts.forEach(function (part, i) {
        const p = part.trim();
        const sp = p.indexOf(" ");
        const key = (sp === -1 ? p : p.slice(0, sp)).toLowerCase();
        const val = sp === -1 ? "" : p.slice(sp + 1).trim();
        if (BLOCK[key]) {
          if (parts.length > 1 && i !== parts.length - 1) {
            fail(W, "line " + lineNo + ": block @" + key + " must start its own line");
          }
          if (val !== "") fail(W, "line " + lineNo + ": @" + key + " takes no value on its own line");
          current = key;
          return;
        }
        if (!/^(name|date|event|laps|surface)$/.test(key)) {
          fail(W, "line " + lineNo + ": unknown directive @" + key);
        }
        if (scalars[key] !== undefined) fail(W, "line " + lineNo + ": @" + key + " is set twice");
        if (val === "") fail(W, "line " + lineNo + ": @" + key + " has no value");
        scalars[key] = val;
        current = null;
      });
      return;
    }

    if (current === null) fail(W, "line " + lineNo + ": content before any block, " + JSON.stringify(trimmed));
    blocks[current].push({ text: trimmed, line: lineNo });
  });

  ["name", "date", "event", "laps", "surface"].forEach(function (k) {
    if (scalars[k] === undefined) fail(W, "no @" + k);
  });
  Object.keys(blocks).forEach(function (k) {
    if (blocks[k].length === 0) fail(W, "block @" + k + " is empty");
  });
  return { scalars: scalars, blocks: blocks };
}

function parseLegend(W, lines, tiles) {
  const legend = {};
  lines.forEach(function (l) {
    const m = /^(\S)\s+(\S+)(\s.*)?$/.exec(l.text);
    if (!m) fail(W, "line " + l.line + ": a legend entry is a character, a tile key and an optional note, got " + JSON.stringify(l.text));
    const ch = m[1], key = m[2];
    if (legend[ch] !== undefined) fail(W, "line " + l.line + ": legend character " + JSON.stringify(ch) + " is defined twice");
    if (tiles.byKey[key] === undefined) {
      fail(W, "line " + l.line + ": legend character " + JSON.stringify(ch) + " names tile " + JSON.stringify(key) + ", which is not in src/tiles.js");
    }
    legend[ch] = tiles.byKey[key];
  });
  return legend;
}

function parseMap(W, lines, legend) {
  if (lines.length !== MAP_H) fail(W, "@map must be exactly " + MAP_H + " rows, got " + lines.length);
  const map = new Uint8Array(MAP_W * MAP_H);
  lines.forEach(function (l, y) {
    if (l.text.length !== MAP_W) {
      fail(W, "line " + l.line + ": map row " + y + " is " + l.text.length + " characters, every row must be exactly " + MAP_W);
    }
    for (let x = 0; x < MAP_W; x++) {
      const ch = l.text.charAt(x);
      if (legend[ch] === undefined) {
        fail(W, "line " + l.line + ": map row " + y + " column " + x + " uses character " + JSON.stringify(ch) + ", which is not in the legend");
      }
      map[y * MAP_W + x] = legend[ch];
    }
  });
  return map;
}

function parsePath(W, lines) {
  const pts = [];
  lines.forEach(function (l) {
    l.text.split(/\s+/).forEach(function (tok) {
      const m = /^(\d+),(\d+)$/.exec(tok);
      if (!m) fail(W, "line " + l.line + ": a waypoint is x,y in whole tiles, got " + JSON.stringify(tok));
      const x = parseInt(m[1], 10), y = parseInt(m[2], 10);
      if (x >= MAP_W || y >= MAP_H) fail(W, "line " + l.line + ": waypoint " + tok + " is off the map");
      pts.push([x, y]);
    });
  });
  if (pts.length < 8) fail(W, "@path needs at least 8 waypoints, got " + pts.length);
  return pts;
}

function parseProps(W, lines) {
  const props = [];
  lines.forEach(function (l) {
    const tok = l.text.split(/\s+/);
    const type = tok[0].toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(PROP_TYPE, type)) {
      fail(W, "line " + l.line + ": unknown prop type " + JSON.stringify(tok[0]) +
        ". @props carries exactly camera, gantry and zone");
    }
    if (/\b(cost|toll|charge|price|pence|fee)\b/i.test(l.text)) {
      fail(W, "line " + l.line + ": a prop line carries no money. The camera, gantry and zone rates live in tools/build-mileage.js and nowhere else");
    }
    const m = /^(\d+),(\d+)$/.exec(tok[1] || "");
    if (!m) fail(W, "line " + l.line + ": " + type + " needs a position as x,y in whole tiles");
    const x = parseInt(m[1], 10), y = parseInt(m[2], 10);
    if (x >= MAP_W || y >= MAP_H) fail(W, "line " + l.line + ": " + type + " at " + tok[1] + " is off the map");

    let speed = 0;
    if (type === "camera") {
      if (tok.length !== 4 || tok[2].toLowerCase() !== "speed") {
        fail(W, "line " + l.line + ": a camera is 'camera x,y speed N', got " + JSON.stringify(l.text));
      }
      if (!/^\d+$/.test(tok[3])) fail(W, "line " + l.line + ": camera speed must be a whole 24.8 number");
      speed = parseInt(tok[3], 10);
    } else if (tok.length !== 2) {
      fail(W, "line " + l.line + ": a " + type + " is '" + type + " x,y' and takes no other field");
    }
    props.push({ type: PROP_TYPE[type], x: x, y: y, speed: speed, line: l.line });
  });
  return props;
}

// Heading index to source grid and the flips that make it. Five grids cover
// one quadrant; a mirror across the page is the heading at 128 minus h, a
// mirror down the page is 256 minus h, and both together is h minus 128.
const HEADING_MAP = [
  [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [4, 0, 0],
  [3, 1, 0], [2, 1, 0], [1, 1, 0], [0, 1, 0],
  [1, 1, 1], [2, 1, 1], [3, 1, 1],
  [4, 0, 1], [3, 0, 1], [2, 0, 1], [1, 0, 1]
];

function gridToData(W, where, rows, box, resolve) {
  if (!Array.isArray(rows) || rows.length !== box) {
    fail(W, where + " needs exactly " + box + " rows, got " + (Array.isArray(rows) ? rows.length : "none"));
  }
  const data = new Uint8Array(box * box);
  rows.forEach(function (row, y) {
    if (typeof row !== "string" || row.length !== box) {
      fail(W, where + " row " + y + " must be " + box + " characters, got " + (typeof row === "string" ? row.length : "none"));
    }
    for (let x = 0; x < box; x++) {
      const ch = row.charAt(x);
      if (ch === ".") continue;
      if (y === 0 || x === 0 || y === box - 1 || x === box - 1) {
        fail(W, where + " draws on the border at row " + y + " column " + x +
          ". The tool bakes a one pixel outline and the box does not grow, so leave the border clear");
      }
      data[y * box + x] = resolve(where + " character " + JSON.stringify(ch), ch);
    }
  });
  return data;
}

// One pixel of ink around everything opaque, baked here so nothing does an
// outline pass at runtime.
function bakeOutline(data, w, h, ink) {
  const out = Uint8Array.from(data);
  const on = function (x, y) { return x >= 0 && y >= 0 && x < w && y < h && data[y * w + x] !== 0; };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (on(x, y)) continue;
      if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) out[y * w + x] = ink;
    }
  }
  return out;
}

function flipData(data, w, h, fx, fy) {
  if (!fx && !fy) return Uint8Array.from(data);
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      out[(fy ? h - 1 - y : y) * w + (fx ? w - 1 - x : x)] = data[y * w + x];
    }
  }
  return out;
}

function buildSprites(src, pal, vehicles) {
  const W = "sprites";
  const box = src.box || 16;
  const ink = pal.ui.ink;

  // Colours named as group.name, so one grid can reach any band.
  function named(where, chars) {
    return function (ctx, ch) {
      const spec = chars[ch];
      if (spec === undefined) fail(W, ctx + " is not in the chars map of " + where);
      const dot = spec.indexOf(".");
      const group = dot === -1 ? "tiles" : spec.slice(0, dot);
      const key = dot === -1 ? spec : spec.slice(dot + 1);
      if (!pal[group] || pal[group][key] === undefined) {
        fail(W, ctx + " names colour " + JSON.stringify(spec) + ", which is not in the palette");
      }
      return pal[group][key];
    };
  }

  // A sprite may declare its own box. Particles are 8 by 8 because a skid mark
  // the size of a car would cover the track it is drawn on.
  function single(key, def) {
    if (!def) return null;
    const b = def.box === undefined ? box : def.box;
    if (!Number.isInteger(b) || b < 4 || b > 32) fail(W, key + " has a box of " + def.box + ", expected 4 to 32");
    const data = gridToData(W, key, def.rows, b, named(key, def.chars || {}));
    return {
      w: b, h: b,
      ax: def.ax === undefined ? b >> 1 : def.ax,
      ay: def.ay === undefined ? b >> 1 : def.ay,
      data: bakeOutline(data, b, b, ink)
    };
  }

  // Vehicles: resolve each shared shape through that vehicle's own twelve
  // colours, bake the outline once, then flip into all sixteen headings. The
  // anchor is the centre of the box for every heading, so a flip cannot move it.
  const veh = vehicles.map(function (v, i) {
    const shapeName = src.of[v.key];
    if (!shapeName) fail(W, "vehicle " + v.key + " has no entry in the shape map");
    const shape = src.shapes[shapeName];
    if (!shape) fail(W, "vehicle " + v.key + " uses shape " + JSON.stringify(shapeName) + ", which is not defined");
    if (!Array.isArray(shape) || shape.length !== 5) {
      fail(W, "shape " + shapeName + " needs exactly 5 source headings, got " + (Array.isArray(shape) ? shape.length : "none"));
    }
    const map = pal.veh[i].map;
    const resolve = function (ctx, ch) {
      if (map[ch] === undefined) {
        fail(W, ctx + " in shape " + shapeName + " is not one of the twelve vehicle colour keys");
      }
      return map[ch];
    };
    const sources = shape.map(function (rows, k) {
      return bakeOutline(gridToData(W, shapeName + " heading " + (k * 16), rows, box, resolve), box, box, ink);
    });
    return HEADING_MAP.map(function (m) {
      return { w: box, h: box, ax: box >> 1, ay: box >> 1, data: flipData(sources[m[0]], box, box, m[1], m[2]) };
    });
  });

  const pickups = {}, props = {};
  Object.keys(src.pickups || {}).sort().forEach(function (k) { pickups[k] = single("pickup " + k, src.pickups[k]); });
  Object.keys(src.props || {}).sort().forEach(function (k) { props[k] = single("prop " + k, src.props[k]); });
  const particles = (src.particles || []).map(function (p, i) { return single("particle " + i, p); });

  return { veh: veh, shadow: single("shadow", src.shadow), pickups: pickups, props: props, particles: particles };
}

function parseTrack(file, text, tiles, vehicles) {
  const W = "track " + file;
  let order = -1;
  EXPECT.forEach(function (e, i) { if (e.file === file) order = i; });
  if (order < 0) {
    fail(W, "is not in the tracks table. The eight sources are " + EXPECT.map(function (e) { return e.file; }).join(", "));
  }

  const read = readBlocks(W, text);
  // These four are drawn straight to the screen with the shared 5x7 font,
  // which is upper case and has no percent or hash glyph.
  ["name", "date", "event", "surface"].forEach(function (k) {
    const v = read.scalars[k];
    if (v !== v.toUpperCase()) fail(W, "@" + k + " must be upper case, the shared font has no lower case");
    if (/[%#]/.test(v)) fail(W, "@" + k + " uses a character the shared font has no glyph for");
    if (v.length > 53) fail(W, "@" + k + " is " + v.length + " characters, the screen fits 53");
  });
  if (!/^\d+$/.test(read.scalars.laps)) fail(W, "@laps must be a whole number, got " + JSON.stringify(read.scalars.laps));
  const laps = parseInt(read.scalars.laps, 10);

  const legend = parseLegend(W, read.blocks.legend, tiles);
  const map = parseMap(W, read.blocks.map, legend);
  const pts = parsePath(W, read.blocks.path);
  const props = parseProps(W, read.blocks.props);

  function flagsAt(tx, ty) { return tiles.attrs[map[ty * MAP_W + tx]][2]; }

  // Waypoints sit on something a car can drive on, and the loop closes.
  // A gap on the racing line is allowed, but only if the line runs onto a ramp
  // first. A hole you cannot be launched over is an authoring mistake, not a
  // hazard, and this is the one place the difference can be checked.
  function rampBefore(i) {
    for (let k = 1; k <= 3; k++) {
      const q = pts[(i - k + pts.length) % pts.length];
      if (flagsAt(q[0], q[1]) & FLAG.JUMP) return true;
    }
    return false;
  }

  pts.forEach(function (p, i) {
    const f = flagsAt(p[0], p[1]);
    if (f & FLAG.WALL) fail(W, "waypoint " + i + " at " + p[0] + "," + p[1] + " sits on a WALL tile");
    if ((f & FLAG.FALL) && !rampBefore(i)) {
      fail(W, "waypoint " + i + " at " + p[0] + "," + p[1] +
        " sits on a FALL tile with no ramp on the three waypoints before it, so the racing line runs into a hole nothing can clear");
    }
    const q = pts[(i + 1) % pts.length];
    const d = Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
    if (d > 4) {
      const how = i === pts.length - 1 ? "the path does not close: the last waypoint" : "waypoint " + i;
      fail(W, how + " at " + p[0] + "," + p[1] + " is " + d + " tiles from " + q[0] + "," + q[1] + ", the limit is 4");
    }
  });

  // Segments, in world pixels for the geometry and 24.8 for the cartridge.
  const world = pts.map(function (p) { return [p[0] * TILE + (TILE >> 1), p[1] * TILE + (TILE >> 1)]; });
  const seg = [];
  world.forEach(function (a, i) {
    const b = world[(i + 1) % world.length];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const lenPx = Math.hypot(dx, dy);
    if (lenPx === 0) fail(W, "waypoints " + i + " and " + ((i + 1) % world.length) + " are the same tile, so the segment has no length");
    const len24 = Math.round(lenPx * ONE);
    seg.push({
      lenPx: lenPx,
      len: len24,
      head: ((Math.round(Math.atan2(dy, dx) * 256 / (Math.PI * 2)) % 256) + 256) % 256,
      recip: Math.floor((SEG * 65536) / len24)
    });
  });
  if (seg.length > 256) fail(W, "a track holds at most 256 path segments, got " + seg.length);

  // Checkpoints: connected bands of CHECK tiles, numbered in path order.
  const groups = groupChecks(map, tiles);
  const visits = walkPath(world, seg);
  const cpOf = new Array(groups.count).fill(-1);
  const cpProg = [];
  visits.forEach(function (v) {
    const g = groups.group[v.packed];
    if (g < 0 || cpOf[g] !== -1) return;
    cpOf[g] = cpProg.length;
    cpProg.push(v.seg * SEG + Math.min(SEG - 1, Math.floor(v.t * SEG)));
  });
  /* The cartridge reads whether the line is crossed forward from the car's
     velocity against the heading of path segment 0, so band zero has to lie
     on that segment. Every track puts the line at the path's start; this
     keeps the next one honest. */
  if (cpProg.length && cpProg[0] >= SEG) {
    fail(W, "checkpoint zero must lie on the first path segment, it is at progress " + cpProg[0] +
      " and the segment ends at " + SEG);
  }
  if (cpProg.length < 4) {
    fail(W, "needs at least four checkpoints on the path, the path crosses " + cpProg.length);
  }
  for (let g = 0; g < groups.count; g++) {
    if (cpOf[g] === -1) fail(W, "a band of CHECK tiles is never crossed by the path, so it can never be a checkpoint");
  }

  // Every gap the racing line crosses has to be clearable. The waypoint rule
  // above already refuses a hole with no ramp in front of it; this refuses one
  // that is simply too wide, which is the failure a ramp cannot rescue.
  (function () {
    let runStart = -1;
    const pointAt = function (v) {
      const a = world[v.seg], b = world[(v.seg + 1) % world.length];
      return [a[0] + (b[0] - a[0]) * v.t, a[1] + (b[1] - a[1]) * v.t];
    };
    for (let i = 0; i < visits.length; i++) {
      const falls = (tiles.attrs[map[visits[i].packed]][2] & FLAG.FALL) !== 0;
      if (falls && runStart === -1) runStart = i;
      if (!falls && runStart !== -1) {
        const from = pointAt(visits[Math.max(0, runStart - 1)]);
        const to = pointAt(visits[i]);
        const span = Math.hypot(to[0] - from[0], to[1] - from[1]);
        if (span > JUMP_SPAN) {
          fail(W, "the racing line crosses a gap " + Math.round(span) +
            " pixels wide near tile " + (visits[runStart].packed % MAP_W) + "," +
            Math.floor(visits[runStart].packed / MAP_W) + ". A launched car clears " +
            JUMP_SPAN + ", so nothing could finish a lap");
        }
        runStart = -1;
      }
    }
  })();

  const checkTiles = [], checkIndex = [], spawnTiles = [];
  for (let at = 0; at < MAP_W * MAP_H; at++) {
    const f = tiles.attrs[map[at]][2];
    if (f & FLAG.CHECK) { checkTiles.push(at); checkIndex.push(cpOf[groups.group[at]]); }
    if (f & FLAG.SPAWN) spawnTiles.push(at);
  }
  if (spawnTiles.length === 0) fail(W, "has no SPAWN tile, so no pickup can ever appear");

  // Props. A camera and a gantry are passed every lap, so both must sit on the
  // racing line and the tool gives each the progress value the cartridge fires
  // on. A zone is the shortcut and not the route, so it must sit off the line.
  let minTop = Infinity, maxTop = 0;
  vehicles.forEach(function (v) {
    if (v.rival) return;
    if (v.top < minTop) minTop = v.top;
    if (v.top > maxTop) maxTop = v.top;
  });
  props.forEach(function (p) {
    const c = centreOf(p.x, p.y);
    const near = nearestOnPath(world, c[0] / ONE, c[1] / ONE);
    const name = Object.keys(PROP_TYPE)[p.type];
    if (p.type === PROP_TYPE.zone) {
      if (near.dist < ZONE_FAR * TILE) {
        fail(W, "line " + p.line + ": the zone at " + p.x + "," + p.y + " is " +
          Math.round(near.dist) + " pixels from the racing line. A congestion zone is the shortcut, not the route, so it must be at least " + (ZONE_FAR * TILE) + " away");
      }
      p.prog = 0;
      p.r = ZONE_R;
    } else {
      if (near.dist > PROP_NEAR * TILE) {
        fail(W, "line " + p.line + ": the " + name + " at " + p.x + "," + p.y + " is " +
          Math.round(near.dist) + " pixels from the racing line, the limit is " + (PROP_NEAR * TILE) + ". It is charged every lap, so it has to be on the line");
      }
      p.prog = near.seg * SEG + Math.min(SEG - 1, Math.floor(near.t * SEG));
      p.r = 0;
    }
    if (p.type === PROP_TYPE.camera) {
      if (p.speed <= minTop) {
        fail(W, "line " + p.line + ": camera threshold " + p.speed + " is at or below the slowest vehicle's top speed of " +
          minTop + ", so every vehicle would trip it. The bicycle is meant never to reach a camera threshold");
      }
      if (p.speed > maxTop) {
        fail(W, "line " + p.line + ": camera threshold " + p.speed + " is above the fastest vehicle's top speed of " +
          maxTop + ", so nothing could ever trip it");
      }
    }
    delete p.line;
  });

  // No hard stop on the racing line. A pothole you cannot avoid is not a hazard,
  // it is a lap timer, and the AI meets it head on every lap.
  for (let ty = 0; ty < MAP_H; ty++) {
    for (let tx = 0; tx < MAP_W; tx++) {
      const id = map[ty * MAP_W + tx];
      const flags = tiles.attrs[id][2], aux = tiles.attrs[id][3];
      if (!(flags & FLAG.HAZARD) || !HARD_STOP[aux]) continue;
      const c = centreOf(tx, ty);
      const near = nearestOnPath(world, c[0] / ONE, c[1] / ONE);
      if (near.dist <= (HAZARD_CLEAR + 1) * TILE - (TILE >> 1)) {
        fail(W, "a hard stop hazard (" + HARD_STOP[aux] + ") sits at " + tx + "," + ty +
          ", " + Math.round(near.dist) + " pixels from the racing line. Every car meets it every lap, " +
          "which is a toll and not a decision. Move it at least " + (HAZARD_CLEAR + 1) +
          " tiles off the line, or make it a surface that costs grip or speed instead");
      }
    }
  }

  // The starting grid, two rows of two behind the first checkpoint, facing
  // along the first segment.
  const a0 = seg[0].head * Math.PI * 2 / 256;
  const dirX = Math.cos(a0), dirY = Math.sin(a0);
  const spawn = [];
  [[20, -13], [20, 13], [38, -13], [38, 13]].forEach(function (o) {
    const x = world[0][0] - dirX * o[0] - dirY * o[1];
    const y = world[0][1] - dirY * o[0] + dirX * o[1];
    spawn.push(Math.round(x * ONE), Math.round(y * ONE), seg[0].head * ONE);
  });

  const path = [];
  world.forEach(function (p) { path.push(p[0] * ONE, p[1] * ONE); });

  return {
    file: file, order: order, key: file.replace(/\.txt$/, ""),
    name: read.scalars.name, date: read.scalars.date,
    event: read.scalars.event, surface: read.scalars.surface,
    laps: laps, w: MAP_W, h: MAP_H, map: map,
    path: path,
    segHead: Uint8Array.from(seg.map(function (s) { return s.head; })),
    segLen: seg.map(function (s) { return s.len; }),
    segRecip: seg.map(function (s) { return s.recip; }),
    pathLen: seg.length * SEG,
    checkTiles: checkTiles, checkIndex: checkIndex, checkProg: cpProg, checkCount: cpProg.length,
    spawnTiles: spawnTiles, spawn: spawn, props: props
  };
}

/* ===== TRACK GEOMETRY ===== */

const ZONE_R = 2;            // a congestion zone fires within this many tiles
const PROP_NEAR = 2;         // a camera or gantry must sit this close to the path
const ZONE_FAR = 3;          // a zone must sit at least this far from the path

// How far a launched car actually travels, in whole pixels. The cartridge works
// the span out from the car's speed so every vehicle clears the same distance,
// and this is that number. A gap on the racing line wider than this is not a
// hazard, it is a track nobody can finish, so the tool measures every gap the
// path crosses and refuses one that cannot be cleared. Keep it in step with the
// launch model in game.js; worker-3 owns the figure, the tool owns the check.
const JUMP_SPAN = 88;

// Hazard ids that stop a car dead rather than slow it or turn it. A surface
// that costs you grip or speed belongs on the racing line, because deciding how
// to take it is the game. A hard stop does not: every car meets it every lap
// and there is no decision, only a toll. So the tool keeps them off the line,
// the same rule and for the same reason as the gaps.
const HARD_STOP = { 1: "a pothole or a broken cell" };
const HAZARD_CLEAR = 1;      // whole tiles a hard stop must keep from the line

function centreOf(tx, ty) {
  return [(tx * TILE + (TILE >> 1)) * ONE, (ty * TILE + (TILE >> 1)) * ONE];
}

// Shortest distance in whole pixels from a point to a segment, and how far
// along that segment the nearest point lies.
function projectOn(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const len2 = vx * vx + vy * vy;
  let t = len2 === 0 ? 0 : ((px - ax) * vx + (py - ay) * vy) / len2;
  if (t < 0) t = 0;
  if (t > 1) t = 1;
  const nx = ax + vx * t, ny = ay + vy * t;
  return { dist: Math.hypot(px - nx, py - ny), t: t };
}

function nearestOnPath(world, px, py) {
  let best = { dist: Infinity, seg: 0, t: 0 };
  for (let i = 0; i < world.length; i++) {
    const a = world[i], b = world[(i + 1) % world.length];
    const r = projectOn(px, py, a[0], a[1], b[0], b[1]);
    if (r.dist < best.dist) best = { dist: r.dist, seg: i, t: r.t };
  }
  return best;
}

// Walk the path a quarter tile at a time and list the tiles it crosses, in
// order, with the segment each crossing happened on. This is what numbers the
// checkpoints: path order is the only order that can be right.
function walkPath(world, seg) {
  const visits = [];
  let last = -1;
  for (let i = 0; i < world.length; i++) {
    const a = world[i], b = world[(i + 1) % world.length];
    const steps = Math.max(1, Math.ceil(seg[i].lenPx * 4 / TILE));
    for (let s = 0; s <= steps; s++) {
      const x = a[0] + (b[0] - a[0]) * s / steps;
      const y = a[1] + (b[1] - a[1]) * s / steps;
      const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
      const packed = ty * MAP_W + tx;
      if (packed !== last) {
        visits.push({ packed: packed, seg: i, t: s / steps });
        last = packed;
      }
    }
  }
  return visits;
}

// Four connected groups of CHECK tiles, so a checkpoint band right across the
// lane is one checkpoint and not five.
function groupChecks(map, tiles) {
  const group = new Int16Array(MAP_W * MAP_H).fill(-1);
  let n = 0;
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const at = y * MAP_W + x;
      if (group[at] !== -1) continue;
      if (!(tiles.attrs[map[at]][2] & FLAG.CHECK)) continue;
      const stack = [at];
      group[at] = n;
      while (stack.length) {
        const c = stack.pop();
        const cx = c % MAP_W, cy = (c - cx) / MAP_W;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          const nx = cx + d[0], ny = cy + d[1];
          if (nx < 0 || ny < 0 || nx >= MAP_W || ny >= MAP_H) return;
          const na = ny * MAP_W + nx;
          if (group[na] !== -1) return;
          if (!(tiles.attrs[map[na]][2] & FLAG.CHECK)) return;
          group[na] = n;
          stack.push(na);
        });
      }
      n++;
    }
  }
  return { group: group, count: n };
}

/* ===== SPRITES ===== */

// Sprite sources land in task 10. Until then the cartridge draws cars as
// rectangles, which is what "placeholder art" means in M1.
function loadSprites(pal, vehicles) {
  const file = path.join(SRC, "sprites.js");
  if (!fs.existsSync(file)) {
    return { veh: [], shadow: null, pickups: {}, props: {}, particles: [] };
  }
  return buildSprites(require(file), pal, vehicles);
}

/* ===== BUDGET ===== */

function budget(tiles, tracks, vehicles, sprites) {
  let sprBytes = 0;
  sprites.veh.forEach(function (set) {
    set.forEach(function (s) { sprBytes += s.w * s.h; });
  });
  if (sprites.shadow) sprBytes += sprites.shadow.w * sprites.shadow.h;
  [sprites.pickups, sprites.props].forEach(function (g) {
    Object.keys(g).forEach(function (k) { sprBytes += g[k].w * g[k].h; });
  });
  sprites.particles.forEach(function (s) { sprBytes += s.w * s.h; });

  let pathBytes = 0;
  tracks.forEach(function (t) {
    pathBytes += t.path.length * 4 + t.segHead.length + t.segLen.length * 4 +
      t.segRecip.length * 4 + t.checkTiles.length * 3 + t.checkProg.length * 4 +
      t.spawnTiles.length * 2 + t.spawn.length * 4 + t.props.length * 12;
  });

  const atlas = tiles.count * TILE * TILE;
  const attr = tiles.attr.length;
  const pal = 768;
  const sine = 512;
  const maps = tracks.length * MAP_W * MAP_H;
  const perMap = MAP_W * MAP_H;

  const rows = [
    ["atlas", atlas],
    ["tile attributes", attr],
    ["palette", pal],
    ["sine table", sine],
    ["path and segment tables", pathBytes],
    ["maps, " + tracks.length + " tracks", maps],
    ["vehicle sprites", sprBytes]
  ];

  const staticData = atlas + attr + sine + pathBytes + pal;
  const flash = atlas + sprBytes + maps + pal + pathBytes;
  const heap = sprBytes + perMap + 5 * 1024;

  const over = [];
  if (staticData > BUDGET.staticData) over.push("static data " + staticData + " over " + BUDGET.staticData);
  if (flash > BUDGET.assetsFlash) over.push("assets in flash " + flash + " over " + BUDGET.assetsFlash);
  if (heap > BUDGET.heap) over.push("heap " + heap + " over " + BUDGET.heap);

  return { rows: rows, staticData: staticData, flash: flash, heap: heap, over: over, sprBytes: sprBytes };
}

function kb(n) { return (n / 1024).toFixed(1) + " KB"; }

/* ===== MAIN ===== */

function main() {
  const pal = require(path.join(SRC, "palette.js"));
  const vehDefs = require(path.join(SRC, "vehicles.js"));
  const tileDefs = require(path.join(SRC, "tiles.js"));

  const palette = buildPalette(pal, vehDefs);
  const tiles = buildTiles(tileDefs, palette);
  const vehicles = buildVehicles(vehDefs, palette);
  const tracks = loadTracks(tiles, vehicles);
  const sprites = loadSprites(palette, vehDefs);

  checkTrackCounts(tracks);

  const b = budget(tiles, tracks, vehicles, sprites);
  const js = emit(palette, tiles, vehicles, tracks, sprites);

  const log = [
    "build-mileage report",
    "",
    "tiles      " + tiles.count + " ids",
    "tracks     " + tracks.length + " of " + EXPECT.length,
    "vehicles   " + vehicles.length + " (" + vehicles.filter(function (v) { return !v.rival; }).length + " player)",
    "",
    "sizes"
  ].concat(b.rows.map(function (r) {
    return "  " + r[0] + ": " + r[1] + " bytes";
  })).concat([
    "",
    "  static data " + b.staticData + " of " + BUDGET.staticData,
    "  assets in flash " + b.flash + " of " + BUDGET.assetsFlash,
    "  heap " + b.heap + " of " + BUDGET.heap,
    "",
    "championship, derived from the tracks table",
    "  laps " + GP.totalLaps + ", flawless miles " + GP.flawlessMiles,
    "  camera passes " + GP.cameraPasses + " for " + GP.cameraTotal + "p",
    "  gantry passes " + GP.gantryPasses + " for " + GP.gantryTotal + "p",
    "  zone passes " + GP.zonePasses + " for " + GP.zoneTotal + "p",
    "  maximum deduction " + GP.maxDeduction + "p",
    "",
    "flawless net and rank thresholds, pence"
  ]).concat(vehicles.filter(function (v) { return !v.rival; }).map(function (v) {
    return "  " + v.key + ": net " + v.flawlessNet + ", clean " + v.rankClean +
      ", accepted " + v.rankAccepted + ", enquiry " + v.rankEnquiry;
  })).join("\n") + "\n";

  if (b.over.length) {
    fail("budget", b.over.join("; "));
  }

  fs.writeFileSync(OUT_JS, js);
  fs.writeFileSync(LOG, log);

  console.log("build-mileage: " + tiles.count + " tiles, " + tracks.length + " tracks, " +
    vehicles.length + " vehicles. Budget: static " + kb(b.staticData) + " of " + kb(BUDGET.staticData) +
    ", flash " + kb(b.flash) + " of " + kb(BUDGET.assetsFlash) +
    ", heap " + kb(b.heap) + " of " + kb(BUDGET.heap) + ". Wrote " + js.length + " bytes to games/mileage/assets.js");
}


if (require.main === module) {
  try {
    main();
  } catch (e) {
    if (e instanceof BuildError) {
      console.error("build-mileage failed. " + e.message);
      process.exit(1);
    }
    throw e;
  }
}

module.exports = {
  FLAG: FLAG, RATES: RATES, EXPECT: EXPECT, SEG: SEG, ONE: ONE, GP: GP, PROP_TYPE: PROP_TYPE,
  MAP_W: MAP_W, MAP_H: MAP_H, TILE: TILE, RANK_PCT: RANK_PCT, JUMP_SPAN: JUMP_SPAN,
  HARD_STOP: HARD_STOP, HAZARD_CLEAR: HAZARD_CLEAR,
  claimOf: claimOf, chargeOf: chargeOf, BuildError: BuildError,
  buildPalette: buildPalette, buildTiles: buildTiles, buildVehicles: buildVehicles,
  buildSprites: buildSprites, HEADING_MAP: HEADING_MAP,
  checkTrackCounts: checkTrackCounts, parseTrack: parseTrack
};
