// Browser verification of the actual cartridge stream, plus decoding every score cue.
// Kept separate from simulation: headless combat deliberately has no audio device.
"use strict";
const assert = require('assert');
const path = require('path');
const {pathToFileURL} = require('url');
const {chromium} = require('playwright');
const A = require('../games/final-demand/assets');
const score = require('../games/final-demand/src/score.json');
(async function () {
  const browser = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:950}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const url = pathToFileURL(path.resolve(__dirname,'../index.html')).href;
    await page.goto(url + '?dev&start=title');
    await page.waitForTimeout(2400);
    await page.locator('.cart[data-slot="4"]').click();
    const playing = async slot => {
      await page.waitForFunction(slot => {
        const a = HOCUS.emu.audio(); return a.playing && a.src.endsWith('/audio/' + slot + '.mp3') && a.level > 0;
      }, slot, {timeout:15000});
      assert.equal(await page.evaluate(() => HOCUS.emu.audio().attached),false,'stream stays detached');
    };
    const waitTicks = async n => {
      const target = await page.evaluate(n => window.__HOCUS_TICK + n, n);
      await page.waitForFunction(target => window.__HOCUS_TICK >= target, target);
    };
    await playing('title');
    await page.keyboard.press('Enter'); await page.waitForTimeout(200);
    await page.keyboard.press('Enter'); await playing('select');
    await page.keyboard.press('Enter'); await playing('title'); // story
    await page.waitForTimeout(400); await page.keyboard.press('Enter'); // skip story
    await page.waitForTimeout(400); await page.keyboard.press('Enter'); // skip rivalry
    await page.waitForFunction(() => /ROUND/.test(document.getElementById('padState').textContent));
    const arena = await page.evaluate(() => HOCUS.emu.audio().src.split('/').pop().replace('.mp3',''));
    await playing(arena);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing);
    await page.locator('#screen').screenshot({path:path.join(__dirname,'tour-tk-browser-pause.png')});
    await page.keyboard.press('Enter'); await playing(arena);
    await page.keyboard.press('KeyM');
    await page.waitForFunction(() => HOCUS.emu.audio().muted && !HOCUS.emu.audio().playing);
    await page.keyboard.press('KeyM'); await playing(arena);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing && !HOCUS.emu.audio().src);
    // Setup auditions the selected arena immediately and restores it after
    // visiting the rival picker. Changing CPU difficulty keeps the same cue.
    await page.goto(url + '?dev&start=select');
    await page.waitForTimeout(2400); await page.locator('.cart[data-slot="4"]').click();
    await playing('select'); await page.keyboard.press('Enter'); await waitTicks(3);
    for(let i=0;i<5;i++) { await page.keyboard.press('ArrowRight'); await waitTicks(3); }
    await page.keyboard.press('Enter'); await playing('vat');
    await page.keyboard.press('ArrowRight'); await playing('core');
    await page.keyboard.press('ArrowDown'); await waitTicks(3);
    await page.keyboard.press('ArrowRight'); await waitTicks(3); await playing('core');
    await page.locator('#screen').screenshot({path:path.join(__dirname,'setup-tk-browser-audio.png')});
    await page.keyboard.press('KeyK'); await playing('select');
    await page.keyboard.press('Enter'); await playing('core');
    await page.keyboard.press('Enter'); await page.waitForTimeout(400); await page.keyboard.press('Enter');
    await page.waitForFunction(() => /ROUND/.test(document.getElementById('padState').textContent));
    await playing('core'); await page.keyboard.press('Escape');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing && !HOCUS.emu.audio().src);
    // A changed opponent chooses a new arena track while the lab is still paused.
    await page.goto(url + '?dev&start=practice&p1=excel&p2=audit');
    await page.waitForTimeout(2400); await page.locator('.cart[data-slot="4"]').click();
    await playing('vault'); await page.keyboard.press('Enter');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing);
    await page.keyboard.press('ArrowDown'); await waitTicks(3);
    for(let i=0;i<5;i++) { await page.keyboard.press('ArrowRight'); await waitTicks(3); }
    await page.waitForFunction(() => HOCUS.emu.audio().src.endsWith('/audio/vat.mp3') && !HOCUS.emu.audio().playing);
    await page.locator('#screen').screenshot({path:path.join(__dirname,'training-tk-browser-lab.png')});
    await page.keyboard.press('Enter'); await playing('vat');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing && !HOCUS.emu.audio().src);
    // Use the documented developer health/clock shortcuts for the browser audio path;
    // result-check and the golden tapes complete full matches without shortcuts.
    await page.goto(url + '?dev&start=fight&p1=shell&p2=vat&level=0&seed=31');
    await page.waitForTimeout(2400); await page.locator('.cart[data-slot="4"]').click();
    await playing('vat');
    for(let round=1;round<=2;round++) {
      const tick = await page.evaluate(() => window.__HOCUS_TICK);
      await page.waitForFunction(t => window.__HOCUS_TICK > t + 105, tick);
      await page.keyboard.press('KeyE'); await page.keyboard.press('KeyT');
      await page.waitForFunction(round => {
        const status = document.getElementById('padState').textContent;
        return round === 1 ? /ROUND 2/.test(status) : /WINS \/ MATCH RESULT/.test(status);
      }, round, {timeout:15000});
    }
    await playing('vat'); await page.waitForTimeout(400);
    await page.locator('#screen').screenshot({path:path.join(__dirname,'tour-tk-browser-result.png')});
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => /ROUND 1/.test(document.getElementById('padState').textContent));
    await playing('vat'); await page.keyboard.press('Escape');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing && !HOCUS.emu.audio().src);
    await page.goto(url + '?dev&start=bonus&p1=excel');
    await page.waitForTimeout(2400); await page.locator('.cart[data-slot="4"]').click();
    await playing('bonus'); await page.waitForTimeout(500); await page.keyboard.press('Enter');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing);
    await page.keyboard.press('Enter'); await playing('bonus');
    await page.keyboard.press('KeyK'); await playing('select');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing && !HOCUS.emu.audio().src);
    await page.goto(url + '?dev&start=continue&p1=audit&rung=6&appeals=2');
    await page.waitForTimeout(2400); await page.locator('.cart[data-slot="4"]').click();
    await playing('appeal'); await page.waitForTimeout(500); await page.keyboard.press('KeyJ');
    await playing('select'); await page.waitForTimeout(500); await page.keyboard.press('Enter');
    await playing('vat'); await page.keyboard.press('Escape');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing && !HOCUS.emu.audio().src);
    await page.goto(url + '?dev&start=continue&p1=shell&rung=5&appeals=1');
    await page.waitForTimeout(2400); await page.locator('.cart[data-slot="4"]').click();
    await playing('appeal'); await page.waitForTimeout(500); await page.keyboard.press('KeyK');
    await page.waitForFunction(() => /CASE CLOSED/.test(document.getElementById('padState').textContent));
    await playing('appeal'); await page.waitForTimeout(500); await page.keyboard.press('Enter');
    await playing('select'); await page.keyboard.press('Escape');
    await page.waitForFunction(() => !HOCUS.emu.audio().playing && !HOCUS.emu.audio().src);
    // A real HTML media decoder must be able to play each committed file. This also
    // catches missing paths and unsupported encodes that the silent simulator cannot.
    const cues = Object.values(A.music);
    assert.deepEqual(Object.keys(A.music).sort(),Object.keys(score).sort()); assert(cues.every(Boolean));
    const decoded = await page.evaluate(async cues => {
      const results = [];
      for (const cue of cues) {
        const audio = new Audio('games/final-demand/' + cue);
        audio.volume = 0;
        await audio.play();
        results.push({cue, duration:audio.duration, error:audio.error ? audio.error.code : 0});
        audio.pause(); audio.removeAttribute('src'); audio.load();
      }
      return results;
    },cues);
    decoded.forEach(c => { const cfg=score[c.cue.replace('audio/','').replace('.mp3','')]; assert(Math.abs(c.duration-cfg.bars*4*60/cfg.bpm)<.15 && !c.error,JSON.stringify(c)); });
    assert.deepEqual(errors,[]);
    console.log('audio-check-final-demand: '+cues.length+' cues decoded; title, select, story, arena, setup audition/back navigation, lab opponent change, result/rematch, bonus/skip, appeal/retry/summary/new run, pause, resume, mute and teardown passed');
  } finally { await browser.close(); }
})().catch(e => {console.error(e); process.exitCode=1;});
