// Broken track fixtures for cartridge 03.
//
//   node tools/fixtures.js
//
// Each fixture is a copy of games/mileage/src/tracks/desk.txt with exactly one
// thing wrong with it, and the parser has to reject it with an error that says
// what. They are built from the live source rather than committed as eight near
// identical copies, so a change to The Desk cannot leave a stale fixture
// passing. tools/test-mileage.js runs the same list.

"use strict";

const fs = require("fs");
const path = require("path");
const B = require("./build-mileage.js");

const DESK = path.resolve(__dirname, "..", "games", "mileage", "src", "tracks", "desk.txt");

function blockRange(lines, name) {
  const at = lines.findIndex(function (l) { return l.trim() === "@" + name; });
  if (at === -1) throw new Error("desk.txt has no @" + name + " block");
  let end = at + 1;
  while (end < lines.length && lines[end].trim().charAt(0) !== "@") end++;
  return [at + 1, end];
}

function replaceFirst(lines, from, to) {
  const at = lines.findIndex(function (l) { return l.indexOf(from) !== -1; });
  if (at === -1) throw new Error("desk.txt no longer contains " + JSON.stringify(from));
  const out = lines.slice();
  out[at] = out[at].replace(from, to);
  return out;
}

// The mutations read their targets out of the live source rather than quoting
// coordinates, so a redrawn track cannot leave a fixture testing nothing.
function firstWaypoint(lines) {
  const r = blockRange(lines, "path");
  return lines[r[0]].trim().split(/\s+/)[0];
}

function firstPropLine(lines) {
  const r = blockRange(lines, "props");
  for (let i = r[0]; i < r[1]; i++) {
    if (lines[i].trim().indexOf("gantry ") === 0) return lines[i].trim();
  }
  throw new Error("desk.txt no longer carries a gantry");
}

// Any tile the legend maps to something solid. The desk uses # for the objects.
function firstWallTile(lines) {
  const r = blockRange(lines, "map");
  for (let y = 0; y < r[1] - r[0]; y++) {
    const row = lines[r[0] + y].trim();
    const x = row.indexOf("#");
    if (x !== -1) return x + "," + y;
  }
  throw new Error("desk.txt has no # tile to put a waypoint on");
}

const MUTATIONS = [
  {
    key: "open-path",
    why: "the path stops short, so the last waypoint is nowhere near the first",
    expect: /does not close/,
    apply: function (lines) {
      const r = blockRange(lines, "path");
      const out = lines.slice();
      out.splice(r[1] - 1, 1);
      return out;
    }
  },
  {
    key: "unknown-character",
    why: "a character in the map that the legend does not define",
    expect: /which is not in the legend/,
    apply: function (lines) {
      const r = blockRange(lines, "map");
      const out = lines.slice();
      const row = out[r[0] + 20];
      out[r[0] + 20] = row.slice(0, 12) + "Q" + row.slice(13);
      return out;
    }
  },
  {
    key: "waypoint-on-a-wall",
    why: "a waypoint sitting inside the block of desk furniture",
    expect: /sits on a WALL tile/,
    apply: function (lines) { return replaceFirst(lines, firstWaypoint(lines), firstWallTile(lines)); }
  },
  {
    key: "prop-with-a-cost",
    why: "a prop line quoting money, which would give the rates a second home",
    expect: /a prop line carries no money/,
    apply: function (lines) { const g = firstPropLine(lines); return replaceFirst(lines, g, g + " cost 1250"); }
  },
  {
    key: "unknown-prop-type",
    why: "the generic toll from an earlier draft, which cannot tell a gantry from a zone",
    expect: /unknown prop type/,
    apply: function (lines) { const g = firstPropLine(lines); return replaceFirst(lines, g, g.replace("gantry", "toll")); }
  },
  {
    key: "count-does-not-match",
    why: "a second speed camera, which would move every rank threshold",
    expect: /the tracks table requires 1/,
    apply: function (lines) {
      const r = blockRange(lines, "props");
      const out = lines.slice();
      out.splice(r[1], 0, "  camera " + firstWaypoint(lines) + " speed 600");
      return out;
    }
  },
  {
    key: "laps-do-not-match",
    why: "a lap count the championship arithmetic was not built from",
    expect: /declares 5 laps, the tracks table requires 3/,
    apply: function (lines) { return replaceFirst(lines, "@laps 3", "@laps 5"); }
  },
  {
    key: "zone-on-the-route",
    why: "a congestion zone on the racing line, which makes an avoidable charge unavoidable",
    expect: /the shortcut, not the route/,
    apply: function (lines) {
      const r = blockRange(lines, "props");
      const out = lines.slice();
      out.splice(r[1], 0, "  zone " + firstWaypoint(lines));
      return out;
    }
  }
];

function sources() {
  const lines = fs.readFileSync(DESK, "utf8").split("\n");
  return MUTATIONS.map(function (m) {
    return { key: m.key, why: m.why, expect: m.expect, text: m.apply(lines).join("\n") };
  });
}

// Parse one fixture the way the build does, including the count check, and
// return the error it produced or null if it was wrongly accepted.
function rejectionOf(text, tiles, vehicles) {
  try {
    const t = B.parseTrack("desk.txt", text, tiles, vehicles);
    B.checkTrackCounts([t]);
    return null;
  } catch (e) {
    if (e instanceof B.BuildError) return e.message;
    throw e;
  }
}

function build() {
  const pal = require(path.resolve(__dirname, "..", "games", "mileage", "src", "palette.js"));
  const vehDefs = require(path.resolve(__dirname, "..", "games", "mileage", "src", "vehicles.js"));
  const tileDefs = require(path.resolve(__dirname, "..", "games", "mileage", "src", "tiles.js"));
  const palette = B.buildPalette(pal, vehDefs);
  return {
    tiles: B.buildTiles(tileDefs, palette),
    vehicles: B.buildVehicles(vehDefs, palette)
  };
}

module.exports = { MUTATIONS: MUTATIONS, sources: sources, rejectionOf: rejectionOf, build: build };

if (require.main === module) {
  const env = build();
  let bad = 0;
  sources().forEach(function (f) {
    const msg = rejectionOf(f.text, env.tiles, env.vehicles);
    if (msg === null) {
      bad++;
      console.log("NOT REJECTED  " + f.key + ": " + f.why);
    } else if (!f.expect.test(msg)) {
      bad++;
      console.log("WRONG ERROR   " + f.key + ": " + msg);
    } else {
      console.log("rejected      " + f.key + ": " + msg);
    }
  });
  console.log(bad === 0
    ? "all " + MUTATIONS.length + " broken fixtures rejected with a named error"
    : bad + " of " + MUTATIONS.length + " fixtures went wrong");
  process.exit(bad === 0 ? 0 : 1);
}
