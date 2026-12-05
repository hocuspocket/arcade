// Real keyboard play from title to an earned cameo, saved file, mute and Home.
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(__dirname,'final-demand-preview/clerk');fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),page=await browser.newPage({viewport:{width:1200,height:950}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.addInitScript(()=>{let api;window.__clerkCalls=[];Object.defineProperty(window,'HOCUS',{configurable:true,get:()=>api,set:original=>{const wrapped=function(arg){const con=original(arg),seq=con.snd.seq;con.snd.seq=rows=>{window.__clerkCalls.push({tick:con.tick,remaining:window.__clerkStats?.().clerk?.remaining,muted:HOCUS.emu.audio().muted,rows:JSON.parse(JSON.stringify(rows))});seq(rows);};return con;};Object.assign(wrapped,original);wrapped.run=(game,digest,stats)=>{window.__clerkStats=stats;window.__clerkDigest=digest;return original.run(game,digest,stats);};api=wrapped;}});});
 const url=pathToFileURL(path.join(root,'index.html')).href+'?dev&start=title&seed=31';await page.goto(url);await page.locator('.cart[data-slot="4"]').click();await page.waitForFunction(()=>window.__clerkStats?.().mode===0);
 const ticks=async n=>{const t=await page.evaluate(()=>window.__HOCUS_TICK);await page.waitForFunction(a=>window.__HOCUS_TICK>=a[0]+a[1],[t,n]);};
 const held=new Set();const keys=async desired=>{for(const k of held)if(!desired.includes(k)){await page.keyboard.up(k);held.delete(k);}for(const k of desired)if(!held.has(k)){await page.keyboard.down(k);held.add(k);}};
 const press=async k=>{await keys([k]);await ticks(2);await keys([]);await ticks(2);};
 const view=()=>page.evaluate(()=>{const d=new Int32Array(256);window.__clerkDigest(d);return {s:window.__clerkStats(),d:Array.from(d),tick:window.__HOCUS_TICK};});
 let paused=false,earned=null,attack=false,iterations=0;const begin=Date.now();
 while(Date.now()-begin<160000){
  const {s,d}=await view();iterations++;
  if(s.save.clerk){earned=s;break;}
  if(s.clerk&&s.clerk.remaining>60&&s.clerk.remaining<=86&&!paused){
   await keys([]);await press('Enter');await page.waitForFunction(()=>window.__clerkStats().paused);const before=await view(),calls=await page.evaluate(()=>window.__clerkCalls.length);await ticks(35);assert.equal((await view()).s.clerk.remaining,before.s.clerk.remaining);assert.equal(await page.evaluate(()=>window.__clerkCalls.length),calls);
   await press('KeyM');assert((await page.evaluate(()=>HOCUS.emu.audio())).muted);await press('KeyM');assert(!(await page.evaluate(()=>HOCUS.emu.audio())).playing);await page.locator('#screen').screenshot({path:path.join(out,'browser-paused.png')});await press('Enter');paused=true;continue;
  }
  if(s.mode===0&&d[1]>24){await press('Enter');continue;}
  if([1,2,3,5,9].includes(s.mode)&&d[1]>24){await press('KeyJ');continue;}
  if(s.mode!==4||s.phase!==1){await keys([]);await ticks(1);continue;}
  const x=d[8]>>8,ox=d[22]>>8,dist=Math.abs(x-ox);let next=[];
  if(![10,11,12,13,17].includes(s.states[1])&&[0,1,2].includes(s.states[0])&&dist<78&&!attack){next=['ArrowDown','Semicolon'];attack=true;}
  else{attack=false;if(dist>55)next=[x<ox?'ArrowRight':'ArrowLeft'];}
  await keys(next);await ticks(1);
 }
 assert(earned,'normal keyboard match did not earn the file');assert(paused,'cameo pause not reached');await keys([]);
 const cues=await page.evaluate(()=>window.__clerkCalls.filter(e=>JSON.stringify(e.rows)==='[[0,3,140,4,65,1],[0,0,330,7,55,2],[3,2,660,10,50,2]]'));assert.equal(cues.length,1);assert.equal(cues[0].remaining,60);assert.equal(cues[0].muted,false);const audio=await page.evaluate(()=>HOCUS.emu.audio());assert(audio.playing&&audio.src.endsWith('/abyss.mp3'));
 await press('Enter');await page.waitForFunction(()=>window.__clerkStats().paused);await page.locator('#screen').screenshot({path:path.join(out,'browser-earned.png')});await page.keyboard.press('Escape');await page.waitForFunction(()=>!HOCUS.emu.audio().src&&!HOCUS.emu.audio().playing);
 await page.reload();await page.locator('.cart[data-slot="4"]').click();await page.waitForFunction(()=>window.__clerkStats?.().mode===0);assert.equal((await view()).s.save.clerk,1);
 await keys(['KeyL']);await ticks(100);assert.equal((await view()).s.mode,14);await page.locator('#screen').screenshot({path:path.join(out,'browser-file.png')});await keys([]);await ticks(2);await press('KeyL');assert.equal((await view()).s.mode,0);await page.keyboard.press('Escape');await page.waitForFunction(()=>!HOCUS.emu.audio().src&&!HOCUS.emu.audio().playing);assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'browser-validation.json'),JSON.stringify({earned,paused,cues,audio,iterations,errors,keyboard:true,reloadAndHeldInputPassed:true},null,2)+'\n');console.log('clerk-browser-final-demand: real title-to-arcade discovery, pause/mute, native cue, reload/file input and Home passed');
}finally{await browser.close();}})().catch(e=>{console.error(e.stack||e);process.exit(1);});
