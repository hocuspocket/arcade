/* replay-paper-storm: the determinism check for cartridge 02.

   node tools/replay-paper-storm.js           check against the stored goldens
   node tools/replay-paper-storm.js --write   write the goldens

   The browser side is tools/replay-mileage.js's, reused: the tape arrives as a
   global through addInitScript so nothing is fetched and the page opens from
   file://. Only the slot, the cartridge id, the tape and the file names differ.

   What it asserts:
     1. Two runs of the same tape in one page load produce identical paired hash
        lists, and so does a third run in a fresh page.
     2. Those lists match the stored goldens in tools/replays/.
     3. The gameplay state list is identical with drawing on and with drawing
        skipped, so draw() reads state and never writes it.
   The URL carries start=stage so the cartridge drops straight into stage 1 under
   ?dev, the way Mileage drops into a race; the tape does not have to press
   Start on the title card. */
"use strict";
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const M = require("./replay-mileage.js");

const ROOT = M.ROOT;
const REPLAYS = M.REPLAYS;
/* two scenarios: the opening of stage 1, and the last 900 px of stage 1 under god mode, which walks
   into the Film Scheme Zeppelin (the intro card), fights it and files it (the tally and the fanfare) */
const SCENARIOS = [
  { name: "evaders-stage", search: "?dev&start=stage&stage=1&replay=1", ticks: 5400, seed: 20260131 },
  { name: "evaders-boss", search: "?dev&start=stage&stage=1&from=3900&god=1&replay=1", ticks: 2400, seed: 20261206 }
];
let GOLDEN = "", TAPE = "";
const SLOT = 1;                                  // slot 02 is the second card
const KEY = M.KEY;

/* ---------- the tape ----------
   Fire is held throughout (the cartridge autofires), the drone flies in eight
   directions in runs of 12 to 48 ticks, the beam is held for 60 ticks every 400,
   the freeze tapped every 900. That covers volleys, chains, paths meeting shots,
   pickups, at least one capture attempt and one freeze, and D is held to send a
   Penalty Notice now and then, over 5400 ticks of stage 1, which reaches the Gift
   Aid Glider, fights it over its arena and flies on past it. */
function makeTape(seed, ticks) {
  let s = seed >>> 0 || 1;
  function next() { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; }
  const out = [];
  let steer = 0, climb = 0, hold = 0;
  for (let t = 0; t < ticks; t++) {
    if (hold <= 0) {
      const r = next() % 100, c = next() % 100;
      steer = r < 40 ? -1 : (r < 80 ? 1 : 0);
      climb = c < 30 ? -1 : (c < 60 ? 1 : 0);
      hold = 12 + (next() % 36);
    }
    hold--;
    let held = 1 << KEY.a;
    if (steer < 0) held |= 1 << KEY.left;
    if (steer > 0) held |= 1 << KEY.right;
    if (climb < 0) held |= 1 << KEY.up;
    if (climb > 0) held |= 1 << KEY.down;
    if ((t % 400) >= 200 && (t % 400) < 260) held |= 1 << KEY.b;
    /* the Penalty Notice: D held long enough to arm it, and once every 700 ticks held to the full */
    if (((t % 700) >= 130 && (t % 700) < 180) || ((t % 700) >= 480 && (t % 700) < 580)) held |= 1 << KEY.d;
    let take = 0;
    if ((t % 400) === 200) take |= 1 << KEY.b;
    if ((t % 900) === 700) take |= 1 << KEY.c;
    out.push(held | (take << 16));
  }
  return out;
}

async function session(browser, cfg, search, runs) {
  const page = await M.openROM(browser, search, cfg, false);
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
function cfgFor(tape, over) {
  return Object.assign({ on: true, seed: 20260131, ticks: tape, batch: 64, sample: 1, drawEvery: 1, limit: tape.length }, over || {});
}
function loadTape(sc) {
  if (fs.existsSync(TAPE)) return JSON.parse(fs.readFileSync(TAPE, "utf8"));
  return { seed: sc.seed, ticks: makeTape(sc.seed, sc.ticks) };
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

async function main() {
  const write = process.argv.indexOf("--write") >= 0;
  if (!fs.existsSync(REPLAYS)) fs.mkdirSync(REPLAYS, { recursive: true });
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  for (const sc of SCENARIOS) await scenario(browser, sc, write);
  await browser.close();
  console.log("replay-paper-storm ok");
}

async function scenario(browser, sc, write) {
  GOLDEN = path.join(REPLAYS, sc.name + ".golden.json");
  TAPE = path.join(REPLAYS, sc.name + ".tape.json");
  const tape = loadTape(sc);
  const search = sc.search;
  console.log("== " + sc.name);
  const problems = [];

  const twice = await session(browser, cfgFor(tape.ticks), search, 2);
  problems.push(...twice.errs);
  if (twice.runs[0].missing) {
    console.error("The cartridge did not enter replay mode: games/paper-storm/game.js must end create() with HOCUS.run(game, digest, stats).");
    process.exit(2);
  }
  problems.push(...stalledOut(twice.runs, "the two runs in one page"));
  if (!/PAPER STORM/i.test(twice.runs[0].title || "")) problems.push("launched the wrong slot: status read " + JSON.stringify(twice.runs[0].title));
  problems.push(...comparePair(twice.runs[0], twice.runs[1], "second run in the same page"));

  const fresh = await session(browser, cfgFor(tape.ticks), search, 1);
  problems.push(...fresh.errs);
  problems.push(...stalledOut(fresh.runs, "the fresh page run"));

  const nodraw = await session(browser, cfgFor(tape.ticks, { drawEvery: 0 }), search, 1);
  problems.push(...nodraw.errs);
  problems.push(...stalledOut(nodraw.runs, "the run with drawing skipped"));

  if (problems.length) {
    problems.forEach((x) => console.error(x));
    console.error("replay-paper-storm FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
    process.exit(1);
  }
  problems.push(...comparePair(twice.runs[0], fresh.runs[0], "fresh page"));
  const pure = firstDiff(twice.runs[0].state, nodraw.runs[0].state, "state");
  if (pure) problems.push("draw() is not pure with respect to game state: " + pure);
  if (twice.runs[0].stateRoll !== nodraw.runs[0].stateRoll) problems.push("draw() is not pure with respect to game state: the state roll differs with drawing skipped");

  const r0 = twice.runs[0];
  const result = { tapeSeed: tape.seed, ticks: r0.ticks, sample: 1, pix: r0.pix, state: r0.state, pixRoll: r0.pixRoll, stateRoll: r0.stateRoll, stats: r0.stats };
  if (write) {
    fs.writeFileSync(TAPE, JSON.stringify({ seed: tape.seed, ticks: tape.ticks }));
    fs.writeFileSync(GOLDEN, JSON.stringify(result));
    console.log("wrote " + path.relative(ROOT, TAPE) + " and " + path.relative(ROOT, GOLDEN) + " (" + result.ticks + " ticks, state roll " + result.stateRoll + ")");
  } else if (fs.existsSync(GOLDEN)) {
    const want = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
    problems.push(...comparePair(want, result, "golden"));
  } else {
    problems.push("no golden list. Run: node tools/replay-paper-storm.js --write");
  }
  console.log("replay: " + result.ticks + " ticks, state roll " + result.stateRoll + ", pixel roll " + result.pixRoll);
  if (r0.stats) console.log("  run: score " + r0.stats.score + ", stage " + r0.stats.stage + " at " + r0.stats.dist + " px, filed " + r0.stats.filed + ", best chain " + r0.stats.chain + ", clients lost " + r0.stats.clientsLost + ", shots " + r0.stats.shotsHit + " of " + r0.stats.shotsFired + ", captures " + r0.stats.captures + ", pickups " + r0.stats.pickups + ", freezes " + r0.stats.freezesUsed);
  console.log("  three runs identical: " + (problems.some((p) => /same page|fresh page/.test(p)) ? "NO" : "yes"));
  console.log("  draw() pure with respect to game state: " + (problems.some((p) => /not pure/.test(p)) ? "NO" : "yes"));
  if (problems.length) {
    problems.forEach((p) => console.error(p));
    console.error("replay-paper-storm FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((e) => { console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
}
module.exports = { makeTape, SLOT, SCENARIOS };
