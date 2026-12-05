// Deterministic screen tour with the real cartridge, shim, font and painted banks.
// Writes tools/tour-tk-*.png; asserts that new screen copy fits and every glyph exists.
// Browser loading/audio/touch are checked separately by smoke/mobile checks.
"use strict";
const assert = require('assert');
const path = require('path');
const SIM = require('./sim-final-demand');
const C = require('./sim-common');
const A = require('../games/final-demand/assets');
const K = SIM.KEY;
let pictures = 0;
function press(it, key) { SIM.run(it, 1, [(1 << K[key]) << 16]); }
function wait(it, n) { SIM.run(it, n || 32, []); }
function boot(cfg) {
  const it = SIM.boot(cfg, {text: true}), g = it.cap.con.gfx;
  const glyphs = it.ctx.window.ROM.font.glyphs;
  for (const method of ['text', 'textC', 'textR']) {
    const original = g[method];
    g[method] = function (s, x, y, colour, scale) {
      const sc = scale || 1, width = (s.length * 6 - 1) * sc;
      const left = method === 'textC' ? x - (width >> 1) : method === 'textR' ? x - width : x;
      assert(left >= 0 && left + width <= 320 && y >= 0 && y + 7 * sc <= 240,
        method + ' overflows: ' + JSON.stringify(s) + ' at ' + [left, y, width]);
      for (const ch of s.toUpperCase()) assert(glyphs[ch], 'Missing glyph ' + JSON.stringify(ch) + ' in ' + s);
      original(s, x, y, colour, scale);
    };
  }
  return it;
}
function shot(it, label) {
  it.game.draw();
  C.snapshot(it, path.join(__dirname, 'tour-tk-' + label + '.png'), 3); pictures++;
}
function campaignPanel(it, scene) {
  const b = require('../games/final-demand/banks/scene-' + scene);
  assert.deepEqual(Array.from(it.palette().slice(A.bands.stage * 3)), Array.from(b.pal), 'the page loads its own palette');
  it.game.draw();
  assert.deepEqual(Array.from(it.emu.fb().slice(16 * 320, 160 * 320)), Array.from(b.surface.data), 'the whole painting remains unobscured');
  // Drawing may be repeated, skipped, or photographed without advancing a card.
  const before = new Int32Array(256), after = new Int32Array(256);
  it.cap.digest(before); const rng = it.emu.rngState();
  it.game.draw(); it.game.draw(); it.cap.digest(after);
  assert.deepEqual(after, before); assert.equal(it.emu.rngState(), rng);
}
const select = boot({start:'select'});
for (const f of A.fighters.filter(f => f.playable)) {
  wait(select); shot(select, 'select-' + f.id);
  press(select,'c'); assert.equal(select.cap.stats().dossier,0);
  shot(select, 'file-' + f.id);
  press(select,'right'); shot(select, 'moves-' + f.id);
  press(select,'b'); assert.equal(select.cap.stats().dossier,-1);
  press(select,'right');
  const story = boot({start:'story',p1:f.id});
  for (let i=0;i<3;i++) { wait(story); if (i < 2) campaignPanel(story, A.story.prologue[i].scene); shot(story, 'story-' + f.id + '-' + i); press(story,'a'); }
  assert.equal(story.cap.stats().mode,3,"the final story page reaches the rivalry card");
  const ending = boot({start:'ending',p1:f.id});
  for (let i=0;i<2;i++) { wait(ending); campaignPanel(ending, A.story.fighters[f.id].endingScenes[i]); shot(ending, 'ending-' + f.id + '-' + i); press(ending,'a'); }
  assert.equal(ending.cap.stats().mode,0,'the ending returns to title');
}
// Boss arenas: introductory silhouettes and active combat.
for (const id of ["vat", "algorithm"]) {
  const fight = boot({start:"fight",p1:"excel",p2:id,auto:"1",seed:"21"});
  wait(fight,30); shot(fight,"boss-" + id + "-intro");
  wait(fight,150); shot(fight,"boss-" + id + "-combat");
  // Real pad inputs reach each new attack silhouette at the native game scale.
  const practice = boot({start:"practice",p1:id,p2:"excel",stage:id === "vat" ? "vat" : "core"});
  wait(practice,110);
  function action(held, key, ticks, frame) {
    const mask = held.reduce((v,k) => v | (1 << K[k]),0), tape = Array(ticks).fill(mask);
    if (key) tape[0] |= (1 << K[key]) << 16;
    SIM.run(practice,ticks,tape);
    const digest = new Int32Array(256); practice.cap.digest(digest);
    assert.equal(A.frames[digest[18]],frame,id + " input reaches " + frame);
    shot(practice,"boss-" + id + "-" + frame);
  }
  action(["down"],"b",5,"lowkick"); wait(practice,40);
  action(["down","left"],"b",7,"sweep"); wait(practice,40);
  action([],"d",8,"heavywind"); wait(practice,70);
  action(["up"],"up",8,"jumpup");
  action([],"b",1,"jumpkick");
}
const flow = boot({start:'title'});
for (let rung=0;rung<A.ladder.rungs.length;rung++) {
  const it=boot({start:'laddercard',p1:'excel',rung:String(rung),seed:'31'});
  wait(it,36); assert.equal(it.cap.stats().mode,5); shot(it,'ladder-'+rung);
  assert.deepEqual(Array.from(it.palette().slice(A.bands.stage*3)),Array.from(A.portraitPal),'ladder uses the shared portrait palette');
  press(it,'a'); assert.equal(it.cap.stats().mode,3,'the ladder advances to the actual rivalry');
  const rivalryPalette=Array.from(it.palette().slice(A.bands.stage*3));
  wait(it,32); press(it,'a'); const s=it.cap.stats(); assert.equal(s.mode,4,'the rivalry starts the next fight');
  if(A.ladder.rungs[rung].boss) assert.equal(s.p2,A.ladder.rungs[rung].boss);
  const arena=require('../games/final-demand/banks/stage-'+A.fighters.find(f=>f.id===s.p2).stage);
  assert.deepEqual(rivalryPalette,Array.from(arena.pal),'rivalry restores its arena palette');
}
wait(flow); press(flow,'start'); press(flow,'a'); press(flow,'a');
assert.equal(flow.cap.stats().mode,9,'arcade starts with story');
wait(flow); press(flow,'start'); assert.equal(flow.cap.stats().mode,3,'Start skips story');
wait(flow); shot(flow,'rivalry'); wait(flow,150); shot(flow,'rivalry-answer');
press(flow,'a'); wait(flow,110); shot(flow,'fight');
press(flow,'start'); assert(flow.cap.stats().paused); shot(flow,'pause');
const before = Array.from(flow.cap.stats().hp);
const digest = new Int32Array(256); flow.cap.digest(digest); const frozen = Array.from(digest.slice(2,36));
wait(flow,120); flow.cap.digest(digest);
assert.deepEqual(Array.from(digest.slice(2,36)),frozen,"pause holds the round clock and both fighters");
assert.deepEqual(Array.from(flow.cap.stats().hp),before,'pause holds health');
press(flow,'left'); shot(flow,'pause-file');
press(flow,'start'); assert(!flow.cap.stats().paused);
press(flow,'start'); press(flow,'select'); assert.equal(flow.cap.stats().mode,2,'pause can return to selection');
console.log('tour-final-demand: ' + pictures + ' screens captured; text bounds, glyphs, story, dossier and pause flow passed');
