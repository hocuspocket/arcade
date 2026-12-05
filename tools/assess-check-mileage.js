/* assess-check-mileage: is the head to head a contest? Measured, not assumed.
     node tools/assess-check-mileage.js                  every rival, three seeds, The Desk
     node tools/assess-check-mileage.js --track counter  another track
     node tools/assess-check-mileage.js --seeds 5        more seeds
     node tools/assess-check-mileage.js --ticks 12000    a longer budget per match
     node tools/assess-check-mileage.js --mode tape      a random tape at the player's wheel
     node tools/assess-check-mileage.js --veh 5          another vehicle's figures for both cars (select order):
                                                        in a duel the rival drives the player's figures in its own body
     node tools/assess-check-mileage.js --profile 3      the rival profile at the player's wheel under auto, 0 the Auditor to 3 the Information Notice
   Two kinds of player. auto puts the AI at the player's wheel, which is the
   strongest driver the game has and the ceiling a person can reach; a match
   that driver wins in under a minute without the rival ever putting it off the
   screen is a match nobody can lose, which is what the first measurement found
   before the rival was given the player's figures. tape holds the throttle and
   steers at random, which drives into walls and is the floor.
   What it reports per match: where the meter stood at the end, whether the
   match had ended, the tick it ended on and the number of rule 2 respawns. It
   fails only on an error or a stall; the balance itself is a reading for the
   tuning pass, not a gate, because "a contest" has no number the owner has
   signed off yet. */
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const R = require("./replay-mileage.js");

function arg(name, dflt) {
  const i = process.argv.indexOf(name);
  return i < 0 || i + 1 >= process.argv.length ? dflt : process.argv[i + 1];
}
const TRACK = arg("--track", "desk");
{
  const A = require(path.join(__dirname, "..", "games", "mileage", "assets.js"));
  const keys = ((A && A.tracks) || []).map((t) => t.key);
  if (keys.length && keys.indexOf(TRACK) < 0) { console.error("assess-check: no track called " + TRACK + "; one of " + keys.join(", ")); process.exit(2); }
}
const SEEDS = parseInt(arg("--seeds", "3"), 10);
if (!(SEEDS > 0)) { console.error("assess-check: --seeds must be positive"); process.exit(2); }
const TICKS = parseInt(arg("--ticks", "9000"), 10) || 9000;
const VEH = arg("--veh", "0");
const PROFILE = arg("--profile", "");
const MODES = arg("--mode", "auto").split(",");
const RIVALS = [0, 1, 2, 3];
const NAMES = ["AUDITOR", "COMPLIANCE", "FIELD OFF", "INFO NOTICE"];
const BATCH = 64;

async function main() {
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const rows = [], problems = [];
  for (const mode of MODES) {
    for (const k of RIVALS) {
      for (let s = 0; s < SEEDS; s++) {
        /* the same three races for every rival, so the ladder reads off the
           rival and not off the seed; the rival used to move the seed too */
        const seed = 4000 + s * 131;
        const tape = mode === "tape" ? R.makeTape(1000 + s * 7919 + k, TICKS) : [];
        const cfg = { on: true, seed: seed, ticks: tape, batch: BATCH, sample: 600, drawEvery: 0, limit: TICKS };
        const search = "?dev&start=assess&rival=" + k + "&track=" + TRACK + "&seed=" + seed +
          "&veh=" + VEH + (mode === "auto" ? "&auto=1" + (PROFILE ? "&profile=" + PROFILE : "") : "");
        const page = await R.openROM(browser, search, cfg, false);
        const title = await R.launchSlot(page);
        const out = await R.runOnce(page);
        problems.push(...page.__errs);
        await page.close();
        if (out.missing) {
          console.error("The cartridge did not enter replay mode; see tools/replay-mileage.js.");
          await browser.close();
          process.exit(2);
        }
        if (!/MILEAGE/i.test(title || "")) problems.push("launched the wrong slot: status read " + JSON.stringify(title));
        if (out.stalled) {
          problems.push(NAMES[k] + " seed " + seed + " (" + mode + "): the cartridge stopped being ticked at " +
            out.ticks + (out.errs && out.errs.length ? ". The page threw: " + out.errs.join(" | ") : ""));
          continue;
        }
        const st = out.stats || {};
        if (st.assess !== 1) { problems.push(NAMES[k] + " seed " + seed + ": the run was not an assessment"); continue; }
        rows.push({ mode: mode, k: k, seed: seed, lights: st.lights | 0, done: st.assessDone | 0,
          at: st.assessEnd | 0, respawns: st.respawns | 0, picks: st.pickTaken | 0, used: st.pickUsed | 0 });
        if (!(st.cars | 0)) problems.push(NAMES[k] + " seed " + seed + ": the duel had no cars, did the track load?");
      }
    }
  }
  await browser.close();

  console.log("mode  rival        seed   lights  ended  ticksGO  respawns  pickups  result");
  const tally = {};
  for (const r of rows) {
    const res = !r.done ? "still open" : (r.lights >= 8 ? "player won" : "rival won");
    tally[r.mode + " " + res] = (tally[r.mode + " " + res] || 0) + 1;
    console.log(r.mode.padEnd(5), NAMES[r.k].padEnd(12), String(r.seed).padEnd(6), String(r.lights).padStart(6),
      String(r.done).padStart(6), String(r.at).padStart(8), String(r.respawns).padStart(9),
      (r.picks + "/" + r.used).padStart(8), " ", res);
  }
  const parts = [];
  for (const key in tally) parts.push(key + " " + tally[key]);
  console.log("assess-check " + TRACK + " over " + TICKS + " ticks" + (PROFILE && MODES.indexOf("auto") >= 0 ? ", profile " + PROFILE + " at the player's wheel under auto" : "") + ": " + parts.join(", "));
  if (problems.length) {
    problems.forEach((p) => console.error(p));
    console.error("assess-check FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((e) => { console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
}
