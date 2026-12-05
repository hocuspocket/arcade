// The actual browser palette must agree with headless and stop on a physical pause.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),{pathToFileURL}=require("url"),{chromium}=require("playwright");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets"),root=path.resolve(__dirname,".."),out=path.join(__dirname,"final-demand-preview/stage-light");
fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({args:["--autoplay-policy=no-user-gesture-required"]}),report={cases:[]};try{
 for(const stage of A.stages.filter(s=>s.glow)){
  const cfg={start:"practice",p1:"excel",p2:"audit",stage:stage.id,seed:31},it=SIM.boot(cfg,{text:true}),expected={};
  for(let t=0;t<stage.glow.period+2;t++){C.feed(it.input,0);it.game.update();const d=new Int32Array(256);it.cap.digest(d);expected[d[3]%stage.glow.period]=Array.from(it.palette());}it.game.destroy();
  const page=await browser.newPage({viewport:{width:1200,height:950}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>{let api;window.__lightSamples=[];const pal=new Uint8Array(768);window.__lightPalette=pal;
   Object.defineProperty(window,"HOCUS",{configurable:true,get:()=>api,set:original=>{const wrapped=function(arg){const con=original(arg),set=con.gfx.palSet,load=con.gfx.palLoad;con.gfx.palSet=(i,r,g,b)=>{pal[i*3]=r;pal[i*3+1]=g;pal[i*3+2]=b;set(i,r,g,b);};con.gfx.palLoad=arr=>{pal.set(arr);load(arr);};return con;};Object.assign(wrapped,original);wrapped.run=(game,digest,stats)=>{window.__lightStats=stats;const update=game.update;game.update=()=>{update();const d=new Int32Array(256);digest(d);window.__lightSamples.push({phase:d[2],pt:d[3],pal:Array.from(pal)});};return original.run(game,digest,stats);};api=wrapped;}});
  });
  await page.goto(pathToFileURL(root+"/index.html").href+"?dev&"+new URLSearchParams(cfg));await page.locator('.cart[data-slot="4"]').click();await page.waitForFunction(n=>window.__lightSamples.length>=n,stage.glow.period+1);
  let samples=await page.evaluate(()=>window.__lightSamples.splice(0));assert(samples.length>=stage.glow.period+1);for(const s of samples){assert.equal(s.phase,1);assert.deepEqual(s.pal,expected[s.pt%stage.glow.period]);}
  const variety=new Set(Object.values(expected).map(p=>JSON.stringify(p))).size;assert(variety>1);assert.equal(new Set(samples.map(s=>JSON.stringify(s.pal))).size,variety,"complete browser palette cycle");await page.keyboard.press("Enter");await page.waitForFunction(()=>window.__lightStats().paused);const paused=await page.evaluate(()=>Array.from(window.__lightPalette));const before=await page.evaluate(()=>window.__lightSamples.length);await page.waitForFunction(n=>window.__lightSamples.length>n+35,before);assert.deepEqual(await page.evaluate(()=>Array.from(window.__lightPalette)),paused);await page.locator("#screen").screenshot({path:out+"/browser-"+stage.id+"-paused.png"});
  await page.keyboard.press("Enter");await page.waitForFunction(()=>!window.__lightStats().paused);await page.waitForFunction(p=>JSON.stringify(Array.from(window.__lightPalette))!==JSON.stringify(p),paused);await page.keyboard.press("Escape");await page.waitForFunction(()=>!HOCUS.emu.audio().src);assert.deepEqual(errors,[]);report.cases.push({stage:stage.id,paletteSamples:samples.length,physicalPause:true,resume:true,home:true});await page.close();console.log("browser "+stage.id+": palette agreement, pause, resume and Home passed");
 }
 fs.writeFileSync(out+"/browser-validation.json",JSON.stringify(report,null,2)+"\n");
}finally{await browser.close();}})().catch(e=>{console.error(e.stack||e);process.exit(1);});
