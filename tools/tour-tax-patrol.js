// Playwright: Tax Patrol at real speed in the real page, photographed to tools/tour-patrol-*.png.
//
//   node tools/tour-tax-patrol.js
//
// The menu on the fourth card, the title, a day card, the chase view early in the
// day and in the last light, the top view, a missile on its way, a day filed and a sunset.
// Every scene opens the page with ?dev arguments (start=day, day, fly, at, view, god) and
// launches slot 04 the way a player does: three presses right and Enter. Fails on any page error.
"use strict";
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const OUT = __dirname;

(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const errs = [];
  async function open(search) {
    const p = await b.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 2 });
    p.on("pageerror", (e) => errs.push("PAGE: " + e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/ERR_TUNNEL|fonts\.g/.test(m.text()) && !/googletagmanager\.com|google-analytics\.com|fonts\.g/.test((m.location() || {}).url || "")) errs.push("CONSOLE: " + m.text()); });
    await p.goto("file://" + path.join(ROOT, "index.html") + search);
    await p.waitForFunction(() => document.getElementById("padState") && document.getElementById("padState").textContent === "Select a cartridge", null, { timeout: 15000 });
    return p;
  }
  async function launch(p) {
    for (let i = 0; i < 3; i++) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(90); }
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => /^TAX PATROL/.test(document.getElementById("padState").textContent), null, { timeout: 20000 });
  }
  async function shot(p, name) {
    await (await p.$("#screen")).screenshot({ path: path.join(OUT, "tour-patrol-" + name + ".png") });
    console.log("tour-patrol-" + name + ".png");
  }
  async function hold(p, key, ms) { await p.keyboard.down(key); await p.waitForTimeout(ms); await p.keyboard.up(key); }

  let p = await open("?dev");
  for (let i = 0; i < 3; i++) { await p.keyboard.press("ArrowRight"); await p.waitForTimeout(90); }
  await p.waitForTimeout(400);
  await shot(p, "menu");
  await p.keyboard.press("Enter");
  await p.waitForFunction(() => document.getElementById("padState").textContent === "TAX PATROL", null, { timeout: 20000 });
  await p.waitForTimeout(1500);
  await shot(p, "title");
  await p.keyboard.press("Enter"); await p.waitForTimeout(700);
  await shot(p, "card");
  await p.close();

  p = await open("?dev&start=day&day=2&fly=1");
  await launch(p);
  await hold(p, "ArrowRight", 900); await p.waitForTimeout(1200);
  await shot(p, "chase");
  await hold(p, "KeyJ", 1200);
  await p.keyboard.press("KeyK"); await p.waitForTimeout(350);
  await shot(p, "missile");
  await hold(p, "ArrowDown", 2500);
  await shot(p, "low");
  await p.keyboard.press("KeyL"); await p.waitForTimeout(1200);
  await shot(p, "top");
  await p.close();

  p = await open("?dev&start=day&day=4&fly=1&at=4700");
  await launch(p);
  await hold(p, "ArrowLeft", 1400); await p.waitForTimeout(800);
  await shot(p, "dusk");
  await p.keyboard.press("KeyE"); await p.waitForTimeout(1500);
  await shot(p, "filed");
  await p.close();

  p = await open("?dev&start=day&day=1&fly=1&at=4440");
  await launch(p);
  await p.waitForTimeout(2600);
  await shot(p, "sunset");
  await p.close();

  await b.close();
  if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
  console.log("tour-tax-patrol ok");
})();
