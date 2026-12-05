// Physical keyboard movement, actual chip scheduling, mute and teardown.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),{pathToFileURL}=require("url"),{chromium}=require("playwright");
const root=path.resolve(__dirname,".."),out=path.join(__dirname,"final-demand-preview/footsteps"),programs=require("./final-demand-preview/footsteps/programs.json"),A=require("../games/final-demand/assets");
(async()=>{const browser=await chromium.launch({args:["--autoplay-policy=no-user-gesture-required"]}),report={cases:[],maxPending:0};try{
 for(const [id,name] of [["excel","stepShoe"],["bailiff","stepBoot"],["shell","stepClaw"],["nondom","stepCloth"],["vat","stepSludge"],["algorithm","stepMetal"]]){
  const page=await browser.newPage({viewport:{width:1200,height:950}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(programs=>{let api;window.__steps=[];window.__stepPending=0;window.__stepMasters=[];
   const connect=AudioNode.prototype.connect;AudioNode.prototype.connect=function(...args){if(this instanceof GainNode&&args[0] instanceof AudioDestinationNode)window.__stepMasters.push(this);return connect.apply(this,args);};
   Object.defineProperty(window,"HOCUS",{configurable:true,get:()=>api,set:original=>{const wrapped=function(arg){const con=original(arg),seq=con.snd.seq;con.snd.seq=rows=>{const d=new Int32Array(256);if(window.__stepDigest)window.__stepDigest(d);window.__steps.push({name:Object.keys(programs).find(k=>JSON.stringify(programs[k].rows)===JSON.stringify(rows)),tick:con.tick,state:Array.from(d),muted:wrapped.emu.audio().muted});seq(rows);window.__stepPending=Math.max(window.__stepPending,wrapped.emu.audio().pending);};return con;};Object.assign(wrapped,original);wrapped.run=(game,digest,stats)=>{window.__stepStats=stats;window.__stepDigest=digest;return original.run(game,digest,stats);};api=wrapped;}});
  },programs);
  const stage=id==="vat"?"vat":id==="algorithm"?"core":"temple";await page.goto(pathToFileURL(root+"/index.html").href+"?dev&start=practice&p1="+id+"&p2=audit&stage="+stage);await page.locator('.cart[data-slot="4"]').click();await page.waitForFunction(()=>window.__stepStats?.().kind===2);
  const ticks=async n=>{const t=await page.evaluate(()=>window.__HOCUS_TICK);await page.waitForFunction(a=>window.__HOCUS_TICK>=a[0]+a[1],[t,n]);},walk=async key=>{await page.keyboard.down(key);await ticks(50);await page.keyboard.up(key);await ticks(4);};
  await walk("ArrowLeft");await walk("ArrowRight");let calls=await page.evaluate(()=>window.__steps.filter(e=>e.name));assert(calls.length>=4,id+" has audible steps in both directions");assert(calls.every(e=>e.name===name&&e.state[13]===1&&e.state[9]===0&&["walk1","walk4"].includes(A.frames[e.state[18]])));
  await page.keyboard.press("Enter");await ticks(3);const count=await page.evaluate(()=>window.__steps.length);await ticks(25);assert.equal(await page.evaluate(()=>window.__steps.length),count);await page.keyboard.press("Enter");await ticks(4);
  if(id==="excel"){
   await page.keyboard.press("KeyM");await page.waitForFunction(()=>HOCUS.emu.audio().muted);await page.evaluate(()=>window.__steps=[]);await walk("ArrowLeft");calls=await page.evaluate(()=>window.__steps.filter(e=>e.name));assert(calls.length&&calls.every(e=>e.muted));assert.equal(await page.evaluate(()=>window.__stepMasters.at(-1).gain.value),0);
   await page.keyboard.press("KeyM");await page.waitForFunction(()=>!HOCUS.emu.audio().muted);await walk("ArrowRight");assert.equal(await page.evaluate(()=>window.__stepMasters.at(-1).gain.value),1);
  }
  const audio=await page.evaluate(()=>HOCUS.emu.audio());assert.equal(audio.context,"running");assert(audio.playing);report.maxPending=Math.max(report.maxPending,await page.evaluate(()=>window.__stepPending));await page.locator("#screen").screenshot({path:out+"/browser-"+id+".png"});await page.keyboard.press("Escape");await page.waitForFunction(()=>!HOCUS.emu.audio().src&&HOCUS.emu.audio().voices.every(v=>!v));assert.deepEqual(errors,[]);report.cases.push({id,name,steps:calls.length,physicalKeyboard:true,pauseAndHome:true});await page.close();console.log("browser "+id+": footsteps, pause and Home passed");
 }
 assert(report.maxPending<64);fs.writeFileSync(out+"/browser-validation.json",JSON.stringify(report,null,2)+"\n");console.log("footstep-browser-final-demand: six textures, physical keys, master mute and teardown passed; peak pending rows "+report.maxPending);
}finally{await browser.close();}})().catch(e=>{console.error(e.stack||e);process.exit(1);});
