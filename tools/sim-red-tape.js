// Headless runner for cartridge 01, Red Tape: the reference the C port is held to.
//
//   node tools/sim-red-tape.js [key=value ...]
//   node tools/sim-red-tape.js level=2 ticks=6000 tape=bot:7 shot=600:/tmp/f.png
//
// Red Tape predates the console shim: it draws with canvas calls and CSS colours, uses
// floats, Math.random, setTimeout and WebAudio. This runs the real games/red-tape/game.js
// in a node vm with the shell's api stubbed the way index.html builds it, a software canvas
// (tools/sim-red-tape-canvas.js) for the screen and the offscreen canvases, no
// AudioContext (so every sound call is the silent path a browser takes before audio
// unlocks), timers run from the tick, and Math.random replaced by the console's xorshift32
// (con_seed and con_next in firmware/console/console.c), so the C draws the same numbers.
// The page always has ?dev, which only exposes the state (window.TOR_STATE) and honours
// level=N; the cartridge's warp keys need a keyboard and are never pressed.
//
// One tick is the C harness's tick: feed the tape (held in bits 0 to 8, take in 16 to 24,
// con_input_feed's rule: pending presses age, then a take arms its button for 8 ticks),
// update, draw. Per tick it gives the state digest (globals, the player, every agent,
// projectile, pickup, popup, bin and snowflake, doubles as their two 32-bit halves), the
// generator, the RGB frame's FNV-1a and the count of pixels under an alpha effect.
//
// To read the state the closures hold (the snow, the input buffers, the tables) the loader
// adds one accessor next to the line that publishes window.TOR_STATE; the file on disk is
// not touched. tools/build-red-tape.js pulls its tables through the same accessor.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const SC = require("./sim-red-tape-canvas.js");

const ROOT = path.resolve(__dirname, "..");
const GAME_FILE = path.join(ROOT, "games", "red-tape", "game.js");
const KEYS = ["up", "down", "left", "right", "a", "b", "c", "start", "select", "d"];   // the tape order: D appended, so old tapes keep their meaning
const KEY = { up: 0, down: 1, left: 2, right: 3, a: 4, b: 5, c: 6, start: 7, select: 8, d: 9 };
const W = 320, H = 240;

/* The accessor added after `window.TOR_STATE = S;`: every closure the digest or the asset
   tool needs, read live. */
const HOOK = "window.TOR_STATE = S;";
const PRIV = " window.TOR_PRIV = function () { return { SNOW: SNOW, bufHit: bufHit, bufJump: bufJump, bufServe: bufServe, lastMode: lastMode," +
  " TUNE: TUNE, ATK: ATK, JUMPKICK: JUMPKICK, KNEE: KNEE, THROW: THROW, TYPES: TYPES, LEVELS: LEVELS, PENALTIES: PENALTIES, EXCUSES: EXCUSES," +
  " C: C, POSES: POSES, OUTLINE: OUTLINE, PALS: PALS, G: G, MONTHS: MONTHS, MLEN: MLEN, SKY: SKY, B: B, OF: OF, BS: BS, RF: RF, SHOPS: SHOPS," +
  " STENCILS: STENCILS, LOGO_FONT: LOGO_FONT, FIRE: FIRE, NEON: NEON, BLINK_FAR: BLINK_FAR, BLINK_NEAR: BLINK_NEAR, LAMPS: LAMPS, FAIRY: FAIRY," +
  " STRIPS: STRIPS, BACKSIGN: BACKSIGN, HELI: HELI, STORY: STORY, ENDING: ENDING, pseed: function () { return pseed; }, layers: function () { return [farLayer, midLayer, frontLayer]; }, logo: function () { return [logoCache, logoPixels]; }," +
  " getSprite: getSprite, compilePose: compilePose, quota: quota, hero: hero, Bgm: Bgm, MISSING: MISSING, TRACKS: TRACKS, seed: function () { return seed; } }; };";

/* xorshift32, console.c's con_seed and con_next */
function makeRng(seed) {
  let s = (seed >>> 0) === 0 ? 0x9E3779B9 : seed >>> 0;
  return {
    next: function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; },
    state: function () { return s >>> 0; }
  };
}

/* Timers run from the tick: setTimeout and setInterval are booked in milliseconds and fire
   when the tick clock (16.667 ms a tick) passes them. Only sound and music use them. */
function makeTimers() {
  let now = 0, id = 1;
  const live = new Map();
  return {
    setTimeout: function (fn, ms) { const k = id++; live.set(k, { at: now + (ms || 0), fn: fn, every: 0 }); return k; },
    setInterval: function (fn, ms) { const k = id++; live.set(k, { at: now + Math.max(1, ms || 0), fn: fn, every: Math.max(1, ms || 0) }); return k; },
    clear: function (k) { live.delete(k); },
    advance: function (ms) {
      now += ms;
      for (let guard = 0; guard < 1000; guard++) {
        let best = null, bk = 0;
        live.forEach(function (t, k) { if (t.at <= now && (!best || t.at < best.at || (t.at === best.at && k < bk))) { best = t; bk = k; } });
        if (!best) return;
        if (best.every) best.at += best.every; else live.delete(bk);
        best.fn();
      }
    }
  };
}

/* an <audio> element: plays when asked (a console has no autoplay rule), and fails to load
   a track whose file is not in the repo, as the browser's error event does */
function makeAudio(timers) {
  const handlers = {};
  const a = {
    loop: false, preload: "", volume: 1, muted: false, paused: true, currentTime: 0, _src: "",
    get src() { return this._src; },
    set src(v) {
      this._src = v;
      if (v && !fs.existsSync(path.join(ROOT, v))) timers.setTimeout(function () { (handlers.error || []).forEach(function (f) { f(); }); }, 0);
    },
    addEventListener: function (ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); },
    play: function () { this.paused = false; return undefined; },
    pause: function () { this.paused = true; },
    remove: function () {}
  };
  return a;
}

function makeInput() {
  const held = {}, buf = {};
  KEYS.forEach(function (k) { held[k] = false; buf[k] = 0; });
  return {
    held: held, buf: buf,
    take: function (k) { if (buf[k] > 0) { buf[k] = 0; return true; } return false; },
    peek: function (k) { return buf[k] > 0; }
  };
}
/* con_input_feed: held from bits 0 to 8; every pending press ages a tick, then a take bit
   in 16 to 24 arms its button for 8 ticks */
function feed(input, v) {
  const h = v & 1023, k = (v >>> 16) & 1023;
  for (let i = 0; i < KEYS.length; i++) {
    const name = KEYS[i];
    input.held[name] = (h & (1 << i)) !== 0;
    if (input.buf[name] > 0) input.buf[name]--;
    if (k & (1 << i)) input.buf[name] = 8;
  }
}

let HERO = null;
function heroImage() { return HERO || (HERO = SC.decodePNG(fs.readFileSync(path.join(ROOT, "games", "red-tape", "img", "hero.png")))); }

/* Boot one cartridge instance. cfg: level (1..4, the dev entry), seed (the generator's). */
function boot(cfg, opts) {
  const o = opts || {};
  cfg = cfg || {};
  const rng = makeRng(cfg.seed === undefined ? 20260131 : Number(cfg.seed));
  const timers = makeTimers();
  const M = {};
  Object.getOwnPropertyNames(Math).forEach(function (k) { M[k] = Math[k]; });
  M.random = function () { return rng.next() / 4294967296; };
  const status = { text: "", homed: false };
  const ImageStub = function () { this.onload = null; this.width = 0; this.height = 0; this.data = null; };
  Object.defineProperty(ImageStub.prototype, "src", {
    set: function (v) { const im = heroImage(); this.width = im.width; this.height = im.height; this.data = im.data; this._src = v; if (this.onload) this.onload(); },
    get: function () { return this._src; }
  });
  const ctx = {
    console: console, Math: M, Object: Object, Array: Array, String: String, Number: Number, JSON: JSON, Error: Error,
    parseInt: parseInt, parseFloat: parseFloat, isNaN: isNaN, Map: Map, Set: Set,
    Uint8Array: Uint8Array, Uint8ClampedArray: Uint8ClampedArray, Int32Array: Int32Array, Float64Array: Float64Array,
    setTimeout: timers.setTimeout, setInterval: timers.setInterval, clearTimeout: timers.clear, clearInterval: timers.clear,
    location: { search: "?dev" + (cfg.level ? "&level=" + cfg.level : "") },
    Image: ImageStub,
    document: {
      createElement: function (tag) { if (tag === "canvas") return new SC.Canvas(0, 0, false); if (tag === "audio") return makeAudio(timers); throw new Error("sim: createElement " + tag); },
      body: { appendChild: function () {} }
    }
  };
  ctx.window = { AudioContext: undefined, webkitAudioContext: undefined };
  ctx.globalThis = ctx;
  const defs = [];
  ctx.ROM = { register: function (def) { defs.push(def); } };
  vm.createContext(ctx);
  const src = o.gameSrc || fs.readFileSync(GAME_FILE, "utf8");
  if (src.split(HOOK).length !== 2) throw new Error("sim-red-tape: the line publishing TOR_STATE was not found once in game.js");
  vm.runInContext(src.replace(HOOK, HOOK + PRIV), ctx, { filename: "game.js" });
  if (defs.length !== 1) throw new Error("sim-red-tape: game.js registered " + defs.length + " cartridges");
  const screen = new SC.Canvas(W, H, true);
  const input = makeInput();
  const api = {
    canvas: screen, ctx: screen.getContext("2d"), W: W, H: H, input: input, font: null, base: "games/red-tape/",
    muted: function () { return false; }, setStatus: function (t) { status.text = t; }, home: function () { status.homed = true; }
  };
  const game = defs[0].create(api);
  /* dev keys, the cartridge's game.key(e) under ?dev: "g@30,v@900" presses G before tick 30's
     update and V before tick 900's; the C harness calls tor_dev_key at the same ticks */
  const keys = {};
  String(cfg.keys || "").split(",").filter(Boolean).forEach(function (kv) { const m = /^(\w)@(\d+)$/.exec(kv); if (!m) throw new Error("sim: keys " + kv); (keys[+m[2]] = keys[+m[2]] || []).push(m[1]); });
  return { def: defs[0], game: game, input: input, screen: screen, rng: rng, timers: timers, status: status, vmctx: ctx, keys: keys,
    S: ctx.window.TOR_STATE, priv: ctx.window.TOR_PRIV };
}

/* ---- the state digest ----
   The wide digest is every field of the state as int32 slots, named, in the order the C's
   tor_digest_wide writes them: integers as themselves (the runner throws if a field the C
   keeps as an int is ever fractional here), doubles as their low and high 32-bit halves,
   strings as their index in a fixed list or an FNV-1a of their UTF-8 bytes. The compact
   digest, the cartridge's digest() in C, keeps the globals and the player and folds each
   list (agents, projectiles, pickups, popups, bins, snow) into a count and one hash. */
const MODES = ["attract", "play", "cleared", "won", "lost", "story", "card", "final", "theend"];
const PSTATES = ["idle", "walk", "attack", "jump", "serve", "hitstun", "knockdown", "lie", "getup", "grab"];
const ESTATES = ["approach", "idle", "windup", "strike", "recover", "hitstun", "knockdown", "thrown", "lie", "getup", "stagger", "grabbed", "served", "arrive", "scan", "vent", "reboot"];
const KINDS = ["clerk", "officer", "notice", "compliance", "archivist", "bailiff", "investigator", "algorithm"];
const PKINDS = ["paper", "box", "notice"];
const F64 = new Float64Array(1), I32 = new Int32Array(F64.buffer);
const SPLASH_WORDS = 192 / 32 + 2;   /* the C's MAX_ENEMIES / 32 + 2 */

function fnv(h, v) {
  h = Math.imul(h ^ (v & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 8) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 16) & 255), 0x01000193) >>> 0;
  h = Math.imul(h ^ ((v >>> 24) & 255), 0x01000193) >>> 0;
  return h >>> 0;
}
function textHash(s) {
  const b = Buffer.from(String(s), "utf8");
  let h = 0x811c9dc5;
  for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 0x01000193) >>> 0;
  return h | 0;
}

function Digest() { this.v = []; this.n = []; this.prefix = ""; }
Digest.prototype.i = function (name, x) {
  let v;
  if (x === undefined || x === null || x === false) v = 0;
  else if (x === true) v = 1;
  else if (typeof x === "number" && Number.isInteger(x)) v = x | 0;
  else throw new Error("digest: " + this.prefix + name + " is " + x + ", the C keeps it as an int");
  this.v.push(v); this.n.push(this.prefix + name);
};
Digest.prototype.d = function (name, x) {
  if (typeof x !== "number") { if (x === undefined) x = 0; else throw new Error("digest: " + this.prefix + name + " is " + x); }
  F64[0] = x;
  this.v.push(I32[0], I32[1]); this.n.push(this.prefix + name + ".lo", this.prefix + name + ".hi");
};
Digest.prototype.e = function (name, list, x) {
  const k = list.indexOf(x);
  if (k < 0) throw new Error("digest: " + this.prefix + name + " is " + x);
  this.v.push(k); this.n.push(this.prefix + name);
};
Digest.prototype.h = function (name, x) { this.v.push(textHash(x)); this.n.push(this.prefix + name); };

/* the C's colour list for popups (C.green and friends), by value */
function popupColours(priv) { const C = priv.C; return [C.green, C.red, C.amber, C.dim, C.cyan, C.white]; }

function digestWide(inst) {
  const S = inst.S, P = inst.priv(), dg = new Digest(), blocks = [];
  dg.e("mode", MODES, S.mode); dg.i("t", S.t); dg.i("tick", S.tick); dg.i("level", S.level);
  dg.d("days", S.days); dg.i("dayAcc", S.dayAcc); dg.i("lightT", S.lightT); dg.i("lightOff", S.lightOff);
  dg.i("windT", S.windT); dg.i("gust", S.gust); dg.i("edgeT", S.edgeT);
  dg.i("returns", S.returns); dg.i("penalties", S.penalties); dg.i("continues", S.continues);
  dg.i("zone", S.zone); dg.d("camX", S.camX); dg.i("camLocked", S.camLocked); dg.i("waveSpawned", S.waveSpawned); dg.i("waveT", S.waveT);
  dg.i("freeze", S.freeze); dg.d("shake", S.shake); dg.i("combo", S.combo); dg.i("comboT", S.comboT); dg.i("paused", S.paused);
  dg.i("hitsLanded", S.hitsLanded); dg.i("hitsTaken", S.hitsTaken);
  dg.i("bufHit", P.bufHit); dg.i("bufJump", P.bufJump); dg.i("bufServe", P.bufServe); dg.e("lastMode", [""].concat(MODES), P.lastMode);
  const p = S.player;
  dg.prefix = "p.";
  dg.d("x", p.x); dg.d("y", p.y); dg.d("z", p.z); dg.d("vz", p.vz); dg.d("vx", p.vx); dg.i("face", p.face);
  dg.e("state", PSTATES, p.state); dg.i("st", p.st); dg.i("atk", p.atk); dg.i("atkHit", p.atkHit); dg.i("chain", p.chain);
  dg.i("jumpAtk", p.jumpAtk); dg.i("jumpHit", p.jumpHit); dg.i("invuln", p.invuln); dg.i("flash", p.flash);
  dg.i("held", p.held ? S.enemies.indexOf(p.held) : -1); dg.i("grabHits", p.grabHits); dg.i("anim", p.anim); dg.i("serveDone", p.serveDone);
  dg.prefix = "";
  /* the story, the season card, the celebration and the sign-out (game.js, STORY AND CELEBRATION) */
  dg.i("signOut", S.signOut); dg.i("signT", S.signT); dg.d("panFrom", S.panFrom); dg.i("pseed", P.pseed());
  dg.i("snap.hitsLanded", S.snap.hitsLanded); dg.i("snap.hitsTaken", S.snap.hitsTaken); dg.i("snap.penalties", S.snap.penalties);
  const st = S.story;
  dg.i("story", !!st);
  dg.i("story.i", st ? st.i : 0); dg.i("story.chars", st ? st.chars : 0); dg.i("story.t", st ? st.t : 0); dg.i("story.wipe", st ? st.wipe : 0);
  dg.i("story.then", st ? ["card", "theend"].indexOf(st.then) : 0);
  const se = S.season;
  dg.i("season", !!se);
  dg.i("season.returns", se ? se.returns : 0); dg.i("season.quota", se ? se.quota : 0); dg.d("season.spare", se ? se.spare : 0); dg.d("season.frac", se ? se.frac : 0);
  dg.i("season.landed", se ? se.landed : 0); dg.i("season.taken", se ? se.taken : 0); dg.i("season.pens", se ? se.pens : 0);
  dg.h("season.date", se ? se.date : ""); dg.h("season.unit", se ? se.unit : "");
  const head = dg.v.length;
  function block(name, list, fn) {
    const from = dg.v.length;
    dg.i(name + ".n", list.length);
    list.forEach(function (x, k) { dg.prefix = name + "[" + k + "]."; fn(x, k); });
    dg.prefix = "";
    blocks.push([from, dg.v.length]);
  }
  block("wave", S.waveQueue, function (q) { dg.e("type", KINDS, q.type); dg.i("side", q.side); dg.i("t", q.t); });
  block("e", S.enemies, function (e) {
    dg.e("kind", KINDS, e.kind); dg.d("x", e.x); dg.d("y", e.y); dg.d("z", e.z); dg.d("vz", e.vz); dg.d("vx", e.vx); dg.i("face", e.face);
    dg.i("hp", e.hp); dg.i("maxhp", e.maxhp); dg.e("state", ESTATES, e.state); dg.i("st", e.st); dg.d("cd", e.cd); dg.i("side", e.side); dg.d("yoff", e.yoff);
    dg.i("flash", e.flash); dg.i("stag", e.stag); dg.i("thinkT", e.thinkT); dg.i("hitDone", e.hitDone); dg.i("anim", e.anim);
    dg.i("timer", e.timer); dg.i("bursts", e.bursts); dg.i("phase", e.phase); dg.i("servesLeft", e.servesLeft); dg.i("loot", e.loot); dg.i("summoned", e.summoned);
    const words = new Int32Array(SPLASH_WORDS);
    Object.keys(e.splashed || {}).forEach(function (key) { const j = parseInt(/\d+$/.exec(key)[0], 10); if (j < SPLASH_WORDS * 32) words[j >> 5] |= 1 << (j & 31); });
    for (let k = 0; k < SPLASH_WORDS; k++) dg.i("splash" + k, words[k]);
  });
  block("q", S.projectiles, function (q) {
    dg.d("x", q.x); dg.d("y", q.y); dg.d("z", q.z); dg.d("vx", q.vx); dg.i("life", q.life); dg.i("w", q.w); dg.i("dmg", q.dmg); dg.e("kind", PKINDS, q.kind); dg.i("delay", q.delay);
  });
  block("k", S.pickups, function (k) { dg.d("x", k.x); dg.d("y", k.y); dg.d("z", k.z); dg.d("vz", k.vz); dg.e("text", P.EXCUSES, k.text); dg.i("t", k.t); });
  const PC = popupColours(P);
  block("pop", S.popups, function (q) { dg.d("x", q.x); dg.d("y", q.y); dg.h("text", q.text); dg.e("col", PC, q.col); dg.i("t", q.t); dg.d("vy", q.vy); });
  block("bin", S.bins, function (b) { dg.i("x", b.x); dg.i("y", b.y); dg.i("alive", b.alive); dg.i("wob", b.wob); });
  block("snow", P.SNOW, function (f) { dg.d("x", f.x); dg.d("y", f.y); dg.d("v", f.v); dg.d("w", f.w); });
  block("paper", S.papers, function (q) { dg.d("x", q.x); dg.d("y", q.y); dg.d("vx", q.vx); dg.d("vy", q.vy); dg.d("ph", q.ph); dg.i("mark", q.mark); });
  block("fleck", S.flecks, function (f) { dg.d("x", f.x); dg.d("y", f.y); dg.i("t", f.t); });
  return { v: dg.v, n: dg.n, head: head, blocks: blocks };
}
/* the compact digest: the head verbatim, then each block as its count and its FNV-1a */
function digestCompact(w) {
  const out = w.v.slice(0, w.head);
  w.blocks.forEach(function (b) {
    let h = 0x811c9dc5;
    for (let k = b[0]; k < b[1]; k++) h = fnv(h, w.v[k]);
    out.push(w.v[b[0]], h | 0);
  });
  return out;
}

/* ---- tapes ----
   A tape is one integer a tick (held | take << 16). Besides fixed tapes ("none", or a file
   of integers) the runner can make one while it plays: a bot reads the JS state each tick
   and chooses the buttons, and the run records them, so the C replays exactly what the
   bot pressed. bot:SEED brawls to win, idle:SEED stands still and appeals, mash:SEED
   presses at random. ",start:N" presses Start at tick N (the first only, by default 20). */
function bit(k) { return 1 << KEY[k]; }
function makeBot(spec) {
  const m = /^(bot|idle|mash):(\d+)(?:,start:(\d+))?(?:,appeals:(\d+))?$/.exec(spec);
  if (!m) return null;
  const style = m[1], first = m[3] ? parseInt(m[3], 10) : 20, maxAppeals = m[4] ? parseInt(m[4], 10) : 99;
  const r = makeRng(parseInt(m[2], 10) || 1);
  let hold = 0, dir = 0, vdir = 0, lastA = -99, appeals = 0, lure = 0, lastRet = -1, lastRetT = 0, wander = 0;
  return function (S, t) {
    let held = 0, take = 0;
    if (S.mode === "attract") { if (t === first) take |= bit("start"); return held | (take << 16); }
    /* the story: A finishes a caption at tick 40 and turns the page at 80 (the idle bot lets every
       caption type out and every panel run its 15 seconds); the card runs out by itself.
       The celebration: Start at 240 shows the whole tally, again at 330 moves on; the sign-out runs out */
    if (S.mode === "story") { if (style !== "idle" && (S.story.t === 40 || S.story.t === 80)) take |= bit("a"); return held | (take << 16); }
    if (S.mode === "cleared" || S.mode === "won") { if (S.t === 240 || S.t === 330) take |= bit("start"); return held | (take << 16); }
    if (S.mode === "theend") { if (S.t === 120) take |= bit("start"); return held | (take << 16); }
    if (S.mode === "lost") { if (S.t === 150 && appeals < maxAppeals) { appeals++; take |= bit("start"); } return held | (take << 16); }
    if (S.mode !== "play") return 0;
    if (style === "idle") return 0;
    if (style === "mash") {
      if (hold-- <= 0) { hold = 6 + r.next() % 40; dir = (r.next() % 3) - 1; vdir = (r.next() % 3) - 1; }
      if (dir < 0) held |= bit("left"); if (dir > 0) held |= bit("right");
      if (vdir < 0) held |= bit("up"); if (vdir > 0) held |= bit("down");
      const k = r.next() % 100;
      if (k < 12) take |= bit("a"); else if (k < 15) take |= bit("c"); else if (k < 16) take |= bit("b");
      return held | (take << 16);
    }
    const p = S.player, live = S.enemies.filter(function (e) { return e.state !== "served"; });
    const lo = S.zone * 400 + 7, hi = (S.zone + 1) * 400 - 7;
    if (S.returns !== lastRet) { lastRet = S.returns; lastRetT = t; }
    if (t - lastRetT > 1500 && !wander) { wander = 240; lastRetT = t; dir = r.next() % 2 ? 1 : -1; }
    if (wander > 0) { wander--; held |= dir < 0 ? bit("left") : bit("right"); if (r.next() % 9 === 0) take |= bit("a"); return held | (take << 16); }
    // serve anything kneeling in reach
    const kneel = live.filter(function (e) { return e.state === "stagger"; });
    for (const e of kneel) if (Math.abs(e.x - p.x) <= 18 && Math.abs(e.y - p.y) <= 10 && (p.state === "idle" || p.state === "walk")) { take |= bit("c"); return held | (take << 16); }
    let tgt = null, best = 1e9;
    /* the rack only takes hits while it vents and only while it lasts: then it comes first */
    const venting = live.filter(function (e) { return e.T.boss && (e.state === "vent" || e.state === "stagger"); });
    const prefer = venting.length ? venting : kneel.length ? kneel : live.filter(function (e) {
      if (e.T.boss) return false;
      return e.state !== "lie" && e.state !== "knockdown" && e.state !== "thrown" && e.state !== "grabbed";
    });
    prefer.forEach(function (e) { const d = Math.abs(e.x - p.x) + 2 * Math.abs(e.y - p.y); if (d < best) { best = d; tgt = e; } });
    if (!tgt && S.pickups.length && S.days < 0.7 * [78, 58, 29, 15][S.level]) {
      const k = S.pickups[0];
      if (k.x < p.x - 3) held |= bit("left"); else if (k.x > p.x + 3) held |= bit("right");
      if (k.y < p.y - 2) held |= bit("up"); else if (k.y > p.y + 2) held |= bit("down");
      return held | (take << 16);
    }
    if (!tgt) {
      const boss = live.filter(function (e) { return e.T.boss; })[0];
      if (!S.camLocked) held |= bit("right");
      else if (boss) { if (p.x < boss.x - 60) held |= bit("right"); else if (p.x > boss.x - 40) held |= bit("left"); if (Math.abs(boss.y - p.y) > 3) held |= boss.y < p.y ? bit("up") : bit("down"); }
      return held | (take << 16);
    }
    // a thrower keeps its distance and a lone one parks off screen by the wall: walk the other
    // way to draw it in, then turn and chase it down
    if (tgt.T.thrower && !lure && Math.abs(tgt.x - p.x) > 30 && ((tgt.x > p.x && p.x > hi - 60) || (tgt.x < p.x && p.x < lo + 60))) lure = tgt.x > p.x ? -1 : 1;
    if (lure) {
      if ((lure < 0 && p.x < lo + 40) || (lure > 0 && p.x > hi - 40) || !tgt.T.thrower) lure = 0;
      else { held |= lure < 0 ? bit("left") : bit("right"); return held | (take << 16); }
    }
    const side = tgt.x >= p.x ? 1 : -1, reach = tgt.state === "stagger" ? 12 : tgt.T.boss ? 26 : 13;
    const wantX = tgt.x - side * reach, dy = tgt.y - p.y, dx = wantX - p.x;
    if (Math.abs(dy) > 2) held |= dy < 0 ? bit("up") : bit("down");
    if (Math.abs(dx) > 3) held |= dx < 0 ? bit("left") : bit("right");
    else if (p.face !== side) held |= side < 0 ? bit("left") : bit("right");
    if (Math.abs(dy) <= 8 && Math.abs(tgt.x - p.x) < reach + 10 && p.face === side && tgt.state !== "stagger" && t - lastA >= 5) { take |= bit("a"); lastA = t; }
    if (r.next() % 997 === 0) take |= bit("b");
    return held | (take << 16);
  };
}
function readTape(spec) {
  if (!spec || spec === "none") return [];
  if (fs.existsSync(spec)) return fs.readFileSync(spec, "utf8").split(/\s+/).filter(Boolean).map(function (s) { return parseInt(s, 10) >>> 0; });
  throw new Error("sim-red-tape: tape must be none, a file, bot:N, idle:N or mash:N, got " + spec);
}

/* ---- running ---- */
function hashFrame(cv) {
  const d = cv.data;
  let h = 0x811c9dc5, masked = 0;
  for (let p = 0, i = 0; p < W * H; p++, i += 4) {
    h = Math.imul(h ^ d[i], 0x01000193); h = Math.imul(h ^ d[i + 1], 0x01000193); h = Math.imul(h ^ d[i + 2], 0x01000193);
    if (cv.mask[p]) masked++;
  }
  return { hash: h >>> 0, masked: masked };
}
/* One tick, the C harness's: feed, update, then the timers due by the end of the tick, draw. */
function tick(inst, v, t) {
  (inst.keys[t] || []).forEach(function (k) { inst.game.key({ key: k }); });
  feed(inst.input, v);
  inst.game.update();
  inst.timers.advance(1000 / 60);
  inst.game.draw();
}
/* Run ticks; tape is an array or a bot function. opts.each(t, inst, v) after every tick. */
function run(inst, ticks, tape, opts) {
  const o = opts || {}, bot = typeof tape === "function" ? tape : null, used = [];
  for (let t = 0; t < ticks; t++) {
    const v = bot ? bot(inst.S, t) : (t < tape.length ? tape[t] >>> 0 : 0);
    used.push(v >>> 0);
    tick(inst, v, t);
    if (o.each) o.each(t, inst, v);
  }
  return used;
}

/* The seed a tape names in its query (seed=N), as the portal's player reads it; 0, the console
   default, when it names none. */
function seedOf(query) {
  const m = /(?:^|&)seed=(\d{1,10})(?:&|$)/.exec(query || "");
  return m ? Number(m[1]) >>> 0 : 0;
}

/* The game as a player sees it, for tools/clip.js: tape is a tape.json. step(v) plays one tick as
   run() does, from the attract screen; rgb() is the screen, three bytes a pixel. */
function player(tape) {
  const inst = boot({ level: 0, seed: seedOf(tape.query) });
  let t = 0;
  return {
    step: function (v) { tick(inst, v >>> 0, t++); },
    rgb: function () { return screenRGB(inst.screen); }
  };
}

/* a frame as PNG (RGB), for eyeballing */
function encodePNG(w, h, rgb) {
  const zlib = require("zlib");
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy ? rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3) : raw.set(rgb.subarray(y * w * 3, (y + 1) * w * 3), y * (w * 3 + 1) + 1); }
  const crcT = [];
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
  function crc(b) { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, "latin1"), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
function screenRGB(cv) { const out = Buffer.alloc(W * H * 3); for (let p = 0; p < W * H; p++) { out[p * 3] = cv.data[p * 4]; out[p * 3 + 1] = cv.data[p * 4 + 1]; out[p * 3 + 2] = cv.data[p * 4 + 2]; } return out; }

function main() {
  const args = {};
  process.argv.slice(2).forEach(function (a) { const i = a.indexOf("="); if (i > 0) args[a.slice(0, i)] = a.slice(i + 1); });
  const ticks = parseInt(args.ticks || "3600", 10);
  const inst = boot({ level: args.level ? parseInt(args.level, 10) : 0, seed: args.seed ? parseInt(args.seed, 10) : undefined, keys: args.keys });
  const spec = args.tape || "none", bot = makeBot(spec), tape = bot || readTape(spec);
  const shots = {};
  (args.shot || "").split(",").filter(Boolean).forEach(function (s) { const k = s.indexOf(":"); shots[parseInt(s.slice(0, k), 10)] = s.slice(k + 1); });
  const lines = [], modes = {};
  const t0 = Date.now();
  const used = run(inst, ticks, tape, { each: function (t, it) {
    const w = digestWide(it), c = digestCompact(w), f = hashFrame(it.screen);
    let h = 0x811c9dc5; c.forEach(function (v) { h = fnv(h, v); }); h = fnv(h, it.rng.state());
    if (args.dump) lines.push(t + " " + f.hash + " " + h + " " + f.masked + " " + w.v.join(" "));
    modes[it.S.mode + it.S.level] = (modes[it.S.mode + it.S.level] || 0) + 1;
    if (shots[t]) fs.writeFileSync(shots[t], encodePNG(W, H, screenRGB(it.screen)));
  } });
  if (args.dump) fs.writeFileSync(args.dump, lines.join("\n") + "\n");
  if (args.save) fs.writeFileSync(args.save, used.join("\n") + "\n");
  const S = inst.S;
  console.log("sim-red-tape: " + ticks + " ticks in " + (Date.now() - t0) + " ms; ends mode " + S.mode + ", level " + (S.level + 1) + ", zone " + (S.zone + 1) +
    ", returns " + S.returns + ", days " + S.days + ", penalties " + S.penalties + ", agents " + S.enemies.length + "; ticks by mode+level " + JSON.stringify(modes) +
    "; fractional rects " + inst.screen.stats.fractional);
}

module.exports = { boot: boot, player: player, seedOf: seedOf, run: run, tick: tick, feed: feed, makeBot: makeBot, readTape: readTape, digestWide: digestWide, digestCompact: digestCompact,
  fnv: fnv, textHash: textHash, hashFrame: hashFrame, encodePNG: encodePNG, screenRGB: screenRGB, makeRng: makeRng,
  MODES: MODES, PSTATES: PSTATES, ESTATES: ESTATES, KINDS: KINDS, PKINDS: PKINDS, popupColours: popupColours, W: W, H: H, ROOT: ROOT };
if (require.main === module) main();
