// Builds cartridge 05, Final Demand, from games/final-demand/src.
//
//   node tools/build-final-demand.js           writes games/final-demand/assets.js and games/final-demand/banks/*.js
//   node tools/build-final-demand.js --check   builds in memory and fails if a written file differs
//
// assets.js is small and loads with the page: the palette's UI and FX bands, every
// fighter's rules (stats, moves, specials, finisher, AI), the stages' names, the
// ladder, the select screen's portraits and the menu cover. The banks are big and
// load when the cartridge launches (the shell's `load` list): one per fighter
// (48 colours, an alternate set for mirror matches, every frame with its hurt and
// hit boxes) and one per stage (480 x 240 plus a 480 x 64 upper band, 128 colours). Campaign panels have separate
// 320 x 144 banks and palettes, loaded in place of fight art on the console.
//
// A fighter's frames come from games/final-demand/src/fighters/<id>.png and
// <id>.frames.json, written by tools/fighter_art.py from the generated paintings.
// Until those exist the fighter stands in with Red Tape's poses scaled up, so the
// game runs and is tested before the art arrives. Stages likewise: src/stages/<id>.png
// from the art tool, else a painted stand-in.
//
// On the console the banks are files on the SD card loaded per fight, which is why
// the log prints the working set of one fight against the 1 MB heap.
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const zlib = require("zlib");

const ROOT = path.resolve(__dirname, "..");
const GAME = path.join(ROOT, "games", "final-demand");
const SRC = path.join(GAME, "src");
const CHECK = process.argv.indexOf("--check") >= 0;
const VERSION = 1;
const ROSTER = ["excel", "audit", "bailiff", "shell", "hodl", "nondom", "vat", "algorithm", "redacted"];
const HEAP = 1024 * 1024;

function fail(msg) { throw new Error("build-final-demand: " + msg); }
function req(rel) { const p = path.join(SRC, rel); delete require.cache[require.resolve(p)]; return require(p); }
function hex(c) {
  const m = /^#([0-9a-fA-F]{6})$/.exec(c || "");
  if (!m) fail("bad colour " + JSON.stringify(c));
  const v = parseInt(m[1], 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

/* ===== SOURCES ===== */
function loadSources() {
  const palette = req("palette.js"), moves = req("moves.js"), stages = req("stages.js"), ladder = req("ladder.js");
  const sheets = JSON.parse(fs.readFileSync(path.join(SRC, "sheets.json"), "utf8"));
  const fighters = ROSTER.map(function (id) {
    const f = req(path.join("fighters", id + ".js"));
    if (f.id !== id) fail("fighters/" + id + ".js says its id is " + f.id);
    return f;
  });
  const trials = req("trials.js");
  if (!Array.isArray(trials) || trials.length !== 2 || new Set(trials.map(t => t.id)).size !== trials.length) fail("two distinct combo trials are required");
  for (const trial of trials) {
    if (!Array.isArray(trial.steps) || trial.steps.length < 2 || trial.steps.length > 3 || trial.steps.some(k => !moves.normals[k])) fail("invalid trial moves: " + trial.id);
    if (!Array.isArray(trial.labels) || !Array.isArray(trial.hints) || trial.labels.length !== trial.steps.length || trial.hints.length !== trial.steps.length) fail("missing trial guidance: " + trial.id);
    for (const [key, limit] of [["name",18],["command",26],["hint",47]]) if (typeof trial[key] !== "string" || !trial[key].length || trial[key].length > limit) fail("invalid trial " + key + ": " + trial.id);
    for (const label of trial.labels) if (typeof label !== "string" || !label.length || label.length > 8) fail("invalid trial button label");
    for (const hint of trial.hints) if (typeof hint !== "string" || !hint.length || hint.length > 47) fail("invalid trial step hint");
  }
  return { palette: palette, moves: moves, stages: stages, ladder: ladder, sheets: sheets, fighters: fighters, story: req("story.js"), trials: trials, scenes: req("scenes.source.json").scenes };
}

/* The standard frame list: every name in sheets.json once, in sheet order. */
function frameNames(sheets) {
  const out = [];
  sheets.sheets.forEach(function (row) { row.forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); }); });
  (sheets.generated || []).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); });
  return out;
}

/* ===== PALETTE ===== */
function buildPalette(P) {
  const pal = new Uint8Array(768);
  const names = { ui: {}, fx: {} };
  [["ui", P.bands.ui, 15], ["fx", P.bands.fx, 16]].forEach(function (b) {
    const keys = Object.keys(P[b[0]]);
    if (keys.length > b[2]) fail("palette band " + b[0] + " has " + keys.length + " colours, room for " + b[2]);
    keys.forEach(function (k, i) {
      const idx = b[1] + i, c = hex(P[b[0]][k]);
      pal[idx * 3] = c[0]; pal[idx * 3 + 1] = c[1]; pal[idx * 3 + 2] = c[2];
      names[b[0]][k] = idx;
    });
  });
  return { pal: pal, names: names };
}

/* ===== SHARED EFFECTS =====
   src/fx-<id>.png and fx-<id>.json, from tools/fighter_art.py fx: an effect's frames
   (spark1, spark2, ...) drawn in a few named FX colours; local index i is mapped to
   that colour's place in the FX band, so the frames blit with no remap. */
function effects(pal) {
  const out = {};
  fs.readdirSync(SRC).filter(function (n) { return /^fx-[a-z0-9-]+\.json$/.test(n) && n !== "fx-seals.json"; }).sort().forEach(function (n) {
    const id = n.slice(3, -5), meta = JSON.parse(fs.readFileSync(path.join(SRC, n), "utf8"));
    const img = decodeIndexedPNG(fs.readFileSync(path.join(SRC, "fx-" + id + ".png")), "fx-" + id + ".png");
    const map = [0].concat(meta.colours.map(function (c) {
      if (pal.names.fx[c] === undefined) fail("fx-" + id + ".json uses " + c + ", which is not an FX colour in palette.js");
      return pal.names.fx[c];
    }));
    out[id] = Object.keys(meta.frames).sort().map(function (k) {
      const r = meta.frames[k], data = new Uint8Array(r.w * r.h);
      for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
        const v = img.px[(r.y + y) * img.w + r.x + x];
        if (v >= map.length) fail("fx-" + id + ".png uses index " + v + " in " + k + "; it has " + (map.length - 1) + " colours");
        data[y * r.w + x] = map[v];
      }
      return { w: r.w, h: r.h, ax: r.ax, ay: r.ay, data: data };
    });
  });
  return out;
}

/* ===== PNG (indexed, 8 bit) ===== */
function decodeIndexedPNG(buf, what) {
  if (buf.readUInt32BE(0) !== 0x89504e47) fail(what + " is not a PNG");
  let p = 8, w = 0, h = 0, depth = 0, type = 0, plte = null, trns = null;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), t = buf.toString("ascii", p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; if (d[12]) fail(what + " is interlaced"); }
    else if (t === "PLTE") plte = Buffer.from(d);
    else if (t === "tRNS") trns = Buffer.from(d);
    else if (t === "IDAT") idat.push(d);
    else if (t === "IEND") break;
    p += 12 + len;
  }
  if (type !== 3 || depth !== 8) fail(what + " must be an 8-bit indexed PNG (type " + type + ", depth " + depth + ")");
  const raw = zlib.inflateSync(Buffer.concat(idat)), out = new Uint8Array(w * h);
  let prev = new Uint8Array(w), cur = new Uint8Array(w), q = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++];
    for (let x = 0; x < w; x++) {
      const a = x > 0 ? cur[x - 1] : 0, b = prev[x], c = x > 0 ? prev[x - 1] : 0, v = raw[q++];
      let r;
      if (f === 0) r = v; else if (f === 1) r = v + a; else if (f === 2) r = v + b; else if (f === 3) r = v + ((a + b) >> 1);
      else { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); r = v + (pa <= pb && pa <= pc ? a : (pb <= pc ? b : c)); }
      cur[x] = r & 255;
    }
    out.set(cur, y * w);
    const t = prev; prev = cur; cur = t;
  }
  return { w: w, h: h, px: out, plte: plte, trns: trns };
}

/* ===== STAND-IN FIGHTERS FROM RED TAPE'S POSES ===== */
let TOR_POSES = null;
function torPoses() {
  if (TOR_POSES) return TOR_POSES;
  const src = fs.readFileSync(path.join(ROOT, "games", "red-tape", "game.js"), "utf8");
  const at = src.indexOf("const POSES = {");
  if (at < 0) fail("Red Tape's POSES not found for the stand-in fighters");
  let i = src.indexOf("{", at), depth = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === "{") depth++; else if (src[j] === "}") { depth--; if (depth === 0) break; } }
  TOR_POSES = vm.runInNewContext("(" + src.slice(i, j + 1) + ")");
  return TOR_POSES;
}
/* Which Red Tape pose stands in for each frame, and whether it is turned over. */
const STAND = {
  idle1: "idle", idle2: "idle", idle3: "idle", idle4: "idle", idle5: "idle", idle6: "idle", idle7: "idle", idle8: "idle", stance: "idle",
  walk1: "walkA", walk2: "idle", walk3: "walkC", walk4: "idle", walk5: "walkA", walk6: "walkC",
  crouchdown: "kneel", crouch: "kneel", jumpcrouch: "kneel", jumpup: "jump", flip1: "jump", flip2: "jump/turn",
  block: "windup", crouchblock: "kneel", hithigh: "hurt", hitbody: "hurt", hitcrouch: "kneel",
  knockback: "hurt", fall: "lying", floor: "lying", getup1: "sit", getup2: "kneel", dizzy1: "hurt", dizzy2: "idle",
  pchamber: "windup", jab: "punch1", cross: "punch2", lowpunch: "punch1",
  kchamber: "windup", frontkick: "kick", roundhouse: "kick", lowkick: "kick",
  sweep: "kick", heavywind: "windup", heavy: "heavy", coil: "kneel",
  uppercut: "cheer", uppertop: "cheer", jumppunch: "punch1", jumpkick: "kick",
  grab: "grab", heave: "heavy", toss: "punch2", thrown1: "lying",
  sp1a: "windup", sp1b: "punch2", sp2a: "windup", sp2b: "heavy", sp3a: "serve", sp3b: "punch2",
  win1: "cheer", win2: "cheer2", fin1: "serve", fin2: "heavy", thrown2: "lying", beaten: "kneel"
};
const STAND_KEYS = "HSEGJjWTPpODdR";   // local indices 2 to 15; 1 is the outline
function standInFrame(f, name) {
  const want = STAND[name];
  if (!want) fail("no stand-in pose for frame " + name);
  const parts = want.split("/"), poses = torPoses(), pose = poses[parts[0]];
  if (!pose) fail("Red Tape has no pose " + parts[0]);
  let rows = pose.rows.slice();
  const pw = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
  rows = rows.map(function (r) { while (r.length < pw) r += "."; return r; });
  if (parts[1] === "turn") rows = rows.slice().reverse().map(function (r) { return r.split("").reverse().join(""); });
  const s = f.placeholder.scale, ph = rows.length, w = pw * s + 2, h = ph * s + 2, data = new Uint8Array(w * h);
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    const ch = rows[y][x];
    if (ch === ".") continue;
    let k = STAND_KEYS.indexOf(ch);
    if (k < 0) k = STAND_KEYS.indexOf("J");
    for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) data[(1 + y * s + yy) * w + 1 + x * s + xx] = 2 + k;
  }
  /* a one pixel outline round the figure, as the art tool draws it */
  const out = data.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[y * w + x]) continue;
    if ((x > 0 && data[y * w + x - 1]) || (x < w - 1 && data[y * w + x + 1]) || (y > 0 && data[(y - 1) * w + x]) || (y < h - 1 && data[(y + 1) * w + x])) out[y * w + x] = 1;
  }
  const ax = parts[1] === "turn" ? (pw - 1 - pose.ax) * s + (s >> 1) + 1 : pose.ax * s + (s >> 1) + 1;
  return { w: w, h: h, ax: ax, ay: h - 1, data: out };
}
function standInPalette(f) {
  const pal = new Uint8Array(48 * 3), alt = new Uint8Array(48 * 3);
  const ink = hex("#0C0D12");
  pal.set(ink, 0); alt.set(ink, 0);
  for (let k = 0; k < STAND_KEYS.length; k++) {
    const c = hex(f.placeholder.colours[STAND_KEYS[k]]);
    pal.set(c, (1 + k) * 3);
    /* the mirror match's colours: the clothes turned round the colour wheel, skin and hair kept */
    alt.set("JjPpWT".indexOf(STAND_KEYS[k]) >= 0 ? hueShift(c, 150) : c, (1 + k) * 3);
  }
  return { pal: pal, alt: alt };
}
function hueShift(c, deg) {
  const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : (mx === g ? (b - r) / d + 2 : (r - g) / d + 4); h *= 60;
  }
  if (s < 0.08) { s = 0.45; }                        // greys and whites get a tint so the mirror reads
  h = (h + deg) % 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  function f(t) { t = (t + 360) % 360; return t < 60 ? p + (q - p) * t / 60 : t < 180 ? q : t < 240 ? p + (q - p) * (240 - t) / 60 : p; }
  return [Math.round(f(h + 120) * 255), Math.round(f(h) * 255), Math.round(f(h - 120) * 255)];
}

/* ===== A FIGHTER'S FRAMES ===== */
function cropFrame(frame, rect, label) {
  if (!frame || !Array.isArray(rect) || rect.length !== 4 || !rect.every(Number.isInteger) ||
      rect[0] < 0 || rect[1] < 0 || rect[2] < 1 || rect[3] < 1 ||
      rect[0] + rect[2] > frame.w || rect[1] + rect[3] > frame.h) fail(label + " has an invalid frame crop");
  const [x, y, w, h] = rect, data = new Uint8Array(w * h);
  for (let row = 0; row < h; row++) data.set(frame.data.subarray((y + row) * frame.w + x, (y + row) * frame.w + x + w), row * w);
  return { w: w, h: h, ax: frame.ax - x, ay: frame.ay - y, data: data };
}
function fighterFrames(f, names, sheets) {
  const props = sheets.props || [];
  const png = path.join(SRC, "fighters", f.id + ".png"), json = path.join(SRC, "fighters", f.id + ".frames.json");
  const frames = {};
  let pal, alt, from;
  if (fs.existsSync(png) && fs.existsSync(json)) {
    const img = decodeIndexedPNG(fs.readFileSync(png), "fighters/" + f.id + ".png");
    const meta = JSON.parse(fs.readFileSync(json, "utf8"));
    pal = new Uint8Array(48 * 3); alt = new Uint8Array(48 * 3);
    for (let i = 1; i <= 48 && img.plte && i * 3 + 2 < img.plte.length; i++) { pal[(i - 1) * 3] = img.plte[i * 3]; pal[(i - 1) * 3 + 1] = img.plte[i * 3 + 1]; pal[(i - 1) * 3 + 2] = img.plte[i * 3 + 2]; }
    if (meta.alt) meta.alt.forEach(function (c, i) { if (i < 48) alt.set(c, i * 3); });
    else alt.set(pal);
    Object.keys(meta.frames).forEach(function (n) {
      const r = meta.frames[n], data = new Uint8Array(r.w * r.h);
      for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
        const v = img.px[(r.y + y) * img.w + r.x + x];
        if (v > 48) fail("fighters/" + f.id + ".png uses index " + v + " in frame " + n + "; a fighter has 48 colours");
        data[y * r.w + x] = v;
      }
      frames[n] = { w: r.w, h: r.h, ax: r.ax, ay: r.ay, data: data };
    });
    (f.framePatches || []).forEach(function (patch) {
      const label = "fighters/" + patch;
      const extra = decodeIndexedPNG(fs.readFileSync(path.join(SRC, label + ".png")), label + ".png");
      const em = JSON.parse(fs.readFileSync(path.join(SRC, label + ".frames.json"), "utf8"));
      for (let i = 3; i < 49 * 3; i++) if (extra.plte[i] !== img.plte[i]) fail(label + " must use " + f.id + "'s unchanged palette");
      Object.keys(em.frames).forEach(function (n) {
        if (names.indexOf(n) < 0) fail(label + " patches an unknown frame " + n);
        const r = em.frames[n];
        if (![r.x, r.y, r.w, r.h, r.ax, r.ay].every(Number.isInteger) || r.x < 0 || r.y < 0 || r.w < 1 || r.h < 1 || r.x + r.w > extra.w || r.y + r.h > extra.h) fail(label + " has an invalid rectangle for " + n);
        const data = new Uint8Array(r.w * r.h);
        for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
          const v = extra.px[(r.y + y) * extra.w + r.x + x];
          if (v > 48) fail(label + " uses index " + v + " in " + n);
          data[y * r.w + x] = v;
        }
        frames[n] = { w: r.w, h: r.h, ax: r.ax, ay: r.ay, data: data };
      });
    });
    Object.keys(f.frameCrops || {}).forEach(function (n) {
      if (names.indexOf(n) < 0) fail(f.id + " crops an unknown frame " + n);
      frames[n] = cropFrame(frames[n], f.frameCrops[n], f.id + " " + n);
    });
    from = "art";
  } else {
    const sp = standInPalette(f); pal = sp.pal; alt = sp.alt;
    names.forEach(function (n) { if (props.indexOf(n) < 0) frames[n] = standInFrame(f, n); });
    from = "stand-in";
  }
  names.forEach(function (n) {
    if (!frames[n]) {
      if (props.indexOf(n) >= 0) frames[n] = { w: 1, h: 1, ax: 0, ay: 0, data: new Uint8Array(1) };   // no projectile art: the game draws its own
      else if (frames.stance && (n === "stance" || /^idle/.test(n))) frames[n] = frames.stance;
      else if (!f.settlement && (n === "settle1" || n === "settle2")) frames[n] = frames.stance;
      // Other jump styles never display the added quarter-turn slot.
      else if (n === "flip3" && f.jumpAnim !== "somersault") frames[n] = frames.flip2;
      else fail(f.id + " has no frame " + n);
    }
    if (frames[n].w > 255 || frames[n].h > 255) fail(f.id + " frame " + n + " is " + frames[n].w + " x " + frames[n].h + "; at most 255 each way");
  });
  return { frames: frames, pal: pal, alt: alt, from: from, shots: projectileArt(f, pal) };
}
/* A boss can carry several projectile types without replacing its character
   frames or loading another boss's effects. These small sprites keep all 48
   owner colours and have their own core anchors, independent of pose boxes. */
function projectileArt(f, pal) {
  if (!f.projectileArt) return [];
  const label = "fighters/" + f.id + "-projectiles";
  const img = decodeIndexedPNG(fs.readFileSync(path.join(SRC, label + ".png")), label);
  const meta = JSON.parse(fs.readFileSync(path.join(SRC, label + ".frames.json"), "utf8"));
  if (!pal.every((v, i) => v === img.plte[i + 3])) fail(label + " must keep the fighter palette");
  const seen = new Set();
  return meta.groups.map(function (g) {
    if (!/^[a-z]+$/.test(g.id) || seen.has(g.id)) fail(label + " has duplicate or invalid group " + g.id);
    seen.add(g.id);
    const out = { id: g.id, low: !!g.low };
    ["flight", "burst"].forEach(function (phase) {
      if (!g[phase] || g[phase].length !== 4) fail(label + " needs four " + phase + " frames for " + g.id);
      out[phase] = g[phase].map(function (name) {
        const r = meta.frames[name];
        if (!r || ![r.x, r.y, r.w, r.h, r.ax, r.ay].every(Number.isInteger) || r.x < 0 || r.y < 0 || r.w < 1 || r.h < 1 || r.w > 40 || r.h > 32 || r.x + r.w > img.w || r.y + r.h > img.h || r.ax < 0 || r.ax >= r.w || r.ay < -8 || r.ay >= r.h) fail(label + " has an invalid frame " + name);
        if (g.low && r.h - r.ay !== 8) fail(label + " low effect must end one pixel above the floor");
        const data = new Uint8Array(r.w * r.h);
        for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
          const v = img.px[(r.y + y) * img.w + r.x + x];
          if (v > 48) fail(label + " exceeds its owner palette");
          data[y * r.w + x] = v;
        }
        if (!data.some(v => v > 0)) fail(label + " has an empty frame " + name);
        return { w: r.w, h: r.h, ax: r.ax, ay: r.ay, data: data };
      });
    });
    return out;
  });
}
/* The PNG's palette has index 0 for transparency, so colour i lives at entry i; the
   bank stores colour i at (i - 1) * 3, and slot 0 of the band is colour 1. */

/* ===== BOXES =====
   Hurt: the frame's opaque box drawn in a little. Hit: the connected rows around
   the forward tip, normally searched within the leading 35 per cent. A frame may
   narrow that search span to exclude guarded props. Both are relative to its anchor. */
/* The poses a fighter only stands, moves, guards or reels in: their hurtbox across is
   the body width from the fighter's file, not the painting, so a wide kung-fu stance
   (the front knee and guard far forward) is no easier to reach than an upright one.
   Attack frames keep the painting's span: a limb out in a kick can be hit. */
const BODY = ["stance", "idle1", "idle2", "idle3", "idle4", "idle5", "idle6", "idle7", "idle8", "walk1", "walk2", "walk3", "walk4", "walk5", "walk6",
  "crouchdown", "crouch", "jumpcrouch", "jumpup", "flip1", "flip2", "flip3", "block", "crouchblock", "hithigh", "hitbody", "hitcrouch", "dizzy1", "dizzy2", "getup2", "win1", "win2"];
const CROUCHED = ["crouchdown", "crouch", "crouchblock", "hitcrouch"];
function boxes(fr, up, bodyW, top, forwardSpan) {
  let x0 = fr.w, y0 = fr.h, x1 = -1, y1 = -1;
  for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) if (fr.data[y * fr.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return { hurt: [0, 0, 0, 0], hit: [0, 0, 0, 0] };
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, iny = Math.floor(bh * 4 / 100);
  /* the hurtbox is the body: across, the span that holds all but the outer 12 per cent of
     the figure's pixels on each side, so a wide stance's spread feet and forward guard
     do not make a fighter easier to reach than a narrow one; up and down, the figure */
  const mass = new Int32Array(fr.w);
  let tot = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (fr.data[y * fr.w + x]) { mass[x]++; tot++; }
  let hx0 = x0, hx1 = x1, acc = 0;
  for (let x = x0; x <= x1; x++) { acc += mass[x]; if (acc * 100 >= tot * 12) { hx0 = x; break; } }
  acc = 0;
  for (let x = x1; x >= x0; x--) { acc += mass[x]; if (acc * 100 >= tot * 12) { hx1 = x; break; } }
  const hurt = bodyW ? [-bodyW, y0 + iny - fr.ay, bodyW, y1 - fr.ay] : [hx0 - fr.ax, y0 + iny - fr.ay, hx1 - fr.ax, y1 - fr.ay];
  if (top && hurt[1] < -top) hurt[1] = -top;      // a crouch's ceiling (rules.crouchTop)
  const lb = up ? limbUp(fr, x0, y0, x1, bh) : limbForward(fr, y0, x1, y1, bw, forwardSpan);
  return { hurt: hurt, hit: [lb[0] - fr.ax, lb[1] - fr.ay, lb[2] - fr.ax, lb[3] - fr.ay] };
}
/* The hitbox is the striking limb: the pixels round the tip of the blow (the frame's
   most forward pixel), in the leading third of the figure, on the run of rows that
   reaches the tip without a gap. A fist at face height and a front foot on the floor
   are both in the leading third; the gap between them keeps the foot out of the
   punch's box, so the spark lands on the fist and a high blow passes over a crouch. */
function limbForward(fr, y0, x1, y1, bw, forwardSpan) {
  const L = forwardSpan || Math.max(14, Math.floor(bw * 35 / 100)), hx0 = Math.max(0, x1 - L + 1);
  const occ = new Uint8Array(fr.h);
  let tipA = -1, tipB = -1;
  for (let y = y0; y <= y1; y++) for (let x = hx0; x <= x1; x++) if (fr.data[y * fr.w + x]) { occ[y] = 1; if (x >= x1 - 2) { if (tipA < 0) tipA = y; tipB = y; } }
  const tip = (tipA + tipB) >> 1;
  let ya = tip, yb = tip;
  while (ya > y0 && (occ[ya - 1] || (ya > y0 + 1 && occ[ya - 2]))) ya--;
  while (yb < y1 && (occ[yb + 1] || (yb < y1 - 1 && occ[yb + 2]))) yb++;
  let lx = x1;
  for (let y = ya; y <= yb; y++) for (let x = hx0; x <= x1; x++) if (fr.data[y * fr.w + x]) { if (x < lx) lx = x; break; }
  return [lx, ya, x1, yb];
}
/* A rising blow (an uppercut, AUTOSUM) strikes with its top: the highest pixel in the
   forward 60 per cent of the figure (so a headband's tails or a bun behind the head
   are not taken for the fist), and the pixels round it in the top third, a fist's
   width behind the tip and a little more in front. */
function limbUp(fr, x0, y0, x1, bh) {
  const L = Math.max(14, Math.floor(bh * 35 / 100)), fx0 = x0 + Math.floor((x1 - x0 + 1) * 40 / 100);
  let tx = -1, ty = -1;
  for (let y = y0; y < fr.h && tx < 0; y++) for (let x = fx0; x <= x1; x++) if (fr.data[y * fr.w + x]) { tx = x; ty = y; break; }
  if (tx < 0) { tx = x1; ty = y0; }
  const hy1 = Math.min(fr.h - 1, ty + L - 1), xa = Math.max(x0, tx - 10), xb = Math.min(x1, tx + 14);
  let la = xb, lb = xa, ly = ty;
  for (let y = ty; y <= hy1; y++) for (let x = xa; x <= xb; x++) if (fr.data[y * fr.w + x]) { if (x < la) la = x; if (x > lb) lb = x; ly = y; }
  return [la, ty, lb, Math.min(ly, ty + Math.floor(L * 2 / 3))];
}

/* ===== RIM LIGHT =====
   The rim light on a fighter comes from the stage at runtime (gfx.shade): each frame
   carries tags in the top two bits of its pixels, 1 on a painted pixel whose left
   neighbour is the outline or empty, 2 where the right one is, and 3 on the pixel
   just inside either. A projectile makes its own light and is not tagged. */
function tagRims(fr) {
  const w = fr.w, h = fr.h, d = fr.data, out = Uint8Array.from(d);
  function solid(x, y) { return x >= 0 && x < w && d[y * w + x] > 1; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!solid(x, y)) continue;
    if (!solid(x - 1, y)) out[y * w + x] |= 64;
    else if (!solid(x + 1, y)) out[y * w + x] |= 128;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!solid(x, y) || (out[i] >> 6)) continue;
    if ((x > 0 && (out[i - 1] >> 6) === 1) || (x < w - 1 && (out[i + 1] >> 6) === 2)) out[i] |= 192;
  }
  return { w: w, h: h, ax: fr.ax, ay: fr.ay, data: out };
}
/* A stage's two lamps, the light it throws on the fighters' edges from the left and
   from the right: stages.js may name them; otherwise they are the bright, saturated
   light in the left and right thirds of the painting above the floor, made full
   strength. */
function stageLight(st, img) {
  if (st.light) return hex(st.light[0]).concat(hex(st.light[1]));
  function pick(x0, x1) {
    const cand = [];
    for (let y = 0; y < 190; y++) for (let x = x0; x < x1; x++) {
      const k = (img.px[y * 480 + x] - 128) * 3, r = img.pal[k], g = img.pal[k + 1], b = img.pal[k + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx > 140 && mx - mn > mx * 0.45) cand.push([mx, r, g, b]);
    }
    if (!cand.length) return [255, 236, 210];
    cand.sort(function (a, b) { return b[0] - a[0]; });
    const top = cand.slice(0, Math.max(1, Math.floor(cand.length / 10)));
    const c = [0, 0, 0];
    top.forEach(function (t) { c[0] += t[1]; c[1] += t[2]; c[2] += t[3]; });
    const m = Math.max(c[0], c[1], c[2]) || 1;
    return [Math.round(c[0] * 255 / m), Math.round(c[1] * 255 / m), Math.round(c[2] * 255 / m)];
  }
  return pick(0, 160).concat(pick(320, 480));
}

/* ===== RLE =====
   A frame is its rows, each a list of (skip, count, count pixels) ending with a
   count of 0. Transparency costs two bytes a gap. */
function rle(fr) {
  const out = [];
  for (let y = 0; y < fr.h; y++) {
    let x = 0;
    while (x < fr.w) {
      let s = 0;
      while (x < fr.w && !fr.data[y * fr.w + x] && s < 255) { x++; s++; }
      if (x >= fr.w) break;
      let n = 0; const st = x;
      while (x < fr.w && fr.data[y * fr.w + x] && n < 255) { x++; n++; }
      out.push(s, n);
      for (let i = 0; i < n; i++) out.push(fr.data[y * fr.w + st + i]);
    }
    out.push(0, 0);
  }
  return out;
}
/* PackBits for the stages: a byte n < 128 is n + 1 literals, n >= 128 repeats the next byte 257 - n times. */
function packbits(px) {
  const out = [];
  let i = 0;
  while (i < px.length) {
    let r = 1;
    while (i + r < px.length && px[i + r] === px[i] && r < 128) r++;
    if (r >= 3) { out.push(257 - r, px[i]); i += r; continue; }
    let j = i, lit = [];
    while (j < px.length && lit.length < 128) {
      let rr = 1;
      while (j + rr < px.length && px[j + rr] === px[j] && rr < 3) rr++;
      if (rr >= 3) break;
      lit.push(px[j]); j++;
    }
    out.push(lit.length - 1); lit.forEach(function (v) { out.push(v); }); i = j;
  }
  return out;
}

/* ===== STAGES ===== */
function stageImage(st) {
  const png = path.join(SRC, "stages", st.id + ".png");
  if (fs.existsSync(png)) {
    const img = decodeIndexedPNG(fs.readFileSync(png), "stages/" + st.id + ".png");
    if (img.w !== 480 || img.h !== 240) fail("stages/" + st.id + ".png is " + img.w + " x " + img.h + ", not 480 x 240");
    const pal = new Uint8Array(128 * 3);
    for (let i = 0; i < 128 && img.plte && i * 3 + 2 < img.plte.length; i++) { pal[i * 3] = img.plte[i * 3]; pal[i * 3 + 1] = img.plte[i * 3 + 1]; pal[i * 3 + 2] = img.plte[i * 3 + 2]; }
    const px = new Uint8Array(480 * 240);
    for (let i = 0; i < px.length; i++) { if (img.px[i] > 127) fail("stages/" + st.id + ".png uses index " + img.px[i] + "; a stage has 128 colours"); px[i] = 128 + img.px[i]; }
    let ceiling = null;
    const upper = path.join(SRC, "stages", st.id + "-ceiling.png");
    if (fs.existsSync(upper)) {
      const cap = decodeIndexedPNG(fs.readFileSync(upper), st.id + " ceiling");
      if (cap.w !== 480 || cap.h !== 64 || !cap.plte || cap.plte.length < 384) fail(st.id + " ceiling must be 480 x 64 with the arena palette");
      for (let i = 0; i < 384; i++) if (cap.plte[i] !== pal[i]) fail(st.id + " ceiling changes the arena palette");
      if (st.ceilingJoin !== undefined) {
        if (!Number.isInteger(st.ceilingJoin) || st.ceilingJoin < 2 || st.ceilingJoin > 32) fail(st.id + " has an invalid ceiling join");
        for (let x = 0; x < 480; x++) if (cap.px[63 * 480 + x] !== img.px[x]) fail(st.id + " ceiling loses its anchored edge");
      }
      ceiling = new Uint8Array(480 * 64);
      for (let i = 0; i < ceiling.length; i++) { if (cap.px[i] > 127) fail(st.id + " ceiling exceeds the stage palette"); ceiling[i] = 128 + cap.px[i]; }
    }
    if (st.ceilingJoin !== undefined && !ceiling) fail(st.id + " is missing its joined ceiling");
    return { pal: pal, px: px, ceiling: ceiling, from: "art" };
  }
  return standInStage(st);
}
/* A stand-in arena: a sky ramp, a wall band with blocks and lit windows, a floor ramp
   with boards. Sixteen-step ramps between each pair of colours. */
function standInStage(st) {
  const S = st.stand, pal = new Uint8Array(128 * 3), px = new Uint8Array(480 * 240);
  function ramp(base, a, b, n) {
    const ca = hex(a), cb = hex(b);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pal[(base + i) * 3 + k] = Math.round(ca[k] + (cb[k] - ca[k]) * i / (n - 1));
  }
  ramp(0, S.sky[0], S.sky[1], 32); ramp(32, S.wall[0], S.wall[1], 32); ramp(64, S.floor[0], S.floor[1], 32);
  ramp(96, S.block, S.wall[1], 16); ramp(112, S.glow, S.block, 16);
  const SKY = 96, WALL = 172;
  let seed = 0;
  for (let i = 0; i < st.id.length; i++) seed = (seed * 31 + st.id.charCodeAt(i)) >>> 0;
  function rnd(n) { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed % n; }
  for (let y = 0; y < 240; y++) for (let x = 0; x < 480; x++) {
    let v;
    if (y < SKY) v = Math.min(31, (y * 32 / SKY) | 0);
    else if (y < WALL) v = 32 + Math.min(31, ((y - SKY) * 32 / (WALL - SKY)) | 0);
    else v = 64 + Math.min(31, ((y - WALL) * 32 / (240 - WALL)) | 0);
    px[y * 480 + x] = 128 + v;
  }
  /* blocks along the wall: cabinets, cars, racks, depending on the colours */
  for (let bx = 8; bx < 472;) {
    const w = 24 + rnd(40), h = 28 + rnd(46);
    if (bx > 180 && bx < 300) { bx += 16; continue; }     // the calm middle stays clear
    for (let y = WALL - h; y < WALL; y++) for (let x = bx; x < Math.min(480, bx + w); x++) px[y * 480 + x] = 128 + 96 + Math.min(15, (((y - (WALL - h)) * 16) / h) | 0);
    for (let k = 0; k < 3; k++) { const lx = bx + 3 + rnd(Math.max(1, w - 8)), ly = WALL - h + 4 + rnd(Math.max(1, h - 10)); for (let y = ly; y < ly + 3; y++) for (let x = lx; x < lx + 4 && x < 480; x++) px[y * 480 + x] = 128 + 112 + rnd(4); }
    bx += w + 6 + rnd(20);
  }
  /* boards on the floor */
  for (let y = WALL + 6; y < 240; y += 10 + ((y - WALL) >> 3)) for (let x = 0; x < 480; x++) px[y * 480 + x] = 128 + 95;
  /* a glow line along the skirting */
  for (let x = 0; x < 480; x++) px[WALL * 480 + x] = 128 + 113;
  return { pal: pal, px: px, from: "stand-in" };
}

/* ===== PORTRAITS AND THE COVER =====
   The select screen shows six portraits at once, so they share the stage band:
   128 colours across all of them. From src/portraits.png when the art tool has
   made it, else each fighter's stand-in head. */
function portraits(F, built) {
  const png = path.join(SRC, "portraits.png"), json = path.join(SRC, "portraits.json");
  if (fs.existsSync(png) && fs.existsSync(json)) {
    const img = decodeIndexedPNG(fs.readFileSync(png), "portraits.png"), meta = JSON.parse(fs.readFileSync(json, "utf8"));
    const pal = new Uint8Array(128 * 3);
    for (let i = 0; i < 128 && i * 3 + 2 < img.plte.length; i++) { pal[i * 3] = img.plte[i * 3]; pal[i * 3 + 1] = img.plte[i * 3 + 1]; pal[i * 3 + 2] = img.plte[i * 3 + 2]; }
    const list = F.map(function (f) {
      if (f.portraitSource) {
        const card = decodeIndexedPNG(fs.readFileSync(path.join(SRC, "fighters", f.portraitSource)), f.portraitSource);
        if (card.w !== 40 || card.h !== 48 || card.plte.length < 384 || !pal.every((v, i) => card.plte[i] === v)) fail(f.id + " portrait must use the unchanged 40 x 48 shared palette");
        const data = new Uint8Array(card.px.length);
        card.px.forEach(function (v, i) {
          if (v >= 128) fail(f.id + " portrait exceeds the shared palette");
          data[i] = v ? 128 + v : 0;
        });
        return { w: 40, h: 48, ax: 0, ay: 0, data: data };
      }
      const r = meta[f.id]; if (!r) fail("portraits.json has no " + f.id);
      if (r.w !== 40 || r.h !== 48 || !Number.isInteger(r.x) || !Number.isInteger(r.y) || r.x < 0 || r.y < 0 || r.x + r.w > img.w || r.y + r.h > img.h) fail("portraits.json has an invalid 40 x 48 card for " + f.id);
      const d = new Uint8Array(r.w * r.h);
      for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
        const v = img.px[(r.y + y) * img.w + r.x + x];
        if (v >= 128) fail("portraits.png uses index " + v + "; cards share 127 colours and transparency");
        d[y * r.w + x] = v ? 128 + v : 0;
      }
      return { w: r.w, h: r.h, ax: 0, ay: 0, data: d };
    });
    return { pal: pal, list: list, from: "art" };
  }
  /* Each fighter's head from its first idle frame, 40 x 48, in one 127-colour palette:
     every colour the heads use, or when that is too many (painted fighters bring 47 each)
     the 127 most used, near ones merged first, and every pixel drawn in its nearest. */
  const W = 40, H = 48, crops = [], count = {};
  F.forEach(function (f, fi) {
    const fr = built[fi].frames.idle1, p = built[fi].pal, d = [];
    let top = fr.h;
    for (let i = 0; i < fr.data.length; i++) if (fr.data[i]) { top = Math.floor(i / fr.w); break; }
    const ox = Math.max(0, fr.ax - 20);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const sx = ox + x, sy = top + y - 2;
      if (sx < 0 || sy < 0 || sx >= fr.w || sy >= fr.h) { d.push(null); continue; }
      const v = fr.data[sy * fr.w + sx];
      if (!v) { d.push(null); continue; }
      const c = [p[(v - 1) * 3], p[(v - 1) * 3 + 1], p[(v - 1) * 3 + 2]];
      d.push(c);
      const k = (c[0] >> 3) + "," + (c[1] >> 3) + "," + (c[2] >> 3);
      if (!count[k]) count[k] = { n: 0, c: c };
      count[k].n++;
    }
    crops.push(d);
  });
  const keys = Object.keys(count).sort(function (a, b) { return count[b].n - count[a].n || (a < b ? -1 : 1); }).slice(0, 127);
  const colours = keys.map(function (k) { return count[k].c; }), pal = new Uint8Array(128 * 3);
  function nearest(c) {
    let best = 0, bd = 1e9;
    for (let i = 0; i < colours.length; i++) {
      const dr = colours[i][0] - c[0], dg = colours[i][1] - c[1], db = colours[i][2] - c[2], dd = dr * dr + dg * dg + db * db;
      if (dd < bd) { bd = dd; best = i; }
    }
    return best;
  }
  const list = crops.map(function (d) {
    const out = new Uint8Array(W * H);
    d.forEach(function (c, i) { if (c) out[i] = 129 + nearest(c); });
    return { w: W, h: H, ax: 0, ay: 0, data: out };
  });
  colours.forEach(function (c, i) { pal.set(c, (i + 1) * 3); });
  return { pal: pal, list: list, from: "stand-in" };
}
/* The menu's 46 x 40 cover. Its colours go in entries 160 to 203, which no other
   cartridge's cover draws with (theirs are 1 to 15, 65 to 94, 128 to 135 and 208 to
   225, loaded once), and 44 is the band each card gets on the console. From
   src/cover.png when the art tool has made it (a painting of the first two fighters
   face to face, fists meeting in a flash), else the two fighters' idles shrunk. */
const COVER_BASE = 160, COVER_MAX = 44;
function cover(built) {
  const png = path.join(SRC, "cover.png");
  return fs.existsSync(png) ? paintedCover(decodeIndexedPNG(fs.readFileSync(png), "cover.png")) : standInCover(built);
}
/* The flash where the fists meet flares on the menu's beat: its pixels are cut out as a
   sprite of their own, and a remap moves each of its colours to the cover's colour
   nearest that colour taken halfway to white, so the flare adds no colour to the band. */
function paintedCover(img) {
  const W = img.w, H = img.h;
  let n = 0;                                   // the PNG's palette is padded to 256: count what is drawn
  for (let i = 0; i < img.px.length; i++) if (img.px[i] + 1 > n) n = img.px[i] + 1;
  if (W !== 46 || H !== 40) fail("cover.png is " + W + " x " + H + ", the card is 46 x 40");
  if (n > COVER_MAX) fail("cover.png has " + n + " colours, a card's band holds " + COVER_MAX);
  const rgb = function (i) { return [img.plte[i * 3], img.plte[i * 3 + 1], img.plte[i * 3 + 2]]; };
  const lum = function (c) { return (c[0] * 77 + c[1] * 151 + c[2] * 28) >> 8; };
  const d = new Uint8Array(W * H);
  for (let i = 0; i < d.length; i++) { if (img.px[i] >= n) fail("cover.png uses a colour past its palette"); d[i] = COVER_BASE + img.px[i]; }
  const pal = [];
  for (let i = 0; i < n; i++) { const c = rgb(i); pal.push([COVER_BASE + i, c[0], c[1], c[2]]); }
  /* the flash: the centre of the near-white pixels in the middle half of the card, and
     every light pixel within nine of it */
  let sx = 0, sy = 0, k = 0;
  for (let y = 0; y < H; y++) for (let x = W >> 2; x < W - (W >> 2); x++) if (lum(rgb(img.px[y * W + x])) >= 235) { sx += x; sy += y; k++; }
  if (!k) return { w: W, h: H, data: d, pal: pal, flash: null, flare: [] };
  const cx = Math.round(sx / k), cy = Math.round(sy / k);
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  const inFlash = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x - cx, dy = y - cy;
    if (dx * dx + dy * dy <= 81 && lum(rgb(img.px[y * W + x])) >= 170) {
      inFlash[y * W + x] = 1;
      if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
    }
  }
  const fw = x1 - x0 + 1, fh = y1 - y0 + 1, fd = new Uint8Array(fw * fh), seen = {};
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inFlash[y * W + x]) { fd[(y - y0) * fw + x - x0] = d[y * W + x]; seen[img.px[y * W + x]] = 1; }
  const flare = [];
  Object.keys(seen).forEach(function (s) {
    const i = +s, c = rgb(i), t = [(c[0] + 255) >> 1, (c[1] + 255) >> 1, (c[2] + 255) >> 1];
    let best = i, bd = 1e9;
    for (let j = 0; j < n; j++) { const q = rgb(j), e = (q[0] - t[0]) * (q[0] - t[0]) + (q[1] - t[1]) * (q[1] - t[1]) + (q[2] - t[2]) * (q[2] - t[2]); if (e < bd) { bd = e; best = j; } }
    if (best !== i) flare.push(COVER_BASE + i, COVER_BASE + best);
  });
  return { w: W, h: H, data: d, pal: pal, flash: { w: fw, h: fh, x: x0, y: y0, data: fd }, flare: flare };
}
/* The title logo, from src/logo.png (tools/fighter_art.py logo): up to sixteen colours
   of its own, stored at the FX band's indices. The title screen draws nothing in that
   band, so the game loads the logo's colours there while the title is up and puts the
   FX colours back when it leaves. */
function logo(bands) {
  const png = path.join(SRC, "logo.png");
  if (!fs.existsSync(png)) return null;
  const img = decodeIndexedPNG(fs.readFileSync(png), "logo.png");
  let n = 0;
  for (let i = 0; i < img.px.length; i++) if (img.px[i] > n) n = img.px[i];
  if (n > 16) fail("logo.png has " + n + " colours, the FX band holds 16");
  const d = new Uint8Array(img.w * img.h);
  for (let i = 0; i < d.length; i++) d[i] = img.px[i] ? bands.fx + img.px[i] - 1 : 0;
  const pal = new Uint8Array(n * 3);
  for (let i = 0; i < n * 3; i++) pal[i] = img.plte[3 + i];
  return { w: img.w, h: img.h, data: d, pal: pal };
}
function standInCover(built) {
  const W = 46, H = 40, d = new Uint8Array(W * H);
  const ramp = [[11, 18, 48], [24, 37, 79], [43, 240, 160], [244, 246, 240]];
  const cols = ramp.slice();
  function near(rgb) {
    let best = 0, bd = 1e9;
    for (let i = 0; i < cols.length; i++) { const dr = cols[i][0] - rgb[0], dg = cols[i][1] - rgb[1], db = cols[i][2] - rgb[2], dd = dr * dr + dg * dg + db * db; if (dd < bd) { bd = dd; best = i; } }
    return best;
  }
  /* add each fighter's jacket and skin so the two read apart */
  [0, 1].forEach(function (fi) { const p = built[fi].pal; [5, 2].forEach(function (k) { if (cols.length < 8) cols.push([p[k * 3], p[k * 3 + 1], p[k * 3 + 2]]); }); });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d[y * W + x] = y < 30 ? (y < 15 ? 0 : 1) : 1;
  for (let x = 0; x < W; x++) d[30 * W + x] = 2;
  [[0, 12, false], [1, 34, true]].forEach(function (s) {
    const fr = built[s[0]].frames.idle1, p = built[s[0]].pal, sc = 4;
    const fw = Math.floor(fr.w / sc), fh = Math.floor(fr.h / sc);
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const v = fr.data[(y * sc + (sc >> 1)) * fr.w + x * sc + (sc >> 1)];
      if (!v) continue;
      const dx = s[2] ? s[1] + (fw - 1 - x) - (fw >> 1) : s[1] + x - (fw >> 1), dy = 31 - fh + y;
      if (dx < 0 || dx >= W || dy < 0 || dy >= H) continue;
      d[dy * W + dx] = near([p[(v - 1) * 3], p[(v - 1) * 3 + 1], p[(v - 1) * 3 + 2]]);
    }
  });
  const pal = [];
  cols.forEach(function (c, i) { pal.push([COVER_BASE + i, c[0], c[1], c[2]]); });
  for (let i = 0; i < d.length; i++) d[i] += COVER_BASE;
  return { w: W, h: H, data: d, pal: pal, flash: null, flare: [] };
}

/* ===== MOVES ===== */
const ZONES = { high: 0, mid: 1, low: 2, overhead: 3, throw: 4 };
const KINDS = { projectile: 1, rise: 2, teleport: 3, rush: 4, strike: 5, cgrab: 6, dive: 7, counter: 8 };
const BUTTONS = { a: 0, b: 1, d: 2 };
const FINISH_FX = { paperwork: 0, stamp: 1, clamp: 2, offshore: 3, crash: 4, estate: 5 };
const STAGE_FINISH_FX = { shred: 6, compound: 7 };
const SETTLEMENT_FX = { tea: 8, clearance: 9, keys: 10, boat: 11, ice: 12, roots: 13 };
function stageFinisher(s) {
  const f = s.finisher;
  if (!f) return null;
  if (STAGE_FINISH_FX[f.fx] === undefined || BUTTONS[f.button] === undefined || !Array.isArray(f.motion) || !f.motion.length || f.motion.length > 3 || f.motion.some(n => !Number.isInteger(n) || n < 1 || n > 9 || n === 5)) fail(s.id + " has an invalid arena finisher");
  return { name: f.name, fx: STAGE_FINISH_FX[f.fx], motion: f.motion.slice(), button: BUTTONS[f.button], far: 0, setup: f.setup, victory: f.victory };
}
const SHOTS = { cell: 0, beam: 1, wave: 2, shell: 3, boomerang: 4, clock: 5, data: 6, file: 7 };
function compileSeq(seq, names, what) {
  const out = [];
  seq.forEach(function (s) {
    const fi = names.indexOf(s[0]);
    if (fi < 0) fail(what + " uses an unknown frame " + s[0]);
    if (!(s[1] > 0 && s[1] < 256)) fail(what + " has a step of " + s[1] + " ticks");
    out.push(fi, s[1], s[2] === "H" ? 1 : 0);
  });
  if (!out.some(function (v, i) { return i % 3 === 2 && v; }) && what.indexOf("teleport") < 0) { /* a move with no active step is allowed (teleports, counters) */ }
  return out;
}
function compileMove(m, names, what) {
  const o = {
    seq: compileSeq(m.seq, names, what), dmg: m.dmg | 0, hitstun: m.hitstun | 0, blockstun: m.blockstun | 0, push: m.push | 0,
    zone: ZONES[m.zone || "high"], knockdown: m.knockdown ? 1 : 0, sweep: m.sweep ? 1 : 0, launch: m.launch | 0,
    crouching: m.crouching ? 1 : 0, air: m.air ? 1 : 0, throwRange: m.throwRange | 0, reach: m.reach | 0, sound: m.sound || "punch"
  };
  if (o.zone === undefined) fail(what + " has an unknown zone " + m.zone);
  o.shotArt = -1; // a special with painted projectile art gets its index; -1 is none, for the console's sake (no undefined there)
  return o;
}
function compileFighter(f, M, names, rules, art) {
  const moves = {};
  const moveNames = { jab: "JAB", cross: "CROSS", lowpunch: "LOW PUNCH", frontkick: "FRONT KICK", roundhouse: "ROUNDHOUSE", lowkick: "LOW KICK", sweep: "SWEEP", heavy: "HEAVY STRIKE", uppercut: "UPPERCUT", jumppunch: "AIR PUNCH", jumpkick: "AIR KICK", jumpheavy: "AIR POWER", throw: "THROW" };
  Object.keys(M.normals).forEach(function (k) {
    const m = Object.assign({}, M.normals[k], (f.overrides || {})[k] || {});
    moves[k] = compileMove(m, names, f.id + "." + k);
    moves[k].name = moveNames[k] || k.toUpperCase();
    moves[k].chain = m.chain || "";
  });
  const specials = (f.specials || []).map(function (s, i) {
    if (KINDS[s.kind] === undefined) fail(f.id + " special " + s.id + " has an unknown kind " + s.kind);
    if (BUTTONS[s.button] === undefined) fail(f.id + " special " + s.id + " has an unknown button " + s.button);
    (s.motion || []).forEach(function (d) { if ([1, 2, 3, 4, 6, 7, 8, 9].indexOf(d) < 0) fail(f.id + " special " + s.id + " has a motion step " + d); });
    const o = compileMove(Object.assign({ hitstun: 24, blockstun: 16, push: 12, zone: s.low ? "low" : "mid" }, s), names, f.id + "." + s.id + " (" + s.kind + ")");
    o.id = s.id; o.name = s.name; o.kind = KINDS[s.kind]; o.button = BUTTONS[s.button]; o.motion = s.motion.slice();
    o.spawnAt = s.spawnAt | 0; o.speed = s.speed | 0; o.life = s.life | 0; o.shot = SHOTS[s.shot || "cell"] | 0;
    if (s.shotArt !== undefined) {
      o.shotArt = art.shots.findIndex(g => g.id === s.shotArt);
      if (s.kind !== "projectile" || o.shotArt < 0 || art.shots[o.shotArt].low !== !!s.low) fail(f.id + "." + s.id + " has incompatible projectile art");
    }
    o.spawnX = s.spawnX === undefined ? 34 : s.spawnX;
    o.spawnY = s.spawnY === undefined ? (s.low ? 8 : rules.shotY) : s.spawnY;
    o.chargeX = s.chargeX === undefined ? o.spawnX : s.chargeX;
    if (![o.spawnX, o.spawnY, o.chargeX].every(function (v) { return Number.isInteger(v) && v >= 0 && v <= 255; })) fail(f.id + "." + s.id + " has an invalid projectile origin");
    o.decoys = s.decoys | 0; o.boomerang = s.boomerang ? 1 : 0; o.freeze = s.freeze | 0; o.low = s.low ? 1 : 0;
    o.vx = s.vx | 0; o.vy = s.vy | 0; o.invul = s.invul | 0; o.vanish = s.vanish | 0; o.to = s.to === "through" ? 1 : 0;
    o.vanishAt = s.vanishAt === undefined ? 0 : s.vanishAt;
    if (s.kind === "teleport") {
      if (!Number.isInteger(o.vanishAt) || o.vanishAt < 0 || o.vanishAt >= s.seq.length || o.vanish < 1) fail(f.id + "." + s.id + " has an invalid teleport step or duration");
      const remaining = s.seq.slice(o.vanishAt).reduce(function (sum, step) { return sum + step[1]; }, 0);
      if (o.vanish >= remaining) fail(f.id + "." + s.id + " must reappear before the move ends");
    }
    o.armor = s.armor | 0; o.reach = s.reach | 0; o.airOnly = s.air ? 1 : 0;
    o.strike = s.strike ? compileSeq(s.strike, names, f.id + "." + s.id + ".strike") : null;
    // Command grabs resolve through tryThrow. A failed grab must never become
    // a melee hit against an airborne or throw-protected opponent.
    if (s.kind === "cgrab") o.zone = ZONES.throw;
    o.chip = o.zone === ZONES.throw ? 0 : Math.floor(o.dmg * rules.chipPercent / 100);
    return o;
  });
  if (f.finisher && FINISH_FX[f.finisher.fx] === undefined) fail(f.id + " has an unknown finisher effect " + f.finisher.fx);
  const fin = f.finisher ? { name: f.finisher.name, motion: f.finisher.motion.slice(), button: BUTTONS[f.finisher.button], far: f.finisher.range === "far" ? 1 : 0, fx: FINISH_FX[f.finisher.fx] } : null;
  const offer = f.settlement;
  if (offer && (!f.playable || SETTLEMENT_FX[offer.fx] === undefined || !offer.setup || !offer.victory || offer.name.length > 24 || offer.setup.length > 50 || offer.victory.length > 50)) fail(f.id + " has an invalid settlement");
  const settlement = offer ? { name: offer.name, motion: [4, 2, 6], button: BUTTONS.a, far: 0, fx: SETTLEMENT_FX[offer.fx], setup: offer.setup, victory: offer.victory } : null;
  const st = f.stats;
  const jumpAnim = f.jumpAnim || "flip";
  if (["flip", "bound", "somersault"].indexOf(jumpAnim) < 0) fail(f.id + " has an unsupported jump animation " + jumpAnim);
  ["walkF", "walkB", "jumpV", "jumpX", "width"].forEach(function (k) { if (!(st[k] > 0)) fail(f.id + " stats." + k + " must be positive"); });
  return {
    id: f.id, name: f.name, short: f.short, stage: f.stage, playable: f.playable ? 1 : 0, boss: f.boss ? 1 : 0, secret: f.secret ? 1 : 0, bio: f.bio,
    walkF: st.walkF, walkB: st.walkB, jumpV: st.jumpV, jumpX: st.jumpX, jumpAnim: jumpAnim, width: st.width, health: st.health || rules.health,
    moves: moves, specials: specials, finisher: fin, settlement: settlement, ai: f.ai
  };
}
function compileAnims(M, names) {
  const out = {};
  Object.keys(M.anims).forEach(function (k) {
    const a = M.anims[k];
    out[k] = { frames: a.frames.map(function (n) { const i = names.indexOf(n); if (i < 0) fail("anim " + k + " uses unknown frame " + n); return i; }), ticks: a.ticks, loop: a.loop ? 1 : 0 };
  });
  return out;
}

/* ===== EMIT ===== */
function b64(arr) { return Buffer.from(Uint8Array.from(arr)).toString("base64"); }
const DECODER = [
  "  var T = new Uint8Array(128), A = \"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/\";",
  "  for (var i = 0; i < 64; i++) T[A.charCodeAt(i)] = i;",
  "  function B(s) {",
  "    var n = s.length, pad = s.charAt(n - 1) === \"=\" ? (s.charAt(n - 2) === \"=\" ? 2 : 1) : 0, out = new Uint8Array(((n * 3) >> 2) - pad), o = 0;",
  "    for (var j = 0; j < n; j += 4) {",
  "      var v = (T[s.charCodeAt(j)] << 18) | (T[s.charCodeAt(j + 1)] << 12) | (T[s.charCodeAt(j + 2)] << 6) | T[s.charCodeAt(j + 3)];",
  "      if (o < out.length) out[o++] = (v >> 16) & 255; if (o < out.length) out[o++] = (v >> 8) & 255; if (o < out.length) out[o++] = v & 255;",
  "    }",
  "    return out;",
  "  }"
].join("\n");
/* The frames a fighter strikes upward with: the active steps of a move marked tip "up"
   (the uppercut) and of a rising special. Their hitbox is the top of the figure. */
function upFrames(f, M) {
  const up = {};
  function take(seq) { seq.forEach(function (st) { if (st[2] === "H") up[st[0]] = true; }); }
  Object.keys(M.normals).forEach(function (k) {
    const m = Object.assign({}, M.normals[k], (f.overrides || {})[k] || {});
    if (m.tip === "up") take(m.seq);
  });
  (f.specials || []).forEach(function (s) { if (s.tip === "up" || (s.kind === "rise" && s.tip !== "forward")) take(s.seq); });
  return up;
}
let PROPS = [];
function emitSprite(s) { return "{ w: " + s.w + ", h: " + s.h + ", ax: " + s.ax + ", ay: " + s.ay + ", data: B(" + JSON.stringify(b64(s.data)) + ") }"; }
function emitFighterBank(f, b, names, M, finale) {
  const meta = [], bytes = [], up = upFrames(f, M), slots = [], sizes = [], unique = new Map(), images = [];
  const hurtboxFrom = f.hurtboxFrom || {};
  // A guarded prop near the striking limb may need a narrower leading span.
  // The box still follows opaque pixels; the source only chooses its search width.
  const forwardHitSpan = f.forwardHitSpan || {};
  Object.keys(forwardHitSpan).forEach(function (n) {
    const span = forwardHitSpan[n], fr = b.frames[n];
    if (names.indexOf(n) < 0 || !fr || up[n] || BODY.indexOf(n) >= 0 || PROPS.indexOf(n) >= 0 || !Number.isInteger(span) || span < 1 || span > fr.w) fail(f.id + " has an invalid forward hit span for " + n);
  });
  Object.keys(hurtboxFrom).forEach(function (n) {
    if (names.indexOf(n) < 0 || names.indexOf(hurtboxFrom[n]) < 0 || !b.frames[hurtboxFrom[n]] || PROPS.indexOf(n) >= 0 || PROPS.indexOf(hurtboxFrom[n]) >= 0) fail(f.id + " has an invalid hurtbox reference for " + n);
  });
  names.forEach(function (n) {
    const fr = b.frames[n], bx = boxes(fr, !!up[n], BODY.indexOf(n) >= 0 ? f.stats.width + 4 : 0, CROUCHED.indexOf(n) >= 0 && f.playable ? M.rules.crouchTop : 0, forwardHitSpan[n]);
    // Recoils and recovery poses can retain their established target geometry.
    // References use the source painting's box, never another reference's rule.
    if (hurtboxFrom[n]) {
      const origin = hurtboxFrom[n];
      bx.hurt = boxes(b.frames[origin], false, BODY.indexOf(origin) >= 0 ? f.stats.width + 4 : 0, CROUCHED.indexOf(origin) >= 0 && f.playable ? M.rules.crouchTop : 0).hurt;
    }
    const image = PROPS.indexOf(n) >= 0 ? fr : tagRims(fr), r = rle(image);
    meta.push(fr.w, fr.h, fr.ax, fr.ay, bx.hurt[0], bx.hurt[1], bx.hurt[2], bx.hurt[3], bx.hit[0], bx.hit[1], bx.hit[2], bx.hit[3]);
    // Semantic frame names retain independent anchors and boxes, while identical
    // pixel payloads share a bank entry. This matters for a boss's pose aliases.
    const key = fr.w + "," + fr.h + ":" + b64(r);
    if (!unique.has(key)) {
      unique.set(key, unique.size); sizes.push(fr.w, fr.h); bytes.push.apply(bytes, r); images.push(image);
    }
    slots.push(unique.get(key));
  });
  const codec = require("./final-demand-row-codec"), shared = codec.packRows(images);
  const useRows = shared.data.length < bytes.length, payload = useRows ? shared.data : bytes;
  const mb = Buffer.from(new Int16Array(meta).buffer), sb = Buffer.from(new Uint16Array(slots).buffer), db = Buffer.from(new Uint16Array(sizes).buffer);
  const shotArt = b.shots.length ? ", shots: [" + b.shots.map(g => "{ flight: [" + g.flight.map(emitSprite).join(", ") + "], burst: [" + g.burst.map(emitSprite).join(", ") + "] }").join(", ") + "]" : "";
  const shotBytes = b.shots.reduce((n, g) => n + 16 + g.flight.concat(g.burst).reduce((s, fr) => s + fr.data.length + 8, 0), 0);
  const body = [
    "/* Generated by tools/build-final-demand.js from games/final-demand/src/fighters/" + f.id + " (" + b.from + "). Do not edit. */",
    "var FINAL_DEMAND_BANKS = FINAL_DEMAND_BANKS || {};",
    "FINAL_DEMAND_BANKS[" + JSON.stringify(f.id) + "] = (function () {",
    DECODER,
    "  var meta = new Int16Array(B(" + JSON.stringify(mb.toString("base64")) + ").buffer), rle = B(" + JSON.stringify(b64(payload)) + ");",
    "  var slots = new Uint16Array(B(" + JSON.stringify(sb.toString("base64")) + ").buffer), sizes = new Uint16Array(B(" + JSON.stringify(db.toString("base64")) + ").buffer);",
    "  var frames = [], pixels = [], hurt = new Int16Array(" + names.length * 4 + "), hit = new Int16Array(" + names.length * 4 + "), p = 0;",
    useRows ? "  " + codec.restoreRims.toString() + "\n  pixels = (" + codec.unpackRows.toString() + ")(rle, sizes);" : [
    "  for (var f = 0; f < " + unique.size + "; f++) {",
    "    var w = sizes[f * 2], h = sizes[f * 2 + 1], d = new Uint8Array(w * h);",
    "    for (var y = 0; y < h; y++) { var x = 0; for (;;) { var s = rle[p++], c = rle[p++]; if (c === 0) break; x += s; for (var k = 0; k < c; k++) d[y * w + x + k] = rle[p++]; x += c; } }",
    "    pixels.push(d);",
    "  }"].join("\n"),
    "  for (var f = 0; f < " + names.length + "; f++) {",
    "    frames.push({ w: meta[f * 12], h: meta[f * 12 + 1], ax: meta[f * 12 + 2], ay: meta[f * 12 + 3], data: pixels[slots[f]] });",
    "    for (var q = 0; q < 4; q++) { hurt[f * 4 + q] = meta[f * 12 + 4 + q]; hit[f * 4 + q] = meta[f * 12 + 8 + q]; }",
    "  }",
    "  return { id: " + JSON.stringify(f.id) + ", from: " + JSON.stringify(b.from) + ", pal: B(" + JSON.stringify(b64(b.pal)) + "), alt: B(" + JSON.stringify(b64(b.alt)) + "), frames: frames, hurt: hurt, hit: hit, finale: " + (finale ? emitSprite(finale) : "null") + shotArt + " };",
    "})();",
    "if (typeof module !== \"undefined\" && module.exports) module.exports = FINAL_DEMAND_BANKS[" + JSON.stringify(f.id) + "];",
    ""
  ].join("\n");
  return { text: body, deviceBytes: 48 * 6 + mb.length + sb.length + db.length + payload.length + (finale ? finale.data.length + 8 : 0) + shotBytes, rowSavings: bytes.length - payload.length, shotBytes: shotBytes };
}
function emitStageBank(st, s, prop) {
  const all = s.ceiling ? Uint8Array.from([...s.px, ...s.ceiling]) : s.px, pk = packbits(all);
  let finale = "null", finaleBytes = 0;
  if (prop) {
    const cut = Math.floor(prop.h * 65 / 100);
    const back = { w: prop.w, h: cut, ax: prop.ax, ay: prop.ay, data: prop.data.slice(0, cut * prop.w) };
    const front = { w: prop.w, h: prop.h - cut, ax: prop.ax, ay: prop.ay - cut, data: prop.data.slice(cut * prop.w) };
    finale = "{ back: " + emitSprite(back) + ", front: " + emitSprite(front) + " }";
    finaleBytes = prop.data.length + 16;
  }
  const body = [
    "/* Generated by tools/build-final-demand.js from games/final-demand/src/stages/" + st.id + " (" + s.from + "). Do not edit. */",
    "var FINAL_DEMAND_BANKS = FINAL_DEMAND_BANKS || {};",
    "FINAL_DEMAND_BANKS[" + JSON.stringify("stage:" + st.id) + "] = (function () {",
    DECODER,
    "  var src = B(" + JSON.stringify(b64(pk)) + "), px = new Uint8Array(" + all.length + "), p = 0, o = 0;",
    "  while (o < px.length) { var n = src[p++]; if (n < 128) { for (var i = 0; i <= n; i++) px[o++] = src[p++]; } else { var v = src[p++]; for (var j = 0; j < 257 - n; j++) px[o++] = v; } }",
    "  return { id: " + JSON.stringify(st.id) + ", from: " + JSON.stringify(s.from) + ", pal: B(" + JSON.stringify(b64(s.pal)) + "), surface: { w: 480, h: 240, data: px.subarray(0, 115200) }, ceiling: " + (s.ceiling ? "{ w: 480, h: 64, data: px.subarray(115200) }" : "null") + ", arena: " + finale + " };",
    "})();",
    "if (typeof module !== \"undefined\" && module.exports) module.exports = FINAL_DEMAND_BANKS[" + JSON.stringify("stage:" + st.id) + "];",
    ""
  ].join("\n");
  return { text: body, deviceBytes: 128 * 3 + pk.length + finaleBytes, rawBytes: all.length, finaleBytes: finaleBytes };
}
function sceneImage(id) {
  const rel = "scenes/" + id + ".png", img = decodeIndexedPNG(fs.readFileSync(path.join(SRC, rel)), rel);
  if (img.w !== 320 || img.h !== 144) fail(rel + " must be 320 x 144");
  if (!img.plte || img.plte.length < 384) fail(rel + " must supply a 128-colour palette");
  if (img.trns && img.trns.some(v => v !== 255)) fail(rel + " must be opaque");
  const px = new Uint8Array(img.px.length);
  for (let i = 0; i < px.length; i++) {
    if (img.px[i] > 127) fail(rel + " uses colours outside its 128-entry band");
    px[i] = 128 + img.px[i];
  }
  return { pal: img.plte.subarray(0, 384), px: px };
}
function emitSceneBank(id, s) {
  const pk = packbits(s.px);
  return {
    text: [
      "/* Generated by tools/build-final-demand.js from src/scenes/" + id + ".png. Do not edit. */",
      "var FINAL_DEMAND_BANKS = FINAL_DEMAND_BANKS || {};",
      "FINAL_DEMAND_BANKS[" + JSON.stringify("scene:" + id) + "] = (function () {",
      DECODER,
      "  var src = B(" + JSON.stringify(b64(pk)) + "), px = new Uint8Array(320 * 144), p = 0, o = 0;",
      "  while (o < px.length) { var n = src[p++]; if (n < 128) { for (var i = 0; i <= n; i++) px[o++] = src[p++]; } else { var v = src[p++]; for (var j = 0; j < 257 - n; j++) px[o++] = v; } }",
      "  return { id: " + JSON.stringify(id) + ", pal: B(" + JSON.stringify(b64(s.pal)) + "), surface: { w: 320, h: 144, data: px } };",
      "})();",
      "if (typeof module !== \"undefined\" && module.exports) module.exports = FINAL_DEMAND_BANKS[" + JSON.stringify("scene:" + id) + "];", ""
    ].join("\n"),
    deviceBytes: pk.length + 384, rawBytes: 320 * 144 + 384
  };
}
function emitBonusBank() {
  const meta = JSON.parse(fs.readFileSync(path.join(SRC, "fx-seals.json"), "utf8"));
  const img = decodeIndexedPNG(fs.readFileSync(path.join(SRC, "fx-seals.png")), "fx-seals.png");
  if (meta.colours.length || img.plte.length < 49 * 3) fail("fx-seals needs its own 48-colour palette");
  const frames = Object.keys(meta.frames).sort().map(name => {
    const r = meta.frames[name], data = new Uint8Array(r.w * r.h);
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
      const v = img.px[(r.y + y) * img.w + r.x + x];
      if (v > 48) fail("fx-seals uses a colour beyond the opponent band");
      data[y * r.w + x] = v;
    }
    return {w:r.w,h:r.h,ax:r.ax,ay:r.ay,data:data};
  });
  if (frames.length !== 4) fail("fx-seals must contain four successive file states");
  const codec = require("./final-demand-row-codec"), packed = codec.packRows(frames);
  const sizes = frames.flatMap(f => [f.w, f.h]), anchors = frames.map(f => [f.ax, f.ay]);
  return {
    text: [
      "/* Generated by tools/build-final-demand.js from src/fx-seals. Do not edit. */",
      "var FINAL_DEMAND_BANKS = FINAL_DEMAND_BANKS || {};",
      "FINAL_DEMAND_BANKS.bonus = (function () {", DECODER,
      codec.restoreRims.toString(),
      "  var sizes = " + JSON.stringify(sizes) + ", anchors = " + JSON.stringify(anchors) + ";",
      "  var pixels = (" + codec.unpackRows.toString() + ")(B(" + JSON.stringify(b64(packed.data)) + "), sizes), frames = [];",
      "  for (var i = 0; i < pixels.length; i++) frames.push({ w: sizes[i * 2], h: sizes[i * 2 + 1], ax: anchors[i][0], ay: anchors[i][1], data: pixels[i] });",
      "  return { pal: B(" + JSON.stringify(b64(img.plte.subarray(3, 147))) + "), frames: frames };", "})();",
      "if (typeof module !== \"undefined\" && module.exports) module.exports = FINAL_DEMAND_BANKS.bonus;", ""
    ].join("\n"),
    deviceBytes: packed.data.length + frames.length * 8 + 144
  };
}
function stageGlow(s) {
  const g = s.glow;
  if (!g) return null;
  if ((g.curve !== undefined && g.curve !== 1) ||
      !Number.isInteger(g.period) || g.period < 120 || g.period > 960 ||
      !Number.isInteger(g.depth) || g.depth < 1 || g.depth > 64 ||
      !Array.isArray(g.colours) || !g.colours.length || g.colours.length > 48 ||
      new Set(g.colours).size !== g.colours.length ||
      g.colours.some(i => !Number.isInteger(i) || i < 0 || i > 127)) fail(s.id + " has an invalid stage glow");
  return g;
}
function emitAssets(src, pal, names, fighters, stages, por, cov, lights, lg) {
  const eff = effects(pal);
  delete eff.finales; // Each painted finisher travels with its fighter's SD bank.
  delete eff.seals; // The bonus prop has its own scene bank.
  delete eff["stage-demands"]; // Arena props travel with their own stage banks.
  const lit = function (o) { return JSON.stringify(o); };
  const spr = emitSprite;
  const lines = [
    "/* Generated by tools/build-final-demand.js from games/final-demand/src. Do not edit. */",
    "var FINAL_DEMAND_ASSETS = (function () {",
    "  \"use strict\";",
    DECODER,
    "  return {",
    "    VERSION: " + VERSION + ",",
    "    bands: " + lit(src.palette.bands) + ",",
    "    palette: B(" + JSON.stringify(b64(pal.pal)) + "),",
    "    ui: " + lit(pal.names.ui) + ",",
    "    fx: " + lit(pal.names.fx) + ",",
    "    frames: " + lit(names) + ",",
    "    anims: " + lit(compileAnims(src.moves, names)) + ",",
    "    throwSeq: " + lit(compileSeq(src.moves.throwSeq, names, "throwSeq")) + ",",
    "    rules: " + lit(src.moves.rules) + ",",
    "    fighters: " + lit(fighters) + ",",
    "    stages: " + lit(src.stages.map(function (s, i) { return { id: s.id, name: s.name, music: s.music, finalMusic: s.finalMusic, light: lights[i], ambience: s.ambience, glow: stageGlow(s), finisher: stageFinisher(s), secret: s.secret ? 1 : 0, index: i }; })) + ",",
    "    ladder: " + lit(src.ladder) + ",",
    "    story: " + lit(src.story) + ",",
    "    trials: " + lit(src.trials) + ",",
    "    portraitPal: B(" + JSON.stringify(b64(por.pal)) + "),",
    "    portraits: [" + por.list.map(spr).join(", ") + "],",
    "    portraitHeads: [" + por.list.map(function (p) { return spr({ w: 40, h: 32, ax: 0, ay: 0, data: p.data.slice(160, 1440) }); }).join(", ") + "],",
    "    cover: { art: { w: " + cov.w + ", h: " + cov.h + ", ax: 0, ay: 0, data: B(" + JSON.stringify(b64(cov.data)) + ") }, pal: " + lit(cov.pal) + ",\n" +
    /* the flash is always a sprite, an empty one when the card has none, so the console's C holds it by value */
    "      flash: " + (cov.flash ? "{ w: " + cov.flash.w + ", h: " + cov.flash.h + ", ax: 0, ay: 0, x: " + cov.flash.x + ", y: " + cov.flash.y + ", data: B(" + JSON.stringify(b64(cov.flash.data)) + ") }" : "{ w: 0, h: 0, ax: 0, ay: 0, x: 0, y: 0, data: B(\"\") }") + ", flare: " + lit(cov.flare) + " },",
    "    logo: " + (lg ? "{ w: " + lg.w + ", h: " + lg.h + ", ax: 0, ay: 0, data: B(" + JSON.stringify(b64(lg.data)) + "), n: " + (lg.pal.length / 3) + ", band: B(" + JSON.stringify(b64(lg.pal)) + ") }" : "null") + ",",
    "    effects: { " + Object.keys(eff).map(function (k) { return k + ": [" + eff[k].map(spr).join(", ") + "]"; }).join(", ") + " },",
    "    music: " + lit(musicFiles(src)) + ",",
    "    load: " + lit(ROSTER.map(function (id) { return "banks/" + id + ".js"; }).concat(src.stages.map(function (s) { return "banks/stage-" + s.id + ".js"; })).concat(Object.keys(src.scenes).map(function (id) { return "banks/scene-" + id + ".js"; })).concat(["banks/bonus.js"])),
    "  };",
    "})();",
    "if (typeof module !== \"undefined\" && module.exports) module.exports = FINAL_DEMAND_ASSETS;",
    ""
  ];
  return lines.join("\n");
}

/* Original cues rendered by tools/compose-final-demand.py: a slot is null until its MP3 is in games/final-demand/audio,
   so the cartridge never asks the stream channel for a file that is not there. */
function musicFiles(src) {
  const slots = ["title", "select", "ending", "bonus", "appeal", "settlement"].concat(src.stages.map(function (s) { return s.music; }), src.stages.map(function (s) { return s.finalMusic; })).filter(Boolean);
  const out = {};
  slots.forEach(function (k) { out[k] = fs.existsSync(path.join(GAME, "audio", k + ".mp3")) ? "audio/" + k + ".mp3" : null; });
  return out;
}

function buildAll() {
  const src = loadSources();
  const names = frameNames(src.sheets);
  const pal = buildPalette(src.palette);
  const eff = effects(pal), finishers = eff.finales || [];
  if (finishers.length !== 6) fail("fx-finales must contain exactly six painted props");
  const stageProps = eff["stage-demands"] || [];
  if (stageProps.length !== 2) fail("fx-stage-demands must contain exactly two arena props");
  const sharedBytes = Object.keys(eff).filter(k => k !== "finales" && k !== "seals" && k !== "stage-demands").reduce((sum,k) => sum + eff[k].reduce((n,s) => n + s.data.length + 8,0),0);
  PROPS = src.sheets.props || [];
  const built = src.fighters.map(function (f) { return fighterFrames(f, names, src.sheets); });
  const fighters = src.fighters.map(function (f, i) { return Object.assign(compileFighter(f, src.moves, names, src.moves.rules, built[i]), { index: i }); });
  fighters.forEach(function (f) { if (!src.stages.some(function (s) { return s.id === f.stage; })) fail(f.id + " has an unknown stage " + f.stage); });
  const stageImgs = src.stages.map(stageImage);
  const por = portraits(src.fighters, built), cov = cover(built), lg = logo(src.palette.bands);
  const files = {};
  const log = [];
  const bonus = emitBonusBank();
  files["banks/bonus.js"] = bonus.text;
  log.push("bonus prop: " + bonus.deviceBytes + " encoded bytes, loaded separately from fights");
  /* One fight's working set on the console: two fighters' banks and a stage, unpacked.
     A ladder fight is the two largest playable fighters (a mirror match shares one bank)
     on the largest stage; a boss fight is the largest playable fighter against a boss on
     the largest stage too, since versus and practice allow any arena. A boss still on
     its stand-in is reported, not judged: blocky
     poses blown up with every frame say nothing about its painted art (planned at about
     35 frames). */
  const bytes = {}, stageBytes = {};
  let total = 0;
  src.fighters.forEach(function (f, i) {
    const e = emitFighterBank(f, built[i], names, src.moves, f.finisher ? finishers[FINISH_FX[f.finisher.fx]] : null);
    files["banks/" + f.id + ".js"] = e.text;
    bytes[f.id] = e.deviceBytes; total += e.deviceBytes;
    log.push("fighter " + f.id + ": " + built[i].from + ", " + names.length + " frames, " + e.deviceBytes + " bytes as the console would hold them");
    if (e.rowSavings) log.push("  row sharing and six-bit packing save " + e.rowSavings + " bytes without changing pixels");
    if (e.shotBytes) log.push("  includes " + e.shotBytes + " bytes of painted projectile and impact art");
  });
  src.stages.forEach(function (s, i) {
    const fin = stageFinisher(s), e = emitStageBank(s, stageImgs[i], fin ? stageProps[fin.fx - 6] : null);
    files["banks/stage-" + s.id + ".js"] = e.text;
    stageBytes[s.id] = e.rawBytes + 384 + e.finaleBytes; total += e.deviceBytes;
    log.push("stage " + s.id + ": " + stageImgs[i].from + ", " + e.deviceBytes + " bytes packed, " + e.rawBytes + " unpacked" + (e.finaleBytes ? "; arena prop " + e.finaleBytes + " bytes" : ""));
  });
  const sceneRefs = src.story.prologue.map(p => p.scene).concat(src.fighters.filter(f => f.playable).flatMap(f => {
    const lore = src.story.fighters[f.id];
    if (!lore.endingScenes || lore.endingScenes.length !== lore.ending.length) fail(f.id + " needs one scene for each ending page");
    return lore.endingScenes;
  }));
  sceneRefs.forEach(id => { if (!Object.prototype.hasOwnProperty.call(src.scenes, id)) fail("unknown campaign scene " + id); });
  let sceneTotal = 0;
  Object.keys(src.scenes).forEach(id => {
    if (!/^[a-z0-9-]+$/.test(id)) fail("invalid campaign scene id " + id);
    if (!sceneRefs.includes(id)) fail("unused campaign scene " + id);
    const e = emitSceneBank(id, sceneImage(id));
    files["banks/scene-" + id + ".js"] = e.text;
    sceneTotal += e.deviceBytes;
    log.push("scene " + id + ": " + e.deviceBytes + " bytes packed, " + e.rawBytes + " unpacked with palette");
  });
  const lights = src.stages.map(function (s, i) { return stageLight(s, stageImgs[i]); });
  src.stages.forEach(function (s, i) { const L = lights[i]; log.push("stage " + s.id + " lamps: left rgb(" + L.slice(0, 3) + "), right rgb(" + L.slice(3) + ")"); });
  files["assets.js"] = emitAssets(src, pal, names, fighters, src.stages, por, cov, lights, lg);
  const play = src.fighters.filter(function (f) { return f.playable; }).map(function (f) { return bytes[f.id]; }).sort(function (a, b) { return b - a; });
  const stageMax = Math.max.apply(null, src.stages.map(function (s) { return stageBytes[s.id]; }));
  const fight = play[0] + (play[1] || 0) + stageMax + sharedBytes;
  log.push("bonus scene working set: " + (play[0] + stageMax + sharedBytes + bonus.deviceBytes) + " bytes");
  const over = [];
  if (play[0] + stageMax + sharedBytes + bonus.deviceBytes > HEAP) over.push("the bonus scene is over the 1 MB art budget");
  log.push("portraits: " + por.from);
  log.push("shared fight effects: " + sharedBytes + " bytes; painted finisher props are included in their fighter banks");
  log.push("a ladder fight's working set, the two largest playable fighters on the largest stage: " + fight + " of " + HEAP + " bytes");
  if (fight > HEAP) over.push("a ladder fight's working set " + fight + " is over the 1 MB heap");
  src.fighters.forEach(function (f, i) {
    if (f.playable) return;
    const boss = play[0] + bytes[f.id] + stageMax + sharedBytes;
    const art = built[i].from === "art";
    log.push("a boss fight against " + f.id + " (" + built[i].from + "): " + boss + " of " + HEAP + " bytes" + (art ? "" : ", judged once its art is in"));
    if (art && boss > HEAP) over.push("the boss fight against " + f.id + " is " + boss + " bytes, over the 1 MB heap");
  });
  log.push("campaign panel working set: " + (320 * 144 + 384) + " bytes; one scene at a time, separate from fight banks");
  log.push("all fight art: " + (total + sharedBytes) + " bytes; campaign panels: " + sceneTotal + " bytes (on the SD card on the console)");
  log.push("assets.js: " + files["assets.js"].length + " bytes, loaded with the page");
  if (over.length) { log.forEach(function (l) { console.error(l); }); fail(over.join("; ")); }
  return { files: files, log: log, names: names };
}

function main() {
  const r = buildAll();
  let bad = 0;
  Object.keys(r.files).forEach(function (rel) {
    const p = path.join(GAME, rel);
    if (CHECK) { if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== r.files[rel]) { console.error("build-final-demand --check: " + rel + " is stale"); bad++; } }
    else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, r.files[rel]); }
  });
  if (!CHECK) fs.writeFileSync(path.join(__dirname, "build-final-demand.log"), r.log.join("\n") + "\n");
  r.log.forEach(function (l) { console.log(l); });
  if (bad) process.exit(1);
  console.log(CHECK ? "build-final-demand --check ok" : "build-final-demand ok: wrote assets.js and " + (Object.keys(r.files).length - 1) + " banks");
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}
module.exports = { buildAll: buildAll, boxes: boxes, cropFrame: cropFrame, rle: rle, packbits: packbits, decodeIndexedPNG: decodeIndexedPNG, ROSTER: ROSTER };
