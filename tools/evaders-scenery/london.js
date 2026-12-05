// Q1, central London at dawn. The districts sit at the scroll distances the stage
// script's banners name (games/paper-storm/src/stages.js): Whitehall and Westminster
// to 960, the Thames to 1440, Trafalgar Square to 1920, Regent Street to 3360, Hyde
// Park to 4320, then the Mall to Buckingham Palace, where the zeppelin waits at 4800.
//
// The sun is low in the east, to the right of the flight, so every shadow is long and
// falls to the left and a little toward the viewer.
"use strict";

module.exports = {
  seed: 20260406,
  sun: { dx: -1.1, dy: 0.4 },
  paint: function (k, c) {
    const S = k.S, Y = c.Y, W = k.w;
    const h3 = function (a, b, s) { return Math.floor(k.rnd(a, b, 1000 + s) * 65536); };
    /* a rectangle of ground from distance d0 for len rows up the strip */
    function g(fn, x, d0, w, len, opt) { fn(x, Y(d0 + len - 1), w, len, opt); }
    function fill(x, d0, w, len, col) { k.rect(x, Y(d0 + len - 1), w, len, col); }
    /* a building whose south wall stands at distance d, running depth rows up the strip */
    function bld(x, d, w, depth, o) { return k.building(Object.assign({ x: x, y: Y(d), w: w, d: depth, seed: h3(x, d, 1) }, o || {})); }

    /* ---- a road running up the strip: kerbs, a centre line, lane dashes ---- */
    function road(x, w, d0, d1, o) {
      const q = o || {}, len = d1 - d0;
      g(k.tarmac, x, d0, w, len, { patch: true });
      fill(x - 1, d0, 1, len, k.lightRight ? S.pave0 : S.pave3); fill(x + w, d0, 1, len, k.lightRight ? S.pave3 : S.pave0);
      const mid = x + (w >> 1);
      if (q.centre !== false) { fill(mid - 1, d0, 1, len, S.white); fill(mid, d0, 1, len, S.white); }
      const lanes = q.lanes || 4, lw = w / lanes;
      for (let i = 1; i < lanes; i++) { if (i * 2 === lanes) continue; k.dashes(Math.round(x + i * lw), Y(d1 - 1), len, S.white, 5, 7); }
      if (q.yellow !== false) { fill(x + 1, d0, 1, len, S.yellow); fill(x + w - 2, d0, 1, len, S.yellow); }
    }
    /* traffic for a road of four lanes: the left pair drives up the strip, the right pair down it */
    function traffic(x, w, d0, d1, s, rate) {
      const lw = w / 4;
      for (let lane = 0; lane < 4; lane++) {
        const dir = lane < 2 ? -1 : 1, lx = Math.round(x + lane * lw + lw / 2);
        let d = d0 + (h3(lane, s, 2) % 40);
        while (d < d1 - 26) {
          const kind = h3(lane, d, 3) % 100, outer = lane === 0 || lane === 3;
          if (kind < (outer ? 34 : 8)) { k.bus(lx - 4, Y(d + 21), dir); d += 22; }
          else if (kind < 52) { k.cab(lx - 2, Y(d + 8), dir); d += 9; }
          else if (kind < 60) { k.van(lx - 3, Y(d + 10), dir); d += 11; }
          else { k.car(lx - 2, Y(d + 8), undefined, dir); d += 9; }
          d += 8 + (h3(lane, d, 4) % (rate || 60));
        }
      }
    }
    function lamps(x, d0, d1, step, pool) { for (let d = d0; d < d1; d += step) k.lamp(x, Y(d), pool); }
    function walkers(x, d0, w, len, per, s) { k.crowd(x, Y(d0 + len - 1), w, len, Math.round(w * len * per / 100), s); }
    /* a courtyard cut into a flat roof: a well of shadow with a paved floor */
    function well(x, d, w, len) {
      return function () {
        const y = Y(d + len - 1), wall = 9;
        /* the far wall of the yard catches the light and shows its windows; the floor is in shadow but for a slice */
        k.rect(x, y, w, wall, S.stone2); k.rect(x, y, w, 1, S.stone1);
        for (let wx = x + 2; wx + 1 < x + w - 1; wx += 5) { k.rect(wx, y + 2, 2, 2, k.rnd(wx, y, 7) < 0.2 ? S.lit : S.glass); k.rect(wx, y + 6, 2, 2, S.glass); }
        k.paving(x, y + wall, w, len - wall, { slab: 6, base: 1 });
        k.each(x, y + wall, w, len - wall, function (xx, yy) { return (xx - x) + (yy - y - wall) * 0.8 > w * 0.8 ? k.ramp("pave", 2) : -1; });
        for (let yy = y; yy < y + len; yy++) { k.put(x, yy, S.stone0); k.put(x + w - 1, yy, S.stone3); }
        for (let xx = x; xx < x + w; xx++) k.put(xx, y + len - 1, S.stone0);
        if (w > 30 && len > 26) { k.car(x + 5, y + len - 12, undefined, -1); k.car(x + 12, y + len - 12, undefined, -1); k.rect(x + w - 12, y + wall + 3, 6, 6, S.tree1); k.put(x + w - 9, y + wall + 4, S.tree3); k.put(x + w - 10, y + wall + 6, S.tree2); }
      };
    }

    /* ---------------- the ground everywhere first: paving, so nothing is left bare ---------------- */
    k.paving(0, 0, W, k.h, { slab: 8 });

    /* ================= the approach and Whitehall, to 960 ================= */
    (function whitehall() {
      const d0 = c.bottom, d1 = 960;
      road(120, 80, d0, d1);
      /* red bus lanes on the outside for a stretch */
      k.each(121, Y(700), 18, 420, function (xx, yy) { const cur = k.get(xx, yy); return cur >= S.road0 && cur <= S.road3 ? (cur <= S.road1 ? S.brick0 : S.brick1) : -1; });
      k.each(181, Y(700), 18, 420, function (xx, yy) { const cur = k.get(xx, yy); return cur >= S.road0 && cur <= S.road3 ? (cur <= S.road1 ? S.brick0 : S.brick1) : -1; });
      traffic(120, 80, d0 + 10, 110, 1, 50); traffic(120, 80, 210, d1 - 20, 2, 50);
      lamps(117, d0 + 8, d1, 44, true); lamps(202, d0 + 30, d1, 44, true);
      walkers(105, d0, 12, d1 - d0, 1.1, 11); walkers(203, d0, 12, d1 - d0, 1.1, 12);
      for (let d = d0 + 20; d < d1; d += 150) { k.phonebox(108, Y(d)); k.postbox(211, Y(d + 70)); k.bench(206, Y(d + 30)); }

      /* the approach: brick terraces under slate, plane trees in the pavement */
      for (let d = d0 + 4; d < -30; d += 52) {
        bld(6, d, 96, 38, { mat: "slate", wall: "brick", roof: "ew", H: 20, shop: true });
        bld(218, d + 10, 96, 34, { mat: "brick", wall: "brick", roof: "ns", H: 22, chimneys: 9 });
      }
      for (let d = d0 + 20; d < 0; d += 34) { k.tree(112, Y(d), 5); k.tree(208, Y(d + 17), 5); }

      /* ministries: Portland stone round a courtyard, plant on the roof */
      function ministry(x, d, w, depth, o) {
        const b = bld(x, d, w, depth, Object.assign({ mat: "stone", roof: "flat", H: 30, columns: 10, floor: 4, bay: 5, sill: true }, o || {}));
        const wx = x + 22, wd = d + 15 + 14, ww = w - 44, wl = depth - 44;
        if (ww > 12 && wl > 10) b.after = well(wx, wd, ww, wl);
        return b;
      }
      ministry(4, 6, 100, 96); ministry(216, 20, 100, 84, { H: 34 });
      ministry(4, 124, 100, 72, { H: 26 }); ministry(216, 126, 100, 150, { H: 32 });
      ministry(4, 216, 100, 180, { H: 36 });

      /* the Cenotaph: a white pylon in the middle of the road, wreaths at its foot, a flag each side */
      k.rect(152, Y(196), 16, 76, S.pave2); k.each(152, Y(196), 16, 76, function (xx, yy) { return ((xx + yy) & 7) === 0 ? S.pave1 : -1; });
      k.custom(Y(150), function () {
        const x = 156, y = Y(150);
        k.rect(x - 2, y - 2, 12, 5, S.stone1); k.rect(x - 1, y - 3, 10, 2, S.stone2);
        k.rect(x, y - 34, 8, 32, S.stone2); k.rect(x + 5, y - 34, 3, 32, S.stone3); k.rect(x, y - 34, 1, 32, S.stone1);
        k.rect(x + 1, y - 37, 6, 3, S.stone3); k.rect(x + 2, y - 39, 4, 2, S.white);
        k.rect(x + 2, y - 4, 4, 3, S.tree1); k.put(x + 3, y - 3, S.red); k.put(x + 4, y - 4, S.red); k.put(x + 1, y, S.red); k.put(x + 6, y, S.red);
        k.rect(x - 4, y - 18, 1, 18, S.slate1); k.rect(x - 3, y - 18, 4, 3, S.red); k.put(x - 2, y - 17, S.white); k.put(x - 1, y - 16, S.blue);
        k.rect(x + 11, y - 18, 1, 18, S.slate1); k.rect(x + 12, y - 18, 4, 3, S.blue); k.put(x + 13, y - 17, S.red); k.put(x + 14, y - 16, S.white);
      });
      k.castRect(156, Y(150) - 3, 8, 4, 40);

      /* Horse Guards on the right: a low front round a gravel yard, a clock tower over the arch, the sentries in their boxes */
      g(k.gravel, 216, 286, 100, 126);
      bld(216, 300, 30, 80, { mat: "slate", wall: "stone", roof: "ns", H: 20, chimneys: 0 });
      bld(286, 300, 30, 80, { mat: "slate", wall: "stone", roof: "ns", H: 20, chimneys: 0 });
      bld(232, 360, 68, 30, { mat: "slate", wall: "stone", roof: "ew", H: 24, chimneys: 0, columns: 8, door: false });
      k.custom(Y(360) + 1, function () {
        const x = 258, y = Y(360);
        k.rect(x + 3, y - 4, 10, 5, S.dark); k.rect(x + 5, y - 6, 6, 2, S.dark);          // the arch
        k.rect(x + 2, y - 40, 12, 28, S.stone2); k.rect(x + 11, y - 40, 3, 28, S.stone3); k.rect(x + 2, y - 40, 1, 28, S.stone1);
        k.disc(x + 8, y - 30, 3, S.white); k.put(x + 8, y - 30, S.dark); k.put(x + 8, y - 31, S.dark); k.put(x + 9, y - 30, S.dark);
        k.disc(x + 8, y - 43, 5, function (dx, dy) { return dy > 2 ? -1 : (dx > 0 ? S.slate3 : S.slate1); });
        k.rect(x + 7, y - 51, 2, 4, S.slate2); k.put(x + 8, y - 52, S.yellow);
      });
      k.castRect(260, Y(372), 12, 12, 46);
      [224, 302].forEach(function (x) { k.rect(x, Y(304), 5, 6, S.dark); k.rect(x, Y(304), 5, 1, S.slate2); k.put(x + 2, Y(301), S.red); k.put(x + 2, Y(302), S.white); k.put(x + 2, Y(300), S.dark); });
      walkers(234, 300, 60, 40, 0.6, 21);
      ministry(216, 424, 100, 120, { H: 30 });

      /* Downing Street: a side street off to the left behind black gates, a constable at the corner */
      road(4, 100, 416, 444, { lanes: 2, centre: false, yellow: false });
      k.each(4, Y(443), 100, 28, function (xx, yy) { const d = c.top - yy; return (d === 416 || d === 443) ? S.pave3 : -1; });
      k.rect(96, Y(443), 2, 28, S.dark); for (let i = 0; i < 28; i += 3) k.put(98, Y(443) + i, S.dark);
      k.rect(95, Y(444), 4, 2, S.yellow); k.rect(95, Y(416), 4, 2, S.yellow);
      k.person(101, Y(430), 2); k.person(101, Y(424), 2);
      k.carAcross(30, Y(432), S.dark, 1); k.carAcross(52, Y(432), S.dark, 1);
      bld(4, 452, 100, 22, { mat: "slate", wall: "brick", roof: "ew", H: 20, chimneys: 10 });

      /* Parliament Square: a lawn crossed by paths, statues round its edge, plane trees */
      g(k.grass, 4, 484, 100, 72, { stripes: "h" });
      k.each(4, Y(555), 100, 72, function (xx, yy) { const d = c.top - yy; return (Math.abs((xx - 4) - (d - 484) * 100 / 72) < 2 || Math.abs((xx - 4) - (555 - d) * 100 / 72) < 2) ? (k.rnd(xx, yy, 5) < 0.2 ? S.earth1 : S.earth2) : -1; });
      [[14, 492], [50, 488], [90, 492], [14, 548], [90, 548], [50, 552]].forEach(function (p, i) {
        k.castRect(p[0], Y(p[1]) - 2, 3, 3, 12);
        k.custom(Y(p[1]), function () { const x = p[0], y = Y(p[1]); k.rect(x, y - 2, 4, 3, S.stone1); k.rect(x, y - 3, 4, 1, S.stone3); k.rect(x + 1, y - 8, 2, 5, i === 1 ? S.dark : S.slate1); k.put(x + 1, y - 9, S.slate2); });
      });
      k.tree(28, Y(520), 8); k.tree(76, Y(524), 8); k.tree(52, Y(506), 6);
      road(4, 100, 560, 584, { lanes: 2, centre: false, yellow: false });

      /* Westminster Abbey on the left: the nave under lead, buttresses down its flanks, the two west towers, the rose window */
      g(k.grass, 4, 588, 100, 216);
      bld(30, 600, 44, 150, { mat: "slate", wall: "stone", roof: "ns", H: 44, chimneys: 0, plain: true });
      bld(10, 660, 84, 34, { mat: "slate", wall: "stone", roof: "ew", H: 40, chimneys: 0, bay: 7, floor: 6 });      // the transepts
      k.custom(Y(600) + 2, function () {
        const y = Y(600);
        for (let d = 0; d < 150; d += 9) { k.rect(27, y - 22 - d, 3, 4, S.stone3); k.rect(74, y - 22 - d, 3, 4, S.stone2); k.put(26, y - 20 - d, S.stone1); }
        /* the west front: two towers and the window between */
        [[24, 0], [62, 0]].forEach(function (t) {
          const x = t[0];
          k.rect(x, y - 58, 16, 58, S.stone2); k.rect(x + 12, y - 58, 4, 58, S.stone3); k.rect(x, y - 58, 2, 58, S.stone1);
          for (let yy = y - 52; yy < y - 6; yy += 8) { k.rect(x + 5, yy, 2, 4, S.glass); k.rect(x + 9, yy, 2, 4, S.glass); }
          for (let i = 0; i < 16; i += 5) { k.rect(x + i, y - 62, 2, 4, S.stone3); k.put(x + i, y - 63, S.white); }
        });
        k.rect(40, y - 30, 22, 30, S.stone1); k.rect(40, y - 30, 22, 1, S.stone3);
        k.disc(51, y - 18, 6, function (dx, dy) { const a = dx * dx + dy * dy; return a > 30 ? S.stone3 : (((dx + dy) & 1) ? S.blue : (a < 6 ? S.yellow : S.red)); });
        k.rect(48, y - 8, 7, 9, S.dark); k.rect(49, y - 10, 5, 2, S.dark);
      });
      k.castRect(24, Y(616), 16, 16, 62); k.castRect(62, Y(616), 16, 16, 62);
      k.tree(14, Y(604), 6); k.tree(92, Y(610), 6); k.tree(96, Y(770), 7); k.tree(12, Y(780), 7);

      /* the Palace of Westminster on the right: the long river front under slate with its pinnacles,
         Elizabeth Tower at the near end with the clock, Victoria Tower at the far end */
      g(k.gravel, 216, 552, 100, 10, { base: 2 });
      bld(222, 566, 60, 232, { mat: "slate", wall: "stone", roof: "ns", H: 34, chimneys: 0, bay: 4, floor: 4, door: false, columns: 6 });
      bld(282, 590, 34, 196, { mat: "slate", wall: "stone", roof: "ns", H: 30, chimneys: 0, plain: true });
      k.custom(Y(566) + 1, function () {
        const y = Y(566);
        for (let d = 8; d < 232; d += 10) {                       // pinnacles down both eaves, turrets on the ridge
          k.rect(222, y - 20 - d, 2, 4, S.stone3); k.put(222, y - 21 - d, S.white);
          k.rect(280, y - 20 - d, 2, 4, S.stone3); k.put(281, y - 21 - d, S.white);
        }
        for (let d = 30; d < 220; d += 46) { k.rect(249, y - 22 - d, 5, 7, S.stone2); k.rect(252, y - 22 - d, 2, 7, S.stone3); k.rect(250, y - 26 - d, 3, 4, S.slate2); k.put(251, y - 28 - d, S.yellow); }
      });
      /* Victoria Tower, far end */
      k.castRect(226, Y(814), 26, 26, 70);
      k.custom(Y(790), function () {
        const x = 226, y = Y(790);
        k.rect(x, y - 62, 26, 62, S.stone2); k.rect(x + 20, y - 62, 6, 62, S.stone3); k.rect(x, y - 62, 3, 62, S.stone1);
        for (let yy = y - 54; yy < y - 8; yy += 9) for (let xx = x + 5; xx < x + 20; xx += 5) k.rect(xx, yy, 2, 5, S.glass);
        [x, x + 23].forEach(function (tx) { k.rect(tx, y - 68, 3, 6, S.stone3); k.put(tx + 1, y - 69, S.white); });
        k.rect(x + 12, y - 78, 1, 16, S.slate1); k.rect(x + 13, y - 78, 6, 4, S.red); k.put(x + 14, y - 77, S.white); k.put(x + 16, y - 76, S.blue);
        k.rect(x + 9, y - 6, 8, 7, S.dark);
      });
      /* Elizabeth Tower */
      k.castRect(288, Y(574), 18, 18, 112);
      k.custom(Y(556), function () {
        const x = 288, y = Y(556);
        k.rect(x, y - 78, 18, 78, S.stone2); k.rect(x + 13, y - 78, 5, 78, S.stone3); k.rect(x, y - 78, 2, 78, S.stone1);
        for (let yy = y - 70; yy < y - 6; yy += 6) { k.put(x + 5, yy, S.stone1); k.put(x + 9, yy, S.stone1); k.put(x + 5, yy + 1, S.glass); k.put(x + 9, yy + 1, S.glass); }
        k.rect(x - 1, y - 98, 20, 20, S.stone3); k.rect(x - 1, y - 98, 20, 1, S.white); k.rect(x - 1, y - 79, 20, 1, S.stone1);
        k.disc(x + 9, y - 88, 8, function (dx, dy) { const a = dx * dx + dy * dy; return a > 52 ? S.dark : (a > 38 ? S.yellow : S.white); });
        k.line(x + 9, y - 88, x + 9, y - 94, S.dark); k.line(x + 9, y - 88, x + 13, y - 86, S.dark); k.put(x + 9, y - 88, S.dark);
        k.rect(x + 1, y - 104, 16, 6, S.slate1); k.rect(x + 12, y - 104, 5, 6, S.slate2);
        for (let i = 0; i < 16; i += 3) k.put(x + 1 + i, y - 101, S.lit);
        for (let i = 0; i < 12; i++) { const ww = Math.max(2, 14 - i); k.rect(x + 9 - (ww >> 1), y - 105 - i, ww, 1, i & 1 ? S.slate1 : S.slate2); k.put(x + 9 + (ww >> 1) - 1, y - 105 - i, S.slate3); }
        k.rect(x + 8, y - 122, 2, 5, S.slate2); k.put(x + 9, y - 123, S.yellow); k.put(x + 8, y - 123, S.yellow);
        [x - 1, x + 17].forEach(function (tx) { k.rect(tx, y - 102, 2, 4, S.stone3); k.put(tx, y - 103, S.yellow); });
      });

      /* Victoria Tower Gardens and the last of the street before the river wall */
      g(k.grass, 4, 812, 100, 136, { stripes: "v" });
      k.each(34, Y(920), 44, 60, function (xx, yy) { const dx = xx - 56, dy = yy - Y(890); const a = dx * dx / 484 + dy * dy / 900; return a < 0.8 ? (a < 0.4 ? S.water1 : S.water2) : (a < 1 ? S.stone3 : -1); });
      k.put(56, Y(890), S.spark); k.put(52, Y(896), S.spark); k.put(60, Y(884), S.water3);
      for (let i = 0; i < 6; i++) k.tree(12 + (h3(i, 1, 6) % 84), Y(818 + i * 21 + (h3(i, 2, 6) % 10)), 5 + (h3(i, 3, 6) % 3));
      k.flowerbed(10, Y(830), 22, 5, S.red); k.flowerbed(74, Y(936), 24, 5, S.yellow);
      for (let i = 0; i < 4; i++) k.bench(40 + i * 12, Y(852));
      ministry(216, 830, 100, 110, { H: 28 });
    })();

    /* a road lying across the strip, from x0 to x1, its south kerb at distance d0 */
    function roadAcross(x0, x1, d0, len, o) {
      const q = o || {};
      g(k.tarmac, x0, d0, x1 - x0, len, { patch: true });
      fill(x0, d0 - 1, x1 - x0, 1, S.pave3); fill(x0, d0 + len, x1 - x0, 1, S.pave0);
      if (q.centre !== false) for (let x = x0 + 2; x < x1 - 4; x += 12) k.rect(x, Y(d0 + (len >> 1)), 5, 1, S.white);
      const n = q.cars === undefined ? Math.round((x1 - x0) / 46) : q.cars;
      for (let i = 0; i < n; i++) {
        const x = x0 + 6 + (h3(i, d0, 8) % Math.max(1, x1 - x0 - 30)), up = h3(i, d0, 9) & 1;
        if (h3(i, d0, 10) % 5 === 0 && len >= 26) { k.rect(x, Y(d0 + (up ? len - 4 : 12)), 22, 9, S.red); k.rect(x + 3, Y(d0 + (up ? len - 6 : 10)), 15, 5, S.brick3); k.rect(x + (up ? 19 : 1), Y(d0 + (up ? len - 5 : 11)), 2, 7, S.glass); }
        else k.carAcross(x, Y(d0 + (up ? len - 4 : 8)), undefined, up ? 1 : -1);
      }
    }
    function boat(x, d, kind) {
      const y = Y(d);
      if (kind === "bus") {            // a river bus heading up the strip, its wake fanning out behind
        for (let i = 2; i < 34; i += 2) { k.put(x - 1 - (i >> 2), y + 1 + i, i % 4 ? S.water3 : S.spark); k.put(x + 8 + (i >> 2), y + 1 + i, S.water3); if (i < 16) k.put(x + 3 + (i & 2), y + 2 + i, S.water3); }
        k.rect(x, y - 24, 8, 26, S.white); k.rect(x + 1, y - 27, 6, 3, S.white); k.rect(x + 2, y - 29, 4, 2, S.stone3);
        k.rect(x + 1, y - 20, 6, 16, S.glass); k.rect(x + (k.lightRight ? 5 : 1), y - 20, 2, 16, S.slate3); k.rect(x + 1, y - 3, 6, 2, S.blue);
        for (let i = 0; i < 26; i++) k.dim(x - 1, y - 23 + i);
      } else if (kind === "barge") {   // a working barge, low and long, sand in one hold and boxes in the other
        k.rect(x, y - 30, 11, 32, S.dark); k.rect(x + 1, y - 29, 9, 30, S.slate1); k.rect(x + 2, y - 27, 7, 11, S.earth2); k.each(x + 2, y - 27, 7, 11, function (xx, yy) { return k.rnd(xx, yy, 14) < 0.3 ? S.earth1 : -1; });
        k.rect(x + 2, y - 14, 3, 5, S.red); k.rect(x + 6, y - 14, 3, 5, S.blue); k.rect(x + 2, y - 8, 7, 4, S.yellow); k.rect(x + 3, y - 2, 5, 3, S.white); k.put(x + 5, y - 1, S.glass);
        for (let i = 0; i < 32; i++) k.dim(x - 1, y - 29 + i);
        for (let i = 2; i < 14; i += 2) { k.put(x - 1 - (i >> 2), y + 2 + i, S.water3); k.put(x + 11 + (i >> 2), y + 2 + i, S.water3); }
      } else {                         // a launch
        k.rect(x, y - 7, 4, 9, S.white); k.put(x + 1, y - 9, S.white); k.put(x + 2, y - 9, S.white); k.rect(x + 1, y - 5, 2, 3, S.glass); k.rect(x, y + 1, 4, 1, k.rnd(x, d, 15) < 0.5 ? S.red : S.blue);
        for (let i = 2; i < 12; i += 2) { k.put(x - 1 - (i >> 2), y + 2 + i, S.water3); k.put(x + 4 + (i >> 2), y + 2 + i, S.water3); }
      }
    }

    /* ================= the Thames, 960 to 1440: over Westminster Bridge, the Eye to the right ================= */
    (function thames() {
      const n0 = 1000, n1 = 1400;
      g(k.paving, 0, 960, W, 40, { slab: 6, base: 2 }); g(k.paving, 0, n1, W, 40, { slab: 6, base: 2 });
      g(k.water, 0, n0, W, n1 - n0, {
        depth: function (xx, yy) { const d = c.top - yy; return Math.min(1, Math.min(d - n0, n1 - d) / 60); },
        glint: function (xx, yy) { const d = c.top - yy, a = 1 - Math.abs(xx - (286 - (d - n0) * 0.42)) / 42; return a > 0 ? a * 0.55 : 0; }
      });
      /* the embankments: plane trees and lamps along the near one, the far wall showing its face to the south */
      fill(0, 998, W, 2, S.stone3); fill(0, 997, W, 1, S.stone1);
      for (let x = 10; x < W; x += 26) { if (x > 108 && x < 212) continue; k.tree(x, Y(978), 6); k.lamp(x + 13, Y(994), true); }
      walkers(0, 962, 120, 34, 0.5, 31); walkers(200, 962, 120, 34, 0.5, 32);
      for (let x = 20; x < 110; x += 30) k.bench(x, Y(990));
      fill(0, n1, W, 5, S.stone1); fill(0, n1 + 4, W, 1, S.stone3); fill(0, n1, W, 1, S.stone0);
      for (let x = 6; x < W; x += 12) k.put(x, Y(n1 + 2), S.dark);
      for (let x = 0; x < W; x++) { k.dim(x, Y(n1 - 1)); k.dim(x, Y(n1 - 2)); if (x & 1) k.dim(x, Y(n1 - 3)); }
      for (let x = 14; x < W; x += 30) { if (x > 108 && x < 212) continue; k.lamp(x, Y(n1 + 9), true); k.tree(x + 14, Y(n1 + 24), 6); }
      walkers(0, n1 + 8, 120, 28, 0.6, 33); walkers(200, n1 + 8, 120, 28, 0.6, 34);

      /* the right bank comes out to meet the Eye: County Hall on its own wharf, and the gardens before it */
      const wx = 222, wd = 1236;
      g(k.paving, wx, wd, W - wx, n1 - wd, { slab: 6, base: 2 });
      fill(wx, wd - 5, W - wx, 5, S.stone1); fill(wx, wd - 1, W - wx, 1, S.stone3); fill(wx, wd - 5, W - wx, 1, S.stone0);
      for (let d = wd; d < n1; d++) { k.put(wx, Y(d), S.stone3); k.put(wx - 1, Y(d), S.stone1); }
      g(k.grass, wx + 8, wd + 6, 84, 36, { stripes: "v" });
      k.tree(wx + 20, Y(wd + 20), 6); k.tree(wx + 46, Y(wd + 30), 7); k.tree(wx + 76, Y(wd + 18), 6);
      walkers(wx + 2, wd, 96, 44, 0.8, 35);
      const hall = bld(wx + 6, wd + 52, 88, 84, { mat: "slate", wall: "stone", roof: "hip", H: 40, columns: 8, bay: 4, sill: true });
      hall.after = function () { const y = Y(wd + 52) - 20 - 84; k.rect(wx + 28, y + 26, 44, 34, S.pave1); k.rect(wx + 28, y + 26, 44, 8, S.stone2); for (let x = wx + 30; x < wx + 70; x += 5) k.rect(x, y + 28, 2, 3, S.glass); k.rect(wx + 44, y + 16, 12, 10, S.slate2); k.rect(wx + 48, y + 8, 4, 8, S.stone3); k.put(wx + 50, y + 6, S.yellow); };

      /* Westminster Bridge, along the flight: green ironwork, a lamp every few yards, stone cutwaters in the stream */
      const bx = 124, bw = 72;
      k.castRect(bx, Y(n1 - 1), bw, n1 - n0, 9);
      g(k.paving, bx, 960, bw, 480, { slab: 6, base: 2 });
      road(bx + 12, 48, 960, 1440);
      k.noShadow(bx - 1, Y(1440), bw + 2, 482);
      for (let d = 960; d < 1440; d++) {
        const y = Y(d);
        k.put(bx - 1, y, S.tree0); k.put(bx, y, (d % 6) < 2 ? S.tree3 : S.tree1); k.put(bx + bw - 1, y, (d % 6) < 2 ? S.tree3 : S.tree2); k.put(bx + bw, y, S.tree1);
      }
      for (let d = 1040; d <= 1360; d += 80) {
        for (let i = 0; i < 18; i++) { const wdt = i < 5 ? i + 1 : (i > 12 ? 18 - i : 6); k.rect(bx - 1 - wdt, Y(d + 9) + i, wdt, 1, i < 5 || wdt < 4 ? S.stone1 : S.stone2); k.rect(bx + bw + 1, Y(d + 9) + i, wdt, 1, S.stone3); k.put(bx + bw + wdt, Y(d + 9) + i, S.stone2); }
        k.castRect(bx - 7, Y(d + 9), 6, 18, 5);
      }
      traffic(bx + 12, 48, 964, 1436, 5, 56);
      for (let d = 970; d < 1440; d += 34) { k.lamp(bx + 2, Y(d), true); k.lamp(bx + bw - 3, Y(d + 17), true); }
      walkers(bx + 2, 962, 9, 476, 2.2, 36); walkers(bx + bw - 11, 962, 9, 476, 2.2, 37);

      /* the Eye: a white wheel standing in the stream on its pier, thirty-two pods, its shadow lying long across the water */
      const ex = 262, ed = 1086, er = 50, eh = 60;
      g(k.paving, 236, ed - 10, 84, 22, { slab: 5, base: 2, mat: "earth" });
      fill(236, ed - 12, 84, 2, S.stone1); k.castRect(236, Y(ed + 11), 84, 22, 4);
      bld(282, ed - 6, 34, 10, { mat: "slate", wall: "stone", roof: "flat", H: 12, clutter: 0, door: false });
      walkers(238, ed - 8, 44, 16, 3, 38);
      for (let t = 0; t < 720; t++) {
        const a = t * Math.PI / 360, z = eh + er * Math.sin(a), u = er * Math.cos(a);
        const gx = Math.round(ex + u + k.sun.dx * z), gy = Math.round(Y(ed) + k.sun.dy * z);
        k.markShadow(gx, gy); k.markShadow(gx + 1, gy);
      }
      for (let z = 0; z < eh; z += 1) { k.markShadow(Math.round(ex + 20 - z * 0.33 + k.sun.dx * z), Math.round(Y(ed) + k.sun.dy * z)); }
      k.custom(Y(ed - 11), function () {
        const cx = ex, cy = Y(ed) - eh;
        k.line(ex + 22, Y(ed - 4), cx + 1, cy, S.stone2); k.line(ex + 23, Y(ed - 4), cx + 2, cy, S.white); k.line(ex + 30, Y(ed + 2), cx + 2, cy + 1, S.stone1);
        for (let a = 0; a < 32; a++) { const an = a * Math.PI / 16; k.line(cx, cy, Math.round(cx + Math.cos(an) * (er - 1)), Math.round(cy + Math.sin(an) * (er - 1)), a & 1 ? S.slate3 : S.stone2); }
        k.ring(cx, cy, er, 2, S.white); k.ring(cx, cy, er - 5, 1, S.stone2);
        for (let a = 0; a < 32; a++) {
          const an = (a + 0.5) * Math.PI / 16, px = Math.round(cx + Math.cos(an) * (er + 3)), py = Math.round(cy + Math.sin(an) * (er + 3));
          k.rect(px - 2, py - 1, 5, 3, S.glass); k.rect(px - 1, py - 2, 3, 5, S.glass); k.put(px + (k.lightRight ? 1 : -1), py - 1, S.white); k.put(px, py + 2, S.slate0);
        }
        k.disc(cx, cy, 4, S.slate2); k.disc(cx, cy, 2, S.white); k.put(cx, cy, S.red);
      });

      /* the river's traffic */
      boat(40, 1070, "bus"); boat(88, 1250, "bus"); boat(204, 1300, "barge"); boat(20, 1190, "barge"); boat(64, 1140, "launch"); boat(100, 1340, "launch"); boat(212, 1226, "launch"); boat(30, 1310, "launch");
      /* Westminster Pier on the near bank, two boats alongside */
      g(k.paving, 44, 1000, 60, 8, { slab: 4, base: 2, mat: "earth" }); k.rect(70, Y(1000), 4, 3, S.slate2);
      k.rect(48, Y(1022), 9, 14, S.white); k.rect(49, Y(1020), 7, 9, S.glass); k.rect(84, Y(1024), 9, 16, S.white); k.rect(85, Y(1022), 7, 10, S.blue); k.rect(86, Y(1021), 5, 8, S.glass);
    })();

    /* ================= Trafalgar Square, 1440 to 1920 ================= */
    (function trafalgar() {
      roadAcross(0, W, 1440, 36);
      k.zebra(70, Y(1474), 3, 34, false); k.zebra(246, Y(1474), 3, 34, false);
      road(0, 32, 1476, 1890, { lanes: 2, yellow: false }); road(288, 32, 1476, 1890, { lanes: 2, yellow: false });
      for (let d = 1490; d < 1880; d += 70) { k.bus(4, Y(d + 21), -1); k.cab(20, Y(d + 40), 1); k.bus(304, Y(d + 51), 1); k.car(292, Y(d + 20), undefined, -1); }
      roadAcross(0, W, 1884, 36);
      /* Charles I on his island at the foot of the square, the point London's miles are measured from */
      k.disc(160, Y(1458), 9, function (dx, dy) { return dx * dx + dy * dy > 60 ? S.pave3 : S.pave2; });
      k.castRect(158, Y(1460), 4, 4, 16);
      k.custom(Y(1458), function () { const x = 158, y = Y(1458); k.rect(x, y - 6, 5, 7, S.stone2); k.rect(x + 3, y - 6, 2, 7, S.stone3); k.rect(x, y - 11, 5, 5, S.dark); k.put(x + 2, y - 12, S.slate2); k.put(x + 4, y - 9, S.slate2); });
      /* Admiralty Arch to the left of it, three arches and a curve of stone */
      const arch = bld(36, 1478, 76, 16, { mat: "slate", wall: "stone", roof: "ew", H: 36, chimneys: 0, columns: 6, door: false });
      arch.after = function () { const y = Y(1478); [48, 68, 88].forEach(function (x, i) { const ww = i === 1 ? 12 : 9; k.rect(x, y - 10, ww, 11, S.dark); k.rect(x + 1, y - 12, ww - 2, 2, S.dark); k.rect(x + 2, y - 3, ww - 4, 4, S.road1); }); };

      /* the square: pale flags, a balustrade, the two fountains, Nelson on his column, the lions */
      const sx = 60, sw = 200, sd = 1500, sl = 250;
      g(k.paving, sx, sd, sw, sl, { slab: 10, base: 3 });
      k.each(sx, Y(sd + sl - 1), sw, sl, function (xx, yy) { const a = (xx - sx) % 50, b = (c.top - yy - sd) % 50; return (a === 0 || b === 0) ? S.pave1 : -1; });
      for (let x = sx; x < sx + sw; x++) { k.put(x, Y(sd + sl), S.stone3); k.put(x, Y(sd + sl - 1), (x % 4) ? S.stone2 : S.stone0); k.put(x, Y(sd), S.stone1); }
      for (let d = sd; d < sd + sl; d++) { k.put(sx, Y(d), (d % 4) ? S.stone2 : S.stone0); k.put(sx + sw - 1, Y(d), (d % 4) ? S.stone3 : S.stone1); }
      [110, 210].forEach(function (fx) {
        const fy = Y(1660);
        k.disc(fx, fy, 17, function (dx, dy) {
          const a = dx * dx + dy * dy;
          if (a > 230) return dx > 0 ? S.stone3 : S.stone1;
          if (a > 190) return S.stone2;
          const wv = k.rnd(fx + dx, fy + dy, 16);
          return a < 30 ? (wv < 0.5 ? S.white : S.spark) : (wv < 0.12 ? S.spark : (wv < 0.5 ? S.water2 : S.water1));
        });
        k.disc(fx, fy, 6, function (dx, dy) { const a = dx * dx + dy * dy; return a > 26 ? S.stone3 : (a > 12 ? -1 : S.white); });
        k.castDisc(fx, fy, 3, 10);
      });
      /* the column: its plinth with the four lions, the fluted shaft going up the strip, the capital and the admiral */
      const cx = 156, cd = 1560;
      k.castRect(cx, Y(cd + 8), 8, 8, 150);
      k.castRect(cx - 14, Y(cd + 10), 36, 14, 8);
      k.custom(Y(cd - 8), function () {
        const y = Y(cd);
        k.rect(cx - 14, y - 6, 36, 14, S.stone2); k.rect(cx - 14, y - 6, 36, 1, S.stone3); k.rect(cx - 14, y + 7, 36, 1, S.stone0); k.rect(cx + 21, y - 6, 1, 14, S.stone3);
        k.rect(cx - 6, y - 16, 20, 12, S.stone2); k.rect(cx + 10, y - 16, 4, 12, S.stone3); k.rect(cx - 5, y - 13, 14, 6, S.earth0); k.put(cx - 2, y - 11, S.earth2); k.put(cx + 3, y - 10, S.earth2); k.put(cx + 6, y - 12, S.earth1);
        [[cx - 13, y + 1], [cx + 15, y + 1], [cx - 13, y - 6], [cx + 15, y - 6]].forEach(function (q) { k.rect(q[0], q[1], 7, 4, S.dark); k.rect(q[0] + 1, q[1] - 1, 3, 2, S.dark); k.put(q[0] + 5, q[1], S.slate2); k.put(q[0] + 2, q[1] - 1, S.slate1); });
        k.rect(cx, y - 150, 8, 134, S.stone2); k.rect(cx + 5, y - 150, 3, 134, S.stone3); k.rect(cx, y - 150, 1, 134, S.stone0); k.rect(cx + 2, y - 150, 1, 134, S.stone1);
        k.rect(cx - 3, y - 156, 14, 6, S.stone3); k.rect(cx - 3, y - 151, 14, 1, S.stone1); k.rect(cx - 1, y - 158, 10, 2, S.white);
        k.rect(cx + 2, y - 168, 4, 10, S.dark); k.put(cx + 3, y - 170, S.dark); k.put(cx + 4, y - 170, S.dark); k.rect(cx + 2, y - 171, 4, 1, S.slate1); k.put(cx + 6, y - 165, S.slate1); k.put(cx + 1, y - 163, S.dark);
      });
      walkers(sx + 4, sd + 4, sw - 8, sl - 10, 0.9, 41);
      for (let i = 0; i < 46; i++) { const px = sx + 6 + (h3(i, 5, 17) % (sw - 12)), pd = sd + 6 + (h3(i, 6, 17) % (sl - 12)); k.put(px, Y(pd), i & 1 ? S.slate2 : S.slate1); }
      for (let x = sx + 12; x < sx + sw - 8; x += 26) { if (x > 130 && x < 190) continue; k.tree(x, Y(sd + sl - 12), 5); }
      /* Canada House and South Africa House to either side */
      bld(36, 1520, 22, 150, { mat: "slate", wall: "stone", roof: "ns", H: 30, chimneys: 0, columns: 5 });
      bld(262, 1520, 22, 150, { mat: "slate", wall: "stone", roof: "ns", H: 30, chimneys: 0, columns: 5 });
      /* the steps up to the Gallery, then the Gallery itself: the portico, the dome, the long lantern roofs */
      for (let i = 0; i < 6; i++) fill(sx + 20, sd + sl + 1 + i, sw - 40, 1, i & 1 ? S.pave3 : S.pave1);
      const gal = bld(44, 1764, 232, 96, { mat: "stone", wall: "stone", roof: "flat", H: 36, clutter: 0, columns: 6, bay: 5, floor: 5, sill: true, door: false });
      gal.after = function () {
        const y = Y(1764), ry = y - 18 - 96;
        for (let x = 60; x < 262; x += 44) { if (x > 130 && x < 180) continue; k.rect(x, ry + 14, 26, 70, S.slate1); k.rect(x + 2, ry + 16, 22, 66, S.glass); for (let yy = ry + 16; yy < ry + 82; yy += 6) k.rect(x + 2, yy, 22, 1, S.slate2); k.rect(x + (k.lightRight ? 20 : 2), ry + 16, 4, 66, S.slate3); k.rect(x + 12, ry + 14, 2, 70, S.slate0); }
        k.disc(160, ry + 56, 20, function (dx, dy) { const lit = (dx - dy) / 28, d2 = Math.sqrt(dx * dx + dy * dy) / 20; return k.ramp("slate", Math.round(1.6 + lit * 1.7 - (d2 > 0.86 ? 0.7 : 0))); });
        k.disc(160, ry + 56, 4, S.stone3); k.put(160, ry + 55, S.yellow);
        [70, 250].forEach(function (x) { k.disc(x, ry + 8, 5, function (dx, dy) { return dx - dy > 1 ? S.slate3 : S.slate1; }); });
        k.rect(128, y - 26, 64, 27, S.stone2); k.rect(126, y - 30, 68, 4, S.stone3); k.rect(126, y - 26, 68, 1, S.stone1);
        for (let i = 0; i < 9; i++) { const x = 130 + i * 7; k.rect(x, y - 25, 3, 26, S.stone3); k.rect(x + 3, y - 25, 4, 26, S.stone0); k.put(x, y - 25, S.white); }
        for (let i = 0; i < 12; i++) k.rect(134 + i * 2 + (i > 5 ? 22 : 0), y - 31 - Math.min(i, 11 - i), 2, 1, S.stone3);
        k.rect(150, y - 12, 20, 13, S.dark); for (let i = 0; i < 4; i++) k.rect(152 + i * 5, y - 11, 2, 11, S.stone3);
      };
      /* St Martin-in-the-Fields over on the right: a portico and a steeple */
      bld(266, 1790, 20, 50, { mat: "slate", wall: "stone", roof: "ns", H: 26, chimneys: 0, plain: true });
      k.castRect(270, Y(1800), 10, 10, 86);
      k.custom(Y(1790) + 1, function () {
        const x = 268, y = Y(1790);
        for (let i = 0; i < 4; i++) { k.rect(x + i * 5, y - 12, 2, 13, S.stone3); k.rect(x + 2 + i * 5, y - 12, 3, 13, S.stone0); }
        k.rect(x - 1, y - 15, 20, 3, S.stone3);
        k.rect(x + 4, y - 46, 10, 31, S.stone2); k.rect(x + 11, y - 46, 3, 31, S.stone3); k.disc(x + 9, y - 36, 2, S.white); k.put(x + 9, y - 36, S.dark);
        for (let i = 0; i < 26; i++) { const ww = Math.max(1, 8 - (i >> 2)); k.rect(x + 9 - (ww >> 1), y - 47 - i, ww, 1, i % 6 === 0 ? S.stone1 : S.stone3); }
        k.put(x + 9, y - 74, S.yellow); k.put(x + 9, y - 75, S.yellow);
      });
    })();

    /* ================= Regent Street, 1920 to 3360: the Quadrant's curve, the Circuses ================= */
    function ease(t) { return t <= 0 ? 0 : (t >= 1 ? 1 : t * t * (3 - 2 * t)); }
    /* the street runs straight where the glider is fought and on through Oxford Circus, 2350 to 2790, and where it joins the squares */
    function sway(d) { return ease((d - 1930) / 110) * (1 - ease((d - 2250) / 100)) + ease((d - 2790) / 100) * (1 - ease((d - 3230) / 110)); }
    function cxOf(d) { return 160 + Math.round(34 * sway(d) * Math.sin((d - 1920) * Math.PI / 300)); }
    const ARENA0 = 2400, ARENA1 = 2640;     // the Gift Aid Glider's arena: stages.js puts it at 2400 and bosses.js gives it five bands
    (function regent() {
      const d0 = 1920, d1 = 3360, half = 30, pav = 13;
      for (let d = d0; d < d1; d++) {
        const cx = cxOf(d), y = Y(d);
        for (let x = cx - half; x < cx + half; x++) { const f = k.rnd(x, y, 32), v = 1 + (k.noise(x, y, 31, 31) - 0.5) * 0.9 + (f < 0.05 ? -1 : (f > 0.96 ? 1 : 0)); k.put(x, y, k.ramp("road", Math.round(v))); }
        k.put(cx - half - 1, y, S.pave0); k.put(cx + half, y, S.pave3);
        k.put(cx - half + 1, y, S.yellow); k.put(cx + half - 2, y, S.yellow);
        if ((d % 12) < 5) { k.put(cx - 15, y, S.white); k.put(cx + 15, y, S.white); }
        k.put(cx - 1, y, S.white); k.put(cx, y, S.white);
      }
      /* traffic following the curve */
      for (let lane = 0; lane < 4; lane++) {
        const dir = lane < 2 ? -1 : 1, off = [-23, -8, 7, 22][lane];
        let d = d0 + 10 + (h3(lane, 3, 22) % 40);
        while (d < d1 - 30) {
          const x = cxOf(d + 8) + off, kind = h3(lane, d, 23) % 100, outer = lane === 0 || lane === 3;
          if (d > 2706 && d < 2774) { d += 24; continue; }
          /* nothing may straddle the ends of the glider's arena, 2400 and 2640: those rows meet when it loops */
          if ((d < ARENA0 + 2 && d + 26 > ARENA0) || (d < ARENA1 + 2 && d + 26 > ARENA1)) { d += 28; continue; }
          if (kind < (outer ? 40 : 6)) { k.bus(x - 4, Y(d + 21), dir); d += 22; } else if (kind < 60) { k.cab(x - 2, Y(d + 8), dir); d += 9; } else if (kind < 68) { k.van(x - 3, Y(d + 10), dir); d += 11; } else { k.car(x - 2, Y(d + 8), undefined, dir); d += 9; }
          d += 6 + (h3(lane, d, 24) % 44);
        }
      }
      /* the terraces: Portland stone down both sides in blocks, slate mansards and flat roofs, an awning over every shop */
      const cross = [[2150, 16], [2724, 44], [3004, 16]];        // the streets that cut across: Vigo Street, Oxford Circus, Great Marlborough Street
      function crossing(d) { for (let i = 0; i < cross.length; i++) if (d >= cross[i][0] - 2 && d < cross[i][0] + cross[i][1] + 2) return cross[i]; return null; }
      const AWN = [S.red, S.blue, S.yellow, S.tree1, S.white, S.brick1, S.slate1];
      function terrace(d, depth, H, kk0, kk1, seedBase) {
        const rows = Math.round(H / 2);
        let lo = 999, hi = -999;
        for (let q = d; q < d + depth + rows; q++) { const x = cxOf(q); if (x < lo) lo = x; if (x > hi) hi = x; }
        const kinds = ["hip", "flat", "ns", "flat", "hip"];
        [0, 1].forEach(function (side) {
          const x0 = side ? hi + half + pav : 4, x1 = side ? W - 4 : lo - half - pav, kk = side ? kk1 : kk0;
          if (x1 - x0 < 24) return;
          const brick = (kk % 7) === 0;
          const o = { mat: brick ? "brick" : ((kk >> 3) % 3 === 0 ? "stone" : "slate"), wall: brick ? "brick" : "stone", roof: kinds[(kk >> 6) % 5], H: H, shop: true, bay: 4, floor: 4, sill: true, chimneys: 11 };
          if (seedBase !== undefined) o.seed = seedBase + side;
          bld(x0, d, x1 - x0, depth, o);
          /* the shop blinds along the street side, seen from above, and light spilling from the windows under them */
          const ex = side ? x0 - 3 : x1;
          for (let q = d + 2; q + 7 < d + depth + rows; q += 9) {
            const key = seedBase !== undefined ? seedBase * 64 + (q - d) : q;
            const a = AWN[h3(key, side, 27) % AWN.length];
            k.rect(ex, Y(q + 6), 3, 7, a); if (h3(key, side, 28) & 1) for (let i = 0; i < 7; i += 2) k.rect(ex, Y(q + 6) + i, 3, 1, S.white);
            k.put(side ? ex - 1 : ex + 3, Y(q + 3), S.lit); k.put(side ? ex - 1 : ex + 3, Y(q + 4), S.lit);
            for (let i = 0; i < 7; i++) k.dim(ex - 1, Y(q + 6) + i + 1);
          }
        });
        return rows;
      }
      /* The glider's arena, 2400 to 2640: three blocks a side that repeat, since the cartridge plays these
         five bands round and round while it is fought. The block above the arena is the first of the three
         again, so what leads out of the loop is what the loop leads into. */
      const TILE = [[30, 5 + 64 * 1, 8 + 64 * 3], [34, 24 + 64 * 0, 3 + 64 * 1], [28, 3 + 64 * 4, 16 + 64 * 2]];   // H, left roof and wall, right
      for (let i = 0; i < 4; i++) { const t = TILE[i % 3], rows = Math.round(t[0] / 2); terrace(ARENA0 + i * 80 + 2, 74 - rows, t[0], t[1], t[2], 7000 + (i % 3) * 10); }
      const stops = [[ARENA0 - 2, ARENA0 + 320]];                 // where the random terraces may not go: the arena and the block above it
      let d = d0 + 44;
      while (d < d1 - 70) {
        const cr = crossing(d);
        if (cr) { d = cr[0] + cr[1] + 4; continue; }
        if (d >= stops[0][0] && d < stops[0][1]) { d = stops[0][1]; continue; }
        let depth = 38 + (h3(d, 1, 25) % 30);
        const H = 28 + (h3(d, 2, 25) % 4) * 3, rows0 = Math.round(H / 2);
        for (let i = 0; i < cross.length; i++) if (d < cross[i][0] && d + depth + rows0 + 3 > cross[i][0] - 4) depth = cross[i][0] - 4 - rows0 - 3 - d;
        if (d < stops[0][0] && d + depth + rows0 + 3 > stops[0][0]) depth = stops[0][0] - rows0 - 3 - d;
        if (depth < 18) { d += 8; continue; }
        const rows = terrace(d, depth, H, h3(d, 0, 26), h3(d, 1, 26));
        d += depth + rows + 3 + (h3(d, 3, 25) % 4);
      }
      for (let i = 0; i < cross.length; i++) if (cross[i][1] < 40) { roadAcross(0, W, cross[i][0], cross[i][1], { cars: 3 }); }
      else { roadAcross(0, cxOf(2746) - half - 1, cross[i][0], cross[i][1], { cars: 3 }); roadAcross(cxOf(2746) + half + 1, W, cross[i][0], cross[i][1], { cars: 3 }); }
      /* pavements: people in number, lamps, the street's lights strung across and still lit at this hour */
      for (let d2 = d0; d2 < d1; d2 += 6) { const cx = cxOf(d2); k.crowd(cx - half - pav + 1, Y(d2 + 5), pav - 2, 6, 2, d2); k.crowd(cx + half + 1, Y(d2 + 5), pav - 2, 6, 2, d2 + 1); }
      for (let d2 = d0 + 14; d2 < d1; d2 += 40) { const cx = cxOf(d2); k.lamp(cx - half - 3, Y(d2), true); k.lamp(cx + half + 2, Y(d2 + 20), true); }
      for (let d2 = d0 + 30; d2 < d1 - 20; d2 += 48) {
        if (crossing(d2)) continue;
        const cx = cxOf(d2);
        for (let x = cx - half - pav; x <= cx + half + pav; x += 3) { const sag = Math.round(3 * (1 - Math.pow((x - cx) / (half + pav), 2))); k.put(x, Y(d2) + sag, ((x + d2) % 9) < 3 ? S.neon : S.lit); }
      }
      /* Piccadilly Circus: Eros on his steps, and the wall of signs on the corner */
      const pc = cxOf(2000);
      k.disc(pc - 44, Y(2000), 10, function (dx, dy) { const a = dx * dx + dy * dy; return a > 82 ? S.pave3 : (a > 50 ? S.pave1 : (a > 20 ? S.pave3 : S.stone2)); });
      k.castRect(pc - 46, Y(2002), 4, 4, 22);
      k.custom(Y(1999), function () { const x = pc - 46, y = Y(2000); k.rect(x, y - 8, 5, 9, S.slate1); k.rect(x + 3, y - 8, 2, 9, S.slate3); k.rect(x + 1, y - 14, 3, 6, S.dark); k.put(x + 4, y - 13, S.dark); k.put(x + 5, y - 14, S.dark); k.put(x - 1, y - 12, S.dark); k.put(x + 2, y - 15, S.slate2); });
      k.custom(Y(1964) + 1, function () {
        const x = cxOf(1970) + half + pav, y = Y(1964), ww = W - 4 - x, rows = 22;
        k.rect(x, y - rows, ww, rows + 1, S.dark);
        const PAN = [S.neon, S.red, S.blue, S.lit, S.white, S.yellow, S.neon, S.tree3];
        for (let px = x + 2, i = 0; px + 10 < x + ww; px += 14, i++) for (let py = y - rows + 2, j = 0; py + 5 < y; py += 9, j++) {
          const col = PAN[(i * 3 + j * 5) % PAN.length];
          k.rect(px, py, 12, 7, col); k.rect(px + 2, py + 2, 5, 1, S.dark); k.rect(px + 2, py + 4, 8, 1, col === S.white ? S.red : S.white);
        }
      });
      /* Oxford Circus: Oxford Street across, the diagonal crossings in the box, a roundel at each corner */
      const oc = cxOf(2746), o0 = 2724, o1 = 2768;
      k.each(oc - half, Y(o1 - 1), 2 * half, o1 - o0, function (xx, yy) { const u = (xx - (oc - half)) / (2 * half), v = (yy - Y(o1 - 1)) / (o1 - o0); return (Math.abs(u - v) < 0.035 || Math.abs(1 - u - v) < 0.035) && ((xx + yy) % 5) < 3 ? S.white : -1; });
      k.zebra(oc - half + 2, Y(o1 + 5), 2 * half - 4, 4, true); k.zebra(oc - half + 2, Y(o0 - 2), 2 * half - 4, 4, true);
      k.zebra(oc - half - 6, Y(o1 - 3), 4, o1 - o0 - 4, false); k.zebra(oc + half + 2, Y(o1 - 3), 4, o1 - o0 - 4, false);
      [[oc - half - 9, o0 - 6], [oc + half + 9, o0 - 6], [oc - half - 9, o1 + 6], [oc + half + 9, o1 + 6]].forEach(function (q) {
        k.disc(q[0], Y(q[1]), 4, function (dx, dy) { const a = dx * dx + dy * dy; return a > 9 ? S.red : S.white; }); k.rect(q[0] - 5, Y(q[1]), 11, 1, S.blue); k.rect(q[0] - 5, Y(q[1]) - 1, 11, 1, S.blue);
      });
      k.crowd(oc - half - 40, Y(o1 + 8), 34, 8, 16, 51); k.crowd(oc + half + 6, Y(o1 + 8), 34, 8, 16, 52); k.crowd(oc - half - 40, Y(o0 - 2), 34, 6, 12, 53); k.crowd(oc + half + 6, Y(o0 - 2), 34, 6, 12, 54);
      /* All Souls at the top of the street: a round portico and a needle of a spire */
      const ax = cxOf(3300) - 8;
      k.castRect(ax + 4, Y(3312), 8, 8, 70);
      k.custom(Y(3300), function () {
        const y = Y(3300);
        k.disc(ax + 8, y - 6, 12, function (dx, dy) { const a = dx * dx + dy * dy; return a > 120 ? S.stone3 : (a > 80 ? S.stone1 : (dx - dy > 2 ? S.slate3 : S.slate1)); });
        for (let i = 0; i < 6; i++) k.rect(ax - 2 + i * 4, y + 1, 2, 6, S.stone3);
        for (let i = 0; i < 44; i++) { const ww = Math.max(1, 6 - (i >> 3)); k.rect(ax + 8 - (ww >> 1), y - 12 - i, ww, 1, i % 9 === 0 ? S.stone1 : S.stone3); }
        k.put(ax + 8, y - 57, S.yellow);
      });
    })();

    /* ================= Hyde Park, 3360 to 4320 ================= */
    (function park() {
      const d0 = 3360, d1 = 4320;
      roadAcross(0, W, d0, 40, { cars: 8 });
      g(k.grass, 0, d0 + 41, W, d1 - d0 - 41, { rough: true });
      /* Marble Arch on its island */
      k.disc(160, Y(d0 + 20), 22, function (dx, dy) { return dx * dx * 0.6 + dy * dy * 2.4 < 280 ? (((dx + 160) % 8 === 0 || (dy & 7) === 0) ? S.pave1 : S.pave3) : -1; });
      k.castRect(140, Y(d0 + 24), 40, 8, 26);
      k.custom(Y(d0 + 16), function () {
        const x = 140, y = Y(d0 + 16);
        k.rect(x, y - 16, 40, 17, S.white); k.rect(x, y - 19, 40, 3, S.stone3); k.rect(x, y - 16, 40, 1, S.stone2); k.rect(x + 36, y - 16, 4, 17, S.stone3);
        k.rect(x + 15, y - 11, 10, 12, S.dark); k.rect(x + 16, y - 13, 8, 2, S.dark); k.rect(x + 4, y - 7, 6, 8, S.dark); k.rect(x + 30, y - 7, 6, 8, S.dark);
        for (let i = 0; i < 5; i++) k.rect(x + 1 + i * 9, y - 15, 2, 15, S.stone2);
      });
      /* the Serpentine: a long lake curling across the park, an island in it, boats out already */
      function lake(xx, d) {
        if (xx < 14 || xx > 276) return -1;
        const mid = 3742 + 40 * Math.sin((xx - 40) / 86), halfw = (30 + 12 * Math.sin(xx / 61 + 1)) * Math.sqrt(Math.min(1, (xx - 14) / 40) * Math.min(1, (276 - xx) / 40)) + (k.noise(xx, d, 21, 61) - 0.5) * 5;
        return halfw <= 1 ? -1 : 1 - Math.abs(d - mid) / halfw;
      }
      k.each(0, Y(3900), W, 330, function (xx, yy) {
        const d = c.top - yy, e = lake(xx, d);
        if (e <= 0) return e > -0.07 && e !== -1 ? (k.rnd(xx, yy, 62) < 0.5 ? S.earth2 : S.earth1) : -1;
        const isl = (xx - 96) * (xx - 96) / 190 + (d - 3722) * (d - 3722) / 60;
        if (isl < 1) return isl > 0.7 ? S.earth1 : k.ramp("grass", 1 + Math.round(k.rnd(xx, yy, 63) * 1.4));
        let v = 1.2 + (e < 0.16 ? 0.9 : 0) - (e > 0.6 ? 0.5 : 0) + (k.noise(xx, yy * 2.2, 17, 64) - 0.5) * 1.2;
        const wave = Math.sin((yy + Math.sin(xx / 8) * 2) * 0.9);
        if (wave > 0.86) v += 1;
        const gl = 1 - Math.abs(xx - (240 - (d - 3700) * 0.5)) / 40;
        if (gl > 0 && wave > 0.5 && k.rnd(xx, yy, 65) < gl * 0.5) return S.spark;
        return k.ramp("water", Math.round(v));
      });
      /* paths of raked gravel: the Broad Walk, the diagonals from Speakers' Corner, the drive that crosses the lake */
      function path(pts, wd, col) {
        for (let i = 0; i + 1 < pts.length; i++) {
          const a = pts[i], b = pts[i + 1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
          for (let t = 0; t <= n; t++) {
            const x = Math.round(a[0] + (b[0] - a[0]) * t / n), d = Math.round(a[1] + (b[1] - a[1]) * t / n);
            for (let u = 0; u < wd; u++) for (let v = 0; v < wd; v++) { const cur = k.get(x + u, Y(d + v)); if (cur >= S.water0 && cur <= S.water3 || cur === S.spark) continue; k.put(x + u, Y(d + v), col === undefined ? (k.rnd(x + u, d + v, 66) < 0.25 ? S.earth1 : S.earth2) : col); }
          }
        }
      }
      path([[160, d0 + 44], [40, 3520], [36, 3640]], 3); path([[160, d0 + 44], [250, 3560], [262, 3660]], 3); path([[160, d0 + 44], [150, 3640]], 4);
      path([[36, 3840], [44, 4020], [100, 4160], [100, 4300]], 3); path([[262, 3830], [250, 4000], [214, 4150], [220, 4300]], 3); path([[20, 3470], [140, 3500], [280, 3470]], 3);
      path([[100, 3930], [200, 3950], [286, 3930]], 3); path([[0, 4090], [80, 4100], [100, 4160]], 3);
      /* West Carriage Drive and its bridge over the water */
      for (let d = d0 + 41; d < d1; d++) { const x = 196 + Math.round(8 * Math.sin((d - 3400) / 120)); const onW = lake(x + 7, d) > 0; k.rect(x, Y(d), 14, 1, S.road1); if (k.rnd(x, d, 67) < 0.3) k.put(x + 2 + (h3(x, d, 68) % 10), Y(d), S.road2); k.put(x - 1, Y(d), onW ? S.stone1 : S.pave1); k.put(x + 14, Y(d), onW ? S.stone3 : S.pave3); if (onW) { k.put(x - 2, Y(d), S.stone2); k.put(x + 15, Y(d), S.stone3); k.dim(x - 3, Y(d)); k.dim(x - 4, Y(d)); k.dim(x - 5, Y(d)); } if ((d % 14) < 6) k.put(x + 7, Y(d), S.white); }
      for (let d = d0 + 60; d < d1 - 20; d += 70 + (h3(d, 1, 69) % 50)) { const x = 196 + Math.round(8 * Math.sin((d - 3400) / 120)); k.car(x + (h3(d, 2, 69) & 1 ? 1 : 8), Y(d + 8), undefined, h3(d, 2, 69) & 1 ? -1 : 1); }
      /* Rotten Row down the right: tan, hoofprints, riders out early */
      for (let d = d0 + 50; d < d1 - 10; d++) for (let x = 288; x < 306; x++) k.put(x, Y(d), k.rnd(x, d, 70) < 0.22 ? S.earth1 : S.earth2);
      for (let d = d0 + 50; d < d1 - 10; d++) { k.put(287, Y(d), (d % 5) ? S.earth0 : S.white); k.put(306, Y(d), (d % 5) ? S.earth0 : S.white); }
      for (let d = d0 + 90; d < d1 - 30; d += 110) { const x = 291 + (h3(d, 3, 71) % 9), y = Y(d); k.dim(x - 1, y + 1); k.dim(x - 2, y + 2); k.rect(x, y - 4, 2, 6, h3(d, 4, 71) & 1 ? S.earth0 : S.dark); k.put(x, y - 2, h3(d, 5, 71) & 1 ? S.red : S.blue); k.put(x, y - 3, S.dark); }
      /* the bandstand, the boathouse, the Lido's terrace, the deck chairs */
      k.castDisc(70, Y(3530), 8, 12);
      k.custom(Y(3530), function () { const cx = 70, cy = Y(3530) - 8; k.disc(cx, cy + 8, 10, function (dx, dy) { return dy > 0 && dx * dx + dy * dy < 90 ? S.pave3 : -1; }); k.disc(cx, cy, 10, function (dx, dy) { const a = Math.atan2(dy, dx), seg = Math.floor((a + Math.PI) / (Math.PI / 4)); return dx * dx + dy * dy > 92 ? S.white : k.ramp("brick", [1, 1, 2, 3, 3, 2, 1, 0][seg & 7]); }); k.disc(cx, cy, 1, S.yellow); });
      bld(118, 3800, 38, 14, { mat: "slate", wall: "brick", roof: "ew", H: 12, chimneys: 0 });
      for (let i = 0; i < 6; i++) { const x = 122 + i * 6, y = Y(3792); k.rect(x, y, 3, 5, [S.red, S.blue, S.yellow, S.white, S.red, S.blue][i]); k.put(x + 1, y + 1, S.earth2); }
      g(k.paving, 150, 3660, 44, 12, { slab: 5, base: 3 }); for (let i = 0; i < 7; i++) { k.rect(153 + i * 6, Y(3668), 3, 3, S.white); k.put(154 + i * 6, Y(3667), i & 1 ? S.red : S.blue); }
      for (let i = 0; i < 40; i++) { const x = 40 + (h3(i, 1, 72) % 220), d = (i & 1 ? 3650 : 3836) + (h3(i, 2, 72) % 22); if (lake(x, d) > -0.2) continue; k.rect(x, Y(d), 2, 3, i % 3 ? S.tree3 : S.white); k.put(x, Y(d), i % 3 ? S.white : S.tree2); k.dim(x - 1, Y(d) + 3); }
      /* boats and birds on the water */
      for (let i = 0; i < 16; i++) { const x = 30 + (h3(i, 3, 73) % 230), d = 3690 + (h3(i, 4, 73) % 110); if (lake(x, d) < 0.25) continue; if (i % 3) { k.rect(x, Y(d), 5, 3, i & 1 ? S.yellow : S.blue); k.put(x + 2, Y(d) + 1, S.white); k.dim(x, Y(d) + 3); k.dim(x + 1, Y(d) + 3); } else { k.put(x, Y(d), S.white); k.put(x + 1, Y(d), S.white); k.put(x + 2, Y(d) - 1, S.white); k.put(x + 3, Y(d) - 1, S.yellow); } }
      /* Speakers' Corner */
      k.crowd(96, Y(3440), 40, 16, 34, 81); k.rect(114, Y(3436), 3, 3, S.earth0); k.put(115, Y(3438), S.red);
      /* the Italian Gardens: four basins and a fountain on a stone terrace, the pump house behind */
      g(k.paving, 96, 4170, 128, 110, { slab: 7, base: 3 });
      [[108, 4184], [168, 4184], [108, 4236], [168, 4236]].forEach(function (q) {
        g(k.water, q[0], q[1], 44, 36, {}); for (let x = q[0] - 1; x < q[0] + 45; x++) { k.put(x, Y(q[1] - 1), S.stone1); k.put(x, Y(q[1] + 36), S.stone3); } for (let d = q[1]; d < q[1] + 36; d++) { k.put(q[0] - 1, Y(d), S.stone1); k.put(q[0] + 44, Y(d), S.stone3); }
        k.disc(q[0] + 22, Y(q[1] + 18), 3, function (dx, dy) { return dx * dx + dy * dy < 4 ? S.white : S.spark; }); k.rect(q[0] + 4, Y(q[1] + 30), 8, 3, S.tree2); k.rect(q[0] + 30, Y(q[1] + 8), 9, 3, S.tree3);
      });
      k.disc(160, Y(4228), 6, function (dx, dy) { const a = dx * dx + dy * dy; return a > 28 ? S.stone3 : (a > 8 ? S.water2 : S.white); });
      bld(136, 4282, 48, 14, { mat: "slate", wall: "stone", roof: "hip", H: 16, columns: 6, door: false });
      k.flowerbed(100, Y(4176), 120, 4, S.red); k.flowerbed(100, Y(4276), 30, 4, S.yellow); k.flowerbed(190, Y(4276), 30, 4, S.yellow);
      /* trees: clumps where the ground is rough, an avenue down the Broad Walk, none in the water or on a path */
      function clear(x, d, r) { for (let a = 0; a < 8; a++) { const cur = k.get(Math.round(x + Math.cos(a * 0.785) * r), Y(Math.round(d - Math.sin(a * 0.785) * r))); if (cur < S.grass0 || cur > S.grass3) return false; } const cc = k.get(x, Y(d)); return cc >= S.grass0 && cc <= S.grass3; }
      for (let i = 0; i < 520; i++) {
        const x = 6 + (h3(i, 1, 74) % 308), d = d0 + 52 + (h3(i, 2, 74) % (d1 - d0 - 70)), r = 5 + (h3(i, 3, 74) % 5);
        if (k.noise(x, d, 60, 75) < 0.5 && (i % 5)) continue;
        if (!clear(x, d, r - 1)) continue;
        k.tree(x, Y(d), r, { dark: (i % 7) === 0 });
      }
      for (let d = 3660; d < 4300; d += 24) { if (clear(24, d, 4)) k.tree(24, Y(d), 5); if (clear(52, d + 12, 4)) k.tree(52, Y(d + 12), 5); }
      /* people out early: walkers on the paths, runners, a dog or two */
      for (let i = 0; i < 150; i++) { const x = 6 + (h3(i, 4, 76) % 300), d = d0 + 50 + (h3(i, 5, 76) % (d1 - d0 - 60)), cur = k.get(x, Y(d)); if (cur === S.earth1 || cur === S.earth2 || (i % 6 === 0 && cur >= S.grass0 && cur <= S.grass3)) k.person(x, Y(d)); }
      for (let i = 0; i < 12; i++) k.bench(40 + (h3(i, 6, 77) % 5), Y(3530 + i * 60));
    })();

    /* ================= the Mall to Buckingham Palace, 4320 on ================= */
    (function mall() {
      const d0 = 4320, pd = 4700;
      g(k.grass, 0, d0, W, c.top - d0 + 1, { stripes: "h" });
      roadAcross(0, W, d0, 34, { cars: 7 });
      /* Wellington Arch on its green */
      k.disc(160, Y(d0 + 17), 15, function (dx, dy) { return dx * dx * 0.5 + dy * dy * 2 < 120 ? k.ramp("grass", 2) : -1; });
      k.castRect(148, Y(d0 + 20), 24, 7, 30);
      k.custom(Y(d0 + 14), function () { const x = 148, y = Y(d0 + 14); k.rect(x, y - 15, 24, 16, S.stone2); k.rect(x, y - 17, 24, 2, S.stone3); k.rect(x + 20, y - 15, 4, 16, S.stone3); k.rect(x + 8, y - 10, 8, 11, S.dark); k.rect(x + 9, y - 12, 6, 2, S.dark); k.rect(x + 5, y - 23, 14, 6, S.dark); k.put(x + 8, y - 24, S.slate2); k.put(x + 14, y - 25, S.slate2); k.put(x + 11, y - 26, S.yellow); });
      /* the Mall: red tarmac between double rows of planes, a flag on every pole, the Household Cavalry on their way to the Guard */
      const mx = 132, mw = 56, m0 = d0 + 36;
      for (let d = m0; d < pd - 96; d++) for (let x = mx; x < mx + mw; x++) { const f = k.rnd(x, d, 82); k.put(x, Y(d), f < 0.08 ? S.brick0 : (f > 0.93 ? S.brick2 : S.brick1)); }
      fill(mx - 1, m0, 1, pd - 96 - m0, S.pave0); fill(mx + mw, m0, 1, pd - 96 - m0, S.pave3);
      k.dashes(mx + (mw >> 1), Y(pd - 97), pd - 96 - m0, S.white, 6, 8);
      g(k.gravel, mx - 34, m0, 33, pd - 96 - m0, { base: 2 }); g(k.gravel, mx + mw + 1, m0, 33, pd - 96 - m0, { base: 2 });
      for (let d = m0 + 8; d < pd - 110; d += 22) { k.tree(mx - 10, Y(d), 6); k.tree(mx - 26, Y(d + 11), 6); k.tree(mx + mw + 10, Y(d + 11), 6); k.tree(mx + mw + 26, Y(d), 6); }
      for (let d = m0 + 14; d < pd - 110; d += 44) [mx - 3, mx + mw + 2].forEach(function (x) {
        k.castPole(x, Y(d), 14);
        k.custom(Y(d), function () { const y = Y(d); k.rect(x, y - 14, 1, 15, S.white); k.rect(x + 1, y - 14, 6, 4, S.blue); k.rect(x + 1, y - 13, 6, 1, S.white); k.rect(x + 3, y - 14, 2, 4, S.red); k.rect(x + 1, y - 12, 6, 1, S.red); k.put(x, y - 15, S.yellow); });
      });
      for (let r = 0; r < 9; r++) for (let col = 0; col < 2; col++) { const x = mx + 20 + col * 12, y = Y(4440 + r * 9); k.dim(x - 1, y + 1); k.dim(x - 2, y + 2); k.rect(x, y - 4, 3, 6, S.dark); k.put(x + 1, y - 2, S.red); k.put(x + 1, y - 3, r === 8 ? S.yellow : S.white); k.put(x + 1, y + 1, S.slate1); }
      walkers(mx - 34, m0, 30, 190, 0.8, 91); walkers(mx + mw + 3, m0, 30, 190, 0.8, 92);
      /* St James's Park to the left with its lake and pelicans, Green Park to the right with its chairs */
      k.each(0, Y(4560), 92, 170, function (xx, yy) { const d = c.top - yy, e = 1 - ((xx - 30) * (xx - 30) / 2600 + (d - 4470) * (d - 4470) / 4200) - (k.noise(xx, yy, 14, 83) - 0.5) * 0.3; if (e <= 0) return e > -0.08 ? S.earth2 : -1; const wv = Math.sin(yy * 0.9 + Math.sin(xx / 7) * 2); return wv > 0.86 ? S.water3 : (e < 0.18 ? S.water2 : S.water1); });
      [[22, 4470], [40, 4498], [14, 4440], [50, 4452]].forEach(function (q) { k.put(q[0], Y(q[1]), S.white); k.put(q[0] + 1, Y(q[1]), S.white); k.put(q[0] + 2, Y(q[1]), S.yellow); });
      k.flowerbed(64, Y(4400), 26, 6, S.red); k.flowerbed(60, Y(4546), 30, 6, S.yellow); k.flowerbed(232, Y(4420), 40, 5, S.white);
      for (let i = 0; i < 30; i++) { const x = 232 + (h3(i, 1, 84) % 80), d = m0 + 20 + (h3(i, 2, 84) % 160); k.rect(x, Y(d), 2, 3, i % 3 ? S.tree3 : S.white); k.put(x, Y(d), i % 3 ? S.white : S.tree2); k.dim(x - 1, Y(d) + 3); }
      for (let i = 0; i < 40; i++) { const x = (i & 1 ? 4 : 226) + (h3(i, 3, 85) % 88), d = m0 + 6 + (h3(i, 4, 85) % 200), cur = k.get(x, Y(d)); if (cur >= S.grass0 && cur <= S.grass3 && k.get(x + 6, Y(d)) >= S.grass0 && k.get(x + 6, Y(d)) <= S.grass3) k.tree(x, Y(d), 5 + (h3(i, 5, 85) % 4)); }
      /* the Victoria Memorial: the road parts round it; white marble steps, a gilded Victory, a basin to either side */
      const vx = 160, vd = pd - 78;
      k.each(vx - 62, Y(vd + 46), 124, 96, function (xx, yy) { const dx = xx - vx, dy = (yy - Y(vd)) * 1.25, a = Math.sqrt(dx * dx + dy * dy); if (a > 60) return -1; if (a > 58) return S.pave3; const f = k.rnd(xx, yy, 86); return a > 34 ? (f < 0.08 ? S.brick0 : (f > 0.93 ? S.brick2 : S.brick1)) : (a > 32 ? S.pave0 : (a > 26 ? (f < 0.3 ? S.red : (f < 0.6 ? S.tree2 : S.yellow)) : (a > 22 ? S.stone1 : (a > 17 ? S.stone3 : (a > 13 ? S.stone2 : S.white))))); });
      [[-21, 0], [21, 0]].forEach(function (q) { k.disc(vx + q[0], Y(vd), 4, function (dx, dy) { return dx * dx + dy * dy > 10 ? S.stone3 : (k.rnd(dx + q[0], dy, 87) < 0.3 ? S.spark : S.water2); }); });
      k.castRect(vx - 4, Y(vd + 4), 8, 8, 34);
      k.custom(Y(vd - 6), function () {
        const y = Y(vd);
        k.rect(vx - 5, y - 16, 11, 18, S.white); k.rect(vx + 3, y - 16, 3, 18, S.stone3); k.rect(vx - 5, y - 16, 1, 18, S.stone2); k.rect(vx - 7, y - 2, 15, 3, S.stone3);
        k.put(vx - 6, y - 5, S.stone2); k.put(vx + 7, y - 5, S.white); k.rect(vx - 2, y - 6, 5, 4, S.stone1);
        k.rect(vx - 1, y - 22, 3, 6, S.yellow); k.put(vx, y - 23, S.yellow); k.put(vx - 3, y - 21, S.yellow); k.put(vx + 3, y - 21, S.yellow); k.put(vx - 2, y - 20, S.yellow); k.put(vx + 2, y - 20, S.yellow); k.put(vx + 1, y - 22, S.white);
      });
      for (let i = 0; i < 9; i++) { const a = i * 0.7, x = Math.round(vx + Math.cos(a) * 46), y = Math.round(Y(vd) + Math.sin(a) * 37); if (i % 3 === 0) k.cab(x, y, 1); else if (i % 3 === 1) k.carAcross(x, y); }
      walkers(vx - 30, vd - 24, 60, 50, 0.8, 93);
      /* the forecourt: pink gravel behind black and gold railings, the sentries at their boxes */
      g(k.gravel, 30, pd - 30, 260, 34, { base: 2 });
      for (let x = 30; x < 290; x++) { const gate = (x > 150 && x < 170) || (x > 64 && x < 78) || (x > 242 && x < 256); k.put(x, Y(pd - 30), gate ? S.yellow : S.dark); k.put(x, Y(pd - 29), (x % 4) === 0 ? S.yellow : S.dark); if ((x % 22) === 8) { k.rect(x, Y(pd - 27), 3, 4, S.stone2); k.put(x + 1, Y(pd - 27) - 1, S.yellow); } }
      for (let x = 30; x < 290; x += 2) k.dim(x - 2, Y(pd - 31));
      [118, 198].forEach(function (x) { k.rect(x, Y(pd - 2), 5, 7, S.dark); k.rect(x, Y(pd - 2), 5, 1, S.slate2); k.put(x + 7, Y(pd - 7), S.dark); k.put(x + 7, Y(pd - 8), S.red); k.put(x + 7, Y(pd - 9), S.dark); k.dim(x + 6, Y(pd - 6)); });
      walkers(30, pd - 46, 260, 14, 2.2, 94);
      /* Buckingham Palace: the east front with its balcony, the wings round the quadrangle, the standard flying, the garden behind */
      const front = bld(50, pd, 220, 26, { mat: "stone", wall: "stone", roof: "flat", H: 44, clutter: 0, columns: 7, bay: 5, floor: 5, sill: true, door: false, lit: 0.2 });
      bld(50, pd + 48, 30, 104, { mat: "stone", wall: "stone", roof: "flat", H: 40, clutter: 2, plain: true });
      bld(240, pd + 48, 30, 104, { mat: "stone", wall: "stone", roof: "flat", H: 40, clutter: 2, plain: true });
      bld(50, pd + 172, 220, 30, { mat: "stone", wall: "stone", roof: "flat", H: 40, clutter: 3, columns: 9, bay: 5, floor: 5 });
      g(k.gravel, 80, pd + 48, 160, 124, { base: 2 });
      k.custom(Y(pd + 60), function () { for (let i = 0; i < 6; i++) k.car(96 + i * 9, Y(pd + 70), i & 1 ? S.dark : S.slate2, -1); k.rect(150, Y(pd + 110), 20, 3, S.stone3); k.put(160, Y(pd + 112), S.yellow); });
      front.after = function () {
        const y = Y(pd), x = 160;
        k.rect(x - 34, y - 26, 68, 27, S.stone2); k.rect(x - 36, y - 29, 72, 3, S.stone3); k.rect(x - 34, y - 26, 68, 1, S.stone1);
        for (let i = 0; i < 8; i++) { k.rect(x - 32 + i * 9, y - 25, 2, 26, S.stone3); k.rect(x - 30 + i * 9, y - 25, 1, 26, S.stone0); }
        for (let i = 0; i < 7; i++) { k.rect(x - 28 + i * 9, y - 22, 4, 5, S.glass); k.rect(x - 28 + i * 9, y - 8, 4, 8, S.dark); }
        k.rect(x - 14, y - 14, 28, 2, S.white); for (let i = 0; i < 14; i++) k.put(x - 14 + i * 2, y - 15, S.stone3);
        k.rect(x - 10, y - 13, 20, 1, S.red); k.put(x - 2, y - 16, S.red); k.put(x + 1, y - 16, S.white); k.put(x - 5, y - 16, S.blue); k.put(x + 4, y - 16, S.yellow);
        for (let i = 0; i < 10; i++) k.rect(x - 10 + i + (i > 4 ? 6 : 0), y - 30 - Math.min(i, 9 - i), 5, 1, S.stone3);
        const ry = y - 22 - 26;
        for (let xx = 54; xx < 268; xx += 6) k.put(xx, ry + 25, S.stone0);
        k.rect(x, ry - 12, 1, 22, S.white); k.rect(x + 1, ry - 12, 9, 6, S.red); k.rect(x + 1, ry - 12, 4, 3, S.yellow); k.rect(x + 6, ry - 9, 4, 3, S.blue); k.put(x + 7, ry - 11, S.yellow);
        [58, 258].forEach(function (cx) { k.rect(cx - 6, y - 24, 14, 25, S.stone2); k.rect(cx - 7, y - 27, 16, 3, S.stone3); for (let i = 0; i < 3; i++) k.rect(cx - 4 + i * 5, y - 20, 2, 14, S.glass); });
      };
      /* the garden behind: a lawn, a lake, old trees, the wall along Constitution Hill */
      k.each(60, Y(c.top), 150, c.top - (pd + 218), function (xx, yy) { const d = c.top - yy, e = 1 - ((xx - 120) * (xx - 120) / 3600 + (d - (pd + 232)) * (d - (pd + 232)) / 300); return e > 0 ? (e < 0.2 ? S.water2 : S.water1) : -1; });
      for (let i = 0; i < 30; i++) { const x = 6 + (h3(i, 1, 95) % 308), d = pd + 204 + (h3(i, 2, 95) % 40), cur = k.get(x, Y(d)); if (cur >= S.grass0 && cur <= S.grass3) k.tree(x, Y(d), 6 + (h3(i, 3, 95) % 4)); }
      for (let i = 0; i < 24; i++) { const x = (i & 1 ? 6 : 276) + (h3(i, 4, 96) % 38), d = pd - 20 + (h3(i, 5, 96) % 220); k.tree(x, Y(d), 6 + (h3(i, 6, 96) % 4)); }
    })();
  }
};
