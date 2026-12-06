#!/usr/bin/env node
/* What a frame of Paper Storm costs the console to draw, counted and held to a cap.

     node tools/cost-paper-storm.js            the whole game in god mode, about 20 seconds
     node tools/cost-paper-storm.js --quick    the first quarter only, in npm test
     node tools/cost-paper-storm.js --report   print the table and never fail

   The device's draw time is spent in two places. The backdrop is a row copy out of the
   ring, the same 71,680 bytes whatever is painted on it. Everything else is a sprite, and
   con_blit and con_shade test every pixel of a sprite's box, so the number that moves the
   draw time is tested pixels a frame. This tool flies the cartridge headless
   (tools/sim-paper-storm.js) with a seeded pad, counts those pixels on every frame and
   fails when the worst frame or the mean passes the cap.

   The cap comes from the board. Before the rework (2026-11-14) the worst frame tested
   6,300 pixels and the mean was 2,000 to 2,800, and the ES3N28P drew those frames in 2.4
   to 4.1 ms of its 8 ms budget (firmware/README.md). By that ratio 16,000 tested pixels is
   about 8 ms and 6,000 about 4.5 ms. The rate is inferred from those two points and wants
   measuring on the board in the port pass; until then these two numbers are the budget.
   A boss fight is counted for its first minute (BOSS_TICKS) and then the boss is filed with
   the dev key, as the owner decided on 2026-11-22. The pad is random, so it can take ten
   minutes to beat a boss that is only hurt while it hovers, where a player takes about one,
   and a mean over those ten minutes is a mean over boss frames alone. Every frame that is
   counted is counted at its full cost, and the worst frame is still the worst of all. */
"use strict";
const SIM = require("./sim-paper-storm.js");

const CAP_WORST = 16000, CAP_MEAN = 6000;
const QUICK = process.argv.indexOf("--quick") >= 0, REPORT = process.argv.indexOf("--report") >= 0, LOOP2 = process.argv.indexOf("--loop2") >= 0;
const STAGE_TICKS = 40000, BOSS_TICKS = 3600;

function fly(stage, ticks, seed) {
  const m = { blit: 0, shade: 0, layer: 0, rect: 0, text: 0 };
  const inst = SIM.boot({ start: "stage", stage: stage, god: 1, loop: LOOP2 ? 1 : 0 }, { meter: m });
  const tape = SIM.makeTape(seed, ticks);
  const out = { stage: stage, frames: 0, sum: 0, worst: 0, worstAt: 0, worstDist: 0, layerMax: 0, rectMax: 0, textMax: 0, shadeSum: 0, end: null, filed: 0 };
  let lastDist = -1, held = 0;           // the script clock holds while a boss is alive
  for (let t = 0; t < ticks; t++) {
    SIM.feed(inst.input, tape[t] | 0);
    inst.game.update();
    m.blit = 0; m.shade = 0; m.layer = 0; m.rect = 0; m.text = 0;
    inst.game.draw();
    const st = inst.cap.stats();
    if (st.stage !== stage || st.mode === 5) { out.end = st; break; }   // the next quarter, or the year closed
    if (st.dist === lastDist) { if (++held === BOSS_TICKS) { inst.game.key({ key: "y" }); out.filed++; } } else { lastDist = st.dist; held = 0; }
    const px = m.blit + m.shade;
    out.frames++; out.sum += px; out.shadeSum += m.shade;
    if (px > out.worst) { out.worst = px; out.worstAt = t; out.worstDist = st.dist; }
    if (m.layer > out.layerMax) out.layerMax = m.layer;
    if (m.rect > out.rectMax) out.rectMax = m.rect;
    if (m.text > out.textMax) out.textMax = m.text;
  }
  out.mean = out.frames ? Math.round(out.sum / out.frames) : 0;
  out.shadeMean = out.frames ? Math.round(out.shadeSum / out.frames) : 0;
  return out;
}

const stages = QUICK ? [1] : [1, 2, 3, 4];
const rows = stages.map(function (n) { return fly(n, STAGE_TICKS, 7 * n); });
let bad = 0;
console.log("cost-paper-storm" + (LOOP2 ? " (tax year 2)" : "") + ": tested pixels a frame (blit + shade), cap " + CAP_WORST + " worst and " + CAP_MEAN + " mean");
rows.forEach(function (r) {
  const over = r.worst > CAP_WORST || r.mean > CAP_MEAN;
  if (over) bad++;
  console.log("  Q" + r.stage + ": mean " + r.mean + " (shade " + r.shadeMean + "), worst " + r.worst + " at tick " + r.worstAt + " dist " + r.worstDist +
    "; layer " + r.layerMax + " B, rect " + r.rectMax + " px, text " + r.textMax + " chars at most; " + r.frames + " frames" + (r.filed ? ", " + r.filed + " boss" + (r.filed > 1 ? "es" : "") + " filed after a minute" : "") + (r.end ? "" : ", quarter not finished") + (over ? "  OVER" : ""));
});
if (bad && !REPORT) { console.error("cost-paper-storm: " + bad + " quarter" + (bad > 1 ? "s" : "") + " over the cap"); process.exit(1); }
console.log("cost-paper-storm " + (bad ? "over the cap (report only)" : "ok"));
