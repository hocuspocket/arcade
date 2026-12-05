// Real-pad arcade losses, retry deadlines, persistent summaries and native audio.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),os=require("os"),{execFileSync}=require("child_process");
const SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const out=path.join(__dirname,"final-demand-preview","appeal");fs.mkdirSync(out,{recursive:true});
let checks=0,pictures=0;
const mask=keys=>keys.reduce((n,k)=>n|(1<<SIM.KEY[k]),0);
function tick(it,held=[],edges=[]){SIM.run(it,1,[mask(held)|(mask(edges)<<16)]);}
function wait(it,n,held=[]){SIM.run(it,n,Array(n).fill(mask(held)));}
function press(it,key){tick(it,[key],[key]);tick(it);}
function watch(it){
  const gfx=it.cap.con.gfx,glyphs=it.ctx.window.ROM.font.glyphs,seq=it.cap.con.snd.seq;
  it.words=[];it.sounds=[];it.cap.con.snd.seq=rows=>{it.sounds.push(JSON.parse(JSON.stringify(rows)));seq(rows);};
  const blit=gfx.blit;gfx.blit=function(s,x,y,flip,remap){
    const mode=it.cap.stats().mode;
    if(mode===6||mode===8)assert(x-s.ax>=8&&x-s.ax+s.w<=174&&y-s.ay>=60&&y-s.ay+s.h<=205,"the fallen fighter overlaps a panel");
    blit(s,x,y,flip,remap);
  };
  for(const key of ["text","textC","textR"]){const original=gfx[key];gfx[key]=function(s,x,y,c,scale){
    const sc=scale||1,w=(s.length*6-1)*sc,left=key==="textC"?x-(w>>1):key==="textR"?x-w:x;
    assert(left>=0&&left+w<=320&&y>=0&&y+7*sc<=240,s+" leaves the display");
    for(const ch of s.toUpperCase())assert(glyphs[ch],"missing glyph "+ch);
    it.words.push(s);original(s,x,y,c,scale);
  };}
  return it;
}
function boot(cfg={}){return watch(SIM.boot(Object.assign({start:"continue",p1:"excel",rung:"6",appeals:"3",seed:"21"},cfg),{text:true}));}
function shot(it,name){const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState();
  it.cap.digest(a);it.game.draw();it.game.draw();it.cap.digest(b);assert.deepEqual(b,a);assert.equal(it.emu.rngState(),rng);
  C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function palette(it,id,slot,alt){const b=require("../games/final-demand/banks/"+id),base=A.bands[slot]*3;assert.deepEqual(it.palette().slice(base,base+144),alt?b.alt:b.pal);}
function check(name,fn){fn();checks++;console.log("ok "+name);}
for(const [index,f] of A.fighters.filter(f=>f.playable).entries())check(f.id+" has a readable appeal and persistent summary, then begins a fresh run",()=>{
  const it=boot({p1:f.id,rung:String(index)});wait(it,30);shot(it,f.id+"-appeal");wait(it,14);shot(it,f.id+"-appeal-pose-2");
  assert(it.words.includes(A.story.fighters[f.id].appeal));palette(it,f.id,"p1",false);
  const stage=it.cap.stats().setup.stage,bg=require("../games/final-demand/banks/stage-"+stage);
  assert.deepEqual(Array.from(it.palette().slice(A.bands.stage*3)),Array.from(bg.pal,v=>(v*90)>>8));
  const saved=JSON.stringify(it.cap.stats().save);press(it,"b");assert.equal(it.cap.stats().mode,8);assert.equal(it.cap.stats().arcade.appeals,3);
  wait(it,30);shot(it,f.id+"-closed");assert(it.words.includes(A.story.fighters[f.id].setback));
  const before=JSON.stringify(it.cap.stats()),rng=it.emu.rngState();wait(it,900);assert.equal(JSON.stringify(it.cap.stats()),before);assert.equal(it.emu.rngState(),rng);
  assert.equal(JSON.stringify(it.cap.stats().save),saved);press(it,"a");assert.equal(it.cap.stats().mode,2);assert.equal(it.cap.stats().setup.cursors[0],index);
  assert.deepEqual(it.palette().slice(A.bands.stage*3),A.portraitPal);press(it,"a");assert.equal(it.cap.stats().mode,9);
  assert.equal(it.cap.stats().rung,0);assert.equal(it.cap.stats().arcade.appeals,3);assert.equal(it.cap.stats().arcade.bonusSeen,0);
  wait(it,24);press(it,"start");wait(it,24);press(it,"start");assert.equal(it.cap.stats().mode,4);assert.equal(it.cap.stats().cpuLevel,0);
  assert.equal(it.cap.stats().p1,f.id);palette(it,f.id,"p1",false);assert.equal(JSON.stringify(it.cap.stats().save),saved);it.game.destroy();
});
check("a held attack cannot spend an appeal on entry",()=>{
  for(const before of [0,20]){const it=boot();wait(it,before);tick(it,["a"],["a"]);wait(it,90,["a"]);
    tick(it,["a","start"],["start"]);assert.equal(it.cap.stats().mode,6);assert.equal(it.cap.stats().arcade.appeals,3);
    tick(it);press(it,"a");assert.equal(it.cap.stats().mode,3);assert.equal(it.cap.stats().arcade.appeals,2);it.game.destroy();}
});
check("the final live tick accepts a retry and the deadline closes without spending",()=>{
  for(const ticks of [598,599]){const it=boot();wait(it,ticks);press(it,"start");assert.equal(it.cap.stats().mode,ticks===598?3:8);assert.equal(it.cap.stats().arcade.appeals,ticks===598?2:3);it.game.destroy();}
});
check("an exhausted run closes directly and B restores the title palette",()=>{
  const it=boot({appeals:"0",rung:"7",p1:"nondom"});assert.equal(it.cap.stats().mode,8);wait(it,30);shot(it,"no-appeals");press(it,"b");assert.equal(it.cap.stats().mode,0);
  const temple=require("../games/final-demand/banks/stage-temple");assert.deepEqual(it.palette().slice(A.bands.stage*3),temple.pal);it.game.destroy();
});
check("holding B through closure cannot also dismiss the run summary",()=>{
  const it=boot();wait(it,30);tick(it,["b"],["b"]);wait(it,90,["b"]);assert.equal(it.cap.stats().mode,8);
  tick(it);press(it,"b");assert.equal(it.cap.stats().mode,0);it.game.destroy();
});
check("a real arcade defeat retries the same case and rival with one appeal spent",()=>{
  const r=SIM.match({start:"ladder",p1:"shell",rung:"5",seed:"44",auto:"1"},{limit:30000,text:true}),it=watch(r.inst);
  assert(r.done);assert.equal(r.stats.lastWinner,1);assert.equal(r.stats.mode,6);const before=it.cap.stats();
  wait(it,30);shot(it,"real-defeat");press(it,"start");assert.equal(it.cap.stats().mode,3);assert.equal(it.cap.stats().arcade.appeals,2);
  assert.equal(it.cap.stats().rung,5);assert.equal(it.cap.stats().setup.p2,before.setup.p2);wait(it,24);press(it,"start");
  const next=it.cap.stats();assert.equal(next.mode,4);assert.equal(next.cpuLevel,5);assert.equal(next.fights,before.fights+1);assert.equal(next.matches,before.matches);
  assert.deepEqual(Array.from(next.wins),[0,0]);assert.deepEqual(next.save,before.save);palette(it,next.p2,"p2",next.p1===next.p2);
  const bg=require("../games/final-demand/banks/stage-"+next.setup.stage);assert.deepEqual(it.palette().slice(A.bands.stage*3),bg.pal);it.game.destroy();
});
check("an appeal earned in Break the Seal survives a loss and funds a retry",()=>{
  const it=watch(SIM.boot({start:"bonus",p1:"excel",tier:"1",seed:"21",auto:"0"},{text:true}));wait(it,30);
  for(let n=0;n<3;n++){tick(it,["a"],["a"]);while(it.cap.stats().bonus.power<68-n*7)tick(it,["a"]);tick(it);wait(it,21);}
  assert.equal(it.cap.stats().arcade.appeals,4);wait(it,160);press(it,"a");wait(it,24);press(it,"start");
  let ticks=0;while(it.cap.stats().mode===4&&ticks++<20000)tick(it);
  assert.equal(it.cap.stats().mode,6);assert.equal(it.cap.stats().arcade.appeals,4);assert.equal(it.cap.stats().arcade.bonusSeen,2);
  wait(it,30);shot(it,"earned-appeal");press(it,"a");assert.equal(it.cap.stats().mode,3);assert.equal(it.cap.stats().arcade.appeals,3);assert.equal(it.cap.stats().arcade.bonusSeen,2);it.game.destroy();
});
check("the last three seconds sound once each through the native mixer",()=>{
  const it=boot();wait(it,420);shot(it,"three-seconds");wait(it,180);assert.equal(it.cap.stats().mode,8);assert.equal(it.sounds.length,3);
  assert.deepEqual(it.sounds[0],it.sounds[1]);assert.deepEqual(it.sounds[1],it.sounds[2]);const rows=it.sounds[0];it.game.destroy();
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-appeal-")),root=path.resolve(__dirname,"..");
  try{const binary=path.join(temp,"render");execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
    const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n",wav=execFileSync(binary,[],{input});assert.deepEqual(wav,execFileSync(binary,[],{input}));
    let peak=0,tail=0;for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>wav.length-4410)tail=Math.max(tail,v);}
    assert(peak>500&&peak<12000);assert.equal(tail,0);fs.writeFileSync(path.join(out,"countdown.wav"),wav);console.log("countdown: console peak "+peak);
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
});
console.log("appeal-check-final-demand: "+checks+" checks, "+pictures+" screens and one native countdown cue passed");
