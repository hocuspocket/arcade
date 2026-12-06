// Match check for cartridge 05, Goal Seek: the rules measured over whole matches.
//
//   node tools/match-check-goal-seek.js            every opponent at every venue, three seeds
//   node tools/match-check-goal-seek.js --season   ten whole seasons with the AI captain
//   node tools/match-check-goal-seek.js --quick    one match against each opponent at home: every match
//                                                  finishes, nothing stalls, wide bands only (npm test runs this)
//
// Headless, through tools/sim-goal-seek.js, with the AI on both captains (auto=1)
// and SHORT halves. The full run rotates five Hocus lineups so every one of the
// twelve squad men, and so every personal super shot, takes the field.
//
// Gates, each one a number the run prints:
//   every match reaches full time, and no ball goes untouched for 600 ticks
//   goals per match average 2 to 9, and fewer than a fifth of matches are 0-0
//   fouls per match average 2 to 14; a threshold penalty at least once in five
//     matches; points expire; nobody overflows the pop pool
//   every restart (throw, corner, goal kick, free kick, penalty) is seen
//   every team shot, and every personal shot fielded up front, is used (full run; a
//     midfielder's or defender's shot is counted and reported, since they seldom carry
//     the ball into range on their own and are usually ordered to shoot)
//   lightning strikes somebody at a storm venue, puddles exist where it rains (full run)
//   HMRC is the hardest opponent: Hocus's points per match against HMRC are the lowest
// Exit 1 on any gate.

"use strict";

const SIM = require("./sim-goal-seek.js");
const A = require("../games/goal-seek/assets.js");

const QUICK = process.argv.indexOf("--quick") >= 0;
const SEASONS = process.argv.indexOf("--season") >= 0;

/* ===== whole seasons =====
   Every season reaches its end screen; after the league the table holds 28 results,
   seven games a side, wins equal to losses and points that add up; the save decodes to
   the season it was written from; and a season saved after round three and booted
   again from that blob ends exactly as the one that ran straight through. */
function playSeason(seed, save, stopRound) {
  const inst = SIM.boot({ auto: "1", autoseason: "1", half: "0", seed: seed }, save ? { save: save } : {});
  let out = null, matches = 0, last = -1, blob = null, ticks = 0;
  SIM.run(inst, 600000, null, 0, function (i, it) {
    const st = it.cap.stats(), se = st.season;
    ticks = i;
    if (st.mode === 4 && last !== 4) matches++;
    last = st.mode;
    if (stopRound !== undefined && se.round === stopRound && st.mode === 7) { blob = Uint8Array.from(it.cap.con.save.read()); return false; }
    if (st.mode === 9 && (se.champion || se.out || (!se.on && se.cup === 0))) { out = st; return false; }
    return true;
  });
  return { out: out, matches: matches, blob: blob, ticks: ticks, inst: inst };
}
if (SEASONS) {
  const P = SIM.boot({}, {}).def.pure;
  const fails = [];
  let champions = 0, cupRuns = 0, shootouts = 0;
  const finishes = [];
  const t0 = Date.now();
  for (let k = 0; k < 10; k++) {
    const seed = 900 + k * 37;
    const r = playSeason(seed);
    if (!r.out) { fails.push("season " + seed + " never reached its end screen in " + r.ticks + " ticks"); continue; }
    const se = r.out.season;
    const res = Int16Array.from(se.res);
    if (res.some(function (v) { return v < 0; })) fails.push("season " + seed + " ended with unplayed league fixtures");
    const rows = []; for (let i = 0; i < 8; i++) rows.push(new Int32Array(8));
    P.leagueTable(A.season.fixtures, res, rows, A.season.win, A.season.draw, A.season.loss);
    let w = 0, l = 0, gf = 0, ga = 0;
    rows.forEach(function (R, t) {
      if (R[1] !== 7) fails.push("season " + seed + ": " + A.teams[t].key + " played " + R[1]);
      if (R[2] + R[3] + R[4] !== R[1]) fails.push("season " + seed + ": " + A.teams[t].key + " results do not add up");
      if (R[7] !== R[2] * A.season.win + R[3] * A.season.draw) fails.push("season " + seed + ": " + A.teams[t].key + " points do not add up");
      w += R[2]; l += R[4]; gf += R[5]; ga += R[6];
    });
    if (w !== l || gf !== ga) fails.push("season " + seed + ": the table does not balance");
    const order = P.tableSort(rows, new Uint8Array(8));
    const pos = Array.prototype.indexOf.call(order, 0) + 1;
    finishes.push(pos);
    if (se.champion) champions++;
    if (se.cup > 0) cupRuns++;
    if (pos <= 4 && se.cup === 0) fails.push("season " + seed + ": finished " + pos + " and never went to the appeals");
    if (pos > 4 && se.cup > 0) fails.push("season " + seed + ": finished " + pos + " and went to the appeals");
    /* the save holds what was played */
    const o = { lineup: new Uint8Array(6), res: new Int16Array(28) };
    P.unpackSeason(r.inst.cap.con.save.read(), o);
    if (Array.prototype.join.call(o.res, ",") !== Array.prototype.join.call(res, ",")) fails.push("season " + seed + ": the save does not hold the results played");
  }
  /* save and resume */
  const straight = playSeason(4242);
  const part = playSeason(4242, null, 3);
  if (!part.blob) fails.push("the resume check never reached the table after round 3");
  else {
    const resumed = playSeason(4242, part.blob);
    const a = straight.out && straight.out.season, b = resumed.out && resumed.out.season;
    if (!a || !b) fails.push("the resume check did not finish both seasons");
    else if (a.res.join(",") !== b.res.join(",") || a.cup !== b.cup || a.champion !== b.champion) fails.push("a season resumed from its round 3 save ended differently: " + a.res.join(",") + " cup " + a.cup + " against " + b.res.join(",") + " cup " + b.cup);
  }
  console.log("season-check: 10 seasons in " + ((Date.now() - t0) / 1000).toFixed(1) + " s; league finishes " + finishes.join(", ") + "; " + cupRuns + " went to the appeals, " + champions + " won the Supreme Court");
  if (fails.length) { console.log("FAIL\n  " + fails.join("\n  ")); process.exit(1); }
  console.log("season-check ok, and a season resumed from its save ends the same");
  process.exit(0);
}
const LINEUPS = ["10,6,8,4,0,1", "11,7,9,3,0,2", "10,9,6,5,0,1", "11,6,8,4,0,10", "10,6,7,11,0,1"];
const OPPONENTS = A.teams.slice(1).map(function (t) { return t.key; });

const runs = [];
if (QUICK) {
  OPPONENTS.forEach(function (k, i) { runs.push({ away: k, venue: A.venues[A.teams[i + 1].venue].key, seed: 1000 + i, lineup: LINEUPS[i % LINEUPS.length] }); });
} else {
  let n = 0;
  OPPONENTS.forEach(function (k) {
    A.venues.forEach(function (v) {
      for (let s = 0; s < 3; s++) { runs.push({ away: k, venue: v.key, seed: 5000 + n * 7919, lineup: LINEUPS[n % LINEUPS.length] }); n++; }
    });
  });
}

const fails = [];
const tot = { matches: 0, goals: 0, nil: 0, fouls: 0, penalties: 0, expiries: 0, zaps: 0, bolts: 0, supers: 0, superGoals: 0, shots: 0, saves: 0, stall: 0, pop: 0, ticks: 0, restarts: [0, 0, 0, 0, 0, 0, 0] };
const shotUse = {};
const vsPoints = {}, vsGames = {};
const stormVenues = A.venues.filter(function (v) { return A.weathers[v.weather].boltMax > 0; }).map(function (v) { return v.key; });
const t0 = Date.now();
runs.forEach(function (cfg) {
  const r = SIM.match({ away: cfg.away, venue: cfg.venue, seed: cfg.seed, lineup: cfg.lineup, half: "0" }, { limit: 30000 });
  const s = r.stats;
  const tag = cfg.away + "@" + cfg.venue + "#" + cfg.seed;
  if (!r.done) fails.push(tag + " did not reach full time");
  if (s.maxStall >= 600) fails.push(tag + " left the ball untouched for " + s.maxStall + " ticks");
  tot.matches++;
  tot.goals += s.goals; if (s.goals === 0) tot.nil++;
  tot.fouls += s.fouls; tot.penalties += s.penalties; tot.expiries += s.expiries; tot.zaps += s.zaps; tot.bolts += s.bolts;
  tot.supers += s.supers; tot.superGoals += s.superGoals; tot.shots += s.shots; tot.saves += s.saves; tot.pop += s.popOverflow; tot.ticks += s.ticks;
  if (s.maxStall > tot.stall) tot.stall = s.maxStall;
  s.restarts.forEach(function (n, i) { tot.restarts[i] += n; });
  Object.keys(s.superBy).forEach(function (k) { shotUse[k] = (shotUse[k] || 0) + s.superBy[k]; });
  if (stormVenues.indexOf(cfg.venue) >= 0 && s.bolts === 0) fails.push(tag + " is a storm venue and no lightning struck");
  const pts = s.score[0] > s.score[1] ? 3 : (s.score[0] === s.score[1] ? 1 : 0);
  vsPoints[cfg.away] = (vsPoints[cfg.away] || 0) + pts; vsGames[cfg.away] = (vsGames[cfg.away] || 0) + 1;
});
const ms = Date.now() - t0;

const m = tot.matches;
const mean = function (v) { return Math.round((v * 100) / m) / 100; };
console.log("match-check-goal-seek: " + m + " matches in " + (ms / 1000).toFixed(1) + " s");
console.log("  goals " + mean(tot.goals) + " a match, " + tot.nil + " goalless; shots " + mean(tot.shots) + ", saves " + mean(tot.saves) +
  "; supers " + mean(tot.supers) + " (" + tot.superGoals + " scored of " + tot.supers + ")");
console.log("  fouls " + mean(tot.fouls) + " a match, penalties " + tot.penalties + ", points expired " + tot.expiries + "; restarts throw " + tot.restarts[1] +
  ", corner " + tot.restarts[2] + ", goal kick " + tot.restarts[3] + ", free kick " + tot.restarts[6] + ", penalty " + tot.restarts[5]);
console.log("  lightning " + tot.bolts + " strikes, " + tot.zaps + " players zapped; longest untouched ball " + tot.stall + " ticks; pop overflow " + tot.pop);
console.log("  Hocus points a match against: " + OPPONENTS.map(function (k) { return k + " " + (Math.round(vsPoints[k] * 100 / vsGames[k]) / 100); }).join(", "));
console.log("  super shots used: " + Object.keys(shotUse).sort().map(function (k) { return k + " " + shotUse[k]; }).join(", "));

const goalsAvg = tot.goals / m, foulsAvg = tot.fouls / m;
if (tot.pop > 0) fails.push("the pop pool overflowed " + tot.pop + " times");
if (QUICK) {
  /* eight matches is a smoke test of the rules, not a measurement: wide bands only */
  if (goalsAvg < 1 || goalsAvg > 12) fails.push("goals average " + goalsAvg.toFixed(2) + " a match, wanted 1 to 12");
  if (foulsAvg < 1 || foulsAvg > 20) fails.push("fouls average " + foulsAvg.toFixed(2) + " a match, wanted 1 to 20");
} else {
  if (goalsAvg < 2 || goalsAvg > 9) fails.push("goals average " + goalsAvg.toFixed(2) + " a match, wanted 2 to 9");
  if (tot.nil * 5 >= m) fails.push(tot.nil + " of " + m + " matches were 0-0, wanted under a fifth");
  if (foulsAvg < 2 || foulsAvg > 14) fails.push("fouls average " + foulsAvg.toFixed(2) + " a match, wanted 2 to 14");
  if (tot.penalties * 5 < m) fails.push(tot.penalties + " threshold penalties in " + m + " matches, wanted one in five");
  if (tot.expiries === 0) fails.push("no penalty point ever expired");
  [1, 2, 3, 5, 6].forEach(function (k) { if (!tot.restarts[k]) fails.push("no " + ["", "throw in", "corner", "goal kick", "", "penalty", "free kick"][k] + " in the whole run"); });
  const hmrc = vsPoints.hmrc / vsGames.hmrc;
  OPPONENTS.forEach(function (k) { if (k !== "hmrc" && vsPoints[k] / vsGames[k] < hmrc) fails.push(k + " is harder than HMRC: " + (vsPoints[k] / vsGames[k]).toFixed(2) + " points a match against " + hmrc.toFixed(2)); });
}
if (!QUICK) {
  for (let t = 1; t < A.teams.length; t++) { const k = A.shots.keys[A.teams[t].shot]; if (!shotUse[k]) fails.push("team shot " + k + " was never used"); }
  const fielded = {}, back = {};
  LINEUPS.forEach(function (l) { l.split(",").forEach(function (n, slot) { const k = A.shots.keys[A.players[0][n | 0].shot]; if (slot >= 4) fielded[k] = 1; else if (slot > 0) back[k] = 1; }); });
  Object.keys(fielded).forEach(function (k) { if (!shotUse[k]) fails.push("personal shot " + k + " was fielded up front and never used"); });
  console.log("  midfield and defence shots: " + Object.keys(back).sort().map(function (k) { return k + " " + (shotUse[k] || 0); }).join(", "));
  if (tot.zaps === 0) fails.push("lightning never found anybody in a puddle");
}

if (fails.length) { console.log("FAIL\n  " + fails.join("\n  ")); process.exit(1); }
console.log("match-check ok");
