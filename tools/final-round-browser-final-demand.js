// Real score transitions use documented developer shortcuts and public audio.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),{pathToFileURL}=require("url"),{chromium}=require("playwright");
const root=path.resolve(__dirname,".."),out=path.join(__dirname,"final-demand-preview/final-round");fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({args:["--autoplay-policy=no-user-gesture-required"]}),report=[];
try{for(const stage of ["temple","pit","core","castle","abyss","vault","wastes","vat","archive"]){
 const page=await browser.newPage({viewport:{width:1200,height:950}}),errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(()=>{let api;window.__scoreMusic=[];Object.defineProperty(window,"HOCUS",{configurable:true,get:()=>api,set:original=>{const wrapped=function(arg){const con=original(arg),music=con.snd.music;con.snd.music=file=>{window.__scoreMusic.push({file,tick:con.tick});music(file);};return con;};Object.assign(wrapped,original);wrapped.run=(game,digest,stats)=>{window.__scoreStats=stats;return original.run(game,digest,stats);};api=wrapped;}});});
 await page.goto(pathToFileURL(path.join(root,"index.html")).href+"?dev&start=fight&p1=excel&p2=algorithm&level=7&seed=41&stage="+stage);await page.locator('.cart[data-slot="4"]').click();
 const live=async round=>page.waitForFunction(r=>window.__scoreStats&&window.__scoreStats().round===r&&window.__scoreStats().phase===1,round,{timeout:15000});
 const playing=async cue=>page.waitForFunction(c=>{const a=HOCUS.emu.audio();return a.playing&&a.src.endsWith('/audio/'+c+'.mp3')&&a.level>0;},cue,{timeout:15000});
 await live(1);await playing(stage);await page.keyboard.press("KeyE");await page.keyboard.press("KeyT");await live(2);
 assert.deepEqual(await page.evaluate(()=>window.__scoreStats().wins),[1,0]);await page.waitForFunction(()=>window.__scoreStats().hp[0]<1000);await page.keyboard.press("KeyT");
 await page.waitForFunction(()=>window.__scoreStats().round===3,null,{timeout:15000});
 // Keep the audio-only draw fixture at full health despite asynchronous decode
 // and keyboard timing. G is the documented developer invulnerability toggle.
 if(stage==='temple'||stage==='core'||stage==='castle'||stage==='abyss'||stage==='vault'||stage==='wastes'||stage==='vat')await page.keyboard.press('KeyG');
 await playing(stage+"-final");assert.deepEqual(await page.evaluate(()=>window.__scoreStats().wins),[1,1]);
 await page.locator('#screen').screenshot({path:path.join(out,stage+'-browser-final.png')});
 if(stage==='temple'||stage==='core'||stage==='castle'||stage==='abyss'||stage==='vault'||stage==='wastes'||stage==='vat'){
  await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__scoreStats().paused&&!HOCUS.emu.audio().playing);await page.keyboard.press('KeyM');await page.waitForFunction(()=>HOCUS.emu.audio().muted);await page.keyboard.press('KeyM');await page.waitForFunction(()=>!HOCUS.emu.audio().muted);assert(!(await page.evaluate(()=>HOCUS.emu.audio().playing)));await page.keyboard.press('Enter');await playing(stage+'-final');
  await live(3);assert.deepEqual(await page.evaluate(()=>window.__scoreStats().hp),[1000,1400]);await page.keyboard.press('KeyT');await live(4);await playing(stage+'-final');
  assert.deepEqual(await page.evaluate(()=>window.__scoreStats().wins),[1,1]);
  await page.keyboard.press('KeyG');
  assert.equal((await page.evaluate(()=>window.__scoreMusic)).filter(e=>e.file.endsWith(stage+'-final.mp3')).length,1);
  await page.keyboard.press('KeyE');await page.keyboard.press('KeyT');await page.waitForFunction(()=>window.__scoreStats().mode===11,null,{timeout:15000});
  const tick=await page.evaluate(()=>window.__HOCUS_TICK);await page.waitForFunction(t=>window.__HOCUS_TICK>t+30,tick);await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__scoreStats().round===1&&window.__scoreStats().mode===4);await playing(stage);
 }
 const music=await page.evaluate(()=>window.__scoreMusic);assert.equal(music.filter(e=>e.file.endsWith(stage+'-final.mp3')).length,1);await page.keyboard.press('Escape');await page.waitForFunction(()=>!HOCUS.emu.audio().src&&!HOCUS.emu.audio().playing);assert.deepEqual(errors,[]);report.push({stage,music,errors});console.log('browser '+stage+': tied score selects the deciding arrangement');await page.close();
}}finally{await browser.close();}fs.writeFileSync(path.join(out,'browser-validation.json'),JSON.stringify(report,null,2)+'\n');console.log('final-round-browser-final-demand: '+report.length+' arena transitions, pause/mute, tied replay, rematch and Home passed');
})().catch(e=>{console.error(e.stack||e);process.exit(1);});
