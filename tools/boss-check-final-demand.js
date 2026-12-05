// Complete matches against both painted bosses, every playable character and four seeds.
// Gates on terminating fights, contact, and at least one win for each side across the sample.
"use strict";
const assert = require('assert');
const SIM = require('./sim-final-demand');
const A = require('../games/final-demand/assets');
let matches=0,rounds=0,timeouts=0;
for(const boss of A.fighters.filter(f=>f.boss)) {
  let wins=0,total=0;
  for(const f of A.fighters.filter(f=>f.playable)) {
    let playerWins=0;
    for(const seed of [21,22,23,24]) {
      const result=SIM.match({p1:f.id,p2:boss.id,seed:String(seed),level:boss.id==='vat'?'6':'7'}, {limit:40000});
      assert(result.done,f.id+' vs '+boss.id+' seed '+seed+' did not end');
      assert(result.stats.hits>10,'not enough contact in '+f.id+' vs '+boss.id);
      if(result.stats.lastWinner===0) playerWins++; else wins++;
      matches++;total++;rounds+=result.stats.rounds;timeouts+=result.stats.timeouts;
    }
    console.log(f.id+' vs '+boss.id+': player wins '+playerWins+'/4');
  }
  assert(wins > 0 && wins < total, boss.id + ': the sample needs wins on both sides');
  console.log(boss.id+': boss wins '+wins+'/'+total);
}
assert(timeouts*4<=rounds,'more than a quarter of boss rounds timed out');
console.log('boss-check-final-demand: '+matches+' matches completed; '+timeouts+'/'+rounds+' rounds timed out');
