// Armour presentation follows real charges and the existing half-damage resolver.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const root=path.resolve(__dirname,".."),rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(root,rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);const source=raw.replace(marker,marker+" __armour:{fighters:function(){return P;},fight:FT,state:S,training:TRAIN,phase:armourPhase,plates:drawArmour,fx:drawFx,effects:function(){return FXL;},sounds:SFX,start:startMove,strike:strike,restart:startRound,grab:tryThrow},");
const out=path.join(__dirname,"final-demand-preview","armour");fs.mkdirSync(out,{recursive:true});let checks=0,pictures=0,absorptions=0;
const mask=ks=>ks.reduce((m,k)=>m|1<<SIM.KEY[k],0);function tick(it,ks=[],edges=[]){SIM.run(it,1,[mask(ks)|(mask(edges)<<16)]);}function wait(it,n){SIM.run(it,n);}function press(it,k){tick(it,[k],[k]);tick(it);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
function boot(id="bailiff",slot=0,face=1,foe="excel"){
 const it=SIM.boot({start:"practice",p1:slot?foe:id,p2:slot?id:foe,stage:id==="vat"?"vat":"pit",seed:31},{text:true,sources:{[rel]:source}}),q=it.game.__armour,d=q.fighters()[slot],a=q.fighters()[1-slot];d.x=240*256;a.x=(240+face*(d.d.width+a.d.width+4))*256;d.face=face;a.face=-face;
 it.sounds=[];it.texts=[];const seq=it.cap.con.snd.seq;it.cap.con.snd.seq=rows=>{it.sounds.push(JSON.stringify(rows));seq(rows);};for(const method of ["text","textC","textR"]){const old=it.cap.con.gfx[method];it.cap.con.gfx[method]=(s,x,y,c,scale)=>{const w=(s.length*6-1)*(scale||1),left=method==="textC"?x-(w>>1):method==="textR"?x-w:x;assert(left>=0&&left+w<=320&&y>=0&&y+7*(scale||1)<=240,s+" bounds");it.texts.push(s);old(s,x,y,c,scale);};}return it;
}
function cue(it,name){return it.sounds.filter(v=>v===JSON.stringify(it.game.__armour.sounds[name])).length;}
function cast(it,slot=0){const q=it.game.__armour,f=q.fighters()[slot];if(slot){q.training.dummy=5;f.pad.ai.plan=[[-1,0,false,-1,3],[1,0,false,1,1],[0,0,false,-1,200]];f.pad.ai.pi=f.pad.ai.pt=0;for(let n=0;n<12&&!f.armor;n++)tick(it);}else{const forward=f.face>0?"right":"left",back=f.face>0?"left":"right";for(let n=0;n<3;n++)tick(it,[back]);for(let n=0;n<3;n++)tick(it,n===2?[forward,"b"]:[forward],n===2?["b"]:[]);}assert(f.armor>0);}
function shot(it,name){const d=new Int32Array(256),e=new Int32Array(256),rng=it.emu.rngState(),pal=Uint8Array.from(it.palette());it.cap.digest(d);it.texts=[];it.game.draw();const pix=Uint8Array.from(it.emu.fb());it.game.draw();it.cap.digest(e);assert.deepEqual(d,e);assert.equal(it.emu.rngState(),rng);assert.deepEqual(Uint8Array.from(it.emu.fb()),pix);assert.deepEqual(it.palette(),pal);C.snapshot(it,path.join(out,name+".png"),3);pictures++;}
function hit(it,slot=0,mv,fromShot=false){const q=it.game.__armour,d=q.fighters()[slot],a=q.fighters()[1-slot];mv=mv||a.d.moves.jab;q.start(a,mv,null);q.strike(a,d,mv,(a.x+d.x)>>9,140,fromShot);a.hitDone=true;}
for(const id of ["bailiff","vat"])for(const slot of [0,1])for(const face of [1,-1])check(id+" actual charge shows its remaining armour in slot "+slot+", face "+face,()=>{
 const it=boot(id,slot,face),q=it.game.__armour,d=q.fighters()[slot];cast(it,slot);assert.equal(d.armor,id==="vat"?2:1);assert.equal(q.phase(d),1);shot(it,id+"-slot"+slot+"-"+face+"-ready");assert(it.texts.includes("ARMOUR "+d.armor));const hp=d.hp,mv=q.fighters()[1-slot].d.moves.jab;hit(it,slot);assert.equal(d.hp,hp-(mv.dmg>>1));assert.equal(d.s,6);assert.equal(q.phase(d),id==="vat"?1:2);const e=q.effects().find(e=>e.k===8);assert(e);assert.equal(e.broken,id!=="vat");assert.equal(cue(it,id==="vat"?"armourClang":"armourBreak"),1);assert.equal(cue(it,"block"),0);shot(it,id+"-slot"+slot+"-"+face+"-contact");assert(it.texts.includes(id==="vat"?"ARMOUR 1":"ARMOUR SPENT"));absorptions++;it.game.destroy();
});
for(const id of ["bailiff","vat"])check(id+" absorbs every rival's melee in both facings without new damage or stun",()=>{
 for(const foe of A.fighters)for(const face of [1,-1]){const it=boot(id,0,face,foe.id),q=it.game.__armour,[d,a]=q.fighters();cast(it);const hp=d.hp,move=d.mv,seq=d.seq,si=d.si,sk=d.sk;hit(it);assert.equal(d.hp,hp-(a.d.moves.jab.dmg>>1));assert.equal(d.mv,move);assert.equal(d.seq,seq);assert.equal(d.si,si);assert.equal(d.sk,sk);assert.equal(d.s,6);assert.equal(d.combo,0);assert.equal(q.fight.hitstop,3);assert.equal(d.perfect,false);absorptions++;it.game.destroy();}
});
for(const id of ["bailiff","vat"])check(id+" spends exactly its authored charges, then the next melee interrupts",()=>{
 const it=boot(id),q=it.game.__armour,[d,a]=q.fighters();cast(it);const total=d.armor,hp=d.hp;for(let i=0;i<total;i++){hit(it);assert.equal(d.armor,total-i-1);assert.equal(d.s,6);wait(it,q.fight.hitstop);}assert.equal(d.hp,hp-total*(a.d.moves.jab.dmg>>1));assert.equal(cue(it,"armourClang"),total-1);assert.equal(cue(it,"armourBreak"),1);shot(it,id+"-spent");hit(it);assert.equal(d.hp,hp-total*(a.d.moves.jab.dmg>>1)-a.d.moves.jab.dmg);assert.equal(d.s,9);assert.equal(q.phase(d),0);assert.equal(cue(it,"armourBreak"),1);it.game.destroy();
});
check("pause and hit-stop freeze plate count and contact fragments",()=>{
 const it=boot("vat"),q=it.game.__armour,d=q.fighters()[0];cast(it);hit(it);const e=q.effects().find(e=>e.k===8),state=[d.armor,d.si,d.sk,e.t];wait(it,q.fight.hitstop);assert.deepEqual([d.armor,d.si,d.sk,e.t],state);press(it,"start");const stopped=[d.armor,d.si,d.sk,e.t];wait(it,90);assert.deepEqual([d.armor,d.si,d.sk,e.t],stopped);press(it,"start");wait(it,15);assert(!q.effects().some(e=>e.k===8));assert.equal(cue(it,"armourClang"),1);it.game.destroy();
});
for(const id of ["bailiff","vat"])check(id+" has armour through recovery and clears it when the charge ends",()=>{
 const it=boot(id),q=it.game.__armour,d=q.fighters()[0];q.fighters()[1].x=460*256;d.x=24*256;cast(it);const total=d.special.seq.reduce((n,v,i)=>n+(i%3===1?v:0),0);let live=0,recovery=false;while(d.s===6){assert.equal(q.phase(d),1);live++;if(d.si===2){recovery=true;shot(it,id+"-armoured-recovery");break;}tick(it);}assert(recovery);while(d.s===6){live++;tick(it);}assert(live>=total-2&&live<=total);assert.equal(d.armor,0);assert.equal(q.phase(d),0);it.game.destroy();
});
for(const id of ["bailiff","vat"])check(id+" projectile bypasses armour with full damage and no clang",()=>{
 const it=boot(id),q=it.game.__armour,d=q.fighters()[0];cast(it);const hp=d.hp;hit(it,0,q.fighters()[1].d.specials.find(s=>s.speed),true);assert.equal(d.hp,hp-q.fighters()[1].d.specials.find(s=>s.speed).dmg);assert.equal(d.armor,0);assert.equal(q.phase(d),0);assert(!q.effects().some(e=>e.k===8));assert.equal(cue(it,"armourClang")+cue(it,"armourBreak"),0);shot(it,id+"-projectile-bypass");it.game.destroy();
});
for(const id of ["bailiff","vat"])check(id+" grab bypasses armour and removes its indicator",()=>{
 const it=boot(id),q=it.game.__armour,[d,a]=q.fighters();cast(it);assert(q.grab(a,d,120,130));assert.equal(d.s,13);assert.equal(q.phase(d),0);assert(!q.effects().some(e=>e.k===8));shot(it,id+"-grab-bypass");it.game.destroy();
});
check("TRUST reversal keeps its own sound when armour absorbs it",()=>{
 const it=boot("vat",0,1,"nondom"),q=it.game.__armour,[d,a]=q.fighters();cast(it);const sp=a.d.specials.find(s=>s.kind===8);q.start(a,sp,sp);a.counter=24;q.strike(d,a,d.mv,250,140,false);assert.equal(d.hp,d.maxHp-60);assert.equal(d.armor,1);assert.equal(cue(it,"trustReversal"),1);assert.equal(cue(it,"armourClang"),0);assert(q.effects().some(e=>e.k===8));assert.equal(q.phase(a),0);it.game.destroy();
});
check("fatal absorption preserves knockout routing and hides the plate immediately",()=>{
 const it=boot(),q=it.game.__armour,[d,a]=q.fighters();q.state.kind=1;cast(it);d.hp=1;a.wins=1;hit(it);assert.equal(d.hp,0);assert.equal(q.fight.phase,4);assert.equal(q.phase(d),0);assert.equal(a.wins,2);assert.equal(it.cap.stats().hits,1);shot(it,"fatal-absorption");it.game.destroy();
});
check("reset, new rounds and noncombat phases never retain live armour labels",()=>{
 const it=boot("vat"),q=it.game.__armour;cast(it);hit(it);press(it,"select");assert(q.fighters().every(f=>q.phase(f)===0));assert.equal(q.effects().length,0);cast(it);q.restart();assert(q.fighters().every(f=>q.phase(f)===0));q.fight.phase=1;cast(it);const d=q.fighters()[0];for(const phase of [0,2,3,5,6]){q.fight.phase=phase;assert.equal(q.phase(d),0);}q.fight.phase=4;assert.equal(q.phase(d),1);d.hp=0;assert.equal(q.phase(d),0);it.game.destroy();
});
check("plates mirror exactly and contact geometry stays bounded without new palette or RNG state",()=>{
 const it=boot("vat"),q=it.game.__armour,d=q.fighters()[0],g=it.cap.con.gfx,rng=it.emu.rngState(),pal=Uint8Array.from(it.palette());
 for(const count of [1,2]){d.armor=count;d.face=1;g.clear(0);q.plates(d,160,228);const a=Uint8Array.from(it.emu.fb());d.face=-1;g.clear(0);q.plates(d,160,228);const b=it.emu.fb();for(let y=110;y<155;y++)for(let x=1;x<70;x++)assert.equal(a[y*320+160+x],b[y*320+160-x]);}
 for(const broken of [false,true])for(const face of [1,-1])for(const t of [0,3,7,10]){g.clear(0);q.fx({k:8,x:160,y:130,t,face,broken},0,0);const pix=it.emu.fb();let n=0;for(let y=0;y<240;y++)for(let x=0;x<320;x++)if(pix[y*320+x]){n++;assert(x>=110&&x<=210&&y>=85&&y<=180);}assert(n>0);}
 assert.equal(it.emu.rngState(),rng);assert.deepEqual(it.palette(),pal);it.game.destroy();
});
for(const id of ["bailiff","vat"])check(id+" real sparring replay absorbs one kick, pauses on contact and resets",()=>{
 const tape=require("./replays/final-demand.tapes").cases().find(t=>t.id===id+"-armour"),it=SIM.boot(tape.cfg,{text:true,sources:{[rel]:source}}),q=it.game.__armour;let contacts=0,previous=false,paused=false,damage=0;
 SIM.run(it,tape.ticks.length,tape.ticks,0,()=>{const active=q.effects().some(e=>e.k===8),d=q.fighters()[0];if(active&&!previous){contacts++;damage=d.maxHp-d.hp;assert.equal(d.armor,id==="vat"?1:0);}paused=paused||(q.state.paused&&active);previous=active;});assert.equal(contacts,1);assert.equal(damage,45);assert(paused);assert(q.fighters().every(f=>q.phase(f)===0));require("./replay-final-demand").coverage(tape,{stats:it.cap.stats()});it.game.destroy();
});
check("clang and break render distinctly and repeatably through the native mixer",()=>{
 const it=boot(),q=it.game.__armour,temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-armour-"));try{const bin=path.join(temp,"render");execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",bin]);const waves=[];for(const name of ["armourClang","armourBreak"]){const rows=q.sounds[name],input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(bin,[],{input});assert.deepEqual(wav,execFileSync(bin,[],{input}));let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>22094)tail=Math.max(tail,v);}assert(peak>500&&peak<12000);assert.equal(tail,0);waves.push(wav);fs.writeFileSync(path.join(out,name+".wav"),wav);console.log(name+" native peak "+peak);}assert.notDeepEqual(waves[0],waves[1]);}finally{fs.rmSync(temp,{recursive:true,force:true});it.game.destroy();}
});
console.log("armour-check-final-demand: "+checks+" checks, "+pictures+" screens and "+absorptions+" melee absorptions passed");
