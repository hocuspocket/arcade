// Read the actual opponent's file through the public pad while combat stays frozen.
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const SIM = require('./sim-final-demand'), C = require('./sim-common');
const A = require('../games/final-demand/assets');
const out = path.join(__dirname, 'final-demand-preview/pause-rival');
fs.mkdirSync(out, {recursive: true});
let checks = 0, pictures = 0;
const mask = keys => keys.reduce((n, key) => n | (1 << SIM.KEY[key]), 0);
function tick(it, held = [], edges = []) { C.feed(it.input, mask(held) | (mask(edges) << 16)); it.game.update(); }
function wait(it, count, held = []) { for (let i = 0; i < count; i++) tick(it, held); }
function press(it, key) { tick(it, [key], [key]); tick(it); }
function boot(cfg = {}) {
  const save = new Uint8Array(256);
  save[0] = 75; save[1] = 1; save.set([0, 1, 3, 5, 7, 8, 0, 0], 2);
  save[10] = 21; save[12] = 34; save[13] = 1;
  const it = SIM.boot(Object.assign({start: 'fight', p1: 'excel', p2: 'algorithm', seed: 31}, cfg), {text: true, save});
  it.words = []; it.writes = 0;
  const write = it.cap.con.save.write;
  it.cap.con.save.write = b => { it.writes++; write(b); };
  for (const method of ['text', 'textC', 'textR']) {
    const draw = it.cap.con.gfx[method];
    it.cap.con.gfx[method] = (s, x, y, c, scale = 1) => {
      const width = (s.length * 6 - 1) * scale;
      const left = method === 'textC' ? x - (width >> 1) : method === 'textR' ? x - width : x;
      assert(left >= 0 && left + width <= 320 && y >= 0 && y + 7 * scale <= 240, s + ' leaves the display');
      for (const ch of s.toUpperCase()) assert(it.ctx.window.ROM.font.glyphs[ch], 'missing glyph ' + ch);
      it.words.push(s); draw(s, x, y, c, scale);
    };
  }
  return it;
}
function frozen(it) {
  const d = new Int32Array(256); it.cap.digest(d);
  return {combat: Array.from(d.slice(2, 36)), rng: it.emu.rngState(), palette: Array.from(it.palette()), save: Array.from(it.cap.con.save.read())};
}
function shot(it, name) {
  const a = new Int32Array(256), b = new Int32Array(256), before = frozen(it);
  it.cap.digest(a); it.words = []; it.game.draw();
  const pixels = Buffer.from(it.emu.fb()), words = it.words.slice();
  it.words = []; it.game.draw(); it.cap.digest(b);
  assert.deepStrictEqual(a, b); assert.deepStrictEqual(frozen(it), before);
  assert.deepStrictEqual(Buffer.from(it.emu.fb()), pixels); assert.deepStrictEqual(it.words, words);
  C.snapshot(it, path.join(out, name + '.png'), 3); pictures++;
  return words;
}
function check(name, fn) { fn(); checks++; console.log('ok ' + name); }
for (const rival of A.fighters) check(rival.id + ' file and moves preserve the paused match', () => {
  const it = boot({p2: rival.id, stage: rival.stage}); wait(it, 105); press(it, 'start');
  assert(it.cap.stats().paused); assert.equal(it.cap.stats().dossier, 1);
  assert.equal(it.cap.stats().pausedRival, undefined);
  const before = frozen(it);
  if (rival.id === 'excel') shot(it, 'your-moves');
  press(it, 'up'); wait(it, 60, ['up']);
  assert.equal(it.cap.stats().pausedRival, rival.id);
  const moves = shot(it, rival.id + '-moves');
  assert(moves.includes(rival.name)); assert(moves.includes('RIVAL / PAUSED'));
  for (const move of rival.specials) assert(moves.includes(rival.boss ? A.story.fighters[rival.id].counters[move.id] : move.name));
  press(it, 'left'); assert.equal(it.cap.stats().dossier, 0);
  assert(shot(it, rival.id + '-file').includes(A.story.fighters[rival.id].role));
  press(it, 'down'); assert.equal(it.cap.stats().pausedRival, undefined);
  press(it, 'right'); assert.deepStrictEqual(frozen(it), before);
  assert.equal(it.writes, 0); assert.equal(it.cap.stats().save.secret, undefined);
  press(it, 'start'); assert(!it.cap.stats().paused); assert.equal(it.cap.stats().dossier, -1);
  press(it, 'start'); assert(it.cap.stats().paused); assert.equal(it.cap.stats().pausedRival, undefined);
  it.game.destroy();
});
check('entry drains old directions, held inputs stay put and simultaneous directions switch once', () => {
  const it = boot(); wait(it, 105); tick(it, ['start', 'up'], ['start', 'up']); wait(it, 35, ['up']);
  assert(it.cap.stats().paused); assert.equal(it.cap.stats().pausedRival, undefined);
  tick(it); tick(it, ['up', 'down'], ['up', 'down']); wait(it, 20);
  assert.equal(it.cap.stats().pausedRival, 'algorithm');
  shot(it, 'simultaneous-directions'); press(it, 'select');
  assert.equal(it.cap.stats().mode, 2); assert(!it.cap.stats().paused);
  assert.equal(it.cap.stats().pausedRival, undefined); assert.equal(it.writes, 0); it.game.destroy();
});
check('practice retains its lab, own move guide and existing direction controls', () => {
  const it = boot({start: 'practice'}); press(it, 'start'); assert.equal(it.cap.stats().dossier, 2);
  press(it, 'up'); press(it, 'down'); shot(it, 'practice-lab');
  press(it, 'c'); assert.equal(it.cap.stats().dossier, 0); press(it, 'up'); press(it, 'down');
  assert(shot(it, 'practice-own-file').includes(A.fighters[0].name));
  press(it, 'right'); assert.equal(it.cap.stats().dossier, 1); press(it, 'up'); press(it, 'down');
  assert(shot(it, 'practice-own-moves').includes('U/D MOVE / C PAGE'));
  assert.equal(it.cap.stats().pausedRival, undefined); assert.equal(it.writes, 0); it.game.destroy();
});
check('Arcade reads the actual final boss without changing the rung or appeals', () => {
  const it = boot({start: 'ladder', p1: 'audit', rung: 7}); wait(it, 25); press(it, 'start'); wait(it, 105);
  press(it, 'start'); const before = frozen(it), arcade = JSON.stringify(it.cap.stats().arcade);
  press(it, 'up'); assert.equal(it.cap.stats().pausedRival, 'algorithm');
  assert(shot(it, 'arcade-boss-counters').includes('BOSS PATTERNS / L-R'));
  wait(it, 600); assert.deepStrictEqual(frozen(it), before);
  assert.equal(JSON.stringify(it.cap.stats().arcade), arcade); assert.equal(it.cap.stats().rung, 7);
  assert.equal(it.writes, 0); it.game.destroy();
});
check('the optional witness remains the actual rival and reading awards no discovery', () => {
  const it = boot({start: 'secret', p1: 'audit'}); wait(it, 32); press(it, 'a'); wait(it, 25); press(it, 'start');
  wait(it, 105); press(it, 'start'); const before = frozen(it); press(it, 'down');
  assert.equal(it.cap.stats().pausedRival, 'redacted'); shot(it, 'witness-file');
  wait(it, 120); assert.deepStrictEqual(frozen(it), before); assert.equal(it.writes, 0); it.game.destroy();
});
fs.writeFileSync(path.join(out, 'focused-validation.json'), JSON.stringify({checks, pictures, rivals: A.fighters.length}, null, 2) + '\n');
console.log('pause-rival-check-final-demand: ' + checks + ' checks, ' + A.fighters.length + ' actual rivals and ' + pictures + ' pure screens passed');
