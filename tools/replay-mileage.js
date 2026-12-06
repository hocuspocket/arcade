/* replay-mileage: the determinism and camera fairness check for cartridge 03.

   node tools/replay-mileage.js           check against the stored goldens
   node tools/replay-mileage.js --write   write the goldens and the camera baseline
   node tools/replay-mileage.js --camera  the ten race fairness measurement only

   How it avoids fetching anything. Playwright's addInitScript defines
   window.__HOCUS_REPLAY before any script on the page runs, then the page is opened
   from file://. No network request, no XMLHttpRequest, so it works in the one
   environment the repo has to support. The smoke test opens the same URL without
   --allow-file-access-from-files, so a sibling JSON read would be blocked.

   What it asserts:
     1. Two runs of the same tape in one page load produce identical paired hash
        lists, and so does a third run in a fresh page.
     2. Those lists match the stored goldens in tools/replays/.
     3. The gameplay state list is identical with drawing on and with drawing
        skipped, which is what licenses gp-check to skip rendering.
   The pixel hash and the state hash are kept apart on purpose: if only the pixel
   list moved the bug is in rendering, if the state list moved it is in the
   simulation. One list could tell you that something changed and nothing about
   what. */
"use strict";
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const REPLAYS = path.join(ROOT, "tools", "replays");
const GOLDEN = path.join(REPLAYS, "desk-race.golden.json");
const TAPE = path.join(REPLAYS, "desk-race.tape.json");
const BASELINE = path.join(REPLAYS, "camera-baseline.json");
const SLOT = 2;                                  // slot 03 is the third card
const KEY = { up: 0, down: 1, left: 2, right: 3, a: 4, b: 5, c: 6, start: 7, select: 8, d: 9 };

/* ---------- the tape ----------
   A tape is a seed plus two bytes per tick, the held bitmask and the take
   bitmask. It is generated from a seed rather than recorded, so it is small,
   reproducible and does not depend on anybody's hands. Throttle is held down
   throughout and the steering follows a fixed pattern, which is enough to move
   the car around a circuit and to exercise walls and respawns. */
function makeTape(seed, ticks) {
  let s = seed >>> 0 || 1;
  function next() { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; }
  const out = [];
  let steer = 0, hold = 0;
  for (let t = 0; t < ticks; t++) {
    if (hold <= 0) {
      const r = next() % 100;
      steer = r < 34 ? -1 : (r < 68 ? 1 : 0);
      hold = 12 + (next() % 36);
    }
    hold--;
    let held = 1 << KEY.a;                        // throttle down
    if (steer < 0) held |= 1 << KEY.left;
    if (steer > 0) held |= 1 << KEY.right;
    if ((t % 420) === 300) held |= 1 << KEY.b;    // a brake stab, for the handbrake path
    let take = 0;
    if (t === 2) take |= 1 << KEY.a;
    out.push(held | (take << 16));
  }
  return out;
}

/* ---------- the browser side ---------- */
/* Development only, never the default, and it refuses to write a golden.
   It wraps the cartridge in HOCUS.run from outside, which is what worker-3's one
   line will do from inside, so the tooling can be exercised before that line
   exists. The state digest is then the shim's generator alone, which is exactly
   the thin check the plan warns against, so the tool says so on every run. */
function wrapScript() {
  return function () {
    /* This runs before any page script, so window.ROM does not exist yet. Catch
       the assignment the runtime makes and patch register on the way through. */
    var real = null;
    Object.defineProperty(window, "ROM", {
      configurable: true,
      get: function () { return real; },
      set: function (v) {
        real = v;
        if (!v || typeof v.register !== "function") return;
        var reg = v.register;
        v.register = function (def) {
          if (def && def.id === "mileage" && typeof def.create === "function") {
            var inner = def.create;
            def.create = function (api) { return window.HOCUS.run(inner.call(this, api), null); };
          }
          return reg.call(v, def);
        };
      }
    });
  };
}

async function openROM(browser, search, cfg, wrap) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 820 } });
  const errs = [];
  page.on("pageerror", (e) => errs.push("PAGE: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/ERR_TUNNEL|fonts\.g/.test(m.text()) && !/googletagmanager\.com|google-analytics\.com|fonts\.g/.test((m.location() || {}).url || "")) errs.push("CONSOLE: " + m.text());
  });
  page.__errs = errs;
  /* Before any script on the page runs. This is the whole reason the check works
     from file://: the tape arrives as a global, not as a fetch. */
  await page.addInitScript((c) => { window.__HOCUS_REPLAY = c; }, cfg);
  if (wrap) await page.addInitScript(wrapScript());
  await page.goto("file://" + path.join(ROOT, "index.html") + search);
  await page.waitForFunction(() => window.ROM && document.getElementById("padState") &&
    document.getElementById("padState").textContent === "Select a cartridge", null, { timeout: 15000 });
  return page;
}

/* goHome does not reset the shell's cursor, so the caller says how far to move.
   The status line under the pad carries the launched cartridge's title, which is
   the only honest way to assert from outside that the right slot started. */
async function launchSlot(page, steps) {
  const n = steps === undefined ? SLOT : steps;
  /* two animation frames after each press, so the shell has ticked and taken
     it before the next: input.take clears the count, so two presses inside one
     tick were one, and on a loaded machine an 80 ms gap alone launched the
     slot before the one asked for */
  const frames = () => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  for (let i = 0; i < n; i++) { await page.keyboard.press("ArrowRight"); await frames(); await page.waitForTimeout(30); }
  await frames();
  /* the replay wrapper puts a new object in __HOCUS_REPLAY_OUT on every update,
     and the run left at home stops updating, so the run just launched is the
     first object that is not the one there now. Waiting on the status alone let
     a second run in one page compare the first run's hashes with themselves;
     waiting for ticks under 128 missed the start on a loaded machine, where the
     shell catches up several updates a frame */
  await page.evaluate(() => { window.__HOCUS_PREV_OUT = window.__HOCUS_REPLAY_OUT; });
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => {
    const el = document.getElementById("padState");
    const o = window.__HOCUS_REPLAY_OUT;
    /* a cartridge with a `load` list shows "Loading ..." until its banks are in; it has not started yet */
    return el && el.textContent !== "Select a cartridge" && el.textContent.indexOf("Loading ") !== 0 && (!o || o !== window.__HOCUS_PREV_OUT);
  }, null, { timeout: 30000 });
  return await page.evaluate(() => document.getElementById("padState").textContent);
}

/* Runs one replay to completion and returns the hash lists. */
async function runOnce(page) {
  const wrapped = await page.evaluate(() => typeof window.__HOCUS_REPLAY_OUT === "object");
  if (!wrapped) {
    return { missing: true };
  }
  /* Poll rather than wait for done, so a cartridge that stops being ticked at
     all is reported as what it is. That happens when the game sends itself home,
     because the shell then destroys it and nothing calls update again; a bare
     waitForFunction would sit there for five minutes and say only "timeout". */
  let last = -1, stalled = 0;
  for (;;) {
    const now = await page.evaluate(() => (window.__HOCUS_REPLAY_OUT || {}).ticks || 0);
    const done = await page.evaluate(() => !!(window.__HOCUS_REPLAY_OUT || {}).done);
    if (done) break;
    if (now === last) {
      stalled++;
      /* The shell schedules its next frame as the last statement of the frame
         it is in, so an exception thrown by the cartridge never reaches that
         line and the ROM stops dead. That is the usual reason ticks stop, so
         hand back whatever the page threw rather than only the tick count. */
      if (stalled > 30) return { stalled: true, ticks: now, errs: (page.__errs || []).slice() };
    } else { stalled = 0; last = now; }
    await page.waitForTimeout(500);
  }
  return await page.evaluate(() => {
    const o = window.__HOCUS_REPLAY_OUT;
    return {
      ticks: o.ticks, pix: o.pix, state: o.state,
      pixRoll: o.pixRoll, stateRoll: o.stateRoll, stats: o.stats || null,
      trace: o.trace || null
    };
  });
}

async function goHome(page) {
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => {
    const el = document.getElementById("padState");
    return el && el.textContent === "Select a cartridge";
  }, null, { timeout: 10000 });
  await page.waitForTimeout(200);
}

/* One page, one config, n consecutive runs of the same tape. */
async function session(browser, cfg, search, runs, wrap) {
  const page = await openROM(browser, search, cfg, wrap);
  const out = [];
  for (let i = 0; i < runs; i++) {
    const title = await launchSlot(page, i === 0 ? SLOT : 0);
    const r = await runOnce(page);
    r.title = title;
    out.push(r);
    await goHome(page);
  }
  const errs = page.__errs.slice();
  await page.close();
  return { runs: out, errs };
}


/* ---------- comparison ---------- */
/* Returns null when the pair matches, or the first divergence with the tick it
   happened on and which of the two hashes moved. A sampled list is indexed by
   sample number, so the tick is the index times the sample interval. */
function firstDiff(a, b, sample, what) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) return what + " diverged at tick " + (i * sample) + ": " + a[i] + " then " + b[i];
  }
  if (a.length !== b.length) return what + " list length differs: " + a.length + " then " + b.length;
  return null;
}
function comparePair(a, b, sample, label) {
  const out = [];
  const st = firstDiff(a.state, b.state, sample, "state");
  const px = firstDiff(a.pix, b.pix, sample, "pixels");
  if (st) out.push(label + ": " + st + " (the simulation moved)");
  if (px && !st) out.push(label + ": " + px + " (the state matches, so this is rendering)");
  if (px && st) out.push(label + ": " + px);
  if (a.stateRoll !== b.stateRoll && !st) out.push(label + ": the state roll differs although every sample matched, so a tick between samples moved");
  if (a.pixRoll !== b.pixRoll && !px) out.push(label + ": the pixel roll differs although every sample matched");
  if (a.ticks !== b.ticks) out.push(label + ": ran " + a.ticks + " ticks then " + b.ticks);
  return out;
}

/* ---------- config ---------- */
function cfgFor(tape, over) {
  const c = {
    on: true, seed: 20250917, ticks: tape,
    batch: 64, sample: 1, drawEvery: 1, limit: tape.length
  };
  return Object.assign(c, over || {});
}

function loadTape() {
  if (fs.existsSync(TAPE)) return JSON.parse(fs.readFileSync(TAPE, "utf8"));
  return { seed: 20250917, ticks: makeTape(20250917, 3600) };
}

/* A run that stopped being ticked has no hash lists, so every comparison below
   it would throw an opaque TypeError. Name it instead: the tools have to be
   loudest exactly when the cartridge is most broken, not quietest. */
function stalledOut(runs, label) {
  const out = [];
  for (const r of runs) {
    if (!r || !r.stalled) continue;
    const why = (r.errs && r.errs.length)
      ? " The page threw: " + r.errs.join(" | ")
      : " Nothing was thrown, so the game has most likely sent itself home.";
    out.push(label + ": the cartridge stopped being ticked at tick " + r.ticks + "." + why);
  }
  return out;
}

function notWrapped() {
  console.error("The cartridge did not enter replay mode.");
  console.error("games/mileage/game.js must end create() with `return HOCUS.run(game, digest)`");
  console.error("and pass a pure digest(out) that fills the shim's Int32Array and returns the count.");
  console.error("Until then the shim has nothing to batch and no state to hash.");
  process.exit(2);
}

/* ---------- main ---------- */
async function main() {
  const write = process.argv.indexOf("--write") >= 0;
  const cameraOnly = process.argv.indexOf("--camera") >= 0;
  const wrap = false;                                 // the outside wrap predates HOCUS.run inside the cartridge and is gone
  if (process.argv.indexOf("--wrap") >= 0) { console.error("--wrap is gone: the cartridge ends create() with HOCUS.run itself"); process.exit(2); }
  if (wrap && write) {
    console.error("--wrap cannot write a golden: its state hash is the generator alone, not the game.");
    process.exit(2);
  }
  if (wrap) {
    console.log("--wrap: the cartridge is being wrapped from outside and the state hash covers the");
    console.log("        generator only. This proves the tooling, not the cartridge. Not a passing run.");
  }
  if (!fs.existsSync(REPLAYS)) fs.mkdirSync(REPLAYS, { recursive: true });

  const tape = loadTape();
  const search = "?dev&start=race";
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const problems = [];

  if (!cameraOnly) {
    /* two runs in one page load */
    const twice = await session(browser, cfgFor(tape.ticks), search, 2, wrap);
    problems.push(...twice.errs);
    if (twice.runs[0].missing) { await browser.close(); notWrapped(); }
    problems.push(...stalledOut(twice.runs, "the two runs in one page"));
    if (!/MILEAGE/i.test(twice.runs[0].title || "")) problems.push("launched the wrong slot: status read " + JSON.stringify(twice.runs[0].title));
    problems.push(...comparePair(twice.runs[0], twice.runs[1], 1, "second run in the same page"));

    /* once in a fresh page */
    const fresh = await session(browser, cfgFor(tape.ticks), search, 1, wrap);
    problems.push(...fresh.errs);
    problems.push(...stalledOut(fresh.runs, "the fresh page run"));

    /* the same tape with drawing skipped: the state list must not care */
    const nodraw = await session(browser, cfgFor(tape.ticks, { drawEvery: 0, sample: 1 }), search, 1, wrap);
    problems.push(...nodraw.errs);
    problems.push(...stalledOut(nodraw.runs, "the run with drawing skipped"));

    /* Nothing below can mean anything if a run never finished. */
    if (problems.length) {
      problems.forEach((x) => console.error(x));
      console.error("replay-mileage FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
      await browser.close();
      process.exit(1);
    }
    problems.push(...comparePair(twice.runs[0], fresh.runs[0], 1, "fresh page"));
    const pure = firstDiff(twice.runs[0].state, nodraw.runs[0].state, 1, "state");
    if (pure) problems.push("draw() is not pure with respect to game state: " + pure);
    if (twice.runs[0].stateRoll !== nodraw.runs[0].stateRoll) {
      problems.push("draw() is not pure with respect to game state: the state roll differs with drawing skipped");
    }

    const result = {
      tapeSeed: tape.seed, ticks: twice.runs[0].ticks, sample: 1,
      pix: twice.runs[0].pix, state: twice.runs[0].state,
      pixRoll: twice.runs[0].pixRoll, stateRoll: twice.runs[0].stateRoll
    };

    if (write) {
      fs.writeFileSync(TAPE, JSON.stringify({ seed: tape.seed, ticks: tape.ticks }));
      fs.writeFileSync(GOLDEN, JSON.stringify(result));
      console.log("wrote " + path.relative(ROOT, TAPE) + " and " + path.relative(ROOT, GOLDEN) +
        " (" + result.ticks + " ticks, state roll " + result.stateRoll + ")");
    } else if (fs.existsSync(GOLDEN)) {
      const want = JSON.parse(fs.readFileSync(GOLDEN, "utf8"));
      problems.push(...comparePair(want, result, want.sample || 1, "golden"));
    } else {
      problems.push("no golden list. Run: node tools/replay-mileage.js --write");
    }
    /* Printed whether or not the run passes: the numbers are how you tell a
       missing golden apart from a real divergence. */
    console.log("replay: " + result.ticks + " ticks, state roll " + result.stateRoll +
      ", pixel roll " + result.pixRoll);
    console.log("  three runs identical: " + (problems.length === 0 || !problems.some((p) => /same page|fresh page/.test(p)) ? "yes" : "NO"));
    console.log("  draw() pure with respect to game state: " + (problems.some((p) => /not pure/.test(p)) ? "NO" : "yes"));
  }

  /* ---------- camera fairness ----------
     Ten seeded races, each a different tape and a different race seed, recording
     the two numbers that say whether the leader-follow camera is being fair to a
     player who is not leading: ticks spent pinned within 16 px of a screen edge,
     and rule 2 respawns triggered while the player was ahead of at least one
     rival. The second should be near zero: a respawn while you are beating
     somebody is the unfair case in its purest form.
     Feel sets these values at M3 and the owner signs them off. This only stops a
     later tuning change undoing that quietly. */
  const camera = { races: [], edgeTicks: 0, unfairRespawns: 0, respawns: 0, trailTicks: 0, total: 0, missing: false };
  for (let i = 0; i < 10; i++) {
    const t = makeTape(1000 + i * 7919, 2400);
    const one = await session(browser, cfgFor(t, { limit: 2400 }), search + "&seed=" + (4000 + i * 131), 1, wrap);
    problems.push(...one.errs);
    const r = one.runs[0];
    if (r.missing) { await browser.close(); notWrapped(); }
    if (r.stalled) { problems.push(...stalledOut(one.runs, "camera race " + i)); camera.missing = true; break; }
    if (!r.stats) { problems.push("camera race " + i + ": the cartridge reported no stats(), so the camera cannot be judged"); camera.missing = true; break; }
    camera.races.push({
      seed: 4000 + i * 131, edgeTicks: r.stats.edgeTicks | 0,
      unfairRespawns: r.stats.unfairRespawns | 0, respawns: r.stats.respawns | 0,
      trailTicks: r.stats.trailTicks | 0
    });
    camera.edgeTicks += r.stats.edgeTicks | 0;
    camera.unfairRespawns += r.stats.unfairRespawns | 0;
    camera.respawns += r.stats.respawns | 0;
    camera.trailTicks += r.stats.trailTicks | 0;
    camera.total += r.ticks | 0;
  }

  await browser.close();

  if (camera.missing) {
    console.log("camera fairness skipped: the cartridge exposes no stats() to HOCUS.run yet.");
    console.log("  It needs three counters: edgeTicks, ticks with any part of the player sprite within");
    console.log("  16 px of a screen edge; unfairRespawns, rule 2 respawns while the player was ahead of");
    console.log("  a rival; and trailTicks, ticks the player was not the leader, which is what proves the");
    console.log("  golden races cover the camera's negative bias path at all.");
  } else if (write) {
    trailCheck();
    fs.writeFileSync(BASELINE, JSON.stringify(camera, null, 2) + "\n");
    console.log("wrote " + path.relative(ROOT, BASELINE) + ": " + camera.edgeTicks + " edge ticks, " +
      camera.unfairRespawns + " unfair of " + camera.respawns + " respawns over 10 races");
  } else if (fs.existsSync(BASELINE)) {
    const base = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
    const tol = 0.15;
    const check = (name, got, want) => {
      /* the unfair count is small and is the whole signal, so its room is
         one; the others are hundreds and get the fifteen percent */
      const room = name === "unfairRespawns" ? Math.max(1, Math.abs(want) * tol) : Math.max(3, Math.abs(want) * tol);
      if (Math.abs(got - want) > room) {
        problems.push("camera fairness " + name + " moved outside 15 percent: baseline " + want + ", now " + got);
      }
    };
    check("edgeTicks", camera.edgeTicks, base.edgeTicks | 0);
    check("unfairRespawns", camera.unfairRespawns, base.unfairRespawns | 0);
    /* Total respawns as well as the unfair ones: a change that made rule 2 fire
       twice as often while keeping the unfair share the same would otherwise
       pass, and that is a different camera. */
    if (base.respawns !== undefined) check("respawns", camera.respawns, base.respawns | 0);
    trailCheck();
    if (!problems.length) {
      console.log("camera fairness ok: " + camera.edgeTicks + " edge ticks, " + camera.unfairRespawns +
        " unfair of " + camera.respawns + " respawns over 10 races, all inside 15 percent of the baseline");
    }
  } else {
    console.log("camera fairness measured but not compared: no baseline yet.");
    console.log("  10 races: " + camera.edgeTicks + " edge ticks, " + camera.unfairRespawns +
      " unfair of " + camera.respawns + " respawns.");
    console.log("  Write it with --write once the owner has signed off the camera at task 20.");
  }

  /* The plan requires the golden set to include a race where the player trails
     the leader for most of the lap, so the negative shift path that fx.asr names
     is actually exercised rather than assumed. Without this the fairness numbers
     could be measured on ten races the player led from the front, which would
     prove nothing about either the camera valve or the sign handling. */
  function trailCheck() {
    if (!camera.total) return;
    const half = camera.total >> 1;
    if (camera.trailTicks < half) {
      problems.push("the player led for most of the fairness races: " + camera.trailTicks +
        " trailing ticks of " + camera.total + ". The camera's negative bias path is not covered, " +
        "so neither the valve nor the asr sign handling is being exercised. Change the tapes or the rival difficulty.");
    }
  }

  if (problems.length) {
    problems.forEach((p) => console.error(p));
    console.error("replay-mileage FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((e) => { console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
}

module.exports = { makeTape, openROM, launchSlot, runOnce, goHome, session, wrapScript, KEY, ROOT, REPLAYS, SLOT };
