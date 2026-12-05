// Real keyboard edges, OS repeat and WebAudio for the throw-break lesson.
"use strict";
const assert=require("assert"),path=require("path"),{pathToFileURL}=require("url"),{chromium}=require("playwright");
(async()=>{
 const browser=await chromium.launch({args:["--autoplay-policy=no-user-gesture-required"]});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:950}}),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>{
   let api;window.__throwCues=[];window.__throwRepeats=0;window.__throwPending=0;
   window.addEventListener("keydown",e=>{if(e.code==="KeyV"&&e.repeat)window.__throwRepeats++;});
   Object.defineProperty(window,"HOCUS",{configurable:true,get:()=>api,set:original=>{
    const wrapped=function(arg){const con=original(arg),seq=con.snd.seq;con.snd.seq=rows=>{
     if(rows.some(r=>r[2]===1175))window.__throwCues.push({tick:con.tick,rows:rows.map(r=>r.slice())});
     seq(rows);window.__throwPending=Math.max(window.__throwPending,wrapped.emu.audio().pending);
    };return con;};
    Object.assign(wrapped,original);wrapped.run=(game,digest,stats)=>{window.__throwStats=stats;return original.run(game,digest,stats);};api=wrapped;
   }});
  });
  await page.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href+"?dev&start=practice&p1=excel&p2=bailiff&stage=pit&seed=31");
  await page.locator('.cart[data-slot="4"]').click();
  await page.waitForFunction(()=>window.__throwStats&&window.__throwStats().kind===2,null,{timeout:15000});
  const ticks=async n=>{const target=await page.evaluate(n=>window.__HOCUS_TICK+n,n);await page.waitForFunction(t=>window.__HOCUS_TICK>=t,target);};
  const press=async key=>{await page.keyboard.press(key);await ticks(2);};
  const stats=()=>page.evaluate(()=>window.__throwStats());
  const capture=()=>page.waitForFunction(()=>window.__throwStats().states[0]===13,null,{timeout:10000,polling:"raf"});
  await page.keyboard.down("KeyV");await press("Enter");
  for(let i=0;i<4;i++)await press("ArrowDown");await press("ArrowLeft");
  assert.equal((await stats()).repeat.index,3);await press("Enter");await capture();
  await page.keyboard.down("KeyV");await ticks(22);
  assert((await page.evaluate(()=>window.__throwRepeats))>0,"held-key repeat reached the browser");
  assert.equal((await stats()).throwBreaks,0);assert((await stats()).hp[0]<1000);
  assert.equal(await page.evaluate(()=>window.__throwCues.length),0);await page.keyboard.up("KeyV");
  console.log("browser held D and OS repeat cannot break the grab");
  await press("Backspace");await capture();await press("KeyV");
  assert.equal((await stats()).throwBreaks,1);assert.equal((await stats()).hp[0],1000);
  assert.equal(await page.evaluate(()=>window.__throwCues.length),1);
  console.log("browser fresh D breaks the grab and emits one native cue");
  await press("Backspace");await capture();await press("Enter");const paused=await stats();
  await ticks(30);assert.equal((await stats()).states[0],13);assert.equal((await stats()).throws,paused.throws);
  await press("Enter");await press("KeyV");assert.equal((await stats()).throwBreaks,2);
  assert.equal(await page.evaluate(()=>window.__throwCues.length),2);
  console.log("browser pause preserves the window and resume accepts a fresh edge");
  await press("Enter");await press("ArrowRight");await press("ArrowRight");
  assert.equal((await stats()).repeat.index,0);await press("Enter");await capture();await press("KeyV");await ticks(30);
  assert.equal((await stats()).throwBreaks,2);assert((await stats()).hp[0]<1000);
  assert.equal(await page.evaluate(()=>window.__throwCues.length),2);
  const audio=await page.evaluate(()=>HOCUS.emu.audio());assert.equal(audio.context,"running");assert(!audio.muted);assert(audio.voices.some(Boolean));
  const peak=await page.evaluate(()=>window.__throwPending);assert(peak<64);
  await page.keyboard.press("Escape");await page.waitForFunction(()=>!HOCUS.emu.audio().src&&HOCUS.emu.audio().voices.every(v=>!v));
  assert.deepEqual(errors,[]);console.log("throw-browser-final-demand: held/fresh input, OS repeat, pause, command-grab immunity, audio and teardown passed; peak pending rows "+peak);
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exit(1);});
