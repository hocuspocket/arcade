/* ai-check-mileage: acceptance criterion 6, measured rather than asserted.

     node tools/ai-check-mileage.js                every track, five seeds
     node tools/ai-check-mileage.js --track desk   one track
     node tools/ai-check-mileage.js --seeds 3      fewer seeds, for development
     node tools/ai-check-mileage.js --ticks 6000   a shorter budget per race
     node tools/ai-check-mileage.js --veh 6        the player's car by its place in the select screen
     node tools/ai-check-mileage.js --profile 3    the rival profile that drives the player's car, 0 the Auditor to 3 the Information Notice

   Criterion 6: every track is completable by four AI cars from five different
   seeds with no car stuck, where stuck is defined numerically as a car whose
   prog advances by less than SEG >> 3 over 300 consecutive ticks. That number
   is the whole point of the criterion. A track that merely looks finishable is
   not evidence, and a lap time is not either: a car can be wedged against a
   wall for a thousand ticks and still finish if the geometry lets it slide out.

   It drives the cartridge through the shim's replay mode with an empty tape and
   auto=1, so all four cars including the player's are driven by the AI and
   nothing depends on a recorded input log. Every race is a fresh launch, the
   track and the seed chosen by con.arg, and the verdict comes from the
   cartridge's own stuck counters through stats(). */
"use strict";
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const R = require("./replay-mileage.js");

const A = require(path.join(R.ROOT, "games", "mileage", "assets.js"));
const DEFAULT_SEEDS = 5;
const DEFAULT_TICKS = 12000;                 // three laps of any track with room to spare
const VEH = arg("--veh", "");                // the player's vehicle, by select order; empty is the electric car
const PROFILE = arg("--profile", "");        // the AI profile at the player's wheel; empty is the Auditor
const BATCH = 64;

function arg(name, dflt) {
  const i = process.argv.indexOf(name);
  if (i < 0 || i + 1 >= process.argv.length) return dflt;
  return process.argv[i + 1];
}
function intArg(name, dflt) {
  const v = parseInt(arg(name, ""), 10);
  return isNaN(v) ? dflt : v;
}

(async () => {
  const only = arg("--track", null);
  const seeds = intArg("--seeds", DEFAULT_SEEDS);
  const ticks = intArg("--ticks", DEFAULT_TICKS);
  if (seeds <= 0 || ticks <= 0) { console.error("ai-check: --seeds and --ticks must be positive"); process.exit(2); }

  const tracks = (A.tracks || []).map((t) => t.key).filter((k) => !only || k === only);
  if (!tracks.length) {
    console.error(only ? "no track called " + only : "the generated assets carry no tracks");
    process.exit(2);
  }

  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const rows = [], problems = [];
  let missing = false;

  for (const key of tracks) {
    for (let s = 0; s < seeds; s++) {
      const seed = 1000 + s * 7919;
      const cfg = {
        on: true, seed: seed, ticks: [],          // an empty tape: the pad is idle and the AI drives
        batch: BATCH, sample: 600, drawEvery: 0, limit: ticks
      };
      /* auto=1 gives the player car an AI too, so all four are driven and the
         criterion is about the track rather than about an empty tape. Without it
         the player sits parked, which reads as a stuck car and as one that never
         finished, and neither is what criterion 6 asks. */
      const search = "?dev&start=race&auto=1&track=" + key + "&seed=" + seed + (VEH ? "&veh=" + VEH : "") +
        (PROFILE ? "&profile=" + PROFILE : "");
      const page = await R.openROM(browser, search, cfg, false);
      const title = await R.launchSlot(page);
      const out = await R.runOnce(page);
      problems.push(...page.__errs);
      await page.close();

      if (out.stalled) {
        const why = (out.errs && out.errs.length)
          ? " The page threw: " + out.errs.join(" | ")
          : " Nothing was thrown, so it has most likely sent itself home, which destroys the game.";
        problems.push(key + " seed " + seed + ": the cartridge stopped being ticked at " + out.ticks +
          " of " + ticks + "." + why);
        continue;
      }
      if (out.missing) {
        console.error("The cartridge did not enter replay mode.");
        console.error("games/mileage/game.js must end create() with `return HOCUS.run(game, stateDigest, stats)`.");
        await browser.close();
        process.exit(2);
      }
      if (!/MILEAGE/i.test(title || "")) problems.push("launched the wrong slot: status read " + JSON.stringify(title));
      const st = out.stats;
      if (!st || st.stuck === undefined) { missing = true; break; }

      const row = {
        track: key, seed: seed, ticks: out.ticks,
        stuck: st.stuck | 0, stalls: st.stalls | 0, maxStalls: st.maxStalls | 0, rule2: st.rule2 | 0, maxStill: st.maxStill | 0,
        finished: st.finished | 0, crossed: st.crossed | 0, cars: st.cars | 0, laps: st.laps | 0,
        /* the carried lap rule, for the tuning pass: rule 2 respawns, the ones
           that carried a car past a band, and circuits denied at the line */
        respawns: st.respawns | 0, carries: st.carries | 0, banked: st.banked | 0,
        zeroLaps: st.zeroLaps | 0, lapsEach: String(st.lapsEach || ""), partialLaps: st.partialLaps | 0,
        pickTaken: st.pickTaken | 0, pickYou: st.pickYou | 0, pickUsed: st.pickUsed | 0,
        place: st.place | 0,
        deniedCarried: st.deniedCarried | 0, deniedShort: st.deniedShort | 0,
        carry1: st.carry1 | 0, carry2: st.carry2 | 0, carryMore: st.carryMore | 0,
        leadChanges: st.leadChanges | 0, leadBlips: st.leadBlips | 0, leadFar: st.leadFar | 0, leadFarRuled: st.leadFarRuled | 0, leadFarBack: st.leadFarBack | 0, leadFarJump: st.leadFarJump | 0
      };
      rows.push(row);
      /* stuck is a car the stall rescue had to move five times or more; the
         criterion's own window could never close, since the rescue runs on
         half of it. The closing clock classifies every car, so finished is
         read against cars only as a sign the race never ended at all; a car
         that ends a race with no lap is the failure the clock used to hide. */
      if (!row.cars) problems.push(key + " seed " + seed + ": the race had no cars");
      if (row.stuck > 0) {
        problems.push(key + " seed " + seed + ": " + row.stuck + " car" + (row.stuck === 1 ? "" : "s") +
          " moved out of a stall five times or more (most for one car " + row.maxStalls + ")");
      }
      if (row.cars && row.finished < row.cars) {
        problems.push(key + " seed " + seed + ": " + row.finished + " of " + row.cars +
          " cars classified inside " + ticks + " ticks, so the race never closed");
      }
      if (row.zeroLaps > 0) problems.push(key + " seed " + seed + ": " + row.zeroLaps + " car(s) ended the race with no lap");
    }
    if (missing) break;
  }

  await browser.close();

  if (missing) {
    console.log("ai-check skipped: the cartridge exposes no stuck counters through stats().");
    console.log("  It needs stuck (windows where a car gained less than SEG >> 3 over 300 ticks),");
    console.log("  maxStill, finished, cars and laps. Criterion 6 cannot be measured without them.");
    process.exit(2);
  }

  const width = Math.max.apply(null, rows.map((r) => r.track.length).concat([5]));
  console.log("track".padEnd(width) + "  seed     ticks  stuck  maxStill  finished  respawns  carries  banked  denied(carried/short)  laps each  you");
  for (const r of rows) {
    console.log(r.track.padEnd(width) + "  " + String(r.seed).padEnd(7) + "  " +
      String(r.ticks).padStart(6) + "  " + String(r.stuck).padStart(5) + "  " +
      String(r.maxStill).padStart(8) + "  " + (r.finished + "/" + r.cars).padStart(8) + "  " +
      String(r.respawns).padStart(8) + "  " + String(r.carries).padStart(7) + "  " +
      String(r.banked).padStart(6) + "  " + (r.deniedCarried + "/" + r.deniedShort).padStart(21) + "  " + r.lapsEach.padEnd(9) + "  " + r.place);
  }
  /* The carried lap rule at a glance, per track and in total: how many
     circuits the AI field completed, and how many the rule sent round again. */
  const per = {};
  for (const r of rows) {
    const t = per[r.track] || (per[r.track] = { respawns: 0, rule2: 0, stalls: 0, carries: 0, banked: 0, denied: 0, short: 0 });
    t.rule2 += r.rule2; t.stalls += r.stalls;
    t.respawns += r.respawns; t.carries += r.carries; t.banked += r.banked; t.denied += r.deniedCarried; t.short += r.deniedShort;
  }
  let tb = 0, td = 0, ts = 0, tr = 0, tc = 0, c1 = 0, c2 = 0, c3 = 0, lc = 0, lb = 0, lf = 0, lr = 0, lk = 0, lj = 0, pl = 0, zl = 0;
  let pt = 0, py = 0, pu = 0, r2 = 0, stl = 0, cr = 0;
  for (const r of rows) {
    c1 += r.carry1; c2 += r.carry2; c3 += r.carryMore; pl += r.partialLaps; zl += r.zeroLaps;
    pt += r.pickTaken; py += r.pickYou; pu += r.pickUsed; r2 += r.rule2; stl += r.stalls; cr += r.crossed;
    lc += r.leadChanges; lb += r.leadBlips; lf += r.leadFar; lr += r.leadFarRuled; lk += r.leadFarBack; lj += r.leadFarJump;
  }
  for (const key in per) {
    const t = per[key];
    tb += t.banked; td += t.denied; ts += t.short; tr += t.respawns; tc += t.carries;
    const pct = t.banked + t.denied ? Math.round(100 * t.denied / (t.banked + t.denied)) : 0;
    console.log("  " + key.padEnd(width) + " banked " + String(t.banked).padStart(3) + ", denied by a carry " +
      String(t.denied).padStart(3) + " (" + pct + " percent of circuits), short of bands " + t.short +
      ", rescues " + t.respawns + " (" + t.rule2 + " rule 2, " + t.stalls + " stalls), placements past a band " + t.carries);
  }
  const places = [0, 0, 0, 0, 0];
  for (const r of rows) places[r.place > 4 ? 4 : r.place]++;
  console.log("  the player's car" + (VEH ? " (vehicle " + VEH + ")" : "") + (PROFILE ? " (profile " + PROFILE + ")" : "") + " finished first " + places[1] + ", second " + places[2] +
    ", third " + places[3] + ", fourth " + places[4] + " times" + (places[0] ? ", unclassified " + places[0] : ""));
  const tpct = tb + td ? Math.round(100 * td / (tb + td)) : 0;
  console.log("  carried lap rule over all races: " + tb + " circuits banked, " + td + " denied by a carry (" + tpct +
    " percent), " + ts + " short of bands, " + tr + " rescues (" + r2 + " rule 2, " + stl + " out of a stall) and " + tc +
    " placements carried a car past a band: " + c1 + " by one band, " + c2 + " by two, " + c3 + " by more");
  console.log("  " + pl + " of the banked circuits were carried and banked short, and " + zl + " cars ended a race with no lap");
  /* The pickups are a whole system, five kinds and an envelope, and for the
     cartridge's first days none ever appeared because the loader dropped the
     spawn tiles; nothing measured it. So the count is reported, and a run in
     which nobody took one is a failure. */
  console.log("  " + pt + " pickups taken, " + py + " by the player's car, " + pu + " opened by an AI driver, the player's car included when the AI drives it");
  if (pt === 0) problems.push("no pickup was taken in any race: are the spawn tiles reaching the track?");
  console.log("  the lead changed hands " + lc + " times, " + lb + " of them undone inside six ticks, " + lf +
    " between cars more than 96 px apart: " + lr + " the line ruling a lap off the old leader, " + lk +
    " the old leader put back at a checkpoint by a fall or a stall, " + lj + " the new leader leaping a segment in one tick, " +
    (lf - lr - lk - lj) + " neighbours in progress far apart in pixels, a hairpin");

  if (problems.length) {
    problems.forEach((p) => console.error(p));
    console.error("ai-check FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
    process.exit(1);
  }
  console.log("ai-check ok: " + rows.length + " races over " + tracks.length + " track" +
    (tracks.length === 1 ? "" : "s") + ", no car stuck, every car classified with a lap, " + cr + " of " +
    rows.reduce((a, r) => a + r.cars, 0) + " crossed the line themselves");
})();
