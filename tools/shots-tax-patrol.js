// Photographs the round 2 and 3 additions: a ring close and far in the chase and top views,
// the burner gauge cold, hot and cooling, the low-daylight pulse and the clear card.
//   node tools/shots-tax-patrol.js [day=3]     writes tools/patrol-shots/r3-*.png
"use strict";
const path = require("path");
const SG = require("./sim-common.js");
const sim = require("./sim-tax-patrol.js");

const day = process.argv[2] ? process.argv[2].replace("day=", "") : "3";
const out = path.join(SG.ROOT, "tools", "patrol-shots");
const inst = sim.boot({ start: "day", day: day, fly: "1" });
const g = inst.game;
const DAYLEN = { 1: 4500, 2: 5700, 3: 5400, 4: 6000, 5: 5700 }[day];
const PFX = process.env.PFX || "r3";
function snap(name) { g.draw(); SG.snapshot(inst, path.join(out, PFX + "-" + name + ".png"), 2); }
function step(n, keys) { for (let i = 0; i < n; i++) { SG.feed(inst.input, keys || 0); g.update(); } }
function place(dist, view) {
  const b = g.__bot(), j = b.jet;
  /* approach ring 0 from the south-west, level with it */
  const yaw = 8192;
  j.yaw = yaw; j.pitch = 0; j.bank = 0; j.roll = 0;
  const c = Math.cos(yaw / 65536 * 2 * Math.PI), s = Math.sin(yaw / 65536 * 2 * Math.PI);
  j.x = b.ringX[0] - Math.round(c * dist * 256); j.y = b.ringY[0] - Math.round(s * dist * 256); j.z = b.ringZ[0];
  step(8);
}
step(5);
const b = g.__bot();
if (process.env.R7) {
  /* medal ticks on the daylight bar early and late on day 1, then day 4's cross-wind card and flight */
  const i2 = sim.boot({ start: "day", day: "1", fly: "1" }); const g2 = i2.game;
  function s2(n, name) { for (let i = 0; i < n; i++) { SG.feed(i2.input, 0); g2.update(); } g2.draw(); SG.snapshot(i2, path.join(out, PFX + "-" + name + ".png"), 2); }
  s2(200, "bar-early"); g2.__bot().S.elapsed = 3000; s2(5, "bar-late");
  const i3 = sim.boot({ start: "day", day: "4" }); const g3 = i3.game;
  function s3(n, name) { for (let i = 0; i < n; i++) { SG.feed(i3.input, 0); g3.update(); } g3.draw(); SG.snapshot(i3, path.join(out, PFX + "-" + name + ".png"), 2); }
  s3(30, "wind-card");
  SG.feed(i3.input, 1 << (16 + SG.KEY.start)); g3.update(); s3(600, "wind-fly");
  const j = g3.__bot().jet; const x0 = j.x; s3(60, "wind-fly2"); console.log("mode", g3.__bot().S.mode, "drift", (j.x - x0) >> 8);
  process.exit(0);
}
if (process.env.R6) {
  /* the medals: title, briefing card, and the clear card for a new gold medal */
  const i2 = sim.boot({ start: "title", fly: "1" }); const g2 = i2.game;
  function s2(n, name) { for (let i = 0; i < n; i++) { SG.feed(i2.input, 0); g2.update(); } g2.draw(); SG.snapshot(i2, path.join(out, PFX + "-" + name + ".png"), 2); }
  s2(400, "title");
  SG.feed(i2.input, 1 << (16 + SG.KEY.start)); g2.update(); s2(30, "card");
  s2(300, "fly");
  g2.__bot().S.elapsed = 600; g2.key({ key: "e" }); s2(30, "clear-gold"); console.log("mode", g2.__bot().S.mode, "got", g2.__bot().S.got, g2.__bot().S.need, "medal", g2.__bot().S.medal);
  { const S2 = g2.__bot().S; S2.mode = 0; S2.t = 0; S2.pickDay = 0; S2.savedBest = S2.savedBest; } s2(40, "title-medal"); /* the saved medal now shows on the title */
  SG.feed(i2.input, 0);
  process.exit(0);
}
if (process.env.R5) {
  /* a newcomer's first minute: the hint, the par on the briefing card and the title */
  const i2 = sim.boot({ start: "title" }); const g2 = i2.game;
  function s2(n, name) { for (let i = 0; i < n; i++) { SG.feed(i2.input, 0); g2.update(); } g2.draw(); SG.snapshot(i2, path.join(out, PFX + "-" + name + ".png"), 2); }
  s2(400, "title");
  SG.feed(i2.input, 1 << (16 + SG.KEY.start)); g2.update(); s2(30, "card");
  s2(200, "fly1"); s2(500, "fly2");
  process.exit(0);
}
if (process.env.MIX) {
  /* a return, then a ring a moment later: the mixed bonus */
  b.S.mixK = 1; b.S.mixT = 200; b.S.elapsed = 3000; const e0 = b.S.elapsed;
  b.jet.x = b.ringX[0]; b.jet.y = b.ringY[0]; b.jet.z = b.ringZ[0]; step(2); snap("mix");
  console.log("mixed pop", b.S.mix3T > 0, "elapsed delta", b.S.elapsed - e0);
  process.exit(0);
}
if (process.env.R4) {
  /* the ring pointer on screen and at the edge, the sweep pop, and the card with its bests */
  place(70); snap("ptr-on");
  b.jet.yaw = (b.jet.yaw + 24000) & 65535; step(6); snap("ptr-edge");
  place(50); b.S.pop2T = 100; b.S.pop2K = 3; b.S.pop2B = 10; snap("sweep-pop");
  b.S.elapsed = 1500; b.S.rstreakBest = 3; b.S.ringGot = 3; b.S.skims = 1; b.S.chainBest = 9; b.S.savedChain = 5;
  g.key({ key: "e" }); step(30); b.S.newBest = 1; b.S.newChain = 1; b.S.sweep = 1; snap("card-new");
  process.exit(0);
}
if (process.env.BURN) {
  /* the burner on, straight and in a bank, over the lake */
  step(120, 1 << SG.KEY.a); snap("burn-straight");
  step(70, (1 << SG.KEY.a) | (1 << SG.KEY.right)); snap("burn-bank");
  step(60, (1 << SG.KEY.a) | (1 << SG.KEY.left)); snap("burn-bank2");
  process.exit(0);
}
[["far", 120], ["mid", 60], ["close", 28]].forEach(function (p) { place(p[1]); snap("ring-" + p[0]); });
/* low over the water, to see the skim and the ring together */
place(40); b.jet.z = b.ringZ[0] - (6 << 8); step(1); snap("ring-low");
/* the top view */
SG.feed(inst.input, 1 << (16 + SG.KEY.c)); g.update(); step(30);
[["far", 120], ["close", 28]].forEach(function (p) { place(p[1]); snap("top-ring-" + p[0]); });
SG.feed(inst.input, 1 << (16 + SG.KEY.c)); g.update(); step(30);
/* burner gauge: cold, hot, cooling */
b.S.heat = 0; b.S.cool = 0; snap("heat-cold");
b.S.heat = 380; snap("heat-hot");
b.S.heat = 0; b.S.cool = 100; b.S.heat = 300; step(0); snap("heat-cool");
/* the ring streak, and the last twenty seconds at 20 s, 10 s and 3 s */
b.S.cool = 0; b.S.heat = 0; b.S.rstreak = 3; b.S.rstreakT = 400; b.S.pop2T = 60; b.S.pop2K = 2; b.S.pop2N = 3; b.S.pop2B = 5;
[["low20", 1200], ["low10", 600], ["low3", 180]].forEach(function (p) {
  b.S.elapsed = DAYLEN - p[1] - 20; step(20); snap(p[0]);
});
/* the clear card: every return filed at once through the dev key */
b.S.elapsed = 1500; b.S.rstreakBest = 3; b.S.ringGot = 2; b.S.skims = 1;
g.key({ key: "e" }); step(200); snap("card");
console.log("shots in", out);
