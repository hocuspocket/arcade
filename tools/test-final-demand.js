// Unit checks for cartridge 05, Final Demand: the generated files match the sources,
// the tables hold together, the pure rules (motions, blocking, damage scaling, the
// clock) behave, and the cartridge runs headless: a whole match ends, the same seed
// plays the same match, and the pad's inputs reach the fighter.
//
//   node tools/test-final-demand.js
"use strict";

const fs = require("fs");
const path = require("path");
const B = require("./build-final-demand.js");
const SIM = require("./sim-final-demand.js");
const A = require("../games/final-demand/assets.js");

let pass = 0, fail = 0;
function ok(c, what) { if (c) pass++; else { fail++; console.error("FAIL " + what); } }
function eq(got, want, what) { ok(got === want, what + ": want " + JSON.stringify(want) + ", got " + JSON.stringify(got)); }

/* ===== the generated files are what the sources make ===== */
const built = B.buildAll();
Object.keys(built.files).forEach(function (rel) {
  const p = path.join(__dirname, "..", "games", "final-demand", rel);
  ok(fs.existsSync(p) && fs.readFileSync(p, "utf8") === built.files[rel], rel + " is up to date (run npm run build-final-demand)");
});

/* ===== tables ===== */
eq(A.fighters.length, 9, "eight public rivals and one witness");
eq(A.fighters.filter(function (f) { return f.playable; }).length, 6, "six playable");
eq(A.stages.length, 9, "eight public stages and the sealed archive");
eq(A.ladder.rungs.length, 8, "eight rungs");
eq(A.ladder.ai.length, 8, "an AI table per level");
eq(A.portraits.length, 9, "a portrait per fighter");
const portraitAtlas = B.decodeIndexedPNG(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/portraits.png")), "portraits.png");
const portraitMeta = require("../games/final-demand/src/portraits.json");
A.fighters.forEach(function (f, i) {
  const card = A.portraits[i], extra = f.secret ? B.decodeIndexedPNG(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/fighters/" + f.id + ".portrait.png")), f.id + " portrait") : null;
  const image = extra || portraitAtlas, r = extra ? {x:0,y:0,w:40,h:48} : portraitMeta[f.id];
  ok(r && card.w === 40 && card.h === 48, f.id + " has a dedicated 40 x 48 portrait");
  ok(card.data.every(function (v, p) {
    const src = image.px[(r.y + Math.floor(p / 40)) * image.w + r.x + p % 40];
    return v === (src ? src + 128 : 0);
  }), f.id + " portrait decodes exactly into the stage palette band");
});
ok(A.portraitPal.every(function (v, i) { return v === portraitAtlas.plte[i]; }), "portrait palette matches the shared atlas");
const names = A.frames;
const cropSample = {w:3,h:3,ax:2,ay:2,data:Uint8Array.from([1,2,3,4,5,6,7,8,9])};
const cropped = B.cropFrame(cropSample, [1,1,2,2], "sample");
ok(cropped.w === 2 && cropped.h === 2 && cropped.ax === 1 && cropped.ay === 1 && String(cropped.data) === "5,6,8,9", "frame crop preserves source pixels and world anchors");
for (const rect of [[0,0,4,3],[-1,0,2,2],[0,0,0,2],[0,0,2.5,2],[0,0,2],[0,2,2,2],null]) {
  let rejected = false;
  try { B.cropFrame(cropSample, rect, "sample"); } catch (e) { rejected = /invalid frame crop/.test(e.message); }
  ok(rejected, "invalid frame crop is rejected: " + JSON.stringify(rect));
}
ok(names.indexOf("stance") >= 0 && names.indexOf("idle1") === 0, "the frame list starts with the idle loop and has the stance");
const finaleMeta = require("../games/final-demand/src/fx-finales.json");
const finaleAtlas = B.decodeIndexedPNG(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/fx-finales.png")), "fx-finales.png");
const finaleMap = [0].concat(finaleMeta.colours.map(function (c) { return A.fx[c]; }));
eq(new Set(A.fighters.filter(function (f) { return f.playable; }).map(function (f) { return f.finisher.fx; })).size, 6, "each playable fighter has a distinct finisher effect");
ok(!A.effects.finales, "finisher props load with the fighter banks, not all at once as shared effects");
A.fighters.forEach(function (f) {
  ok(fs.existsSync(path.join(__dirname, "..", "games", "final-demand", "banks", f.id + ".js")), f.id + " has a bank");
  const bank = require("../games/final-demand/banks/" + f.id + ".js");
  eq(bank.frames.length, names.length, f.id + " has every frame");
  eq(bank.from, "art", f.id + " uses painted art, not a stand-in");
  const atlas = B.decodeIndexedPNG(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/fighters", f.id + ".png")), f.id);
  const rects = JSON.parse(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/fighters", f.id + ".frames.json"), "utf8")).frames;
  const sources = {};
  Object.keys(rects).forEach(function (n) { sources[n] = { atlas: atlas, rect: rects[n] }; });
  const sourceFighter = require("../games/final-demand/src/fighters/" + f.id + ".js");
  (sourceFighter.framePatches || []).forEach(function (patch) {
    const img = B.decodeIndexedPNG(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/fighters", patch + ".png")), patch);
    const meta = JSON.parse(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/fighters", patch + ".frames.json"), "utf8"));
    Object.keys(meta.frames).forEach(function (n) { sources[n] = { atlas: img, rect: meta.frames[n] }; });
  });
  Object.keys(sourceFighter.frameCrops || {}).forEach(function (n) {
    const r = sources[n].rect, c = sourceFighter.frameCrops[n];
    sources[n].rect = {x:r.x+c[0],y:r.y+c[1],w:c[2],h:c[3],ax:r.ax-c[0],ay:r.ay-c[1]};
  });
  eq(bank.pal.length, 48 * 3, f.id + " has 48 colours");
  ok(bank.pal.every(function (v, i) { return v === atlas.plte[i + 3]; }), f.id + " retains its original native palette after supplemental poses");
  eq(bank.alt.length, 48 * 3, f.id + " has 48 mirror colours");
  const props = require("../games/final-demand/src/sheets.json").props || [];
  bank.frames.forEach(function (fr, i) {
    if (props.indexOf(names[i]) >= 0) { ok(fr.w === 1 || (fr.ax > 0 && fr.ay > 0), f.id + " prop " + names[i] + " is empty or anchored at its middle"); return; }
    const source = sources[names[i]], src = source && source.rect;
    if (src) {
      let same = fr.w === src.w && fr.h === src.h && fr.ax === src.ax && fr.ay === src.ay;
      for (let y = 0; y < fr.h && same; y++) for (let x = 0; x < fr.w; x++) {
        if ((fr.data[y * fr.w + x] & 63) !== source.atlas.px[(src.y + y) * source.atlas.w + src.x + x]) { same = false; break; }
      }
      ok(same, f.id + " " + names[i] + " shared-pixel bank decodes to its authored atlas and anchor");
    }
    let maxv = 0;
    for (let k = 0; k < fr.data.length; k++) if ((fr.data[k] & 63) > maxv) maxv = fr.data[k] & 63;   // the top two bits are rim-light tags
    ok(maxv <= 48, f.id + " frame " + names[i] + " stays inside 48 colours");
    /* a frame drawn in the air (the top of an uppercut) keeps its height: its feet anchor sits below it */
    ok(fr.ax >= -8 && fr.ax < fr.w + 8 && fr.ay >= 0 && fr.ay < fr.h + 96, f.id + " frame " + names[i] + " has its anchor on or near it");
    ok(bank.hurt[i * 4 + 3] <= 0 && bank.hurt[i * 4 + 1] < bank.hurt[i * 4 + 3], f.id + " frame " + names[i] + " has a hurtbox above the feet");
  });
  Object.keys(f.moves).forEach(function (k) {
    const m = f.moves[k];
    ok(m.seq.length % 3 === 0 && m.seq.length > 0, f.id + "." + k + " has whole steps");
    if (k !== "throw") ok(m.seq.some(function (v, i) { return i % 3 === 2 && v === 1; }), f.id + "." + k + " has an active step");
  });
  /* a shot flies over a crouch and into a standing body (its box is 7 px either side of shotY);
     a boss is a giant and does not duck what a person ducks */
  const ci = names.indexOf("crouch"), si = names.indexOf("stance");
  if (!f.boss || f.secret) ok(-bank.hurt[ci * 4 + 1] < A.rules.shotY - 7, f.id + " ducks a shot: its crouch (" + (-bank.hurt[ci * 4 + 1]) + " px) is under it");
  ok(-bank.hurt[si * 4 + 1] > A.rules.shotY + 7, f.id + " standing is hit by a shot");
  eq(f.specials.length, 3, f.id + " has three specials");
  f.specials.forEach(function (s) { ok(s.motion.length >= 1 && s.motion.length <= 3, f.id + " " + s.name + " has a short motion"); });
  const paintedShots = f.specials.filter(s => s.shotArt >= 0);
  if (sourceFighter.projectileArt) {
    const meta = require("../games/final-demand/src/fighters/" + f.id + "-projectiles.frames.json");
    const img = B.decodeIndexedPNG(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/fighters", f.id + "-projectiles.png")), f.id + " projectiles");
    eq(bank.shots.length, paintedShots.length, f.id + " carries only its own projectile groups");
    paintedShots.forEach(s => {
      const group = bank.shots[s.shotArt], ref = meta.groups[s.shotArt];
      ok(!!group && !!ref, s.name + " selects its authored group");
      for (const phase of ["flight", "burst"]) {
        eq(group[phase].length, 4, s.name + " has four " + phase + " frames");
        eq(new Set(group[phase].map(fr => Buffer.from(fr.data).toString("base64"))).size, 4, s.name + " animates every " + phase + " frame");
        group[phase].forEach((fr, i) => {
          const r = meta.frames[ref[phase][i]];
          ok(fr.w === r.w && fr.h === r.h && fr.ax === r.ax && fr.ay === r.ay && fr.data.every((v, p) => v === img.px[(r.y + Math.floor(p / r.w)) * img.w + r.x + p % r.w]), s.name + " " + phase + i + " decodes to the native atlas");
          ok(fr.data.some(v => v) && fr.data.every(v => v <= 48), s.name + " effect stays in its owner palette");
          if (s.low) eq(fr.h - fr.ay, 8, s.name + " stays above the floor");
          if (phase === "flight") {
            ok(fr.data[fr.ay * fr.w + fr.ax] > 0, s.name + " collision centre is inside its solid core");
            let core = 0;
            for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) if (Math.abs(x - fr.ax) <= 9 && Math.abs(y - fr.ay) <= 7 && fr.data[y * fr.w + x]) core++;
            ok(core >= 80, s.name + " keeps a visible core inside its collision box: " + core);
          }
        });
      }
    });
  } else { eq(bank.shots, undefined, f.id + " does not load boss projectile art"); eq(paintedShots.length, 0, f.id + " keeps its existing projectile sprites"); }
  if (f.playable) {
    ok(!!f.finisher, f.id + " has a FINAL NOTICE");
    const prop = bank.finale, source = finaleMeta.frames[f.finisher.fx + f.id];
    ok(!!prop && !!source, f.id + " has its own authored finisher prop");
    if (prop && source) {
      eq([prop.w, prop.h, prop.ax, prop.ay].join(","), [source.w, source.h, source.ax, source.ay].join(","), f.id + " finisher keeps the atlas dimensions and anchor");
      ok(prop.data.every(function (v, i) {
        const x = i % prop.w, y = Math.floor(i / prop.w);
        return v === finaleMap[finaleAtlas.px[(source.y + y) * finaleAtlas.w + source.x + x]];
      }), f.id + " finisher bank decodes to the authored indexed prop");
      ok(prop.data.some(function (v) { return v !== 0; }) && prop.data.every(function (v) { return v === 0 || (v >= 16 && v < 32); }), f.id + " finisher is nonempty and stays in the shared FX palette");
    }
  } else eq(bank.finale, null, f.id + " does not carry an unused finisher prop");
  ok(A.stages.some(function (s) { return s.id === f.stage; }), f.id + " has a home stage");
});
// The repaired low kick must strike with the forward boot at shin height,
// instead of deriving a chest-height hitbox from the old backward lunge.
{
  const bank = require("../games/final-demand/banks/nondom.js"), i = names.indexOf("lowkick") * 4;
  ok(bank.hit[i + 2] > 40 && bank.hit[i + 1] >= -45 && bank.hit[i + 3] < -5, "Non-Dom's low-kick hitbox follows the extended boot above the floor");
}
// These states now have painted silhouettes; reverting a patch must not silently
// restore the old stance, jab or uppercut aliases in a valid-looking bank.
for (const id of ["vat", "algorithm"]) {
  const bank = require("../games/final-demand/banks/" + id);
  const pixels = function (name) { const f = bank.frames[names.indexOf(name)]; return f.w + "x" + f.h + ":" + Buffer.from(f.data).toString("base64"); };
  const walk = [1,2,3,4,5,6].map(function (n) { return pixels("walk" + n); });
  eq(new Set(walk).size, 6, id + " has six different painted walk frames");
  ok(walk.every(function (p) { return p !== pixels("stance"); }), id + " keeps walking through both contacts");
  ok(pixels("heave") !== pixels("uppercut"), id + " lifts with a dedicated throw pose");
  ok(pixels("toss") !== pixels("jab"), id + " releases with a dedicated throw pose");
  ok(pixels("uppertop") !== pixels("uppercut"), id + " recovers from an uppercut with a distinct follow-through");
  eq(new Set(["jumpup","flip1","flip2","fall"].map(pixels)).size, 4, id + " has distinct takeoff, tuck, descent and knockdown paintings");
  const top = names.indexOf("uppertop") * 4, strike = names.indexOf("uppercut") * 4;
  eq(Array.from(bank.hurt.slice(top,top+4)).join(","), Array.from(bank.hurt.slice(strike,strike+4)).join(","), id + " uppercut recovery retains its established punish target");
  if (id === "algorithm") for (const pair of [["sp1b","jab"],["sp2a","pchamber"],["sp2b","sp1b"],["sp3a","grab"],["sp3b","jab"],["dizzy2","stance"],["cross","jab"],["kchamber","pchamber"],["roundhouse","frontkick"],["thrown1","knockback"],["thrown2","fall"],["thrown1","thrown2"]]) {
    ok(pixels(pair[0]) !== pixels(pair[1]), "Algorithm " + pair[0] + " has its own silhouette");
  }
  if (id === "vat") for (const pair of [["sp1b","jab"],["sp2a","pchamber"],["sp2a","sp2b"],["kchamber","pchamber"],["roundhouse","frontkick"],["cross","jab"],["thrown1","knockback"],["thrown2","fall"],["thrown1","thrown2"]]) {
    ok(pixels(pair[0]) !== pixels(pair[1]), "VAT " + pair[0] + " has its own painted silhouette");
  }
}
A.stages.forEach(function (s) {
  const sb = require("../games/final-demand/banks/stage-" + s.id + ".js");
  eq(sb.from, "art", s.id + " uses a painted arena");
  eq(sb.surface.data.length, 480 * 240, s.id + " is 480 x 240");
  let lo = 255;
  for (let i = 0; i < sb.surface.data.length; i++) if (sb.surface.data[i] < lo) lo = sb.surface.data[i];
  ok(lo >= 128, s.id + " stays in the stage band");
  const cap = B.decodeIndexedPNG(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/stages/" + s.id + "-ceiling.png")), s.id + " ceiling");
  ok(sb.ceiling && sb.ceiling.w === 480 && sb.ceiling.h === 64, s.id + " has a painted 64-pixel upper extension");
  ok(sb.ceiling.data.every((v, i) => v === 128 + cap.px[i]), s.id + " upper bank decodes every source pixel");
  ok(sb.pal.every((v, i) => v === cap.plte[i]), s.id + " upper extension uses the unchanged arena palette");
});
/* the RLE round trip */
(function () {
  const fr = { w: 7, h: 3, ax: 3, ay: 2, data: Uint8Array.from([0, 1, 1, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 3, 3, 3, 3]) };
  const r = B.rle(fr), out = new Uint8Array(21);
  let p = 0;
  for (let y = 0; y < 3; y++) { let x = 0; for (;;) { const s = r[p++], c = r[p++]; if (c === 0) break; x += s; for (let k = 0; k < c; k++) out[y * 7 + x + k] = r[p++]; x += c; } }
  ok(out.every(function (v, i) { return v === fr.data[i]; }), "RLE decodes to the frame it encoded");
  const pk = B.packbits([5, 5, 5, 5, 1, 2, 3, 9, 9, 9]), dec = [];
  for (let q = 0; q < pk.length;) { const n = pk[q++]; if (n < 128) { for (let i = 0; i <= n; i++) dec.push(pk[q++]); } else { const v = pk[q++]; for (let j = 0; j < 257 - n; j++) dec.push(v); } }
  eq(dec.join(","), "5,5,5,5,1,2,3,9,9,9", "PackBits decodes to what it encoded");
})();

/* ===== the pure rules ===== */
const inst0 = SIM.boot({});
const P = inst0.def.pure;
eq(inst0.def.id, "final-demand", "registers as final-demand");
eq(inst0.def.buttons.d, "POWER", "labels D");
ok(inst0.def.load.length === 33, "lists nine fighter, nine stage, fourteen campaign and one bonus bank");
eq(P.numpad(0, 0), 5, "neutral is 5"); eq(P.numpad(1, 0), 6, "forward is 6"); eq(P.numpad(-1, -1), 1, "down-back is 1"); eq(P.numpad(1, 1), 9, "up-forward is 9");
ok(P.stepOk(3, 2) && P.stepOk(1, 2) && !P.stepOk(4, 2), "down takes its diagonals and nothing else");
ok(!P.stepOk(2, 3), "a diagonal step is exact");
function hist(seq) { const h = new Uint8Array(32); seq.forEach(function (d, i) { h[i & 31] = d; }); return { h: h, head: seq.length & 31 }; }
let hh = hist([5, 5, 4, 4, 5, 6, 6]); ok(P.motionMatch(hh.h, hh.head, [4, 6]), "back, forward reads");
hh = hist([5, 6, 5, 4, 4]); ok(!P.motionMatch(hh.h, hh.head, [4, 6]), "forward, back is not back, forward");
hh = hist([5, 2, 2, 2, 2]); ok(!P.motionMatch(hh.h, hh.head, [2, 2]), "holding down is not down, down");
hh = hist([5, 2, 5, 2]); ok(P.motionMatch(hh.h, hh.head, [2, 2]), "down, neutral, down is down, down");
hh = hist([6, 5, 2, 3, 3]); ok(P.motionMatch(hh.h, hh.head, [6, 2, 3]), "forward, down, down-forward reads");
hh = hist([4, 6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]); ok(!P.motionMatch(hh.h, hh.head, [4, 6]), "a motion older than ten ticks has lapsed");
ok(P.blocks(1, true) && P.blocks(1, false), "a mid is blocked either way");
ok(P.blocks(2, true) && !P.blocks(2, false), "a low only crouching");
ok(P.blocks(0, false) && !P.blocks(0, true) && !P.blocks(3, true), "a high and an overhead only standing");
eq(P.scaled(100, 0, A.rules.comboScale), 100, "the first hit is whole");
ok(P.scaled(100, 4, A.rules.comboScale) < 70, "the fifth hit of a combo is scaled down");
eq(P.daysLeft(5940, 60), 99, "a round starts at 99 days"); eq(P.daysLeft(61, 60), 2, "61 ticks is two days"); eq(P.daysLeft(0, 60), 0, "0 is zero days");
ok(P.overlap([0, 0, 10, 10], [10, 10, 20, 20]) && !P.overlap([0, 0, 9, 9], [10, 10, 20, 20]), "boxes touch at the edge and not past it");

/* ===== headless ===== */
const m1 = SIM.match({ p1: "excel", p2: "audit", seed: "7" });
ok(m1.done, "an AI match ends (" + m1.ticks + " ticks)");
ok(m1.stats.rounds >= 2 && m1.stats.rounds <= 5, "it takes two to five rounds (" + m1.stats.rounds + ")");
ok(m1.stats.hits > 10, "with hits in it (" + m1.stats.hits + ")");
const m2 = SIM.match({ p1: "excel", p2: "audit", seed: "7" });
eq(m2.stateRoll, m1.stateRoll, "the same seed plays the same match");
const m3 = SIM.match({ p1: "excel", p2: "audit", seed: "8" });
ok(m3.stateRoll !== m1.stateRoll, "another seed plays another");
const mm = SIM.match({ p1: "hodl", p2: "hodl", seed: "3" });
ok(mm.done, "a mirror match ends");

/* the pad reaches the fighter: walk in on a dummy and punch, then throw a #REF! */
(function () {
  const K = SIM.KEY;
  const it = SIM.boot({ start: "practice", p1: "excel", p2: "audit" });
  const tape = [];
  for (let t = 0; t < 110; t++) tape.push(0);
  for (let t = 0; t < 40; t++) tape.push(1 << K.right);
  tape.push((1 << 16) << K.a); for (let t = 0; t < 30; t++) tape.push(0);
  SIM.run(it, tape.length, tape);
  ok(it.cap.stats().hits >= 1, "walking in and pressing A lands a punch (" + it.cap.stats().hits + " hits)");
  const t2 = [];
  for (let t = 0; t < 60; t++) t2.push(1 << K.left);
  t2.push(0, 0); t2.push(1 << K.left, 1 << K.left, 1 << K.right, (1 << K.right) | ((1 << K.d) << 16));
  for (let t = 0; t < 40; t++) t2.push(0);
  const before = it.cap.stats().specials;
  SIM.run(it, t2.length, t2);
  ok(it.cap.stats().specials > before, "back, forward and D throws Excel's #REF!");
})();

/* the title lends the FX band to the logo, and the attract fight it starts gets it back */
(function () {
  if (!A.logo) return;
  ok(A.logo.band.length <= 48, "the logo fits the FX band's sixteen colours");
  const it = SIM.boot({ start: "title" });
  SIM.run(it, 10, []);
  const pal = it.palette(), fx = A.bands.fx * 3;
  let lent = true;
  for (let i = 0; i < A.logo.band.length; i++) if (pal[fx + i] !== A.logo.band[i]) lent = false;
  ok(lent, "the title loads the logo's colours into the FX band");
  SIM.run(it, 1000, []);
  eq(it.cap.stats().mode, 4, "left idle, the title starts its attract fight");
  let back = true;
  for (let i = 0; i < 48; i++) if (pal[fx + i] !== A.palette[fx + i]) back = false;
  ok(back, "the attract fight has the FX colours back");
})();

/* Campaign completeness and music paths: these are loaded by real gameplay. */
A.fighters.forEach(f => {
  const lore = A.story.fighters[f.id];
  ok(lore && lore.role && lore.style && lore.origin && lore.motive && lore.tip, f.id + " has a complete selection dossier");
  if (f.playable) {
    ok(lore && lore.opening, f.id + " has a playable opening");
    ok(lore && lore.ending && lore.ending.length === 2, f.id + " has two ending pages");
    for (const key of ["appeal", "setback"]) ok(lore && typeof lore[key] === "string" && lore[key].length > 0 && lore[key].length <= 49,
      f.id + " has a readable " + key + " line");
  } else {
    f.specials.forEach(m => ok(lore && lore.counters && typeof lore.counters[m.id] === "string" && lore.counters[m.id].length > 0 && lore.counters[m.id].length <= 49,
      f.id + " has a readable response to " + m.id));
  }
});
const endings = A.fighters.filter(f => f.playable).map(f => A.story.fighters[f.id].ending.join(" "));
eq(new Set(endings).size, 6, "each playable fighter has a distinct ending");
const sceneIds = A.story.prologue.map(p => p.scene).concat(A.fighters.filter(f => f.playable).flatMap(f => A.story.fighters[f.id].endingScenes));
eq(new Set(sceneIds).size, 14, "two opening paintings and twelve distinct ending paintings");
sceneIds.forEach(id => {
  const bank = require("../games/final-demand/banks/scene-" + id);
  const src = B.decodeIndexedPNG(fs.readFileSync(path.join(__dirname, "../games/final-demand/src/scenes/" + id + ".png")), id);
  ok(bank.surface.w === 320 && bank.surface.h === 144, id + " is a full-width campaign panel");
  ok(bank.surface.data.every((v, i) => v === 128 + src.px[i]), id + " packed bank decodes every source pixel");
  ok(bank.pal.every((v, i) => v === src.plte[i]), id + " keeps its exact native palette");
  ok(A.load.includes("banks/scene-" + id + ".js"), id + " is included in cartridge loading");
});
// A clean digest must not depend on the caller pre-clearing its scratch buffer.
const blankStory = SIM.boot({ start: "story" }), dirty = new Int32Array(256).fill(123456), clean = new Int32Array(256);
const dn = blankStory.cap.digest(dirty), cn = blankStory.cap.digest(clean);
ok(dn === cn && dirty.slice(0, dn).every((v, i) => v === clean[i]), "story digest initializes every returned slot");
Object.keys(A.music).forEach(slot => {
  ok(!!A.music[slot] && fs.existsSync(path.join(__dirname, "../games/final-demand", A.music[slot])), slot + " music exists");
});

console.log("test-final-demand: " + pass + " passed, " + fail + " failed");
if (fail) process.exit(1);
