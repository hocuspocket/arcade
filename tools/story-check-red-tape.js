// story-check-red-tape: cartridge 01's story screens, celebrations and ending, walked in the browser.
//
//   node tools/story-check-red-tape.js
//
// Opens the ROM with ?dev, launches slot 01 and walks:
//   1. the title, Start, season 1's two story panels (A finishes a caption, A again moves on),
//      the season card, play on the High Street;
//   2. E (the dev fake of a filed season) and the whole celebration: the burst, the stamp, the
//      panel, the tally and the grade; Start, and season 2's story, skipped with Start, into the office;
//   3. a fresh page on &level=3: the basement's two panels and its card, into play;
//   4. a fresh page on &level=4: the roof's story, E, the HMRC letters going dark, the celebration,
//      both ending panels, THE END, and back to the title.
// Every step is photographed to tools/story-NN-name.png and its status checked. It exits non zero on
// a page or console error, a wrong status, or a screen that never comes.
"use strict";
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "..");

(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage({ viewport: { width: 1000, height: 820 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push("PAGE: " + e.message));
  /* stage4.mp3 and boss.mp3 are wired and waiting for their files (docs/AUDIO.md): the roof asks for them and
     falls back, which the browser reports as a failed load. Any other failed load is an error. */
  const PENDING = /audio\/(stage4|boss)\.mp3$/;
  const failed = [];
  p.on("requestfailed", (r) => { if (!PENDING.test(r.url())) failed.push(r.url()); });
  p.on("console", (m) => { if (m.type() === "error" && !/ERR_TUNNEL|fonts\.g|Failed to load resource/.test(m.text())) errs.push("CONSOLE: " + m.text()); });
  let n = 0, box = null;
  const status = () => p.evaluate(() => document.getElementById("padState").textContent);
  const S = () => p.evaluate(() => { const s = window.TOR_STATE; return s ? { mode: s.mode, t: s.t, level: s.level, i: s.story ? s.story.i : -1, chars: s.story ? s.story.chars : 0 } : null; });
  const shot = async (tag) => { await p.screenshot({ path: path.join(__dirname, "story-" + String(n++).padStart(2, "0") + "-" + tag + ".png"), clip: box }); };
  const key = async (k, wait) => { await p.keyboard.press(k); await p.waitForTimeout(wait || 150); };
  async function until(what, test, ms) {
    const end = Date.now() + (ms || 15000);
    for (;;) {
      const s = await S();
      if (s && test(s)) return s;
      if (Date.now() > end) { errs.push("never reached: " + what + " (last " + JSON.stringify(s) + ", status " + JSON.stringify(await status()) + ")"); return s; }
      await p.waitForTimeout(40);
    }
  }
  async function expectStatus(want) {
    const got = await status();
    if (!(want instanceof RegExp ? want.test(got) : got === want)) errs.push("status " + JSON.stringify(got) + ", wanted " + want);
  }
  async function launch(search) {
    await p.goto("file://" + path.join(ROOT, "index.html") + search);
    await p.waitForFunction(() => document.getElementById("padState") && document.getElementById("padState").textContent === "Select a cartridge", null, { timeout: 20000 });
    await p.waitForTimeout(300);
    await key("Enter", 900);
    box = await p.evaluate(() => {
      const c = Array.from(document.querySelectorAll("canvas")).find((x) => x.width === 320 && x.height === 240);
      const k = c.getBoundingClientRect(); return { x: k.left, y: k.top, width: k.width, height: k.height };
    });
    await expectStatus("Red Tape");
  }

  /* 1. season 1's story into play */
  await launch("?dev");
  await shot("title");
  await key("Enter");
  await until("the story", (s) => s.mode === "story");
  await expectStatus("Story");
  await p.waitForTimeout(500); await shot("s1-panel1-typing");
  await until("the first caption typed out", (s) => s.chars >= 120);
  await p.waitForTimeout(300); await shot("s1-panel1");
  await key("KeyJ");
  await until("panel 2", (s) => s.i === 1);
  await p.waitForTimeout(150); await shot("s1-panel2-wipe");
  await key("KeyJ"); await p.waitForTimeout(400); await shot("s1-panel2");
  await key("KeyJ");
  await until("the season card", (s) => s.mode === "card");
  await expectStatus("Season 1 of 4");
  await p.waitForTimeout(500); await shot("s1-card");
  await until("the card's FILE!", (s) => s.t > 110); await shot("s1-card-file");
  await until("play", (s) => s.mode === "play");
  await p.waitForTimeout(300);
  await expectStatus(/^High St 1\/4$/);
  await shot("s1-play");

  /* 2. the celebration */
  await key("KeyE");
  await until("the celebration", (s) => s.mode === "cleared");
  await expectStatus("Season filed");
  for (const [t, tag] of [[2, "flash"], [44, "burst"], [76, "stamp-drop"], [96, "stamp"], [132, "panel"], [210, "tally"], [300, "grade"]]) {
    await until("celebration tick " + t, (s) => s.mode === "cleared" && s.t >= t);
    await shot("celebrate-" + tag);
  }
  await key("Enter");
  await until("season 2's story", (s) => s.mode === "story" && s.level === 1);
  await p.waitForTimeout(700); await shot("s2-panel1");
  await key("Enter");
  await until("season 2's card", (s) => s.mode === "card");
  await p.waitForTimeout(400); await shot("s2-card");
  await key("Enter");
  await until("the office", (s) => s.mode === "play" && s.level === 1);
  await p.waitForTimeout(200);
  await expectStatus(/^Office 1\/4$/);

  /* 3. the basement's story: both panels and the card, into Archive B */
  await launch("?dev&level=3");
  await key("Enter");
  await until("the basement's story", (s) => s.mode === "story" && s.level === 2);
  await until("its caption", (s) => s.chars >= 100); await shot("s3-panel1");
  await key("KeyJ"); await key("KeyJ", 600); await key("KeyJ", 200); await shot("s3-panel2");
  await key("Enter");
  await until("the basement's card", (s) => s.mode === "card");
  await p.waitForTimeout(500); await shot("s3-card");
  await key("Enter");
  await until("the basement", (s) => s.mode === "play" && s.level === 2);
  await p.waitForTimeout(200);
  await expectStatus(/^Basement 1\/4$/);

  /* 4. the roof, the last day and the ending */
  await launch("?dev&level=4");
  await key("Enter");
  await until("the roof's story", (s) => s.mode === "story" && s.level === 3);
  await until("its caption", (s) => s.chars >= 100); await shot("s4-panel1");
  await key("KeyJ"); await key("KeyJ", 600); await key("KeyJ", 200); await shot("s4-panel2");
  await key("Enter");
  await until("the roof's card", (s) => s.mode === "card");
  await p.waitForTimeout(500); await shot("s4-card");
  await key("Enter");
  await until("the roof", (s) => s.mode === "play" && s.level === 3);
  await p.waitForTimeout(300);
  await key("KeyE");
  await until("the last day's end", (s) => s.mode === "final");
  await expectStatus("No further action");
  for (const [t, tag] of [[100, "pan"], [200, "first-letter"], [330, "letters-out"]]) {
    await until("the sign at tick " + t, (s) => s.mode !== "final" || s.t >= t);
    await shot("final-" + tag);
  }
  await until("the last celebration", (s) => s.mode === "won");
  await expectStatus("Filed");
  for (const [t, tag] of [[96, "stamp"], [240, "tally"], [300, "grade"]]) {
    await until("won tick " + t, (s) => s.mode === "won" && s.t >= t);
    await shot("won-" + tag);
  }
  await key("Enter");
  await until("the ending", (s) => s.mode === "story" && s.level === 3);
  await until("the first ending caption", (s) => s.chars >= 90); await shot("ending-1");
  await key("KeyJ"); await key("KeyJ", 600); await key("KeyJ", 200); await shot("ending-2");
  await key("KeyJ"); await key("KeyJ");
  await until("THE END", (s) => s.mode === "theend");
  await expectStatus("The end");
  await p.waitForTimeout(300); await shot("the-end");
  await key("Enter");
  await until("the title again", (s) => s.mode === "attract");
  await expectStatus("Red Tape");

  await b.close();
  failed.forEach((u) => errs.push("failed to load " + u));
  if (errs.length) { console.error("story-check FAILED\n  " + errs.join("\n  ")); process.exit(1); }
  console.log("story-check ok: " + n + " screens photographed to tools/story-*.png");
})().catch((e) => { console.error(e && e.stack ? e.stack : String(e)); process.exit(1); });
