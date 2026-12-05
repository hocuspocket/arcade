// Golden replays for cartridge 05. --write replaces goldens only after repeat
// and draw-purity checks pass. --browser also checks selected tapes against the real
// browser replay wrapper, twice in one page and once in a fresh page.
// State is hashed on EVERY tick. Indexed pixels AND the palette are sampled
// every eight ticks, so a palette-only regression cannot pass the art baseline.
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const SIM = require("./sim-final-demand");
const C = require("./sim-common");
const { cases } = require("./replays/final-demand.tapes");
const GOLDEN = path.join(__dirname, "replays", "final-demand.golden.json");
const SAMPLE = 8;
function hashBytes(bytes) {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 0x01000193) >>> 0;
  return h;
}

function simulate(tape, draw) {
  const it = SIM.boot(tape.cfg, { text: true }), dig = new Int32Array(256);
  const out = { ticks: tape.ticks.length, state: [], pix: [], palette: [], stateRoll: 0x811c9dc5, pixRoll: 0x811c9dc5 };
  for (let t = 0; t < tape.ticks.length; t++) {
    C.feed(it.input, tape.ticks[t]); it.game.update();
    if (draw && t % SAMPLE === 0) {
      it.game.draw();
      const px = hashBytes(it.emu.fb());
      out.pix.push(px); out.palette.push(hashBytes(it.palette()));
      out.pixRoll = C.fnvStep(out.pixRoll, px);
    }
    const n = it.cap.digest(dig);
    assert(n > 36 && n <= dig.length, tape.id + ": incomplete or overflowing state digest");
    let h = 0x811c9dc5;
    for (let i = 0; i < n; i++) h = C.fnvStep(h, dig[i]);
    h = C.fnvStep(h, it.emu.rngState());
    out.state.push(h); out.stateRoll = C.fnvStep(out.stateRoll, h);
    assert(!it.status.homed, tape.id + ": unexpectedly left the cartridge at tick " + t);
  }
  out.stats = JSON.parse(JSON.stringify(it.cap.stats()));
  it.game.destroy();
  return out;
}
function sameList(a, b, label, stride) {
  assert(a && b, label + ": missing hash list");
  assert.equal(a.length, b.length, label + ": sample count changed");
  for (let i = 0; i < a.length; i++) assert.equal(b[i], a[i], label + " diverged at tick " + (i * (stride || 1)));
}
function same(a, b, label, rendered) {
  sameList(a.state, b.state, label + " state");
  assert.equal(b.stateRoll, a.stateRoll, label + " state roll");
  if (rendered) {
    sameList(a.pix, b.pix, label + " indexed pixels", SAMPLE);
    sameList(a.palette, b.palette, label + " palette", SAMPLE);
    assert.equal(b.pixRoll, a.pixRoll, label + " pixel roll");
  }
  assert.deepEqual(b.stats, a.stats, label + " final statistics");
}
function coverage(tape, result) {
  for (const key of Object.keys(tape.expect)) {
    if (key === "min") {
      for (const k of Object.keys(tape.expect.min)) assert(result.stats[k] >= tape.expect.min[k], tape.id + " did not exercise " + k);
    } else if (typeof tape.expect[key] === "object" && !Array.isArray(tape.expect[key])) {
      for (const k of Object.keys(tape.expect[key])) assert.deepEqual(result.stats[key][k], tape.expect[key][k], tape.id + " did not reach " + key + "." + k);
    } else assert.deepEqual(result.stats[key], tape.expect[key], tape.id + " did not reach " + key);
  }
}
async function browserCheck(tapes, results) {
  const { chromium } = require("playwright"), M = require("./replay-mileage");
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  try {
    for (const tape of tapes.filter(t => ["bailiff-air-strike", "hodl-air-strike", "nondom-air-strike", "shell-heavy", "nondom-heavy", "hodl-heavy", "bailiff-heavy", "rival-heavy", "rival-low", "match", "excel-heavy", "audit-heavy", "pause-rival", "arcade-story", "arcade-expert", "attract-demo", "peer-rivalry", "bailiff-uppercut", "vat-roundhouse", "nondom-roundhouse", "shell-roundhouse", "hodl-roundhouse", "bailiff-roundhouse", "audit-roundhouse", "excel-roundhouse", "shell-cross", "hodl-cross", "bailiff-cross", "nondom-cross", "audit-cross", "shell-hop", "hodl-somersault", "nondom-flight", "shell-recoil", "bailiff-bound", "audit-somersault", "excel-somersault", "ending-gallery", "combo-trials", "clerk-discovery", "settlement", "introductions", "secret-offer", "witness-moves", "secret-loss", "campaign", "frame-timing", "throw-break", "rival-projectile", "rival-grab", "bailiff-armour", "vat-armour", "shell-offshore", "nondom-domicile", "trust-counter", "enquiry-hold", "boss-deadline", "arcade-briefing", "guided-move", "training", "vat-motion", "algorithm-motion", "projectile-crossover", "boss-algorithm", "versus-setup", "practice-setup", "result-rematch", "result-defeat", "bonus-success", "bonus-pause-timeout", "appeal-retry", "appeal-close-restart", "arena-pit", "arena-vat", "algorithm-captive", "jump-crossover"].includes(t.id))) {
      const cfg = { on: true, seed: Number(tape.cfg.seed), ticks: tape.ticks, batch: 64, sample: SAMPLE, drawEvery: 0, limit: tape.ticks.length };
      const search = "?dev&replay=1&" + new URLSearchParams(tape.cfg).toString();
      for (const count of [2, 1]) {
        const page = await M.openROM(browser, search, cfg, false);
        try {
          for (let run = 0; run < count; run++) {
            await M.launchSlot(page, run === 0 ? 4 : 0);
            // Slot 05 loads its art banks asynchronously. The shell's LOADING
            // status precedes create(); do not mistake it for a missing replay.
            await page.waitForFunction(() => typeof window.__HOCUS_REPLAY_OUT === "object", null, { timeout: 15000 });
            const r = await M.runOnce(page), want = results[tape.id];
            assert(!r.missing && !r.stalled, tape.id + ": browser replay failed to finish: " + JSON.stringify({ missing: r.missing, stalled: r.stalled, ticks: r.ticks, errors: page.__errs }));
            sameList(want.state.filter((_, i) => i % SAMPLE === 0), r.state, tape.id + " browser state", SAMPLE);
            sameList(want.pix, r.pix, tape.id + " browser pixels", SAMPLE);
            assert.equal(r.stateRoll, want.stateRoll, tape.id + " browser every-tick state roll");
            assert.equal(r.pixRoll, want.pixRoll, tape.id + " browser pixel roll");
            assert.deepEqual(r.stats, want.stats, tape.id + " browser statistics");
            await M.goHome(page);
          }
          assert.deepEqual(page.__errs, [], tape.id + " browser errors");
        } finally { await page.close(); }
      }
      console.log("  browser " + tape.id + ": two launches plus a fresh page agree with headless");
    }
  } finally { await browser.close(); }
}
async function main() {
  const write = process.argv.includes("--write"), tapes = cases();
  const old = fs.existsSync(GOLDEN) ? JSON.parse(fs.readFileSync(GOLDEN, "utf8")) : null;
  if (!write) assert(old && old.version === 1 && old.sample === SAMPLE, "Missing or incompatible golden; review then run npm run replay-final-demand -- --write");
  const results = {};
  for (const tape of tapes) {
    const r = simulate(tape, true);
    coverage(tape, r);
    same(r, simulate(tape, true), tape.id + " repeat", true);
    same(r, simulate(tape, false), tape.id + " draw purity", false);
    if (!write) same(old.cases[tape.id], r, tape.id + " golden", true);
    results[tape.id] = r;
    console.log("  " + tape.id + ": " + r.ticks + " ticks, " + r.pix.length + " frames; repeat and draw purity passed");
  }
  if (process.argv.includes("--browser")) await browserCheck(tapes, results);
  if (write) fs.writeFileSync(GOLDEN, JSON.stringify({ version: 1, sample: SAMPLE, cases: results }) + "\n");
  console.log("replay-final-demand ok: " + tapes.length + " tapes, " + tapes.reduce((n, t) => n + t.ticks.length, 0) + " ticks" + (write ? "; wrote reviewed baseline" : "; goldens match"));
}
if (require.main === module) main().catch(e => { console.error(e.stack || e); process.exit(1); });
module.exports = { simulate, same, coverage, browserCheck };
