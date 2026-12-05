// Exercise the real keyboard and WebAudio path; record the shim's public seq calls.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),{pathToFileURL}=require("url"),{chromium}=require("playwright"),SIM=require("./sim-final-demand"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",src=fs.readFileSync(path.join(__dirname,"..",rel),"utf8").replace("update: update, draw: draw,","update: update, draw: draw, __sounds:SFX,"),it=SIM.boot({start:"practice"},{sources:{[rel]:src}}),sounds=JSON.parse(JSON.stringify(it.game.__sounds));it.game.destroy();
const names={ref:"refCast",autosum:"autosumCast",redpen:"redInkCast",enquiry:"enquiryCast",papertrail:"paperTrailCast",seizure:"seizureCast",clamp:"clampCast",warrant:"warrantCast",shellgame:"shellGameCast",pincer:"pincerCast",pump:"pumpCast",dump:"dumpCast",rugpull:"rugPullCast",remittance:"remittanceCast"};
(async()=>{
 const browser=await chromium.launch({args:["--autoplay-policy=no-user-gesture-required"]});let casts=0,maxPending=0;
 try{
  for(const def of A.fighters.filter(f=>f.playable)){
   const page=await browser.newPage({viewport:{width:1200,height:950}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.addInitScript(()=>{
    let api;window.__signatureCalls=[];window.__signaturePending=0;window.__signatureMasters=[];
    const connect=AudioNode.prototype.connect;AudioNode.prototype.connect=function(...args){if(this instanceof GainNode&&args[0] instanceof AudioDestinationNode)window.__signatureMasters.push(this);return connect.apply(this,args);};
    Object.defineProperty(window,"HOCUS",{configurable:true,get:()=>api,set:original=>{
     const wrapped=function(arg){const con=original(arg),seq=con.snd.seq;con.snd.seq=rows=>{window.__signatureCalls.push({tick:con.tick,rows:rows.map(r=>r.slice()),muted:wrapped.emu.audio().muted});seq(rows);window.__signaturePending=Math.max(window.__signaturePending,wrapped.emu.audio().pending);};return con;};Object.assign(wrapped,original);wrapped.run=(game,digest,stats)=>{window.__signatureStats=stats;return original.run(game,digest,stats);};api=wrapped;
    }});
   });
   await page.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href+"?dev&start=practice&p1="+def.id+"&p2=excel&stage="+def.stage);
   await page.locator('.cart[data-slot="4"]').click();
   await page.waitForFunction(()=>window.__signatureStats&&window.__signatureStats().mode===4&&window.__signatureStats().kind===2,null,{timeout:15000});
   const ticks=async n=>{const target=await page.evaluate(n=>window.__HOCUS_TICK+n,n);await page.waitForFunction(t=>window.__HOCUS_TICK>=t,target);};
   const cast=async sp=>{
    await page.keyboard.press("Backspace");await ticks(3);await page.evaluate(()=>{window.__signatureCalls=[];});
    if(sp.airOnly){await page.keyboard.down("ArrowUp");await ticks(1);await page.keyboard.up("ArrowUp");await ticks(6);}
    const dirs={2:["ArrowDown"],3:["ArrowDown","ArrowRight"],4:["ArrowLeft"],6:["ArrowRight"]};
    for(let i=0;i<sp.motion.length;i++){
     if(i&&sp.motion[i]===sp.motion[i-1])await ticks(2);
     const keys=dirs[sp.motion[i]];for(const key of keys)await page.keyboard.down(key);await ticks(2);
     if(i===sp.motion.length-1){const key=["KeyJ","KeyK","KeyV"][sp.button];await page.keyboard.down(key);await ticks(1);await page.keyboard.up(key);}else await ticks(1);
     for(const key of keys)await page.keyboard.up(key);
    }
    await ticks(2);const calls=await page.evaluate(()=>window.__signatureCalls),want=JSON.stringify(sounds[names[sp.id]]);
    assert.equal(calls.filter(c=>JSON.stringify(c.rows)===want).length,1,def.id+" "+sp.id+" real keyboard cue");assert(!calls.some(c=>JSON.stringify(c.rows)===JSON.stringify(sounds.special)),"no generic fallback");return calls;
   };
   for(const sp of def.specials.filter(s=>names[s.id])){
    const calls=await cast(sp),audio=await page.evaluate(()=>HOCUS.emu.audio());assert.equal(audio.context,"running");assert(!audio.muted);assert(calls.every(c=>!c.muted));assert(audio.voices.some(Boolean),"WebAudio oscillators were created");casts++;console.log("browser "+def.id+" "+sp.id+": real input, signature and running audio context");
   }
   if(def.id==="excel"){
    await page.keyboard.press("KeyM");await page.waitForFunction(()=>HOCUS.emu.audio().muted);const muted=await cast(def.specials[0]);assert(muted.every(c=>c.muted));assert.equal(await page.evaluate(()=>window.__signatureMasters.at(-1).gain.value),0,"mute closes the master gain while notes keep their schedule");
    await page.keyboard.press("KeyM");await page.waitForFunction(()=>!HOCUS.emu.audio().muted);await cast(def.specials[0]);assert.equal(await page.evaluate(()=>window.__signatureMasters.at(-1).gain.value),1);
    await page.keyboard.press("Enter");await ticks(3);const n=await page.evaluate(()=>window.__signatureCalls.length);await ticks(30);assert.equal(await page.evaluate(()=>window.__signatureCalls.length),n);await page.keyboard.press("Enter");await ticks(6);assert.equal((await page.evaluate(()=>window.__signatureCalls)).filter(c=>JSON.stringify(c.rows)===JSON.stringify(sounds.refCast)).length,1,"resume does not replay the cast");
   }
   maxPending=Math.max(maxPending,await page.evaluate(()=>window.__signaturePending));await page.keyboard.press("Escape");await page.waitForFunction(()=>!HOCUS.emu.audio().src&&HOCUS.emu.audio().voices.every(v=>!v));assert.deepEqual(errors,[]);await page.close();
  }
  assert.equal(casts,14);assert(maxPending<64);console.log("signature-browser-final-demand: fourteen real-input cues, mute/unmute, pause/resume and teardown passed; peak pending rows "+maxPending);
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exit(1);});
