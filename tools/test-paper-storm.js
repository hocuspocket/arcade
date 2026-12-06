// Unit checks for cartridge 02, Paper Storm.
//
//   node tools/test-paper-storm.js
//
// No framework and no dependency, the same shape as tools/test-mileage.js: an
// assert helper, a count, a non zero exit on failure. It checks the things the
// browser cannot tell you quickly.
//
// The tables. Fourteen flight patterns that every stage may spawn, eight schemes,
// nine boss records, four stage scripts with a checkpoint, a mid-boss and an end
// boss each, ranks in descending order.
//
// The generated assets. Palette bands respected, five scenery blocks of the same
// 48 slots, every sprite the cartridge blits present with the frame count it
// expects, grids that never touch the border the outline is baked into.
//
// The rules, run from the cartridge's own pure block under node: pathStep against
// the shim's own sine table (the tool's bounds must match what the game flies),
// the chain table, the shot and speed tables, damage, drops, scoring, ranks and
// the checkpoint rule.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "games", "paper-storm", "src");
const A = require(path.join(ROOT, "games", "paper-storm", "assets.js"));
const B = require("./build-paper-storm.js");
const PALETTE = require(path.join(SRC, "palette.js"));
const SPRITES = require(path.join(SRC, "sprites.js"));
const PATTERNS = require(path.join(SRC, "patterns.js"));
const ENEMIES = require(path.join(SRC, "enemies.js"));
const STAGES = require(path.join(SRC, "stages.js"));

let passed = 0, failed = 0, pending = 0;
let group = "";

function section(name) { group = name; }
function ok(what, cond, detail) {
  if (cond) { passed++; return true; }
  failed++;
  console.log("FAIL  " + group + ": " + what + (detail === undefined ? "" : "  " + detail));
  return false;
}
function eq(what, got, want) { return ok(what, got === want, "got " + got + ", expected " + want); }
function todo(what, why) { pending++; console.log("PENDING  " + group + ": " + what + "  " + why); }

/* ===== THE SHIM, LOADED WITHOUT A BROWSER ===== */

function loadShim() {
  const src = fs.readFileSync(path.join(ROOT, "runtime", "console-shim.js"), "utf8");
  const ctx = { console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Int16Array: Int16Array };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  if (!ctx.HOCUS || !ctx.HOCUS.emu) throw new Error("runtime/console-shim.js did not define HOCUS.emu");
  return ctx.HOCUS.emu;
}
const EMU = loadShim();
const fx = EMU.fx, rng = EMU.rng;
const ONE = A.ONE;

/* ===== THE SCREEN THE TABLES ASSUME ===== */
// Mirrors the TUNING banner in game.js. If one of these moves there, it moves
// here in the same diff, which is the point.
const W = 320, HUD_H = 16, PLAY_BOT = 240;
const EN_HW = 7, SHOT_POOL = 9, EN_LIFE = 1800;
const SEG = A.SEG, STRIDE = A.SEG_STRIDE, EVS = A.EV_STRIDE, OP = A.OP;

/* ===== FIXED POINT ===== */

section("fixed point");
(function () {
  eq("ONE is 256", ONE, 256);
  eq("fx.ONE agrees with assets", fx.ONE, ONE);
  eq("sin at a quarter turn is ONE", fx.sin(64), ONE);
  eq("cos at zero is ONE", fx.cos(0), ONE);
  ok("the tool and the game agree on the segment layout", STRIDE === 8 && EVS === 10 && SEG.LINE === 1 && SEG.LEAVE === 6);
})();

/* ===== PALETTE ===== */

section("palette");
(function () {
  eq("768 bytes of RGB", A.palette.length, 768);
  const inBand = function (v, band) { return v >= band[0] && v <= band[1]; };
  ["ui", "player", "boss", "hero", "fx"].forEach(function (g) {
    let all = true;
    Object.keys(A[g]).forEach(function (k) { if (!inBand(A[g][k], PALETTE.bands[g])) all = false; });
    ok("every " + g + " colour sits in its band", all);
  });
  ok("ink is an index the sprite outline can use", A.ui.ink > 0 && A.ui.ink < 16);
  eq("the scenery bank starts at 16", A.scenery.base, 16);
  eq("48 scenery slots", A.scenery.count, 48);
  const blockNames = Object.keys(PALETTE.scenery).concat(Object.keys(PALETTE.light));
  eq("a colour block for every old scenery block and every hour", A.scenery.blocks.length, blockNames.length);
  ok("every block is 48 colours", A.scenery.blocks.every(function (b) { return b.length === 48 * 3; }));
  ok("blocks are named in source order, the old ones first", A.scenery.names.join(",") === blockNames.join(","));
  let scOk = true;
  PALETTE.sceneryKeys.forEach(function (k, i) { if (A.sc[k] !== 16 + i) scOk = false; });
  ok("sc maps every slot name to its index", scOk);
  let rsOk = PALETTE.rampKeys.length === 48;
  PALETTE.rampKeys.forEach(function (k, i) { if (A.rs[k] !== 16 + i) rsOk = false; });
  ok("rs maps the 48 ramp names to the same slots", rsOk);
  ok("the ramp names are the scenery kit's, in its order", PALETTE.rampKeys.join(",") === require("./evaders-scenery/kit.js").SLOTS.join(","));
  /* the shade tables: a scenery colour goes to a scenery colour, everything else to itself, and a
     quarter painted in ramps darkens down its ramp and never across into another */
  eq("a dark and a lite table for every stage", A.shade.dark.length + A.shade.lite.length, A.stages.length * 2);
  let idOk = true, inOk = true, rampOk = true;
  const KIT = require("./evaders-scenery/kit.js");
  A.stages.forEach(function (st, n) {
    [A.shade.dark[n], A.shade.lite[n]].forEach(function (t) {
      for (let i = 0; i < 256; i++) { if ((i < 16 || i > 63) && t[i] !== i) idOk = false; if (i >= 16 && i <= 63 && (t[i] < 16 || t[i] > 63)) inOk = false; }
    });
    if (st.ramps) Object.keys(KIT.RAMPS).forEach(function (r) {
      const b = 16 + KIT.RAMPS[r][0], c = KIT.RAMPS[r][1];
      for (let i = 0; i < c; i++) { if (A.shade.dark[n][b + i] !== b + Math.max(0, i - 1)) rampOk = false; if (A.shade.lite[n][b + i] !== b + Math.min(c - 1, i + 1)) rampOk = false; }
    });
  });
  ok("shade tables leave everything outside the scenery band alone", idOk);
  ok("shade tables keep scenery inside the scenery band", inOk);
  ok("a ramp quarter's tables step along each ramp", rampOk);
  ok("every shadow mask is all tag and no colour", A.shade.ovals.every(function (m) { return Array.prototype.every.call(m.data, function (v) { return v === 0 || v === 0x40; }); }));
  ok("every glow mask is tag 2", A.shade.glows.every(function (m) { return Array.prototype.every.call(m.data, function (v) { return v === 0 || v === 0x80; }); }));
  eq("one evader base per scheme", A.evaderBase.length, A.enemies.length);
  ok("evader bases are eight apart inside the evaders band",
    A.evaderBase.every(function (b, i) { return inBand(b, PALETTE.bands.evaders) && inBand(b + 7, PALETTE.bands.evaders) && (i === 0 || b === A.evaderBase[i - 1] + 8); }));
  ok("index 0 is black", A.palette[0] === 0 && A.palette[1] === 0 && A.palette[2] === 0);
})();

/* ===== SPRITES ===== */

section("sprites");
(function () {
  const inHero = function (v) { return v >= PALETTE.bands.hero[0] && v <= PALETTE.bands.hero[1]; };
  const ART = JSON.parse(fs.readFileSync(path.join(SRC, "art", "art.json"), "utf8"));
  const need = { drone: 4, life: 1, wing: 2, smallShell: 1, shot: 1, notice: 1, letter: 1, pellet: 1, boom: 3, coin: 1, pickup: 4, aura: 2 };
  A.bosses.forEach(function (b) { need[b.spr] = b.pal < 0 ? 2 : 1; });
  Object.keys(A.art.of).forEach(function (k) { need[k] = 1; });
  Object.keys(need).forEach(function (n) {
    const s = A.sprites[n];
    if (!ok("sprite " + n + " is generated", Array.isArray(s) && s.length === need[n], s ? s.length + " frames" : "missing")) return;
    let shape = true;
    s.forEach(function (f) {
      const painted = A.art.of[n] !== undefined;
      if (f.w <= 0 || f.h <= 0 || f.w > (painted ? 240 : 64) || f.h > (painted ? 96 : 32) || f.data.length !== f.w * f.h) shape = false;
      if (f.ax < 0 || f.ax > f.w || f.ay < 0 || f.ay > f.h) shape = false;
    });
    ok("sprite " + n + " frames are w by h within 64 by 32 (a painting 240 by 96) with the anchor inside", shape);
  });
  eq("one evader set per scheme", A.sprites.evaders.length, A.enemies.length);
  ok("every scheme has two frames of the same size, at most 32 by 32, anchored at the middle",
    A.sprites.evaders.every(function (frames) { return frames.length === 2 && frames.every(function (f) { return f.w === frames[0].w && f.h === frames[0].h && f.w <= 32 && f.h <= 32 && f.data.length === f.w * f.h && f.ax >= 0 && f.ax < f.w && f.ay >= 0 && f.ay < f.h; }); }));
  ok("no painted sprite carries an empty edge, which the console would test on every frame", Object.keys(ART).every(function (n) {
    const sets = n === "schemes" ? A.sprites.evaders : [A.sprites[n]];
    return sets.every(function (frames) {
      let l = false, r = false, t = false, b = false;
      frames.forEach(function (f) { for (let i = 0; i < f.data.length; i++) if (f.data[i]) { const x = i % f.w, y = (i - x) / f.w; if (x === 0) l = true; if (x === f.w - 1) r = true; if (y === 0) t = true; if (y === f.h - 1) b = true; } });
      return l && r && t && b;
    });
  }));
  ok("a scheme's picture is at least as wide as the 14 pixel box a shot must land in", A.sprites.evaders.every(function (frames) { return frames[0].w >= 14; }));
  ok("every painting art.json lists is in the cartridge", Object.keys(ART).every(function (k) { return k === "schemes" ? true : Array.isArray(A.sprites[k]); }));
  ok("the drone's four frames are one size, the banked pair narrower than the level pair", (function () {
    const d = A.sprites.drone, wide = function (f) { let lo = f.w, hi = -1; for (let i = 0; i < f.data.length; i++) if (f.data[i]) { const x = i % f.w; if (x < lo) lo = x; if (x > hi) hi = x; } return hi - lo + 1; };
    return d.every(function (f) { return f.w === d[0].w && f.h === d[0].h; }) && wide(d[2]) < wide(d[0]) && wide(d[3]) < wide(d[1]);
  })());
  ok("the drone's pixels are ink or in the hero band", A.sprites.drone.every(function (f) { return Array.prototype.every.call(f.data, function (v) { return v === 0 || v === A.ui.ink || inHero(v); }); }));

  let border = true, sized = true;
  const check = function (def) {
    def.frames.forEach(function (rows) {
      if (rows.length !== def.h) sized = false;
      rows.forEach(function (row, y) {
        if (row.length !== def.w) sized = false;
        for (let x = 0; x < row.length; x++) {
          const edge = y === 0 || y === rows.length - 1 || x === 0 || x === row.length - 1;
          if (edge && row[x] !== ".") border = false;
        }
      });
    });
  };
  Object.keys(SPRITES.sprites).forEach(function (n) { check(SPRITES.sprites[n]); });
  ok("every source grid is exactly w by h", sized);
  ok("no source grid draws on the border of its box", border);

  let owned = true;
  A.sprites.evaders.forEach(function (frames, t) {
    const base = A.evaderBase[t];
    frames.forEach(function (f) { for (let i = 0; i < f.data.length; i++) { const v = f.data[i]; if (v !== 0 && v !== A.ui.ink && (v < base || v > base + 7)) owned = false; } });
  });
  ok("every scheme pixel is transparent, ink or one of its own eight colours", owned);
  let noScenery = true;
  Object.keys(A.sprites).forEach(function (n) { if (n === "evaders" || A.groundSprites.indexOf(n) >= 0) return; A.sprites[n].forEach(function (f) { for (let i = 0; i < f.data.length; i++) if (f.data[i] >= 16 && f.data[i] <= 63) noScenery = false; }); });
  ok("no sprite uses a scenery index, which changes per stage, but the ground sprites that are meant to", noScenery);
  ok("a ground sprite is ink and scenery ramps, nothing else", A.groundSprites.every(function (n) { return A.sprites[n].every(function (f) { return Array.prototype.every.call(f.data, function (v) { return v === 0 || v === A.ui.ink || (v >= 16 && v <= 63); }); }); }));
})();

/* ===== PATTERNS ===== */

section("patterns");
(function () {
  const P = A.patterns;
  eq("fourteen patterns", P.count, 14);
  eq("names match the source", P.names.join(","), Object.keys(PATTERNS.patterns).join(","));
  let segTotal = 0; for (let i = 0; i < P.count; i++) segTotal += P.len[i];
  eq("the flat table holds every segment", P.segs.length, segTotal * STRIDE);
  let offs = true; for (let i = 1; i < P.count; i++) if (P.off[i] !== P.off[i - 1] + P.len[i - 1]) offs = false;
  ok("offsets are cumulative", offs && P.off[0] === 0);
  let kinds = true, ticks = true, leaves = true;
  for (let i = 0; i < P.count; i++) {
    for (let s = 0; s < P.len[i]; s++) {
      const b = (P.off[i] + s) * STRIDE, k = P.segs[b];
      if (k < 1 || k > 6) kinds = false;
      if (P.segs[b + 1] < 1) ticks = false;
      if (k === SEG.LEAVE && s !== P.len[i] - 1) leaves = false;
    }
    if (P.segs[(P.off[i] + P.len[i] - 1) * STRIDE] !== SEG.LEAVE) leaves = false;
  }
  ok("every segment kind is known", kinds);
  ok("every segment lasts at least a tick", ticks);
  ok("every pattern ends with a leave and nothing follows it", leaves);
  eq("bounds are four per pattern", P.bounds.length, P.count * 4);
  ok("side patterns are the two that enter from an edge", P.side[P.names.indexOf("swoop")] === 1 && P.side[P.names.indexOf("arcin")] === 1 && P.side.reduce(function (a, b) { return a + b; }, 0) === 2);
  ok("the homer is the only homing pattern", P.homes[P.names.indexOf("homer")] === 1 && P.homes.reduce(function (a, b) { return a + b; }, 0) === 1);
})();

/* ===== ENEMIES ===== */

section("enemies");
(function () {
  eq("eight schemes", A.enemies.length, 8);
  eq("meta agrees", A.meta.enemies, 8);
  eq("names match the source", A.enemies.map(function (e) { return e.key; }).join(","), ENEMIES.enemies.map(function (e) { return e.key; }).join(","));
  ok("every scheme has a menu name of 14 characters or fewer", A.enemies.every(function (e) { return typeof e.name === "string" && e.name.length > 0 && e.name.length <= 14; }));
  ok("every scheme is worth something and takes at least one hit", A.enemies.every(function (e) { return e.points > 0 && e.hp >= 1; }));
  ok("drop weights sum to 16 wherever a scheme drops", A.enemies.every(function (e) { const s = e.drop[0] + e.drop[1] + e.drop[2] + e.drop[3]; return e.dropChance === 0 ? s === 0 : s === 16; }));
  ok("at least one scheme is capturable", A.enemies.some(function (e) { return e.capturable === 1; }));
  ok("the nudge letter homes, never drops and cannot be turned", A.enemies[6].key === "nudge" && A.enemies[6].dropChance === 0 && A.enemies[6].capturable === 0);
  ok("the loan charge always drops", A.enemies[5].key === "loan" && A.enemies[5].dropChance === 256);
})();

/* ===== BOSSES ===== */

section("bosses");
(function () {
  eq("nine boss records, the phoenix twice", A.bosses.length, 9);
  const keys = A.bosses.map(function (b) { return b.key; });
  ["glider", "zeppelin", "seaplane", "heli", "rocket", "phoenix", "phoenix2", "balloon", "jet"].forEach(function (k) { ok("boss " + k + " exists", keys.indexOf(k) >= 0); });
  ok("every boss has hp and a sprite: two frames of grid, or one painting with its colour block",
    A.bosses.every(function (b) { return b.hp > 0 && A.sprites[b.spr] && (b.pal < 0 ? A.sprites[b.spr].length === 2 : (A.sprites[b.spr].length === 1 && b.pal < A.art.blocks.length && A.art.of[b.spr] === b.pal)); }));
  ok("every boss sweeps inside the screen unless it strafes off it", A.bosses.every(function (b) { return b.move === 2 || (b.sweepMin >= 0 && b.sweepMax <= W); }));
  ok("weak rows lie inside the sprite where steel bit 1 is set", A.bosses.every(function (b) { return !(b.steel & 2) || (b.weakY0 >= 0 && b.weakY1 < A.sprites[b.spr][0].h); }));
  ok("a grid boss's box is half its sprite; a painted boss's box lies inside its picture",
    A.bosses.every(function (b) { const f = A.sprites[b.spr][0]; return b.vh === f.h >> 1 && (b.pal < 0 ? (b.hw === f.w >> 1 && b.hh === f.h >> 1) : (b.hw <= f.w >> 1 && b.hh <= f.h >> 1 && b.hw >= 4 && b.hh >= 4)); }));
  ok("a painting's colours fit the boss band and its pixels stay in it",
    Object.keys(A.art.of).every(function (k) { const blk = A.art.blocks[A.art.of[k]], f = A.sprites[k][0]; return blk.length <= A.bossBand.count * 3 && Array.prototype.every.call(f.data, function (v) { return v === 0 || (v >= A.bossBand.base && v < A.bossBand.base + blk.length / 3); }); }));
  const phx = A.bosses[keys.indexOf("phoenix")];
  ok("the phoenix re-forms once and its second phase lands", phx.phase2 === keys.indexOf("phoenix2") && A.bosses[phx.phase2].phase2 === -1);
  ok("spawning bosses name a real type and pattern", A.bosses.every(function (b) { return b.spawnEvery === 0 || (b.spawnType >= 0 && b.spawnType < A.enemies.length && b.spawnPat >= 0 && b.spawnPat < A.patterns.count); }));
  ok("the jet is the only one with shells", A.bosses.filter(function (b) { return b.shells === 1; }).map(function (b) { return b.key; }).join() === "jet");
})();

/* ===== STAGES ===== */

section("stages");
const SCN_ALL = require("./evaders-scenery/index.js");
(function () {
  eq("four stages", A.stages.length, 4);
  eq("meta agrees", A.meta.stages, 4);
  eq("ranks descend to zero", A.ranks.map(function (r) { return r.min; }).join(","), "32000,18000,8000,0");
  const P = A.patterns;
  A.stages.forEach(function (st, si) {
    const E = st.events, w = "stage " + (si + 1);
    eq(w + " event table is " + st.evCount + " events plus END", E.length, (st.evCount + 1) * EVS);
    eq(w + " ends with END", E[st.evCount * EVS + 1], OP.END);
    ok(w + " opens with a checkpoint at 0", E[0] === 0 && E[1] === OP.CHECK);
    let sorted = true, mid = -1, boss = -1, bad = 0;
    for (let i = 0; i < st.evCount; i++) {
      const b = i * EVS, at = E[b], op = E[b + 1];
      if (i > 0 && at < E[b - EVS]) sorted = false;
      if (op === OP.MIDBOSS) mid = i;
      if (op === OP.BOSS) boss = i;
      if (op === OP.SPAWN) {
        const pat = E[b + 2], type = E[b + 3], count = E[b + 4], ex = E[b + 6], spread = E[b + 8];
        if (pat < 0 || pat >= P.count || type < 0 || type >= A.enemies.length || count < 1) { bad++; continue; }
        if (P.side[pat] === 1 || P.homes[pat] === 1) continue;
        for (let m = 0; m < count; m++) {
          const exi = ex + (spread ? ((spread * (2 * m - count + 1)) >> 1) : 0);
          if (exi + P.bounds[pat * 4] < 8 || exi + P.bounds[pat * 4 + 1] > W - 8) bad++;
        }
      }
      if (op === OP.TEXT && (E[b + 2] < 0 || E[b + 2] >= A.texts.length)) bad++;
    }
    ok(w + " events are in dist order", sorted);
    ok(w + " has a mid-boss before its end boss", mid >= 0 && boss > mid);
    ok(w + " boss arrives at lengthPx and last", boss === st.evCount - 1 && E[boss * EVS] === st.lengthPx);
    eq(w + " spawns stay on the screen and name real tables", bad, 0);
    ok(w + " scenery and theme indices are valid", st.scenery >= 0 && st.scenery < A.scenery.blocks.length && st.theme >= 0 && st.theme < 4);
    let lightOk = (st.light.length & 1) === 0 && (st.light.length === 0 || (st.light[0] === 0 && st.light[1] === st.scenery));
    for (let i = 2; i < st.light.length; i += 2) if (st.light[i] <= st.light[i - 2] || st.light[i] > st.lengthPx || st.light[i + 1] < 0 || st.light[i + 1] >= A.scenery.blocks.length) lightOk = false;
    ok(w + " light keyframes start on its scenery block at 0 and rise", lightOk);
    ok(w + " cycles name scenery slots and carry their colours", st.cycles.every(function (cy) { return cy.slot >= 16 && cy.slot <= 63 && cy.every >= 2 && cy.n >= 2 && cy.rgb.length === cy.n * 3; }));
    ok(w + " paints in ramps exactly when a scene exists for its theme", !!st.ramps === !!SCN_ALL.SCENES[SCN_ALL.THEMES[st.theme]]);
  });
  let speeds = true; for (let i = 1; i < 4; i++) if (A.stages[i].baseSpeed < A.stages[i - 1].baseSpeed) speeds = false;
  ok("stages get no slower through the year", speeds);
  eq("the last stage is the deadline", A.stages[3].name, "THE DEADLINE");
})();

/* ===== THE CARTRIDGE, LOADED WITHOUT A BROWSER ===== */

section("ground targets and arenas");
(function () {
  const GROUNDS = require(path.join(SRC, "grounds.js")).grounds;
  eq("every ground record is in the cartridge", A.grounds.length, GROUNDS.length);
  ok("every ground target has a ground sprite, a box and hp", A.grounds.every(function (g) { return A.groundSprites.indexOf(g.spr) >= 0 && A.sprites[g.spr] && g.hw >= 3 && g.hh >= 3 && g.hp >= 1; }));
  ok("a van drives slower than the slowest quarter scrolls, so the scroll always overtakes it", A.grounds.every(function (g) { return g.speed < A.stages[0].baseSpeed; }));
  eq("the stamp a filed asset leaves is a ground sprite", A.groundSprites.indexOf("stamp") >= 0, true);
  A.stages.forEach(function (st, n) {
    const w = "stage " + (n + 1), E = st.events;
    let placed = 0, inRamps = true, onScreen = true, zoneClear = true;
    const zones = [];
    for (let i = 0; i < st.evCount; i++) {
      const at = E[i * EVS], op = E[i * EVS + 1];
      zones.forEach(function (z) { if (at > z[0] && at <= z[1]) zoneClear = false; });
      if (op === OP.GROUND) {
        const g = A.grounds[E[i * EVS + 2]], x = E[i * EVS + 3], count = E[i * EVS + 4], dx = E[i * EVS + 5];
        placed += count;
        if (!st.ramps) inRamps = false;
        if (x - g.hw < 2 || x + (count - 1) * dx + g.hw > 318) onScreen = false;
      }
      if (op === OP.MIDBOSS || op === OP.BOSS) {
        const b = A.bosses[E[i * EVS + 2]];
        if (b.arena > 0) { if (at % 48 !== 0 || op === OP.BOSS) zoneClear = false; zones.push([at, at + b.arena * 48]); }
      }
    }
    ok(w + " places ground targets only where the ground is painted in ramps, and on the screen", inRamps && onScreen, placed + " placed");
    ok(w + " keeps its script out of a boss's arena, and an arena starts on a band", zoneClear);
  });
  /* an arena's bands must be in the bank: the stretch straight above the boss, inside the quarter */
  A.stages.forEach(function (st, n) {
    for (let i = 0; i < st.evCount; i++) if (st.events[i * EVS + 1] === OP.MIDBOSS) {
      const b = A.bosses[st.events[i * EVS + 2]], at = st.events[i * EVS];
      ok("stage " + (n + 1) + " mid-boss arena ends before the end boss", at + b.arena * 48 < st.lengthPx);
    }
  });
})();

section("cartridge rules");

function loadCartridge(sourceOverride) {
  const file = path.join(ROOT, "games", "paper-storm", "game.js");
  if (sourceOverride === undefined && !fs.existsSync(file)) return null;
  let cart = null;
  const con = {
    gfx: new Proxy({}, { get: function () { return function () { return 0; }; } }),
    snd: new Proxy({}, { get: function () { return function () {}; } }),
    rng: rng, fx: fx, input: { held: {}, take: function () { return false; }, peek: function () { return false; } },
    save: { read: function () { return new Uint8Array(256); }, write: function () {} },
    arg: function () { return undefined; },
    dev: false, tick: 0, teardown: function () {}
  };
  const HOCUS = function () { return con; };
  HOCUS.cover = function (f) { return f; };
  HOCUS.run = function (g) { return g; };
  HOCUS.emu = EMU;
  const ctx = {
    console: console, Math: Math, Uint8Array: Uint8Array, Int32Array: Int32Array, Error: Error,
    Uint16Array: Uint16Array, Uint32Array: Uint32Array, Proxy: Proxy, Object: Object,
    Array: Array, String: String, Number: Number, JSON: JSON, isNaN: isNaN,
    PAPER_STORM_ASSETS: A, HOCUS: HOCUS,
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

(function () {
  const broken = loadCartridge("ROM.register({ id: 'x' }); MISSING_CONSTANT;");
  ok("a cartridge that throws is reported as an error", !!(broken && broken.error) && /MISSING_CONSTANT/.test(broken.error), JSON.stringify(broken));
  const fine = loadCartridge("ROM.register({ id: 'probe', title: 'PROBE' });");
  ok("a cartridge that registers is returned", !!(fine && fine.id === "probe"));
})();

(function () {
  const cart = loadCartridge();
  if (cart === null) { todo("the cartridge rules", "games/paper-storm/game.js does not exist"); return; }
  if (cart.error) { ok("game.js loads and registers", false, cart.error); return; }
  if (typeof cart !== "object" || !cart.id) { ok("game.js calls ROM.register with a cartridge", false, "nothing registered"); return; }
  ok("game.js loads and registers", true);
  eq("the id is paper-storm", cart.id, "paper-storm");
  eq("the title is the one the smoke test looks for", cart.title, "PAPER STORM");
  eq("assets are served from the cartridge folder", cart.base, "games/paper-storm/");
  ok("A toggles autofire, B discloses, C freezes", cart.buttons && cart.buttons.a === "AUTO" && cart.buttons.b === "DISCLOSE" && cart.buttons.c === "FREEZE");
  const manual = typeof cart.manual === "function" ? cart.manual() : "";
  ok("the manual mentions the beam and the freeze", /DISCLOSURE BEAM/.test(manual) && /TIME TO PAY/.test(manual), JSON.stringify(manual).slice(0, 200));

  const P = cart.pure;
  if (!P) { todo("the pure rules", "game.js exports no pure block"); return; }
  ["chainMult", "scoreFor", "rankOf", "pathStep", "segFlags", "shotTable", "speedFor", "damageFor", "dropRoll", "checkpointFor", "nextEvent"].forEach(function (n) {
    ok("pure." + n + " is exported", typeof P[n] === "function");
  });

  if (typeof P.chainMult === "function") {
    const table = []; for (let i = 0; i <= 7; i++) table.push(P.chainMult(i));
    eq("the chain table is 1,1,2,2,3,4,6,8", table.join(","), "1,1,2,2,3,4,6,8");
    eq("a chain past eight caps at x8", P.chainMult(40), 8);
    eq("a negative chain is x1", P.chainMult(-3), 1);
  }
  if (typeof P.scoreFor === "function") {
    eq("a shell co at x1 is 50", P.scoreFor(0, false, 1), 50);
    eq("a mid loop van at x8 is 160", P.scoreFor(4, true, 8), 160);
    eq("an unknown type scores nothing", P.scoreFor(99, false, 3), 0);
  }
  if (typeof P.rankOf === "function") {
    eq("32000 is PARTNER MATERIAL", P.rankOf(32000), 0);
    eq("31999 is SOLID YEAR", P.rankOf(31999), 1);
    eq("8000 is CUT IT FINE", P.rankOf(8000), 2);
    eq("0 is SCRAPED IT", P.rankOf(0), 3);
  }
  if (typeof P.shotTable === "function") {
    let mono = true, fits = true, shape = true;
    for (let l = 0; l < 3; l++) {
      const t = P.shotTable(l);
      if (l > 0 && t.count < P.shotTable(l - 1).count) mono = false;
      if (t.count > SHOT_POOL) fits = false;
      if (t.dx.length !== t.count || t.vx.length !== t.count) shape = false;
    }
    ok("shot count never falls with level", mono);
    ok("a volley always fits the pool", fits);
    ok("offsets and spreads are one per shot", shape);
    eq("a level past the top clamps", P.shotTable(9).count, P.shotTable(2).count);
    eq("a spread has three shots", P.shotTable(2).count, 3);
  }
  if (typeof P.speedFor === "function") {
    ok("speed rises with level", P.speedFor(0) < P.speedFor(1) && P.speedFor(1) < P.speedFor(2));
    eq("a level past the top clamps", P.speedFor(7), P.speedFor(2));
  }
  if (typeof P.damageFor === "function") {
    ok("every hit kind costs something", [0, 1, 2, 3].every(function (k) { return P.damageFor(k) > 0; }));
    ok("contact hurts more than a bullet and a heavy more still", P.damageFor(1) > P.damageFor(0) && P.damageFor(2) > P.damageFor(1));
    eq("an unknown kind is free", P.damageFor(9), 0);
  }
  if (typeof P.dropRoll === "function") {
    let exact = true;
    A.enemies.forEach(function (e, t) {
      const counts = [0, 0, 0, 0]; let none = 0;
      for (let r = 0; r < 16; r++) { const k = P.dropRoll(t, r); if (k < 0) none++; else counts[k]++; }
      for (let k = 0; k < 4; k++) if (counts[k] !== e.drop[k]) exact = false;
      if (e.dropChance > 0 && none !== 0) exact = false;
    });
    ok("over r 0 to 15 every kind comes up exactly its weight", exact);
    eq("an unknown type drops nothing", P.dropRoll(42, 3), -1);
  }
  if (typeof P.checkpointFor === "function") {
    eq("stage 1 at 0 resumes at 0", P.checkpointFor(0, 0), 0);
    eq("stage 1 at 2399 resumes at 0", P.checkpointFor(0, 2399), 0);
    eq("stage 1 at 2400 resumes at the mid-boss", P.checkpointFor(0, 2400), 2400);
    eq("stage 1 at the end resumes at the mid-boss", P.checkpointFor(0, 4800), 2400);
    eq("an unknown stage resumes at 0", P.checkpointFor(7, 100), 0);
  }
  if (typeof P.nextEvent === "function") {
    const E = A.stages[0].events;
    eq("nothing is due before dist 50 but the three at 0 and the first umbrellas at 16", P.nextEvent(E, 0, 49), 4);
    eq("the cursor does not move backwards", P.nextEvent(E, 3, 0), 3);
  }

  if (typeof P.pathStep === "function") {
    // Every pattern, both mirrors, from the middle of the screen at authored speed:
    // the run must end, and the span it covers must be exactly what the tool wrote
    // into bounds, because the stage validator trusted those numbers.
    const PT = A.patterns;
    let ends = true, agree = true, offs = [];
    for (let p = 0; p < PT.count; p++) {
      for (let mir = 1; mir >= -1; mir -= 2) {
        const st = { pat: p, seg: 0, pt: 0, x: 160 * ONE, y: 4 * ONE, segX: 160 * ONE, segY: 4 * ONE, volley: 0 };
        let minX = 0, maxX = 0, minY = 0, maxY = 0, t = 0, r = 0;
        while (t < EN_LIFE + 600) {
          const kind = PT.segs[(PT.off[p] + st.seg) * STRIDE];
          r = P.pathStep(st, 256, mir, 160 * ONE, fx.sin, fx.cos);
          t++;
          if (r === 2) break;
          if (kind === SEG.LEAVE) continue;
          const px = ((st.x >> 8) - 160) * mir, py = (st.y >> 8) - 4;
          if (kind !== SEG.HOME) { if (px < minX) minX = px; if (px > maxX) maxX = px; }
          if (py < minY) minY = py; if (py > maxY) maxY = py;
        }
        if (r !== 2) ends = false;
        const b = PT.bounds;
        /* a mirrored run may differ by one pixel: >> 8 floors, so a negated offset lands a
           pixel off its twin. The stage validator keeps an 8 px margin for exactly this. */
        const tol = mir < 0 ? 1 : 0;
        const near = function (a, c) { return a >= c - tol && a <= c + tol; };
        if (!near(minX, b[p * 4]) || !near(maxX, b[p * 4 + 1]) || !near(minY, b[p * 4 + 2]) || !near(maxY, b[p * 4 + 3])) { agree = false; offs.push(PT.names[p] + (mir < 0 ? " mirrored" : "") + " game " + [minX, maxX, minY, maxY] + " tool " + [b[p * 4], b[p * 4 + 1], b[p * 4 + 2], b[p * 4 + 3]]); }
      }
    }
    ok("every pattern leaves the screen within its life", ends);
    ok("the game flies the bounds the tool computed, mirrored within a pixel", agree, offs.join("; "));
    // a HOME segment drifts toward the target at its own pace and never past it: 80 px
    // at 0.375 px a tick is about 213 of its 300 ticks
    const hp = PT.names.indexOf("homer");
    const st = { pat: hp, seg: 0, pt: 0, x: 40 * ONE, y: 4 * ONE, segX: 40 * ONE, segY: 4 * ONE, volley: 0 };
    let crossed = false, lastX = st.x, reachedAt = -1;
    for (let t = 0; t < 400; t++) { if (P.pathStep(st, 256, 1, 120 * ONE, fx.sin, fx.cos) === 2) break; if (st.x > 120 * ONE) crossed = true; if (st.x === 120 * ONE && reachedAt < 0) reachedAt = t; lastX = st.x; }
    ok("the homer closes on the target and stops there", !crossed && lastX === 120 * ONE && reachedAt > 230 && reachedAt < 260, "ended at x " + (lastX >> 8) + ", reached at tick " + reachedAt);
    // a V flag arms exactly one volley when its segment begins
    const dp = PT.names.indexOf("dropback");
    const sv = { pat: dp, seg: 0, pt: 0, x: 160 * ONE, y: 4 * ONE, segX: 160 * ONE, segY: 4 * ONE, volley: 0 };
    let volleys = 0;
    for (let t = 0; t < 120; t++) { P.pathStep(sv, 256, 1, 160 * ONE, fx.sin, fx.cos); if (sv.volley) { volleys++; sv.volley = 0; } }
    eq("dropback arms one volley when it reaches its hold", volleys, 1);
    eq("segFlags reads the hold's F and V", P.segFlags({ pat: dp, seg: 1 }), A.SFLAG.F | A.SFLAG.V);
  }
})();

/* ===== THE MENU COVER ===== */

section("cover");
(function () {
  const cart = loadCartridge();
  ok("the cartridge has a cover", !!cart && typeof cart.cover === "function");
  if (!cart || typeof cart.cover !== "function") return;
  /* the menu's covers share one bank of colours, so this one must draw only with entries it sets
     itself on every call, in 208 to 239: below that other covers draw, from 240 the shell does */
  const used = new Set(), set = new Set();
  const g = new Proxy({}, { get: function (t, k) {
    return function () {
      const a = arguments;
      if (k === "blit") { const sp = a[0], rm = a[4]; if (sp && sp.data) for (let i = 0; i < sp.data.length; i++) if (sp.data[i]) used.add(rm ? rm[sp.data[i]] : sp.data[i]); }
      else if (k === "rect" || k === "frame") used.add(a[4]);
      else if (k === "hline" || k === "vline") used.add(a[3]);
      else if (k === "pixel") used.add(a[2]);
      else if (k === "clear") used.add(a[0]);
      else if (k === "palSet") set.add(a[0]);
      return 0;
    };
  } });
  for (let t = 0; t < 600; t += 7) { set.clear(); cart.cover(g, 46, 40, t); }
  const all = Array.from(used);
  ok("the cover draws only with entries 208 to 239", all.every(function (v) { return v >= 208 && v <= 239; }), all.filter(function (v) { return v < 208 || v > 239; }).join(" "));
  ok("and sets every one of them on every call", all.every(function (v) { return set.has(v); }));
  ok("and sets nothing outside them", Array.from(set).every(function (v) { return v >= 208 && v <= 239; }));
})();

/* ===== BACKDROPS ===== */

section("backdrops");
(function () {
  const SCN = require("./evaders-scenery/index.js");
  const PACK = require("./evaders-scenery/pack.js");
  const bandBytes = A.backdrop.w * A.backdrop.bandH;
  eq("a band is 48 rows of 320", bandBytes, 15360);
  eq("there is a bank for every stage", A.load.length, A.stages.length);
  const cart = loadCartridge();
  const unpack = cart && cart.pure ? cart.pure.unpackBand : null;
  ok("the cartridge exposes its band unpacker", typeof unpack === "function");
  // the packer on awkward inputs: nothing to match, one long run, a run past every count byte
  const cases = { noise: new Uint8Array(bandBytes), flat: new Uint8Array(bandBytes).fill(7), rows: new Uint8Array(bandBytes), short: Uint8Array.from([1, 2, 3]) };
  let s = 12345;
  for (let i = 0; i < bandBytes; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; cases.noise[i] = s & 255; cases.rows[i] = (i % 320) < 300 ? 9 : (s & 3); }
  Object.keys(cases).forEach(function (k) {
    const src = cases[k], pk = PACK.pack(src), back = new Uint8Array(src.length);
    const end = unpack ? unpack(pk, 0, back, 0, src.length) : -1;
    let same = end === pk.length;
    for (let i = 0; same && i < src.length; i++) if (back[i] !== src[i]) same = false;
    ok("the cartridge unpacks a packed " + k + " band to itself and reads every byte", same, "packed " + src.length + " to " + pk.length + ", read to " + end);
  });
  ok("a flat band packs to a handful of bytes", PACK.pack(cases.flat).length < 80, "got " + PACK.pack(cases.flat).length);
  // every bank: the header, the offsets, and each stored band unpacked by the cartridge's own loop
  // against the band the scenery renders for that stage
  A.load.forEach(function (rel, i) {
    const w = "bank " + (i + 1);
    const file = path.join(ROOT, "games", "paper-storm", rel);
    if (!fs.existsSync(file)) { ok(w + " exists", false, rel); return; }
    const bank = require(file);
    const st = A.stages[i];
    eq(w + " starts five bands under the start line", bank.top, SCN.TOP);
    ok(w + " reaches the end boss and the band past it", bank.n >= SCN.bandCount(st.lengthPx), bank.n + " bands for " + st.lengthPx + " px");
    eq(w + " has an offset for every band", bank.offs.length, bank.n);
    const want = SCN.render(st, { fx: fx, rng: rng, sc: A.sc, base: A.scenery.base }).bands;
    const back = new Uint8Array(bandBytes);
    let bad = -1, inRange = true;
    for (let k = 0; k < bank.n && bad < 0; k++) {
      if (bank.offs[k] < 0 || bank.offs[k] >= bank.data.length) { inRange = false; break; }
      if (unpack) unpack(bank.data, bank.offs[k], back, 0, bandBytes);
      for (let j = 0; j < bandBytes; j++) if (back[j] !== want[k][j]) { bad = k; break; }
    }
    ok(w + " offsets are inside its data", inRange);
    ok(w + " unpacks, band by band, to what the scenery renders", bad < 0, "band " + bad + " differs");
  });
})();

section("the riverside");
(function () {
  /* Q2's arena loops five bands under the seaplane; the scene copies them over the five above,
     so the loop and the way out of it are seamless. Its boats must float. */
  const SCN = require("./evaders-scenery/index.js");
  const RV = require("./evaders-scenery/riverside.js");
  const stage = STAGES.stages.find(function (s) { return s.theme === "riverside"; });
  const st = SCN.strip("riverside", stage.lengthPx);
  const row = function (d) { return st.px.subarray((st.top - d) * 320, (st.top - d + 1) * 320); };
  const a0 = RV.ARENA[0], a1 = RV.ARENA[1], n = a1 - a0;
  const ev = stage.events.find(function (e) { return e.midboss === "seaplane"; });
  eq("the seaplane arrives where the riverside's arena starts", ev ? ev.at : -1, a0);
  eq("the seaplane's arena is the riverside's loop, in bands", require(path.join(SRC, "bosses.js")).bosses.seaplane.arena * 48, n);
  let same = true;
  for (let d = a0; d < a1 && same; d++) { const p = row(d), q = row(d + n); for (let x = 0; x < 320; x++) if (p[x] !== q[x]) { same = false; break; } }
  ok("the five bands above the arena are the arena again", same);
  let river = true;
  for (let d = a0 - 100; d < a1 + n + 100; d++) { const r = RV.riverAt(d), r0 = RV.riverAt(a0); if (r.cx !== r0.cx || r.hw !== r0.hw) { river = false; break; } }
  ok("the river runs straight through the arena and out of it", river);
  const wet = [];
  stage.events.forEach(function (e) {
    if (e.ground !== "superyacht" && e.ground !== "speedboat") return;
    const cnt = e.count || 1;
    for (let i = 0; i < cnt; i++) {
      const at = e.at + (e.dy || 0) * i, x = e.x + (e.dx || 0) * i, r = RV.riverAt(at), half = e.ground === "superyacht" ? 7 : 4;
      if (x - half < r.cx - r.hw || x + half > r.cx + r.hw) wet.push(e.ground + " at " + at + " x " + x);
    }
  });
  ok("every superyacht and speedboat sits on the river", wet.length === 0, wet.join(", "));
})();

section("the coast");
(function () {
  /* Q3's arena loops five bands of cliff, huts and groynes under the rocket; its yachts float and its fireworks stand on the pier */
  const SCN = require("./evaders-scenery/index.js");
  const CO = require("./evaders-scenery/coast.js");
  const stage = STAGES.stages.find(function (s) { return s.theme === "coast"; });
  const st = SCN.strip("coast", stage.lengthPx);
  const row = function (d) { return st.px.subarray((st.top - d) * 320, (st.top - d + 1) * 320); };
  const a0 = CO.ARENA[0], a1 = CO.ARENA[1], n = a1 - a0;
  const ev = stage.events.find(function (e) { return e.midboss === "rocket"; });
  eq("the rocket arrives where the coast's arena starts", ev ? ev.at : -1, a0);
  eq("the rocket's arena is the coast's loop, in bands", require(path.join(SRC, "bosses.js")).bosses.rocket.arena * 48, n);
  let same = true;
  for (let d = a0; d < a1 && same; d++) { const p = row(d), q = row(d + n); for (let x = 0; x < 320; x++) if (p[x] !== q[x]) { same = false; break; } }
  ok("the five bands above the coast's arena are the arena again", same);
  let straight = true;
  for (let d = a0 - 60; d < a1 + n + 100; d++) if (CO.seaAt(d) !== CO.seaAt(a0) || CO.cliffAt(d) !== CO.cliffAt(a0)) { straight = false; break; }
  ok("the shore and the cliff run straight through the arena and out of it", straight);
  const bad = [];
  stage.events.forEach(function (e) {
    const cnt = e.count || 1;
    for (let i = 0; i < cnt; i++) {
      const at = e.at + (e.dy || 0) * i, x = e.x + (e.dx || 0) * i;
      if (e.ground === "superyacht" && !(x - 7 > CO.seaAt(at) || x + 7 < CO.harbourAt(at))) bad.push("superyacht at " + at + " x " + x);
      if (e.ground === "launcher" && (x - 6 < CO.cliffAt(at) + 26)) bad.push("launcher at " + at + " x " + x + " is off the pier");
    }
  });
  ok("every superyacht floats and every launcher stands on the pier", bad.length === 0, bad.join(", "));
})();

/* ===== REPORT ===== */

console.log("test-paper-storm: " + passed + " passed, " + failed + " failed" + (pending ? ", " + pending + " pending" : ""));
if (failed) process.exit(1);
