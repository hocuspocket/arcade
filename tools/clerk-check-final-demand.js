// Resolver fixtures cover the cameo's eligibility and lifecycle. The same
// matchup also runs with the cameo disabled to prove combat isolation.
// The earned-discovery check uses an unmodified title-to-arcade controller tape.
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const SIM=require('./sim-final-demand'),C=require('./sim-common'),A=require('../games/final-demand/assets');
const root=path.resolve(__dirname,'..'),rel='games/final-demand/game.js',raw=fs.readFileSync(path.join(root,rel),'utf8'),marker='update: update, draw: draw,';
assert(raw.includes('const CLERK ='));
const hook=' __clerk:{state:S,fight:FT,clerk:CLERK,sound:CLERK_SOUND,fighters:function(){return P;},land:land,strike:strike,go:go,start:startFight,round:startRound,stop:stopRoundActions,save:SAVE,write:saveWrite},';
const source=raw.replace(marker,marker+hook),out=path.join(__dirname,'final-demand-preview/clerk');fs.mkdirSync(out,{recursive:true});
const mask=ks=>ks.reduce((m,k)=>m|1<<SIM.KEY[k],0);let checks=0,pictures=0;const native=[];
function tick(it,held=[],edge=[]){SIM.run(it,1,[mask(held)|(mask(edge)<<16)]);}
function wait(it,n,held=[]){SIM.run(it,n,Array(n).fill(mask(held)));}
function press(it,key){tick(it,[key],[key]);tick(it);}
function legacy(){const b=new Uint8Array(256);b[0]=75;b[1]=1;b[2]=5;b[5]=8;b[10]=21;b[11]=3;b[12]=34;return b;}
function boot(cfg={},save,disabled=false){const src=disabled?source.replace('        noteUppercut(a, d, mv, lost, fromShot, counter, cx);',''):source;
 const it=SIM.boot(Object.assign({start:'fight',p1:'excel',p2:'audit',stage:'temple',seed:'31'},cfg),{text:true,save,sources:{[rel]:src}});it.q=it.game.__clerk;it.sounds=[];it.writes=[];
 const seq=it.cap.con.snd.seq,write=it.cap.con.save.write;it.cap.con.snd.seq=rows=>{it.sounds.push({remaining:it.q.clerk.t,rows:JSON.parse(JSON.stringify(rows))});seq(rows);};it.cap.con.save.write=b=>{it.writes.push(Uint8Array.from(b));write(b);};
 const g=it.cap.con.gfx;for(const key of ['text','textC','textR']){const old=g[key];g[key]=function(s,x,y,c,sc=1){assert.equal(typeof s,'string');const w=(s.length*6-1)*sc,l=key==='textC'?x-(w>>1):key==='textR'?x-w:x;assert(l>=0&&l+w<=320&&y>=0&&y+7*sc<=240,s+' leaves display');old(s,x,y,c,sc);};}return it;}
function ready(it){it.q.fighters()[1].pad.ai.idle=true;wait(it,110);assert.equal(it.q.fight.phase,1);}
function hit(it,{slot=0,shot=false,counter=false,move='uppercut',x=300}={}){const p=it.q.fighters(),a=p[slot],d=p[1-slot];it.q.land(d,a,a.d.moves[move],x,130,shot,counter);}
function trigger(it,x=300){for(let i=0;i<3;i++){hit(it,{x});assert.equal(it.q.clerk.t,i<2?0:96);}assert.equal(it.q.clerk.hits,3);assert.equal(it.q.clerk.t,96);}
function until(it,remaining){for(let i=0;it.q.clerk.t>remaining&&i<400;i++)tick(it);assert.equal(it.q.clerk.t,remaining);}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),saved=Buffer.from(it.cap.con.save.read());it.cap.digest(a);it.game.draw();const pixels=Buffer.from(it.emu.fb());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.deepEqual(Buffer.from(it.emu.fb()),pixels);assert.equal(it.emu.rngState(),rng);assert.deepEqual(Buffer.from(it.cap.con.save.read()),saved);C.snapshot(it,path.join(out,name+'.png'),3);pictures++;}
function check(name,fn){fn();checks++;console.log('ok '+name);}
check('three bounded poses stay in the shared effects palette',()=>{assert.equal(A.effects.clerk.length,3);for(const f of A.effects.clerk){assert(f.w<=60&&f.h<=64);assert(f.data.every(v=>v===0||(v>=16&&v<=31)));}assert.equal(new Set(A.effects.clerk.map(f=>Buffer.from(f.data).toString('base64'))).size,3);});
for(const hero of A.fighters.filter(f=>f.playable))check(hero.id+' receives one cameo in either corner, with a single stamp',()=>{for(const side of [0,1]){const it=boot({p1:hero.id,p2:side?'vat':'audit',stage:hero.stage});ready(it);const fighters=it.q.fighters();fighters[0].x=(side?150:270)*256;fighters[1].x=(side?210:330)*256;trigger(it,side?180:300);assert.equal(it.q.clerk.side,side);until(it,80);shot(it,hero.id+'-'+side+'-notice');until(it,60);shot(it,hero.id+'-'+side+'-stamp');until(it,0);assert(it.q.clerk.seen);const stamps=it.sounds.filter(e=>JSON.stringify(e.rows)===JSON.stringify(it.q.sound));assert.equal(stamps.length,1);assert.equal(stamps[0].remaining,60);native.push(stamps[0].rows);hit(it);assert.equal(it.q.clerk.t,0);assert.equal(it.writes.length,0);it.q.round();assert(it.q.clerk.seen);it.q.start(hero.id,'audit',hero.stage,1,0);assert.deepEqual(JSON.parse(JSON.stringify(it.q.clerk)),{hits:0,t:0,seen:false,side:0});it.game.destroy();}});
check('blocked, armoured, projectile, reversal, practice and opponent attacks do not count',()=>{for(const type of ['blocked','armoured','shot','counter','practice','demo','opponent','other','finish']){const it=boot();ready(it);const p=it.q.fighters();if(type==='practice')it.q.state.kind=2;if(type==='demo')it.q.state.kind=3;if(type==='finish')it.q.fight.phase=4;if(type==='armoured')p[1].armor=1;if(type==='blocked'){p[1].s=7;p[1].face=-p[0].face;p[1].pad.ai.c=true;it.q.strike(p[0],p[1],p[0].d.moves.uppercut,230,130,false);}else hit(it,{slot:type==='opponent'?1:0,shot:type==='shot',counter:type==='counter',move:type==='other'?'heavy':'uppercut'});assert.equal(it.q.clerk.hits,0,type);assert.equal(it.q.clerk.t,0,type);it.game.destroy();}});
check('pause and hit-stop freeze the cameo, while a round end cancels it before the stamp',()=>{const it=boot();ready(it);trigger(it);const start=it.q.clerk.t;wait(it,5);assert.equal(it.q.clerk.t,start);until(it,76);press(it,'start');const t=it.q.clerk.t,sounds=it.sounds.length;wait(it,100);assert.equal(it.q.clerk.t,t);assert.equal(it.sounds.length,sounds);shot(it,'paused');press(it,'start');until(it,72);it.q.stop();assert.equal(it.q.clerk.t,0);wait(it,80);assert(!it.sounds.some(e=>JSON.stringify(e.rows)===JSON.stringify(it.q.sound)));it.game.destroy();});
check('a knockout or deadline on the stamp tick cancels the discovery and sound',()=>{
 for(const ending of ['knockout','deadline']){
  const it=boot();ready(it);it.q.state.kind=0;trigger(it);until(it,61);const sounds=it.sounds.length;
  if(ending==='deadline')it.q.fight.ticks=1;else{it.q.fighters()[1].hp=1;hit(it);}
  for(let n=0;n<40&&it.q.fight.phase===1;n++)tick(it);
  assert.notEqual(it.q.fight.phase,1,ending+' did not resolve');assert.equal(it.q.clerk.t,0);assert(!it.cap.stats().save.clerk,ending+' awarded a cancelled stamp');assert.equal(it.writes.length,0);assert(!it.sounds.slice(sounds).some(e=>JSON.stringify(e.rows)===JSON.stringify(it.q.sound)),ending+' played a cancelled stamp');it.game.destroy();
 }
});
check('the archive is awarded at the visible stamp only, preserving all earlier bytes',()=>{const saved=legacy();for(const flag of ['earned','god','secretCheated','secretPreview','auto','versus','cancelled']){const it=boot({},saved);ready(it);it.q.state.kind=flag==='versus'?1:0;if(['god','secretCheated','secretPreview','auto'].includes(flag))it.q.state[flag]=true;trigger(it);assert.equal(it.writes.length,0);if(flag==='cancelled'){it.q.stop();wait(it,80);}else until(it,60);const earned=flag==='earned';assert.equal(it.cap.stats().save.clerk||0,earned?1:0);assert.equal(it.writes.length,earned?1:0);if(earned){assert.deepEqual(it.writes[0].slice(0,13),saved.slice(0,13));assert.equal(it.writes[0][13],1);}it.game.destroy();}
 const b=legacy();b[13]=255;const it=boot({start:'margin'},b);assert.equal(it.cap.stats().save.clerk,1);it.q.write();assert.equal(it.writes[0][13],1);assert.deepEqual(it.writes[0].slice(0,13),b.slice(0,13));it.game.destroy();});
check('Margin Notes uses fresh input, restores title colours and never writes progress',()=>{const b=legacy();b[13]=1;const it=boot({start:''},b),palette=Array.from(it.palette());tick(it,['c'],['c']);assert.equal(it.cap.stats().mode,14);wait(it,100,['c']);assert.equal(it.cap.stats().mode,14);shot(it,'margin-notes');tick(it);press(it,'c');assert.equal(it.cap.stats().mode,0);assert.deepEqual(Array.from(it.palette()),palette);assert.equal(it.writes.length,0);shot(it,'title-unlocked');it.game.destroy();const locked=boot({start:''},legacy());press(locked,'c');assert.equal(locked.cap.stats().mode,0);locked.game.destroy();});
check('every file exit chord consumes its buttons before returning to the title',()=>{
 for(const buttons of [['a'],['b'],['c'],['start'],['a','c'],['b','c'],['start','c'],['a','b','c','start']]){
  const saved=legacy();saved[13]=1;const it=boot({start:'margin'},saved);wait(it,30);tick(it,buttons,buttons);wait(it,4,buttons);assert.equal(it.cap.stats().mode,0,buttons.join('+')+' reopened the file');assert.equal(it.writes.length,0);it.game.destroy();
 }
});
check('the cameo does not alter combat, stage colours or the random sequence',()=>{const live=boot(),quiet=boot({},undefined,true);ready(live);ready(quiet);for(let i=0;i<3;i++){hit(live);hit(quiet);}for(let t=0;t<200;t++){tick(live);tick(quiet);assert.equal(live.emu.rngState(),quiet.emu.rngState());assert.deepEqual(JSON.parse(JSON.stringify(live.q.fight)),JSON.parse(JSON.stringify(quiet.q.fight)));for(let slot=0;slot<2;slot++)for(const k of ['x','y','vx','vy','hp','s','st','si','sk','face','frame','combo','wins','stun'])assert.equal(live.q.fighters()[slot][k],quiet.q.fighters()[slot][k],k);assert.deepEqual(Array.from(live.palette()),Array.from(quiet.palette()));}live.game.destroy();quiet.game.destroy();});
check('ordinary title-to-arcade input earns the readable cameo and reloadable backstory',()=>{
 const route=require('./replays/final-demand-clerk.json'),it=SIM.boot(route.cfg,{text:true});let count=0,paused=0,stamp=0,seen=false;
 const rows=it.cap.con.snd.seq;it.cap.con.snd.seq=r=>{if(JSON.stringify(r)===JSON.stringify(native[0]))count++;rows(r);};
 for(const [value,n] of route.runs)for(let k=0;k<n;k++){
  C.feed(it.input,value);it.game.update();const st=it.cap.stats();
  if(st.paused&&st.clerk&&st.clerk.remaining>60){paused++;assert(!st.save.clerk);}
  if(st.clerk&&st.clerk.remaining===60&&!seen){
   seen=true;stamp++;assert.equal(st.save.clerk,1);it.game.draw();const f=A.effects.clerk[2],x=st.clerk.side?286:34,flip=!!st.clerk.side,fb=it.emu.fb();let visible=0,total=0;
   for(let y=0;y<f.h;y++)for(let sx=0;sx<f.w;sx++){const colour=f.data[y*f.w+sx];if(!colour)continue;total++;const dx=x-(flip?f.w-1-f.ax:f.ax)+(flip?f.w-1-sx:sx),dy=228-f.ay+y;if(fb[dy*320+dx]===colour)visible++;}
   assert(visible/total>.9,'earned cameo obscured: '+visible+'/'+total);C.snapshot(it,path.join(out,'earned-stamp.png'),3);pictures++;
   console.log('earned stamp visibility '+visible+'/'+total+' painted pixels');
  }
 }
 const st=it.cap.stats();assert.equal(st.kind,0);assert.equal(st.save.clerk,1);assert.equal(st.clerk.hits,3);assert.equal(count,1);assert.equal(stamp,1);assert.equal(paused,36);assert.equal(st.matches,0);assert.deepEqual(Array.from(st.hp),[590,430]);
 const saved=it.cap.con.save.read();it.game.destroy();const reload=SIM.boot({start:'title',seed:'31'},{text:true,save:saved});C.feed(reload.input,64|(64<<16));reload.game.update();assert.equal(reload.cap.stats().mode,14);for(let i=0;i<80;i++){C.feed(reload.input,0);reload.game.update();}reload.game.draw();C.snapshot(reload,path.join(out,'earned-file.png'),3);pictures++;assert.equal(reload.cap.stats().save.clerk,1);reload.game.destroy();
});
check('the stamp renders deterministically with native headroom',()=>{assert(native.length);const rows=native[0];for(const r of native)assert.deepEqual(r,rows);const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tk-clerk-'));try{const binary=path.join(tmp,'render');execFileSync('cc',['-O2','-std=c99','-Wall','-Wextra','-I'+path.join(root,'firmware/console'),path.join(__dirname,'render-chip-sequence.c'),path.join(root,'firmware/console/snd.c'),'-o',binary]);const input=rows.length+'\n'+rows.map(r=>r.join(' ')).join('\n')+'\n',wav=execFileSync(binary,[],{input});assert.deepEqual(wav,execFileSync(binary,[],{input}));let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>wav.length-4410)tail=Math.max(tail,v);}assert(peak>100&&peak<10000);assert.equal(tail,0);fs.writeFileSync(path.join(out,'stamp.wav'),wav);console.log('clerk native peak '+peak);}finally{fs.rmSync(tmp,{recursive:true,force:true});}});
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({checks,pictures,sourceSha256:require('crypto').createHash('sha256').update(raw).digest('hex')},null,2)+'\n');console.log('clerk-check-final-demand: '+checks+' checks and '+pictures+' screens passed');
