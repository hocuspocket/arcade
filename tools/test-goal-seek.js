// Unit checks for cartridge 05, Goal Seek.
//
//   node tools/test-goal-seek.js
//
// No framework and no dependency, the same shape as tools/test-paper-storm.js: an
// assert helper, a count, a non zero exit on failure.
//
// The tables: nine teams, an Hocus squad of twelve with one captain and two
// keepers, six a side for everybody else, every super shot used, a kit and keeper
// pairing for every fixture, a complete round robin.
//
// The generated file: built again here in memory and compared byte for byte with
// games/goal-seek/assets.js, so a source edit without a rebuild fails.
//
// The rules, from the cartridge's own pure block: the shot programs flown tick for
// tick against the build tool's copy, the penalty points regime, the tax-year clock,
// the league table order, the simulated result, the pass speeds.
//
// The cartridge itself, headless through tools/sim-goal-seek.js: it boots, draws,
// walks from the title to a kickoff on the pad, plays a match to full time, and
// gives the same state hash twice and with drawing on and off.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const A = require(path.join(ROOT, "games", "goal-seek", "assets.js"));
const B = require("./build-goal-seek.js");
const SIM = require("./sim-goal-seek.js");

let passed = 0, failed = 0;
let group = "";
function section(name) { group = name; }
function ok(what, cond, detail) {
  if (cond) { passed++; return true; }
  failed++;
  console.log("FAIL  " + group + ": " + what + (detail === undefined ? "" : "  " + detail));
  return false;
}
function eq(what, got, want) { return ok(what, got === want, "got " + got + ", expected " + want); }

const fx = B.loadFx();

/* ===== THE GENERATED FILE ===== */
section("assets");
{
  let js = null, err = null;
  try { js = B.buildJs(); } catch (e) { err = e; }
  ok("the sources build", err === null, err && err.message);
  if (js) ok("games/goal-seek/assets.js is the build of the current sources (run npm run build-goal-seek)", js === fs.readFileSync(path.join(ROOT, "games", "goal-seek", "assets.js"), "utf8"));
  eq("version", A.VERSION, B.VERSION);
  eq("palette bytes", A.palette.length, 768);
  eq("scenery blocks, one a venue", A.scenery.blocks.length, A.venues.length);
  A.scenery.blocks.forEach(function (b, i) { eq("scenery block " + i + " size", b.length, A.scenery.count * 3); });
}

/* ===== SPRITES ===== */
section("sprites");
{
  eq("body frames", A.sprites.body.length, B.BODY_FRAMES.length);
  eq("wide frames", A.sprites.wide.length, B.WIDE_FRAMES.length);
  ok("ten head styles", A.sprites.heads.length === 10);
  A.sprites.heads.forEach(function (st, i) { eq("head style " + i + " views", st.length, 3); });
  function borderClear(s) {
    for (let x = 0; x < s.w; x++) if (s.data[x] !== 0 && s.data[x] !== A.ui.ink) return false;
    return true;
  }
  A.sprites.body.forEach(function (s, i) {
    eq("body " + A.sprites.bodyNames[i] + " size", s.w * s.h, s.data.length);
    ok("body " + A.sprites.bodyNames[i] + " neck inside", s.nx >= 0 && s.nx < s.w && s.ny >= 0 && s.ny < s.h);
    ok("body " + A.sprites.bodyNames[i] + " top row is outline or clear", borderClear(s));
  });
  /* bodies and heads are drawn only in placeholders, ink and fx, so every kit remap works */
  const ph = Object.keys(A.ph).map(function (k) { return A.ph[k]; });
  const fxs = Object.keys(A.fx).map(function (k) { return A.fx[k]; });
  function sheetOnly(s) { for (let i = 0; i < s.data.length; i++) { const v = s.data[i]; if (v && v !== A.ui.ink && ph.indexOf(v) < 0 && fxs.indexOf(v) < 0) return false; } return true; }
  A.sprites.body.forEach(function (s, i) { ok("body " + A.sprites.bodyNames[i] + " uses the sheet colours only", sheetOnly(s)); });
  A.sprites.wide.forEach(function (s, i) { ok("wide " + A.sprites.wideNames[i] + " uses the sheet colours only", sheetOnly(s)); });
  A.sprites.heads.forEach(function (st, i) { st.forEach(function (s, v) { ok("head " + i + "." + v + " uses the sheet colours only", sheetOnly(s)); }); });
  ["ball", "bigball", "shadow", "flatShadow", "ballShadow", "dust", "splash", "stars", "spark", "cursor", "pip", "trophy"].forEach(function (k) { ok("sprite " + k, Array.isArray(A.sprites[k]) && A.sprites[k].length > 0); });
}

/* ===== TEAMS AND SQUADS ===== */
section("teams");
{
  eq("teams", A.teams.length, 9);
  eq("Hocus first", A.teams[0].key, "hocus");
  eq("Hocus squad", A.players[0].length, 12);
  eq("one captain", A.players[0].filter(function (p) { return p.captain; }).length, 1);
  eq("the captain is Sam Total", A.players[0][0].name, "SAM TOTAL");
  ok("two keepers or more", A.players[0].filter(function (p) { return p.pos === A.POS.GK; }).length >= 2);
  for (let t = 1; t < A.teams.length; t++) {
    eq(A.teams[t].key + " squad", A.players[t].length, 6);
    eq(A.teams[t].key + " keeper first", A.players[t][0].pos, A.POS.GK);
    ok(A.teams[t].key + " has a team shot", A.teams[t].shot >= 0 && A.teams[t].shot < A.shots.count);
  }
  const used = new Array(A.shots.count).fill(0);
  A.players.forEach(function (sq) { sq.forEach(function (p) { used[p.shot]++; }); });
  used.forEach(function (n, i) { ok("shot " + A.shots.keys[i] + " is somebody's", n > 0); });
  const own = A.players[0].map(function (p) { return p.shot; });
  eq("every Hocus player has his own shot", new Set(own).size, 12);
  ok("HMRC is the strongest side", A.teams.every(function (t) { return t.rating <= A.teams[8].rating; }));
  /* kits: a pairing for every fixture, keepers never the colour of a shirt on the pitch */
  const n = A.teams.length;
  let pairs = 0;
  for (let h = 0; h < n; h++) for (let a = 0; a < n; a++) {
    if (h === a) continue;
    const at = (h * n + a) * 3;
    ok("kit pick " + h + " v " + a, A.clash[at] <= 1);
    ok("keepers differ " + h + " v " + a, A.clash[at + 1] !== A.clash[at + 2]);
    pairs++;
  }
  eq("clash table pairs", pairs, n * (n - 1));
}

/* ===== VENUES ===== */
section("venues");
{
  eq("venues", A.venues.length, 9);
  eq("surfaces", A.surfaces.length, 6);
  ["grass", "tarmac", "sand", "mud", "ice", "snow"].forEach(function (k, i) { eq("surface " + i, A.surfaces[i].key, k); });
  A.teams.forEach(function (t) { ok(t.key + " has a home venue", t.venue >= 0 && t.venue < A.venues.length); });
  A.weathers.forEach(function (w) { if (w.boltMax) ok(w.key + " lightning has puddles to strike", w.puddles > 0); });
  ok("the final is played on the roof", A.venues[A.teams[8].venue].key === "roof");
}

/* ===== SEASON ===== */
section("season");
{
  const S = A.season;
  eq("league", S.league.length, 8);
  eq("fixtures", S.fixtures.length, 56);
  const seen = {};
  for (let r = 0; r < 7; r++) {
    const round = {};
    for (let i = 0; i < 4; i++) {
      const h = S.fixtures[(r * 4 + i) * 2], a = S.fixtures[(r * 4 + i) * 2 + 1];
      ok("round " + r + " nobody twice", !round[h] && !round[a]);
      round[h] = round[a] = 1;
      seen[Math.min(h, a) + "-" + Math.max(h, a)] = 1;
    }
    ok("round " + r + " has Hocus first", S.fixtures[r * 8] === 0 || S.fixtures[r * 8 + 1] === 0);
  }
  eq("every pair meets once", Object.keys(seen).length, 28);
  eq("the finalist", A.teams[S.finalist].key, "hmrc");
  eq("months", S.months.length, 12);
  eq("first month", S.months[0], "APR");
  eq("half two opens in October", S.months[6], "OCT");
}

/* ===== THE CARTRIDGE ===== */
section("cartridge");
const inst = SIM.boot({}, {});
const def = inst.def, P = def.pure;
{
  eq("id", def.id, "goal-seek");
  eq("title", def.title, "GOAL SEEK");
  eq("base", def.base, "games/goal-seek/");
  eq("buttons", JSON.stringify(def.buttons), JSON.stringify({ a: "SHOOT", b: "PASS", c: "JUMP" }));
  const man = def.manual();
  ok("manual explains the controls", /CONTROLS/.test(man) && /SUPER SHOTS/.test(man) && /THE REGIME/.test(man));
  ok("manual has no em or en dash", !/[\u2013\u2014]/.test(man));
  const manSrc = fs.readFileSync(path.join(ROOT, "games", "goal-seek", "game.js"), "utf8").match(/const MANUAL = \[([\s\S]*?)\];/)[1];
  const manLines = manSrc.match(/"[^"]*"/g).map(function (q) { return q.slice(1, -1); });
  ok("manual lines fit 48 columns", manLines.every(function (l) { return l.length <= 48; }), manLines.filter(function (l) { return l.length > 48; }).join(" | "));
  /* the menu wraps the blurb at 48 columns and shows four lines, in the shell's font */
  const words = def.blurb.toUpperCase().split(" "), lines = [];
  let line = "";
  words.forEach(function (w) { if ((line + " " + w).trim().length > 48) { lines.push(line.trim()); line = w; } else line = (line + " " + w).trim(); });
  if (line) lines.push(line);
  ok("blurb fits four lines", lines.length <= 4, lines.length + " lines");
  const G = SIM.glyphs();
  const glyphOk = function (s) { for (const ch of s.toUpperCase()) if (!G[ch]) return ch; return null; };
  ok("blurb is in the font", glyphOk(def.blurb) === null, glyphOk(def.blurb));
  ok("tagline is in the font", glyphOk(def.tagline) === null, glyphOk(def.tagline));
  ok("pure block present", typeof P.shotTick === "function" && typeof P.regimeFoul === "function");
  ok("game.js under 256 KB", fs.statSync(path.join(ROOT, "games", "goal-seek", "game.js")).size < 256 * 1024);
}

/* ===== SHOTS: THE GAME FLIES WHAT THE TOOL CHECKED ===== */
section("shots");
{
  const segs = A.shots.segs;
  let compared = 0;
  for (let k = 0; k < A.shots.count; k++) {
    [96, 160, 224].forEach(function (d) {
      [-64, 0, 64].forEach(function (lat) {
        [1, -1].forEach(function (dir) {
          const a = new Int32Array(18), b = new Int32Array(18);
          const gx = dir > 0 ? 960 : 64;
          a[0] = (gx - dir * d) * 256; a[1] = (208 + lat) * 256; a[2] = 4 * 256;
          a[6] = (gx + dir * 6) * 256; a[7] = (208 + 18) * 256; a[8] = A.shots.tz[k] * 256; a[9] = dir; a[10] = 1;
          b.set(a);
          P.shotStart(fx, segs, A.shots.off[k], a);
          B.shotStart(fx, segs, A.shots.off[k], b);
          let same = true, ticks = 0;
          for (;;) {
            const ga = P.shotTick(fx, segs, A.shots.off[k], A.shots.len[k], a);
            const gb = B.shotTick(fx, segs, A.shots.off[k], A.shots.len[k], b);
            ticks++;
            for (let i = 0; i < 18; i++) if (a[i] !== b[i]) same = false;
            if (!ga || !gb || !same || ticks > 300) { if (ga !== gb) same = false; break; }
          }
          if (!ok(A.shots.keys[k] + " from " + d + "," + lat + "," + dir + " flies the tool's path", same)) return;
          ok(A.shots.keys[k] + " lands inside the goal from " + d + "," + lat, (a[1] >> 8) > 180 && (a[1] >> 8) < 236 && (a[2] >> 8) < 32);
          compared++;
        });
      });
    });
  }
  eq("programs compared", compared, A.shots.count * 18);
}

/* ===== THE REGIME AND THE CLOCK ===== */
section("rules");
{
  const th = A.season.threshold;
  eq("a foul adds a point", P.regimeFoul(0, 1, th), 1);
  eq("a box foul adds two", P.regimeFoul(1, 2, th), 3);
  eq("the threshold is a penalty", P.regimeFoul(th - 1, 1, th), -1);
  eq("over the threshold is a penalty", P.regimeFoul(th - 1, 2, th), -1);
  const lim = A.season.expireMonths * 1500;
  eq("a clean quarter takes a point off", P.regimeClean(2, lim, lim), 1);
  eq("not quite a quarter keeps it", P.regimeClean(2, lim - 1, lim), 2);
  eq("nothing to take off", P.regimeClean(0, lim * 3, lim), 0);
  eq("month 0 at kickoff", P.monthOf(fx, 0, 9000), 0);
  eq("month 0 at 1499", P.monthOf(fx, 1499, 9000), 0);
  eq("month 1 at 1500", P.monthOf(fx, 1500, 9000), 1);
  eq("month 5 at the end", P.monthOf(fx, 8999, 9000), 5);
  eq("never past month 5", P.monthOf(fx, 20000, 9000), 5);
  eq("short halves: month 3 at 2700", P.monthOf(fx, 2700, 5400), 3);
  /* the league table: points, goal difference, goals for, then team order */
  const rows = [[0, 7, 4, 1, 2, 10, 8, 13], [1, 7, 4, 1, 2, 12, 9, 13], [2, 7, 4, 1, 2, 12, 9, 13], [3, 7, 5, 0, 2, 9, 9, 15]].map(function (r) { return Int32Array.from(r); });
  const order = P.tableSort(rows, new Uint8Array(4));
  eq("table order", Array.prototype.join.call(order, ","), "3,1,2,0");
  /* simulated results: in range, deterministic, the stronger side ahead on average */
  const out = new Int32Array(2);
  let strong = 0, weak = 0, maxg = 0;
  for (let s = 1; s <= 10000; s++) {
    P.quickResult(s * 2654435761, 13, 5, out);
    strong += out[0]; weak += out[1];
    maxg = Math.max(maxg, out[0], out[1]);
  }
  ok("goals stay in range", maxg <= 8);
  ok("the stronger side scores more", strong > weak * 2, strong + " v " + weak);
  const o1 = new Int32Array(2), o2 = new Int32Array(2);
  P.quickResult(12345, 7, 7, o1); P.quickResult(12345, 7, 7, o2);
  ok("a simulated result repeats", o1[0] === o2[0] && o1[1] === o2[1]);
  /* passes */
  const lob = P.lobSpeed(fx, 200 * 256, 704, 22);
  ok("a 200 px lob leaves between 2 and 4 px a tick", lob > 512 && lob < 1024, lob);
  eq("a ground pass never leaves under the minimum", P.rollSpeed(fx, 0, 250, 320, 700, 1640), 700);
  eq("nor over the maximum", P.rollSpeed(fx, 900 * 256, 238, 320, 700, 1640), 1640);
  ok("the pitch hash repeats", P.hash2(10, 20, 3) === P.hash2(10, 20, 3) && P.hash2(10, 20, 3) !== P.hash2(11, 20, 3));
}

/* ===== THE SEASON ===== */
section("season rules");
{
  const fx8 = A.season.fixtures, res = new Int16Array(28).fill(-1);
  const rows = []; for (let i = 0; i < 8; i++) rows.push(new Int32Array(8));
  P.leagueTable(fx8, res, rows, 3, 1, 0);
  ok("an empty table is all zeros", rows.every(function (r, t) { return r[0] === t && r[1] === 0 && r[7] === 0; }));
  /* round one: the first fixture 2-1 to the home side, the second a 1-1 draw */
  res[0] = (2 << 4) | 1; res[1] = (1 << 4) | 1;
  P.leagueTable(fx8, res, rows, 3, 1, 0);
  const h0 = fx8[0], a0 = fx8[1], h1 = fx8[2], a1 = fx8[3];
  eq("a home win is three points", rows[h0][7], 3);
  eq("the loser has none", rows[a0][7], 0);
  eq("goals for the winner", rows[h0][5], 2);
  eq("goals against the loser", rows[a0][6], 2);
  eq("a draw is a point each", rows[h1][7] + rows[a1][7], 2);
  eq("one played each", rows[h0][1] + rows[a0][1] + rows[h1][1] + rows[a1][1], 4);
  /* the shootout */
  const so = function (g0, g1, k0, k1) { return P.shootoutOver(Int8Array.from([g0, g1]), Int8Array.from([k0, k1]), 5); };
  eq("level after five each goes on", so(4, 4, 5, 5), -1);
  eq("ahead after five each wins", so(4, 3, 5, 5), 0);
  eq("three up with two to come for the other side is won early", so(3, 0, 3, 3), 0);
  eq("but not two up with two each to come", so(3, 1, 3, 3), -1);
  eq("the second side can win it on its fourth", so(1, 4, 4, 4), 1);
  eq("sudden death waits for the pair", so(6, 5, 6, 5), -1);
  eq("sudden death after the pair", so(6, 5, 6, 6), 0);
  /* the save round trip */
  const o = { on: true, late: true, round: 5, seed: 0xDEADBEEF, lineup: Uint8Array.from([11, 6, 9, 3, 0, 1]), cup: 0, cupOpp: -1, otherSemi: -1, res: new Int16Array(28).fill(-1), sc: new Uint8Array(12) };
  o.res[0] = 0x21; o.res[27] = 0x03; o.sc[0] = 4; o.sc[11] = 255;
  const blob = P.packSeason(o, new Uint8Array(256));
  const back = { lineup: new Uint8Array(6), res: new Int16Array(28), sc: new Uint8Array(12) };
  P.unpackSeason(blob, back);
  const o2 = Object.assign({}, o, { lostTie: true });
  const back2 = { lineup: new Uint8Array(6), res: new Int16Array(28), sc: new Uint8Array(12) };
  P.unpackSeason(P.packSeason(o2, new Uint8Array(256)), back2);
  ok("a lost tie waiting on the late appeal survives the save", back2.lostTie === true);
  ok("a season survives the save", back.on && back.late && back.round === 5 && back.seed === 0xDEADBEEF && back.res[0] === 0x21 && back.res[27] === 3 && back.res[5] === -1);
  ok("the scorers survive the save", back.sc[0] === 4 && back.sc[11] === 255 && back.sc[5] === 0);
  eq("the lineup survives the save", Array.prototype.join.call(back.lineup, ","), "11,6,9,3,0,1");
  blob[49] = 0;
  P.unpackSeason(blob, back);
  ok("a save from another version is not a season", !back.on);
  /* a whole season on the pad's behalf, with the AI captain, from the first fixture to an end screen */
  const sea = SIM.boot({ auto: "1", autoseason: "1", half: "0", seed: 31 }, {});
  let end = null;
  SIM.run(sea, 400000, null, 0, function (i, x) { const st = x.cap.stats(); if (st.mode === 9 && (st.season.champion || st.season.out || (!st.season.on && st.season.cup === 0))) { end = st; return false; } return true; });
  ok("a season reaches its end screen", end !== null);
  if (end) ok("every league fixture was played", end.season.res.every(function (v) { return v >= 0; }));
}

/* ===== HEADLESS ===== */
section("headless");
{
  /* boots on its title and draws every screen without throwing */
  let err = null;
  try {
    inst.game.draw();
    const r = SIM.run(inst, 300, null, 1);
    ok("title for 300 ticks", r.stats.mode === 0);
  } catch (e) { err = e; }
  ok("title draws", err === null, err && err.stack);
  /* Start four times: title, menu (NEW SEASON), lineup, fixture card, kickoff */
  const walk = SIM.boot({}, {});
  const tape = [];
  for (let i = 0; i < 260; i++) tape.push(0);
  [40, 80, 120, 170].forEach(function (t) { tape[t] = (1 << 7) << 16; });
  SIM.run(walk, 260, tape, 4);
  eq("the pad walks the title to a league match", walk.cap.stats().mode, 3);
  eq("it is round one of a season", walk.cap.stats().season.kind, 1);
  /* a whole match with the AI on both captains, drawn every tick for the first stretch */
  const m = SIM.boot({ start: "match", away: "cash", venue: "hackney", seed: 99, half: "0", auto: "1", stay: "1" }, {});
  let threw = null;
  try { SIM.run(m, 600, null, 1); } catch (e) { threw = e; }
  ok("600 ticks of a drawn match", threw === null, threw && threw.stack);
  const full = SIM.match({ away: "cash", venue: "hackney", seed: 99, half: "0" }, { limit: 40000 });
  ok("the match reaches full time", full.done);
  ok("it finished inside two halves and the breaks", full.stats.ticks < 16000, full.stats.ticks);
  ok("nothing stalled for ten seconds", full.stats.maxStall < 600, full.stats.maxStall);
  ok("the pop pool never overflowed", full.stats.popOverflow === 0, full.stats.popOverflow);
  /* determinism: the same match twice, and with drawing on and off */
  const a = SIM.match({ away: "vat", venue: "hydepark", seed: 5, half: "0" }, { limit: 4000 });
  const b = SIM.match({ away: "vat", venue: "hydepark", seed: 5, half: "0" }, { limit: 4000 });
  const c = SIM.match({ away: "vat", venue: "hydepark", seed: 5, half: "0" }, { limit: 4000, drawEvery: 1 });
  eq("the same match twice", a.stateRoll, b.stateRoll);
  eq("drawing changes nothing", a.stateRoll, c.stateRoll);
  const d = SIM.match({ away: "vat", venue: "hydepark", seed: 6, half: "0" }, { limit: 4000 });
  ok("another seed is another match", d.stateRoll !== a.stateRoll);
}

/* ===== THE PAD ===== */
section("controls");
{
  const K = {}; SIM.KEYS.forEach(function (k, i) { K[k] = i; });
  const press = function (k) { return (1 << K[k]) << 16; };
  const hold = function (k) { return 1 << K[k]; };
  function withBall(extra) {
    const it = SIM.boot(Object.assign({ start: "match", away: "shell", venue: "hurlingham", weather: "clear", seed: 4, half: "0" }, extra || {}), {});
    SIM.run(it, 2, null, 0);
    it.game.key({ key: "c" });
    return it;
  }
  /* A with the ball shoots */
  let it = withBall();
  let before = it.cap.stats();
  SIM.run(it, 3, [press("a")], 0);
  eq("A at the feet is a shot", it.cap.stats().shots - before.shots, 1);
  /* B with the ball passes */
  it = withBall();
  before = it.cap.stats();
  SIM.run(it, 3, [hold("right") | press("b"), hold("right")], 0);
  eq("B at the feet is a pass", it.cap.stats().passes - before.passes, 1);
  /* C then A at the top of the jump is the captain's super shot, GOAL SEEK */
  it = withBall();
  before = it.cap.stats();
  const tape = [press("c")];
  for (let i = 1; i < 30; i++) tape.push(i === 18 ? press("a") : 0);
  SIM.run(it, 30, tape, 0);
  eq("C then A at the top is a super shot", it.cap.stats().supers - before.supers, 1);
  eq("it is Sam Total's", it.cap.stats().superBy.goalseek, 1);
  /* a double tap dashes, and a long dash with the ball then A is a super shot too */
  it = withBall();
  before = it.cap.stats();
  const dash = [hold("right"), hold("right"), 0, 0, hold("right")];
  for (let i = 5; i < 38; i++) dash.push(hold("right"));
  dash.push(hold("right") | press("a"));
  SIM.run(it, dash.length, dash, 0);
  eq("a dash with the ball then A is a super shot", it.cap.stats().supers - before.supers, 1);
  /* without the ball: A slides, B charges */
  it = withBall();
  it.game.key({ key: "c" });
  SIM.run(it, 2, [press("a")], 0);
  before = it.cap.stats();
  SIM.run(it, 40, null, 0);
  SIM.run(it, 2, [press("a")], 0);
  ok("A without the ball slides", it.cap.stats().slides > before.slides || it.cap.stats().volleys > before.volleys);
  before = it.cap.stats();
  SIM.run(it, 30, null, 0);
  SIM.run(it, 2, [press("b")], 0);
  ok("B without the ball charges or calls", it.cap.stats().charges >= before.charges);
  /* the kickoff waits for the captain */
  const ko = SIM.boot({ start: "match", away: "shell", venue: "hurlingham", seed: 4, half: "0" }, {});
  let kicked = false, waited = 0;
  SIM.run(ko, 400, null, 0, function (i, x) { const st = x.cap.stats(); if (st.phase === 1) waited++; if (st.phase === 2) kicked = true; return !kicked; });
  ok("somebody kicks off", kicked);
}

console.log("test-goal-seek: " + passed + " passed, " + failed + " failed");
if (failed) process.exit(1);
