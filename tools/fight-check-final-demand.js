// Cartridge 05 measured: AI against AI over every pairing of the six fighters
// (mirror matches included), checking that every match ends, nobody is stuck, the
// clock rarely decides, and no fighter wins far more or far less than the rest.
// The win-rate gate is held among the fighters with painted art, in their matches
// against each other (eight seeds a pairing): a stand-in's blocky Red Tape poses
// have nothing like the painted figures' boxes, so its rate is reported, not judged,
// until its own art is in.
//
//   node tools/fight-check-final-demand.js            36 pairings x 2 seeds
//   node tools/fight-check-final-demand.js --quick    each fighter once, for npm test
//   node tools/fight-check-final-demand.js --level 6  the right side's AI level (the left plays at 4)
"use strict";

const SIM = require("./sim-final-demand.js");
const A = require("../games/final-demand/assets.js");
const fs = require("fs");
const path = require("path");

const QUICK = process.argv.indexOf("--quick") >= 0;
const li = process.argv.indexOf("--level");
const LEVEL = li >= 0 ? process.argv[li + 1] : "4";
const play = A.fighters.filter(function (f) { return f.playable; }).map(function (f) { return f.id; });
const painted = {};
play.forEach(function (id) { painted[id] = fs.existsSync(path.join(__dirname, "..", "games", "final-demand", "src", "fighters", id + ".png")); });
const cases = [];
if (QUICK) play.forEach(function (id, i) { cases.push([id, play[(i + 1) % play.length], "11"]); });
else play.forEach(function (a) {
  play.forEach(function (b) {
    const seeds = painted[a] && painted[b] && a !== b ? ["21", "22", "23", "24", "25", "26", "27", "28"] : ["21", "22"];
    seeds.forEach(function (seed) { cases.push([a, b, seed]); });
  });
});

const wins = {}, games = {}, pwins = {}, pgames = {};
play.forEach(function (id) { wins[id] = 0; games[id] = 0; pwins[id] = 0; pgames[id] = 0; });
let errs = [], rounds = 0, timeouts = 0, hits = 0, throws = 0, specials = 0, finishers = 0, ticks = 0, combo = 0;
const t0 = Date.now();
cases.forEach(function (c) {
  const r = SIM.match({ p1: c[0], p2: c[1], seed: c[2], level: LEVEL }, { limit: 40000 });
  const s = r.stats;
  if (!r.done) { errs.push(c.join(" ") + ": the match did not end in 40000 ticks (rounds " + s.rounds + ", states " + s.states + ")"); return; }
  const w = s.lastWinner === 0 ? c[0] : c[1], l = s.lastWinner === 0 ? c[1] : c[0];
  if (c[0] !== c[1]) { wins[w]++; games[w]++; games[l]++; }
  if (c[0] !== c[1] && painted[c[0]] && painted[c[1]]) { pwins[w]++; pgames[w]++; pgames[l]++; }
  rounds += s.rounds; timeouts += s.timeouts; hits += s.hits; throws += s.throws; specials += s.specials; finishers += s.finishers; ticks += r.ticks;
  if (s.combosMax > combo) combo = s.combosMax;
  if (s.rounds < 2 || s.rounds > 5) errs.push(c.join(" ") + ": " + s.rounds + " rounds");
});
const n = cases.length;
console.log("fight-check-final-demand: " + n + " matches in " + ((Date.now() - t0) / 1000).toFixed(1) + " s, the right side at level " + LEVEL);
console.log("  per match: " + (rounds / n).toFixed(1) + " rounds, " + (ticks / n / 60).toFixed(0) + " s, " + (hits / n).toFixed(0) + " hits, " + (throws / n).toFixed(1) + " throws, " + (specials / n).toFixed(0) + " specials; " + timeouts + " rounds went the distance, " + finishers + " FINAL DEMANDs, longest combo " + combo);
if (!QUICK) {
  console.log("  wins outside mirror matches: " + play.map(function (id) { return id + (painted[id] ? "" : " (stand-in)") + " " + wins[id] + "/" + games[id]; }).join(", "));
  const pp = play.filter(function (id) { return painted[id]; });
  if (pp.length > 1) {
    console.log("  painted against painted: " + pp.map(function (id) { return id + " " + pwins[id] + "/" + pgames[id]; }).join(", "));
    pp.forEach(function (id) {
      const pct = pgames[id] ? Math.round(100 * pwins[id] / pgames[id]) : 0;
      if (pct < 15 || pct > 85) errs.push(id + " wins " + pct + " per cent of its matches against painted fighters, outside 15 to 85");
    });
  }
}
if (timeouts * 4 > rounds) errs.push(timeouts + " of " + rounds + " rounds went the distance, more than a quarter");
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
console.log("fight-check ok");
