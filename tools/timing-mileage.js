/* timing-mileage: browser-measured update and draw times for cartridge 03.
     node tools/timing-mileage.js                  three tracks, 600 ticks each
     node tools/timing-mileage.js --ticks 1200     a longer sample
     node tools/timing-mileage.js --track desk     one track
   Indicative only. The budgets in docs/ROADMAP.md section 4 are device figures
   at 240 MHz, and a laptop is roughly an order of magnitude faster per integer
   operation with different memory behaviour, so a browser number confirms
   nothing about the budget. It is useful for catching a regression against
   itself: a draw that doubles here will not have halved on the device.
   The shim times update() and draw() around the cartridge under the dev flag
   outside a replay and keeps the totals in window.__HOCUS_TIMING; this tool
   drives an AI race and reads them. */
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "..");
function arg(name, dflt) {
  const i = process.argv.indexOf(name);
  return i < 0 || i + 1 >= process.argv.length ? dflt : process.argv[i + 1];
}
const TICKS = parseInt(arg("--ticks", "600"), 10) || 600;
const TRACKS = arg("--track", "desk,spreadsheet,kitchen").split(",");

async function main() {
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const rows = [], problems = [];
  for (const key of TRACKS) {
    const p = await browser.newPage({ viewport: { width: 1000, height: 820 } });
    p.on("pageerror", (e) => problems.push(key + ": " + e.message));
    await p.goto("file://" + path.join(ROOT, "index.html") + "?dev&start=race&auto=1&track=" + key + "&seed=4000");
    await p.waitForFunction(() => window.ROM && document.getElementById("padState") &&
      document.getElementById("padState").textContent === "Select a cartridge", null, { timeout: 20000 });
    await p.waitForTimeout(300);
    const status = () => p.evaluate(() => document.getElementById("padState").textContent);
    let launched = false;
    for (let t = 0; t < 6 && !launched; t++) {
      await p.keyboard.press("Enter"); await p.waitForTimeout(900);
      launched = /MILEAGE|DESK|SPREADSHEET|KITCHEN|CAR PARK|PUB|FILING|COUNTER|BATH/i.test(await status());
      if (!launched) { await p.keyboard.press("Escape"); await p.waitForTimeout(500); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200); }
    }
    if (!launched) { problems.push(key + ": could not launch the racer"); await p.close(); continue; }
    /* let the countdown pass, then reset the totals and sample the race itself */
    await p.waitForFunction(() => (window.__HOCUS_TICK || 0) > 200, null, { timeout: 30000 });
    await p.evaluate(() => { const t = window.__HOCUS_TIMING; if (t) { t.updates = 0; t.updateMs = 0; t.draws = 0; t.drawMs = 0; t.maxUpdate = 0; t.maxDraw = 0; } });
    const from = await p.evaluate(() => window.__HOCUS_TICK || 0);
    await p.waitForFunction((want) => (window.__HOCUS_TICK || 0) >= want, from + TICKS, { timeout: 120000 });
    const t = await p.evaluate(() => window.__HOCUS_TIMING || null);
    await p.close();
    if (!t) { problems.push(key + ": the shim kept no timing; is the dev flag on and the replay off?"); continue; }
    rows.push({ track: key, updates: t.updates, update: t.updateMs / Math.max(1, t.updates), maxUpdate: t.maxUpdate,
      draws: t.draws, draw: t.drawMs / Math.max(1, t.draws), maxDraw: t.maxDraw });
  }
  await browser.close();
  console.log("track        ticks   update ms  max   frames   draw ms  max     (browser, indicative only)");
  for (const r of rows) {
    console.log(r.track.padEnd(11) + String(r.updates).padStart(7) + "  " + r.update.toFixed(3).padStart(9) + "  " +
      r.maxUpdate.toFixed(2).padStart(4) + "  " + String(r.draws).padStart(6) + "  " + r.draw.toFixed(3).padStart(8) + "  " +
      r.maxDraw.toFixed(2).padStart(4));
  }
  if (problems.length) {
    problems.forEach((x) => console.error(x));
    console.error("timing-mileage FAILED: " + problems.length + " problem" + (problems.length === 1 ? "" : "s"));
    process.exit(1);
  }
  console.log("timing-mileage ok: a laptop figure, not a device one; the budget is 4 ms and 8 ms at 240 MHz");
}
main().catch((e) => { console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
