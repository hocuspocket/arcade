/* replay-goal-seek: the determinism check for cartridge 05.

   node tools/replay-goal-seek.js           check against the stored goldens
   node tools/replay-goal-seek.js --write   write the goldens

   The browser side is tools/replay-mileage.js's, reused: the tape arrives as a
   global through addInitScript so nothing is fetched and the page opens from
   file://. Three goldens: a clear day on the lawn at Hurlingham against Shell Co,
   a storm at Richmond against Umbrella Co, so wind, puddles and lightning are in
   the hash too, and a shootout against HMRC on the roof, the tape aiming Hocus's
   kicks and picking the dives. The captain is under the tape, not the AI.

   What it asserts, for each:
     1. Two runs of the same tape in one page load produce identical paired hash
        lists, and so does a third run in a fresh page.
     2. Those lists match the stored goldens in tools/replays/.
     3. The gameplay state list is identical with drawing on and with drawing
        skipped, so draw() reads state and never writes it.
     4. tools/sim-goal-seek.js, the headless runner the match check and the unit
        tests use, rolls the same state hash over the same tape, so what node
        measures is what the browser plays. */
"use strict";
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const M = require("./replay-mileage.js");
const SIM = require("./sim-goal-seek.js");

const ROOT = M.ROOT;
const REPLAYS = M.REPLAYS;
const SLOT = 7;                                  // slot 08 is the eighth card
const KEY = M.KEY;
const CASES = [
  { name: "goal-seek-match", tapeSeed: 20260406, cfg: { start: "match", away: "shell", venue: "hurlingham", weather: "clear", seed: "20260406", half: "0" } },
  { name: "goal-seek-storm", tapeSeed: 20270131, cfg: { start: "match", away: "umbrella", venue: "richmond", weather: "storm", seed: "20270131", half: "0" } },
  { name: "goal-seek-penalties", tapeSeed: 20280405, cfg: { start: "match", pens: "1", away: "hmrc", venue: "roof", seed: "20280405", half: "0" } }
];
const TICKS = 3600;

/* ---------- the tape ----------
   The captain runs in eight directions in spells of 10 to 50 ticks, with a double tap
   now and then to dash; A every 40 to 90 ticks (a shot, a slide or an order), B every
   60 to 120 (a pass, a charge or a call), C every 300 (a jump, a header, a super shot
   if the ball is at his feet), Start never, Select once. */
function makeTape(seed, ticks) {
  let s = seed >>> 0 || 1;
  function next() { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; }
  const out = [];
  let dx = 0, dy = 0, hold = 0, nextA = 50, nextB = 80, tapT = -1, tapDir = 0;
  for (let t = 0; t < ticks; t++) {
    if (hold <= 0) {
      const r = next() % 100, c = next() % 100;
      dx = r < 45 ? 1 : (r < 75 ? -1 : 0);
      dy = c < 30 ? -1 : (c < 60 ? 1 : 0);
      hold = 10 + (next() % 40);
      if (dx !== 0 && (next() % 4) === 0) { tapT = t; tapDir = dx; }
    }
    hold--;
    let held = 0, take = 0;
    /* a double tap: off for four ticks, then on again */
    const inTap = tapT >= 0 && t - tapT < 6;
    const tapOff = inTap && t - tapT >= 2 && t - tapT < 4;
    if (dx < 0 && !tapOff) held |= 1 << KEY.left;
    if (dx > 0 && !tapOff) held |= 1 << KEY.right;
    if (dy < 0) held |= 1 << KEY.up;
    if (dy > 0) held |= 1 << KEY.down;
    if (inTap && t - tapT === 4) take |= 1 << (tapDir < 0 ? KEY.left : KEY.right);
    if (t === nextA) { take |= 1 << KEY.a; nextA = t + 40 + (next() % 50); }
    if (t === nextB) { take |= 1 << KEY.b; nextB = t + 60 + (next() % 60); }
    if ((t % 300) === 250) take |= 1 << KEY.c;
    if (t === 1800) take |= 1 << KEY.select;
    out.push(held | (take << 16));
  }
  return out;
}

function searchFor(cfg) {
  return "?dev&" + Object.keys(cfg).map(function (k) { return k + "=" + cfg[k]; }).join("&") + "&replay=1";
}
async function session(browser, rcfg, search, runs) {
  const page = await M.openROM(browser, search, rcfg, false);
  const out = [];
  for (let i = 0; i < runs; i++) {
    const title = await M.launchSlot(page, i === 0 ? SLOT : 0);
    const r = await M.runOnce(page);
    r.title = title;
    out.push(r);
    await M.goHome(page);
  }
  const errs = page.__errs.slice();
  await page.close();
  return { runs: out, errs };
}
function firstDiff(a, b, what) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return what + " diverged at tick " + i + ": " + a[i] + " then " + b[i];
  if (a.length !== b.length) return what + " list length differs: " + a.length + " then " + b.length;
  return null;
}
function comparePair(a, b, label) {
  const out = [];
  const st = firstDiff(a.state, b.state, "state");
  const px = firstDiff(a.pix, b.pix, "pixels");
  if (st) out.push(label + ": " + st + " (the simulation moved)");
  if (px && !st) out.push(label + ": " + px + " (the state matches, so this is rendering)");
  if (px && st) out.push(label + ": " + px);
  if (a.stateRoll !== b.stateRoll && !st) out.push(label + ": the state roll differs although every sample matched");
  if (a.pixRoll !== b.pixRoll && !px) out.push(label + ": the pixel roll differs although every sample matched");
  if (a.ticks !== b.ticks) out.push(label + ": ran " + a.ticks + " ticks then " + b.ticks);
  return out;
}
function rcfgFor(tape, over) {
  return Object.assign({ on: true, seed: 0, ticks: tape, batch: 64, sample: 1, drawEvery: 1, limit: tape.length }, over || {});
}
function stalledOut(runs, label) {
  const out = [];
  for (const r of runs) {
    if (!r || !r.stalled) continue;
    const why = (r.errs && r.errs.length) ? " The page threw: " + r.errs.join(" | ") : " Nothing was thrown, so the game has most likely sent itself home.";
    out.push(label + ": the cartridge stopped being ticked at tick " + r.ticks + "." + why);
  }
  return out;
}

async function runCase(browser, c, write) {
  const GOLDEN = path.join(REPLAYS, c.name + ".golden.json"), TAPE = path.join(REPLAYS, c.name + ".tape.json");
  const tape = fs.existsSync(TAPE) && !write ? JSON.parse(fs.readFileSync(TAPE, "utf8")) : { seed: c.tapeSeed, ticks: makeTape(c.tapeSeed, TICKS) };
  const search = searchFor(c.cfg);
  const problems = [];
  const twice = await session(browser, rcfgFor(tape.ticks), search, 2);
  problems.push(...twice.errs);
  if (twice.runs[0].missing) return ["The cartridge did not enter replay mode: games/goal-seek/game.js must end create() with HOCUS.run(game, digest, stats)."];
  problems.push(...stalledOut(twice.runs, c.name + " two runs in one page"));
  if (!/GOAL SEEK|ALP/i.test(twice.runs[0].title || "")) problems.push(c.name + " launched the wrong slot: status read " + JSON.stringify(twice.runs[0].title));
  problems.push(...comparePair(twice.runs[0], twice.runs[1], c.name + " second run in the same page"));
  const fresh = await session(browser, rcfgFor(tape.ticks), search, 1);
  problems.push(...fresh.errs);
  problems.push(...stalledOut(fresh.runs, c.name + " fresh page run"));
  const nodraw = await session(browser, rcfgFor(tape.ticks, { drawEvery: 0 }), search, 1);
  problems.push(...nodraw.errs);
  problems.push(...stalledOut(nodraw.runs, c.name + " run with drawing skipped"));
  if (problems.length) return problems;
  problems.push(...comparePair(twice.runs[0], fresh.runs[0], c.name + " fresh page"));
  const pure = firstDiff(twice.runs[0].state, nodraw.runs[0].state, "state");
  if (pure) problems.push(c.name + ": draw() is not pure with respect to game state: " + pure);
  /* the headless runner, same tape, same arguments */
  const inst = SIM.boot(c.cfg, {});
  const head = SIM.run(inst, tape.ticks.length, tape.ticks, 0);
  if (head.stateRoll !== twice.runs[0].stateRoll >>> 0) problems.push(c.name + ": tools/sim-goal-seek.js rolls " + head.stateRoll + " over the tape, the browser " + twice.runs[0].stateRoll);
  const r0 = twice.runs[0];
  const result = { tapeSeed: tape.seed, ticks: r0.ticks, sample: 1, pix: r0.pix, state: r0.state, pixRoll: r0.pixRoll, stateRoll: r0.stateRoll, stats: r0.stats };
  if (write) {
    fs.writeFileSync(TAPE, JSON.stringify({ seed: tape.seed, ticks: tape.ticks }));
    fs.writeFileSync(GOLDEN, JSON.stringify(result));
    console.log("wrote " + path.relative(ROOT, TAPE) + " and " + path.relative(ROOT, GOLDEN) + " (" + result.ticks + " ticks, state roll " + result.stateRoll + ")");
  } else if (fs.existsSync(GOLDEN)) {
    problems.push(...comparePair(JSON.parse(fs.readFileSync(GOLDEN, "utf8")), result, c.name + " golden"));
  } else problems.push("no golden for " + c.name + ". Run: node tools/replay-goal-seek.js --write");
  const s = r0.stats || {};
  console.log(c.name + ": " + result.ticks + " ticks, state roll " + result.stateRoll + ", pixel roll " + result.pixRoll + "; score " + (s.score || []).join("-") +
    ", shots " + s.shots + ", passes " + s.passes + ", tackles " + s.tackles + ", fouls " + s.fouls + ", supers " + s.supers + ", lightning " + s.bolts + "; headless " + (head.stateRoll === r0.stateRoll >>> 0 ? "matches" : "DIFFERS"));
  return problems;
}

async function main() {
  const write = process.argv.indexOf("--write") >= 0;
  if (!fs.existsSync(REPLAYS)) fs.mkdirSync(REPLAYS, { recursive: true });
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const problems = [];
  for (const c of CASES) problems.push(...(await runCase(browser, c, write)));
  await browser.close();
  if (problems.length) {
    problems.forEach((p) => console.error(p));
    console.error("replay-goal-seek FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
    process.exit(1);
  }
  console.log("replay-goal-seek ok");
}

if (require.main === module) {
  main().catch((e) => { console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
}
module.exports = { makeTape, SLOT, CASES };
