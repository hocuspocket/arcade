// Asset tool for Shoebox (slot 06 on the web since 2026-11-27, still 04 in the firmware).
//
//   node tools/build-shoebox.js
//
// Writes firmware/cartridges/shoebox/assets.h and assets.c. Shoebox has no src/ of
// its own: its tables live inside create() in games/shoebox/game.js. So this tool
// loads the cartridge the way tools/sim-shoebox.js runs it (game.js unchanged but
// for the one hook line that hands the closure's tables out), and takes every
// table from the running cartridge rather than from a copy typed by hand:
//
//   - the copy (id, title, tagline, blurb) and the HOW TO PLAY lines, from the
//     registration and from manual()'s HTML, wrapped to 52 columns
//   - the constants (grid, origin, door, logo size), MAZE_SRC, GHOST_DEFS,
//     DESK_PLAN, FRIGHT_SECS and BONUS_VALUE
//   - every sprite as the cartridge's own compile() draws it (people by facing
//     and frame, the frightened and the briefcase), the SHOEBOX logotype as
//     buildLogo() draws it with its pixel list, the envelope as drawEnvelope()
//     draws it, all read back from the stub canvas and indexed
//   - the palette: every colour those canvases hold, every colour the cartridge
//     fills with in a recorded run, the cover's colours, and the colours its two
//     translucent fills (the title's veil over the maze and the sheen over the
//     logotype) make over what they were seen over, each baked to an entry with
//     the one blend rule the stub uses, plus the two remap tables that apply them
//   - the death spin as five frames: upright and a quarter, a half, three
//     quarters and a whole of the quarter turn, rotated by the stub's drawImage
//   - each sound effect as chip rows, from the tones the cartridge plays through
//     a recording AudioContext with its setTimeout delays
//
// It also proves two things the C relies on, and fails if they stop being true:
// the cartridge's 5x7 font is the console's for every glyph it has, and the
// sheen's floating point test (d = x - y * 0.6 - sweep, 0 <= d < 5) is the
// integer test 0 <= 5 (x - sweep) - 3 y < 25 for every logo pixel and sweep.
//
// Deterministic output, a named failure and a non zero exit, never a partial file.

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const SIM = require("./sim-shoebox.js");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "firmware", "cartridges", "shoebox");
const LOG = path.join(__dirname, "build-shoebox.log");
const MANUAL_COLS = 52, MANUAL_LABEL = 12;
const COVER_BASE = 230;          // the cover's entries: indices no other installed cover draws with
const SHELL_BASE = 240;          // 240..255 belong to the shell
const TICK_MS = 1000 / 60;

class BuildError extends Error {}
function fail(where, msg) { throw new BuildError(where + ": " + msg); }

/* ===== THE RUNNING CARTRIDGE ===== */
const inst = SIM.boot({ seed: 1 });
const T = inst.T, def = inst.def;

/* ===== COPY AND MANUAL ===== */
function plain(html) {
  return html.replace(/<[^>]+>/g, "").replace(/&pound;/g, "£").replace(/&times;/g, "X").replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().toUpperCase();
}
function wrap(text, cols, indent) {
  const out = [];
  let line = "";
  text.split(" ").forEach(function (w) {
    if (line && (line + " " + w).length > cols) { out.push(line); line = " ".repeat(indent) + w; }
    else line = line ? line + " " + w : w;
  });
  if (line.trim()) out.push(line);
  return out;
}
/* manual() is HTML for the emulator's panel. On the device it is HOW TO PLAY: each
   section's heading is a * line, a paragraph wraps to 52 columns, a table row is its
   label in a 12 column gutter and its text wrapped beside it. The build notes section
   (grid sizes, speeds, the maze legend) is for the emulator's reader and stays there. */
function manualLines(html) {
  const lines = [];
  const sections = html.split(/<section>/).filter(function (s) { return s.trim(); });
  sections.forEach(function (sec) {
    const h = /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(sec);
    const title = h ? plain(h[1]) : "";
    if (title === "BUILD NOTES") return;
    lines.push("*" + title);
    const body = sec.replace(/<h2[^>]*>[\s\S]*?<\/h2>/, "");
    const re = /<p>([\s\S]*?)<\/p>|<tr>([\s\S]*?)<\/tr>/g;
    let m;
    while ((m = re.exec(body))) {
      if (m[1] !== undefined) { wrap(plain(m[1]), MANUAL_COLS, 0).forEach(function (l) { lines.push(l); }); continue; }
      const cells = []; const cr = /<td[^>]*>([\s\S]*?)<\/td>/g; let c;
      while ((c = cr.exec(m[2]))) cells.push(plain(c[1]));
      if (cells.length !== 2) fail("manual", "a table row without two cells: " + m[2]);
      const label = cells[0].length >= MANUAL_LABEL ? cells[0] + " " : (cells[0] + " ".repeat(MANUAL_LABEL)).slice(0, MANUAL_LABEL);
      wrap(label + cells[1], MANUAL_COLS, MANUAL_LABEL).forEach(function (l) { lines.push(l); });
    }
  });
  lines.forEach(function (l) {
    if (l.replace(/^\*/, "").length > MANUAL_COLS) fail("manual", "line over " + MANUAL_COLS + " columns: " + l);
  });
  return lines;
}

/* ===== THE FONT ===== */
/* The shell's glyphs, which tools/build-console-tables.js bakes into the console's
   tables.h, against the cartridge's own: con_text draws Shoebox's text only if they agree. */
function checkFont() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const m = /const G = (\{[\s\S]*?\n  \});/.exec(html);
  if (!m) fail("font", "the shell's glyph table was not found in index.html");
  const shell = vm.runInNewContext("(" + m[1] + ")");
  Object.keys(T.G).forEach(function (ch) {
    if (!shell[ch]) fail("font", "the console font has no " + JSON.stringify(ch));
    if (shell[ch].join() !== T.G[ch].join()) fail("font", "the glyph " + JSON.stringify(ch) + " differs from the console's");
  });
  return Object.keys(T.G).length;
}

/* ===== CANVASES TO PIXELS ===== */
function hexAt(cv, x, y) {
  const i = (y * cv.width + x) * 4, d = cv.data;
  return d[i + 3] ? SIM.hex(d[i], d[i + 1], d[i + 2]) : null;
}
/* a canvas as rows of hex colours, null where transparent */
function grab(cv, x0, y0, w, h) {
  const rows = [];
  for (let y = 0; y < h; y++) { const r = []; for (let x = 0; x < w; x++) r.push(hexAt(cv, x0 + x, y0 + y)); rows.push(r); }
  return { w: w, h: h, rows: rows };
}
/* the non transparent bounding box of a canvas, as a sprite whose anchor is (px, py) of the canvas */
function grabTight(cv, px, py) {
  let x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (hexAt(cv, x, y)) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 < 0) fail("sprite", "an empty canvas");
  const g = grab(cv, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  g.ax = px - x0; g.ay = py - y0;
  return g;
}

const SPR = {};
function sprites() {
  const anchor = function (g) { g.ax = 5; g.ay = 6; return g; };   // blit(): Math.round(cx) - 5, Math.round(cy) - 6
  SPR.pac = []; SPR.ins = []; SPR.fright = [];
  for (let d = 0; d < 4; d++) { SPR.pac.push([0, 1].map(function (f) { const cv = T.pacSprite(d, f); return anchor(grab(cv, 0, 0, cv.width, cv.height)); })); }
  for (let i = 0; i < 4; i++) {
    const per = [];
    for (let d = 0; d < 4; d++) per.push([0, 1].map(function (f) { const cv = T.insSprite(i, d, f); return anchor(grab(cv, 0, 0, cv.width, cv.height)); }));
    SPR.ins.push(per);
  }
  for (let fl = 0; fl < 2; fl++) SPR.fright.push([0, 1].map(function (f) { const cv = T.frightSprite(!!fl, f); return anchor(grab(cv, 0, 0, cv.width, cv.height)); }));
  const cs = T.caseSprite();
  SPR.case = anchor(grab(cs, 0, 0, cs.width, cs.height));

  /* drawPacDown(): translate to the feet, rotate(-k * PI / 2), drawImage(spr, -5, -13) */
  SPR.fall = [0, 0.25, 0.5, 0.75, 1].map(function (k) {
    const cv = new SIM.Canvas(48, 48), g = cv.getContext();
    g.save(); g.translate(24, 24); g.rotate(-k * Math.PI / 2); g.drawImage(T.pacSprite(T.DOWN, 0), -5, -13); g.restore();
    return grabTight(cv, 24, 24);
  });

  T.buildLogo();
  SPR.logo = grab(T.logoCache, 0, 0, T.LOGO_W, T.LOGO_H);
  SPR.logo.ax = 0; SPR.logo.ay = 0;
  if (T.logoCache.width !== T.LOGO_W || T.logoCache.height !== T.LOGO_H) fail("logo", "the logotype canvas is not LOGO_W by LOGO_H");

  /* drawEnvelope(x, y) draws on the screen: from x - 6, y - 4, 12 by 9 */
  inst.screen.data.fill(0);
  T.drawEnvelope(6, 4);
  SPR.envelope = grabTight(inst.screen, 6, 4);
  inst.screen.data.fill(0);

  SPR.maze = [0, 1].map(function (fl) { T.renderMaze(fl); return grab(T.mazeCache, 0, 0, T.mazeCache.width, T.mazeCache.height); });
}

/* ===== RECORDED RUNS ===== */
/* The title for long enough that every receipt and certificate has blinked and the
   sheen has crossed every letter, then a walker's game for the fills play makes. */
function record() {
  const fills = new Set(), blends = new Map();
  [["none", 1, 700], ["walker:1", 7, 4000]].forEach(function (r) {
    const one = SIM.boot({ seed: r[1] });
    SIM.run(one, r[2], SIM.makeTape(r[0], r[1], r[2]), {});
    one.rec.fills.forEach(function (c) { fills.add(c); });
    one.rec.blends.forEach(function (b, k) {
      let into = blends.get(k);
      if (!into) { into = { kind: b.kind, src: b.src, a: b.a, dst: new Map() }; blends.set(k, into); }
      b.dst.forEach(function (out, dst) { into.dst.set(dst, out); });
    });
  });
  return { fills: fills, blends: blends };
}
function rgbHex(v) { return SIM.hex((v >> 16) & 255, (v >> 8) & 255, v & 255); }

/* ===== THE COVER ===== */
function coverColours() {
  const cv = new SIM.Canvas(46, 40), g = cv.getContext(), seen = [];
  for (let t = 0; t < 800; t++) {
    def.cover(g, 0, 0, 46, 40, t);
    for (let y = 0; y < 40; y++) for (let x = 0; x < 46; x++) { const h = hexAt(cv, x, y); if (h && seen.indexOf(h) < 0) seen.push(h); }
  }
  return seen;
}

/* ===== PALETTE ===== */
const PAL = { hex: [], index: new Map() };
function palette(rec, cover) {
  PAL.hex = new Array(SHELL_BASE).fill(null);
  PAL.hex[0] = "#000000";
  if (cover.length > SHELL_BASE - COVER_BASE) fail("palette", cover.length + " cover colours do not fit from " + COVER_BASE);
  cover.forEach(function (h, i) { PAL.hex[COVER_BASE + i] = h; PAL.index.set(h, COVER_BASE + i); });
  let next = 1;
  function add(h) {
    if (!h || PAL.index.has(h)) return;
    if (next >= COVER_BASE) fail("palette", "more than " + (COVER_BASE - 1) + " colours");
    PAL.hex[next] = h; PAL.index.set(h, next); next++;
  }
  Object.keys(T.C).forEach(function (k) { add(T.C[k].toUpperCase()); });
  [T.PAL_PAC].concat(T.PAL_INS, T.PAL_FRIGHT, [T.PAL_CASE]).forEach(function (p) { Object.keys(p).forEach(function (k) { add(p[k].toUpperCase()); }); });
  T.GOLD.forEach(function (h) { add(h.toUpperCase()); });
  const canvases = [];
  function rowsOf(g) { g.rows.forEach(function (r) { r.forEach(function (h) { if (h) canvases.push(h); }); }); }
  SPR.pac.concat(SPR.ins.flat(), SPR.fright).flat().concat([SPR.case, SPR.logo, SPR.envelope], SPR.fall, SPR.maze).forEach(rowsOf);
  Array.from(new Set(canvases)).sort().forEach(add);
  Array.from(rec.fills).map(function (h) { return h.toUpperCase(); }).sort().forEach(function (h) { if (/^#[0-9A-F]{6}$/.test(h)) add(h); });
  /* the translucent fills: exactly two, the title's veil and the logotype's sheen */
  const fillBlends = Array.from(rec.blends.values()).filter(function (b) { return b.kind === "fill"; });
  if (fillBlends.length !== 2) fail("palette", "expected two translucent fills (the title veil and the sheen), saw " + fillBlends.length);
  const gold = new Set(T.GOLD.map(function (h) { return h.toUpperCase(); }));
  const isSheen = function (b) { return Array.from(b.dst.keys()).every(function (d) { return gold.has(rgbHex(d)); }); };
  const sheen = fillBlends.filter(isSheen), veil = fillBlends.filter(function (b) { return !isSheen(b); });
  if (sheen.length !== 1 || veil.length !== 1) fail("palette", "could not tell the sheen (over gold only) from the title veil");
  const VEIL = { attract: veil[0], sheen: sheen[0] };
  Object.keys(VEIL).forEach(function (k) {
    Array.from(VEIL[k].dst.keys()).sort(function (a, b) { return a - b; }).forEach(function (d) {
      if (!PAL.index.has(rgbHex(d))) fail("palette", "the " + k + " veil was seen over " + rgbHex(d) + ", which is not a palette colour");
      add(rgbHex(VEIL[k].dst.get(d)));
    });
  });
  PAL.n = next;
  PAL.veil = {};
  Object.keys(VEIL).forEach(function (k) {
    const t = new Array(256);
    for (let i = 0; i < 256; i++) t[i] = i;
    VEIL[k].dst.forEach(function (out, d) { t[PAL.index.get(rgbHex(d))] = PAL.index.get(rgbHex(out)); });
    PAL.veil[k] = { table: t, src: VEIL[k].src, a: VEIL[k].a, over: VEIL[k].dst.size };
  });
}
function idx(h) {
  if (!h) return 0;
  const i = PAL.index.get(h.toUpperCase());
  if (i === undefined) fail("palette", "no entry for " + h);
  return i;
}

/* ===== THE SHEEN'S INTEGER FORM ===== */
function proveSheen() {
  let n = 0;
  T.logoPixels.forEach(function (p) {
    for (let sweep = -140; sweep < 500; sweep++) {
      const d = p.x - (p.y * 0.6) - sweep, js = d >= 0 && d < 5;
      const k = 5 * (p.x - sweep) - 3 * p.y, c = k >= 0 && k < 25;
      if (js !== c) fail("sheen", "pixel " + p.x + "," + p.y + " at sweep " + sweep + ": the float test says " + js + ", the integer one " + c);
      n++;
    }
  });
  return n;
}

/* ===== SOUND ===== */
/* Channels: the receipt waka on pulse 0, the death's sawtooth on the triangle, the
   rest on pulse 1. A tone is one row: its delay from the setTimeout that started it
   and its length, in ticks of 1000/60 ms rounded; volume 240 times the tone's gain,
   which puts the cartridge's peak (master 0.16 times gain) at the console's level
   (0.17 at 255); and the decay envelope, which is the exponential ramp to nothing
   tone() schedules. A tone with a slide is stepped: a row a tick, or every third
   tick past 15, each flat at the frequency and volume the two ramps reach there. */
const SFX_CH = { waka: 0, die: 2 };
function toneRows(tones, ch) {
  const rows = [];
  tones.slice().sort(function (a, b) { return a.ms - b.ms; }).forEach(function (t) {
    const at = Math.round(t.ms / TICK_MS), len = Math.max(1, Math.round(t.dur * 1000 / TICK_MS)), vol = Math.min(255, Math.round(240 * t.vol));
    if (!t.slide) { rows.push([at, ch, Math.round(t.freq), len, vol, 1]); return; }
    const step = len > 15 ? 3 : 1;
    for (let s = 0; s < len; s += step) {
      const f = Math.round(t.freq * Math.pow(t.slide / t.freq, s / len)), v = Math.round(vol * Math.pow(0.0001 / t.vol, s / len));
      if (v > 0) rows.push([at + s, ch, f, Math.min(step, len - s), v, 0]);
    }
  });
  let prev = 0;
  return rows.map(function (r) { const dt = r[0] - prev; prev = r[0]; return [dt, r[1], r[2], r[3], r[4], r[5]]; });
}
const SFX = {};
function sounds() {
  function take(name) {
    inst.tones.length = 0;
    T.Snd[name]();
    for (let i = 0; i < 120; i++) { inst.clock.tick++; inst.runTimers(); }
    if (!inst.tones.length) fail("sound", name + " played no tone");
    return toneRows(inst.tones.slice(), name in SFX_CH ? SFX_CH[name] : 1);
  }
  /* waka alternates: the first call after create plays the flip = 1 tone */
  const w1 = take("waka"), w0 = take("waka");
  if (w1[0][2] === w0[0][2]) fail("sound", "the two waka tones are the same");
  SFX.waka = [w0, w1];
  ["power", "eat", "bonus", "die", "clear", "start", "sting", "hunt", "filed"].forEach(function (k) { SFX[k] = take(k); });
}

/* ===== EMIT ===== */
const BANNER = "/* GENERATED FILE. DO NOT EDIT. Produced by tools/build-shoebox.js from\n" +
  "   games/shoebox/game.js, read out of the running cartridge: its tables, its\n" +
  "   sprites as its own compile() draws them, its palette and its sounds. Edit\n" +
  "   game.js and run the tool; a hand edit is overwritten and cannot be reviewed. */\n";
function cstr(s) {
  let o = "\"";
  for (const ch of s) {
    if (ch === "£") o += "\\xC2\\xA3\" \"";
    else if (ch === "\"" || ch === "\\") o += "\\" + ch;
    else if (ch.charCodeAt(0) < 32 || ch.charCodeAt(0) > 126) fail("emit", "a character outside ASCII in " + JSON.stringify(s));
    else o += ch;
  }
  return o.replace(/ ""$/, "") + "\"";
}
function bytes(arr, per) {
  const out = [];
  for (let i = 0; i < arr.length; i += per) out.push("    " + arr.slice(i, i + per).join(",") + ",");
  return out.join("\n");
}
let flashBytes = 0;
function spriteData(name, g) {
  const px = [];
  g.rows.forEach(function (r) { r.forEach(function (h) { px.push(idx(h)); }); });
  flashBytes += px.length + 12;
  return "static const uint8_t " + name + "[" + px.length + "] = {\n" + bytes(px, 32) + "\n};\n";
}
function spriteInit(name, g) { return "{ " + g.w + ", " + g.h + ", " + g.ax + ", " + g.ay + ", " + name + " }"; }
function sfxRows(name, rows) {
  flashBytes += rows.length * 12;
  return "static const snd_row_t " + name + "[" + rows.length + "] = {\n" + rows.map(function (r) { return "    { " + r.join(", ") + " },"; }).join("\n") + "\n};\n";
}

function emit(copy, manual, cover) {
  const h = [], c = [];
  h.push(BANNER + "#ifndef SHOEBOX_ASSETS_H\n#define SHOEBOX_ASSETS_H\n#include <stdint.h>\n#include \"console.h\"\n#include \"snd.h\"\n");
  h.push("/* create()'s constants */");
  [["COLS", T.COLS], ["ROWS", T.ROWS], ["T", T.T], ["OX", T.OX], ["OY", T.OY], ["MW", T.MW], ["DOOR_X", T.DOOR_X], ["DOOR_Y", T.DOOR_Y],
    ["HOUSE_Y", T.HOUSE_Y], ["LOGO_SC", T.LOGO_SC], ["LOGO_W", T.LOGO_W], ["LOGO_H", T.LOGO_H]].forEach(function (k) {
    if (!Number.isInteger(k[1])) fail("emit", k[0] + " is not an integer: " + k[1]);
    h.push("#define TM_" + k[0] + " " + k[1]);
  });
  h.push("\n/* the copy, and HOW TO PLAY from manual() */");
  h.push("extern const char tm_id[], tm_title[], tm_tagline[], tm_blurb[], tm_theme[];");
  h.push("#define TM_MANUAL_N " + manual.length + "\nextern const char *const tm_manual[TM_MANUAL_N];");
  c.push(BANNER + "#include \"assets.h\"\n");
  c.push("const char tm_id[] = " + cstr(copy.id) + ";\nconst char tm_title[] = " + cstr(copy.title) + ";\nconst char tm_tagline[] = " + cstr(copy.tagline) + ";");
  c.push("const char tm_blurb[] = " + cstr(copy.blurb) + ";\nconst char tm_theme[] = " + cstr(copy.theme) + ";");
  c.push("const char *const tm_manual[TM_MANUAL_N] = {\n" + manual.map(function (l) { return "    " + cstr(l) + ","; }).join("\n") + "\n};\n");

  h.push("\n/* The palette: " + (PAL.n - 1) + " entries from 1, the cover's " + cover.length + " from " + COVER_BASE + ", 0 black and unused.");
  h.push("   TM_C_<key> is C.<key>; TM_RGB_<hex> is the entry holding that colour, for the literals in draw code. */");
  h.push("#define TM_PAL_N " + PAL.n + "\n#define TM_COVER_BASE " + COVER_BASE + "\n#define TM_COVER_N " + cover.length);
  h.push("extern const uint8_t tm_palette[" + SHELL_BASE + " * 3];");
  Object.keys(T.C).forEach(function (k) { h.push("#define TM_C_" + k + " " + idx(T.C[k])); });
  PAL.hex.forEach(function (hx, i) { if (hx && i) h.push("#define TM_RGB_" + hx.slice(1) + " " + i); });
  const rgb = [];
  PAL.hex.forEach(function (hx) { const v = hx ? parseInt(hx.slice(1), 16) : 0; rgb.push((v >> 16) & 255, (v >> 8) & 255, v & 255); });
  c.push("const uint8_t tm_palette[" + SHELL_BASE + " * 3] = {\n" + bytes(rgb.map(function (v) { return "0x" + v.toString(16).padStart(2, "0"); }), 24) + "\n};\n");
  flashBytes += rgb.length;

  h.push("\n/* The two translucent fills as remaps: index -> the entry for the fill over it.");
  h.push("   attract: " + PAL.veil.attract.src + " over the maze, seen over " + PAL.veil.attract.over + " colours;");
  h.push("   sheen: " + PAL.veil.sheen.src + " over the logotype, seen over " + PAL.veil.sheen.over + ". */");
  h.push("extern const uint8_t tm_veil_attract[256], tm_veil_sheen[256];");
  ["attract", "sheen"].forEach(function (k) { c.push("const uint8_t tm_veil_" + k + "[256] = {\n" + bytes(PAL.veil[k].table, 32) + "\n};\n"); flashBytes += 256; });

  h.push("\n/* MAZE_SRC, GHOST_DEFS (corner, releaseDots), DESK_PLAN, FRIGHT_SECS, BONUS_VALUE */");
  h.push("extern const char tm_maze_src[TM_ROWS][TM_COLS + 1];");
  c.push("const char tm_maze_src[TM_ROWS][TM_COLS + 1] = {\n" + T.MAZE_SRC.map(function (r) { return "    " + cstr(r) + ","; }).join("\n") + "\n};\n");
  h.push("extern const char tm_maze_b[TM_ROWS][TM_COLS + 1];");
  c.push("const char tm_maze_b[TM_ROWS][TM_COLS + 1] = {\n" + T.MAZE_B.map(function (r) { return "    " + cstr(r) + ","; }).join("\n") + "\n};\n");
  h.push("typedef struct { int8_t corner[2]; int16_t releaseDots; } tm_ghost_def_t;\nextern const tm_ghost_def_t tm_ghost_defs[4];");
  c.push("const tm_ghost_def_t tm_ghost_defs[4] = {\n" + T.GHOST_DEFS.map(function (d) { return "    { { " + d.corner[0] + ", " + d.corner[1] + " }, " + d.releaseDots + " },"; }).join("\n") + "\n};\n");
  [["desk_plan", T.DESK_PLAN], ["fright_secs", T.FRIGHT_SECS], ["bonus_value", T.BONUS_VALUE]].forEach(function (t) {
    t[1].forEach(function (v) { if (!Number.isInteger(v) || v > 2147483647) fail("emit", t[0] + " holds " + v); });
    h.push("#define TM_" + t[0].toUpperCase() + "_N " + t[1].length + "\nextern const int32_t tm_" + t[0] + "[" + t[1].length + "];");
    c.push("const int32_t tm_" + t[0] + "[" + t[1].length + "] = { " + t[1].join(", ") + " };");
  });

  h.push("\n/* Sprites, anchored where blit() puts them: (5, 6) for the people, the feet for the fall. */");
  h.push("extern const con_sprite_t tm_spr_pac[4][2];        /* pacSprite(dir, frame) */");
  h.push("extern const con_sprite_t tm_spr_ins[4][4][2];     /* insSprite(idx, dir, frame) */");
  h.push("extern const con_sprite_t tm_spr_fright[2][2];     /* frightSprite(flash, frame) */");
  h.push("extern const con_sprite_t tm_spr_case;             /* caseSprite() */");
  h.push("extern const con_sprite_t tm_spr_fall[5];          /* drawPacDown() at k = 0, 1/4, 1/2, 3/4, 1 */");
  h.push("extern const con_sprite_t tm_spr_logo;             /* buildLogo()'s logoCache */");
  h.push("extern const con_sprite_t tm_spr_envelope;         /* drawEnvelope(x, y), anchored on (x, y) */");
  h.push("typedef struct { uint8_t x, y, r; } tm_logo_px_t;  /* logoPixels */");
  h.push("#define TM_LOGO_PX_N " + T.logoPixels.length + "\nextern const tm_logo_px_t tm_logo_px[TM_LOGO_PX_N];");
  c.push("");
  const inits = [];
  SPR.pac.forEach(function (fr, d) { fr.forEach(function (g, f) { c.push(spriteData("PAC_" + d + "_" + f, g)); }); });
  inits.push("const con_sprite_t tm_spr_pac[4][2] = {\n" + SPR.pac.map(function (fr, d) { return "    { " + fr.map(function (g, f) { return spriteInit("PAC_" + d + "_" + f, g); }).join(", ") + " },"; }).join("\n") + "\n};");
  SPR.ins.forEach(function (per, i) { per.forEach(function (fr, d) { fr.forEach(function (g, f) { c.push(spriteData("INS_" + i + "_" + d + "_" + f, g)); }); }); });
  inits.push("const con_sprite_t tm_spr_ins[4][4][2] = {\n" + SPR.ins.map(function (per, i) {
    return "    {\n" + per.map(function (fr, d) { return "        { " + fr.map(function (g, f) { return spriteInit("INS_" + i + "_" + d + "_" + f, g); }).join(", ") + " },"; }).join("\n") + "\n    },";
  }).join("\n") + "\n};");
  SPR.fright.forEach(function (fr, fl) { fr.forEach(function (g, f) { c.push(spriteData("FRIGHT_" + fl + "_" + f, g)); }); });
  inits.push("const con_sprite_t tm_spr_fright[2][2] = {\n" + SPR.fright.map(function (fr, fl) { return "    { " + fr.map(function (g, f) { return spriteInit("FRIGHT_" + fl + "_" + f, g); }).join(", ") + " },"; }).join("\n") + "\n};");
  c.push(spriteData("CASE", SPR.case));
  inits.push("const con_sprite_t tm_spr_case = " + spriteInit("CASE", SPR.case) + ";");
  SPR.fall.forEach(function (g, k) { c.push(spriteData("FALL_" + k, g)); });
  inits.push("const con_sprite_t tm_spr_fall[5] = {\n" + SPR.fall.map(function (g, k) { return "    " + spriteInit("FALL_" + k, g) + ","; }).join("\n") + "\n};");
  c.push(spriteData("LOGO", SPR.logo));
  inits.push("const con_sprite_t tm_spr_logo = " + spriteInit("LOGO", SPR.logo) + ";");
  c.push(spriteData("ENVELOPE", SPR.envelope));
  inits.push("const con_sprite_t tm_spr_envelope = " + spriteInit("ENVELOPE", SPR.envelope) + ";");
  c.push(inits.join("\n") + "\n");
  c.push("const tm_logo_px_t tm_logo_px[TM_LOGO_PX_N] = {\n" + bytes(T.logoPixels.map(function (p) {
    if (p.x > 255 || p.y > 255 || p.r > 255) fail("emit", "a logo pixel past a byte");
    return "{" + p.x + "," + p.y + "," + p.r + "}";
  }), 10) + "\n};\n");
  flashBytes += T.logoPixels.length * 3;

  h.push("\n/* Snd's effects as chip rows; tm_sfx_waka[flip] */");
  h.push("typedef struct { const snd_row_t *rows; int n; } tm_sfx_t;");
  h.push("extern const tm_sfx_t tm_sfx_waka[2], tm_sfx_power, tm_sfx_eat, tm_sfx_bonus, tm_sfx_die, tm_sfx_clear, tm_sfx_start, tm_sfx_sting, tm_sfx_hunt, tm_sfx_filed;");
  c.push(sfxRows("WAKA_0", SFX.waka[0]) + sfxRows("WAKA_1", SFX.waka[1]));
  c.push("const tm_sfx_t tm_sfx_waka[2] = { { WAKA_0, " + SFX.waka[0].length + " }, { WAKA_1, " + SFX.waka[1].length + " } };");
  ["power", "eat", "bonus", "die", "clear", "start", "sting", "hunt", "filed"].forEach(function (k) {
    c.push(sfxRows(k.toUpperCase(), SFX[k]) + "const tm_sfx_t tm_sfx_" + k + " = { " + k.toUpperCase() + ", " + SFX[k].length + " };");
  });
  h.push("\n/* cover(): the entries it draws with */\nextern const uint8_t tm_cover_pal[TM_COVER_N];");
  c.push("const uint8_t tm_cover_pal[TM_COVER_N] = { " + cover.map(idx).join(", ") + " };");
  h.push("\n#endif");
  return { h: h.join("\n") + "\n", c: c.join("\n") + "\n" };
}

function main() {
  const log = [];
  const glyphs = checkFont();
  log.push("font: the cartridge's " + glyphs + " glyphs are the console's");
  sprites();
  const rec = record();
  const cover = coverColours();
  palette(rec, cover);
  log.push("palette: " + (PAL.n - 1) + " entries from 1, cover " + cover.length + " from " + COVER_BASE + "; veil over " + PAL.veil.attract.over + ", sheen over " + PAL.veil.sheen.over);
  log.push("sheen: float and integer tests agree on " + proveSheen() + " pixel and sweep pairs");
  sounds();
  Object.keys(SFX).forEach(function (k) { log.push("sound " + k + ": " + JSON.stringify(SFX[k])); });
  const theme = inst.audios.length === 1 ? inst.audios[0].src : null;
  if (!theme || theme.indexOf(inst.api.base) !== 0) fail("music", "expected one <audio> under " + inst.api.base);
  const copy = { id: def.id, title: def.title.toUpperCase(), tagline: def.tagline.toUpperCase(), blurb: def.blurb.toUpperCase(), theme: theme.slice(inst.api.base.length) };
  const manual = manualLines(def.manual());
  const out = emit(copy, manual, cover);
  log.push("flash: about " + flashBytes + " bytes of tables");
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "assets.h"), out.h);
  fs.writeFileSync(path.join(OUT, "assets.c"), out.c);
  fs.writeFileSync(LOG, log.join("\n") + "\n");
  console.log(log.join("\n"));
  console.log("build-shoebox: wrote firmware/cartridges/shoebox/assets.h and assets.c");
}

module.exports = { toneRows: toneRows, SFX_CH: SFX_CH, manualLines: manualLines };

if (require.main === module) {
  try { main(); } catch (e) {
    if (e instanceof BuildError) { console.error("build-shoebox: " + e.message); process.exit(1); }
    throw e;
  }
}
