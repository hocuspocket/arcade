// Physical guard input against the real repeat-projectile lesson and WebAudio.
"use strict";
const assert = require("assert"), fs = require("fs"), path = require("path");
const {pathToFileURL} = require("url"), {chromium} = require("playwright");
const root = path.resolve(__dirname, ".."), out = path.join(__dirname, "final-demand-preview/guards");
const programs = require("./final-demand-preview/guards/programs.json");
const materials = require("./final-demand-preview/guards/validation.json").materials;
(async () => {
  const browser = await chromium.launch({args:["--autoplay-policy=no-user-gesture-required"]});
  const report = {cases:[], maxPending:0};
  try {
    for (const [id, name] of Object.entries(materials)) {
      const page = await browser.newPage({viewport:{width:1200, height:950}}), errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.addInitScript(programs => {
        let api; window.__guards = []; window.__guardPending = 0; window.__guardMasters = [];
        const connect = AudioNode.prototype.connect;
        AudioNode.prototype.connect = function (...args) {
          if (this instanceof GainNode && args[0] instanceof AudioDestinationNode) window.__guardMasters.push(this);
          return connect.apply(this, args);
        };
        Object.defineProperty(window, "HOCUS", {configurable:true, get:() => api, set:original => {
          const wrapped = function (arg) {
            const con = original(arg), seq = con.snd.seq;
            con.snd.seq = rows => {
              const name = Object.keys(programs).find(k => JSON.stringify(programs[k].rows) === JSON.stringify(rows));
              const d = new Int32Array(256); if (window.__guardDigest) window.__guardDigest(d);
              seq(rows); const audio = wrapped.emu.audio();
              window.__guards.push({name, tick:con.tick, state:Array.from(d), muted:audio.muted});
              window.__guardPending = Math.max(window.__guardPending, audio.pending);
            };
            return con;
          };
          Object.assign(wrapped, original);
          wrapped.run = (game, digest, stats) => { window.__guardStats = stats; window.__guardDigest = digest; return original.run(game, digest, stats); };
          api = wrapped;
        }});
      }, programs);
      await page.goto(pathToFileURL(root + "/index.html").href + "?dev&start=practice&p1=" + id + "&p2=excel&stage=temple");
      await page.locator('.cart[data-slot="4"]').click();
      await page.waitForFunction(() => window.__guardStats?.().kind === 2);
      const ticks = async n => { const t = await page.evaluate(() => window.__HOCUS_TICK); await page.waitForFunction(a => window.__HOCUS_TICK >= a[0] + a[1], [t, n]); };
      await page.keyboard.press("Enter"); await page.waitForFunction(() => window.__guardStats().paused);
      for (let row = 0; row < 4; row++) { await page.keyboard.press("ArrowDown"); await ticks(2); }
      assert.equal(await page.evaluate(() => window.__guardStats().training.row), 4);
      await page.keyboard.press("ArrowRight"); await ticks(3);
      assert.equal(await page.evaluate(() => window.__guardStats().repeat.index), 0);
      await page.keyboard.down("KeyC"); await page.keyboard.press("Enter");
      await page.waitForFunction(n => window.__guards.some(e => e.name === n), name, {timeout:15000});
      let calls = await page.evaluate(() => window.__guards.filter(e => e.name));
      assert(calls.length && calls.every(e => e.name === name && e.state[13] === 8), id + " material belongs to the blocking player");
      await page.keyboard.up("KeyC"); await page.keyboard.press("Enter");
      await page.waitForFunction(() => window.__guardStats().paused);
      const count = await page.evaluate(() => window.__guards.length); await ticks(25);
      assert.equal(await page.evaluate(() => window.__guards.length), count);
      await page.locator("#screen").screenshot({path:out + "/browser-" + id + ".png"});
      if (id === "bailiff") {
        await page.keyboard.press("KeyM"); await page.waitForFunction(() => HOCUS.emu.audio().muted);
        await page.evaluate(() => window.__guards = []);
        await page.keyboard.down("KeyC"); await page.keyboard.press("Enter");
        await page.waitForFunction(n => window.__guards.some(e => e.name === n), name);
        calls = await page.evaluate(() => window.__guards.filter(e => e.name)); assert(calls.every(e => e.muted));
        assert.equal(await page.evaluate(() => window.__guardMasters.at(-1).gain.value), 0);
        await page.keyboard.press("KeyM"); await page.waitForFunction(() => !HOCUS.emu.audio().muted);
        await page.waitForFunction(n => window.__guards.some(e => e.name === n && !e.muted), name);
        assert.equal(await page.evaluate(() => window.__guardMasters.at(-1).gain.value), 1); await page.keyboard.up("KeyC");
      }
      const audio = await page.evaluate(() => HOCUS.emu.audio()); assert.equal(audio.context, "running");
      report.maxPending = Math.max(report.maxPending, await page.evaluate(() => window.__guardPending));
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !HOCUS.emu.audio().src && HOCUS.emu.audio().voices.every(v => !v));
      assert.deepEqual(errors, []); report.cases.push({id, name, physicalGuard:true, projectileLesson:true, pauseAndHome:true});
      await page.close(); console.log("browser " + id + ": guarded projectile, pause and Home passed");
    }
    assert(report.maxPending < 64); fs.writeFileSync(out + "/browser-validation.json", JSON.stringify(report, null, 2) + "\n");
    console.log("guard-browser-final-demand: nine physical guards, seven materials, mute/unmute and teardown passed; peak pending rows " + report.maxPending);
  } finally { await browser.close(); }
})().catch(e => { console.error(e.stack || e); process.exit(1); });
