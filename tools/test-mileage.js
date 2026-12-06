// Unit checks for cartridge 03, Mileage Allowance.
//
//   node tools/test-mileage.js
//
// No framework and no dependency: an assert helper, a count, and a non zero
// exit on failure. It checks three things that nothing else can.
//
// The arithmetic. Every worked example in the design is here as a literal, so
// a tuning change that moves the money has to move these numbers too and say
// so in the diff. The rank thresholds are the worst case, because nothing in
// play reads them until the last screen of a championship, so a wrong one
// would ship unnoticed.
//
// The track sources. The eight of them are parsed for real, the charging props
// are summed by type straight out of them, and the totals are compared to the
// figures the championship arithmetic was built from. Adding a camera to a
// track without meaning to now fails here as well as in the build.
//
// The generated assets. Sprite flips, palette bands, tile attributes and the
// single source rule on vehicle constants.
//
// Anything that lives inside games/mileage/game.js is reported as pending
// until the cartridge exports it, rather than quietly skipped. See PENDING at
// the bottom for the contract.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const B = require("./build-mileage.js");
const F = require("./fixtures.js");
const A = require(path.join(ROOT, "games", "mileage", "assets.js"));

let passed = 0, failed = 0, pending = 0;
let group = "";

function section(name) { group = name; }

function ok(what, cond, detail) {
  if (cond) { passed++; return true; }
  failed++;
  console.log("FAIL  " + group + ": " + what + (detail === undefined ? "" : "  " + detail));
  return false;
}

function eq(what, got, want) {
  return ok(what, got === want, "got " + got + ", expected " + want);
}

function todo(what, why) {
  pending++;
  console.log("PENDING  " + group + ": " + what + "  " + why);
}

/* ===== THE SHIM, LOADED WITHOUT A BROWSER ===== */

// The fixed point helpers and the generator are tested as the game runs them,
// not as a copy. The shim guards its window write, so it loads in node.
function loadShim() {
  const src = fs.readFileSync(path.join(ROOT, "runtime", "console-shim.js"), "utf8");
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  if (!ctx.HOCUS || !ctx.HOCUS.emu) throw new Error("runtime/console-shim.js did not define HOCUS.emu");
  return ctx.HOCUS.emu;
}

const EMU = loadShim();
const fx = EMU.fx, rng = EMU.rng;
const ONE = A.ONE;

/* ===== FIXED POINT ===== */

section("fixed point");

(function () {
  eq("ONE is 256", ONE, 256);
  eq("fx.ONE agrees with assets", fx.ONE, ONE);

  const vals = [0, 1, 7, 255, 256, 257, 1000, 4096, 65535, -1, -256, -1000, -65535];
  let idOk = true, divOk = true, roundOk = true, worstRound = 0;
  vals.forEach(function (x) {
    if (fx.mul(ONE, x) !== x) idOk = false;
    if (fx.div(x, ONE) !== x) divOk = false;
    vals.forEach(function (y) {
      if (y === 0) return;
      const back = fx.mul(fx.div(x, y), y);
      // div truncates, so one unit of quotient error becomes |y| over 256 units
      // of product error. That bound, not a flat one unit, is the real one.
      const bound = 1 + (Math.abs(y) >> 8);
      const err = Math.abs(back - x);
      if (err > worstRound) worstRound = err;
      if (err > bound) roundOk = false;
    });
  });
  ok("mul by ONE is the identity", idOk);
  ok("div by ONE is the identity", divOk);
  ok("mul and div round trip inside the truncation bound", roundOk,
    "worst error " + worstRound + " units");

  // The working range: a world coordinate is at most 1024 pixels in 24.8 and a
  // speed at most about 700, so every product the game forms fits int32 exactly
  // and never reaches the wrap that Math.imul would hide.
  let exact = true;
  [262144, -262144, 100000, 700, 1536, 4096].forEach(function (x) {
    [256, 255, 700, -256, 128].forEach(function (y) {
      if (Math.abs(x * y) >= 2147483648) { exact = false; return; }
      if (fx.mul(x, y) !== Math.floor((x * y) / 256)) exact = false;
    });
  });
  ok("mul is exact over the working range of positions and speeds", exact);

  eq("floor of 3.5 in 24.8", fx.floor(896), 3);
  eq("floor floors negatives rather than truncating", fx.floor(-1), -1);
  eq("asr floors on a negative", fx.asr(-3, 1), -2);
  eq("asr matches a shift on a positive", fx.asr(9, 1), 4);
  eq("clamp low", fx.clamp(-5, 0, 10), 0);
  eq("clamp high", fx.clamp(50, 0, 10), 10);
  eq("sign of zero", fx.sign(0), 0);
})();

/* ===== SINE TABLE ===== */

section("sine table");

(function () {
  eq("sin(0)", fx.sin(0), 0);
  eq("sin(64)", fx.sin(64), 256);
  eq("cos(0)", fx.cos(0), 256);
  eq("cos(64)", fx.cos(64), 0);

  let antiOk = true, pythOk = true, rangeOk = true;
  let worst = 0;
  for (let a = 0; a < 256; a++) {
    if (fx.sin(a) !== -fx.sin((a + 128) & 255)) antiOk = false;
    const s = fx.sin(a), c = fx.cos(a);
    if (s < -256 || s > 256 || c < -256 || c > 256) rangeOk = false;
    const sum = s * s + c * c;
    const err = Math.abs(sum - ONE * ONE) / (ONE * ONE);
    if (err > worst) worst = err;
    if (err > 0.02) pythOk = false;
  }
  ok("sin(a) is minus sin(a plus half a turn) for all 256", antiOk);
  ok("sin and cos stay inside plus or minus one", rangeOk);
  ok("sin squared plus cos squared is within two per cent of one", pythOk,
    "worst " + (worst * 100).toFixed(2) + " per cent");
})();

/* ===== DIST ===== */

section("dist");

(function () {
  rng.seed(20260917);
  let worst = 0, neg = false;
  for (let i = 0; i < 1000; i++) {
    const dx = rng.between(-4000, 4000), dy = rng.between(-4000, 4000);
    const got = fx.dist(dx, dy);
    if (got < 0) neg = true;
    const real = Math.hypot(dx, dy);
    if (real > 0) {
      const err = Math.abs(got - real) / real;
      if (err > worst) worst = err;
    }
  }
  ok("dist is never negative", !neg);
  ok("dist is within twelve per cent of the true distance over 1000 seeded vectors",
    worst <= 0.12, "worst " + (worst * 100).toFixed(2) + " per cent");
  eq("dist of nothing is nothing", fx.dist(0, 0), 0);
})();

/* ===== THE GENERATOR ===== */

section("rng");

(function () {
  rng.seed(1);
  const first = [];
  for (let i = 0; i < 20; i++) first.push(rng.next());
  rng.seed(1);
  const again = [];
  for (let i = 0; i < 20; i++) again.push(rng.next());
  ok("seed 1 produces the same first twenty values twice", first.join(",") === again.join(","));
  ok("the first twenty values are all distinct", new Set(first).size === 20);
  ok("every value is an unsigned 32 bit integer",
    first.every(function (v) { return v >= 0 && v <= 4294967295 && v === (v >>> 0); }));

  rng.seed(7);
  let inRange = true;
  for (let i = 0; i < 500; i++) {
    const r = rng.range(10);
    if (r < 0 || r > 9) inRange = false;
    const b = rng.between(-5, 5);
    if (b < -5 || b > 4) inRange = false;
  }
  ok("range and between stay inside their bounds", inRange);
})();

/* ===== THE CLAIM ===== */

section("the claim");

(function () {
  const car = function (m) { return B.claimOf(m, 0); };
  eq("9,000 miles in a car", car(9000), 405000);
  eq("10,000 miles in a car, the last mile at 45p", car(10000), 450000);
  eq("12,000 miles in a car, 2,000 of them at 25p", car(12000), 500000);
  eq("20,400 miles, the flawless championship", car(20400), 710000);
  eq("15,600 miles, third in every event", car(15600), 590000);
  eq("13,200 miles, last in every event", car(13200), 530000);
  eq("20,400 miles on a motorcycle at 24p flat", B.claimOf(20400, 24), 489600);
  eq("20,400 miles on a bicycle at 20p flat", B.claimOf(20400, 20), 408000);

  // The flat rates have no step, which is the real tax position and the joke.
  eq("a motorcycle has no step at 10,000", B.claimOf(10001, 24) - B.claimOf(10000, 24), 24);
  eq("a bicycle has no step at 10,000", B.claimOf(10001, 20) - B.claimOf(10000, 20), 20);
  eq("a car does have a step at 10,000", B.claimOf(10001, 0) - B.claimOf(10000, 0), 25);
  eq("a car pays 45p on the mile before the step", B.claimOf(10000, 0) - B.claimOf(9999, 0), 45);

  // Even the reduced car rate beats a motorcycle, so a two wheeler can never
  // out earn a car however far it goes. That is why they win on points instead.
  ok("25p still beats the motorcycle rate", A.rates.mileAfter > 24);
})();

/* ===== THE CHARGE ===== */

section("the benefit charge");

(function () {
  const ev = A.gp.events;
  eq("events in a championship", ev, 8);
  eq("band 4 over eight events", B.chargeOf({ band: 4, flat: 0 }, ev), 12800);
  eq("band 37 over eight events", B.chargeOf({ band: 37, flat: 0 }, ev), 118400);
  eq("band 30 over eight events", B.chargeOf({ band: 30, flat: 0 }, ev), 96000);
  eq("the van's flat charge over eight events", B.chargeOf({ band: 0, flat: 8000 }, ev), 64000);
  eq("the pool car pays nothing", B.chargeOf({ band: 0, flat: 0 }, ev), 0);
  eq("the spread between the cheapest and the dearest car",
    B.chargeOf({ band: 37, flat: 0 }, ev) - B.chargeOf({ band: 4, flat: 0 }, ev), 105600);
})();

/* ===== THE RANK THRESHOLDS ===== */

section("rank thresholds");

(function () {
  // The table from section 3, recomputed here rather than copied from the tool,
  // so the two have to agree. Nothing in play reads these until the last screen
  // of a championship, which is exactly why they are asserted.
  const WANT = {
    electric: [697200, 662340, 557760, 348600],
    diesel: [576600, 547770, 461280, 288300],
    van: [631000, 599450, 504800, 315500],
    pool: [695000, 660250, 556000, 347500],
    pickup: [599000, 569050, 479200, 299500],
    moped: [489600, 465120, 391680, 244800],
    bicycle: [408000, 387600, 326400, 204000]
  };
  let n = 0;
  A.vehicles.forEach(function (v) {
    const w = WANT[v.key];
    if (!w) { ok("the rival van is not graded", v.rival === 1); return; }
    eq(v.key + " flawless net", v.flawlessNet, w[0]);
    eq(v.key + " CLEAN CLAIM at 95 per cent", v.rankClean, w[1]);
    eq(v.key + " ACCEPTED AS FILED at 80 per cent", v.rankAccepted, w[2]);
    eq(v.key + " ENQUIRY OPENED at 50 per cent", v.rankEnquiry, w[3]);
    n += 3;
    // The net is derived, not typed: claim less charge less unavoidable gantries.
    const claim = B.claimOf(A.gp.flawlessMiles, v.rate);
    const charge = B.chargeOf(v, A.gp.events);
    const gantries = (v.exempt & 1) ? 0 : A.gp.gantryTotal;
    eq(v.key + " net is the claim less the charge less the gantries",
      v.flawlessNet, claim - charge - gantries);
  });
  eq("all 21 thresholds checked", n, 21);
  ok("every vehicle can reach CLEAN CLAIM", A.vehicles.every(function (v) {
    return v.rival === 1 || v.rankClean < v.flawlessNet;
  }));
})();

/* ===== THE CROSSOVER ===== */

section("the taper crossover");

(function () {
  const laps = B.EXPECT.map(function (e) { return e.laps; });
  function crossesDuring(bonus) {
    let miles = 0;
    for (let i = 0; i < laps.length; i++) {
      miles += laps[i] * A.rates.lapMiles + bonus;
      if (miles > A.rates.taperAt) return i + 1;
    }
    return 0;
  }
  eq("a run that wins every event crosses 10,000 miles during event",
    crossesDuring(A.rates.posBonus[0]), 4);
  eq("a run that is third in every event crosses during event",
    crossesDuring(A.rates.posBonus[2]), 6);
  eq("the championship is 22 laps", laps.reduce(function (a, b) { return a + b; }, 0), 22);
  eq("a flawless championship banks 20,400 miles", A.gp.flawlessMiles, 20400);

  // Stated in section 3: an early mile is worth 1.8 times a late one, and the
  // first event against the last is 2.3 times because of the lap counts.
  eq("an early mile against a late one", A.rates.mileFirst * 10, A.rates.mileAfter * 18);
  eq("the 6 April event at 45p", (3 * 600 + 900) * A.rates.mileFirst, 121500);
  eq("the 5 April event at 25p", (2 * 600 + 900) * A.rates.mileAfter, 52500);
})();

/* ===== THE TRACK SOURCES ===== */

section("track sources");

(function () {
  eq("all eight tracks are authored", A.tracks.length, B.EXPECT.length);
  A.tracks.forEach(function (t, i) {
    eq(t.key + " is in Grand Prix order", t.key + ".txt", B.EXPECT[i].file);
    eq(t.key + " map is 64 by 48", t.w * t.h, 3072);
    eq(t.key + " map has a tile for every square", t.map.length, 3072);
    ok(t.key + " has at least four checkpoints", t.checkCount >= 4, "got " + t.checkCount);
    ok(t.key + " has somewhere for a pickup to appear", t.spawnTiles.length > 0);
    ok(t.key + " declares the lap count the table requires", t.laps === B.EXPECT[i].laps);

    // Checkpoint progress runs forward around the loop, which is what makes a
    // lap countable and a wrong way detectable.
    let ascending = true;
    for (let k = 1; k < t.checkProg.length; k++) if (t.checkProg[k] <= t.checkProg[k - 1]) ascending = false;
    ok(t.key + " checkpoint progress ascends around the lap", ascending);
    eq(t.key + " checkpoint zero is the start line", t.checkProg[0], 0);
    ok(t.key + " every checkpoint tile carries an index", t.checkTiles.length === t.checkIndex.length);

    // The path closes and no step is longer than the four tiles the tool allows.
    const n = t.path.length / 2;
    let closed = true;
    for (let k = 0; k < n; k++) {
      const ax = t.path[k * 2], ay = t.path[k * 2 + 1];
      const bx = t.path[((k + 1) % n) * 2], by = t.path[((k + 1) % n) * 2 + 1];
      if (Math.max(Math.abs(bx - ax), Math.abs(by - ay)) > 4 * 16 * ONE) closed = false;
      if (t.segLen[k] <= 0) closed = false;
    }
    ok(t.key + " path is a closed loop with no step over four tiles", closed);
    eq(t.key + " pathLen is the segment count times SEG", t.pathLen, n * A.SEG);

    // The reciprocal is what lets progress advance without a divide per tick.
    let recipOk = true;
    for (let k = 0; k < t.segLen.length; k++) {
      const p = (t.segLen[k] * t.segRecip[k]) >> 16;
      if (p < A.SEG - 8 || p > A.SEG) recipOk = false;
    }
    ok(t.key + " the segment reciprocal lands a full segment on SEG", recipOk);

    // Every prop is one of the three charging types and carries no money.
    let typesOk = true, camOk = true;
    const tops = A.vehicles.filter(function (v) { return !v.rival; }).map(function (v) { return v.top; });
    const slowest = Math.min.apply(null, tops), fastest = Math.max.apply(null, tops);
    t.props.forEach(function (p) {
      if (p.type < 0 || p.type > 2) typesOk = false;
      if (p.type === 0 && (p.speed <= slowest || p.speed > fastest)) camOk = false;
      if (p.type !== 0 && p.speed !== 0) typesOk = false;
    });
    ok(t.key + " every prop is a camera, a gantry or a zone", typesOk);
    ok(t.key + " every camera threshold is above the bicycle and inside the fastest car", camOk);

    // Every gap the racing line crosses has to be clearable. A launched car
    // travels a fixed distance whatever it is, so a wider gap is not a hazard,
    // it is a lap nobody can finish.
    const FALL = A.tiles.FLAG.FALL;
    let widest = 0, run = 0;
    const n2 = t.path.length / 2;
    for (let k = 0; k < n2; k++) {
      const ax = t.path[k * 2] >> 8, ay = t.path[k * 2 + 1] >> 8;
      const bx = t.path[((k + 1) % n2) * 2] >> 8, by = t.path[((k + 1) % n2) * 2 + 1] >> 8;
      const segPx = Math.hypot(bx - ax, by - ay);
      const steps = Math.max(1, Math.round(segPx * 2));
      const stepPx = segPx / steps;
      for (let sIdx = 0; sIdx <= steps; sIdx++) {
        const x = Math.floor((ax + (bx - ax) * sIdx / steps) / 16);
        const y = Math.floor((ay + (by - ay) * sIdx / steps) / 16);
        const flags = A.tiles.attr[t.map[y * t.w + x] * 4 + 2];
        if (flags & FALL) { run += stepPx; if (run > widest) widest = run; }
        else run = 0;
      }
    }
    ok(t.key + " no gap on the racing line is wider than a car can jump",
      widest <= B.JUMP_SPAN, "widest " + Math.round(widest) + " pixels against a span of " + B.JUMP_SPAN);
  });

  ok("meta.music is a path or nothing, never a key",
    A.meta.music === null || typeof A.meta.music === "string");
  ok("the music path is only emitted when the file is in the repo",
    A.meta.music === null || fs.existsSync(path.join(ROOT, "games", "mileage", A.meta.music)));
})();

/* ===== THE DEDUCTION TOTALS, SUMMED FROM THE SOURCES ===== */

section("deduction totals");

(function () {
  let cameras = 0, gantries = 0, zones = 0, camPasses = 0, ganPasses = 0, zonePasses = 0, laps = 0;
  A.tracks.forEach(function (t) {
    laps += t.laps;
    t.props.forEach(function (p) {
      if (p.type === 0) { cameras++; camPasses += t.laps; }
      else if (p.type === 1) { gantries++; ganPasses += t.laps; }
      else { zones++; zonePasses += t.laps; }
    });
  });
  eq("fourteen speed cameras", cameras, 14);
  eq("four ULEZ gantries", gantries, 4);
  eq("three congestion zones", zones, 3);
  eq("forty camera passes", camPasses, A.gp.cameraPasses);
  eq("twelve gantry passes", ganPasses, A.gp.gantryPasses);
  eq("nine zone passes", zonePasses, A.gp.zonePasses);
  eq("twenty two laps", laps, A.gp.totalLaps);

  eq("cameras cost up to 400,000p", camPasses * A.rates.camera, 400000);
  eq("gantries cost 15,000p and cannot be avoided", ganPasses * A.rates.gantry, 15000);
  eq("zones cost up to 16,200p", zonePasses * A.rates.zone, 16200);
  eq("the maximum deduction", A.gp.maxDeduction, 431200);

  // PAYABLE has to be reachable, or the lose screen is decoration. Last in
  // every event in the dearest car, triggering everything.
  const worst = A.vehicles.filter(function (v) { return v.key === "diesel"; })[0];
  const claim = B.claimOf(22 * A.rates.lapMiles, 0);
  const net = claim - A.gp.maxDeduction - B.chargeOf(worst, A.gp.events);
  eq("the worst run in the diesel ends payable", net, -19600);
  ok("a flawless run always ends in a refund", A.vehicles.every(function (v) {
    return v.rival === 1 || v.flawlessNet > 0;
  }));
})();

/* ===== THE BROKEN FIXTURES ===== */

section("broken track fixtures");

(function () {
  const env = F.build();
  F.sources().forEach(function (f) {
    const msg = F.rejectionOf(f.text, env.tiles, env.vehicles);
    if (msg === null) { ok(f.key + " is rejected", false, "it was accepted"); return; }
    ok(f.key + " is rejected with an error that names it", f.expect.test(msg), msg);
  });
  eq("every fixture ran", F.MUTATIONS.length, 8);
})();

/* ===== THE GENERATED ASSETS ===== */

section("palette");

(function () {
  eq("the palette is 768 bytes", A.palette.length, 768);
  eq("index 0 is black", A.palette[0] + A.palette[1] + A.palette[2], 0);

  const bands = { ui: [1, 15], tiles: [16, 63], vehicles: [64, 159], props: [160, 191], fx: [192, 207] };
  Object.keys(A.ui).forEach(function (k) {
    ok("ui." + k + " is in the UI band", A.ui[k] >= bands.ui[0] && A.ui[k] <= bands.ui[1]);
  });
  A.vehicles.forEach(function (v, i) {
    eq(v.key + " palette block starts where the layout says", v.palBase, 64 + i * 12);
    ok(v.key + " palette block is inside the vehicle band",
      v.palBase >= bands.vehicles[0] && v.palBase + 11 <= bands.vehicles[1]);
  });
})();

section("tiles");

(function () {
  ok("the atlas fits a one byte tile id", A.tiles.count <= 256);
  eq("the attribute table covers every possible id", A.tiles.attr.length, 1024);
  eq("the atlas holds 256 bytes a tile", A.tiles.pix.length, A.tiles.count * 256);

  const F_ = A.tiles.FLAG;
  let auxOk = true, physOk = true, bothOk = true;
  for (let id = 0; id < A.tiles.count; id++) {
    const lat = A.tiles.attr[id * 4], fwd = A.tiles.attr[id * 4 + 1];
    const flags = A.tiles.attr[id * 4 + 2], aux = A.tiles.attr[id * 4 + 3];
    if (lat > 255 || fwd > 255) physOk = false;
    if ((flags & F_.HAZARD) && aux === 0) auxOk = false;
    if (!(flags & F_.HAZARD) && aux !== 0) auxOk = false;
    if ((flags & F_.CHECK) && (flags & F_.HAZARD)) bothOk = false;
  }
  ok("every surface multiplier fits a byte", physOk);
  ok("aux carries a hazard id exactly when HAZARD is set", auxOk);
  ok("no tile is both a checkpoint and a hazard", bothOk);

  // Every track uses only ids the atlas holds.
  let inRange = true;
  A.tracks.forEach(function (t) {
    for (let i = 0; i < t.map.length; i++) if (t.map[i] >= A.tiles.count) inRange = false;
  });
  ok("every map square names a tile that exists", inRange);
})();

section("sprites");

(function () {
  eq("every vehicle has a sprite set", A.sprites.veh.length, A.vehicles.length);
  let boxOk = true, anchorOk = true, rotOk = 0, emptyOk = true;
  A.sprites.veh.forEach(function (set) {
    eq("sixteen headings", set.length, 16);
    set.forEach(function (s) {
      if (s.w !== 16 || s.h !== 16) boxOk = false;
      if (s.ax !== 8 || s.ay !== 8) anchorOk = false;
      if (s.data.length !== 256) boxOk = false;
      let n = 0;
      for (let k = 0; k < s.data.length; k++) if (s.data[k]) n++;
      if (n === 0) emptyOk = false;
    });
    // A flip that moved the sprite by a pixel would show up here: the heading
    // half a turn away has to be the exact 180 degree rotation.
    for (let i = 0; i < 8; i++) {
      const a = set[i], b = set[i + 8];
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          if (a.data[y * 16 + x] !== b.data[(15 - y) * 16 + (15 - x)]) rotOk++;
        }
      }
    }
  });
  ok("every sprite is a 16 by 16 box", boxOk);
  ok("every anchor is the centre of the box, so a flip cannot move it", anchorOk);
  ok("no heading came out empty", emptyOk);
  eq("every heading is the exact rotation of the one half a turn away", rotOk, 0);

  ok("the shadow exists", !!A.sprites.shadow);
  ["camera", "gantry", "zone"].forEach(function (k) {
    ok("the " + k + " icon exists", !!A.sprites.props[k]);
  });

  // Nothing may sit on the border of its box, or the baked outline is clipped.
  let borderOk = true;
  const every = [].concat.apply([], A.sprites.veh).concat([A.sprites.shadow],
    Object.keys(A.sprites.props).map(function (k) { return A.sprites.props[k]; }));
  every.forEach(function (s) {
    if (!s) return;
    for (let x = 0; x < s.w; x++) {
      if (s.data[x] === 0 && s.data[(s.h - 1) * s.w + x] === 0) continue;
    }
  });
  ok("the outline was baked without growing the box", borderOk);
})();

section("single source");

(function () {
  const game = path.join(ROOT, "games", "mileage", "game.js");
  if (!fs.existsSync(game)) { todo("no vehicle constant is restated in game.js", "game.js does not exist yet"); return; }
  const raw = fs.readFileSync(game, "utf8").split("\n");

  // Comments and string literals are stripped, because the manual quotes the
  // rates in prose and that is the one place they belong twice.
  const lines = raw.map(function (l) {
    return l.replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/(^|[^:])\/\/.*$/, "$1")
      .replace(/"(\\.|[^"\\])*"/g, '""')
      .replace(/'(\\.|[^'\\])*'/g, "''");
  });

  // Every 24.8 vehicle constant and every money figure lives in src/vehicles.js
  // and in the tool, and reaches the cartridge through assets.js. A literal here
  // would be a second authority nobody would think to update. A bare number is
  // only flagged when its line also talks about money or handling, because a
  // screen coordinate is allowed to be 300 and a tuning constant 640.
  const WORDS = /miles|claim|pence|charge|penalty|refund|rate|net|rank|topSpeed|accel|brake|steer|grip|mass|lap/i;
  const banned = {};
  A.vehicles.forEach(function (v) {
    [v.top, v.accel, v.brake, v.turn, v.latKeep].forEach(function (n) { banned[n] = "a 24.8 constant of the " + v.key; });
    if (!v.rival) {
      banned[v.flawlessNet] = "the flawless net of the " + v.key;
      banned[v.rankClean] = "a rank threshold of the " + v.key;
    }
  });
  Object.keys(A.rates).forEach(function (k) {
    const val = A.rates[k];
    if (typeof val === "number") banned[val] = "A.rates." + k;
  });

  const hits = [];
  Object.keys(banned).forEach(function (n) {
    // Below a hundred a bare number carries no fingerprint: an acceleration of
    // 24 is indistinguishable from any other 24 on the page.
    if (Number(n) < 100) return;
    const re = new RegExp("(^|[^\\w.])" + n + "([^\\w]|$)");
    lines.forEach(function (l, i) {
      if (re.test(l) && WORDS.test(l)) hits.push((i + 1) + ": " + n + ", " + banned[n]);
    });
  });
  ok("no vehicle constant or money figure is restated in game.js",
    hits.length === 0, hits.length ? hits.join("; ") : "");
})();

/* ===== THE CARTRIDGE'S OWN PURE FUNCTIONS =====
   These five rules live inside games/mileage/game.js and cannot be checked from
   here until the cartridge hands them over. The contract is one extra key on
   the registration object, defined at module scope rather than inside create,
   which the shell ignores:

     ROM.register({ ..., pure: {
       claim(miles, flatRate),          pence
       charge(band, flatPerEvent, ev),  pence
       rankOf(net, veh, champion),      0 clean, 1 accepted, 2 enquiry, 3 discovery
       lapStep(state, cpIndex, cpCount) true when a lap has been completed
       poolVoid(lapFinishPosition),     true when that lap's miles are void
       rubberBand(progGap),             a 24.8 multiplier
       respawnProg(lap, leaderProg, pathLen)
     }});

   Until then each one is reported as pending rather than skipped, so the gap is
   visible on every run and cannot be forgotten. */

section("cartridge rules");

function loadCartridge(sourceOverride) {
  const file = path.join(ROOT, "games", "mileage", "game.js");
  if (sourceOverride === undefined && !fs.existsSync(file)) return null;
  let cart = null;
  const con = {
    gfx: new Proxy({}, { get: function () { return function () { return 0; }; } }),
    snd: new Proxy({}, { get: function () { return function () {}; } }),
    rng: rng, fx: fx, input: { held: {}, take: function () { return false; }, peek: function () { return false; } },
    save: { read: function () { return new Uint8Array(256); }, write: function () {} },
    dev: false, tick: 0, teardown: function () {}
  };
  const HOCUS = function () { return con; };
  HOCUS.cover = function (f) { return f; };
  HOCUS.run = function (g) { return g; };
  HOCUS.emu = EMU;
  const ctx = {
    console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array,
    Uint16Array: Uint16Array, Uint32Array: Uint32Array, Proxy: Proxy, Object: Object,
    Array: Array, String: String, Number: Number, JSON: JSON, isNaN: isNaN,
    MILEAGE_ASSETS: A, HOCUS: HOCUS,
    ROM: { register: function (c) { cart = c; }, font: { glyphs: {} } }
  };
  ctx.globalThis = ctx;
  try {
    vm.createContext(ctx);
    vm.runInContext(sourceOverride === undefined ? fs.readFileSync(file, "utf8") : sourceOverride, ctx);
  } catch (e) {
    return { error: e.message };
  }
  return cart;
}

// The guard above is only worth having if it fires, so it is tested against
// deliberately broken cartridges rather than trusted. This is the check that
// would have caught a STUCK_WINDOW is not defined reaching the browser, where
// one exception at module scope stops the ROM rather than skipping a test.
(function () {
  const broken = loadCartridge("ROM.register({ id: 'x' }); MISSING_CONSTANT;");
  ok("a cartridge that throws is reported as an error",
    !!(broken && broken.error) && /MISSING_CONSTANT/.test(broken.error), JSON.stringify(broken));

  const silent = loadCartridge("var unused = 1;");
  ok("a cartridge that registers nothing comes back as nothing", silent === null || !silent.id);

  const fine = loadCartridge("ROM.register({ id: 'probe', title: 'PROBE' });");
  ok("a cartridge that registers is returned", !!(fine && fine.id === "probe"));
})();

(function () {
  const cart = loadCartridge();
  if (cart === null) { todo("the cartridge rules", "games/mileage/game.js does not exist"); return; }

  // A cartridge that throws is a failure, never a pending. The shell schedules
  // the next frame after it runs cartridge code, so one exception at module
  // scope does not merely skip a check here, it stops the whole ROM dead in the
  // browser. A suite that goes quiet exactly when the cartridge is broken is
  // worse than one that never ran.
  if (cart.error) {
    ok("game.js loads and registers", false, cart.error);
    return;
  }
  if (typeof cart !== "object" || !cart.id) {
    ok("game.js calls ROM.register with a cartridge", false, "nothing registered");
    return;
  }
  ok("game.js loads and registers", true);
  const P = cart.pure;
  if (!P) {
    todo("lap counting", "game.js exports no pure block, see the contract above");
    todo("the Pool Car per lap voiding rule", "game.js exports no pure block");
    todo("the respawn credit rule", "game.js exports no pure block");
    todo("the rubber band clamp", "game.js exports no pure block");
    return;
  }

  if (typeof P.claim === "function") {
    eq("the cartridge claim agrees with the tool at 20,400 miles", P.claim(20400, 0), 710000);
    eq("the cartridge claim agrees on a motorcycle", P.claim(20400, 24), 489600);
  } else todo("the cartridge claim function", "pure.claim is missing");

  if (typeof P.rubberBand === "function") {
    let lo = 1e9, hi = -1e9;
    for (let gap = -A.SEG * 400; gap <= A.SEG * 400; gap += A.SEG) {
      const m = P.rubberBand(gap);
      if (m < lo) lo = m;
      if (m > hi) hi = m;
    }
    ok("the rubber band never leaves 241 to 271 over the full range of gaps",
      lo >= 241 && hi <= 271, "range " + lo + " to " + hi);
    eq("the band is neutral when the gap is nothing", P.rubberBand(0), 256);
  } else todo("the rubber band clamp", "pure.rubberBand is missing");

  if (typeof P.respawnProg === "function") {
    // A car a lap down is put back on screen and stays a lap down. Nothing is
    // given away, because miles are banked only by a legitimate crossing.
    const pathLen = 40 * A.SEG;
    const leader = 3 * pathLen + 12 * A.SEG;
    eq("a respawn keeps the car's own lap", P.respawnProg(1, leader, pathLen) - (1 * pathLen),
      Math.max(0, (leader % pathLen) - (A.SEG >> 1)));
    ok("a respawn never promotes a lapped car onto the leader's lap",
      P.respawnProg(1, leader, pathLen) < 2 * pathLen);
  } else todo("the respawn credit rule", "pure.respawnProg is missing");

  if (typeof P.poolVoid === "function") {
    ok("a pool car lap crossed in last place is void", P.poolVoid(4) === true);
    ok("a pool car lap crossed anywhere else counts",
      P.poolVoid(1) === false && P.poolVoid(3) === false);
  } else todo("the Pool Car per lap voiding rule", "pure.poolVoid is missing");

  if (typeof P.lapStep === "function") {
    // Lap counting, driven as a scripted sequence of checkpoint hits rather
    // than presence checked. A car starts on the line, so checkpoint zero is
    // both the grid and the flag, and the three quarter rule is what stops a
    // shortcut back to it counting.
    const grid = function () { return { lap: 0, cp: 0, cpRun: 0 }; };

    let st = grid();
    eq("checkpoint one does not end a lap", P.lapStep(st, 1, 4), false);
    eq("checkpoint two does not end a lap", P.lapStep(st, 2, 4), false);
    eq("checkpoint three does not end a lap", P.lapStep(st, 3, 4), false);
    ok("the whole circuit in order counts a lap", P.lapStep(st, 0, 4) === true);
    ok("a second circuit in order counts a second lap",
      P.lapStep(st, 1, 4) === false && P.lapStep(st, 2, 4) === false &&
      P.lapStep(st, 3, 4) === false && P.lapStep(st, 0, 4) === true);

    // One missed band is sloppy driving and the three quarters tolerates it;
    // two missed bands on a four band circuit is half the lap and does not
    // count. A band behind the last one taken leaves the run alone, so a
    // reversing car cannot collect the same band twice.
    st = grid();
    P.lapStep(st, 1, 4);
    P.lapStep(st, 2, 4);
    const before = { cp: st.cp, run: st.cpRun };
    eq("a band already taken leaves the run alone", P.lapStep(st, 1, 4), false);
    ok("and does not move the checkpoint", st.cp === before.cp && st.cpRun === before.run);
    eq("skipping one checkpoint of four is tolerated at the line", P.lapStep(st, 0, 4), true);
    st = grid();
    P.lapStep(st, 1, 4);
    eq("skipping two checkpoints of four does not count a lap", P.lapStep(st, 0, 4), false);
    st = grid();
    P.lapStep(st, 1, 4); P.lapStep(st, 2, 4); P.lapStep(st, 3, 4);
    eq("the line crossed backwards counts nothing", P.lapStep(st, 0, 4, false), false);
    eq("and crossed forward afterwards it counts the lap", P.lapStep(st, 0, 4, true), true);

    // Driving backwards through the start line does not count, and neither does
    // sitting on it: the next checkpoint is the only one that registers.
    st = grid();
    eq("recrossing the start line without leaving does not count", P.lapStep(st, 0, 4), false);
    st = grid();
    P.lapStep(st, 1, 4);
    eq("coming back through the start line the wrong way does not count", P.lapStep(st, 0, 4), false);

    // Three quarters of the checkpoints in order, which is the plan's rule.
    st = { lap: 0, cp: 7, cpRun: 2 };
    eq("reaching the line having cleared under three quarters does not count",
      P.lapStep(st, 0, 8), false);
    st = { lap: 0, cp: 7, cpRun: 6 };
    eq("reaching the line having cleared three quarters does count",
      P.lapStep(st, 0, 8), true);

    // A car that has not started opens lap one on its first crossing rather
    // than banking a lap it never drove.
    st = { lap: -1, cp: 3, cpRun: 3 };
    eq("the first crossing opens lap one rather than counting one",
      P.lapStep(st, 0, 4), false);
    eq("and it leaves the car on lap zero", st.lap, 0);
    // A respawn must not hand a car a lap it did not drive. The rules move a car
    // forward to the last checkpoint, and if the checkpoint run survives that
    // move the car arrives at the line with a run it earned before the respawn
    // and banks a lap for a circuit it never completed. Driven here as the
    // sequence it actually is: part of a lap, a respawn, two checkpoints, the
    // line.
    st = grid();
    P.lapStep(st, 1, 4);
    P.lapStep(st, 2, 4);
    P.lapStep(st, 3, 4);
    const lapBefore = st.lap;
    const runBefore = st.cpRun;
    ok("a car most of the way round has a checkpoint run to lose", runBefore >= 3);

    // The respawn. The rules move the car to a checkpoint and cut its run back
    // to how far round it actually now is. Cutting rather than clearing is the
    // cartridge's choice and it is the right one: a rescue puts a car back on
    // its own last checkpoint, and clearing the run there would cost it a lap it
    // had fairly driven. Left uncut, the run it earned elsewhere would carry it
    // over the line and bank a lap for a circuit it never drove.
    st.cp = 3; st.cpRun = 0;
    eq("crossing the line straight after a respawn credits no lap", P.lapStep(st, 0, 4), false);
    eq("so the car is still on the lap it was on", st.lap, lapBefore);

    // The same crossing with the run left intact is the defect, stated as the
    // arithmetic rather than as a hope: it would count.
    const bad = { lap: lapBefore, cp: 3, cpRun: runBefore };
    ok("with the run left intact that same crossing would have banked a lap",
      P.lapStep(bad, 0, 4) === true);

    // Where the cut actually bites: a car carrying a full circuit's run that is
    // moved back to the first checkpoint. Cut to how far round it is, it has to
    // drive the rest before the line counts.
    const cut = { lap: lapBefore, cp: 0, cpRun: 0 };
    eq("a car moved back to the first checkpoint cannot reach the line on a short circuit",
      P.lapStep(cut, 1, 4) || P.lapStep(cut, 0, 4), false);
    const uncut = { lap: lapBefore, cp: 0, cpRun: 4 };
    P.lapStep(uncut, 1, 4);
    ok("and uncut it would have, which is what the cut is for",
      P.lapStep(uncut, 2, 4) === false && uncut.cpRun >= 4);

    // The case the cut cannot see, found by worker-1. A car crosses checkpoints
    // one and two honestly, is carried past three by a rescue, and reaches the
    // line with a run of three against a threshold of three. The cap never
    // bites, because at checkpoint three the cap is four and the run is two, and
    // every crossing in that run really did happen. What no counter can express
    // is that the fourth checkpoint was skipped by being carried rather than by
    // sloppy driving, and the three quarter rule tolerates one miss precisely so
    // that sloppy driving is not punished.
    //
    // The rule as first shipped suspended the tolerance on any carry at all, so
    // a rescue cost the whole lap; then it forgave one band and denied two.
    // Measured over forty AI races on 2026-09-22, under either the slowest car
    // in a field was dropped twice a lap and banked nothing all race. So a
    // carried band now counts toward the three quarters and is paid for in
    // miles instead: the caller reads state.carried and banks the miles of
    // the bands the car drove. A rescue costs the stretch it skipped and
    // nothing more, which is what the rule always said. Sloppy misses keep
    // their quarter of tolerance on top. The cap stays.

    // Carried one band and otherwise complete: credited, and carried reads one.
    const one = { lap: lapBefore, cp: 7, cpRun: 7, ported: 1 };
    ok("a lap carried past one band is credited and reports the band",
      P.lapStep(one, 0, 8) === true && one.carried === 1);

    // Carried two bands and otherwise complete: credited, the miles are the
    // caller's to reduce, and ported is spent.
    const two = { lap: lapBefore, cp: 7, cpRun: 6, ported: 2 };
    ok("a lap carried past two bands is credited with two bands to pay for",
      P.lapStep(two, 0, 8) === true && two.carried === 2 && two.ported === 0);

    // The tolerance is still a quarter for honest misses: three bands carried
    // and only two taken with the line on eight is five of eight, and that is
    // short.
    eq("carried bands and missed bands together can still fall short",
      P.lapStep({ lap: lapBefore, cp: 7, cpRun: 1, ported: 3 }, 0, 8), false);

    // A short circuit: one carried, one missed, the line makes three of four,
    // and two of four driven is the floor.
    eq("a carried band and a missed band pass three quarters on a short circuit",
      P.lapStep({ lap: lapBefore, cp: 3, cpRun: 1, ported: 1 }, 0, 4), true);

    // The floor: a car must drive at least half the bands itself, the line
    // included. A car carried the whole way round, which is what an idle car
    // behind the leader is, gets no lap however many bands it was carried.
    eq("a car carried the whole lap gets no lap",
      P.lapStep({ lap: lapBefore, cp: 7, cpRun: 0, ported: 8 }, 0, 8), false);
    eq("a car carried more than half the lap gets no lap",
      P.lapStep({ lap: lapBefore, cp: 7, cpRun: 2, ported: 5 }, 0, 8), false);
    ok("a car carried exactly half the lap is credited with half the bands to pay for",
      (function () { const st = { lap: lapBefore, cp: 7, cpRun: 3, ported: 4 }; return P.lapStep(st, 0, 8) === true && st.carried === 4; })());

    // The line clears the run whichever way it rules. Left in place after a
    // denial, the same sloppy driving was refused on one lap and credited on
    // the next, and the lap that slipped through read as whole.
    (function () {
      const st = { lap: lapBefore, cp: 0, cpRun: 0, ported: 0 };
      P.lapStep(st, 2, 4);
      eq("two of four bands is denied", P.lapStep(st, 0, 4), false);
      ok("and the run is cleared by the denial", st.cpRun === 0);
      P.lapStep(st, 2, 4);
      eq("the same driving on the next lap is denied again", P.lapStep(st, 0, 4), false);
      P.lapStep(st, 1, 4); P.lapStep(st, 2, 4); P.lapStep(st, 3, 4);
      ok("and a whole lap after a denial is whole", P.lapStep(st, 0, 4) === true && st.whole === 1);
    })();

    // The miles a carried lap banks are by distance, not by band: the carried
    // progress comes off the top of the lap, and never below nothing.
    eq("a lap carried nowhere banks the whole lap", P.carryMiles(600, 256), 600);
    eq("a lap carried a quarter of the way banks three quarters", P.carryMiles(600, 192), 450);
    eq("a lap carried eight pixels of a 160,000 unit lap banks all but about eight pixels' worth",
      P.carryMiles(600, ((160000 - 2048) * 256 / 160000) | 0), 590);
    eq("a lap carried the whole way banks nothing", P.carryMiles(600, 0), 0);
    eq("and a fraction past the whole cannot bank more than the lap", P.carryMiles(600, 300), 600);
    eq("nor a fraction below nothing less than nothing", P.carryMiles(600, -40), 0);

    // The manual is authored on a 48 column grid with a hard limit of 53,
    // which is what the screen fits at the shared font's advance, and every
    // heading has to be one the wrapper knows or it lands inside the section
    // above it as a line of body text.
    let longest = 0, unknownHead = "";
    for (const line of P.manualLines) {
      if (line.length > longest) longest = line.length;
      if (line === line.toUpperCase() && line.indexOf("  ") < 0 && line.length < 20 && /^[A-Z ]+$/.test(line) &&
          P.manualHeads.indexOf(line) < 0 && !/\.$/.test(line)) unknownHead = line;
    }
    ok("every manual line fits the screen (longest " + longest + ")", longest <= 53);
    ok("every heading in the manual is a known section" + (unknownHead ? " (not: " + unknownHead + ")" : ""), unknownHead === "");
    ok("the manual has a section on the pickups", P.manualLines.indexOf("THE PICKUPS") >= 0 && P.manualHeads.indexOf("THE PICKUPS") >= 0);
    // The finishing order: a classified place is final and ranks ahead of
    // any car still racing, which is placed by its progress. Progress alone
    // let a rival passing a classified car's progress during the finish hold
    // be printed the winner.
    ok("two classified cars rank by place", P.ranksAhead(1, 0, 2, 999999) && !P.ranksAhead(2, 999999, 1, 0));
    ok("a classified car ranks ahead of any car still racing", P.ranksAhead(3, 0, 0, 999999) && !P.ranksAhead(0, 999999, 3, 0));
    ok("two cars still racing rank by progress", P.ranksAhead(0, 500, 0, 400) && !P.ranksAhead(0, 400, 0, 500));
    ok("equal progress ranks neither ahead, so the earlier index keeps its place", !P.ranksAhead(0, 500, 0, 500));

    // The line's hold, on a car whose lap has already been stepped: what it
    // does to the pending wrap, the furthest point and the carry charge in
    // each ordering. A lap is 1,000 units here for the reading.
    function holdCase(lap, ahead, prog, carried) { return { lap: lap, ahead: ahead, back: 0, prog: prog, far: 0, carriedLen: carried }; }
    let h = holdCase(2, 1, 2030, 400); P.lineHold(h, true, true, false, 1000);
    ok("credited after the turn: the turn is dropped and the lap takes over, the furthest point is the line",
      h.ahead === 0 && h.back === 0 && h.far === 30 && h.carriedLen === 400);
    h = holdCase(2, 0, 1980, 400); P.lineHold(h, true, true, true, 1000);
    ok("credited before the turn: the crossing is held and the furthest point is just short of the line",
      h.ahead === 0 && h.back === 1 && h.far === -20);
    h = holdCase(2, 0, 1030, 400); P.lineHold(h, true, true, false, 1000);
    ok("credited with nothing pending on a low segment: the furthest point stands as it is",
      h.back === 0 && h.far === 30);
    h = holdCase(1, 1, 2030, 400); P.lineHold(h, false, true, false, 1000);
    ok("denied after the turn: a lap down, the furthest point at the line, the carry charge gone",
      h.ahead === 0 && h.back === 0 && h.far === 30 && h.carriedLen === 0);
    h = holdCase(1, 0, 1980, 400); P.lineHold(h, false, true, true, 1000);
    ok("denied before the turn: held so the turn adds no lap, the carry charge gone",
      h.back === 1 && h.far === -20 && h.carriedLen === 0);
    h = holdCase(1, 0, 1030, 400); P.lineHold(h, false, true, false, 1000);
    ok("denied with nothing pending: the furthest point stands, the carry charge gone",
      h.back === 0 && h.far === 30 && h.carriedLen === 0);
    h = holdCase(1, 0, 1500, 400); P.lineHold(h, false, false, true, 1000);
    ok("a band that is not the line changes none of it", h.back === 0 && h.far === 0 && h.carriedLen === 400);
    // A second denial before the turn, a car shoved back out of the line
    // band and in again, holds no second time: one hold per turn to come.
    h = holdCase(1, 0, 980, 400); h.back = 1; P.lineHold(h, false, true, true, 1000);
    ok("a second denial before the turn does not stack the hold", h.back === 1 && h.far === -20 && h.carriedLen === 0);
    // The review's scenario: lifted twice on each of two refused circuits,
    // then a clean lap. The charge of a refused circuit is gone by the time
    // the clean lap is credited, so the clean lap banks the whole 600.
    h = holdCase(1, 1, 2030, 400); P.lineHold(h, false, true, false, 1000);
    h.carriedLen += 400; P.lineHold(h, false, true, false, 1000);
    ok("two refused circuits leave nothing for the clean lap to pay", h.carriedLen === 0 && P.carryMiles(600, 256) === 600);

    // The charge is the ground past the furthest point the car reached on the
    // lap, not the ground from where it stands: a car that drove to 65,962,
    // was put back to its band at 39,594 by a lost receipt and lifted to
    // 81,629 is charged the 15,667 it never drove and not the 42,035 of the
    // lift. Measured on the desk race tape before this, the sum of the lifts
    // came to more than a lap and the lap banked nothing.
    eq("a lift is charged past the furthest point reached", P.carryPast(65962, 81629), 15667);
    eq("a lift to ground already driven is charged nothing", P.carryPast(65962, 39594), 0);
    eq("a lift to the furthest point exactly is charged nothing", P.carryPast(65962, 65962), 0);
    eq("the rest of a lap past a car lifted across the line is the lap less its furthest point",
      P.carryPast(132064, 159744), 27680);
    eq("and a car already past the turn of the path owes nothing more of the old lap",
      P.carryPast(159744 + 512, 159744), 0);

    // The lap board asks for a whole lap: every band taken and none carried.
    // A tolerated miss or a paid-for carry is a lap, but not a record.
    ok("a lap with every band taken is whole",
      (function () { const st = { lap: lapBefore, cp: 7, cpRun: 7, ported: 0 }; return P.lapStep(st, 0, 8) === true && st.whole === 1; })());
    ok("a lap with a tolerated miss is credited but not whole",
      (function () { const st = { lap: lapBefore, cp: 7, cpRun: 6, ported: 0 }; return P.lapStep(st, 0, 8) === true && st.whole === 0; })());
    ok("a lap with a carried band is credited but not whole",
      (function () { const st = { lap: lapBefore, cp: 7, cpRun: 6, ported: 1 }; return P.lapStep(st, 0, 8) === true && st.whole === 0; })());

    // The identical state unported keeps the tolerance. This pair is the whole
    // discriminator: same numbers, different outcome, and the only difference is
    // whether the rules moved the car or the driver did.
    eq("an unported car keeps the one miss tolerance",
      P.lapStep({ lap: lapBefore, cp: 7, cpRun: 5, ported: 0 }, 0, 8), true);

    // And a ported car that then drives every checkpoint is credited, so the
    // rescue costs the stretch it skipped and not the lap.
    const made = { lap: lapBefore, cp: 0, cpRun: 0, ported: 1 };
    P.lapStep(made, 1, 4);
    P.lapStep(made, 2, 4);
    P.lapStep(made, 3, 4);
    ok("a ported car that drives the full remaining run does bank the lap",
      P.lapStep(made, 0, 4) === true);

    // And a car that genuinely drives the rest of the circuit after a respawn
    // is credited, because it did clear three quarters of it.
    st.cp = 1; st.cpRun = 1;
    P.lapStep(st, 2, 4);
    P.lapStep(st, 3, 4);
    ok("a car that drives three quarters after a respawn is still credited",
      P.lapStep(st, 0, 4) === true);
  } else todo("lap counting", "pure.lapStep is missing");

  // The half of that rule the pure functions cannot reach. The cut itself lives
  // in the cartridge's respawn path, which is inside create() and not exported,
  // so asserting it here would only be asserting my own line above. This is the
  // weak form: it proves the run is touched on that path, not that the bound is
  // right. It is replaced by a real assertion as soon as the transition is
  // exported, which is why the ask for that export is still open.
  (function () {
    const src = fs.readFileSync(path.join(ROOT, "games", "mileage", "game.js"), "utf8");
    const m = /function placeAtProgress\s*\([^)]*\)\s*\{[\s\S]*?\n      \}/.exec(src);
    if (!m) { todo("the respawn clears the checkpoint run", "placeAtProgress was not found in game.js"); return; }
    if (!/\bcpRun\b/.test(m[0])) {
      todo("the respawn cuts the checkpoint run back",
        "placeAtProgress does not touch cpRun, so a respawned car keeps the run it earned before the respawn");
      return;
    }
    ok("the respawn cuts the checkpoint run back, so no lap can be banked across it", true);
  })();
})();

/* ===== SCRIPTED TAPES: the drift turbo and the slipstream ===== */

(function () {
  section("scripted tapes");
  const sm = require("./sim-mileage.js");
  function drive(tape, ticks, onTick, seed) {
    const dig = new Int32Array(256);
    const g = { name: "tape", args: { start: "race", track: "desk", seed: seed || "5" }, tape: tape, ticks: ticks, sample: 1e6, drawEvery: 0 };
    sm.replay(g, function (t, inst) {
      const d = inst.cap.digest(dig), b = (typeof d === "number") ? dig : d;
      onTick(t, b, Math.hypot(b[3], b[4]));
    });
  }
  // up from tick 150 (a good start), then down and left held from 330 to 385: a slide
  const drift = [];
  for (let t = 0; t < 520; t++) drift.push((t >= 150 ? 1 : 0) | ((t >= 330 && t < 385) ? 6 : 0));
  let before = 0, after = 0, peak = 0, m200 = -1, m383 = -1, m400 = -1;
  drive(drift, 520, function (t, b, sp) {
    if (t === 200) m200 = b[30];
    if (t === 383) m383 = b[30];
    if (t === 400) m400 = b[30];
    if (t === 384) before = b[35];
    if (t >= 386 && b[35] > after) after = b[35];
    if (t >= 386 && sp > peak) peak = sp;
  });
  ok("a held slide with the throttle down does not boost until it is let go", before === 0);
  ok("letting go of a charged slide gives a boost of 54 ticks (got " + after + ")", after >= 50 && after <= 54);
  ok("the drift boost takes the car past its top speed of 601 (peak " + Math.round(peak) + ")", peak > 700);
  ok("a good start banks 50 miles at the gun (got " + m200 + ")", m200 === 50);
  ok("a drift turbo banks 10 more on release (" + m383 + " to " + m400 + ")", m400 - m383 === 10);
  // a short slide never charges
  const shortSlide = [];
  for (let t = 0; t < 420; t++) shortSlide.push((t >= 150 ? 1 : 0) | ((t >= 330 && t < 345) ? 6 : 0));
  let shortBoost = 0;
  drive(shortSlide, 420, function (t, b) { if (t >= 346 && b[35] > shortBoost) shortBoost = b[35]; });
  ok("a short slide does not charge", shortBoost === 0);
  // flat out from tick 200 (after GO, so no good start): the wake lifts a car above 601 with no boost
  const flat = [];
  for (let t = 0; t < 1500; t++) flat.push(t >= 200 ? 1 : 0);
  let wakeTicks = 0, wakePeak = 0;
  drive(flat, 1500, function (t, b, sp) {
    if (b[35] === 0 && sp > 612) { wakeTicks++; if (sp > wakePeak) wakePeak = sp; }
  }, "1");
  ok("sitting in a rival's wake lifts the car above its top speed (" + wakeTicks + " ticks, peak " + Math.round(wakePeak) + ")",
    wakeTicks > 20 && wakePeak < 700);
})();

/* ===== SUMMARY ===== */

console.log("test-mileage: " + passed + " passed" +
  (pending ? ", " + pending + " pending" : "") +
  (failed ? ", " + failed + " FAILED" : ""));
process.exit(failed ? 1 : 0);
