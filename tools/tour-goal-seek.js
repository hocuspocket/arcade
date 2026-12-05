/* tour-goal-seek: cartridge 08 as a player meets it, at real speed.

   A fresh page without the dev flag, slot 08, and nobody touching the pad in a match,
   so the captain stands where he is put and his five team-mates play around him.
   Every screen that is not a match is photographed before Start is pressed on it, to
   tools/tour-gs-NN-screen.png, and a match is photographed every twenty seconds and at
   each change of screen. It exits non zero on a page error, or when no screen follows
   the first match.
     node tools/tour-goal-seek.js              a season on SHORT halves, 12 minutes at most
     node tools/tour-goal-seek.js 5            stop after five minutes
     node tools/tour-goal-seek.js 4 pens       the penalties mode: the opponent screen, the
                                               card, a shootout with an idle pad, its result
     node tools/tour-goal-seek.js 6 friendly   a friendly instead of a season
   The goldens hold the simulation and the pixels of a fixed tape; this holds the
   flow of screens a person walks through, which no tape does. */
"use strict";
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const { chromium } = require("playwright");
const OUT = __dirname;
const ARGS = process.argv.slice(2);
const MINUTES = (() => {
  for (const a of ARGS) {
    if (!/^-?\d+$/.test(a)) continue;
    const n = parseInt(a, 10);
    if (n > 0) return n;
    console.error("tour-goal-seek: the minutes must be a positive number, not " + a);
    process.exit(2);
  }
  return 12;
})();
const PENS = ARGS.indexOf("pens") >= 0;
const FRIENDLY = ARGS.indexOf("friendly") >= 0;
const MATCH = /^ALP \d+ - \d+ /;

async function main() {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage({ viewport: { width: 1000, height: 820 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.goto("file://" + path.join(ROOT, "index.html"));
  await p.waitForFunction(() => window.ROM && document.getElementById("padState") &&
    document.getElementById("padState").textContent === "Select a cartridge", null, { timeout: 20000 });
  await p.waitForTimeout(300);
  const status = () => p.evaluate(() => document.getElementById("padState").textContent);
  for (let i = 0; i < 7; i++) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(150); }
  await p.keyboard.press("Enter"); await p.waitForTimeout(1200);
  if (!/GOAL SEEK/.test(await status())) { console.error("tour-goal-seek: slot 08 did not launch Goal Seek, status " + JSON.stringify(await status())); await b.close(); process.exit(1); }
  const box = await p.evaluate(() => {
    const c = Array.from(document.querySelectorAll("canvas")).find((x) => x.width === 320 && x.height === 240);
    const k = c.getBoundingClientRect(); return { x: k.left, y: k.top, width: k.width, height: k.height };
  });
  let n = 0;
  const shot = async (tag) => { await p.screenshot({ path: path.join(OUT, "tour-gs-" + String(n++).padStart(2, "0") + "-" + tag + ".png"), clip: box }); };
  const key = async (k, wait) => { await p.keyboard.press(k); await p.waitForTimeout(wait || 250); };
  await shot("title");
  await key("Enter", 500); await shot("menu");
  /* rows on a fresh save: NEW SEASON, FRIENDLY, PENALTIES, HALVES. Halves to SHORT first. */
  for (let i = 0; i < 3; i++) await key("ArrowDown", 120);
  await key("ArrowRight", 150); await key("ArrowRight", 150);
  await shot("menu-short");
  for (let i = 0; i < 3; i++) await key("ArrowUp", 120);
  if (PENS) { await key("ArrowDown", 120); await key("ArrowDown", 120); }
  if (FRIENDLY) await key("ArrowDown", 120);
  await key("Enter", 500);
  await shot(PENS ? "penalties" : (FRIENDLY ? "friendly" : "lineup"));
  await key("Enter", 600); await shot("fixture");
  await key("Enter", 1500);
  const t0 = Date.now();
  let last = await status(), inMatch = MATCH.test(last), lastShot = Date.now(), afterMatch = 0, matches = inMatch ? 1 : 0;
  if (inMatch) await shot("kickoff");
  while (Date.now() - t0 < MINUTES * 60000) {
    await p.waitForTimeout(1000);
    const st = await status();
    const now = MATCH.test(st);
    if (now) {
      if (!inMatch) { matches++; await shot("kickoff"); lastShot = Date.now(); }
      else if (Date.now() - lastShot > 20000) { await shot("match"); lastShot = Date.now(); }
      inMatch = true;
      last = st;
      continue;
    }
    /* a screen between matches: photograph it, then Start */
    if (inMatch) afterMatch++;
    inMatch = false;
    await shot(st.replace(/[^A-Za-z0-9]+/g, "-").toLowerCase().slice(0, 24) || "screen");
    await key("Enter", 900);
    last = st;
    if (st === "GOAL SEEK" && (PENS || FRIENDLY) && afterMatch) break;
  }
  await b.close();
  if (errs.length) { console.error("tour-goal-seek: page errors\n  " + errs.join("\n  ")); process.exit(1); }
  if (matches > 0 && afterMatch === 0 && Date.now() - t0 > 6 * 60000) { console.error("tour-goal-seek: no screen followed the first match in " + MINUTES + " minutes"); process.exit(1); }
  console.log("tour-goal-seek ok: " + n + " screens photographed to tools/tour-gs-*.png, " + matches + " matches, last status " + JSON.stringify(last));
}
main().catch((e) => { console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
