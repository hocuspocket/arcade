// Real move inputs choose distinct signatures; render captured programs in C.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __signature:{fighters:function(){return P;},train:TRAIN,state:S,fight:FT,sounds:SFX,start:startMove,strike:strike},");
const expected={ref:"refCast",autosum:"autosumCast",ctrlz:"ledgerFold",redpen:"redInkCast",enquiry:"enquiryCast",papertrail:"paperTrailCast",seizure:"seizureCast",clamp:"clampCast",warrant:"warrantCast",offshore:"offshoreDive",shellgame:"shellGameCast",pincer:"pincerCast",pump:"pumpCast",dump:"dumpCast",rugpull:"rugPullCast",remittance:"remittanceCast",domicile:"domicileFade",trust:"trustReady",standard:"vatRush",added:"vatShot",reverse:"vatGrab",stream:"dataCast",storm:"waveCast",relocate:"warpCast",sealed:"fileCast",omitted:"omittedFade",objection:"objectionReady"};
const fresh=Object.values(expected).filter(n=>n.endsWith("Cast")&&!['dataCast','waveCast','warpCast'].includes(n));
assert.equal(fresh.length,15);
const out=path.join(__dirname,"final-demand-preview","signatures");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,casts=0;const programs={};
const mask=ks=>ks.reduce((m,k)=>m|1<<SIM.KEY[k],0);
function tick(it,ks=[],edges=[]){SIM.run(it,1,[mask(ks)|(mask(edges)<<16)]);}
function wait(it,n,ks=[]){SIM.run(it,n,Array(n).fill(mask(ks)));}
function press(it,k){tick(it,[k],[k]);tick(it);}
function until(it,fn,label,n=600){for(let i=0;!fn()&&i<n;i++)tick(it);assert(fn(),label);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(id="excel",slot=0){
 const it=SIM.boot({start:"practice",p1:slot?"excel":id,p2:slot?id:"excel",stage:A.fighters.find(f=>f.id===id).stage,seed:31},{text:true,sources:{[rel]:source}});it.played=[];const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=rows=>{it.played.push(JSON.parse(JSON.stringify(rows)));seq(rows);};return it;
}
function soundCount(it,name){const want=JSON.stringify(it.game.__signature.sounds[name]);return it.played.filter(r=>JSON.stringify(r)===want).length;}
function motion(it,sp,button=true){
 const f=it.game.__signature.fighters()[0],forward=f.face>0?"right":"left",back=f.face>0?"left":"right",dirs={1:["down",back],2:["down"],3:["down",forward],4:[back],6:[forward],7:["up",back],8:["up"],9:["up",forward]},tape=[];
 sp.motion.forEach((d,i)=>{if(i&&d===sp.motion[i-1])tape.push(0,0);for(let t=0;t<3;t++)tape.push(mask(dirs[d]));});if(button){const key=["a","b","d"][sp.button];tape[tape.length-1]|=mask([key])|(mask([key])<<16);}SIM.run(it,tape.length,tape);
}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),sounds=it.played.length;it.cap.digest(a);it.game.draw();const pix=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(b);assert.deepEqual(a,b);assert.deepEqual(it.emu.fb(),pix);assert.equal(it.emu.rngState(),rng);assert.equal(it.played.length,sounds);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function choose(it,index){const q=it.game.__signature;press(it,"start");for(let n=0;q.train.row!==4&&n<6;n++)press(it,"down");for(let n=0;q.train.pattern!==index&&n<4;n++)press(it,"right");assert.equal(q.train.pattern,index);press(it,"start");}
for(const def of A.fighters)for(const slot of [0,1])check(def.id+" has the right three signatures in slot "+slot+" and both facings",()=>{
 const it=boot(def.id,slot),q=it.game.__signature;
 for(let index=0;index<3;index++)for(const face of [1,-1]){
  if(slot)choose(it,index);else press(it,"select");const f=q.fighters()[slot],o=q.fighters()[1-slot],sp=f.d.specials[index],name=expected[sp.id];
  f.x=(face>0?170:310)*256;o.x=(face>0?310:170)*256;f.face=face;o.face=-face;it.played=[];const count=it.cap.stats().specials;
  if(slot)until(it,()=>it.cap.stats().specials>count,sp.name+" repeated input");else{if(sp.airOnly){tick(it,["up"]);wait(it,7);}motion(it,sp);}
  assert.equal(it.cap.stats().specials,count+1);assert.equal(soundCount(it,name),1,sp.name+" one correct cue");assert.equal(soundCount(it,"special"),0,"no generic fallback");casts++;
  const rows=JSON.parse(JSON.stringify(q.sounds[name]));if(programs[name])assert.deepEqual(programs[name],rows);else programs[name]=rows;
  if(slot===0&&face===1&&fresh.includes(name))shot(it,def.id+"-"+sp.id);
  press(it,"start");const before=it.played.length;wait(it,30);assert.equal(it.played.length,before,"pause adds no sounds");press(it,"start");wait(it,18);assert.equal(soundCount(it,name),1,"resume and recovery do not restart a cast");
 }
 it.game.destroy();
});
check("all twenty-seven special identities are different",()=>{assert.equal(Object.keys(programs).length,27);assert.equal(new Set(Object.values(programs).map(JSON.stringify)).size,27);});
check("grounded air-move attempts and expired motions do not play a signature",()=>{
 const it=boot("hodl");motion(it,A.fighters.find(f=>f.id==="hodl").specials[1]);assert.equal(soundCount(it,"dumpCast"),0);it.game.destroy();
 const ex=boot();motion(ex,A.fighters[0].specials[0],false);wait(ex,12);press(ex,"d");assert.equal(soundCount(ex,"refCast"),0);assert.equal(ex.cap.stats().specials,0);ex.game.destroy();
});
check("SEIZURE plays once on a miss and survives alongside a successful throw",()=>{
 const it=boot("bailiff"),q=it.game.__signature,sp=A.fighters.find(f=>f.id==="bailiff").specials[0];motion(it,sp);assert.equal(soundCount(it,"seizureCast"),1);assert.equal(it.cap.stats().throws,0);press(it,"select");const [a,d]=q.fighters();d.x=a.x+(a.d.width+d.d.width+4)*256;it.played=[];motion(it,sp);assert.equal(soundCount(it,"seizureCast"),1);assert.equal(soundCount(it,"throw"),1);assert.equal(it.cap.stats().throws,1);shot(it,"seizure-with-throw");it.game.destroy();
});
check("an interrupted attack does not replay its cue during hit-stop or recovery",()=>{
 const it=boot("audit"),q=it.game.__signature,[a,d]=q.fighters(),sp=a.d.specials[0];motion(it,sp);assert.equal(soundCount(it,"redInkCast"),1);q.start(d,d.d.moves.jab,null);q.strike(d,a,d.mv,240,150,false);wait(it,q.fight.hitstop+50);assert.equal(soundCount(it,"redInkCast"),1);assert.equal(a.special,null);it.game.destroy();
});
check("a busy projectile cannot replay its signature",()=>{
 const it=boot(),q=it.game.__signature,[a,d]=q.fighters(),sp=a.d.specials[0];a.x=120*256;d.x=400*256;motion(it,sp);wait(it,27);assert(it.cap.stats().shots>0);motion(it,sp);assert.equal(soundCount(it,"refCast"),1);it.game.destroy();
});
check("native cues are short, distinct, repeatable and leave mixing headroom",()=>{
 const it=boot(),q=it.game.__signature,temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-signatures-"));
 try{
  const binary=path.join(temp,"render");execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-timeline.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
  const render=events=>{const input=["60 "+events.length];for(const e of events){input.push(e.tick+" "+e.rows.length);for(const row of e.rows)input.push(row.join(" "));}return execFileSync(binary,[],{input:input.join("\n")+"\n"});};
  const measure=wav=>{assert.equal(wav.readUInt32LE(24),22050);let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>=44+22050)tail=Math.max(tail,v);}assert(peak>500&&peak<12000,peak+" native peak");assert.equal(tail,0);return peak;};
  const waves=[],report=[];
  for(let n=0;n<fresh.length;n++){
   const name=fresh[n],rows=programs[name];let t=0,end=0;assert(rows.length<=4);for(const r of rows){assert(r.every(Number.isInteger));t+=r[0];end=Math.max(end,t+r[3]);}assert(end<=9,name+" ends promptly");
   const event={tick:0,rows},wav=render([event]);assert.deepEqual(wav,render([event]));const peak=measure(wav);waves.push(wav);fs.writeFileSync(path.join(out,name+".wav"),wav);
   const pairs=[event,{tick:0,rows:programs[fresh[(n+1)%fresh.length]]},{tick:1,rows:q.sounds.heavy}],mixed=render(pairs);assert.deepEqual(mixed,render(pairs));const mixedPeak=measure(mixed);report.push({name,ticks:end,peak,mixedPeak});console.log(name+": "+end+" ticks, native peak "+peak+", with rival/hit "+mixedPeak);
  }
  assert.equal(new Set(waves.map(w=>w.toString("base64"))).size,15);const together=render([{tick:0,rows:q.sounds.seizureCast},{tick:0,rows:q.sounds.throw}]);assert.notDeepEqual(together,render([{tick:0,rows:q.sounds.throw}]));measure(together);fs.writeFileSync(path.join(out,"seizure-with-throw.wav"),together);
  const data=Buffer.concat(waves.map(w=>w.subarray(44))),header=Buffer.from(waves[0].subarray(0,44));header.writeUInt32LE(36+data.length,4);header.writeUInt32LE(data.length,40);fs.writeFileSync(path.join(out,"signature-reel.wav"),Buffer.concat([header,data]));fs.writeFileSync(path.join(out,"native-report.json"),JSON.stringify(report,null,2)+"\n");
 }finally{fs.rmSync(temp,{recursive:true,force:true});it.game.destroy();}
});
console.log("signature-check-final-demand: "+checks+" checks, "+pictures+" screens, "+casts+" casts and "+fresh.length+" native cues passed");
