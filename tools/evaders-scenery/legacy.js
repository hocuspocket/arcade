// The city as the cartridge used to paint it at run time, kept for the quarters
// whose new scenes are not built yet.
//
// Until 2026-11-14 games/paper-storm/game.js painted its backdrop itself, one 48 row
// band at a time, from the rectangles and specks below. The rework moves the backdrop
// into the build: tools/build-paper-storm.js renders every band of a quarter, packs it
// and writes it into the quarter's bank, and the cartridge only unpacks. This file is
// that old painter, moved here unchanged so a quarter looks exactly as it did until its
// scene under tools/evaders-scenery/ replaces it. It is the cartridge's code: integer
// maths on the shim's fixed point and the shim's generator, so the bands it makes are
// the ones the cartridge made, byte for byte. Delete a painter when its quarter has a
// new scene, and this file with the last of them.
"use strict";

const BG_W = 320, BAND_H = 48, BG_SEED = 20260131;

/* fx and rng are the shim's (HOCUS.emu), SC the scenery slots by name. Returns
   band(theme, b): the 15,360 bytes of world band b of that theme. */
module.exports = function legacyPainter(fx, rng, SC) {
  const BGD = new Uint8Array(BG_W * BAND_H);
  const bandSlot = 0;
  function put(x, y, c) { if (x >= 0 && x < BG_W && y >= 0 && y < BAND_H) BGD[(bandSlot + y) * BG_W + x] = c; }
  function fill(x0, y0, w, h, c) {
    let xa = x0 < 0 ? 0 : x0, xb = x0 + w > BG_W ? BG_W : x0 + w;
    let ya = y0 < 0 ? 0 : y0, yb = y0 + h > BAND_H ? BAND_H : y0 + h;
    for (let y = ya; y < yb; y++) { const row = (bandSlot + y) * BG_W; for (let x = xa; x < xb; x++) BGD[row + x] = c; }
  }
  function speck(x0, y0, w, h, c, per) { for (let i = 0; i < per; i++) put(x0 + rng.range(w), y0 + rng.range(h), c); }
  /* the dist a world band starts at: bands count downward from 0 as the drone climbs */
  function bandDist(b) { return -b * BAND_H; }
  function hashBand(b, salt) { let h = (b * 0x9E3779B1) ^ (salt * 0x85EBCA6B) ^ BG_SEED; h ^= h >>> 15; h = (h * 0x2C1B3C6D) | 0; h ^= h >>> 12; return h >>> 0; }
  const GLYPH = { H: ["101", "101", "111", "101", "101"], M: ["101", "111", "111", "101", "101"], R: ["110", "101", "110", "101", "101"], C: ["111", "100", "100", "100", "111"] };
  function bigText(text, x, y, sc, c) {
    for (let i = 0; i < text.length; i++) {
      const g = GLYPH[text.charAt(i)]; if (!g) continue;
      for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (g[r].charAt(k) === "1") fill(x + i * 4 * sc + k * sc, y + r * sc, sc, sc, c);
    }
  }

  /* integer square root, for the circles the landmarks need */
  function isqrt(n) { if (n <= 0) return 0; let lo = 0, hi = 256; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (m * m <= n) lo = m; else hi = m - 1; } return lo; }
  /* rows of the band that fall inside the dist range [d0, d1): the top row is furthest ahead */
  function rowsIn(d, d0, d1, x, w, c) { for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= d0 && rd < d1) fill(x, y, w, 1, c); } }
  /* a filled disc or a ring centred at x cx and dist cd */
  function disc(d, cx, cd, r, thick, c) {
    for (let y = 0; y < BAND_H; y++) {
      const dy = (d - y) - cd; if (dy < -r || dy > r) continue;
      const half = isqrt(r * r - dy * dy);
      const rin = r - thick, hin = (thick >= r || dy < -rin || dy > rin) ? -1 : isqrt(rin * rin - dy * dy);
      if (hin < 0) fill(cx - half, y, half * 2 + 1, 1, c);
      else { fill(cx - half, y, half - hin, 1, c); fill(cx + hin + 1, y, half - hin, 1, c); }
    }
  }
  /* ---- detail kit shared by the three location generators. Light comes from the top left,
          so shadows fall two pixels down and right; every block, tree, car and post casts one. ---- */
  function shade(x, y, w, h) { fill(x + 2, y + 2, w, h, SC.shadow); }
  function block(x, y, w, h, base, hi, lo) { shade(x, y, w, h); fill(x, y, w, h, base); fill(x, y, w, 1, hi); fill(x, y, 1, h, hi); fill(x + w - 1, y, 1, h, lo); fill(x, y + h - 1, w, 1, lo); }
  function tiles(x, y, w, h, c, step) { for (let yy = y + 2; yy < y + h - 1; yy += step) fill(x + 1, yy, w - 2, 1, c); }
  function ridge(x, y, w, h, c) { fill(x + (w >> 1), y + 1, 1, h - 2, c); }
  function windows(x, y, w, h, hsh, lit) { for (let yy = y + 3; yy < y + h - 3; yy += 6) for (let xx = x + 3; xx < x + w - 3; xx += 5) { const k = hsh ^ (xx * 31) ^ (yy * 17); if ((k & 15) === 5) continue; fill(xx, yy, 2, 2, (k & 7) === 0 ? lit : SC.glass); } }
  function roofPlant(x, y) { fill(x, y, 6, 4, SC.detail2); fill(x + 1, y + 1, 4, 2, SC.detail0); }
  function person(x, y, top) { fill(x, y, 2, 2, top); fill(x, y - 1, 2, 1, SC.detail3); put(x + 2, y + 1, SC.shadow); }
  function crowd(x, y, w, h, n, seed) { for (let i = 0; i < n; i++) { const k = hashBand(seed, i * 7 + x); person(x + (k % w), y + ((k >> 8) % h), [SC.accent1, SC.accent2, SC.accent3, SC.snow, SC.detail0, SC.special2][(k >> 16) % 6]); } }
  function car(x, y, col) { shade(x, y, 5, 8); fill(x, y, 5, 8, col); fill(x + 1, y + 2, 3, 1, SC.glass); fill(x + 1, y + 5, 3, 1, SC.glass); }
  function taxi(x, y) { car(x, y, SC.detail0); put(x + 2, y + 3, SC.accent3); }
  function bus(x, y) {
    shade(x, y, 8, 18); fill(x, y, 8, 18, SC.accent1); fill(x + 1, y + 1, 6, 16, SC.accent1); fill(x + 2, y, 4, 18, SC.blockAHi);
    for (let yy = y + 2; yy < y + 16; yy += 3) { put(x, yy, SC.glass); put(x + 7, yy, SC.glass); }
    fill(x + 2, y + 1, 4, 2, SC.glass); fill(x + 2, y + 15, 4, 2, SC.glass);
  }
  function lamp(x, y) { put(x, y, SC.detail2); put(x, y - 1, SC.lightWarm); put(x + 1, y + 1, SC.shadow); }
  function zebra(x, y, w, h) { for (let xx = x; xx < x + w; xx += 4) fill(xx, y, 2, h, SC.laneLine); }
  function roundTree(x, y, r) {
    for (let dy = -r; dy <= r; dy++) { const hw = isqrt(r * r - dy * dy); fill(x - hw + 2, y + dy + 2, hw * 2 + 1, 1, SC.treeShadow); }
    for (let dy = -r; dy <= r; dy++) { const hw = isqrt(r * r - dy * dy); fill(x - hw, y + dy, hw * 2 + 1, 1, dy < 0 ? SC.tree : SC.treeLo); }
    for (let dy = -r + 1; dy < 0; dy++) { const hw = isqrt(r * r - dy * dy) - 1; if (hw > 0) fill(x - hw, y + dy, hw, 1, SC.treeHi); }
  }
  function hedge(x, y, w, h) { fill(x, y, w, h, SC.treeLo); speck(x, y, w, h, SC.tree, (w * h) >> 3); }
  function paving(x, y, w, h, c, line) { fill(x, y, w, h, c); for (let xx = x + 4; xx < x + w; xx += 8) fill(xx, y, 1, h, line); for (let yy = y + ((y & 7) === 0 ? 0 : 8 - (y & 7)); yy < y + h; yy += 8) fill(x, yy, w, 1, line); }
  function road(x, w, dashes, lanes) {
    fill(x, 0, w, BAND_H, SC.lane); fill(x - 1, 0, 1, BAND_H, SC.kerb); fill(x + w, 0, 1, BAND_H, SC.kerb);
    if (dashes) for (let y = 0; y < BAND_H; y += 12) fill(x + (w >> 1) - 1, y, 2, 6, SC.laneLine);
    if (lanes) { for (let y = 3; y < BAND_H; y += 8) { fill(x + (w >> 2), y, 1, 4, SC.laneLo); fill(x + w - (w >> 2), y, 1, 4, SC.laneLo); } }
  }
  function waves(x0, w, d, c) {
    for (let y = 0; y < BAND_H; y++) {
      const rd = d - y;
      if ((rd % 18) !== 0) continue;
      for (let x = x0 + 2; x < x0 + w - 2; x += 2) { const yy = y + ((3 * fx.sin(((x * 6) + rd) & 255)) >> 8); if (((x + rd) & 15) < 10) put(x, yy, c); }
    }
  }
  function wake(x, y, len, dir) { for (let i = 1; i <= len; i++) { if ((i & 1) === 0) continue; put(x - dir * i, y + (i >> 2), SC.water3); put(x - dir * i, y - (i >> 2), SC.water3); } }
  function swan(x, y) { put(x, y, SC.accent0); put(x + 1, y, SC.accent0); put(x + 2, y - 1, SC.accent0); put(x + 3, y - 1, SC.accent3); }
  function flag(x, y) { put(x, y, SC.detail2); put(x, y - 1, SC.detail2); put(x, y - 2, SC.detail2); fill(x + 1, y - 3, 4, 3, SC.accent2); fill(x + 1, y - 2, 4, 1, SC.accent1); put(x + 3, y - 3, SC.accent1); put(x + 3, y - 1, SC.accent1); put(x + 2, y - 3, SC.snow); put(x + 4, y - 1, SC.snow); }
  function stringLights(x0, x1, y, d) { for (let x = x0; x <= x1; x += 3) { const yy = y + ((2 * fx.sin(((x * 10) + d) & 255)) >> 8); put(x, yy, ((x + d) & 3) ? SC.lightWarm : SC.light); } }
  function deckchair(x, y, c) { fill(x, y, 3, 4, c); put(x + 1, y + 1, SC.snow); put(x + 1, y + 3, SC.snow); }
  function statue(x, y) { shade(x, y, 4, 4); fill(x, y, 4, 4, SC.snowShade); fill(x + 1, y + 1, 2, 2, SC.detail0); }
  function pinnacles(x, y, w, step, c) { for (let xx = x; xx < x + w; xx += step) { put(xx, y, c); put(xx, y - 1, c); } }
  /* an oblique facade: the roof rectangle with a strip of front wall below it showing floors of windows */
  function facade(x, y, w, roofH, wallH, roof, roofHi, wall, wallLo, hsh) {
    block(x, y, w, roofH, roof, roofHi, SC.blockBLo);
    fill(x, y + roofH, w, wallH, wall); fill(x, y + roofH + wallH - 1, w, 1, wallLo); fill(x + w - 1, y + roofH, 1, wallH, wallLo);
    for (let yy = y + roofH + 2; yy < y + roofH + wallH - 1; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 4) { const k = hsh ^ (xx * 13) ^ (yy * 7); fill(xx, yy, 2, 2, (k & 7) === 0 ? SC.glassLit : SC.glass); }
  }

  /* Q1: central London. Whitehall and Westminster, the Thames and the Eye, Trafalgar Square,
     Regent Street's curve, Hyde Park and the Serpentine, then the Mall to Buckingham Palace where
     the zeppelin waits. Districts by dist; landmarks are drawn in the rows their dist covers and
     tall ones are drawn oblique, roof at the far end and the facade below it, so they read. */
  function paintLondon(b) {
    const d = bandDist(b), h = hashBand(b, 1);
    const stone = SC.blockC, stoneHi = SC.blockCHi, stoneLo = SC.blockCLo;
    if (d < 960) {
      /* Whitehall: pavements, a four lane road, buses, cabs and cars, lamps, crowds, ministries */
      paving(0, 0, 120, BAND_H, SC.snowShade, SC.snowLo); paving(200, 0, 120, BAND_H, SC.snowShade, SC.snowLo);
      road(120, 80, true, true);
      for (let y = 6; y < BAND_H; y += 16) { lamp(117, y + (b & 3)); lamp(202, y + 8 - (b & 3)); }
      if ((h & 3) === 0) bus(124, 4 + (h & 15)); if ((h & 3) === 2) bus(188, 20 + ((h >> 4) & 7));
      if ((h & 7) === 5) taxi(148, 30); if ((h & 7) === 1) taxi(168, 8); if ((h & 7) === 3) car(134, 26, SC.accent2); if ((h & 7) === 6) car(180, 14, SC.snow);
      crowd(104, 4, 14, 40, 3, b * 3 + 1); crowd(202, 4, 14, 40, 3, b * 3 + 2);
      for (let side = 0; side < 2; side++) {
        const x0 = side ? 216 : 6, w = 98, hs = hashBand(b, 40 + side);
        if ((hs & 3) === 0) { fill(x0, 0, w, BAND_H, SC.ground0); speck(x0, 0, w, BAND_H, SC.ground1, 40); roundTree(x0 + 30, 22, 8); roundTree(x0 + 68, 18, 7); hedge(x0, 44, w, 3); }
        else { const brick = (hs & 4) !== 0; block(x0, 2, w, BAND_H - 4, brick ? SC.blockA : stone, brick ? SC.blockAHi : stoneHi, brick ? SC.blockALo : stoneLo); tiles(x0, 2, w, BAND_H - 4, brick ? SC.blockALo : SC.blockB, 6); windows(x0, 2, w, BAND_H - 4, hs, SC.glassLit); roofPlant(x0 + 40 + (hs & 15), 20); if (hs & 8) fill(x0 + 10, 10, 20, 12, SC.ground0); }
        roundTree(side ? 208 : 112, 10 + ((hs >> 3) & 15), 4);
      }
      if (d >= 120 && d < 200) { rowsIn(d, 120, 200, 156, 8, SC.snowShade); rowsIn(d, 124, 196, 158, 4, SC.snow); rowsIn(d, 150, 156, 158, 4, SC.accent1); rowsIn(d, 190, 200, 152, 16, SC.snowLo); rowsIn(d, 100, 120, 156, 8, SC.snowLo); }   // the Cenotaph
      if (d >= 300 && d < 400) {
        rowsIn(d, 300, 400, 216, 98, stone); rowsIn(d, 302, 398, 220, 90, stoneHi); rowsIn(d, 330, 370, 244, 42, SC.blockB); rowsIn(d, 340, 360, 258, 14, SC.detail0);   // Horse Guards and its arch
        rowsIn(d, 380, 400, 200, 16, SC.snowShade); rowsIn(d, 384, 396, 204, 2, SC.detail1); rowsIn(d, 384, 396, 210, 2, SC.detail1); rowsIn(d, 386, 390, 204, 2, SC.accent1); rowsIn(d, 386, 390, 210, 2, SC.accent1);   // the mounted sentries
      }
      if (d >= 420 && d < 470) { rowsIn(d, 420, 470, 100, 20, SC.snowShade); rowsIn(d, 430, 460, 100, 2, SC.detail0); rowsIn(d, 430, 460, 106, 2, SC.detail0); rowsIn(d, 430, 460, 112, 2, SC.detail0); rowsIn(d, 440, 446, 96, 4, SC.detail0); rowsIn(d, 440, 446, 114, 4, SC.detail0); }   // the Downing Street gates
      if (d >= 480 && d < 560) { rowsIn(d, 480, 560, 6, 98, SC.ground0); for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 490 && rd < 550 && ((rd - 490) % 20) === 0) { statue(20, y); statue(60, y); statue(90, y); } } }   // Parliament Square
      if (d >= 560 && d < 820) {
        /* the Palace of Westminster, oblique: the long facade with pinnacles, Elizabeth Tower near, Victoria Tower far */
        rowsIn(d, 560, 800, 216, 100, SC.blockB); rowsIn(d, 562, 798, 218, 96, SC.blockBHi); rowsIn(d, 566, 794, 222, 88, stone);
        for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 566 && rd < 794) { if (((rd - 566) % 12) === 0) { pinnacles(222, y, 88, 8, SC.detail3); } if (((rd - 566) % 6) === 3) for (let x = 226; x < 306; x += 5) fill(x, y, 2, 1, SC.glass); } }
        rowsIn(d, 556, 644, 288, 20, stone); rowsIn(d, 558, 642, 290, 16, stoneHi); rowsIn(d, 556, 644, 288, 1, SC.blockBLo); rowsIn(d, 556, 644, 307, 1, SC.blockBLo); rowsIn(d, 636, 644, 288, 20, SC.blockBLo);   // Elizabeth Tower body
        for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 560 && rd < 596 && ((rd - 560) % 6) === 0) { fill(292, y, 2, 1, SC.glass); fill(302, y, 2, 1, SC.glass); } }
        disc(d, 298, 618, 8, 8, SC.accent3); disc(d, 298, 618, 8, 1, SC.detail0); disc(d, 298, 618, 6, 1, SC.snow); rowsIn(d, 617, 620, 298, 5, SC.detail0); rowsIn(d, 612, 618, 298, 1, SC.detail0); disc(d, 298, 618, 1, 1, SC.detail0);   // the clock
        rowsIn(d, 644, 660, 289, 18, SC.blockB); rowsIn(d, 660, 700, 294, 8, SC.blockBLo); rowsIn(d, 700, 724, 297, 2, SC.detail0); rowsIn(d, 724, 730, 296, 4, SC.accent3); pinnacles(289, 0, 18, 4, SC.detail3);   // the spire and gilt tip
        rowsIn(d, 560, 830, 284, 8, SC.shadow);
        rowsIn(d, 760, 820, 216, 20, stone); rowsIn(d, 762, 818, 218, 16, stoneHi); rowsIn(d, 816, 820, 216, 20, SC.blockBLo); pinnacles(216, 0, 20, 6, SC.detail3);   // Victoria Tower
        /* the Abbey: two west towers and the nave with its lead roof, buttresses ticking down the sides */
        rowsIn(d, 600, 760, 20, 60, SC.blockB); rowsIn(d, 602, 758, 24, 52, SC.blockBHi); ridge(24, 0, 52, BAND_H, SC.blockBLo);
        rowsIn(d, 640, 700, 6, 90, SC.blockB); rowsIn(d, 644, 696, 10, 82, SC.blockBHi);
        for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 604 && rd < 756 && ((rd - 604) % 8) === 0) { fill(18, y, 2, 1, stone); fill(76, y, 2, 1, stone); } }
        rowsIn(d, 740, 790, 22, 14, stone); rowsIn(d, 740, 790, 60, 14, stone); rowsIn(d, 742, 788, 24, 10, stoneHi); rowsIn(d, 742, 788, 62, 10, stoneHi); pinnacles(22, 0, 14, 4, SC.detail3); pinnacles(60, 0, 14, 4, SC.detail3);
        disc(d, 48, 770, 4, 4, SC.accent2); disc(d, 48, 770, 4, 1, stone);
      }
      if (d >= 860 && d < 940) { rowsIn(d, 860, 940, 0, 120, SC.ground0); rowsIn(d, 870, 930, 30, 60, SC.water1); rowsIn(d, 880, 920, 40, 40, SC.water2); speck(30, 0, 60, BAND_H, SC.water3, 6); roundTree(16, 20, 6); roundTree(104, 30, 6); }   // Victoria Tower Gardens
    } else if (d < 1440) {
      /* the Thames: waves and wakes, Westminster Bridge along the flight with its green railings and lamps, the Eye as a wheel with spokes and pods */
      for (let y = 0; y < BAND_H; y++) fill(0, y, BG_W, 1, ((y + b * 3) % 3) === 0 ? SC.water0 : (((y + b * 3) % 3) === 1 ? SC.water1 : SC.water2));
      waves(0, BG_W, d, SC.water3);
      rowsIn(d, 960, 1000, 0, BG_W, SC.edge); rowsIn(d, 1400, 1440, 0, BG_W, SC.edge); rowsIn(d, 996, 1000, 0, BG_W, SC.edgeHi); rowsIn(d, 1400, 1404, 0, BG_W, SC.edgeHi);
      for (let y = 0; y < BAND_H; y++) { const rd = d - y; if ((rd >= 960 && rd < 1000 || rd >= 1400 && rd < 1440) && (rd % 24) === 0) for (let x = 8; x < BG_W; x += 40) lamp(x, y); }
      paving(126, 0, 10, BAND_H, SC.snowShade, SC.snowLo); paving(184, 0, 10, BAND_H, SC.snowShade, SC.snowLo);
      road(136, 48, true, true); fill(124, 0, 2, BAND_H, SC.accent2); fill(194, 0, 2, BAND_H, SC.accent2);
      for (let y = 4; y < BAND_H; y += 12) { put(123, y, SC.detail3); put(196, y, SC.detail3); if ((y & 8) === 0) { lamp(125, y); lamp(195, y); } }
      crowd(127, 4, 8, 40, 2, b * 5 + 1); crowd(185, 4, 8, 40, 2, b * 5 + 2);
      if ((h & 3) === 1) bus(140, 14); if ((h & 3) === 3) bus(172, 6); if ((h & 7) === 2) taxi(150, 30); if ((h & 7) === 4) car(166, 20, SC.accent1);
      /* the Eye */
      rowsIn(d, 1100, 1180, 270, 6, SC.edgeHi); rowsIn(d, 1100, 1180, 300, 6, SC.edgeHi);   // the A frame legs
      for (let k = 0; k < 16; k++) { const a = k << 4; const ex = 258 + ((50 * fx.cos(a)) >> 8), ed = 1180 + ((50 * fx.sin(a)) >> 8); for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd < 1128 || rd > 1232) continue; const t = fx.div(rd - 1180, 50); const sx = 258 + (((ex - 258) * fx.abs(t)) >> 8); if (fx.abs(t) < 256 && ((rd - ed) * (rd - 1180) >= 0)) put(sx, y, SC.edgeHi); } }
      disc(d, 258, 1180, 52, 4, SC.accent0); disc(d, 258, 1180, 44, 1, SC.edgeHi); disc(d, 258, 1180, 5, 5, SC.detail0); disc(d, 258, 1180, 2, 2, SC.edgeHi);
      for (let k = 0; k < 16; k++) { const a = k << 4; disc(d, 258 + ((52 * fx.cos(a)) >> 8), 1180 + ((52 * fx.sin(a)) >> 8), 3, 3, SC.glass); disc(d, 258 + ((52 * fx.cos(a)) >> 8), 1180 + ((52 * fx.sin(a)) >> 8), 1, 1, SC.snow); }
      rowsIn(d, 1240, 1400, 226, 80, stone); rowsIn(d, 1242, 1398, 230, 72, stoneHi); for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 1246 && rd < 1396 && (rd & 7) === 0) for (let x = 234; x < 298; x += 6) fill(x, y, 2, 1, SC.glass); }   // County Hall
      if (d >= 1060 && d < 1130) { rowsIn(d, 1080, 1120, 24, 22, SC.accent0); rowsIn(d, 1086, 1114, 28, 14, SC.detail2); rowsIn(d, 1090, 1110, 30, 10, SC.glass); rowsIn(d, 1118, 1124, 30, 8, SC.accent0); for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 1122 && rd < 1130) wake(24, y, 6, -1); } }
      if (d >= 1300 && d < 1360) { rowsIn(d, 1300, 1340, 60, 26, SC.accent0); rowsIn(d, 1306, 1334, 64, 18, SC.detail2); rowsIn(d, 1310, 1330, 66, 14, SC.glass); rowsIn(d, 1338, 1346, 66, 12, SC.accent0); }
      if ((h & 7) === 6) { fill(200 + (h & 31), 20, 14, 5, SC.detail1); fill(202 + (h & 31), 21, 10, 3, SC.detail0); }   // a barge
    } else if (d < 1920) {
      /* Trafalgar Square: paving, the column oblique with Nelson on top, four lions, fountains with spray, the Gallery's portico and dome, St Martin's spire, Admiralty Arch */
      paving(0, 0, BG_W, BAND_H, SC.snowShade, SC.snowLo);
      road(0, 24, false, false); road(296, 24, false, false);
      rowsIn(d, 1440, 1480, 0, BG_W, SC.lane); rowsIn(d, 1880, 1920, 0, BG_W, SC.lane);
      for (let y = 0; y < BAND_H; y++) { const rd = d - y; if ((rd >= 1440 && rd < 1480 || rd >= 1880 && rd < 1920) && (rd & 15) === 8) zebra(60, y, 200, 1); }
      rowsIn(d, 1500, 1840, 72, 176, SC.snowLo); rowsIn(d, 1500, 1840, 72, 2, SC.edgeHi); rowsIn(d, 1500, 1840, 246, 2, SC.edgeHi);
      disc(d, 120, 1660, 15, 15, SC.water1); disc(d, 120, 1660, 15, 2, SC.snow); disc(d, 120, 1660, 6, 6, SC.water2); disc(d, 120, 1660, 2, 2, SC.snow);
      disc(d, 200, 1660, 15, 15, SC.water1); disc(d, 200, 1660, 15, 2, SC.snow); disc(d, 200, 1660, 6, 6, SC.water2); disc(d, 200, 1660, 2, 2, SC.snow);
      for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 1645 && rd < 1675) { for (let k = 0; k < 4; k++) { const sk = hashBand(rd, k + 3); put(120 + ((sk >> 3) % 11) - 5, y, SC.water3); put(200 + ((sk >> 8) % 11) - 5, y, SC.water3); } } }
      /* Nelson's Column, oblique: the plinth, the fluted shaft rising up the screen, the capital and the admiral */
      rowsIn(d, 1560, 1576, 150, 20, SC.blockB); rowsIn(d, 1562, 1574, 152, 16, SC.blockBHi);
      rowsIn(d, 1576, 1720, 156, 8, SC.blockB); rowsIn(d, 1576, 1720, 157, 2, SC.blockBHi); rowsIn(d, 1576, 1720, 162, 1, SC.blockBLo);
      rowsIn(d, 1720, 1728, 154, 12, SC.blockBHi); rowsIn(d, 1728, 1740, 158, 4, SC.detail0); rowsIn(d, 1740, 1744, 159, 2, SC.detail0);
      rowsIn(d, 1556, 1580, 172, 10, SC.shadow);
      [[136, 1552], [176, 1552], [136, 1584], [176, 1584]].forEach(function (p) { rowsIn(d, p[1], p[1] + 8, p[0], 9, SC.detail0); rowsIn(d, p[1] + 2, p[1] + 6, p[0] + 1, 7, SC.detail1); rowsIn(d, p[1] + 3, p[1] + 5, p[0] + 3, 3, SC.detail0); });
      crowd(80, 4, 160, 40, 6, b * 7 + 3);
      for (let k = 0; k < 5; k++) { const pk = hashBand(b, 90 + k); put(80 + ((pk >> 3) % 160), (pk >> 12) % 44, SC.blockB); }   // pigeons
      if (d >= 1760 && d < 1880) {
        facade(56, 0, 208, 0, 0, stone, stoneHi, stone, stoneLo, h);
        rowsIn(d, 1790, 1880, 56, 208, stone); rowsIn(d, 1792, 1878, 60, 200, stoneHi); rowsIn(d, 1760, 1790, 56, 208, stone); rowsIn(d, 1760, 1790, 56, 208, stoneLo);
        for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 1762 && rd < 1788) { for (let x = 62; x < 258; x += 6) fill(x, y, 2, 1, (x > 130 && x < 190) ? SC.snow : SC.glass); } if (rd >= 1794 && rd < 1876 && (rd & 7) === 2) for (let x = 64; x < 256; x += 7) fill(x, y, 2, 2, SC.glass); }
        disc(d, 160, 1836, 18, 18, SC.blockB); disc(d, 160, 1836, 12, 12, SC.blockBHi); disc(d, 160, 1836, 3, 3, SC.detail3);
      }
      if (d >= 1700 && d < 1800) { rowsIn(d, 1700, 1760, 268, 28, stone); rowsIn(d, 1702, 1758, 270, 24, stoneHi); rowsIn(d, 1760, 1800, 278, 8, SC.blockB); rowsIn(d, 1796, 1800, 281, 2, SC.accent3); }   // St Martin in the Fields
      if (d >= 1450 && d < 1500) { rowsIn(d, 1450, 1500, 100, 120, stone); rowsIn(d, 1460, 1490, 130, 20, SC.detail0); rowsIn(d, 1460, 1490, 170, 20, SC.detail0); rowsIn(d, 1452, 1498, 102, 116, stoneHi); rowsIn(d, 1470, 1480, 150, 20, SC.detail0); }   // Admiralty Arch
      for (let x = 30; x < 290; x += 52) { if (x > 60 && x < 260) continue; roundTree(x, 24, 5); }
    } else if (d < 3360) {
      /* Regent Street: the Quadrant's curve, portland stone shops with lit windows and awnings, the lights strung across, buses, cabs, crowds, Oxford Circus */
      const cx = 160 + ((34 * fx.sin(((d - 1920) * 45) >> 8)) >> 8);
      paving(0, 0, BG_W, BAND_H, SC.snowShade, SC.snowLo);
      for (let y = 0; y < BAND_H; y++) { const rd = d - y, c = 160 + ((34 * fx.sin(((rd - 1920) * 45) >> 8)) >> 8); fill(c - 46, y, 92, 1, SC.lane); put(c - 47, y, SC.kerb); put(c + 46, y, SC.kerb); if ((rd % 12) < 6) fill(c - 1, y, 2, 1, SC.laneLine); if ((rd % 8) < 4) { put(c - 23, y, SC.laneLo); put(c + 23, y, SC.laneLo); } }
      if ((h & 3) === 0) bus(cx - 40, 6 + (h & 15)); if ((h & 3) === 1) bus(cx + 30, 18 + ((h >> 4) & 7)); if ((h & 7) === 6) taxi(cx - 12, 12); if ((h & 7) === 3) car(cx + 12, 30, SC.accent2); if ((h & 7) === 7) car(cx - 30, 34, SC.snow);
      for (let side = 0; side < 2; side++) {
        const hs = hashBand(b, 50 + side);
        for (let seg = 0; seg < 4; seg++) {
          const k = hashBand(b, seg * 5 + side * 3), y0 = 2 + seg * 12, w0 = 26 + (k & 15);
          const x = side ? cx + 50 : cx - 50 - w0;
          const brick = (k & 4) !== 0;
          block(x, y0, w0, 11, brick ? SC.blockA : stone, brick ? SC.blockAHi : stoneHi, brick ? SC.blockALo : stoneLo);
          fill(side ? x : x + w0 - 3, y0 + 2, 3, 7, SC.glassLit); fill(side ? x + 3 : x + w0 - 5, y0 + 3, 2, 5, (k & 2) ? SC.accent1 : SC.accent2);
          for (let xx = x + 6; xx < x + w0 - 6; xx += 5) fill(xx, y0 + 4, 2, 2, (k & 8) ? SC.glassLit : SC.glass);
          if ((k & 15) === 9) flag(side ? x + w0 - 2 : x + 1, y0 + 6);
        }
        crowd(side ? cx + 46 : cx - 50, 2, 6, 44, 4, b * 11 + side);
        if ((hs & 7) === 2) { fill(side ? cx + 48 : cx - 51, 20, 3, 6, SC.special0); put(side ? cx + 49 : cx - 50, 21, SC.glass); }
        for (let y = 8; y < BAND_H; y += 16) lamp(side ? cx + 47 : cx - 48, y + (b & 3));
      }
      for (let y = 0; y < BAND_H; y++) { const rd = d - y; if ((rd % 24) === 0) { const c = 160 + ((34 * fx.sin(((rd - 1920) * 45) >> 8)) >> 8); stringLights(c - 46, c + 46, y, rd); } }
      if (d >= 2600 && d < 2680) {
        rowsIn(d, 2600, 2680, 0, BG_W, SC.lane); for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 2604 && rd < 2676 && (rd & 7) < 4) { zebra(cx - 46, y, 92, 1); } }
        for (let y = 0; y < BAND_H; y++) { const rd = d - y; if ((rd >= 2604 && rd < 2612) || (rd >= 2668 && rd < 2676)) { for (let x = 0; x < BG_W; x += 8) fill(x + (rd & 4), y, 4, 1, SC.laneLine); } }
        [[cx - 62, 2596], [cx + 56, 2596], [cx - 62, 2684], [cx + 56, 2684]].forEach(function (p) { disc(d, p[0], p[1], 5, 5, SC.accent1); disc(d, p[0], p[1], 3, 3, SC.snow); rowsIn(d, p[1] - 1, p[1] + 2, p[0] - 5, 11, SC.accent2); });   // the roundels
      }
    } else if (d < 4320) {
      /* Hyde Park: grass, paths with walkers and joggers, Rotten Row, deck chairs, tree clumps, the Serpentine with pedalos and swans, the bandstand, the Italian Gardens */
      fill(0, 0, BG_W, BAND_H, SC.ground0); speck(0, 0, BG_W, BAND_H, SC.ground1, 140); speck(0, 0, BG_W, BAND_H, SC.ground3, 50);
      fill(300, 0, 16, BAND_H, SC.edge); speck(300, 0, 16, BAND_H, SC.edgeHi, 20);   // Rotten Row
      for (let y = 0; y < BAND_H; y++) { const rd = d - y; const px = 64 + ((40 * fx.sin((rd >> 2) & 255)) >> 8); fill(px, y, 5, 1, SC.snowShade); const qx = 236 + ((30 * fx.cos((rd >> 1) & 255)) >> 8); fill(qx, y, 4, 1, SC.snowShade); if ((rd % 40) === 0) { person(px + 1, y, SC.accent2); person(qx + 1, y, SC.accent1); } }
      for (let k = 0; k < 6; k++) { const tk = hashBand(b, 60 + k); roundTree(16 + ((tk >> 3) % 280), 6 + ((tk >> 11) % 36), 4 + (tk & 3)); }
      if ((h & 3) === 0) for (let k = 0; k < 4; k++) deckchair(20 + (h & 63) + k * 5, 30 + (k & 1), (k & 1) ? SC.accent1 : SC.accent2);
      if ((h & 7) === 5) { fill(140 + (h & 63), 12, 4, 4, SC.detail1); person(141 + (h & 63), 11, SC.accent3); }
      if (d >= 3600 && d < 3960) {
        for (let y = 0; y < BAND_H; y++) {
          const rd = d - y; if (rd < 3600 || rd >= 3960) continue;
          const cx = 160 + ((30 * fx.sin(((rd - 3600) * 3) & 255)) >> 8), hw = 40 + ((24 * fx.sin(((rd - 3600) >> 1) & 255)) >> 8);
          fill(cx - hw - 3, y, hw * 2 + 6, 1, SC.edge); fill(cx - hw, y, hw * 2, 1, ((y + b) & 1) ? SC.water1 : SC.water2);
          if ((rd % 30) === 0) { person(cx - hw - 6, y, SC.snow); person(cx + hw + 4, y, SC.accent3); }
        }
        waves(100, 120, d, SC.water3);
        if ((h & 3) === 0) { const bx = 140 + (h & 31); fill(bx, 20, 7, 4, SC.accent2); fill(bx + 1, 21, 5, 2, SC.accent0); person(bx + 2, 20, SC.accent3); wake(bx, 22, 6, 1); }
        if ((h & 3) === 2) swan(150 + (h & 31), 30);
      }
      if (d >= 4020 && d < 4060) { disc(d, 60, 4040, 14, 14, SC.blockBLo); disc(d, 60, 4040, 12, 12, SC.accent2); disc(d, 60, 4040, 6, 6, SC.snowShade); disc(d, 60, 4040, 2, 2, SC.detail0); }   // the bandstand
      if (d >= 4200 && d < 4300) { rowsIn(d, 4200, 4300, 100, 120, SC.snowShade); for (let k = 0; k < 4; k++) disc(d, 124 + (k & 1) * 72, 4225 + (k >> 1) * 50, 12, 12, SC.water2); for (let k = 0; k < 4; k++) disc(d, 124 + (k & 1) * 72, 4225 + (k >> 1) * 50, 12, 2, SC.snow); }   // the Italian Gardens
      speck(0, 0, BG_W, BAND_H, SC.special2, 8);
    } else {
      /* the Mall in red tarmac between plane trees, lamps and flags, St James's Park lake, the Victoria Memorial, then the Palace oblique with its gates and guards */
      fill(0, 0, BG_W, BAND_H, SC.ground0); speck(0, 0, BG_W, BAND_H, SC.ground1, 80);
      fill(128, 0, 64, BAND_H, SC.special0); fill(127, 0, 1, BAND_H, SC.kerb); fill(192, 0, 1, BAND_H, SC.kerb); paving(112, 0, 15, BAND_H, SC.snowShade, SC.snowLo); paving(193, 0, 15, BAND_H, SC.snowShade, SC.snowLo);
      for (let y = 4; y < BAND_H; y += 16) { roundTree(104, y + ((b * 5) & 7), 5); roundTree(216, y + ((b * 3) & 7), 5); flag(118, y + 6); flag(200, y + 14); lamp(114, y + 10); lamp(204, y + 2); }
      crowd(113, 4, 12, 40, 2, b * 13); crowd(194, 4, 12, 40, 2, b * 13 + 5);
      if (d >= 4400 && d < 4560) { rowsIn(d, 4400, 4560, 0, 100, SC.water1); rowsIn(d, 4410, 4550, 4, 90, SC.water2); waves(0, 100, d, SC.water3); if ((h & 3) === 0) swan(30 + (h & 31), 20); roundTree(90, 12, 5); }   // St James's Park lake
      if (d >= 4520 && d < 4620) { disc(d, 160, 4570, 36, 36, SC.snowShade); disc(d, 160, 4570, 30, 2, SC.snow); disc(d, 160, 4570, 24, 24, SC.water1); disc(d, 160, 4570, 16, 16, SC.snow); disc(d, 160, 4570, 8, 8, SC.snowLo); disc(d, 160, 4570, 4, 4, SC.accent3); rowsIn(d, 4570, 4590, 159, 3, SC.accent3); crowd(120, 4, 80, 40, 4, b * 17); }
      if (d >= 4640 && d < 4920) {
        rowsIn(d, 4640, 4700, 40, 240, SC.snowShade); speck(40, 0, 240, BAND_H, SC.snowLo, 40);
        rowsIn(d, 4636, 4642, 40, 240, SC.detail0); for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 4636 && rd < 4642) for (let x = 44; x < 280; x += 12) fill(x, y, 2, 1, SC.accent3); if (rd >= 4646 && rd < 4652 && (rd & 1)) for (let x = 60; x < 260; x += 24) { fill(x, y, 2, 2, SC.accent1); put(x, y - 1, SC.detail0); put(x + 1, y - 1, SC.detail0); } }   // gates and the guard
        rowsIn(d, 4700, 4860, 40, 240, stone); rowsIn(d, 4704, 4856, 44, 232, stoneHi); rowsIn(d, 4700, 4712, 40, 240, SC.blockB);
        for (let y = 0; y < BAND_H; y++) { const rd = d - y; if (rd >= 4716 && rd < 4856 && ((rd - 4716) % 10) < 3) for (let x = 48; x < 272; x += 8) fill(x, y, 3, 1, SC.glass); if (rd >= 4712 && rd < 4716) for (let x = 48; x < 272; x += 8) fill(x, y, 1, 1, stoneLo); }
        rowsIn(d, 4760, 4774, 150, 20, SC.accent1); rowsIn(d, 4756, 4760, 148, 24, SC.snow);   // the balcony
        rowsIn(d, 4860, 4880, 158, 2, SC.detail2); rowsIn(d, 4876, 4884, 160, 5, SC.accent1); rowsIn(d, 4878, 4882, 161, 3, SC.accent3);   // the standard
        rowsIn(d, 4860, 4920, 40, 240, SC.ground3); roundTree(60, 20, 6); roundTree(260, 24, 6);
      }
    }
  }

  /* Q2: the Thames from Kew to Kingston. The river meanders up the middle with towpaths and
     willows, wakes behind the boats, walkers and cyclists on the path; Kew's Palm House and
     Pagoda, Richmond Bridge and the hill, Petersham meadows and Ham House, Teddington Lock,
     then Kingston and its bridge where the helicopter waits. */
  function paintRoof(k) {
    /* the HMRC roof from above, six bands tall: k 0 is the far edge, 5 the near one */
    fill(0, 0, BG_W, BAND_H, SC.blockC); speck(0, 0, BG_W, BAND_H, SC.blockCHi, 50);
    fill(0, 0, 12, BAND_H, SC.special0); fill(308, 0, 12, BAND_H, SC.special0); fill(0, 0, 4, BAND_H, SC.snow); fill(316, 0, 4, BAND_H, SC.snow);
    if (k === 0) { fill(0, 0, BG_W, 12, SC.special0); fill(0, 0, BG_W, 4, SC.snow); }
    if (k === 5) { fill(0, BAND_H - 12, BG_W, 12, SC.special0); fill(0, BAND_H - 4, BG_W, 4, SC.snow); }
    if (k === 1 || k === 4) { for (let i = 0; i < 3; i++) { const ux = 40 + i * 96; fill(ux, 12, 32, 20, SC.detail1); fill(ux + 2, 14, 28, 16, SC.detail2); for (let g = 0; g < 28; g += 4) fill(ux + 2 + g, 14, 2, 16, SC.detail3); fill(ux, 12, 32, 2, SC.snow); } }
    if (k === 2 || k === 3) {
      const y0 = k === 2 ? 24 : -24;
      fill(112, y0, 96, 48, SC.accent2); fill(112, y0, 96, 2, SC.accent3); fill(112, y0 + 46, 96, 2, SC.accent3); fill(112, y0, 2, 48, SC.accent3); fill(206, y0, 2, 48, SC.accent3);
      bigText("HMRC", 128, y0 + 14, 4, SC.accent0); bigText("HMRC", 129, y0 + 15, 4, SC.accent1);
    }
    if (k === 3) { fill(260, 8, 3, 32, SC.special1); put(261, 6, SC.special2); }
    if (k === 4) { fill(20, 20, 10, 16, SC.detail0); fill(22, 22, 6, 12, SC.detail2); }
  }
  function paintSnow(b) {
    const d = bandDist(b);
    if (d >= 6312 && d < 6600) { paintRoof(5 - (fx.div(d - 6312, BAND_H) >> 8)); return; }
    if (d >= 6600) { paintRoof(0); fill(0, 0, BG_W, BAND_H, SC.ground3); speck(0, 0, BG_W, BAND_H, SC.snowShade, 60); return; }
    fill(0, 0, BG_W, BAND_H, SC.ground0); speck(0, 0, BG_W, BAND_H, SC.ground1, 50);
    for (let i = 0; i < 8; i++) { const y = rng.range(BAND_H), x = rng.range(BG_W), l = 6 + rng.range(14); fill(x, y, l, 1, SC.snowShade); }
    fill(128, 0, 64, BAND_H, SC.lane); fill(140, 0, 3, BAND_H, SC.laneLo); fill(177, 0, 3, BAND_H, SC.laneLo); fill(127, 0, 1, BAND_H, SC.kerb); fill(192, 0, 1, BAND_H, SC.kerb);
    for (let y = 2; y < BAND_H; y += 8) { put(120, y, SC.snowShade); put(122, y + 3, SC.snowShade); put(197, y + 1, SC.snowShade); put(199, y + 4, SC.snowShade); }
    for (let lane = 0; lane < 4; lane++) {
      const x0 = lane < 2 ? lane * 64 : 192 + (lane - 2) * 64, cl = 3 + ((lane * 5) & 3);
      const pos = ((-b + lane * 3) % cl + cl) % cl;
      if (pos === cl - 1) continue;
      const h = hashBand(b, lane + 77);
      fill(x0 + 4, 0, 56, BAND_H, SC.blockA); fill(x0 + 58, 0, 2, BAND_H, SC.shadow); fill(x0 + 4, 0, 2, BAND_H, SC.snow);
      if (pos === 0) { fill(x0 + 4, BAND_H - 3, 56, 3, SC.snow); }
      if (pos === cl - 2) fill(x0 + 4, 0, 56, 3, SC.snow);
      if ((h & 3) === 0) { fill(x0 + 20, 12, 18, 14, SC.detail1); fill(x0 + 20, 12, 18, 3, SC.snow); }
      for (let y = 6; y < BAND_H - 6; y += 8) for (let x = x0 + 10; x < x0 + 52; x += 8) { const k = hashBand(b, lane * 900 + y * 50 + x); if ((k & 7) === 0) { put(x, y, SC.glassLit); put(x + 1, y, SC.glassLit); } }
      if ((h >> 5) % 4 === 0) put(x0 + 30, 4, SC.lightRed);
    }
    if ((hashBand(b, 9) & 3) === 0) { fill(200, 30, 10, 10, SC.treeShadow); fill(198, 28, 10, 10, SC.tree); fill(199, 29, 8, 4, SC.treeHi); }
  }

  return function band(theme, b) {
    BGD.fill(0);
    rng.seed((hashBand(b, theme + 100) | 1) >>> 0);
    if (theme === 0) paintLondon(b); else if (theme === 1) throw new Error("legacy: the riverside is a scene now, tools/evaders-scenery/riverside.js"); else if (theme === 2) throw new Error("legacy: the coast is a scene now, tools/evaders-scenery/coast.js"); else paintSnow(b);
    return BGD.slice();
  };
};
