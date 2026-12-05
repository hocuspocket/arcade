/* gp-check: the full championship duration run for cartridge 03.

   node tools/gp-check.js            run it and compare with the golden
   node tools/gp-check.js --write    write tools/replays/gp-desk.golden.json
   node tools/gp-check.js --ticks N  a shorter run, for development
   node tools/gp-check.js --wrap     development only, see tools/replay-mileage.js

   This is not in npm test. It runs on demand, in CI or before a release, which
   is what acceptance criterion 11 asks for.

   It uses the same replay mode as tools/replay-mileage.js with one difference:
   on sub-ticks that are not sample points it skips draw() and the framebuffer
   hash, and keeps the gameplay state hash on every tick. That is sound because
   draw() is pure with respect to game state, and replay-mileage.js asserts that
   rather than assuming it: it runs the same tape with drawing on and off and
   compares the state rolls. The pixel hash is only meaningful at sample points
   anyway.

   What batching removes is the frame wait, not the work. A 126,000 tick
   championship is about 1,970 shell calls instead of 126,000, but it is still
   126,000 updates. Skipping the draw and the 9.7 GB of framebuffer hashing on
   unsampled ticks is what brings it under a minute. Criterion 11 asserts a tick
   count and not a duration, so nothing here depends on the wall clock. */
"use strict";
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const R = require("./replay-mileage.js");
const A = require(path.join(__dirname, "..", "games", "mileage", "assets.js"));

const GOLDEN = path.join(R.REPLAYS, "gp-desk.golden.json");
const GP_TICKS = 126000;                      // criterion 11: eight events, under 35 minutes of play
const SAMPLE = 60;                            // one drawn and pixel hashed tick per second of play
const BATCH = 64;

function arg(name, dflt) {
  const i = process.argv.indexOf(name);
  if (i < 0 || i + 1 >= process.argv.length) return dflt;
  const v = parseInt(process.argv[i + 1], 10);
  return isNaN(v) ? dflt : v;
}
const intArg = arg;

/* The tape has to actually enter the championship, and a blind cadence of Start
   cannot: Start is the pause toggle during a race, so a Start that lands
   mid-race stops the simulation rather than advancing a screen, and the mode
   screen has to be on Grand Prix when Start lands on it or the run drives
   eight single races and reports a championship that never began. The mode
   screen opens on Grand Prix since 2026-09-22; before that the tape pressed
   up from Single Race first.

   So the tape is explicit. The setup walks Title, Grand Prix, vehicle and
   the first event card. After that Start is pressed only inside a window that
   opens once a race must already be over, which walks Result, Table and the
   next event card. Nothing is pressed during a race at all.

   The last event stops on the Computation screen rather than pressing on,
   because gpDone is read from the screen the run finishes on.

   The cars drive themselves under auto=1, so the tape carries no throttle. */
const RACE_WINDOW = 9000;              // generous: an AI race is about 5,500 ticks

function gpTape(ticks, events) {
  const t = new Array(ticks).fill(0);
  const START = 1 << R.KEY.start;
  const tap = (at, bit) => { if (at >= 0 && at < ticks) t[at] |= bit << 16; };

  tap(30, START);                      // title to the mode screen, which opens on Grand Prix
  tap(150, START);                     // mode to the vehicle screen
  tap(210, START);                     // vehicle confirmed, the championship opens
  tap(270, START);                     // the first event card starts racing

  let at = 270 + RACE_WINDOW;
  for (let e = 0; e < events; e++) {
    const last = e === events - 1;
    tap(at, START);                    // result to the standings table
    tap(at + 60, START);               // table to the next event card, or to the computation
    if (!last) tap(at + 120, START);   // event card to the next race
    at += RACE_WINDOW;
  }
  return t;
}

(async () => {
  const write = process.argv.indexOf("--write") >= 0;
  const wrap = process.argv.indexOf("--wrap") >= 0;      // development only, see replay-mileage.js
  let ticks = arg("--ticks", GP_TICKS);
  if (wrap && write) {
    console.error("--wrap cannot write a golden: its state hash is the generator alone, not the game.");
    process.exit(2);
  }
  if (!fs.existsSync(R.REPLAYS)) fs.mkdirSync(R.REPLAYS, { recursive: true });

  const events = intArg("--events", 8);
  /* The run is sized to the tape, not to the criterion's ceiling. Running on to
     126,000 ticks would leave the game sitting on the Computation screen with
     gpTicks still counting, and the figure the criterion is asserted against
     would be the budget rather than the championship. */
  if (process.argv.indexOf("--ticks") < 0) ticks = 270 + events * RACE_WINDOW + 600;
  const cfg = {
    on: true, seed: 20250917, ticks: gpTape(ticks, events),
    batch: BATCH, sample: SAMPLE, drawEvery: 0, limit: ticks, trace: true
  };

  const started = Date.now();
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const search = "?dev&replay=1&auto=1" + (events !== 8 ? "&events=" + events : "");
  const page = await R.openROM(browser, search, cfg, wrap);
  const title = await R.launchSlot(page);
  const out = await R.runOnce(page);
  const errs = page.__errs.slice();
  await browser.close();
  const seconds = Math.round((Date.now() - started) / 100) / 10;

  if (out.stalled) {
    console.error("The cartridge stopped being ticked at tick " + out.ticks + " of " + ticks + ".");
    if (out.errs && out.errs.length) console.error("The page threw: " + out.errs.join(" | "));
    else console.error("Nothing was thrown, so the game has most likely sent itself home.");
    process.exit(1);
  }

  if (out.missing) {
    console.error("The cartridge did not enter replay mode.");
    console.error("games/mileage/game.js must end create() with `return HOCUS.run(game, digest)`.");
    process.exit(2);
  }

  const problems = errs.slice();
  if (!/MILEAGE/i.test(title || "")) problems.push("launched the wrong slot: status read " + JSON.stringify(title));
  if (out.ticks !== ticks) problems.push("ran " + out.ticks + " ticks, asked for " + ticks);

  const result = {
    ticks: out.ticks, sample: SAMPLE, batch: BATCH,
    pix: out.pix, state: out.state, pixRoll: out.pixRoll, stateRoll: out.stateRoll,
    finish: out.stats || null
  };

  /* Criterion 11, asserted rather than hoped for. A championship that never
     started used to pass here, because an unfinished one was treated as
     advisory: the run drove eight single races and reported gpDone 0, and the
     tool exited 0 regardless. An unfinished championship is now fatal, which is
     the whole point of the check.

     gpTicks includes the fixed waiting the tape spends on menu screens, so the
     figure is an over-estimate of play. That is the safe direction: if the
     padded number is inside the budget then the real one is. */
  const f = out.stats;
  if (!f) {
    problems.push("the cartridge reported no stats(), so nothing about the championship can be asserted");
  } else if (!f.gpDone) {
    problems.push("the championship never reached the Computation screen: gpDone 0 after " + out.ticks +
      " ticks, with gpTicks " + (f.gpTicks | 0) + ". The tape did not enter Grand Prix, or a race outran its " +
      RACE_WINDOW + " tick window and a Start landed mid-race, which pauses rather than advances.");
  } else {
    if ((f.gpTicks | 0) <= 0) problems.push("the championship reports gpTicks 0, so nothing was timed");
    if ((f.gpTicks | 0) > GP_TICKS) problems.push("the championship took " + f.gpTicks + " ticks, over the " + GP_TICKS + " budget");
    for (const k of ["money", "placing", "rank"]) {
      if (f[k] === undefined || f[k] === null || f[k] === "") problems.push("the closing screen is missing its " + k + " line");
    }
  }

  if (write) {
    fs.writeFileSync(GOLDEN, JSON.stringify(result));
    console.log("wrote " + path.relative(R.ROOT, GOLDEN) + ": " + result.ticks + " ticks, " +
      result.state.length + " samples, state roll " + result.stateRoll);
  } else if (fs.existsSync(GOLDEN)) {
    const want = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
    const diff = (a, b, what) => {
      const n = Math.min(a.length, b.length);
      for (let i = 0; i < n; i++) if (a[i] !== b[i]) return what + " diverged at tick " + (i * SAMPLE) + ": " + a[i] + " then " + b[i];
      if (a.length !== b.length) return what + " sample count differs: " + a.length + " then " + b.length;
      return null;
    };
    const st = diff(want.state, result.state, "state");
    const px = diff(want.pix, result.pix, "pixels");
    if (st) problems.push(st + " (the simulation moved)");
    if (px && !st) problems.push(px + " (the state matches, so this is rendering)");
    if (px && st) problems.push(px);
    if (want.stateRoll !== result.stateRoll && !st) problems.push("the state roll differs although every sample matched, so a tick between samples moved");
  } else {
    problems.push("no golden. Run: node tools/gp-check.js --write");
  }

  /* Printed whether or not the run passes, so a missing golden reads differently
     from a divergence. */
  console.log("gp-check: " + result.ticks + " ticks in " + seconds + " s of wall clock, " +
    result.state.length + " sample points, state roll " + result.stateRoll +
    ", pixel roll " + result.pixRoll);

  /* The closing numbers reconciled against the table the tool emitted, rather
     than merely printed. The rank is a pure function of the money and the
     vehicle's own thresholds, so the cartridge and assets.js have to agree about
     it; if they do not, one of them has drifted and the rank is the first place
     it would show, because nothing in play reads these until the last screen. */
  if (f && f.gpDone && out.trace && out.trace.length) {
    const last = out.trace[out.trace.length - 1];
    const veh = A.vehicles[last[37]];                 // digest slot 36, the player's vehicle
    if (!veh) {
      problems.push("the digest reported vehicle index " + last[37] + ", which is not in the table");
    } else {
      const champion = (f.placing | 0) === 1;
      const money = f.money | 0;
      let want = 3;
      if (money > 0) {
        if (champion && money >= veh.rankClean) want = 0;
        else if (money >= veh.rankAccepted) want = 1;
        else if (money >= veh.rankEnquiry) want = 2;
      }
      if ((f.rank | 0) !== want) {
        problems.push("the Computation rank disagrees with the emitted thresholds for the " + veh.key +
          ": " + money + "p with placing " + f.placing + " should be rank " + want + ", the cartridge says " + f.rank);
      } else {
        console.log("  Reconciled: " + money + "p against the " + veh.key + " thresholds " +
          veh.rankClean + " clean, " + veh.rankAccepted + " accepted, " + veh.rankEnquiry +
          " enquiry, so rank " + want + " is right.");
      }
    }
  }

  if (f && f.gpDone) {
    console.log("  Championship over " + events + " event" + (events === 1 ? "" : "s") +
      " finished in " + f.gpTicks + " ticks of the " + GP_TICKS + " budget, menu waiting included.");
    console.log("  Computation: money " + f.money + "p, placing " + f.placing + ", rank " + f.rank);
  }

  if (problems.length) {
    problems.forEach((p) => console.error(p));
    console.error("gp-check FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
    process.exit(1);
  }

})();
