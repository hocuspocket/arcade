// Real-pad boss tells, both facings, isolated from the rest of the rendering.
// Captured sound programs also run through the console's actual C mixer.
"use strict";
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const {execFileSync} = require("child_process");
const SIM = require("./sim-final-demand");
const C = require("./sim-common");
const A = require("../games/final-demand/assets");
const K = SIM.KEY, root = path.resolve(__dirname,"..");
const gamePath = "games/final-demand/game.js";
const original = fs.readFileSync(path.join(root,gamePath),"utf8");
const calls = "drawBossCharge(P[0], camX, sh); drawBossCharge(P[1], camX, sh);";
assert.equal(original.split(calls).length,2);
const plain = original.replace(calls,"");
const outdir = path.join(__dirname,"final-demand-preview","cues");
fs.mkdirSync(outdir,{recursive:true});
const programs = {};
let checks=0;
function read(it) { const d=new Int32Array(256); return Array.from(d.slice(0,it.cap.digest(d))); }
function pixels(it) { it.game.draw(); return Uint8Array.from(it.emu.fb()); }
function mask(keys) { return keys.reduce((v,k)=>v|(1<<K[k]),0); }
function run(pair,n,tape) { for(const it of pair) SIM.run(it,n,tape || []); }
function hold(pair,keys,n) { run(pair,n,Array(n).fill(mask(keys))); }
function press(pair,key,held) { run(pair,1,[mask(held || [])|((1<<K[key])<<16)]); }
function motion(pair,sp) {
  const face=read(pair[0])[17], dirs={2:["down"],4:[face>0?"left":"right"],6:[face>0?"right":"left"]}, tape=[];
  sp.motion.forEach((d,i)=>{
    if(i && d===sp.motion[i-1]) tape.push(0,0);
    for(let j=0;j<3;j++) tape.push(mask(dirs[d]));
  });
  const key=["a","b","d"][sp.button];
  tape[tape.length-1]|=(1<<K[key])|((1<<K[key])<<16);
  run(pair,tape.length,tape);
}
function boot(id) {
  const cfg={start:"practice",p1:id,p2:"excel",stage:id==="vat"?"vat":"core"};
  return [SIM.boot(cfg,{text:true}),SIM.boot(cfg,{text:true,sources:{[gamePath]:plain}})];
}
function compare(pair,visible) {
  const before=read(pair[0]), rng=pair[0].emu.rngState(), lit=pixels(pair[0]), base=pixels(pair[1]);
  assert.deepEqual(pixels(pair[0]),lit,"drawing the charge twice is stable");
  assert.deepEqual(read(pair[0]),before,"drawing the charge changes no state");
  assert.equal(pair[0].emu.rngState(),rng);
  assert.deepEqual(read(pair[0]),read(pair[1]),"the cue does not affect combat");
  assert.deepEqual(Array.from(pair[0].palette()),Array.from(pair[1].palette()));
  const changed=lit.reduce((n,v,i)=>n+(v!==base[i]?1:0),0);
  assert(visible?changed>6:changed===0,"charge pixel count: "+changed);
}
for(const id of ["vat","algorithm"]) for(const sp of A.fighters.find(f=>f.id===id).specials) {
  for(const mirrored of [false,true]) {
    const pair=boot(id), it=pair[0], cue=id+"-"+sp.id;
    if(mirrored) {
      // A real throw puts the dummy behind the boss. Let it recover, then
      // walk back into range; this also exercises mirrored charge anchors.
      hold(pair,["right"],80); press(pair,"d",["right"]); run(pair,160);
      hold(pair,["left"],80); run(pair,1);
      assert.equal(read(it)[17],-1,"crossing over sets the left-facing motion");
    }
    const throws=it.cap.stats().throws, played=[], seq=it.cap.con.snd.seq;
    it.cap.con.snd.seq=rows=>{played.push(JSON.parse(JSON.stringify(rows)));seq(rows);};
    motion(pair,sp);
    assert.equal(it.cap.stats().training.move,sp.name);
    assert.equal(it.cap.stats().throws,throws,"a windup cannot grab immediately");
    assert.equal(played.length,1,"one warning program starts with the move");
    if(programs[cue]) assert.deepEqual(played[0],programs[cue].rows);
    else programs[cue]={rows:played[0],windup:sp.seq[1]};
    const middle=(sp.seq[1]>>1)-1;
    run(pair,middle); compare(pair,true);
    C.snapshot(it,path.join(outdir,cue+(mirrored?"-left":"-right")+".png"),3);
    // Pausing never restarts the warning or advances its phase.
    const step=read(it).slice(15,17); press(pair,"start"); run(pair,24);
    assert.deepEqual(read(it).slice(15,17),step); press(pair,"start"); compare(pair,true);
    assert.equal(played.filter(rows=>JSON.stringify(rows)===JSON.stringify(programs[cue].rows)).length,1,"resuming does not restart the warning");
    run(pair,sp.seq[1]-2-middle); compare(pair,false);
    if(id==="vat" && sp.id==="reverse" && mirrored) assert.equal(it.cap.stats().throws,throws+1,"the grab resolves after its tell");
    for(const item of pair) item.game.destroy();
    checks++; console.log(cue+(mirrored?" left":" right")+": windup, release, pause and draw purity passed");
  }
}
assert.equal(new Set(Object.values(programs).map(p=>JSON.stringify(p.rows))).size,6,"each special has a distinct cue");
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-cues-"));
try {
  const binary=path.join(temp,"render");
  execFileSync("cc",["-O2","-std=c99","-Wall","-Wextra","-I"+path.join(root,"firmware/console"),
    path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
  const pcm=[];
  for(const [id,p] of Object.entries(programs)) {
    let tick=0,end=0;
    for(const row of p.rows) { assert(row.every(Number.isInteger)); tick+=row[0]; end=Math.max(end,tick+row[3]); }
    assert(end<=p.windup,id+" warning fits inside startup");
    const input=p.rows.length+"\n"+p.rows.map(row=>row.join(" ")).join("\n")+"\n";
    const wav=execFileSync(binary,[],{input}), again=execFileSync(binary,[],{input});
    assert.deepEqual(wav,again,id+" console synthesis is repeatable");
    assert.equal(wav.toString("ascii",0,4),"RIFF"); assert.equal(wav.readUInt32LE(24),22050);
    let peak=0,tail=0;
    for(let i=44;i<wav.length;i+=2) {
      const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);
      if(i>44+22050) tail=Math.max(tail,v);
    }
    assert(peak>500 && peak<12000,id+" has usable level and mixing headroom: "+peak);
    assert.equal(tail,0,id+" ends in silence");
    fs.writeFileSync(path.join(outdir,id+".wav"),wav); pcm.push(wav.subarray(44));
    console.log(id+": "+end+" ticks, console peak "+peak);
  }
  const data=Buffer.concat(pcm), header=Buffer.from(fs.readFileSync(path.join(outdir,Object.keys(programs)[0]+".wav")).subarray(0,44));
  header.writeUInt32LE(36+data.length,4);header.writeUInt32LE(data.length,40);
  fs.writeFileSync(path.join(outdir,"boss-cues.wav"),Buffer.concat([header,data]));
  fs.writeFileSync(path.join(outdir,"programs.json"),JSON.stringify(programs,null,2)+"\n");
} finally { fs.rmSync(temp,{recursive:true,force:true}); }
console.log("cue-check-final-demand: "+checks+" facing/phase checks and six console-rendered sound cues passed");
