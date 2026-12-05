#!/usr/bin/env node
/* The C Shoebox against the JavaScript one, tick by tick. Shoebox has no
   browser golden, so the reference is games/shoebox/game.js itself, run
   headless by tools/sim-shoebox.js. This builds
   firmware/cartridges/shoebox/host with the laptop's C compiler (warnings are
   errors), plays each tape of the battery through both with the same seed,
   and compares, per tick:

   - the state: FNV-1a over the digest slots and the generator's state. Every
     tick must match; on a miss it names the first slot that differs.
   - the frame: FNV-1a over the screen's RGB, the C's taken through its
     palette. Every tick must match except where the JS draws something the
     console has no call for and the C approximates it: the death's turn at an
     angle that is not a quarter turn, and its fade. Those ticks are listed as
     ranges, and one tick of each range is written as a PPM from each side
     (js-*.ppm and c-*.ppm) into --out for the owner's eye.
   - the sound and the save: each Snd call's tones, through the conversion
     tools/build-shoebox.js uses for the tables, against the rows the C hands
     the console; each Bgm call against its snd_music call; each
     localStorage write of the best against the blob the C commits.
   - the menu card: cover() at shell ticks 0 to 7,199 on both sides.

     node tools/host-replay-shoebox.js                 the battery
     node tools/host-replay-shoebox.js --tape walker:1 --seed 7 --ticks 9000 [--level N]
     node tools/host-replay-shoebox.js --out DIR       where the PPMs go

   Exits non-zero on any mismatch outside the listed ranges. Skips, with a
   note, on a machine with no make or cc, as tools/host-check.js does. */
"use strict";
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const SIM = require("./sim-shoebox.js");
const { toneRows, SFX_CH } = require("./build-shoebox.js");

const root = path.join(__dirname, "..");
const hostDir = path.join(root, "firmware", "cartridges", "shoebox", "host");

function argOf(name, dflt) { const i = process.argv.indexOf(name); return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : dflt; }
const OUT = argOf("--out", path.join(os.tmpdir(), "shoebox-replay"));

/* name, tape, seed, ticks, the year every game starts in (?dev&level=N) and a
   best score already saved (the C's blob, the JS's localStorage). The walker
   plays in closed loop against the JS with the same seed, so it clears level 1
   and plays into level 2 on these seeds; random wanders into the inspectors;
   ",pause" presses Start now and then and ",mash" Start or A in any mode.
   Level 2 is as far as the walker gets, so the later years start there. */
const BATTERY = [
  ["the title", "none", 1, 1500],
  ["a clear, level 2, game over and a new game", "walker:3", 11, 10500],
  ["two clears, both years-two lost", "walker:1,w5", 3, 21000],
  ["random, deaths and game overs, paused", "random:1,pause", 3, 6000],
  ["Start and A mashed in every mode", "random:2,mash", 9, 9000],
  ["three inspectors caught circling as eyes, paused", "walker:2,pause", 5, 8000],
  ["year 5: inspectors at 1.54, three eaten in a three second window", "walker:1", 7, 6000, 5],
  ["year 9: the speed cap, a one second window, the 5,000 rebate", "walker:3", 11, 6000, 9],
  ["year 10: eight certificates and no window at all", "walker:1,w0", 3, 6000, 10],
  ["a best of 4,400 already saved, beaten by 20", "walker:3", 11, 4400, 0, 4400]
];

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, Object.assign({ encoding: "utf8", maxBuffer: 1024 * 1024 * 1024 }, opts || {}));
  return { ok: r.status === 0 && !r.error, out: (r.stdout || ""), err: (r.stderr || ""), error: r.error };
}
function build() {
  const make = run("make", ["-s", "-C", hostDir, "shoebox-replay"]);
  if (make.error && make.error.code === "ENOENT") return { skip: "no make on this machine" };
  if (!make.ok) {
    const all = make.out + make.err;
    if (/cc: not found|command not found/.test(all)) return { skip: "no C compiler on this machine" };
    return { fail: "the host build failed\n" + all };
  }
  return {};
}

/* the C side: { pix, state, digests, snd: Map tick -> [line] } */
function replayC(tape, seed, ticks, frames, level, best) {
  const args = ["--query", "seed=" + seed + (level ? "&level=" + level : ""), "--ticks", String(ticks), "--digest", "--snd"];
  if (best) args.push("--best", String(best));
  frames.forEach(function (f) { args.push("--frame", String(f.tick), f.c); });
  const bin = run(path.join(hostDir, "shoebox-replay"), args, { input: tape.join("\n") + "\n" });
  if (!bin.ok) throw new Error("shoebox-replay failed\n" + bin.err + bin.out.slice(-2000));
  const pix = [], state = [], digests = [], snd = new Map();
  for (const line of bin.out.split("\n")) {
    if (!line) continue;
    if (line[0] === "s") {
      const f = line.split(" "), t = Number(f[1]), rest = f.slice(2).join(" ");
      if (!snd.has(t)) snd.set(t, []);
      snd.get(t).push(rest);
      continue;
    }
    const f = line.split(" ");
    pix.push(Number(f[1]) >>> 0);
    state.push(Number(f[2]) >>> 0);
    digests.push(f.slice(3));
  }
  return { pix: pix, state: state, digests: digests, snd: snd };
}

/* what the C should have said for each Snd and Bgm call the JS made */
function expectedSound(inst) {
  const want = new Map();
  inst.calls.forEach(function (c, i) {
    let line;
    if (c.what.indexOf("snd.") === 0) {
      const name = c.what.slice(4);
      const rows = toneRows(inst.tones.filter(function (t) { return t.call === i; }), name in SFX_CH ? SFX_CH[name] : 1);
      line = rows.length === 1 && rows[0][0] === 0 ? "note " + rows[0].join(",") : "seq " + rows.map(function (r) { return r.join(","); }).join(" ");
    } else if (c.what === "save") {
      line = "save " + c.value;
    } else {
      line = { "bgm.play": "music " + "audio/theme.mp3", "bgm.stop": "music_stop 30", "bgm.pause": "music_pause", "bgm.resume": "music_resume" }[c.what];
    }
    if (!want.has(c.tick)) want.set(c.tick, []);
    want.get(c.tick).push(line);
  });
  return want;
}

function ranges(ticks) {
  const out = [];
  ticks.forEach(function (t) {
    const last = out[out.length - 1];
    if (last && t === last[1] + 1) last[1] = t; else out.push([t, t]);
  });
  return out;
}

function one(name, spec, seed, ticks, level, best) {
  const t0 = Date.now();
  const tape = SIM.makeTape(spec, seed, ticks, level);
  /* one JS pass; it photographs a turn at dead 33, where k * 4 is 1.5 and the
     nearest frame is furthest off, and a fade at dead 90, its middle */
  const tag = spec.replace(/[^\w]+/g, "_") + "-s" + seed, frames = [];
  fs.mkdirSync(OUT, { recursive: true });
  const inst = SIM.boot({ seed: seed, best: best });
  const js = SIM.run(inst, ticks, tape, { dump: true, flush: true, level: level, each: function (i, one, e) {
    if (!e || frames.length >= 4 || (one.T.S.pac.dead !== 33 && one.T.S.pac.dead !== 90)) return;
    const f = { tick: i, js: path.join(OUT, "js-" + tag + "-" + i + ".ppm"), c: path.join(OUT, "c-" + tag + "-" + i + ".ppm") };
    SIM.writePPM(f.js, one.screen);
    frames.push(f);
  } });
  const effect = new Map();
  js.effects.forEach(function (e) { effect.set(e.tick, e); });
  const eRanges = ranges(js.effects.map(function (e) { return e.tick; }));
  const c = replayC(tape, seed, ticks, frames, level, best);

  const S = inst.T.S, report = { name: name, ok: true, lines: [] };
  const say = function (s) { report.lines.push(s); };
  let ds = -1;
  for (let i = 0; i < ticks; i++) if (c.state[i] !== js.state[i]) { ds = i; break; }
  if (ds >= 0) {
    report.ok = false;
    const a = c.digests[ds], b = js.lines[ds].split(" ").slice(3), n = Math.max(a.length, b.length), diffs = [];
    for (let k = 0; k < n; k++) if (a[k] !== b[k]) diffs.push((k === n - 1 ? "rng" : SIM.slotName(k, n - 1)) + " C " + a[k] + " JS " + b[k]);
    say("state diverges at tick " + ds + ": " + diffs.slice(0, 8).join("; "));
  }
  let pixBad = 0, pixEffect = 0, effectMatch = 0, firstBad = -1;
  for (let i = 0; i < ticks; i++) {
    const same = c.pix[i] === js.pix[i];
    if (effect.has(i)) { pixEffect++; if (same) effectMatch++; continue; }
    if (!same) { pixBad++; if (firstBad < 0) firstBad = i; }
  }
  if (pixBad) { report.ok = false; say("frames differ on " + pixBad + " ticks outside the effects, first at tick " + firstBad); }
  const want = expectedSound(inst);
  let sndBad = 0, sndN = 0, firstSnd = null;
  const allTicks = new Set(Array.from(want.keys()).concat(Array.from(c.snd.keys())));
  allTicks.forEach(function (t) {
    const a = (c.snd.get(t) || []).join(" | "), b = (want.get(t) || []).join(" | ");
    sndN += (want.get(t) || []).length;
    if (a !== b) { sndBad++; if (!firstSnd || t < firstSnd.t) firstSnd = { t: t, c: a, js: b }; }
  });
  if (sndBad) { report.ok = false; say("sound differs on " + sndBad + " ticks, first at tick " + firstSnd.t + ": C [" + firstSnd.c + "] JS [" + firstSnd.js + "]"); }
  const modes = new Map();
  for (let i = 0; i < ticks; i++) { const m = SIM.MODES[Number(js.lines[i].split(" ")[3])]; modes.set(m, (modes.get(m) || 0) + 1); }
  report.summary = name + " (tape " + spec + ", seed " + seed + (level ? ", year " + level : "") + ", " + ticks + " ticks, " + ((Date.now() - t0) / 1000).toFixed(1) + " s): " +
    "state " + (ds < 0 ? "matches on every tick" : "DIVERGES") + "; frames " + (pixBad ? "DIFFER" : "match on all " + (ticks - pixEffect) + " ticks outside the effects") +
    (pixEffect ? ", " + pixEffect + " effect ticks (" + effectMatch + " of them match anyway)" : "") + "; sound " + (sndBad ? "DIFFERS" : sndN + " calls match");
  report.detail = "  JS ends in " + S.mode + ", level " + S.level + ", score " + S.score + ", best " + S.best + "; ticks by mode " +
    Array.from(modes).map(function (kv) { return kv[0] + " " + kv[1]; }).join(", ");
  report.effects = eRanges.map(function (r) {
    const e = effect.get(r[0]), e2 = effect.get(r[1]);
    return "ticks " + r[0] + ".." + r[1] + " (dead " + e.dead + ".." + e2.dead + ", " + e.what + " .. " + e2.what + ")";
  });
  report.frames = frames;
  return report;
}

function coverCheck(n) {
  const bin = run(path.join(hostDir, "shoebox-replay"), ["--cover", String(n)]);
  if (!bin.ok) throw new Error("shoebox-replay --cover failed\n" + bin.err);
  const c = bin.out.trim().split("\n").map(function (l) { return Number(l.split(" ")[2]) >>> 0; });
  const inst = SIM.boot({ seed: 1 }), cv = new SIM.Canvas(320, 240), g = cv.getContext();
  let bad = -1;
  for (let t = 0; t < n; t++) {
    inst.def.cover(g, 100, 50, 46, 40, t);
    let h = 0x811c9dc5;
    for (let y = 50; y < 90; y++) for (let x = 100; x < 146; x++) {
      const v = cv.px[y * 320 + x];
      h = Math.imul(h ^ (v & 255), 0x01000193); h = Math.imul(h ^ ((v >>> 8) & 255), 0x01000193); h = Math.imul(h ^ ((v >>> 16) & 255), 0x01000193);
    }
    if ((h >>> 0) !== c[t] && bad < 0) bad = t;
  }
  return bad;
}

function main() {
  const b = build();
  if (b.skip) { console.log("host-replay-shoebox skipped: " + b.skip); process.exit(0); }
  if (b.fail) { console.error("host-replay-shoebox: " + b.fail); process.exit(2); }
  const single = argOf("--tape", null);
  const list = single ? [["--tape " + single, single, parseInt(argOf("--seed", "1"), 10), parseInt(argOf("--ticks", "6000"), 10), parseInt(argOf("--level", "0"), 10)]] : BATTERY;
  let bad = 0;
  for (const t of list) {
    const r = one(t[0], t[1], t[2], t[3], t[4] || 0, t[5] || 0);
    console.log((r.ok ? "ok   " : "FAIL ") + r.summary);
    console.log(r.detail);
    r.lines.forEach(function (l) { console.log("  " + l); });
    r.effects.forEach(function (l) { console.log("  effect " + l); });
    r.frames.forEach(function (f) { console.log("  pictures of tick " + f.tick + ": " + f.js + " and " + f.c); });
    if (!r.ok) bad++;
  }
  if (!single) {
    const cb = coverCheck(7200);
    console.log(cb < 0 ? "ok   the menu card matches at every shell tick from 0 to 7,199" : "FAIL the menu card differs at shell tick " + cb);
    if (cb >= 0) bad++;
  }
  console.log("host-replay-shoebox: " + (bad ? bad + " FAILED" : "everything matches outside the listed effect ranges"));
  process.exit(bad ? 1 : 0);
}

if (require.main === module) main();
module.exports = { replayC: replayC, hostDir: hostDir };
