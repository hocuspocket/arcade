// Photographs of Paper Storm in the emulator, for looking at.
//
//   node tools/tour-paper-storm.js                 every stop below
//   node tools/tour-paper-storm.js 1:1180 3:3000   quarter 1 at 1180 px, quarter 3 at 3000 px
//   node tools/tour-paper-storm.js 1:300+d         the same with D held to the full and let go: a Penalty Notice in flight
//
// Each stop opens the ROM with ?dev&start=stage&stage=N&god=1&from=D, launches slot 02,
// lets the quarter run a second and a half with the fire button down and writes the
// screen to tools/tour-evaders-qN-DDDD.png (git-ignored). from=D starts the quarter
// part way up the way an appeal does, so the light and the backdrop are the ones a
// player would see there. Stops named title, cover and menu photograph those.
// Needs: npm i -D playwright && npx playwright install chromium
const path = require("path");
const { chromium } = require("playwright");

const STOPS = ["menu", "title",
  "1:0", "1:300", "1:620", "1:1000", "1:1200", "1:1620", "1:1960", "1:2400", "1:2640", "1:3380", "1:3740", "1:4250", "1:4600", "1:4790",
  "2:600", "2:2700", "3:1500", "3:4200", "4:2000", "4:6500"];

(async () => {
  const root = path.resolve(__dirname, "..");
  const stops = process.argv.length > 2 ? process.argv.slice(2) : STOPS;
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const errs = [];
  for (const stop of stops) {
    const p = await b.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 2 });
    p.on("pageerror", (e) => errs.push(stop + " PAGE: " + e.message));
    const m = /^(\d):(\d+)(\+d)?$/.exec(stop);
    const q = m ? "?dev&start=stage&stage=" + m[1] + "&god=1" + (m[2] !== "0" ? "&from=" + m[2] : "") : "?dev";
    await p.goto("file://" + path.join(root, "index.html") + q);
    await p.waitForTimeout(2600);       // the boot screen; a key pressed during it is lost
    const el = await p.$("#screen");
    const name = m ? "q" + m[1] + "-" + String(m[2]).padStart(4, "0") + (m[3] ? "-notice" : "") : stop;
    if (stop !== "menu") {
      await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
      await p.keyboard.press("Enter");
      let st = "";
      for (let i = 0; i < 80 && (i < 4 || st.indexOf("Loading") !== -1); i++) { await p.waitForTimeout(250); st = await p.evaluate(() => document.getElementById("padState").textContent); }
      if (/^(Select a cartridge|Loading|High St|Tax year|MILEAGE|FINAL DEMAND)/.test(st)) { errs.push(stop + ": slot 02 did not launch, the status reads " + JSON.stringify(st)); await p.close(); continue; }
      if (m && m[3]) { await p.keyboard.down("Semicolon"); await p.waitForTimeout(1700); await p.keyboard.up("Semicolon"); await p.waitForTimeout(160); }   // D held to the full, then the notice in flight
      else if (m) { await p.keyboard.down("KeyJ"); await p.waitForTimeout(1500); await p.keyboard.up("KeyJ"); }
      else await p.waitForTimeout(1200);
    }
    await el.screenshot({ path: path.join(__dirname, "tour-evaders-" + name + ".png") });
    console.log("tour-evaders-" + name + ".png");
    await p.close();
  }
  await b.close();
  if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
  console.log("tour-paper-storm ok: " + stops.length + " photographs in tools/");
})();
