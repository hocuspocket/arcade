// Reviewable pad tapes. No private-state edits: every command is a held mask or
// a button edge, exactly as the console receives it. Development arguments only
// choose the starting screen/fighters and deterministic seed.
"use strict";
const K = require("../sim-common").KEY;
const mask = keys => keys.reduce((v, key) => v | (1 << K[key]), 0);
function pad() {
  const ticks = [];
  const p = {
    ticks,
    wait(n) { return p.hold([], n); },
    hold(keys, n, press) { const h = mask(keys); for (let i = 0; i < n; i++) ticks.push(h | (press && i === 0 ? h << 16 : 0)); return p; },
    press(key, held) { const h = mask((held || []).concat(key)); ticks.push(h | ((1 << K[key]) << 16), 0); return p; },
    pressHeld(key, held) { const h = mask(held.concat(key)); ticks.push(h | ((1 << K[key]) << 16), mask(held)); return p; },
    motion(dirs, button) {
      const keys = { 2: ["down"], 3: ["down", "right"], 4: ["left"], 6: ["right"], 8: ["up"] };
      dirs.forEach((d, i) => { if (i && d === dirs[i - 1]) p.wait(2); p.hold(keys[d], 3); });
      ticks[ticks.length - 1] |= (1 << K[button]) | ((1 << K[button]) << 16);
      return p;
    }
  };
  return p;
}
function cases() {
  const out = [], seed = "20261114";
  function add(id, cfg, p, expect) { out.push({ id, cfg: Object.assign({ seed }, cfg), ticks: p.ticks, expect }); }
  for (const route of require("./final-demand-air-strikes.json").routes) {
    add(route.id, route.cfg, {ticks:route.ticks}, route.expect);
  }
  // Repeat a high heavy and a low sweep through the normal lab menu.
  for (const [id, rival, stage, lefts, keys, index] of [
    ["rival-heavy", "audit", "vault", 3, ["c"], 10],
    ["rival-low", "bailiff", "pit", 4, ["down", "c"], 9]
  ]) {
    const lesson = pad().wait(8).press("start").press("down").press("down").press("down").press("down");
    for (let n = 0; n < lefts; n++) lesson.press("left");
    lesson.press("start").hold(keys, 230).press("start").wait(35).press("start").press("select").hold(keys, 230);
    add(id, {start:"practice", p1:"excel", p2:rival, stage, seed:"31"}, lesson,
      {mode:4, kind:2, phase:1, paused:false, hits:0, specials:0, repeat:{index}, min:{blocks:3}});
  }
  // Shell loads his pincer, pauses, resets and repeats.
  const shellHeavy = pad().wait(8).hold(["right"],55).wait(2).press("d").wait(11)
    .press("start").wait(25).press("start").wait(90).press("select").wait(8)
    .hold(["right"],55).wait(2).press("d").wait(95).press("select").wait(8);
  add("shell-heavy",{start:"practice",p1:"shell",p2:"excel",stage:"abyss",seed:"31"},shellHeavy,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:120,hits:1}});
  // Nondom chambers her chopping hand, pauses, resets and repeats.
  const nondomHeavy = pad().wait(8).hold(["right"],55).wait(2).press("d").wait(11)
    .press("start").wait(25).press("start").wait(90).press("select").wait(8)
    .hold(["right"],55).wait(2).press("d").wait(95).press("select").wait(8);
  add("nondom-heavy",{start:"practice",p1:"nondom",p2:"excel",stage:"castle",seed:"31"},nondomHeavy,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:120,hits:1}});
  // Hodl coils his arm, turns the backfist, pauses, resets and repeats.
  const hodlHeavy = pad().wait(8).hold(["right"],55).wait(2).press("d").wait(11)
    .press("start").wait(25).press("start").wait(90).press("select").wait(8)
    .hold(["right"],55).wait(2).press("d").wait(95).press("select").wait(8);
  add("hodl-heavy",{start:"practice",p1:"hodl",p2:"excel",stage:"wastes",seed:"31"},hodlHeavy,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:120,hits:1}});
  // The Bailiff loads his clamp, drives the heavy, pauses, resets and repeats.
  const bailiffHeavy = pad().wait(8).hold(["right"],55).wait(2).press("d").wait(11)
    .press("start").wait(25).press("start").wait(90).press("select").wait(8)
    .hold(["right"],55).wait(2).press("d").wait(95).press("select").wait(8);
  add("bailiff-heavy",{start:"practice",p1:"bailiff",p2:"excel",stage:"pit",seed:"31"},bailiffHeavy,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:140,hits:1}});
  // Excel loads a heavy overhand, pauses at contact, resets and repeats.
  const excelHeavy = pad().wait(8).hold(["right"],55).wait(2).press("d").wait(11)
    .press("start").wait(25).press("start").wait(90).press("select").wait(8)
    .hold(["right"],55).wait(2).press("d").wait(95).press("select").wait(8);
  add("excel-heavy",{start:"practice",p1:"excel",p2:"audit",stage:"temple",seed:"31"},excelHeavy,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:120,hits:1}});
  // Audit chambers an open palm, lands the heavy, pauses, resets and repeats.
  const auditHeavy = pad().wait(8).hold(["right"],55).wait(2).press("d").wait(11)
    .press("start").wait(25).press("start").wait(90).press("select").wait(8)
    .hold(["right"],55).wait(2).press("d").wait(95).press("select").wait(8);
  add("audit-heavy",{start:"practice",p1:"audit",p2:"excel",stage:"vault",seed:"31"},auditHeavy,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:120,hits:1}});
  // Pause on a real rival, read its counters and file, resume, then reopen it.
  add("pause-rival",{start:"fight",p1:"excel",p2:"algorithm",stage:"core",level:"4",seed:"31"},
    pad().wait(110).press("start").press("up").wait(16).press("left").wait(16).press("right").wait(16).press("down").wait(8).press("up").wait(8).press("start").wait(30).press("start").wait(5).press("up").wait(5),
    {mode:4,kind:1,paused:true,dossier:1,pausedRival:"algorithm",fights:1,matches:0,cpuLevel:4});
  // The saved ladder preset is chosen through the normal mode menu.
  for (const spec of [{id:"story",key:"left",code:1,level:0},{id:"expert",key:"right",code:2,level:2}]) {
    add("arcade-"+spec.id,{seed:"31"},
      pad().wait(1).press("start").press(spec.key).wait(3).press("a").press("a").wait(24).press("start").wait(25).press("start").wait(105).press("start").wait(20).press("start").wait(5),
      {mode:4,kind:0,rung:0,fights:1,matches:0,cpuLevel:spec.level,paused:false,save:{arcade:spec.code},arcade:{difficulty:spec.id.toUpperCase()}});
  }
  // Let the real title attract cycle start, join once, hold the key, then choose a mode.
  add("attract-demo",{seed:"31"},
    pad().wait(1045).press("start").hold(["start"],30).wait(1).press("a").wait(5),
    {mode:2,kind:0,fights:1,matches:0,paused:false});
  // Audit and the Bailiff recall his stolen street before the ordinary arcade bout.
  add("peer-rivalry",{start:"ladder",p1:"audit",rung:"3",seed:"20261115"},
    pad().wait(362).press("start").wait(30).press("start").wait(105),
    {mode:4,kind:0,rung:3,p1:"audit",p2:"bailiff",fights:1,matches:0,paused:false});
  // The Bailiff drives a rising fist through a close target, pauses, resets and repeats.
  const bailiffUppercut = pad().wait(8).hold(["right"],55).wait(2).pressHeld("d",["down"]).wait(9)
    .press("start").wait(25).press("start").wait(90).press("select").wait(8)
    .hold(["right"],55).wait(2).pressHeld("d",["down"]).wait(95).press("select").wait(8);
  add("bailiff-uppercut",{start:"practice",p1:"bailiff",p2:"excel",stage:"pit",seed:"31"},bailiffUppercut,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:150,hits:1}});
  // VAT rotates its iron vessel through a planted heel strike, then resets and repeats.
  const vatRoundhouse = pad().wait(8).hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(15)
    .press("start").wait(25).press("start").wait(70).press("select").wait(8)
    .hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(75).press("select").wait(8);
  add("vat-roundhouse",{start:"practice",p1:"vat",p2:"excel",stage:"vat",seed:"31"},vatRoundhouse,
    {mode:4,kind:2,phase:1,paused:false,hp:[1200,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:110,hits:1}});
  // Non-Dom turns through a guarded heel strike, pauses at contact and repeats.
  const nondomRoundhouse = pad().wait(8).hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(15)
    .press("start").wait(25).press("start").wait(70).press("select").wait(8)
    .hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(75).press("select").wait(8);
  add("nondom-roundhouse",{start:"practice",p1:"nondom",p2:"excel",stage:"castle",seed:"31"},nondomRoundhouse,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:110,hits:1}});
  // Shell turns his mounted shell through a guarded kick, then resets and repeats.
  const shellRoundhouse = pad().wait(8).hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(13)
    .press("start").wait(25).press("start").wait(70).press("select").wait(8)
    .hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(75).press("select").wait(8);
  add("shell-roundhouse",{start:"practice",p1:"shell",p2:"excel",stage:"abyss",seed:"31"},shellRoundhouse,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:110,hits:1}});
  // Hodl turns through his high kick, pauses at contact, resets and repeats.
  const hodlRoundhouse = pad().wait(8).hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(11)
    .press("start").wait(25).press("start").wait(70).press("select").wait(8)
    .hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(75).press("select").wait(8);
  add("hodl-roundhouse",{start:"practice",p1:"hodl",p2:"excel",stage:"wastes",seed:"31"},hodlRoundhouse,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:110,hits:1}});
  // The Bailiff turns through his high kick, pauses at contact, resets and repeats.
  const bailiffRoundhouse = pad().wait(8).hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(15)
    .press("start").wait(25).press("start").wait(70).press("select").wait(8)
    .hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(75).press("select").wait(8);
  add("bailiff-roundhouse",{start:"practice",p1:"bailiff",p2:"excel",stage:"pit",seed:"31"},bailiffRoundhouse,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:110,hits:1}});
  // Audit turns through her high kick, pauses at contact, resets and repeats.
  const auditRoundhouse = pad().wait(8).hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(11)
    .press("start").wait(25).press("start").wait(70).press("select").wait(8)
    .hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(75).press("select").wait(8);
  add("audit-roundhouse",{start:"practice",p1:"audit",p2:"excel",stage:"vault",seed:"31"},auditRoundhouse,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:110,hits:1}});
  // Excel commits to a turning high kick, pauses at contact, resets and repeats.
  const excelRoundhouse = pad().wait(8).hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(11)
    .press("start").wait(25).press("start").wait(70).press("select").wait(8)
    .hold(["right"],55).wait(2).pressHeld("b",["left"]).wait(75).press("select").wait(8);
  add("excel-roundhouse",{start:"practice",p1:"excel",p2:"audit",stage:"temple",seed:"31"},excelRoundhouse,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,combosMax:1,training:{move:"READY",damage:0,best:110,hits:1}});
  // Shell lands a turning rear-pincer cross, pauses at contact, resets and repeats.
  const shellCross = pad().wait(8).hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(4)
    .press("start").wait(25).press("start").wait(60).press("select").wait(8)
    .hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(60).press("select").wait(8);
  add("shell-cross",{start:"practice",p1:"shell",p2:"excel",stage:"abyss",seed:"31"},shellCross,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:4,combosMax:2,training:{move:"READY",damage:0,best:95,hits:2}});
  // Hodl lands a compact rear-hand cross, pauses at contact, resets and repeats.
  const hodlCross = pad().wait(8).hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(4)
    .press("start").wait(25).press("start").wait(60).press("select").wait(8)
    .hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(60).press("select").wait(8);
  add("hodl-cross",{start:"practice",p1:"hodl",p2:"excel",stage:"wastes",seed:"31"},hodlCross,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:4,combosMax:2,training:{move:"READY",damage:0,best:95,hits:2}});
  // The Bailiff lands a steel-fist cross, pauses at contact, resets and repeats.
  const bailiffCross = pad().wait(8).hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(4)
    .press("start").wait(25).press("start").wait(60).press("select").wait(8)
    .hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(60).press("select").wait(8);
  add("bailiff-cross",{start:"practice",p1:"bailiff",p2:"excel",stage:"pit",seed:"31"},bailiffCross,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:4,combosMax:2,training:{move:"READY",damage:0,best:95,hits:2}});
  // Non-Dom lands a turning backhand, pauses at contact, resets and repeats.
  const nondomCross = pad().wait(8).hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(4)
    .press("start").wait(25).press("start").wait(60).press("select").wait(8)
    .hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(60).press("select").wait(8);
  add("nondom-cross",{start:"practice",p1:"nondom",p2:"excel",stage:"castle",seed:"31"},nondomCross,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:4,combosMax:2,training:{move:"READY",damage:0,best:95,hits:2}});
  // Audit lands a rear-hand cross, pauses at contact, resets and repeats.
  const auditCross = pad().wait(8).hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(4)
    .press("start").wait(25).press("start").wait(60).press("select").wait(8)
    .hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(60).press("select").wait(8);
  add("audit-cross",{start:"practice",p1:"audit",p2:"excel",stage:"vault",seed:"31"},auditCross,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:4,combosMax:2,training:{move:"READY",damage:0,best:91,hits:2}});
  // Real high and body hits, pause in recoil, reset and a two-hit chain.
  const recoil = pad().wait(8).hold(["right"],55).wait(2).press("a").wait(3)
    .press("start").wait(25).press("start").wait(40).press("select").wait(8)
    .hold(["right"],55).wait(2).pressHeld("a",["down"]).wait(45).press("select").wait(8)
    .hold(["right"],55).wait(2).press("a").wait(5).press("a").wait(60).press("select").wait(8);
  add("shell-recoil",{start:"practice",p1:"excel",p2:"shell",stage:"abyss",seed:"31"},recoil,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:4,combosMax:2,training:{move:"READY",damage:0,best:95,hits:2}});
  // Non-Dom carries her cape upright through directional and neutral bounds.
  const flight = pad().wait(8).hold(["up","right"],1).wait(12).press("start").wait(30).press("start").wait(70)
    .press("select").wait(8).hold(["up","left"],1).wait(80)
    .press("select").wait(8).hold(["up"],1).wait(80)
    .press("select").wait(8).hold(["up","right"],1).wait(14).press("b").wait(80)
    .press("select").wait(8);
  add("nondom-flight",{start:"practice",p1:"nondom",p2:"excel",stage:"castle",seed:"31"},flight,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],training:{move:"READY",damage:0}});
  // Shell retracts into his shell, then extends both feet for landing.
  add("shell-hop",{start:"practice",p1:"shell",p2:"excel",stage:"abyss",seed:"31"},flight,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],training:{move:"READY",damage:0}});
  // The Bailiff keeps his torso upright through directional and neutral bounds.
  const bound = pad().wait(8).hold(["up","right"],1).wait(12).press("start").wait(30).press("start").wait(70)
    .press("select").wait(8).hold(["up","left"],1).wait(80)
    .press("select").wait(8).hold(["up"],1).wait(80)
    .press("select").wait(8).hold(["up","right"],1).wait(14).press("b").wait(80)
    .press("select").wait(8);
  add("bailiff-bound",{start:"practice",p1:"bailiff",p2:"excel",stage:"pit",seed:"31"},bound,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],training:{move:"READY",damage:0}});
  // Audit turns forward/backward, pauses in flight, interrupts into an air
  // attack, jumps vertically and resets through ordinary practice controls.
  const roll = pad().wait(8).hold(["up","right"],1).wait(12).press("start").wait(30).press("start").wait(70)
    .press("select").wait(8).hold(["up","left"],1).wait(80)
    .press("select").wait(8).hold(["up"],1).wait(80)
    .press("select").wait(8).hold(["up","right"],1).wait(14).press("b").wait(80)
    .press("select").wait(8);
  add("audit-somersault",{start:"practice",p1:"audit",p2:"excel",stage:"temple",seed:"31"},roll,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],training:{move:"READY",damage:0}});
  // Excel uses the same physical-input route to cover his complete roll.
  add("excel-somersault",{start:"practice",p1:"excel",p2:"audit",stage:"temple",seed:"31"},roll,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],training:{move:"READY",damage:0}});
  // Hodl completes the turn and can cancel into his airborne DUMP special.
  const hodlRoll = pad(); hodlRoll.ticks.push(...roll.ticks);
  hodlRoll.hold(["up","right"],1).wait(12).pressHeld("d",["down"]).wait(90).press("select").wait(8);
  add("hodl-somersault",{start:"practice",p1:"hodl",p2:"audit",stage:"wastes",seed:"31"},hodlRoll,
    {mode:4,kind:2,phase:1,paused:false,hp:[1000,1000],hits:2,specials:1,training:{move:"READY",damage:0,best:95,hits:1}});
  const gallery = require("./final-demand-gallery.json"), galleryTicks = [];
  for (const [value, count] of gallery.runs) for (let i = 0; i < count; i++) galleryTicks.push(value);
  add("ending-gallery", gallery.cfg, {ticks:galleryTicks}, gallery.expect);
  const trials = require("./final-demand-trials.json"), trialTicks = [];
  for (const [value, count] of trials.runs) for (let i = 0; i < count; i++) trialTicks.push(value);
  add("combo-trials", trials.cfg, {ticks:trialTicks}, trials.expect);
  const clerk = require("./final-demand-clerk.json"), clerkTicks = [];
  for (const [value, count] of clerk.runs) for (let i = 0; i < count; i++) clerkTicks.push(value);
  add("clerk-discovery", clerk.cfg, {ticks:clerkTicks}, {mode:4,kind:0,phase:1,paused:false,storyPage:3,hits:8,hp:[590,430],fights:1,matches:0,save:{clerk:1},clerk:{hits:3,remaining:0,seen:true}});
  // Read both opening paintings and the selected fighter's motive, reach the
  // rivalry, fight, pause into the move list and return to fighter selection.
  const story = pad().wait(32).press("a").wait(32).press("a").wait(32).press("a")
    .wait(32).press("a").wait(120).press("start").wait(16).press("left").wait(16).press("select").wait(16);
  add("campaign", { start: "story", p1: "nondom" }, story, { mode: 2, fights: 1 });
  // Live frame strips follow a jab/cross, pause, reset and a repeated ENQUIRY.
  const timing = pad().press("start").press("down").press("down").press("down")
    .press("right").press("right").press("right").press("start").hold(["right"],40).wait(2)
    .press("a").wait(6).press("a").wait(24).press("start").wait(30).press("start").wait(8).press("select")
    .press("start").press("down").press("right").press("right").press("start").wait(67)
    .press("start").wait(30).press("start").wait(55).press("select").wait(5);
  add("frame-timing", {start:"practice",p1:"excel",p2:"audit",stage:"vault",seed:"31"}, timing,
    {mode:4,kind:2,hits:3,specials:1,hp:[1000,1000],training:{display:4,best:95,hits:2},repeat:{index:1,count:0},timing:{count:6,contact:0}});
  // Existing level=-1 developer setup keeps the opponent idle. Land one real
  // projectile, pause near the warning, then win by health share at the deadline.
  const deadline = pad().wait(110).motion([4,6],"d").wait(5300)
    .press("start").wait(60).press("start").wait(750);
  add("boss-deadline", {start:"fight",p1:"excel",p2:"algorithm",stage:"core",level:"-1"}, deadline,
    {mode:4,kind:1,phase:3,round:1,wins:[1,0],timeouts:1,kos:0,matches:0,hits:1,specials:1,paused:false});
  // A held through the preceding case cannot skip this briefing. Take time to
  // read the actual next boss's file and counter guide, then start the fight.
  const briefing = pad().hold(["a"],80,true).wait(405).press("c").wait(40)
    .press("right").wait(40).press("b").wait(40).press("a").wait(32).press("a").wait(120);
  add("arcade-briefing", {start:"laddercard",p1:"excel",rung:"6"}, briefing,
    {mode:4,kind:0,rung:6,p1:"excel",p2:"vat",fights:1,matches:0,cpuLevel:6,phase:1,arcade:{appeals:3,bonusSeen:0}});
  const lesson = pad().wait(8).press("start").press("c").press("c").press("down").press("down").press("a").wait(2)
    .motion([2,2],"d").wait(40).press("start").wait(30).press("start").motion([2,2],"d").wait(40)
    .press("select").wait(3).motion([2,2],"d").wait(20);
  add("guided-move", {start:"practice",p1:"excel",p2:"vat",stage:"vat"}, lesson,
    {mode:4,kind:2,phase:1,paused:false,specials:3,matches:0,lesson:{index:2,selected:2,success:1}});
  // ENQUIRY visibly holds a boss, survives a paused lab, releases and resets.
  const enquiry = pad().wait(8).motion([2,3,6],"d").wait(45).press("start").wait(60)
    .press("start").wait(75).press("select").wait(12);
  add("enquiry-hold", {start:"practice",p1:"audit",p2:"algorithm",stage:"core"}, enquiry,
    {mode:4,kind:2,phase:1,paused:false,specials:1,hits:1,blocks:0,hp:[1000,1400],training:{move:"READY",damage:0}});
  // Let TRUST expire, then enable the real sparring AI and counter its attack.
  const trust = pad().wait(8).motion([6,4],"d").wait(10).press("start").wait(40).press("start")
    .wait(35).press("select").wait(4).press("start").press("left").press("start")
    .hold(["right"],20).wait(16).motion([6,4],"d").wait(12).press("start").wait(30)
    .press("start").wait(65).press("select").wait(8);
  add("trust-counter", {start:"practice",p1:"nondom",p2:"excel",stage:"castle"}, trust,
    {mode:4,kind:2,phase:1,paused:false,specials:2,hits:1,blocks:0,hp:[1000,1000],training:{move:"READY",damage:0,best:120,hits:1}});
  const rivalShot = pad().wait(8).press("start").press("down").press("down").press("down").press("down").press("right").press("start")
    .hold(["c"],230).press("start").wait(35).press("start").press("select").hold(["c"],230);
  add("rival-projectile",{start:"practice",p1:"excel",p2:"algorithm",stage:"core",seed:"31"},rivalShot,
    {mode:4,kind:2,phase:1,paused:false,repeat:{index:0},min:{specials:4,blocks:3}});
  const rivalGrab = pad().wait(8).press("start").press("down").press("down").press("down").press("down")
    .press("right").press("right").press("right").press("start").hold(["up"],150).wait(360);
  add("rival-grab",{start:"practice",p1:"excel",p2:"vat",stage:"vat",seed:"31"},rivalGrab,
    {mode:4,kind:2,phase:1,paused:false,repeat:{index:2},min:{specials:4,throws:2}});
  // Hold D through the first grab and fail, escape on the final live tick of
  // the next, pause inside a third window, then break and reset the lesson.
  const throwBreak = pad().hold(["d"],8).pressHeld("start",["d"]).pressHeld("down",["d"]).pressHeld("down",["d"])
    .pressHeld("down",["d"]).pressHeld("down",["d"]).pressHeld("left",["d"]).pressHeld("start",["d"])
    .hold(["d"],109).wait(191).press("d").wait(93).press("start").wait(35).press("start")
    .wait(4).press("d").wait(25).press("select").wait(5);
  add("throw-break",{start:"practice",p1:"excel",p2:"bailiff",stage:"pit",seed:"31"},throwBreak,
    {mode:4,kind:2,phase:1,paused:false,throws:3,throwBreaks:2,hits:0,specials:0,hp:[1000,1000],repeat:{index:3,count:0}});
  // A real sparring kick meets each charge. Pause on the absorbed impact,
  // resume the surviving rush, then reset through the ordinary lab controls.
  for(const id of ["bailiff","vat"]) {
    const armour = pad().wait(8).press("start").press("left").press("start")
      .hold(["right"],20).wait(id === "bailiff" ? 36 : 24).motion([4,6],"b")
      .wait(id === "bailiff" ? 6 : 17).press("start").wait(35).press("start")
      .wait(90).press("select").wait(8);
    add(id+"-armour", {start:"practice",p1:id,p2:"excel",stage:id === "bailiff" ? "pit" : "vat",seed:"31"},armour,
      {mode:4,kind:2,phase:1,paused:false,specials:1,hits:2,blocks:0,hp:[id === "vat" ? 1200 : 1000,1000],training:{move:"READY",damage:0}});
  }
  for(const id of ["shell","nondom"]) {
    const warp = pad().wait(8).motion([2,2],"d").wait(3).press("start").wait(35).press("start")
      .wait(35).motion([2,2],"d").wait(40).press("select").wait(8);
    add(id === "shell" ? "shell-offshore" : "nondom-domicile",
      {start:"practice",p1:id,p2:id === "shell" ? "vat" : "algorithm",stage:id === "shell" ? "abyss" : "castle"},warp,
      {mode:4,kind:2,phase:1,paused:false,specials:2,hits:0,throws:0,hp:[1000,id === "shell" ? 1200 : 1400],training:{move:"READY",damage:0}});
  }
  for (const stage of ["pit", "vat"]) {
    const arena = pad().wait(110).press("start").press("down").press("down").press("right").press("right").press("start").wait(4)
      .motion([2,2],"b").wait(45).press("start").wait(90).press("start").wait(190).motion([2,2],"b").wait(100);
    add("arena-"+stage,{start:"practice",p1:stage==="pit"?"bailiff":"nondom",p2:stage==="pit"?"algorithm":"vat",stage},arena,
      {mode:4,kind:2,phase:5,finishers:2,finFx:stage==="pit"?6:7,training:{drill:2}});
  }
  // The final boss is a captive in both facings. Pause during the lift, then
  // wait out recovery protection before the second grab and reset the lab.
  const captive = pad().wait(110).hold(["right"],50).press("d",["right"]).wait(9)
    .press("start").wait(60).press("start").wait(70).hold(["left"],40).wait(20)
    .press("d",["left"]).wait(80).press("select").wait(20);
  add("algorithm-captive",{start:"practice",p1:"excel",p2:"algorithm",stage:"core"},captive,
    {mode:4,kind:2,phase:1,throws:2,matches:0,paused:false,hp:[1000,1400],training:{move:"READY",damage:0}});
  // CTRL+Z moves Excel to the right. Physical left/right jump input must keep
  // its direction after he turns around; pause must preserve the flight.
  const jumping = pad().wait(110).motion([2,2],"d").wait(40)
    .hold(["up","left"],1).wait(80).press("select").wait(20)
    .motion([2,2],"d").wait(40).hold(["up","right"],1).wait(7)
    .press("start").wait(60).press("start").wait(80);
  add("jump-crossover",{start:"practice",p1:"excel",p2:"audit",stage:"temple"},jumping,
    {mode:4,kind:2,phase:1,specials:2,hits:0,matches:0,paused:false,hp:[1000,1000]});
  // Ordinary menu routes include both boss files, stage audition, difficulty
  // and back navigation. Only pad input chooses the fighters and arena.
  const versus = pad().wait(32).press("start").press("down").press("a").press("right").press("a");
  for (let i = 0; i < 5; i++) versus.press("right"); // Audit -> VAT.
  versus.press("c").wait(24).press("right").wait(24).press("b").press("a").wait(24)
    .press("left").press("down");
  for (let i = 0; i < 4; i++) versus.press("right"); // Standard -> Relentless.
  versus.wait(24).press("b").wait(16).press("a").wait(24)
    .press("start").wait(32).press("start").wait(120);
  add("versus-setup", { start: "title" }, versus,
    { mode: 4, kind: 1, p1: "audit", p2: "vat", cpuLevel: 7, fights: 1, setup: { stage: "castle", level: 7, row: 0 } });
  const practice = pad().wait(32).press("start").press("down").press("down").press("a");
  for (let i = 0; i < 4; i++) practice.press("right"); // Hodl.
  practice.press("a");
  for (let i = 0; i < 6; i++) practice.press("right"); // Audit -> Algorithm.
  practice.press("c").wait(24).press("right").wait(24).press("b").press("a").wait(24)
    .press("right").wait(24).press("a").wait(32).press("a").wait(32)
    .press("start").press("right").press("right").press("start")
    .hold(["right"], 80).press("a").wait(30).press("b", ["down"]).wait(40);
  add("practice-setup", { start: "title" }, practice,
    { mode: 4, kind: 2, p1: "hodl", p2: "algorithm", cpuLevel: 3, setup: { stage: "temple" }, training: { dummy: 2 }, min: { hits: 1, blocks: 1 } });
  for (const id of ["excel", "audit", "bailiff", "shell", "hodl", "nondom"]) {
    add("ending-" + id, { start: "ending", p1: id }, pad().wait(40).press("a").wait(40).press("a").wait(16), { mode: 0 });
  }
  const lab = pad().wait(32).motion([4, 6], "d").wait(145).motion([2, 2], "d").wait(40)
    .press("a").wait(25).press("select").hold(["right"], 40).press("d", ["right"]).wait(70)
    .press("select").press("start").press("right").press("right").press("start")
    .hold(["right"], 40).press("a").wait(25).press("b", ["down"]).wait(35)
    .press("start").press("down");
  for (let i = 0; i < 6; i++) lab.press("right"); // Audit -> Algorithm.
  lab.press("down").press("right").press("down").press("right").press("right").press("start")
    .wait(32).motion([6, 6, 4], "d").wait(220).motion([6, 6, 4], "d").wait(220);
  add("training", { start: "practice", p1: "excel", p2: "audit" }, lab,
    { mode: 4, p2: "algorithm", finishers: 2, min: { hits: 2, blocks: 1, throws: 1, specials: 2 } });
  // Hold the newly painted boss actions to a pad-controlled baseline as well
  // as the AI fights below, which may choose different moves after balancing.
  for (const id of ["vat", "algorithm"]) {
    const motion = pad().hold(["right"],30).hold(["left"],30).wait(2)
      .hold(["right"],80).press("d",["right"]).wait(80).press("select").wait(2);
    if (id === "vat") motion.hold(["right"],80).motion([2,2],"d").wait(80)
      .press("select").motion([4,6],"b").wait(90).press("select").motion([4,6],"d").wait(90)
      .press("select").hold(["right"],80).press("b",["left"]).wait(45)
      .press("select").hold(["right"],80).press("a").wait(10).press("a").wait(45);
    else motion.motion([4,6],"d").wait(65).press("select").motion([2,2],"d").wait(80)
      .press("select").motion([6,4],"d").wait(40)
      .press("select").hold(["right"],80).press("a").wait(10).press("a").wait(45)
      .press("select").hold(["right"],80).press("b").wait(45)
      .press("select").hold(["right"],80).press("b",["left"]).wait(55);
    const expect={mode:4,throws:id === "vat" ? 2 : 1,specials:3};
    if(id === "vat")expect.training={damage:110,hits:2,move:"CROSS"};
    if(id === "algorithm")expect.min={hits:6};
    add(id+"-motion", {start:"practice",p1:id,p2:"excel",stage:id === "vat" ? "vat" : "core"}, motion,
      expect);
  }
  // The wave keeps travelling right while its owner teleports behind a low
  // guard. The defender faces the caster, so the rear wave must deal a hit.
  const crossing = pad().press("start").press("right").press("right").press("right")
    .press("down").press("down").press("down").press("right").press("right").press("start")
    .hold(["left"],85).motion([2,2],"d").wait(61).motion([6,4],"d").wait(70);
  add("projectile-crossover", {start:"practice",p1:"algorithm",p2:"excel",stage:"core"}, crossing,
    {mode:4,hits:1,blocks:0,specials:2});
  add("match", { start: "fight", p1: "shell", p2: "nondom", auto: "1", level: "5", seed: "31" }, pad().wait(4200),
    { min: { hits: 12, specials: 3, rounds: 1 } });
  add("boss-vat", { start: "fight", p1: "bailiff", p2: "vat", auto: "1", level: "7" }, pad().wait(2400),
    { min: { hits: 8, specials: 2 } });
  add("boss-algorithm", { start: "fight", p1: "hodl", p2: "algorithm", auto: "1", level: "8" }, pad().wait(2400),
    { min: { hits: 8, specials: 2 } });
  // Seeded matches run to a real decision, including Shell's Final Demand.
  // The result menu then receives ordinary pad input to rematch or change setup.
  add("result-rematch", { start: "fight", p1: "shell", p2: "vat", stage: "castle", auto: "1", level: "0", seed: "34" },
    pad().wait(7040).press("start").wait(110),
    { mode: 4, fights: 2, matches: 1, lastWinner: 0, finishers: 1, finisher: "", cpuLevel: 0, wins: [0, 0],
      setup: { p1: "shell", p2: "vat", stage: "castle", pick: 0, cursors: [3, 6] } });
  add("result-defeat", { start: "fight", p1: "hodl", p2: "algorithm", stage: "core", auto: "1", level: "7", seed: "21" },
    pad().wait(7532).press("down").press("a").wait(16).press("right").press("down").press("left")
      .wait(16).press("start").wait(24).press("start").wait(110),
    { mode: 4, fights: 2, matches: 1, lastWinner: 1, cpuLevel: 6, wins: [0, 0],
      setup: { p1: "hodl", p2: "algorithm", stage: "temple", level: 6 } });
  add("bonus-success", {start:"bonus",p1:"excel",tier:"0"},
    pad().wait(30).hold(["a"],34,true).wait(22).hold(["a"],31,true).wait(22)
      .hold(["a"],27,true).wait(70).press("a").wait(35),
    {mode:5,rung:3,fights:0,matches:0,arcade:{appeals:4,bonusSeen:1},bonus:{opened:3,done:1}});
  add("bonus-pause-timeout", {start:"bonus",p1:"nondom",tier:"1"},
    pad().wait(30).hold(["a"],30,true).press("start",["a"]).wait(60).press("start")
      .hold(["a"],1,true).wait(730),
    {mode:12,paused:false,arcade:{appeals:3,bonusSeen:2},bonus:{opened:0,done:2,time:0}});
  add("appeal-retry", {start:"continue",p1:"audit",rung:"6",appeals:"4"},
    pad().wait(30).press("a").wait(24).press("start").wait(110),
    {mode:4,rung:6,p1:"audit",p2:"vat",fights:1,matches:0,cpuLevel:6,arcade:{appeals:3,bonusSeen:0}});
  add("appeal-close-restart", {start:"continue",p1:"nondom",rung:"7",appeals:"1"},
    pad().wait(600).wait(360).press("a").wait(24).press("a").wait(24).press("start").wait(40),
    {mode:3,rung:0,fights:0,matches:0,setup:{p1:"nondom"},arcade:{appeals:3,bonusSeen:0}});
  // The optional witness card is persistent, its dossier can be read, and
  // declining returns to the original rung without consuming an appeal.
  add("secret-offer", {start:"secret",p1:"audit"},
    pad().wait(30).press("c").wait(12).press("right").wait(12).press("b").wait(12).press("b").wait(40),
    {mode:5,rung:3,fights:0,matches:0,arcade:{appeals:3,bonusSeen:1},secret:{offered:true,battle:false,outcome:0,assisted:true}});
  // The witness's own projectile, delayed disappearance and counter. The
  // teleport changes facing, so the last physical motion reverses directions.
  add("witness-moves", {start:"practice",p1:"redacted",p2:"excel",stage:"archive"},
    pad().motion([4,6],"d").wait(90).motion([2,2],"d").wait(60).motion([4,6],"d")
      .press("start").wait(30).press("start").wait(60).press("select").wait(5),
    {mode:4,kind:2,hits:1,specials:3,hp:[1100,1000],setup:{stage:"archive"}});
  add("secret-loss", {start:"secret",p1:"excel",seed:"21"},
    pad().wait(30).press("a").wait(30).press("a").wait(8000).press("b").wait(35).press("a").wait(10),
    {mode:3,rung:3,matches:1,lastWinner:1,arcade:{appeals:3,bonusSeen:1},secret:{offered:true,battle:false,outcome:0,assisted:true,revealed:false}});
  // Both personal gestures play through the full dialogue, then the normal
  // automatic fight start still accepts pause and resume.
  add("introductions", {start:"ladder",p1:"audit",rung:"7"},
    pad().wait(362).press("start").wait(30).press("start").wait(105),
    {mode:4,kind:0,rung:7,p1:"audit",p2:"algorithm",fights:1,matches:0,paused:false});
  // A gift, paused before the offer, resets and repeats through ordinary input.
  add("settlement", {start:"practice",p1:"nondom",p2:"vat",stage:"castle"},
    pad().wait(110).press("start").press("down").press("down").press("right").press("right").press("start").wait(4)
      .motion([4,2,6],"a").wait(45).press("start").wait(90).press("start").wait(210)
      .motion([4,2,6],"a").wait(100),
    {mode:4,kind:2,phase:5,finishers:2,settlements:2,finFx:13,training:{drill:3}});
  return out;
}
module.exports = { cases };
