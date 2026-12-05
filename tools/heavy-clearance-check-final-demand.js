// Shell's descending pincer must miss a rival who has cleared the striking limb.
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const SIM = require('./sim-final-demand'), C = require('./sim-common');
const root = path.resolve(__dirname, '..'), rel = 'games/final-demand/game.js';
const raw = fs.readFileSync(path.join(root, rel), 'utf8');
const source = raw.replace('update: update, draw: draw,',
  'update: update, draw: draw,__clearance:{fighters:function(){return P;},ai:aiPad,player:playerPad,train:TRAIN},');
assert.notEqual(source, raw);

function checkClearance(sources = {}) {
  const rows = [];
  for (const delay of [2, 20]) for (const slot of [0, 1]) for (const face of [1, -1]) {
    const it = SIM.boot({start:'practice', p1:slot?'excel':'shell', p2:slot?'shell':'excel', stage:'abyss', seed:31},
      {text:true, sources:{...sources, [rel]:source}});
    try {
      const q = it.game.__clearance, a = q.fighters()[slot], d = q.fighters()[1-slot];
      q.train.display = 0; a.pad = q.player(); d.pad = q.ai(-1);
      a.x = (face > 0 ? 180 : 300) * 256; d.x = a.x + face * 60 * 256;
      a.face = face; d.face = -face;
      const tick = attack => {
        C.feed(it.input, attack ? (1 << SIM.KEY.d) | ((1 << SIM.KEY.d) << 16) : 0);
        it.game.update();
      };
      for (let i = 0; i < 12; i++) tick(false);
      d.pad.holdDir=8; tick(false); d.pad.holdDir=0;
      assert.equal(d.s, 3, 'the rival starts an actual jump');
      const hp = d.hp; let active = 0, airborne = false;
      for (let t = 0; t < delay + 50; t++) {
        tick(t === delay);
        if (a.s === 6 && a.si === 1) { active++; airborne ||= d.s === 4; }
      }
      assert.equal(active, 5, 'the whole heavy active window ran');
      assert(airborne, 'the rival crosses the active window in the air');
      assert.equal(hp - d.hp, 0, `jump clearance: delay ${delay}, slot ${slot}, face ${face}`);
      assert.equal(it.cap.stats().hits, 0);
      rows.push({delay, slot, face, active, damage:0});
    } finally { it.game.destroy(); }
  }
  return rows;
}

if (require.main === module) {
  const rows = checkClearance();
  const out = path.join(__dirname, 'final-demand-preview/heavy-roster');
  fs.mkdirSync(out, {recursive:true});
  fs.writeFileSync(path.join(out, 'air-clearance-validation.json'), JSON.stringify({checks:rows.length, rows}, null, 2) + '\n');
  console.log('heavy-clearance-check-final-demand: ' + rows.length + ' jump clearances passed');
}
module.exports = {checkClearance};
