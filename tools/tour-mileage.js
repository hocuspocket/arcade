/* tour-mileage: the first-time championship as a player meets it, at real
   speed. A fresh page without the dev flag, Grand Prix, the default vehicle,
   and nobody touching the pad during the races, so the closing clock runs on
   the player every event. Every screen that is not a race is photographed
   before Start is pressed on it, to tools/tour-NN-screen.png, and one frame
   of each race to tools/tour-NN-race.png. Twenty minutes or so for the eight
   events; it exits non zero on a page error.
     node tools/tour-mileage.js            the whole championship, 24 minutes at most
     node tools/tour-mileage.js 3          stop after three minutes, for a quick look
     node tools/tour-mileage.js 3 assess   the Assessment instead: mode, vehicle, rival,
                                           track, the duel against the first rival, its result.
                                           Under the dev flag, because a fresh save has
                                           every rival locked, so the idle player loses
                                           its eight lights inside a minute
     node tools/tour-mileage.js 3 single   a Single Race on the first track, and whatever
                                           screens follow its result
   The goldens hold the simulation and the pixels of a fixed tape; this holds
   the flow of screens a person walks through, which no tape does. */
"use strict";
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const { chromium } = require("playwright");
const OUT = __dirname;
/* the minutes and the mode in either order, and a mode alone: "assess"
   without a number used to leave the minutes NaN, so the walk ran no
   iteration at all and the tool said ok over five opening screens */
const ARGS = process.argv.slice(2);
const MINUTES = (() => {
  for (const a of ARGS) {
    if (!/^-?\d+$/.test(a)) continue;
    const n = parseInt(a, 10);
    if (n > 0) return n;
    console.error("tour-mileage: the minutes must be a positive number, not " + a);
    process.exit(2);
  }
  return 22;
})();
const ASSESS = ARGS.indexOf("assess") >= 0;
const SINGLE = ARGS.indexOf("single") >= 0;
async function main() {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage({ viewport: { width: 1000, height: 820 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("file://" + path.join(ROOT, "index.html") + (ASSESS ? "?dev" : ""));
  await p.waitForFunction(() => window.ROM && document.getElementById("padState") &&
    document.getElementById("padState").textContent === "Select a cartridge", null, { timeout: 20000 });
  await p.waitForTimeout(300);
  const status = () => p.evaluate(() => document.getElementById("padState").textContent);
  for (let tries = 0; tries < 6; tries++) {
    await p.keyboard.press("Enter"); await p.waitForTimeout(900);
    if (/MILEAGE/i.test(await status())) break;
    await p.keyboard.press("Escape"); await p.waitForTimeout(500);
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  }
  const box = await p.evaluate(() => {
    const c = Array.from(document.querySelectorAll("canvas")).find((x) => x.width === 320 && x.height === 240);
    const k = c.getBoundingClientRect(); return { x: k.left, y: k.top, width: k.width, height: k.height };
  });
  /* the canvas is tainted under file://, so the top left corner is read as a
     tiny screenshot rather than through getImageData */
  const pixel = async () => (await p.screenshot({ clip: { x: box.x, y: box.y, width: 4, height: 4 } })).toString("base64");
  let n = 0;
  const shot = async (tag) => { await p.screenshot({ path: path.join(OUT, "tour-" + String(n++).padStart(2, "0") + "-" + tag + ".png"), clip: box }); };
  await shot("title");
  await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  /* the mode list: Grand Prix, Single Race, Assessment */
  const downs = ASSESS ? 2 : (SINGLE ? 1 : 0);
  for (let d = 0; d < downs; d++) { await p.keyboard.press("ArrowDown"); await p.waitForTimeout(150); }
  await shot("mode");
  await p.keyboard.press("Enter"); await p.waitForTimeout(400); await shot("vehicle");
  await p.keyboard.press("Enter"); await p.waitForTimeout(400); await shot(ASSESS ? "rival" : (SINGLE ? "track" : "event"));
  if (ASSESS) { await p.keyboard.press("Enter"); await p.waitForTimeout(400); await shot("track"); }   // the duel picks its track too
  await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
  const raceColour = await pixel();
  await shot("race");
  console.log("race colour", raceColour, "status", await status());
  const t0 = Date.now();
  let lastRace = true, lastStatus = await status(), walked = 0;
  while (Date.now() - t0 < MINUTES * 60000) {
    await p.waitForTimeout(2000);
    const inRace = (await pixel()) === raceColour;
    const st = await status();
    if (st !== lastStatus) { console.log(Math.round((Date.now() - t0) / 1000) + "s status", st); lastStatus = st; }
    if (inRace) { if (!lastRace) await shot("race"); lastRace = true; continue; }
    /* a screen that is not a race: photograph it, then move on */
    await shot("screen"); walked++;
    lastRace = false;
    await p.keyboard.press("Enter");
    await p.waitForTimeout(800);
    if (st === "Select a cartridge") break;
  }
  await shot("last");
  console.log("shots:", n, "errors:", errs.length ? errs.join(" | ") : "none", "status:", await status());
  await b.close();
  if (errs.length) { console.error("tour-mileage FAILED: the page threw"); process.exit(1); }
  /* a walk that never got past the first race is not a walk: a run that
     stopped at the opening once said ok with its minutes not a number.
     Every mode reaches a screen after its first race inside three
     minutes, the quick look the tool is documented as, so the guard
     applies from three minutes up; a one minute run may still be in a
     race with the closing clock. */
  if (walked === 0 && MINUTES >= 3) { console.error("tour-mileage FAILED: no screen after the first race in " + MINUTES + " minutes"); process.exit(1); }
  console.log("tour-mileage ok: no page error over " + n + " screens");
}
main().catch((e) => { console.error(e); process.exit(1); });
