#!/usr/bin/env node
/* Writes games/red-tape/tape.json, the attract tape the portal plays before Play is pressed.
     node tools/make-tape-red-tape.js [botSeed] [ticks] [--check]
   The bot of tools/sim-red-tape.js plays level 1 from a title that waits, then the story is
   skipped and the season card dismissed. Every tick is one number: held buttons in bits 0 to 9,
   presses in bits 16 to 25 (up down left right a b c start select d). --check replays the tape
   on several seeds and prints where each one ends. */
"use strict";
const fs = require("fs"), path = require("path");
const SIM = require("./sim-red-tape.js");
const botSeed = process.argv[2] && /^\d+$/.test(process.argv[2]) ? process.argv[2] : "7";
const ticks = process.argv[3] && /^\d+$/.test(process.argv[3]) ? parseInt(process.argv[3], 10) : 4800;
const START = 1 << 7;

function play(seed, tape) {
  const inst = SIM.boot({ level: 0, seed: seed });
  const bot = tape ? null : SIM.makeBot("bot:" + botSeed);
  const out = [];
  let cardAt = -1;
  for (let i = 0; i < ticks; i++) {
    let v;
    if (tape) v = tape[i];
    else {
      const S = inst.S;
      if (S.mode === "attract") v = i === 150 ? START << 16 : 0;         // the title, held for 2.5 s
      else if (S.mode === "story") v = S.t === 40 ? START << 16 : 0;     // skip the story
      else if (S.mode === "card") v = S.t === 40 ? START << 16 : 0;      // leave the season card
      else v = bot(S, i);
    }
    out.push(v >>> 0);
    SIM.tick(inst, v, i);
  }
  return { out: out, S: inst.S };
}

if (process.argv.includes("--check")) {
  const tape = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "games", "red-tape", "tape.json"), "utf8")).tape;
  [20260131, 1, 2, 3, 4].forEach(function (seed) {
    const r = play(seed, tape);
    console.log("seed " + seed + ": mode " + r.S.mode + ", zone " + (r.S.zone + 1) + ", returns " + r.S.returns + ", days " + r.S.days.toFixed(1));
  });
} else {
  const r = play(20260131, null);
  fs.writeFileSync(path.join(__dirname, "..", "games", "red-tape", "tape.json"),
    JSON.stringify({ id: "red-tape", ticks: ticks, sample: 10, drawEvery: 1, query: "", tape: r.out }) + "\n");
  console.log("wrote tape.json: " + ticks + " ticks, ends mode " + r.S.mode + ", returns " + r.S.returns + ", days " + r.S.days.toFixed(1));
}
