// Enter and interrupt the real idle demo through ordinary pad input.
"use strict";
const assert=require("assert"),fs=require("fs"),path=require("path"),SIM=require("./sim-final-demand"),C=require("./sim-common"),A=require("../games/final-demand/assets");
const rel="games/final-demand/game.js",raw=fs.readFileSync(path.join(__dirname,"..",rel),"utf8"),marker="update: update, draw: draw,";
assert.equal(raw.split(marker).length,2);
const source=raw.replace(marker,marker+" __demo:{state:S,fight:FT,music:function(){return musicNow;}},");
const out=path.join(__dirname,"final-demand-preview/demo-handoff");fs.mkdirSync(out,{recursive:true});
const prompt="CPU DEMO / A OR START TO PLAY",save=new Uint8Array(256);save[0]=75;save[1]=1;save[2]=3;save[3]=8;save[10]=18;save[11]=3;save[12]=12;save[13]=1;
let checks=0,pictures=0;const rows=[];
function boot(seed,cfg){
 const it=SIM.boot(Object.assign({seed},cfg),{text:true,save,sources:{[rel]:source}});it.q=it.game.__demo;it.text=[];
 const original=it.cap.con.gfx.textC;it.cap.con.gfx.textC=(s,x,y,c,scale)=>{it.text.push({s,x,y,scale:scale||1});original(s,x,y,c,scale);};return it;
}
function press(it,key){const bit=1<<SIM.KEY[key];SIM.run(it,1,[bit|(bit<<16)]);}
function unchangedSave(it){assert.deepStrictEqual(Buffer.from(it.cap.con.save.read()),Buffer.from(save));}
function shot(it,name,wantPrompt){
 const a=new Int32Array(256),b=new Int32Array(256),rng=it.emu.rngState(),pal=Buffer.from(it.palette());it.cap.digest(a);
 it.text=[];it.game.draw();const pixels=Buffer.from(it.emu.fb()),calls=JSON.parse(JSON.stringify(it.text));it.text=[];it.game.draw();it.cap.digest(b);
 assert.deepStrictEqual(a,b);assert.equal(it.emu.rngState(),rng);assert.deepStrictEqual(Buffer.from(it.palette()),pal);assert.deepStrictEqual(Buffer.from(it.emu.fb()),pixels);assert.deepStrictEqual(it.text,calls);unchangedSave(it);
 const found=calls.filter(t=>t.s===prompt);assert.equal(found.length,wantPrompt?1:0,name+" demo prompt");
 if(wantPrompt){const t=found[0],w=prompt.length*6-1;assert(t.x-(w>>1)>=0&&t.x+(w>>1)<320&&t.y+7<=240);for(const ch of prompt)assert(it.ctx.window.ROM.font.glyphs[ch]);assert.equal(t.y,[0,3,5].includes(it.q.fight.phase)?227:231);}
 C.snapshot(it,path.join(out,name+".png"),3);pictures++;
}
function check(name,fn){fn();checks++;console.log("ok "+name);}
check("idle title enters the seeded CPU demo after exactly 901 ticks",()=>{
 const it=boot(31);SIM.run(it,900);assert.equal(it.q.state.mode,0);assert.equal(it.cap.stats().fights,0);SIM.run(it,1);
 assert.equal(it.q.state.mode,4);assert.equal(it.q.state.kind,3);assert.equal(it.cap.stats().fights,1);assert.equal(it.cap.stats().p1,"excel");assert.equal(it.cap.stats().p2,"bailiff");shot(it,"idle-entry",true);it.game.destroy();
});
const phases=[{name:"intro",phase:0},{name:"fight",phase:1},{name:"hitstop",hitstop:true},{name:"knockout",phase:2},{name:"round-over",phase:3},{name:"finish-window",phase:4},{name:"final-demand",phase:5,seed:1}];
for(const target of phases)for(const key of ["a","start"])check(key+" leaves "+target.name+" for the mode menu without a second press",()=>{
 const it=boot(target.seed||31);let reached=0;
 SIM.run(it,18000,null,0,t=>{if(it.q.state.kind===3&&(target.hitstop?it.q.fight.hitstop>0:it.q.fight.phase===target.phase)){reached=t+1;return false;}});assert(reached,target.name+" must occur naturally");
 shot(it,target.name+"-"+key+"-demo",true);const matches=it.cap.stats().matches;press(it,key);
 assert.equal(it.q.state.mode,1);assert.equal(it.q.state.kind,0);assert.equal(it.q.state.menu,0);assert.equal(it.q.state.paused,false);assert.equal(it.q.music(),A.music.title);assert.equal(it.cap.stats().matches,matches);unchangedSave(it);
 shot(it,target.name+"-"+key+"-menu",false);const held=1<<SIM.KEY[key];SIM.run(it,30,Array(30).fill(held));assert.equal(it.q.state.mode,1,"held entry must not select a mode");
 SIM.run(it,1);press(it,key);assert.equal(it.q.state.mode,2,"a fresh press opens fighter selection");assert.equal(it.q.state.kind,0);unchangedSave(it);rows.push({phase:target.name,key,tick:reached});it.game.destroy();
});
check("an unattended full demo preserves earned records and returns to title",()=>{
 const it=boot(1);let finished=0;SIM.run(it,18000,null,0,t=>{if(it.cap.stats().matches===1){finished=t+1;return false;}});assert(finished);assert.equal(it.q.state.mode,0);assert.equal(it.q.state.kind,0);assert.equal(it.cap.stats().finishers,1);unchangedSave(it);shot(it,"automatic-title",false);
 SIM.run(it,900);assert.equal(it.q.state.mode,0);SIM.run(it,1);assert.equal(it.q.state.kind,3);assert.equal(it.cap.stats().fights,2);unchangedSave(it);it.game.destroy();
});
check("returning from a previously selected mode resets the demo handoff to arcade",()=>{
 const it=boot(31);press(it,"start");press(it,"down");press(it,"down");assert.equal(it.q.state.menu,2);press(it,"b");SIM.run(it,901);assert.equal(it.q.state.kind,3);press(it,"a");assert.equal(it.q.state.mode,1);assert.equal(it.q.state.menu,0);it.game.destroy();
});
check("human practice retains its pause and attack controls without the demo prompt",()=>{
 const it=boot(31,{start:"practice",p1:"excel",p2:"audit"});shot(it,"human-practice",false);press(it,"start");assert.equal(it.q.state.mode,4);assert(it.q.state.paused);press(it,"start");assert(!it.q.state.paused);press(it,"a");assert.equal(it.q.state.mode,4);assert.equal(it.q.state.kind,2);unchangedSave(it);it.game.destroy();
});
fs.writeFileSync(path.join(out,"focused-validation.json"),JSON.stringify({checks,pictures,interruptions:rows.length,rows},null,2)+"\n");
console.log("demo-check-final-demand: "+checks+" checks, "+rows.length+" real demo interruptions and "+pictures+" render-pure screens passed");
