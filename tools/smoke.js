// Boots the ROM, launches all seven cartridges, plays a few seconds of each, returns to the menu.
// Fails (exit 1) on any page or console error, and on any <audio> element in the document at any
// stage. Writes smoke-*.png next to this script.
// Needs: npm i -D playwright && npx playwright install chromium
//
// The page is opened with ?dev&start=race. The flag does nothing to slots 1 and 2 beyond arming
// their debug keys, which this test never presses; slot 3 reads it and drops straight into a race
// on The Desk, so the test does not have to steer through the mode, vehicle and track screens with
// an 8 tick press buffer.
const path = require("path");
const { chromium } = require("playwright");
(async () => {
  const root = path.resolve(__dirname, "..");
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 2 });
  const errs = [];
  p.on("pageerror", (e) => errs.push("PAGE: " + e.message));
  p.on("console", (m) => { if (m.type() === "error" && !/ERR_TUNNEL|fonts\.g/.test(m.text()) && !/googletagmanager\.com|google-analytics\.com|fonts\.g/.test((m.location() || {}).url || "")) errs.push("CONSOLE: " + m.text()); });
  await p.goto("file://" + path.join(root, "index.html") + "?dev&start=race");
  await p.waitForTimeout(2600);
  const el = await p.$("#screen");
  await el.screenshot({ path: path.join(__dirname, "smoke-menu.png") });
  const status = () => p.evaluate(() => document.getElementById("padState").textContent);
  const audio = () => p.evaluate(() => document.querySelectorAll("audio").length);
  // A cartridge must never put an <audio> element in the document: the shell's own music and the
  // console shim's stream both keep theirs detached, and this is the check that keeps it that way.
  // Slots 1 and 6 predate the console directive and still attach theirs, exactly as portlint
  // reports their other debts, so their count is printed and not fatal until Phase 1 converts them.
  const legacy = [];
  const noAudio = async (where, tolerated) => {
    const n = await audio();
    if (!n) return;
    if (tolerated) legacy.push(where + ": " + n);
    else errs.push("audio elements in the document during " + where + ": " + n);
  };
  await noAudio("the menu");

  // The pad: four face buttons in the console's diamond (D on top, C left, B right, A at the bottom),
  // and D reaching the shell's input from the keyboard (; and V) and from the on-screen button.
  // window.__HOCUS_INPUT is the shell's pad, published under ?dev for this check.
  const pad = await p.evaluate(() => {
    const c = (k) => { const r = document.querySelector(".rbtn." + k).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    return { a: c("a"), b: c("b"), c: c("c"), d: c("d"), n: document.querySelectorAll(".rbtn").length };
  });
  const near = (x, y) => Math.abs(x - y) <= 1;
  if (pad.n !== 4) errs.push("the pad has " + pad.n + " face buttons, not 4");
  if (!(near(pad.d.x, pad.a.x) && pad.d.y < pad.c.y && pad.c.y < pad.a.y)) errs.push("D is not straight above A with C between them: " + JSON.stringify(pad));
  if (!(near(pad.b.y, pad.c.y) && pad.c.x < pad.a.x && pad.a.x < pad.b.x)) errs.push("C and B are not level either side of A: " + JSON.stringify(pad));
  await p.locator(".console").screenshot({ path: path.join(__dirname, "smoke-pad.png") });
  const heldD = () => p.evaluate(() => window.__HOCUS_INPUT ? window.__HOCUS_INPUT.held.d : null);
  for (const k of ["Semicolon", "KeyV"]) {
    await p.keyboard.down(k); await p.waitForTimeout(50);
    const on = await heldD();
    await p.keyboard.up(k); await p.waitForTimeout(50);
    const off = await heldD();
    if (on !== true || off !== false) errs.push(k + " should hold D while down and release it on up (down " + on + ", up " + off + ")");
  }
  await p.locator(".rbtn.d").scrollIntoViewIfNeeded();
  const dAt = await p.evaluate(() => { const r = document.querySelector(".rbtn.d").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(dAt.x, dAt.y); await p.mouse.down(); await p.waitForTimeout(50);
  const padOn = await heldD();
  await p.mouse.up(); await p.waitForTimeout(50);
  if (padOn !== true || (await heldD()) !== false) errs.push("the on-screen D button should hold D while pressed (" + padOn + ")");
  await p.evaluate(() => window.scrollTo(0, 0));
  // a cartridge that labels no D gets it dimmed: slots 1, 3 and 4
  const dDim = async (where) => {
    const dim = await p.evaluate(() => document.querySelector(".rbtn.d").classList.contains("dim"));
    if (!dim) errs.push("D is lit in " + where + ", which does not label it");
  };

  // slot 1: Red Tape. Launch, Start on the title, then Start twice more to skip the season's story and its card
  await p.keyboard.press("Enter"); await p.waitForTimeout(900);
  await p.keyboard.press("Enter"); await p.waitForTimeout(600);
  await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  await p.keyboard.press("Enter"); await p.waitForTimeout(600);
  for (let i = 0; i < 10; i++) { await p.keyboard.press("KeyJ"); await p.waitForTimeout(150); }
  console.log("slot 1:", await status());
  await noAudio("slot 1", true);
  await dDim("slot 1");
  await el.screenshot({ path: path.join(__dirname, "smoke-slot1.png") });
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);

  // slot 2: Paper Storm. Identity check on the card, one press right, launch, then Start again
  // because this cartridge opens on its title card (the smoke URL's start=race is Mileage's key and
  // this cartridge reads start=stage, so nothing skips the title here). 600 ticks of the city
  // scrolling, the first waves arriving and the bot's own fire, polled on the shim's tick counter,
  // which it publishes under ?dev.
  const tick = () => p.evaluate(() => window.__HOCUS_TICK || 0);
  const slot2 = await p.evaluate(() => {
    const el = document.querySelector('.cart[data-slot="1"] .ctitle');
    return el ? el.textContent : "";
  });
  if (slot2 !== "PAPER STORM") errs.push("slot 02 is " + JSON.stringify(slot2) + ", not PAPER STORM");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  /* its four backdrop banks load on the first launch (the registration's `load` list), so wait the LOADING screen out */
  await p.keyboard.press("Enter");
  let launched2 = "";
  for (let i = 0; i < 60 && launched2 !== "PAPER STORM"; i++) { await p.waitForTimeout(250); launched2 = await status(); }
  if (launched2 !== "PAPER STORM") errs.push("launched " + JSON.stringify(launched2) + " from slot 02");
  await p.keyboard.press("Enter"); await p.waitForTimeout(400);
  const from2 = await tick();
  const until2 = from2 + 600;
  const deadline2 = Date.now() + 30000;
  let now2 = from2;
  while (now2 < until2 && Date.now() < deadline2) {
    await p.keyboard.press("KeyJ");
    await p.waitForTimeout(200);
    now2 = await tick();
  }
  if (now2 < until2) errs.push("slot 02 ran " + (now2 - from2) + " ticks in 30 seconds, wanted 600");
  console.log("slot 2:", launched2, "after", now2 - from2, "ticks");
  await noAudio("slot 2");
  /* Paper Storm labels all four: D charges the Penalty Notice */
  const lit2 = await p.evaluate(() => ["a", "b", "c", "d"].map((k) => !document.querySelector(".rbtn." + k).classList.contains("dim")));
  if (lit2.indexOf(false) >= 0) errs.push("slot 02 should light all four buttons: " + JSON.stringify(lit2));
  await el.screenshot({ path: path.join(__dirname, "smoke-slot2.png") });
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);

  // slot 3: Mileage Allowance. goHome does not reset the cursor, so it is still on slot 2 and one
  // press to the right reaches slot 3. The cartridge list in the manual panel says which cartridge
  // that is, so a slot order change fails here rather than silently testing the wrong game.
  const slot3 = await p.evaluate(() => {
    const el = document.querySelector('.cart[data-slot="2"] .ctitle');
    return el ? el.textContent : "";
  });
  if (slot3 !== "MILEAGE ALLOWANCE") errs.push("slot 03 is " + JSON.stringify(slot3) + ", not MILEAGE ALLOWANCE");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  await p.keyboard.press("Enter"); await p.waitForTimeout(1200);
  const launched = await status();
  if (launched !== "MILEAGE ALLOWANCE") errs.push("launched " + JSON.stringify(launched) + " from slot 03");

  // Drive 600 of the cartridge's own ticks on the same counter.
  const from = await tick();
  const until = from + 600;
  const deadline = Date.now() + 30000;
  let now = from;
  while (now < until && Date.now() < deadline) {
    await p.waitForTimeout(200);
    now = await tick();
  }
  if (now < until) errs.push("slot 03 ran " + (now - from) + " ticks in 30 seconds, wanted 600");
  console.log("slot 3:", launched, "after", now - from, "ticks");
  await noAudio("slot 3");
  await dDim("slot 3");
  await el.screenshot({ path: path.join(__dirname, "smoke-slot3.png") });
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);

  // slot 4: Tax Patrol (moved here from slot 06 at the owner's request, 2026-11-27). One press right from slot 3.
  // Its world bank loads on first launch, behind LOADING. start=race means nothing to it, so it
  // opens on its title: Start begins the first day, Start again skips the day card, then 600 ticks
  // of flight with turns, a missile, a view change and a barrel roll.
  const slot4 = await p.evaluate(() => {
    const el = document.querySelector('.cart[data-slot="3"] .ctitle');
    return el ? el.textContent : "";
  });
  if (slot4 !== "TAX PATROL") errs.push("slot 04 is " + JSON.stringify(slot4) + ", not TAX PATROL");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  await p.keyboard.press("Enter");
  let launched4 = "";
  for (let i = 0; i < 60 && launched4 !== "TAX PATROL"; i++) { await p.waitForTimeout(250); launched4 = await status(); }
  if (launched4 !== "TAX PATROL") errs.push("launched " + JSON.stringify(launched4) + " from slot 04");
  const lit4 = await p.evaluate(() => ["a", "b", "c", "d"].map((k) => !document.querySelector(".rbtn." + k).classList.contains("dim")));
  if (lit4.indexOf(false) >= 0) errs.push("slot 04 should light all four buttons: " + JSON.stringify(lit4));
  await p.keyboard.press("Enter"); await p.waitForTimeout(500);
  await p.keyboard.press("Enter"); await p.waitForTimeout(500);
  const from4 = await tick();
  const until4 = from4 + 600;
  const deadline4 = Date.now() + 30000;
  let now4 = from4, k4 = 0;
  while (now4 < until4 && Date.now() < deadline4) {
    const key = ["ArrowLeft", "KeyK", "ArrowRight", "Semicolon", "KeyL", "ArrowUp"][k4++ % 6];
    if (key.indexOf("Arrow") === 0) { await p.keyboard.down(key); await p.waitForTimeout(400); await p.keyboard.up(key); }
    else { await p.keyboard.press(key); await p.waitForTimeout(250); }
    now4 = await tick();
  }
  if (now4 < until4) errs.push("slot 04 ran " + (now4 - from4) + " ticks in 30 seconds, wanted 600");
  const flying = await status();
  if (!/^TAX PATROL - /.test(flying)) errs.push("slot 04 is not flying a day, its status reads " + JSON.stringify(flying));
  console.log("slot 4:", launched4, "after", now4 - from4, "ticks,", flying);
  await noAudio("slot 4");
  await el.screenshot({ path: path.join(__dirname, "smoke-slot4.png") });
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);

  // slot 5: Final Demand. One press right from slot 4. Its fighter and stage banks load on first
  // launch (the registration's `load` list), so the launch waits for the LOADING screen to clear.
  // The smoke URL's start=race means nothing to it, so it opens on its title: Start to the menu,
  // Start for the arcade ladder, Start to pick Excel Marlow, Start to skip the VS card, then 600
  // ticks of a fight with punches, kicks and power moves thrown now and then.
  const slot5 = await p.evaluate(() => {
    const el = document.querySelector('.cart[data-slot="4"] .ctitle');
    return el ? el.textContent : "";
  });
  if (slot5 !== "FINAL DEMAND") errs.push("slot 05 is " + JSON.stringify(slot5) + ", not FINAL DEMAND");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  await p.keyboard.press("Enter");
  let launched5 = "";
  for (let i = 0; i < 60 && launched5 !== "FINAL DEMAND"; i++) { await p.waitForTimeout(250); launched5 = await status(); }
  if (launched5 !== "FINAL DEMAND") errs.push("launched " + JSON.stringify(launched5) + " from slot 05");
  const lit5 = await p.evaluate(() => ["a", "b", "c", "d"].map((k) => !document.querySelector(".rbtn." + k).classList.contains("dim")));
  if (lit5.indexOf(false) >= 0) errs.push("slot 05 should light all four buttons: " + JSON.stringify(lit5));
  for (let i = 0; i < 4; i++) { await p.keyboard.press("Enter"); await p.waitForTimeout(700); }
  const from5 = await tick();
  const until5 = from5 + 600;
  const deadline5 = Date.now() + 30000;
  let now5 = from5, k5 = 0;
  while (now5 < until5 && Date.now() < deadline5) {
    await p.keyboard.press(["KeyJ", "KeyK", "Semicolon", "KeyJ"][k5++ & 3]);
    await p.waitForTimeout(250);
    now5 = await tick();
  }
  if (now5 < until5) errs.push("slot 05 ran " + (now5 - from5) + " ticks in 30 seconds, wanted 600");
  const inFight = await status();
  if (!/ VS .* ROUND \d/.test(inFight)) errs.push("slot 05 is not in a fight, its status reads " + JSON.stringify(inFight));
  console.log("slot 5:", launched5, "after", now5 - from5, "ticks,", inFight);
  await noAudio("slot 5");
  await el.screenshot({ path: path.join(__dirname, "smoke-slot5.png") });
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);

  // slot 6: Shoebox (moved here from slot 04, 2026-11-27). One press right from slot 5, which slides the menu's row
  // of five along, launch, Start, then a second of holding left in the
  // maze. Its title card reads Shoebox; a slot order change fails here rather than testing the wrong game.
  const slot6 = await p.evaluate(() => {
    const el = document.querySelector('.cart[data-slot="5"] .ctitle');
    return el ? el.textContent : "";
  });
  if (!/shoebox/i.test(slot6)) errs.push("slot 06 is " + JSON.stringify(slot6) + ", not Shoebox");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  await p.keyboard.press("Enter"); await p.waitForTimeout(900);
  await p.keyboard.press("Enter"); await p.waitForTimeout(2600);
  await p.keyboard.down("ArrowLeft"); await p.waitForTimeout(1000); await p.keyboard.up("ArrowLeft");
  console.log("slot 6:", await status());
  await noAudio("slot 6", true);
  await dDim("slot 6");
  await el.screenshot({ path: path.join(__dirname, "smoke-slot6.png") });
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);

  // slot 7: Ledger-on-Sea. One press right from slot 6, launch, Start on the title, then a few seconds of driving:
  // the accelerator held, the wheel turned now and then. Its status names the district once the car is moving.
  const slot7 = await p.evaluate(() => {
    const el = document.querySelector('.cart[data-slot="6"] .ctitle');
    return el ? el.textContent : "";
  });
  if (slot7 !== "LEDGER-ON-SEA") errs.push("slot 07 is " + JSON.stringify(slot7) + ", not LEDGER-ON-SEA");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  await p.keyboard.press("Enter");
  let launched7 = "";
  for (let i = 0; i < 40 && launched7 !== "LEDGER-ON-SEA"; i++) { await p.waitForTimeout(250); launched7 = await status(); }
  if (launched7 !== "LEDGER-ON-SEA") errs.push("launched " + JSON.stringify(launched7) + " from slot 07");
  await p.keyboard.press("Enter"); await p.waitForTimeout(500);
  const from7 = await tick();
  await p.keyboard.down("KeyJ");
  for (let k = 0; k < 4; k++) {
    await p.waitForTimeout(700);
    const key = k & 1 ? "ArrowLeft" : "ArrowRight";
    await p.keyboard.down(key); await p.waitForTimeout(350); await p.keyboard.up(key);
  }
  await p.keyboard.up("KeyJ");
  const ran7 = (await tick()) - from7;
  if (ran7 < 150) errs.push("slot 07 ran " + ran7 + " ticks in four seconds, wanted 150");
  const driving = await status();
  if (!/^LEDGER-ON-SEA - /.test(driving)) errs.push("slot 07 is not on the road, its status reads " + JSON.stringify(driving));
  console.log("slot 7:", launched7, "after", ran7, "ticks,", driving);
  const lit7 = await p.evaluate(() => ["a", "b", "c", "d"].map((k) => !document.querySelector(".rbtn." + k).classList.contains("dim")));
  if (lit7.indexOf(false) >= 0) errs.push("slot 07 should light all four buttons: " + JSON.stringify(lit7));
  await noAudio("slot 7");
  await el.screenshot({ path: path.join(__dirname, "smoke-slot7.png") });
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);

  // slot 8: Goal Seek (back on 2026-12-03, after Final Demand took its old slot 05). One press right
  // from slot 7, launch, Start through the title, then a few seconds of a match with the pad idle.
  const slot8 = await p.evaluate(() => {
    const el = document.querySelector('.cart[data-slot="7"] .ctitle');
    return el ? el.textContent : "";
  });
  if (slot8 !== "GOAL SEEK") errs.push("slot 08 is " + JSON.stringify(slot8) + ", not GOAL SEEK");
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  await p.keyboard.press("Enter");
  let launched8 = "";
  for (let i = 0; i < 40 && !/^GOAL SEEK/.test(launched8); i++) { await p.waitForTimeout(250); launched8 = await status(); }
  if (!/^GOAL SEEK/.test(launched8)) errs.push("launched " + JSON.stringify(launched8) + " from slot 08");
  await p.waitForTimeout(500);              // __HOCUS_TICK is the running cartridge's: let Goal Seek's first ticks replace slot 07's count
  const from8 = await tick();
  for (let k = 0; k < 3; k++) { await p.keyboard.press("Enter"); await p.waitForTimeout(600); }
  const ran8 = (await tick()) - from8;
  if (ran8 < 100) errs.push("slot 08 ran " + ran8 + " ticks in two seconds, wanted 100");
  console.log("slot 8:", launched8, "after", ran8, "ticks");
  await noAudio("slot 8");
  await el.screenshot({ path: path.join(__dirname, "smoke-slot8.png") });
  await p.keyboard.press("Escape"); await p.waitForTimeout(500);

  await noAudio("the menu after home");
  console.log("menu:", await status());

  await b.close();
  if (legacy.length) console.log("audio advisory (predates the console directive): " + legacy.join(", "));
  if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
  console.log("smoke ok");
})();
