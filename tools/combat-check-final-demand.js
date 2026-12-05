// Edge cases at the real hit resolver. The VM-only probe exposes the closure;
// neither the production cartridge nor the console API gains testing methods.
"use strict";
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const SIM = require('./sim-final-demand');
const A = require('../games/final-demand/assets');
const sourcePath = 'games/final-demand/game.js';
const original = fs.readFileSync(path.join(__dirname,'..',sourcePath),'utf8');
const marker = 'update: update, draw: draw,';
assert.equal(original.split(marker).length,2,'one return object to instrument');
const source = original.replace(marker, marker + '\n__probe: {fighters: function () { return P; }, land: land, strike: strike, hits: hits, startMove: startMove, hittable: hittable, startRound: startRound, endRound: endRound, tryThrow: tryThrow, throwTick: throwTick, spawnShot: spawnShot, updateShots: updateShots, shots: function () { return SHOTS; }, effects: function () { return FXL; }, fight: FT, state: S},');
function setup(p1,p2,text) {
  const it = SIM.boot({start:'fight',p1:p1 || 'excel',p2:p2 || 'bailiff'}, {text:!!text,sources:{[sourcePath]:source}});
  SIM.run(it,101,[]);
  const probe=it.game.__probe, [a,d]=probe.fighters();
  // Both participants begin neutral; the AI cannot act while the hit is resolved.
  d.s=0; d.y=0; d.hp=1000; d.maxHp=1000; a.s=0; a.wins=0;
  const move=Object.assign({},a.d.moves.jab,{dmg:100,chip:15});
  return {it,probe,a,d,move};
}
let checks=0;
function check(name,fn){fn(); checks++; console.log('ok '+name);}
check('boss body recoils keep grounded follow-ups reachable in both facings',()=>{
  for (const boss of ['vat','algorithm']) for (const player of A.fighters.filter(f=>f.playable)) {
    const {probe,a,d,move}=setup(player.id,boss);
    probe.land(d,a,Object.assign({},move,{zone:1,push:0}),240,130,false,false);
    assert.equal(A.frames[d.frame],'hitbody','a mid hit selects the body recoil');
    const body=d.frame, high=A.frames.indexOf('hithigh');
    assert.notDeepEqual(d.b.frames[body].data,d.b.frames[high].data,'body and face impacts have different art');
    for (const face of [1,-1]) for (const name of ['jab','cross','frontkick','lowpunch','lowkick','roundhouse','heavy','uppercut']) {
      const mv=a.d.moves[name], active=mv.seq.findIndex((v,i)=>i%3===2&&v===1), contacts=[];
      for (const frame of [high,body]) {
        a.x=200*256; d.x=(200+(a.d.width+d.d.width+4)*face)*256;
        a.face=face; d.face=-face; a.y=d.y=a.vy=d.vy=0;
        d.hp=d.maxHp; a.combo=d.combo=0; a.wins=d.wins=0;
        d.s=9; d.stun=30; d.frame=frame; d.an=null; d.crouching=false;
        d.invul=d.vanish=d.armor=d.counter=0; probe.fight.phase=1;
        probe.startMove(a,mv,null); a.si=(active-2)/3; a.sk=0; a.frame=mv.seq[active-2];
        const hp=d.hp; probe.hits(); contacts.push(d.hp<hp);
      }
      assert.equal(contacts[1],contacts[0],player.id+' '+name+' vs '+boss+' facing '+face+' keeps its follow-up contact');
    }
  }
});
check('armour absorbs one melee hit, halves damage and preserves the attack',()=>{
  const {it,probe,a,d,move}=setup(); d.armor=2; d.s=6;
  probe.land(d,a,move,240,130,false,false);
  assert.equal(d.hp,950); assert.equal(d.armor,1); assert.equal(d.s,6);
  assert.equal(d.perfect,false); assert.equal(d.combo,0); assert.equal(d.impact,'ARMOUR');
  assert.equal(a.impact,'FIRST STRIKE'); assert.equal(it.cap.stats().hits,1);
});
check('a projectile bypasses melee armour',()=>{
  const {probe,a,d,move}=setup(); d.armor=2;
  probe.land(d,a,move,240,130,true,false);
  assert.equal(d.hp,900); assert.equal(d.armor,0); assert.equal(d.s,9);
});
check('fatal armoured damage knocks out once without adding a phantom combo',()=>{
  const {it,probe,a,d,move}=setup(); d.armor=1; d.hp=30;
  probe.land(d,a,move,240,130,false,false);
  assert.equal(d.hp,0); assert.equal(d.s,10); assert.equal(d.combo,0);
  assert.equal(it.cap.stats().hits,1); assert.equal(d.koFall,true);
});
check('a deciding armoured hit enters SETTLE UP',()=>{
  const {probe,a,d,move}=setup(); d.armor=1; d.hp=30; a.wins=1;
  probe.land(d,a,move,240,130,false,false);
  assert.equal(d.hp,0); assert.equal(a.wins,2); assert.equal(probe.fight.phase,4);
});
check('practice replenishes a fatal armoured hit',()=>{
  const {probe,a,d,move}=setup(); probe.state.kind=2; d.armor=1; d.hp=30;
  probe.land(d,a,move,240,130,false,false);
  assert.equal(d.hp,d.maxHp); assert.equal(probe.fight.phase,1);
});
check('developer invulnerability applies to armoured hits too',()=>{
  const {probe,a,d,move}=setup(); probe.state.god=true; a.armor=1;
  probe.land(a,d,move,240,130,false,false);
  assert.equal(a.hp,a.maxHp); assert.equal(a.perfect,true);
});
check('chip damage invalidates a clean audit but cannot finish the round',()=>{
  const {probe,a,d,move}=setup(); d.s=7; d.pad.holdBlock=1; d.face=-1; d.hp=8;
  probe.strike(a,d,move,240,130,false);
  assert.equal(d.hp,1); assert.equal(d.perfect,false); assert.equal(probe.fight.phase,1);
});
check('startup interruption and recovery punishment are distinguished',()=>{
  let {probe,a,d,move}=setup(); d.s=6; d.seq=d.d.moves.heavy.seq; d.si=0;
  probe.land(d,a,move,240,130,false,false); assert.equal(a.impact,'COUNTER HIT');
  ({probe,a,d,move}=setup()); d.s=6; d.seq=d.d.moves.heavy.seq; d.si=2;
  probe.land(d,a,move,240,130,false,false); assert.equal(a.impact,'PUNISH');
});
check('combo damage counts scaled health loss rather than overkill',()=>{
  const {probe,a,d,move}=setup(); d.hp=100;
  probe.land(d,a,Object.assign({},move,{dmg:40}),240,130,false,false);
  probe.land(d,a,move,240,130,false,false);
  assert.equal(a.comboDamage,100); assert.equal(a.comboShow,2);
});
check('new round clears impact, combo and first-strike presentation',()=>{
  const {probe,a,d,move}=setup(); probe.land(d,a,move,240,130,false,false);
  probe.startRound(); assert.equal(a.impactT,0); assert.equal(a.comboDamage,0);
  assert.equal(a.comboShow,0); assert.equal(probe.fight.firstHit,-1);
});
check('a throw finishing SETTLE UP releases its sequence safely',()=>{
  const {it,probe,a,d}=setup(); d.hp=0; d.s=15; a.wins=2; probe.fight.phase=4; probe.fight.winner=0;
  d.x=a.x+20*256; assert(probe.tryThrow(a,d,60,180));
  for(let i=0;i<40 && a.si<2;i++) probe.throwTick(a);
  probe.endRound(0); assert.equal(a.s,0); assert.equal(a.partner,null);
  SIM.run(it,40,[]); assert.equal(probe.fight.phase,3);
});
check('deadline releases a captive without adding post-round throw damage',()=>{
  const {it,probe,a,d}=setup(); d.x=a.x+20*256; assert(probe.tryThrow(a,d,60,180));
  const hp=d.hp; probe.fight.winner=0; probe.endRound(1);
  assert.notEqual(d.s,13); assert.equal(a.partner,null);
  SIM.run(it,35,[]); assert.equal(d.hp,hp);
});
check('a practice throw replenishes the dummy and records health actually lost',()=>{
  const {probe,a,d}=setup(); probe.state.kind=2; d.hp=40; d.x=a.x+20*256;
  assert(probe.tryThrow(a,d,60,180));
  for(let i=0;i<40 && a.si<2;i++) probe.throwTick(a);
  assert.equal(d.hp,d.maxHp); assert.equal(d.koFall,false);
  assert.equal(d.perfect,false); assert.equal(a.comboDamage,40); assert.equal(a.impact,'FIRST STRIKE');
});
check('every captive changes from seized to hoisted on the thrower lift, then takes damage once',()=>{
  const C=require('./sim-common'), out=path.join(__dirname,'final-demand-preview','throws');
  fs.mkdirSync(out,{recursive:true});
  const pairs=A.fighters.map((f,i)=>[A.fighters[(i+1)%A.fighters.length].id,f.id]).concat([['vat','vat'],['algorithm','algorithm']]);
  for (const pair of pairs) for (const face of [1,-1]) {
    const {it,probe,a,d}=setup(pair[0],pair[1],true);
    d.pad.ai.idle=true; d.pad.ai.plan=[]; d.pad.ai.fx=d.pad.ai.fy=0;
    SIM.run(it,12,[]); // Let the opening banner clear before the pose captures.
    d.hp=d.maxHp=d.shownHp=d.d.health;
    a.x=(face>0?180:300)*256; d.x=a.x+face*(a.d.width+d.d.width+2)*256;
    a.face=face; d.face=-face; a.y=d.y=a.vy=d.vy=0;
    d.invul=d.throwInvul=d.vanish=0;
    const hp=d.hp, prefix=pair.join('-')+'-'+face;
    function shot(label) {
      const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState();
      it.cap.digest(before); it.game.draw(); it.game.draw(); it.cap.digest(after);
      assert.deepEqual(after,before); assert.equal(it.emu.rngState(),rng);
      C.snapshot(it,path.join(out,prefix+'-'+label+'.png'),3);
    }
    SIM.run(it,1,[(1<<SIM.KEY[face>0?'right':'left'])|((1<<SIM.KEY.d)<<16)]);
    assert.equal(a.s,14); assert.equal(d.s,13); assert.equal(A.frames[d.frame],'thrown1');
    assert.equal(d.hp,hp); shot('grab');
    for(let n=0;a.si===0&&n<30;n++) SIM.run(it,1,[]);
    assert.equal(a.si,1); assert.equal(d.s,13); assert.equal(A.frames[d.frame],'thrown2');
    assert(d.y>0); assert.equal(d.hp,hp); shot('lift');
    for(let n=0;d.s===13&&n<30;n++) SIM.run(it,1,[]);
    assert.equal(d.s,10); assert.equal(hp-d.hp,a.d.moves.throw.dmg);
    assert.equal(d.combo,1); assert.equal(it.cap.stats().throws,1); shot('release');
    SIM.run(it,7,[]); assert.equal(hp-d.hp,a.d.moves.throw.dmg); it.game.destroy();
  }
});
check('normal grabs reach wide bodies, miss beyond reach, and respect recovery invulnerability',()=>{
  for (const pair of [['vat','excel'],['excel','vat'],['algorithm','excel'],['excel','algorithm'],['bailiff','bailiff'],['audit','hodl']]) {
    const {probe,a,d}=setup(...pair), range=a.d.moves.throw.throwRange;
    const reach=Math.max(range,a.d.width+d.d.width+4);
    d.x=a.x+(reach+1)*256; assert(!probe.tryThrow(a,d,range,130),'one pixel outside the grab misses');
    d.x=a.x+reach*256; d.throwInvul=1;
    assert(!probe.tryThrow(a,d,range,130),'size does not bypass throw protection');
    d.throwInvul=0; assert(probe.tryThrow(a,d,range,130),pair.join(' vs ')+' can grab at the edge');
  }
});
check('a hit interrupts the Algorithm teleport tell without a delayed disappearance',()=>{
  const {it,probe,a,d,move}=setup('excel','algorithm'), sp=d.d.specials.find(s=>s.id==='relocate');
  probe.startMove(d,sp,sp); assert.equal(d.vanish,0); assert.equal(d.invul,0); assert(probe.hittable(d));
  const x=d.x;
  probe.land(d,a,Object.assign({},move,{push:0}),240,130,false,false);
  assert.equal(a.impact,'COUNTER HIT'); assert.equal(d.hp,900); assert.equal(d.special,null);
  SIM.run(it,16,[]); assert.equal(d.vanish,0); assert.equal(d.x,x);
});
check('VAT command-grab startup can be interrupted before anyone is held',()=>{
  const {it,probe,a,d,move}=setup('excel','vat'), sp=d.d.specials.find(s=>s.id==='reverse');
  d.x=a.x+64*256; d.face=-1; probe.startMove(d,sp,sp);
  assert.equal(it.cap.stats().throws,0); assert.equal(a.s,0); assert.equal(d.s,6);
  probe.land(d,a,Object.assign({},move,{push:0}),240,130,false,false);
  assert.equal(a.impact,'COUNTER HIT'); assert.equal(d.special,null);
  SIM.run(it,16,[]); assert.equal(it.cap.stats().throws,0); assert.notEqual(a.s,13);
});
check('a real jump escapes VAT command-grab startup at contact range',()=>{
  const {it,probe,a,d}=setup('excel','vat'), sp=d.d.specials.find(s=>s.id==='reverse');
  d.x=a.x+64*256; d.face=-1; probe.startMove(d,sp,sp);
  const up=1<<SIM.KEY.up, tape=Array(12).fill(up);tape[0]|=up<<16;
  SIM.run(it,12,tape); assert(a.y>0); assert.equal(a.hp,a.maxHp); assert.equal(it.cap.stats().throws,0);
});
check('Algorithm turning kicks can be interrupted and punished after a block in both facings',()=>{
  for(const face of [-1,1]) for(const interrupt of [false,true]) {
    const {it,probe,a,d}=setup('excel','algorithm');
    a.x=240*256;a.face=face;d.x=a.x+face*(a.d.width+d.d.width)*256;d.face=-face;
    d.pad.ai.idle=true;d.pad.ai.plan=[];d.pad.ai.buf.fill(0);
    const hp=d.hp,c=1<<SIM.KEY.c,jab=(1<<SIM.KEY.a)<<16;
    probe.startMove(d,d.d.moves.roundhouse,null);
    if(interrupt) {
      SIM.run(it,10,[]);assert.equal(d.si,0);assert.equal(a.hp,a.maxHp);
    } else {
      for(let t=0;t<60 && d.si<2;t++)SIM.run(it,1,[c]);
      assert.equal(d.si,2);assert.equal(it.cap.stats().blocks,1);assert.equal(a.hp,a.maxHp);
      for(let t=0;t<20 && a.s===8;t++)SIM.run(it,1,[c]);
      assert.equal(d.s,6,'the kick is still recovering when guard stun ends');
    }
    SIM.run(it,1,[jab]);SIM.run(it,4,[]);
    assert.equal(a.hp,a.maxHp);assert(d.hp<hp);assert.equal(d.s,9);
    assert.equal(a.impact,interrupt?'COUNTER HIT':'PUNISH');it.game.destroy();
  }
});
check('Algorithm uppercuts can be interrupted and punished after a close block in both facings',()=>{
  for(const face of [-1,1]) for(const interrupt of [false,true]) {
    const {it,probe,a,d}=setup('excel','algorithm');
    a.x=240*256;a.face=face;d.x=a.x+face*(a.d.width+d.d.width)*256;d.face=-face;
    d.pad.ai.idle=true;d.pad.ai.plan=[];d.pad.ai.buf.fill(0);
    const hp=d.hp,c=1<<SIM.KEY.c,jab=(1<<SIM.KEY.a)<<16;
    probe.startMove(d,d.d.moves.uppercut,null);
    if(interrupt) {
      SIM.run(it,4,[]);assert.equal(d.si,0);assert.equal(a.hp,a.maxHp);
    } else {
      for(let t=0;t<50 && d.si<2;t++)SIM.run(it,1,[c]);
      assert.equal(d.si,2);assert.equal(it.cap.stats().blocks,1);assert.equal(a.hp,a.maxHp);
      for(let t=0;t<25 && a.s===8;t++)SIM.run(it,1,[c]);
      assert.equal(d.s,6,'the uppercut is still recovering when guard stun ends');
    }
    SIM.run(it,1,[jab]);SIM.run(it,4,[]);
    assert.equal(a.hp,a.maxHp);assert(d.hp<hp);assert.equal(d.s,9);
    assert.equal(a.impact,interrupt?'COUNTER HIT':'PUNISH');it.game.destroy();
  }
});
check('both bosses show separate uppercut startup, contact and recovery poses in both facings',()=>{
  const C=require('./sim-common'),out=path.join(__dirname,'final-demand-preview','uppercuts');fs.mkdirSync(out,{recursive:true});
  for(const id of ['vat','algorithm'])for(const face of [-1,1]){
    const it=SIM.boot({start:'practice',p1:id,p2:'excel',stage:id==='vat'?'vat':'core'},{text:true,sources:{[sourcePath]:source}});
    SIM.run(it,110,[]);const [a,d]=it.game.__probe.fighters();
    a.x=(240-face*75)*256;d.x=(240+face*75)*256;a.face=face;d.face=-face;
    const capture=name=>{
      const before=new Int32Array(256),after=new Int32Array(256),rng=it.emu.rngState();it.cap.digest(before);it.game.draw();it.game.draw();it.cap.digest(after);
      assert.deepEqual(after,before);assert.equal(it.emu.rngState(),rng);C.snapshot(it,path.join(out,id+'-'+face+'-'+name+'.png'),3);
    };
    SIM.run(it,1,[(1<<SIM.KEY.down)|((1<<SIM.KEY.d)<<16)]);assert.equal(A.frames[a.frame],'coil');capture('windup');
    for(let t=0;t<30 && a.si===0;t++)SIM.run(it,1,[]);assert.equal(A.frames[a.frame],'uppercut');capture('contact');
    for(let t=0;t<12 && a.si===1;t++)SIM.run(it,1,[]);assert.equal(A.frames[a.frame],'uppertop');capture('recovery');
    assert.notDeepEqual(a.b.frames[a.frame].data,a.b.frames[A.frames.indexOf('uppercut')].data);
    SIM.run(it,1,[(1<<SIM.KEY.start)<<16]);const frozen=[a.s,a.si,a.sk,a.frame];SIM.run(it,90,[]);
    assert.deepEqual([a.s,a.si,a.sk,a.frame],frozen);assert(it.cap.stats().paused);
    SIM.run(it,1,[(1<<SIM.KEY.start)<<16]);SIM.run(it,40,[]);assert.equal(a.s,0);assert.equal(it.cap.stats().hits,0);
    assert.equal(a.hp,a.maxHp);assert.equal(d.hp,d.maxHp);it.game.destroy();
  }
});
check('VAT crosses can be interrupted and punished after standing guard in both facings',()=>{
  for(const face of [-1,1]) for(const interrupt of [false,true]) {
    const {it,probe,a,d}=setup('excel','vat');
    a.x=240*256;a.face=face;d.x=a.x+face*(a.d.width+d.d.width)*256;d.face=-face;
    d.pad.ai.idle=true;d.pad.ai.plan=[];d.pad.ai.buf.fill(0);
    const hp=d.hp,c=1<<SIM.KEY.c,jab=(1<<SIM.KEY.a)<<16;
    probe.startMove(d,d.d.moves.cross,null);
    if(interrupt) {
      SIM.run(it,3,[]);assert.equal(d.si,0);assert.equal(a.hp,a.maxHp);
    } else {
      for(let t=0;t<45 && d.si<2;t++)SIM.run(it,1,[c]);
      assert.equal(d.si,2);assert.equal(it.cap.stats().blocks,1);assert.equal(a.hp,a.maxHp);
      for(let t=0;t<20 && a.s===8;t++)SIM.run(it,1,[c]);
      assert.equal(d.s,6,'VAT is still recovering when guard stun ends');
    }
    SIM.run(it,1,[jab]);SIM.run(it,4,[]);
    assert.equal(a.hp,a.maxHp);assert(d.hp<hp);assert.equal(d.s,9);
    assert.equal(a.impact,interrupt?'COUNTER HIT':'PUNISH');it.game.destroy();
  }
});
check('failed command grabs cannot strike airborne or throw-protected opponents',()=>{
  for(const id of ['vat','bailiff']) for(const airborne of [false,true]) {
    const {it,probe,a,d}=setup('excel',id), sp=d.d.specials.find(s=>s.kind===6);
    d.x=a.x+60*256; d.face=-1;
    if(airborne) { a.s=4; a.y=1; a.vy=a.d.jumpV; }
    else a.throwInvul=30;
    probe.startMove(d,sp,sp); SIM.run(it,12,[]);
    assert.equal(a.hp,a.maxHp,id+' missed grab deals no strike damage');
    assert.equal(it.cap.stats().hits,0); assert.equal(it.cap.stats().throws,0);
  }
});
const PROJECTILES=[['vat','added',100,106],['algorithm','stream',80,106],['algorithm','storm',72,8]];
check('boss shots launch at their painted hands in either facing without hitting a distant opponent',()=>{
  for(const [id,move,x,y] of PROJECTILES) for(const face of [-1,1]) {
    const {it,probe,a,d}=setup(id,'excel'), sp=a.d.specials.find(s=>s.id===move);
    a.x=240*256; a.face=face; d.x=a.x+face*200*256; d.face=-face;
    probe.spawnShot(a,sp);
    assert.equal(probe.shots()[0].x,a.x+face*x*256); assert.equal(probe.shots()[0].y,y);
    probe.updateShots(); assert.equal(d.hp,d.maxHp); assert.equal(it.cap.stats().hits,0);
    assert.equal(probe.shots().length,1);
  }
});
check('an extended projectile launch hits at contact and in either corner exactly once',()=>{
  for(const [id,move] of PROJECTILES) for(const face of [-1,1]) for(const corner of [false,true]) {
    const {it,probe,a,d}=setup(id,'excel'), sp=a.d.specials.find(s=>s.id===move);
    a.x=(corner?(face>0?392:88):240)*256; a.face=face; d.x=a.x+face*64*256; d.face=-face;
    probe.spawnShot(a,sp); probe.updateShots();
    assert.equal(d.hp,d.maxHp-sp.dmg); assert.equal(probe.shots().length,0);
    probe.updateShots(); assert.equal(it.cap.stats().hits,1);
  }
});
check('the projectile launch span respects crouching, guard and invulnerability',()=>{
  for(const [id,move] of PROJECTILES) for(const face of [-1,1]) for(const defence of ['crouch','guard','invulnerable']) {
    const {it,probe,a,d}=setup(id,'excel'), sp=a.d.specials.find(s=>s.id===move);
    a.x=240*256; a.face=face; d.x=a.x+face*64*256; d.face=-face;
    if(defence==='crouch') { d.s=2; d.crouching=true; d.frame=A.frames.indexOf('crouch'); }
    if(defence==='guard') { d.s=7; d.pad.holdBlock=1; d.crouching=!!sp.low; }
    if(defence==='invulnerable') d.invul=30;
    probe.spawnShot(a,sp); probe.updateShots();
    const hit=sp.low && defence==='crouch';
    assert.equal(it.cap.stats().hits,hit?1:0); assert.equal(it.cap.stats().blocks,defence==='guard'?1:0);
    assert.equal(d.hp,d.maxHp-(defence==='guard'?sp.chip:hit?sp.dmg:0));
  }
});
check('projectile bursts keep the travelling direction and owner palette after the caster turns',()=>{
  for(const [id,move] of PROJECTILES) for(const slot of [0,1]) for(const face of [-1,1]) {
    const {it,probe}=setup(slot?'excel':id,slot?id:'excel'), a=probe.fighters()[slot], d=probe.fighters()[1-slot];
    const sp=a.d.specials.find(s=>s.id===move);
    a.s=0;d.s=0;a.x=240*256;a.face=face;d.x=a.x+face*100*256;d.face=-face;
    probe.spawnShot(a,sp);a.face=-face;
    for(let i=0;i<30 && probe.shots().length;i++) probe.updateShots();
    const burst=probe.effects().find(e=>e.k===3);
    assert(burst);assert.equal(burst.face,face);assert.equal(burst.o,slot);assert.equal(burst.art,sp.shotArt);
    const g=it.cap.con.gfx,blit=g.blit;let painted=0;
    g.blit=function(spr,x,y,flip,map) {
      if(a.b.shots[sp.shotArt].burst.includes(spr)) {painted++;assert.equal(!!flip,face<0);assert.equal(map[1],slot?A.bands.p2:A.bands.p1);}
      blit(spr,x,y,flip,map);
    };
    it.game.draw();assert.equal(painted,1);
  }
});
check('projectile guard and push follow the incoming shot after its caster crosses sides',()=>{
  for(const slot of [0,1]) {
    const {it,probe}=setup(slot?'excel':'algorithm',slot?'algorithm':'excel');
    for(const face of [-1,1]) for(const low of [false,true]) for(const guard of ['front','back','high']) {
      if(!low && guard==='high') continue;
      probe.startRound();probe.fight.phase=1;
      const a=probe.fighters()[slot],d=probe.fighters()[1-slot],sp=a.d.specials[low?1:0];
      a.x=(240-face*140)*256;a.face=face;d.x=240*256;d.face=guard==='back'?face:-face;
      d.s=7;d.pad.holdBlock=1;d.crouching=low && guard!=='high';d.pushV=0;
      const hp=d.hp,hits=it.cap.stats().hits,blocks=it.cap.stats().blocks;
      probe.spawnShot(a,sp);a.x=(240+face*160)*256;a.face=-face;
      for(let t=0;t<60 && probe.shots().length;t++)probe.updateShots();
      const blocked=guard==='front';
      assert.equal(d.hp,hp-(blocked?sp.chip:sp.dmg),guard+' reads the projectile side and height');
      assert.equal(it.cap.stats().blocks,blocks+(blocked?1:0));assert.equal(it.cap.stats().hits,hits+(blocked?0:1));
      assert.equal(Math.sign(d.pushV),face,'hit and guard push along the projectile path');
      assert.equal(d.face,-face,'a hit reaction faces the incoming shot');
    }
    it.game.destroy();
  }
});
check('a returning remittance strikes and blocks from its return direction',()=>{
  const {it,probe}=setup('nondom','excel');
  for(const face of [-1,1]) for(const guarded of [false,true]) {
    probe.startRound();probe.fight.phase=1;
    const [a,d]=probe.fighters(),sp=a.d.specials[0];
    a.x=(face>0?100:380)*256;a.face=face;d.x=(240+face*30)*256;d.face=face;d.pushV=0;
    d.s=guarded?7:0;d.pad.holdBlock=guarded?1:0;d.invul=100;
    const hp=d.hp,blocks=it.cap.stats().blocks,hits=it.cap.stats().hits;
    probe.spawnShot(a,sp);
    for(let t=0;t<60 && !probe.shots()[0].back;t++)probe.updateShots();
    const shot=probe.shots()[0];assert(shot && shot.back);assert.equal(Math.sign(shot.vx),-face);
    d.invul=0;
    for(let t=0;t<40 && probe.shots().length;t++)probe.updateShots();
    assert.equal(d.hp,hp-(guarded?sp.chip:sp.dmg));assert.equal(Math.sign(d.pushV),-face);
    assert.equal(d.face,face);assert.equal(it.cap.stats().blocks,blocks+(guarded?1:0));assert.equal(it.cap.stats().hits,hits+(guarded?0:1));
  }
  it.game.destroy();
});
check('airborne and fatal projectile hits recoil along the shot path after a crossover',()=>{
  const {it,probe}=setup('algorithm','excel');
  for(const face of [-1,1]) for(const fatal of [false,true]) {
    probe.startRound();probe.fight.phase=1;
    const [a,d]=probe.fighters(),sp=a.d.specials[0];
    a.x=(240-face*140)*256;a.face=face;a.wins=0;d.x=240*256;d.face=face;
    d.y=fatal?0:10*256;d.s=fatal?0:4;d.hp=fatal?5:1000;
    probe.spawnShot(a,sp);a.x=(240+face*160)*256;
    for(let t=0;t<40 && probe.shots().length;t++)probe.updateShots();
    assert.equal(d.s,10);assert.equal(Math.sign(d.vx),face);assert.equal(d.face,-face);
    assert.equal(d.koFall,fatal);assert.equal(d.hp,fatal?0:1000-sp.dmg);
  }
  it.game.destroy();
});
check('ambience changes pixels without changing combat state or RNG',()=>{
  const a=SIM.boot({start:'fight',p1:'excel',p2:'audit',auto:'1',seed:'31'});
  const b=SIM.boot({start:'fight',p1:'excel',p2:'audit',auto:'1',seed:'31'});
  const r1=SIM.run(a,500,[],1),r2=SIM.run(b,500,[],0);
  assert.equal(r1.stateRoll,r2.stateRoll); assert.equal(a.emu.rngState(),b.emu.rngState());
});
console.log('combat-check-final-demand: '+checks+' combat and presentation checks passed');
