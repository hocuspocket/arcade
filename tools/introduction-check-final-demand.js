// Individual pre-fight gestures, dialogue timing, skip controls and native cues.
"use strict";
const assert = require("assert"), fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const SIM = require("./sim-final-demand"), C = require("./sim-common"), A = require("../games/final-demand/assets");
const root = path.resolve(__dirname, ".."), out = path.join(__dirname, "final-demand-preview/introductions");
const rel = "games/final-demand/game.js", raw = fs.readFileSync(path.join(root, rel), "utf8");
const source = raw.replace("update: update, draw: draw,", "update: update, draw: draw, __intro:{state:S,go:go,pose:introPose,sounds:SFX,names:INTRO_SOUNDS},");
fs.mkdirSync(out, {recursive:true});
let checks = 0, pictures = 0;
const programs = {};
function check(name, fn) { fn(); checks++; console.log("ok " + name); }
function boot(id, slot, kind) {
  const p1 = slot ? "excel" : id, p2 = slot ? id : "audit";
  const it = SIM.boot({start:"practice",p1,p2,stage:A.fighters.find(f=>f.id===id).stage,seed:41}, {text:true,sources:{[rel]:source}});
  it.q = it.game.__intro; it.q.state.kind = kind; it.q.go(3); it.cues = [];
  const seq = it.cap.con.snd.seq;
  it.cap.con.snd.seq = rows => { const name = Object.keys(it.q.sounds).find(k=>it.q.sounds[k]===rows); it.cues.push({name,t:it.q.state.t,pose:it.q.pose(slot)}); seq(rows); };
  return it;
}
function shot(it, name) {
  const before = new Int32Array(256), after = new Int32Array(256), n = it.cap.digest(before), rng = it.emu.rngState();
  const pal = Buffer.from(it.palette()), save = Buffer.from(it.cap.con.save.read());
  it.game.draw(); const pixels = Buffer.from(it.emu.fb()); it.game.draw();
  assert.equal(it.cap.digest(after), n); assert.deepEqual(before, after); assert.equal(it.emu.rngState(), rng);
  assert.deepEqual(Buffer.from(it.emu.fb()), pixels); assert.deepEqual(Buffer.from(it.palette()), pal); assert.deepEqual(Buffer.from(it.cap.con.save.read()), save);
  C.snapshot(it, path.join(out, name + ".png"), 3); pictures++;
}
for (const f of A.fighters) check(f.id + " speaks with its own gesture in either slot", () => {
  const bank = require("../games/final-demand/banks/" + f.id), i1=A.frames.indexOf("intro1"), i2=A.frames.indexOf("intro2");
  assert(i1>=0 && i2>=0); assert.notDeepEqual(bank.frames[i1].data, bank.frames[i2].data);
  for (const slot of [0,1]) {
    const it=boot(f.id,slot,0), start=slot*180;
    for (let t=0;t<=360;t++) {
      const local=t-start, want=local<18||local>=144?-1:local<42||local>=132?i1:i2;
      assert.equal(it.q.pose(slot),want,f.id+" pose at "+t);
      if ([0,30,60,150].includes(local)) shot(it,f.id+"-p"+slot+"-"+local);
      for (const index of [i1,i2]) {
        const spr=bank.frames[index], flip=slot===1, x=slot?240:80;
        const left=x-(flip?spr.w-1-spr.ax:spr.ax), top=228-spr.ay;
        assert(left>=0&&left+spr.w<=320,f.id+" clips horizontally"); assert(top>=51,f.id+" head crosses title");
      }
      SIM.run(it,1);
    }
    assert.equal(it.cap.stats().mode,4); const own=it.q.names[f.id];
    const expected=slot?222:42;
    assert(it.cues.some(c=>c.name===own&&c.t===expected&&c.pose===i2),f.id+" sound follows its second pose");
    assert.equal(it.cues.filter(c=>Object.values(it.q.names).includes(c.name)).length,2);
    programs[own]=it.q.sounds[own]; it.game.destroy();
  }
});
check("versus and practice finish both gestures before the existing automatic start", () => {
  for (const kind of [1,2]) {
    const it=boot("redacted",1,kind); SIM.run(it,150); assert.equal(it.cap.stats().mode,3);
    assert.deepEqual(it.cues.filter(c=>c.name&&c.name.startsWith("intro")).map(c=>c.t),[30,96]);
    assert.equal(it.q.pose(0),-1); assert.equal(it.q.pose(1),-1); SIM.run(it,1); assert.equal(it.cap.stats().mode,4); it.game.destroy();
  }
});
check("skip controls start the fight without a gesture sound on that same tick", () => {
  for (const kind of [0,1,2]) for (const key of ["a","start"]) {
    const it=boot("vat",1,kind), tick=kind===0?42:30; SIM.run(it,tick-1);
    const bit=1<<SIM.KEY[key]; SIM.run(it,1,[bit|(bit<<16)]);
    assert.equal(it.cap.stats().mode,4); assert(!it.cues.some(c=>c.name&&c.name.startsWith("intro"))); it.game.destroy();
  }
});
check("nine small native cues are distinct, deterministic and leave silent tails", () => {
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),"tk-intros-")), waves=[], peaks={};
  try {
    const binary=path.join(temp,"render"); cp.execFileSync("cc",["-O2","-std=c99","-I"+path.join(root,"firmware/console"),path.join(__dirname,"render-chip-sequence.c"),path.join(root,"firmware/console/snd.c"),"-o",binary]);
    for (const [name,rows] of Object.entries(programs)) {
      const input=rows.length+"\n"+rows.map(r=>r.join(" ")).join("\n")+"\n", wav=cp.execFileSync(binary,[],{input});
      assert.deepEqual(wav,cp.execFileSync(binary,[],{input})); let peak=0,tail=0;
      for(let i=44;i<wav.length;i+=2){const v=Math.abs(wav.readInt16LE(i));peak=Math.max(peak,v);if(i>22094)tail=Math.max(tail,v);}
      assert(peak>100&&peak<6000,name+" peak "+peak);assert.equal(tail,0);waves.push(wav.toString("base64"));peaks[name]=peak;
      fs.writeFileSync(path.join(out,name+".wav"),wav);
    }
    assert.equal(new Set(waves).size,9);fs.writeFileSync(path.join(out,"native-cues.json"),JSON.stringify(peaks,null,2)+"\n");
  } finally {fs.rmSync(temp,{recursive:true,force:true});}
});
console.log("introduction-check-final-demand: "+checks+" checks, "+pictures+" pure screens and nine native cues passed");
