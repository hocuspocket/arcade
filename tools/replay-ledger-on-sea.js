/* replay-ledger-on-sea: the determinism check for cartridge 07.

   node tools/replay-ledger-on-sea.js           check against the stored goldens
   node tools/replay-ledger-on-sea.js --write   write the goldens

   The browser side is tools/replay-mileage.js's, reused as tools/replay-tax-patrol.js
   reuses it: the tape arrives as a global through addInitScript, so nothing is fetched
   and the page opens from file://.

   What it asserts:
     1. Two runs of the same tape in one page load produce identical paired hash
        lists, and so does a third run in a fresh page.
     2. Those lists match the stored goldens in tools/replays/.
     3. The gameplay state list is identical with drawing on and with drawing
        skipped, so draw() reads state and never writes it.
   The URL carries start=drive, so the cartridge drops straight into the car on Quay
   Road under ?dev. Slot 07 is the seventh card: six presses right. */
"use strict";
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const M = require("./replay-mileage.js");

const ROOT = M.ROOT;
const REPLAYS = M.REPLAYS;
const GOLDEN = path.join(REPLAYS, "ledger-drive.golden.json");
const TAPE = path.join(REPLAYS, "ledger-drive.tape.json");
const SLOT = 6;                                  // slot 07 is the seventh card
const KEY = M.KEY;

/* ---------- the tape ----------
   The accelerator is held most of the time, the wheel goes left, right or straight in runs
   of 15 to 70 ticks, the brake comes on for a run now and then (long enough to reverse),
   and the handbrake is pulled in some turns, over 3000 ticks: streets, corners, walls
   met and slid along, the camera pulled in behind the car against a wall. */
function makeTape(seed, ticks) {
  let s = seed >>> 0 || 1;
  function next() { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; }
  const out = [];
  let steer = 0, pedal = 1, hand = 0, hold = 0;
  for (let t = 0; t < ticks; t++) {
    if (hold <= 0) {
      const r = next() % 100, p = next() % 100;
      steer = r < 30 ? -1 : (r < 60 ? 1 : 0);
      pedal = p < 72 ? 1 : (p < 90 ? -1 : 0);
      hand = steer !== 0 && (next() % 5) === 0 ? 1 : 0;
      hold = 15 + (next() % 55);
    }
    hold--;
    let held = 0;
    if (steer < 0) held |= 1 << KEY.left;
    if (steer > 0) held |= 1 << KEY.right;
    if (pedal > 0) held |= 1 << KEY.a;
    if (pedal < 0) held |= 1 << KEY.b;
    if (hand) held |= 1 << KEY.c;
    out.push(held);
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
  return Object.assign({ on: true, seed: 20261129, ticks: tape, batch: 64, sample: 1, drawEvery: 1, limit: tape.length }, over || {});
}
function loadTape() {
  if (fs.existsSync(TAPE)) return JSON.parse(fs.readFileSync(TAPE, "utf8"));
  return { seed: 20261129, ticks: makeTape(20261129, 3000) };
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
  const tape = loadTape();
  const search = "?dev&start=drive&replay=1";
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const problems = [];

  const twice = await session(browser, cfgFor(tape.ticks), search, 2);
  problems.push(...twice.errs);
  if (twice.runs[0].missing) {
    await browser.close();
    console.error("The cartridge did not enter replay mode: games/ledger-on-sea/game.js must end create() with HOCUS.run(game, digest, stats).");
    process.exit(2);
  }
  problems.push(...stalledOut(twice.runs, "the two runs in one page"));
  if (!/LEDGER-ON-SEA/i.test(twice.runs[0].title || "")) problems.push("launched the wrong slot: status read " + JSON.stringify(twice.runs[0].title));
  problems.push(...comparePair(twice.runs[0], twice.runs[1], "second run in the same page"));

  const fresh = await session(browser, cfgFor(tape.ticks), search, 1);
  problems.push(...fresh.errs);
  problems.push(...stalledOut(fresh.runs, "the fresh page run"));

  const nodraw = await session(browser, cfgFor(tape.ticks, { drawEvery: 0 }), search, 1);
  problems.push(...nodraw.errs);
  problems.push(...stalledOut(nodraw.runs, "the run with drawing skipped"));
  await browser.close();

  if (problems.length) {
    problems.forEach((x) => console.error(x));
    console.error("replay-ledger-on-sea FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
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
    problems.push("no golden list. Run: node tools/replay-ledger-on-sea.js --write");
  }
  console.log("replay: " + result.ticks + " ticks, state roll " + result.stateRoll + ", pixel roll " + result.pixRoll);
  if (r0.stats) console.log("  run: ended on tile " + r0.stats.x + ", " + r0.stats.y + " at " + r0.stats.mph + " mph");
  console.log("  three runs identical: " + (problems.some((p) => /same page|fresh page/.test(p)) ? "NO" : "yes"));
  console.log("  draw() pure with respect to game state: " + (problems.some((p) => /not pure/.test(p)) ? "NO" : "yes"));
  if (problems.length) {
    problems.forEach((p) => console.error(p));
    console.error("replay-ledger-on-sea FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
    process.exit(1);
  }
  console.log("replay-ledger-on-sea ok");
}

if (require.main === module) {
  main().catch((e) => { console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
}
module.exports = { makeTape, SLOT, GOLDEN, TAPE };
