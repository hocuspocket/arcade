// Writes the attract tapes in tools/demo-paper-storm.json into the DEMO-TAPES block of games/paper-storm/game.js.
//   for k in 0 1 2 3 4 5 6 7; do node tools/bot-paper-storm.js 1 demo=$k; done; node tools/bake-demo-paper-storm.js
"use strict";
const fs = require("fs");
const path = require("path");
const game = path.resolve(__dirname, "..", "games", "paper-storm", "game.js");
const all = JSON.parse(fs.readFileSync(path.resolve(__dirname, "demo-paper-storm.json"), "utf8"));
const at = [0], runs = [];
for (let k = 0; k < 8; k++) { (all[k] || []).forEach((v) => runs.push(v)); at.push(runs.length); }
const body = "      const DEMO_AT = [" + at.join(", ") + "];\n      const DEMO_RUNS = [" + (runs.length ? runs.join(", ") : "0") + "];\n";
const src = fs.readFileSync(game, "utf8");
const out = src.replace(/(\/\* DEMO-TAPES-BEGIN \*\/\n)[\s\S]*?(      \/\* DEMO-TAPES-END \*\/)/, (m, a, b) => a + body + b);
if (out === src && !src.includes(body)) { console.error("bake-demo-paper-storm: no DEMO-TAPES block"); process.exit(1); }
fs.writeFileSync(game, out);
console.log("baked " + runs.length + " runs for " + Object.keys(all).length + " tapes");
