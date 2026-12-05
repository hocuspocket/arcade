// Mobile landscape mode: boots the ROM as an iPhone and an iPad in landscape, checks the layout,
// drives a cartridge by touch, pauses, goes home, and shows the rotate card in portrait.
// Fails (exit 1) on any page or console error or a failed check. Writes mobile-*.png next to this script.
// Needs: npm i -D playwright && npx playwright install chromium
const path = require("path");
const { chromium, devices } = require("playwright");
(async () => {
  const root = path.resolve(__dirname, "..");
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const errs = [], fails = [];
  const check = (ok, what) => { if (!ok) fails.push(what); console.log((ok ? "ok   " : "FAIL ") + what); };
  const near = (a, b, tol) => Math.abs(a - b) <= tol;

  for (const [name, dev] of [["iphone", devices["iPhone 13"]], ["ipad", devices["iPad (gen 7)"]]]) {
    const vp = { width: dev.viewport.height, height: dev.viewport.width };   // landscape
    const c = await b.newContext({ ...dev, viewport: vp });
    const p = await c.newPage();
    p.on("pageerror", (e) => errs.push(name + " PAGE: " + e.message));
    p.on("console", (m) => { if (m.type() === "error" && !/ERR_TUNNEL|fonts\.g|ERR_FILE_NOT_FOUND/.test(m.text()) && !/googletagmanager\.com|google-analytics\.com|fonts\.g/.test((m.location() || {}).url || "")) errs.push(name + " CONSOLE: " + m.text()); });
    await p.goto("file://" + path.join(root, "index.html") + "?dev"); await p.waitForTimeout(2800);
    const shot = (n) => p.screenshot({ path: path.join(__dirname, "mobile-" + name + "-" + n + ".png") });

    const g = await p.evaluate(() => {
      const r = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, r: b.right, b: b.bottom }; };
      return { mobile: document.body.classList.contains("mobile"), vw: innerWidth, vh: innerHeight, stage: r(".console"), canvas: r("#screen"), dpad: r(".dpad"), abtns: r(".abtns"), ba: r(".rbtn.a"), bb: r(".rbtn.b"), bc: r(".rbtn.c"), bd: r(".rbtn.d"), home: r("#mHome"), pause: r("#mPause"), rotate: getComputedStyle(document.getElementById("rotate")).display };
    });
    check(g.mobile, name + ": mobile mode on");
    check(near(g.stage.w, g.vw, 1) && near(g.stage.h, g.vh, 1), name + ": stage fills the viewport");
    check(near(g.canvas.h, g.vh, 2) || near(g.canvas.w, g.vw - 120, 2), name + ": screen spans the full height (or the width minus the 60 px side margins on a wide screen)");
    check(near(g.canvas.x + g.canvas.w / 2, g.vw / 2, 2), name + ": screen centred");
    check(g.dpad.x < 30 && g.vh - g.dpad.b < 30, name + ": thumbstick in the bottom-left corner");
    check(g.vw - g.abtns.r < 30 && g.vh - g.abtns.b < 40, name + ": A/B/C/D in the bottom-right corner");
    const cx = (q) => q.x + q.w / 2, cy = (q) => q.y + q.h / 2;
    check(Math.abs(cx(g.bd) - cx(g.ba)) <= 1 && cy(g.bd) < cy(g.bc) && cy(g.bc) < cy(g.ba) && Math.abs(cy(g.bb) - cy(g.bc)) <= 1 && cx(g.bc) < cx(g.ba) && cx(g.ba) < cx(g.bb),
      name + ": the face buttons form the console's diamond, D on top, C left, B right, A at the bottom");
    check(g.ba.r <= g.vw && g.ba.b <= g.vh && g.bd.y >= 0, name + ": the whole diamond is on screen");
    check(g.home.x < 30 && g.home.y < 30, name + ": Home top-left");
    check(g.vw - g.pause.r < 30 && g.pause.y < 30, name + ": Pause top-right");
    check(g.rotate === "none", name + ": rotate card hidden in landscape");
    await shot("menu");

    // tap the screen to launch slot 1 (Red Tape); a screen tap inside a game does nothing on purpose (it would
    // pause), so its title card is started with the A button like on the console
    const status = () => p.evaluate(() => document.getElementById("padState").textContent);
    await p.touchscreen.tap(g.canvas.x + g.canvas.w / 2, g.canvas.y + g.canvas.h / 2); await p.waitForTimeout(1000);
    check((await status()) === "Red Tape", name + ": a screen tap on the menu launched slot 1 (" + await status() + ")");
    await p.touchscreen.tap(g.ba.x + g.ba.w / 2, g.ba.y + g.ba.h / 2); await p.waitForTimeout(800);
    check((await status()) === "Story", name + ": the A button started the season's story (" + await status() + ")");
    await shot("story");
    // the Pause button is Start: once skips the story to the season card, again skips the card into play
    await p.touchscreen.tap(g.pause.x + 22, g.pause.y + 22); await p.waitForTimeout(400);
    check(/^Season 1 of/.test(await status()), name + ": Pause skipped the story to the season card (" + await status() + ")");
    await p.touchscreen.tap(g.pause.x + 22, g.pause.y + 22); await p.waitForTimeout(500);
    check((await status()).indexOf("High St") === 0, name + ": and the card into the game (" + await status() + ")");
    // hold the thumbstick to the right and see Excel move
    const x0 = await p.evaluate(() => window.TOR_STATE ? window.TOR_STATE.player.x : -1);
    const cdp = await c.newCDPSession(p);
    const rx = g.dpad.x + g.dpad.w * 0.85, ry = g.dpad.y + g.dpad.h / 2;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: rx, y: ry }] }); await p.waitForTimeout(700);
    await shot("play");
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await p.waitForTimeout(150);
    const x1 = await p.evaluate(() => window.TOR_STATE ? window.TOR_STATE.player.x : -1);
    check(x1 > x0 + 10, name + ": holding the stick right moved Excel (" + x0.toFixed(0) + " -> " + x1.toFixed(0) + ")");
    const heldNow = await p.evaluate(() => window.TOR_STATE.player.state);
    check(heldNow !== "walk", name + ": release stops him (" + heldNow + ")");
    // A button hits, pause pauses, home goes home
    await p.touchscreen.tap(g.ba.x + g.ba.w / 2, g.ba.y + g.ba.h / 2); await p.waitForTimeout(300);
    await p.touchscreen.tap(g.pause.x + 22, g.pause.y + 22); await p.waitForTimeout(300);
    check((await status()) === "Paused", name + ": Pause button pauses (" + await status() + ")");
    await shot("paused");
    await p.touchscreen.tap(g.home.x + 22, g.home.y + 22); await p.waitForTimeout(600);
    check((await status()) === "Select a cartridge", name + ": Home returns to the menu");
    check((await p.evaluate(() => document.querySelectorAll("audio").length)) === 0, name + ": no audio elements leaked");
    // portrait: rotate card
    await p.setViewportSize({ width: vp.height, height: vp.width }); await p.waitForTimeout(400);
    check((await p.evaluate(() => getComputedStyle(document.getElementById("rotate")).display)) === "flex", name + ": rotate card shows in portrait");
    await shot("portrait");
    await c.close();
  }
  // desktop is untouched
  const d = await b.newPage({ viewport: { width: 1200, height: 950 } });
  await d.goto("file://" + path.join(root, "index.html")); await d.waitForTimeout(600);
  check(!(await d.evaluate(() => document.body.classList.contains("mobile"))), "desktop: mobile mode off");
  await b.close();
  if (errs.length) console.error(errs.join("\n"));
  if (errs.length || fails.length) { console.error("mobile-check failed"); process.exit(1); }
  console.log("mobile-check ok");
})();
