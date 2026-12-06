#!/usr/bin/env node
/* Sums up the JSON lines the bot prints with json=1 (see bot-shoebox-run.sh). */
"use strict";
const fs = require("fs");
const NAMES = ["Assessor", "Algorithm", "Junior", "Compliance"];
const rows = [];
process.argv.slice(2).forEach(function (f) {
  fs.readFileSync(f, "utf8").split("\n").forEach(function (l) { if (l.indexOf("JSON ") === 0) rows.push(JSON.parse(l.slice(5))); });
});
rows.sort(function (a, b) { return a.seed - b.seed; });
const byYear = {}, killers = [0, 0, 0, 0], diedAt = {};
let cleared = 0, secs = 0, lives = 0, capped = 0;
rows.forEach(function (r) {
  cleared += r.cleared; secs += r.ticks / 60; lives += r.deaths.length; if (!r.over) capped++;
  r.deaths.forEach(function (d) { byYear[d.level] = (byYear[d.level] || 0) + 1; if (d.by >= 0) killers[d.by]++; });
  console.log("seed " + r.seed + ": cleared " + r.cleared + ", ended year " + r.level + (r.over ? " (game over)" : " (cap)") + ", " + (r.ticks / 60 | 0) + "s, score " + r.score +
    ", deaths " + r.deaths.map(function (d) { return "y" + d.level + ":" + (d.by >= 0 ? NAMES[d.by][0] : "?"); }).join(" "));
});
const n = rows.length;
console.log("SUMMARY " + n + " runs: years cleared avg " + (cleared / n).toFixed(2) + ", play avg " + (secs / n | 0) + "s, lives lost avg " + (lives / n).toFixed(1) + ", still alive at cap " + capped);
console.log("  deaths by year: " + Object.keys(byYear).map(function (y) { return "y" + y + "=" + byYear[y]; }).join(" "));
console.log("  killers: " + NAMES.map(function (nm, i) { return nm + " " + killers[i]; }).join(", "));
