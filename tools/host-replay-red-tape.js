#!/usr/bin/env node
/* The C Red Tape against the JavaScript one, tick by tick.

   There is no browser golden for cartridge 01, so the reference is
   tools/sim-red-tape.js: the real games/red-tape/game.js run headless,
   Math.random on the console's generator. This builds
   firmware/cartridges/red-tape/host with the laptop's C compiler (any
   warning fails the build), then runs each tape below through both at once:
   the runner ticks the JS, the same tick's input goes down a pipe to
   tor-replay, which sends back its whole state and its frame, and the two
   are compared before the next tick. A bot tape is played by a bot reading
   the JS's state, and the C gets exactly what the bot pressed.

     node tools/host-replay-red-tape.js [name ...] [--keep-going] [--shots] [--at T,T,...]

   State: every slot of the wide digest (every field of every entity, doubles
   bit for bit) must match on every tick; the first slots to differ are named.
   Frames: a pixel the JS drew without an alpha effect must match in RGB; a
   pixel under one (the runner masks those) is counted, by effect, with the
   share that differs and the largest colour distance. --shots saves the JS
   and the C side by side for a few ticks of each tape (and --at's ticks) to
   TOR_SHOTS, default the system's temp directory. Exits non-zero
   if any state or unmasked pixel differs, or if the C ever filled an array
   the JS would have grown. Skips, with a note, where there is no make or cc. */
"use strict";
const { spawn, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const SIM = require("./sim-red-tape.js");
const SC = require("./sim-red-tape-canvas.js");

const hostDir = path.join(SIM.ROOT, "firmware", "cartridges", "red-tape", "host");
const W = SIM.W, H = SIM.H, PIX = W * H;

/* name, the dev level (0 for none), ticks, tape, dev keys */
const TAPES = [
  ["attract", 0, 1500, "bot:1,start:700", ""],
  ["street", 1, 16000, "bot:11", ""],
  ["office", 2, 14000, "bot:12", ""],
  ["basement", 3, 16000, "bot:13", "o@3000"],
  ["roof", 4, 30000, "bot:14", "g@25"],
  ["boss", 4, 14000, "bot:15", "g@25,4@60"],
  ["gameover", 1, 9000, "idle:5,appeals:1", ""],
  ["mash", 2, 6000, "mash:9", ""],
  ["cards", 3, 4000, "bot:16", "e@900,n@1700,p@2100,p@2160,e@2600"],
  ["won", 4, 2400, "bot:17", "1@400,e@600"]
];

function run(cmd, args, opts) {
  const r = spawnSync(cmd, args, Object.assign({ encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }, opts || {}));
  return { ok: r.status === 0 && !r.error, out: r.stdout || "", err: r.stderr || "", error: r.error };
}
function build() {
  const make = run("make", ["-s", "-C", hostDir, "tor-replay"]);
  if (make.error && make.error.code === "ENOENT") return { skip: "no make on this machine" };
  if (!make.ok) {
    const all = make.out + make.err;
    if (/cc: not found|command not found/.test(all)) return { skip: "no C compiler on this machine" };
    return { fail: "the host build failed\n" + all };
  }
  return { bin: path.join(hostDir, "tor-replay") };
}

/* reads exact byte counts from a child's stdout as they arrive */
function reader(stream) {
  let bufs = [], have = 0, want = 0, wake = null, ended = false;
  stream.on("data", function (b) { bufs.push(b); have += b.length; if (wake && have >= want) { const w = wake; wake = null; w(); } });
  stream.on("end", function () { ended = true; if (wake) { const w = wake; wake = null; w(); } });
  return function (n) {
    return new Promise(function (resolve, reject) {
      const take = function () {
        if (have < n) { if (ended) return reject(new Error("tor-replay ended early")); want = n; wake = take; return; }
        const all = bufs.length === 1 ? bufs[0] : Buffer.concat(bufs);
        resolve(all.subarray(0, n));
        bufs = all.length > n ? [all.subarray(n)] : []; have -= n;
      };
      take();
    });
  };
}

function shot(file, js, cRGB) {
  const out = Buffer.alloc(W * 2 * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x, o1 = (y * W * 2 + x) * 3, o2 = (y * W * 2 + W + x) * 3;
    out[o1] = js.data[p * 4]; out[o1 + 1] = js.data[p * 4 + 1]; out[o1 + 2] = js.data[p * 4 + 2];
    out[o2] = cRGB[p * 3]; out[o2 + 1] = cRGB[p * 3 + 1]; out[o2 + 2] = cRGB[p * 3 + 2];
  }
  fs.writeFileSync(file, SIM.encodePNG(W * 2, H, out));
}

async function tape(bin, t, opts) {
  const [name, level, ticks, spec, keys] = t;
  const query = "dev" + (level ? "&level=" + level : "");
  const inst = SIM.boot({ level: level, keys: keys });
  const bot = SIM.makeBot(spec), list = bot ? null : SIM.readTape(spec);
  const child = spawn(bin, ["--bin", "--query", query, "--keys", keys], { stdio: ["pipe", "pipe", "inherit"] });
  const read = reader(child.stdout);
  const res = { overflow: 0, name: name, ticks: 0, stateDiff: -1, slots: "", pixTicks: 0, firstPix: -1, pixMax: 0, masked: {}, maskedTicks: 0, modes: {}, end: "" };
  const cRGB = Buffer.alloc(PIX * 3);
  const shotsAt = new Set([60, Math.floor(ticks / 3), Math.floor(ticks * 2 / 3), ticks - 1].concat(opts.at));
  let lastMode = "";
  for (let i = 0; i < ticks; i++) {
    const v = bot ? bot(inst.S, i) : (i < list.length ? list[i] >>> 0 : 0);
    child.stdin.write(v + "\n");
    SIM.tick(inst, v, i);
    const head = await read(16), n = head.readInt32LE(8);
    res.overflow = head.readInt32LE(12);
    const wideC = await read(n * 4), pal = await read(768), fb = await read(PIX);
    res.ticks = i + 1;
    const mode = inst.S.mode + (inst.S.level + 1);
    res.modes[mode] = (res.modes[mode] || 0) + 1;
    /* state */
    const w = SIM.digestWide(inst);
    if (res.stateDiff < 0) {
      const bad = [];
      for (let k = 0; k < Math.max(w.v.length, n); k++) {
        const c = k < n ? wideC.readInt32LE(k * 4) : undefined;
        if (w.v[k] !== c) bad.push((w.n[k] || "slot " + k) + " C " + c + " JS " + w.v[k]);
      }
      if (bad.length) { res.stateDiff = i; res.slots = bad.slice(0, 8).join("; ") + (bad.length > 8 ? " and " + (bad.length - 8) + " more" : ""); }
      let h = 0x811c9dc5; SIM.digestCompact(w).forEach(function (x) { h = SIM.fnv(h, x); }); h = SIM.fnv(h, inst.rng.state());
      if (!bad.length && (h >>> 0) !== head.readUInt32LE(4)) { res.stateDiff = i; res.slots = "the compact digest (the cart's digest()) hashes differently"; }
    }
    /* frame */
    const js = inst.screen;
    let diff = 0, anyMasked = false;
    for (let p = 0; p < PIX; p++) {
      const q = fb[p] * 3, r = pal[q], g = pal[q + 1], b = pal[q + 2];
      cRGB[p * 3] = r; cRGB[p * 3 + 1] = g; cRGB[p * 3 + 2] = b;
      const m = js.mask[p], jr = js.data[p * 4], jg = js.data[p * 4 + 1], jb = js.data[p * 4 + 2];
      const same = r === jr && g === jg && b === jb;
      if (m) {
        anyMasked = true;
        const e = res.masked[m] || (res.masked[m] = { px: 0, diff: 0, max: 0 });
        e.px++;
        if (!same) { e.diff++; const d = Math.sqrt((r - jr) * (r - jr) + (g - jg) * (g - jg) + (b - jb) * (b - jb)); if (d > e.max) e.max = d; }
      } else if (!same) diff++;
    }
    if (anyMasked) res.maskedTicks++;
    if (diff) {
      res.pixTicks++; if (diff > res.pixMax) res.pixMax = diff;
      if (res.firstPix < 0) { res.firstPix = i; if (opts.shots) shot(path.join(opts.dir, "tor-" + name + "-unmasked-" + i + ".png"), js, cRGB); }
    }
    if (opts.shots && (shotsAt.has(i) || inst.S.mode !== lastMode)) shot(path.join(opts.dir, "tor-" + name + "-" + i + "-" + inst.S.mode + ".png"), js, cRGB);
    lastMode = inst.S.mode;
    if (!opts.keepGoing && res.stateDiff >= 0 && i > res.stateDiff + 2) break;
  }
  child.stdin.end();
  await new Promise(function (resolve) { child.on("close", resolve); });
  const S = inst.S;
  res.end = "mode " + S.mode + ", level " + (S.level + 1) + ", zone " + (S.zone + 1) + ", returns " + S.returns + ", days " + S.days + ", penalties " + S.penalties;
  return res;
}

function effectName(id) { const e = SC.EFFECTS[id]; return e ? "rgba(" + e.rgb.join(",") + ") a8 " + e.a8 : "effect " + id; }

async function main() {
  const names = process.argv.slice(2).filter(function (a, i, all) { return !/^--/.test(a) && all[i - 1] !== "--at"; });
  const at = process.argv.indexOf("--at");
  const opts = { keepGoing: process.argv.indexOf("--keep-going") >= 0, shots: process.argv.indexOf("--shots") >= 0 || at >= 0, dir: process.env.TOR_SHOTS || os.tmpdir(),
    at: at >= 0 ? process.argv[at + 1].split(",").map(Number) : [] };
  const b = build();
  if (b.skip) { console.log("host-replay-red-tape skipped: " + b.skip); return; }
  if (b.fail) { console.error("host-replay-red-tape: " + b.fail); process.exit(2); }
  let bad = 0;
  const all = {};
  for (const t of TAPES) {
    if (names.length && names.indexOf(t[0]) < 0) continue;
    const t0 = Date.now(), r = await tape(b.bin, t, opts);
    const ok = r.stateDiff < 0 && r.pixTicks === 0 && !r.overflow;
    if (!ok) bad++;
    let mp = 0, md = 0, mx = 0;
    Object.keys(r.masked).forEach(function (k) { const e = r.masked[k]; mp += e.px; md += e.diff; mx = Math.max(mx, e.max); const a = all[k] || (all[k] = { px: 0, diff: 0, max: 0 }); a.px += e.px; a.diff += e.diff; a.max = Math.max(a.max, e.max); });
    console.log((ok ? "ok   " : "FAIL ") + r.name + ": " + r.ticks + " ticks in " + ((Date.now() - t0) / 1000).toFixed(0) + " s, ends " + r.end);
    console.log("     state " + (r.stateDiff < 0 ? "matches on every tick" : "diverges at tick " + r.stateDiff + ": " + r.slots));
    console.log("     frames " + (r.pixTicks ? r.pixTicks + " ticks with unmasked pixels differing, first at " + r.firstPix + ", at most " + r.pixMax + " pixels" : "match outside the alpha effects on every tick") +
      "; effects on screen on " + r.maskedTicks + " ticks, " + (mp ? (100 * md / mp).toFixed(1) + "% of their " + mp + " pixels differ, largest distance " + mx.toFixed(0) : "none"));
    console.log("     ticks by mode " + JSON.stringify(r.modes) + (r.overflow ? "; the C filled a fixed array " + r.overflow + " times" : ""));
  }
  console.log("effects, every tape: pixels, share differing, largest colour distance");
  Object.keys(all).sort(function (a, b) { return all[b].px - all[a].px; }).forEach(function (k) {
    const e = all[k]; console.log("  " + effectName(+k) + ": " + e.px + " px, " + (100 * e.diff / e.px).toFixed(1) + "%, " + e.max.toFixed(0));
  });
  process.exit(bad ? 1 : 0);
}
if (require.main === module) main().catch(function (e) { console.error(e); process.exit(2); });
