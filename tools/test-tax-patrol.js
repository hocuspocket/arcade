// Unit checks for cartridge 04, Tax Patrol.
//
//   node tools/test-tax-patrol.js
//
// No framework, the same shape as tools/test-paper-storm.js: an assert helper, a count,
// a non zero exit on failure.
//
// The generated assets: the palette leaves the cover's range alone, one light block per
// hour, projection tables that walk outward, a sine table that is the sine, every sprite
// the game blits at the count it expects.
// The world bank: the size, a flat water surface, every colour a land or water entry.
// The rules, from the cartridge's own pure block: the jet never goes below the floor or
// above the ceiling whatever the stick does, missiles reach what they chase, the grade
// and the light move the right way.
// The game itself, headless (tools/sim-tax-patrol.js): the bot pilot files every day before
// sunset, an untouched day ends at sunset, a run replays to the same state, and what a frame
// draws stays under the console's budget.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const A = require(path.join(ROOT, "games", "tax-patrol", "assets.js"));
/* each bank adds its world to TAX_PATROL_WORLDS at its index; under node each file has its own array */
const WORLD = require(path.join(ROOT, "games", "tax-patrol", "banks", "world.js"))[0];
const CITYW = require(path.join(ROOT, "games", "tax-patrol", "banks", "city.js"))[1];
const DAYS = require(path.join(ROOT, "games", "tax-patrol", "src", "days.js"));
const LIGHT = require(path.join(ROOT, "games", "tax-patrol", "src", "light.js"));
const B = require("./build-tax-patrol.js");
const SIM = require("./sim-tax-patrol.js");
const SG = require("./sim-common.js");

let passed = 0, failed = 0, group = "";
function section(name) { group = name; }
function ok(what, cond, detail) {
  if (cond) { passed++; return true; }
  failed++;
  console.log("FAIL  " + group + ": " + what + (detail === undefined ? "" : "  " + detail));
  return false;
}
function eq(what, got, want) { return ok(what, got === want, "got " + got + ", expected " + want); }

/* ===== THE SHIM AND THE CARTRIDGE, WITHOUT A BROWSER ===== */
function loadShim() {
  const src = fs.readFileSync(path.join(ROOT, "runtime", "console-shim.js"), "utf8");
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx.HOCUS.emu;
}
const EMU = loadShim();
const fx = EMU.fx;
function loadCartridge() {
  let cart = null;
  const AX = function () { throw new Error("create() is not run here"); };
  AX.cover = function (f) { return f; };
  AX.emu = EMU;
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array, Error: Error,
    TAX_PATROL_ASSETS: A, HOCUS: AX, ROM: { register: function (c) { cart = c; }, font: { glyphs: {} } } };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "games", "tax-patrol", "game.js"), "utf8"), ctx);
  return cart;
}

/* ===== ASSETS ===== */
section("assets");
eq("the palette is 256 entries", A.palette.length, 768);
let coverClean = true;
for (let i = 120 * 3; i < 160 * 3; i++) if (A.palette[i] !== 0) coverClean = false;
ok("the palette leaves 120 to 159 to the menu cover", coverClean);
eq("one light block per hour", A.light.length, LIGHT.length);
ok("every light block is a whole palette", A.light.every(function (b) { return b.length === 768; }));
let uiSame = true;
A.light.forEach(function (b) { for (let i = 3; i < 16 * 3; i++) if (b[i] !== A.palette[i]) uiSame = false; });
ok("the HUD's colours do not change with the light", uiSame);
ok("the sun sinks through the day", A.sunElev.every(function (v, k) { return k === 0 || v < A.sunElev[k - 1]; }) && A.sunElev[A.sunElev.length - 1] === 0);
const P = A.proj;
ok("projection steps walk outward", Array.prototype.every.call(P.z, function (v, k) { return k === 0 || v > P.z[k - 1]; }));
ok("reciprocals shrink with depth", Array.prototype.every.call(P.inv, function (v, k) { return k === 0 || v <= P.inv[k - 1]; }));
ok("fog runs from 0 to 16", P.fog[0] === 0 && P.fog[P.count - 1] === 16 && Array.prototype.every.call(P.fog, function (v, k) { return k === 0 || v >= P.fog[k - 1]; }));
eq("a column angle for each of the 160 columns", P.ang.length, P.cols);
ok("the column angles are symmetric", P.ang[0] === -P.ang[P.cols - 1]);
eq("the step count is the one the game bins by", P.bin, 8);
ok("the sine table is the sine, out of 16384", A.sin.length === 1024 && A.sin[0] === 0 && A.sin[256] === 16384 && A.sin[768] === -16384);
eq("chase frames: every roll at every pitch", A.jet.chase.length, A.jet.rolls * A.jet.pitches);
eq("top frames: one per heading", A.jet.top.length, A.jet.headings);
ok("the roll table names a frame for every angle", A.jet.rollIdx.length === 256 && Array.from(A.jet.rollIdx).every(function (k) { return k < A.jet.rolls; }));
ok("the roll table is fine through an ordinary bank: a new frame at least every 6 degrees within 45", (function () {
  let runs = 0, last = A.jet.rollIdx[0], run = 0;
  for (let a = 0; a <= 32; a++) { if (A.jet.rollIdx[a] === last) run++; else { runs = Math.max(runs, run); run = 1; last = A.jet.rollIdx[a]; } }
  return Math.max(runs, run) <= 5;
})());
ok("the pitch table names a frame for every pitch", A.jet.pitchIdx.length === 65 && A.jet.pitchIdx[0] === 0 && A.jet.pitchIdx[64] === A.jet.pitches - 1);
ok("every jet frame carries its nozzles and wingtips", A.jet.chase.concat(A.jet.top, [A.jet.cover]).every(function (s) { return s.pts && s.pts.length === 8; }));
eq("two frames for every return size", A.returns.length, A.returnW.length * 2);
eq("a puff for every radius, shape and lighting", A.puffs.length, A.puffR.length * A.puffShapes * A.puffLights);
eq("smoke: three tones of four sizes", A.smoke.length, 12);
ok("every sprite's data is its size", [].concat(A.jet.chase, A.jet.top, A.returns, A.puffs, A.smoke, A.spark, A.flame).every(function (s) { return s.data.length === s.w * s.h; }));
eq("a logo sprite for each letter of PATROL", A.logo.letters.length, 6);
ok("the logo's colours sit outside the range the light blends", A.idx.logo.shadow >= 176 && A.idx.logo.wingDark < 200);
ok("the light blocks leave the logo's colours alone", A.light.every(function (b) { for (let i = 176 * 3; i < 195 * 3; i++) if (b[i] !== A.palette[i]) return false; return true; }));
eq("the days are the source's", A.days.length, DAYS.length);
ok("no day asks for more returns than the pool holds", DAYS.every(function (d) { return d.returns <= 20; }));
ok("the build's projection constants are the assets'", A.proj.focal === B.FOCAL && A.proj.vs === B.VS);

/* ===== THE WORLD ===== */
section("world");
eq("the world is the assets' size", WORLD.size, A.world.size);
eq("heights for every texel", WORLD.height.length, WORLD.size * WORLD.size);
let below = 0, badColour = 0, water = 0;
const LAND_LO = A.idx.land.sand, LAND_HI = A.idx.land.snow + 5;
for (let i = 0; i < WORLD.height.length; i++) {
  if (WORLD.height[i] < A.world.water) below++;
  const c = WORLD.colour[i];
  const isWater = c >= A.idx.water && c < A.idx.glint + 4;
  if (isWater) water++;
  if (!isWater && !(c >= LAND_LO && c < LAND_HI)) badColour++;
}
eq("the water's surface is flat: nothing renders below it", below, 0);
eq("every texel is a land or a water colour", badColour, 0);
ok("about two fifths of the world is water", water > WORLD.height.length * 0.3 && water < WORLD.height.length * 0.5, water);
/* the harbour city */
eq("the city is the assets' size", CITYW.size, A.world.size);
(function () {
  let water = 0, tall = 0, town = 0;
  for (let i = 0; i < CITYW.height.length; i++) {
    if (CITYW.height[i] <= A.world.water) water++;
    if (CITYW.height[i] >= A.world.water + 6 + 36) tall++;
    const c = CITYW.colour[i];
    if (c >= A.idx.town.asphalt && c < A.idx.town.asphalt + 25) town++;
  }
  ok("the city has a bay and a sea, about a fifth of it", water > CITYW.height.length * 0.12 && water < CITYW.height.length * 0.32, water);
  ok("the city has towers downtown", tall > 1000, tall);
  ok("most of the city is drawn in its own materials", town > CITYW.height.length * 0.4, town);
  ok("every day names a world there is, and a place", DAYS.every(function (d) { return d.world >= 0 && d.world < 3 && typeof d.where === "string" && d.where.length > 0; }));
  ok("day 2 is over the harbour city", DAYS[1].world === 1);
})();

/* ===== THE RULES ===== */
section("rules");
const cart = loadCartridge();
ok("game.js registers", !!cart && cart.id === "tax-patrol");
eq("the title is the one the smoke test looks for", cart.title, "TAX PATROL");
eq("assets are served from the cartridge folder", cart.base, "games/tax-patrol/");
ok("the world loads with the first launch", cart.load && cart.load[0] === "banks/world.js");
ok("A burns, B fires, C switches view, D rolls", cart.buttons.a === "BURNER" && cart.buttons.b === "MISSILE" && cart.buttons.c === "VIEW" && cart.buttons.d === "ROLL");
ok("the manual explains the missiles and the sunset", /MISSILE/.test(cart.manual()) && /SUN/.test(cart.manual()));
const R = cart.pure;
ok("sin and cos agree with the table", R.sinA(16384) === 16384 && R.cosA(0) === 16384 && R.cosA(32768) === -16384);
ok("wrapDelta takes the short way round", R.wrapDelta(10 << 8) === 10 << 8 && R.wrapDelta((512 - 10) << 8) === -(10 << 8));
(function () {
  /* whatever the stick does, the jet stays between the floor and the ceiling */
  const j = { x: 256 << 8, y: 256 << 8, z: 200 << 8, yaw: 0, pitch: 0, bank: 0, speed: 140, roll: 0, rollT: 0, rollDir: 1, pulling: 0 };
  let s = 12345, low = 1e9, high = -1e9, keys = 0, hold = 0, pulled = 0;
  for (let t = 0; t < 40000; t++) {
    if (hold-- <= 0) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; keys = s & 31; hold = 10 + (s >>> 24) % 90; }
    R.flightStep(j, keys, WORLD.height);
    const g = R.groundAt(WORLD.height, j.x, j.y);
    const above = (j.z >> 8) - g;
    if (above < low) low = above;
    if (j.z > high) high = j.z;
    if (j.pulling) pulled++;
  }
  ok("40000 ticks of random stick never put the jet below the floor", low >= R.FLOOR, "lowest " + low);
  /* and over the city's towers, which rise straight up from the street */
  const k = { x: 256 << 8, y: 256 << 8, z: 200 << 8, yaw: 0, pitch: 0, bank: 0, speed: 140, roll: 0, rollT: 0, rollDir: 1, pulling: 0 };
  let lowC = 1e9;
  s = 777; hold = 0;
  for (let t = 0; t < 40000; t++) {
    if (hold-- <= 0) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; keys = s & 31; hold = 10 + (s >>> 24) % 90; }
    R.flightStep(k, keys, CITYW.height);
    const a = (k.z >> 8) - R.groundAt(CITYW.height, k.x, k.y);
    if (a < lowC) lowC = a;
  }
  ok("nor over the city's towers", lowC >= R.FLOOR, "lowest " + lowC);
  ok("nor above the ceiling", high <= R.CEIL);
  ok("the pull-up did some work", pulled > 0);
})();
(function () {
  /* a dive held at full speed into rising ground still clears it */
  const j = { x: 0, y: 0, z: 255 << 8, yaw: 0, pitch: 0, bank: 0, speed: 260, roll: 0, rollT: 0, rollDir: 1, pulling: 0 };
  let low = 1e9;
  for (let t = 0; t < 6000; t++) { R.flightStep(j, R.K.DOWN | R.K.BURN, WORLD.height); const a = (j.z >> 8) - R.groundAt(WORLD.height, j.x, j.y); if (a < low) low = a; }
  ok("a held dive on the burner never meets the ground", low >= R.FLOOR, "lowest " + low);
})();
(function () {
  /* a missile chasing a point gets there */
  const m = { vx: 600, vy: 0, vz: 0 };
  let x = 0, y = 0, z = 0;
  const tx = 60 << 8, ty = 80 << 8, tz = 10 << 8;
  let t = 0;
  for (; t < 300; t++) {
    R.homingStep(m, tx - x, ty - y, tz - z, fx);
    x += m.vx; y += m.vy; z += m.vz;
    if (R.grabbed(tx - x, ty - y, 0, 4 << 8)) break;
  }
  ok("a missile reaches a target off to one side", t < 300, "ticks " + t);
})();
ok("more daylight left is never a worse grade", (function () { let prev = 9; for (let l = 0; l <= 6000; l += 100) { const g = R.gradeOf(l, 6000, fx); if (g > prev) return false; prev = g; } return true; })());
ok("medals: none below bronze, gold needs the most daylight left, and more is never worse", (function () { let prev = 0; for (let l = 0; l <= 6000; l += 50) { const m = R.medalOf(l, 6000, 0); if (m < prev) return false; prev = m; } return R.medalOf(0, 6000, 0) === 0 && R.medalOf(6000, 6000, 0) === 3 && R.medalOf(R.parOf(6000, 0, 0), 6000, 0) === 1 && R.medalOf(R.parOf(6000, 1, 0), 6000, 0) === 2 && R.medalOf(R.parOf(6000, 2, 0), 6000, 0) === 3; })());
ok("medals: the windy day asks for less daylight than a calm one, and the others are unchanged", R.medalAt(3, 0) < R.medalAt(0, 0) && R.medalAt(3, 2) < R.medalAt(0, 2) && R.medalAt(1, 1) === R.medalAt(0, 1));
ok("hard medals: each target asks for more daylight than the normal one, on a calm and a windy day", [0, 3, 4].every(function (d) { return [0, 1, 2].every(function (m) { return R.medalAt(d, m, 1) > R.medalAt(d, m, 0) && R.parOf(6000, m, d, 1) > R.parOf(6000, m, d, 0); }); }) && R.medalOf(R.parOf(6000, 2, 0, 0), 6000, 0, 1) < 3);
/* the slip cue: one falling two-note as daylight left crosses a target, never for a medal already banked */
(function () {
  function slips(hard, save, m) {
    const inst = SIM.boot({ start: "day", day: "1", fly: "1" });
    const con = inst.cap.con, S = inst.game.__bot().S;
    if (save) con.save.write(save);
    let n = 0; const real = con.snd.seq;
    con.snd.seq = function (rows) { if (rows && rows[0] && rows[0][2] === 392 && rows.length === 2) n++; return real.apply(con.snd, arguments); };
    S.hard = hard;
    S.elapsed = DAYS[0].ticks - R.parOf(DAYS[0].ticks, m, 0, hard) - 2;
    for (let i = 0; i < 6; i++) { SG.feed(inst.input, 0); inst.game.update(); }
    con.snd.seq = real;
    return S.mode === 2 ? n : -1;
  }
  const banked = new Uint8Array(256); banked[0] = 0xA7; banked[23] = 0xD3; banked[18] = 3;
  const hbanked = new Uint8Array(256); hbanked[0] = 0xA7; hbanked[29] = 0xE1; hbanked[24] = 3;
  for (let m = 0; m < 3; m++) {
    eq("slip cue fires once crossing target " + m, slips(0, null, m), 1);
    eq("slip cue is silent for a banked medal, target " + m, slips(0, banked, m), 0);
    eq("hard: slip cue fires once crossing target " + m, slips(1, banked, m), 1);
    eq("hard: slip cue is silent for a banked hard medal, target " + m, slips(1, hbanked, m), 0);
  }
})();
ok("wind: calm days none, day 4 steady from the east, day 5 turns round at midday", R.windDir(0, 100, 4500) === 0 && R.windDir(3, 100, 6000) === -256 && R.windDir(4, 0, 5700) < 0 && R.windDir(4, 5700, 5700) > 0 && R.windDir(4, 2850, 5700) === 0);
ok("all the daylight left is an S, none a C", R.gradeOf(6000, 6000, fx) === 0 && R.gradeOf(0, 6000, fx) === 3);
ok("the light starts at the first hour and ends on the last", R.lightAt(0, 6000, 4, fx) === 0 && R.lightAt(6000, 6000, 4, fx) === ((2 << 9) | 256));

/* ===== THE GAME, HEADLESS ===== */
section("game");
function flyDay(d, pilot, drawEvery) {
  const inst = SIM.boot({ start: "day", day: String(d), fly: "1" });
  let st = inst.cap.stats(), t = 0, worstSamples = 0, worstSprite = 0;
  const cap = DAYS[d - 1].ticks + 10;
  for (; t < cap; t++) {
    SG.feed(inst.input, pilot ? SIM.botKeys(inst, t) : 0);
    inst.game.update();
    if (drawEvery && (t % drawEvery) === 0) { inst.game.draw(); const s = inst.cap.stats(); if (s.samples > worstSamples) worstSamples = s.samples; if (s.spritePx > worstSprite) worstSprite = s.spritePx; }
    st = inst.cap.stats();
    if (st.mode !== 2) break;
  }
  return { st: st, worstSamples: worstSamples, worstSprite: worstSprite };
}
[1, 2, 5].forEach(function (d) {
  const r = flyDay(d, true, 20);
  ok("the bot files day " + d + " before sunset", r.st.mode === 3 && r.st.got === r.st.need, JSON.stringify(r.st));
  ok("day " + d + " leaves the bot most of its daylight, so a person has room", r.st.elapsed < DAYS[d - 1].ticks * 0.6, r.st.elapsed + " of " + DAYS[d - 1].ticks);
  /* the console's draw is 8 ms; these are the two things it scales with */
  ok("day " + d + ": the voxel walk stays inside its table", r.worstSamples <= A.proj.count * A.proj.cols, r.worstSamples);
  ok("day " + d + ": sprite pixels a frame stay under 60000", r.worstSprite < 60000, r.worstSprite);
});
/* a day filed with under a second of daylight left is a dusk filing; one with more is an ordinary filing.
   The returns refund daylight as they are collected, so the clock is set back by what the first probe saw refunded. */
(function () {
  function file(elapsed) {
    const inst = SIM.boot({ start: "day", day: "1", fly: "1" }), g = inst.game;
    for (let i = 0; i < 5; i++) { SG.feed(inst.input, 0); g.update(); }
    const S = g.__bot().S; S.elapsed = elapsed;
    g.key({ key: "e" });
    return S;
  }
  const T = DAYS[0].ticks, refund = file(T).result - 0;
  [[30, true], [59, true], [60, false], [300, false]].forEach(function (c) {
    const S = file(T + refund - c[0]);
    ok("filing with " + c[0] + " ticks left " + (c[1] ? "is" : "is not") + " a dusk filing", S.mode === 3 && S.result === c[0] && (S.result < 60) === c[1], S.mode + " " + S.result);
  });
})();
(function () {
  const r = flyDay(1, false, 0);
  ok("an untouched day ends at sunset", r.st.mode === 4 && r.st.elapsed === DAYS[0].ticks, JSON.stringify(r.st));
})();
(function () {
  function roll() {
    const tape = [];
    let s = 777;
    for (let t = 0; t < 1500; t++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; tape.push((s & 0x1f) | (t % 300 === 150 ? (1 << SG.KEY.b) << 16 : 0)); }
    const inst2 = SIM.boot({ start: "day", day: "2", fly: "1" });
    return SG.run(inst2, 1500, tape, 50).stateRoll;
  }
  eq("the same tape gives the same state, twice", roll(), roll());
})();

console.log("test-tax-patrol: " + passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
