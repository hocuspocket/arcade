/* Ledger-on-Sea - a cartridge for the Hocus Pocket console.

   An open town to drive round: Ledger-on-Sea, a rainy British seaside town that thinks it
   is a tax haven. You are a struck-off accountant with a hatchback and a list of clients
   who pay in cash. So far it is the living town: the Old Quay district to drive and walk
   through, traffic that keeps left, people who dive clear, any car to borrow and to wreck.

   Console shaped like Tax Patrol and Mileage Allowance: every pixel goes through a surface
   of our own and con.gfx, every sound through con.snd, every position is an int32, every
   random number from con.rng. The view is a street renderer made for a small chip:
     the ground, a row of the screen at a time (every row under the horizon is one distance
     away, since the camera only turns), read from the tile map and 16 x 16 textures;
     the buildings, a walk through the tile grid for each of 160 columns, a textured strip
     of wall for each building met, taller ones behind shorter ones;
     cars and street furniture as sprites at the size their distance calls for, hidden
     behind the nearest wall of their column.
   Nothing is divided per pixel. No browser API is named here.

   Banners in load order: COPY, MANUAL, ASSETS, PURE, COVER, TUNING, then inside create:
   STATE, CAR, CAMERA, RENDER, HUD, SCREENS, UPDATE, DRAW. */
(function () {
  "use strict";

  /* =====================================================================
     COPY
     ===================================================================== */
  const TITLE = "LEDGER-ON-SEA";
  const TAGLINE = "Nothing to declare";
  const BLURB = "Ledger-on-Sea thinks it is a tax haven. You are a struck-off accountant with a hatchback and clients who pay in cash. " +
    "Drive the Old Quay, mind the brown envelopes.";

  /* =====================================================================
     MANUAL
     ===================================================================== */
  const MANUAL_HEADS = ["LEDGER-ON-SEA", "CONTROLS", "THE STREETS", "THE TOWN"];
  const MANUAL = [
    "LEDGER-ON-SEA",
    "LEDGER-ON-SEA: RAIN, CHIPS, AND MORE REGISTERED",
    "COMPANIES THAN PEOPLE. YOU WERE AN ACCOUNTANT",
    "UNTIL THE INSTITUTE READ YOUR WORKINGS. NOW YOU",
    "DRIVE FOR CLIENTS WHO PAY IN CASH.",
    "CONTROLS",
    "D-PAD LEFT   STEER.",
    "D-PAD RIGHT",
    "A            ACCELERATE.",
    "B            BRAKE, THEN REVERSE.",
    "C            HANDBRAKE: THE BACK STEPS OUT.",
    "D            GET OUT, OR INTO THE NEAREST CAR.",
    "START        PAUSE.",
    "ON FOOT: LEFT AND RIGHT TURN YOU, UP WALKS,",
    "A RUNS, DOWN STEPS BACK.",
    "THE STREETS",
    "THE OLD QUAY IS THE FIRST DISTRICT: TERRACES TO",
    "THE NORTH, THE HIGH STREET AND ITS SHOPS ACROSS",
    "THE MIDDLE, LEDGER HOUSE IN ITS SQUARE, THE",
    "DOCKS AND THE PIER TO THE SOUTH. THE RADAR AT",
    "THE BOTTOM RIGHT TURNS WITH YOU: ROADS LIGHT,",
    "BUILDINGS DARK, THE SEA BLUE, OTHER CARS WHITE.",
    "THE TOWN",
    "TRAFFIC KEEPS LEFT AND WAITS BEHIND WHATEVER IS",
    "IN ITS WAY, INCLUDING YOU. PEOPLE DIVE CLEAR:",
    "NOBODY IS EVER HURT. ANY CAR CAN BE BORROWED",
    "FOR TAX PURPOSES. ITS DRIVER WILL GET OVER IT.",
    "A CAR CAN ONLY TAKE SO MUCH. THE BAR UNDER THE",
    "SPEED FILLS AS IT IS KNOCKED ABOUT, IT SMOKES,",
    "AND THEN IT IS WRITTEN OFF. FIND ANOTHER."
  ];
  const PRE_STYLE = 'margin:0 0 4px;font-family:"IBM Plex Mono",monospace;font-size:12.5px;' +
    "line-height:1.55;color:var(--muted);white-space:pre-wrap;";
  function manualHTML() {
    let html = "", body = "", open = false;
    for (let i = 0; i < MANUAL.length; i++) {
      const line = MANUAL[i];
      if (MANUAL_HEADS.indexOf(line) >= 0) {
        if (open) html += "<pre style='" + PRE_STYLE + "'>" + body + "</pre></section>";
        html += '<section><h2 class="sec-title">' + line + "</h2>";
        body = ""; open = true;
      } else body += (body ? "\n" : "") + line;
    }
    if (open) html += "<pre style='" + PRE_STYLE + "'>" + body + "</pre></section>";
    return html;
  }

  /* =====================================================================
     ASSETS
     ===================================================================== */
  const A = LEDGER_ON_SEA_ASSETS;
  const IX = A.idx, SIN = A.sin, DM = A.district, FID = A.floorId;
  const MAP = DM.size, MAPM = MAP - 1;
  const M_FLOOR = DM.floor, M_BH = DM.bh, M_BT = DM.bt, M_GT = DM.gt, M_FD = DM.fd, M_PROP = DM.prop, M_LANE = DM.lane;
  function loadPalette(g, p) {
    for (let i = 0; i < 256; i++) g.palSet(i, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
  }

  /* =====================================================================
     PURE
     The rules, at module scope so tools/test-ledger-on-sea.js can run them under node.
     A tile is 4096 across (TS bits), four metres. Angles are 16 bit (65536 a turn): 0 east,
     16384 south, as the map's y grows southward. The sine is the build's 1024 step table,
     out of 16384. Speeds are per tick: 512 is an eighth of a tile, 30 metres a second.
     ===================================================================== */
  const TS = 12, TILE = 1 << TS;
  function sinA(a) { return SIN[(a >> 6) & 1023]; }
  function cosA(a) { return SIN[((a >> 6) + 256) & 1023]; }
  function wrapA(a) { a &= 65535; return a >= 32768 ? a - 65536 : a; }
  /* what a car cannot drive through: a building, the sea, the edge of the map */
  function solidAt(x, y) {
    const tx = x >> TS, ty = y >> TS;
    if (((tx | ty) & ~MAPM) !== 0) return true;
    const i = (ty << 7) | tx;
    return M_BH[i] !== 0 || M_FLOOR[i] === FID.water;
  }
  function boxHits(x, y, r) {
    return solidAt(x - r, y - r) || solidAt(x + r, y - r) || solidAt(x - r, y + r) || solidAt(x + r, y + r);
  }
  /* v times k over 256, toward nothing from either side: a plain shift would leave a small
     negative speed where it was for ever */
  function scale(v, k) { return v < 0 ? -((-v * k) >> 8) : (v * k) >> 8; }
  const K_LEFT = 1, K_RIGHT = 2, K_GAS = 4, K_BRAKE = 8, K_HAND = 16;
  const TURN_REF = 96, DRAG = 253, HAND_KEEP = 246, HAND_TURN = 384, REVERSE = 3, BOUNCE = 2;
  /* one tick of a car: steering that needs speed and fades with it, the speed split into
     forward and sideways so the tyres can let go, one axis moved at a time so it slides along
     a wall. Returns how hard it hit something, 0 if it did not. */
  function carStep(c, keys, V, fx) {
    const speed = fx.abs(c.speed);
    /* steering first: it rises with speed from rest, then falls as the car runs out of grip to turn with */
    let turn = speed < TURN_REF ? (V.turn * speed) >> 7 : (V.turn * 3) >> 2;
    if (speed > TURN_REF * 3) turn = fx.div(V.turn * TURN_REF * 9, speed << 2) >> 8;
    let keep = V.keep;
    if (keys & K_HAND) { turn = (turn * HAND_TURN) >> 8; keep = HAND_KEEP; }
    if (c.speed < 0) turn = -turn;
    if (keys & K_LEFT) c.h = (c.h - turn) & 65535;
    if (keys & K_RIGHT) c.h = (c.h + turn) & 65535;
    /* then the speed it had, split along the way it now faces and across it: the part across is the slide */
    const s = sinA(c.h), co = cosA(c.h);
    let fwd = (c.vx * co + c.vy * s) >> 14, lat = (c.vy * co - c.vx * s) >> 14;
    /* the pedals: the brake reverses once the car has stopped */
    if (keys & K_GAS) fwd += fwd < 0 ? V.brake : (V.accel * (V.top + (V.top >> 2) - fwd)) >> 9;
    if (keys & K_BRAKE) {
      if (fwd > 8) fwd -= V.brake;
      else if (fwd > -fx.div(V.top, REVERSE << 8)) fwd -= V.accel >> 1;
    }
    if (keys & K_HAND) fwd = scale(fwd, 250);
    if (!(keys & (K_GAS | K_BRAKE))) fwd = scale(fwd, DRAG);
    if (fwd > V.top) fwd = V.top;
    lat = scale(lat, keep);
    c.slide = fx.abs(lat);
    const s2 = s, c2 = co;
    c.vx = (fwd * c2 - lat * s2) >> 14;
    c.vy = (fwd * s2 + lat * c2) >> 14;
    let hit = 0;
    const ox = c.x, oy = c.y;
    c.x += c.vx;
    if (boxHits(c.x, c.y, V.radius)) { c.x = ox; hit += fx.abs(c.vx); c.vx = -(c.vx >> BOUNCE); }
    c.y += c.vy;
    if (boxHits(c.x, c.y, V.radius)) { c.y = oy; hit += fx.abs(c.vy); c.vy = -(c.vy >> BOUNCE); }
    c.speed = (c.vx * c2 + c.vy * s2) >> 14;
    return hit;
  }
  /* miles an hour, for the dial: 512 a tick is 30 metres a second, 67 mph */
  function mphOf(speed) { return ((speed < 0 ? -speed : speed) * 134) >> 10; }

  /* --- the roads' rules. A lane tile says which way it runs: 1 north, 2 east, 3 south, 4 west;
     5 is a junction, where lanes cross. Traffic keeps left. --- */
  const DX = [0, 0, 1, 0, -1], DY = [0, -1, 0, 1, 0], DIR_A = [0, 49152, 0, 16384, 32768];
  function laneAt(tx, ty) { return ((tx | ty) & ~MAPM) !== 0 ? 0 : M_LANE[(ty << 7) | tx]; }
  function leftOf(d) { return d === 1 ? 4 : d - 1; }
  function rightOf(d) { return d === 4 ? 1 : d + 1; }
  /* from a junction tile, does turning to face d lead out onto a lane that runs that way */
  function canTurn(tx, ty, d) {
    for (let k = 1; k <= 8; k++) {
      const l = laneAt(tx + DX[d] * k, ty + DY[d] * k);
      if (l !== 5) return l === d;
    }
    return false;
  }
  /* where people walk: pavements and the park's paths */
  function paveAt(tx, ty) {
    if (((tx | ty) & ~MAPM) !== 0) return false;
    const f = M_FLOOR[(ty << 7) | tx];
    return (f >= FID.kerb0 && f <= FID.paving) || f === FID.path;
  }
  /* is (px, py) in the path of something at (x, y) heading h: within `far` ahead and `wide` to either side */
  function inPath(x, y, h, px, py, far, wide) {
    const dx = px - x, dy = py - y;
    if (dx > 12000 || dx < -12000 || dy > 12000 || dy < -12000) return false;
    const co = cosA(h), s = sinA(h);
    const a = (dx * co + dy * s) >> 14, l = (dy * co - dx * s) >> 14;
    return a > 0 && a < far && l > -wide && l < wide;
  }

  /* =====================================================================
     COVER
     46 x 40: the hatchback on the quay road, the town behind, a brown envelope in the sky.
     Its colours are copied into 96 to 119, which no other cover draws with, on every call.
     ===================================================================== */
  const COVER_BASE = 96, COVER_ROOM = 24, COVER_MAP = new Uint8Array(256), COVER_SRC = [];
  function coverColour(i) {
    if (i === 0) return 0;
    if (COVER_MAP[i] === 0) {
      if (COVER_SRC.length >= COVER_ROOM) throw new Error("ledger-on-sea: the menu cover draws with more than " + COVER_ROOM + " colours");
      COVER_MAP[i] = COVER_BASE + COVER_SRC.length; COVER_SRC.push(i);
    }
    return COVER_MAP[i];
  }
  /* the car's four tones of paint fold to two on the cover, to stay inside its colours */
  const COVER_FOLD = new Uint8Array(256);
  for (let i = 0; i < 256; i++) COVER_FOLD[i] = i;
  COVER_FOLD[IX.paint] = IX.paint + 1; COVER_FOLD[IX.paint + 3] = IX.paint + 2; COVER_FOLD[IX.car + 1] = IX.car;
  COVER_FOLD[IX.glass] = IX.glass + 1; COVER_FOLD[IX.glass + 3] = IX.glass + 2;
  for (let i = 0; i < 4; i++) COVER_FOLD[IX.iron + i] = IX.car;
  COVER_FOLD[IX.car + 4] = IX.car + 5; COVER_FOLD[IX.car + 8] = IX.car + 6;
  function coverSprite(spr) {
    const d = new Uint8Array(spr.data.length);
    for (let i = 0; i < d.length; i++) { d[i] = COVER_FOLD[spr.data[i]]; coverColour(d[i]); }
    return { w: spr.w, h: spr.h, ax: spr.ax, ay: spr.ay, data: d };
  }
  const CV_SKY = [coverColour(IX.sky + 3), coverColour(IX.sky + 9), coverColour(IX.sky + 14)];
  const CV_ROAD = coverColour(IX.road + 1), CV_LINE = coverColour(IX.road + 3), CV_PAVE = coverColour(IX.road + 7);
  const CV_BRICK = coverColour(IX.brickRed + 2), CV_STONE = coverColour(IX.stone + 2), CV_YEL = coverColour(IX.brickYel + 2), CV_WIN = coverColour(IX.pane + 1);
  const CV_LIT = coverColour(IX.pane + 2), CV_ENV = coverColour(IX.brown), CV_INK = coverColour(IX.ink), CV_SEA = coverColour(IX.water + 1);
  const CV_CAR = coverSprite(A.vehicles[0].sprites[6 * A.carSizes.length + 4]);    // from the quarter, 27 pixels a tile
  function drawCover(g, w, h, tick) {
    const t = tick | 0, p = A.palette;
    for (let k = 0; k < COVER_SRC.length; k++) { const i = COVER_SRC[k] * 3; g.palSet(COVER_BASE + k, p[i], p[i + 1], p[i + 2]); }
    for (let y = 0; y < 24; y++) g.hline(0, y, w, CV_SKY[y < 8 ? 0 : (y < 16 ? 1 : 2)]);
    /* the town: Ledger House over the roofs, a lit window that moves from floor to floor */
    g.rect(0, 12, 12, 12, CV_BRICK); g.rect(12, 15, 9, 9, CV_YEL); g.rect(21, 3, 9, 21, CV_STONE); g.rect(30, 13, 16, 11, CV_BRICK);
    for (let y = 5; y < 22; y += 3) for (let x = 22; x < 29; x += 2) g.pixel(x, y, CV_WIN);
    g.pixel(22 + (((t >> 5) * 2) % 8), 5 + (((t >> 6) % 6) * 3), CV_LIT);
    for (let x = 2; x < 11; x += 3) g.rect(x, 15, 2, 3, CV_WIN);
    for (let x = 32; x < 45; x += 4) g.rect(x, 16, 2, 3, CV_WIN);
    g.hline(0, 24, w, CV_PAVE); g.hline(0, 25, w, CV_PAVE);
    g.rect(0, 26, w, 14, CV_ROAD);
    for (let k = 0; k < 4; k++) g.rect(((k * 14 - ((t >> 1) % 14)) + 46) % 46, 32, 6, 1, CV_LINE);
    /* a brown envelope adrift over the roofs */
    const ex = 36 - ((t >> 4) & 1), ey = 4 + ((t >> 5) & 1);
    g.rect(ex, ey, 8, 5, CV_ENV); g.frame(ex, ey, 8, 5, CV_INK); g.pixel(ex + 3, ey + 2, CV_INK); g.pixel(ex + 4, ey + 2, CV_INK);
    g.hline(0, 39, w, CV_SEA);
    g.blit(CV_CAR, 20, 36 + (((t >> 3) & 3) === 0 ? 1 : 0), false, COVER_MAP);
  }

  /* =====================================================================
     TUNING
     ===================================================================== */
  const W = 320, H = 240, COLS = 160, HALF = 80;      // the ground is read at 160 columns two pixels wide; the walls at all 320
  const HOR = 100, FOC = 160;                 // the horizon's row; the pixels a tile spans one tile away
  const VIEW = 72 << 8;                       // how far the walls are walked, tiles in 24.8
  const CAM_BACK = 6400, CAM_H = 150, CAM_EASE = 3;   // behind the car, in 4096ths of a tile; its height, 256ths of a tile
  const NEAR = 48;                            // nothing nearer than this is drawn, 256ths of a tile
  const CAM_BACK_FOOT = 3600, CAM_H_FOOT = 130;       // the camera behind you on foot: closer, and a little lower
  const MODE_TITLE = 0, MODE_DRIVE = 1;
  const SPR_MAX = 176, CAR_MAX = 11, PED_MAX = 14, PUFF_MAX = 12;
  const HALF_T = TILE >> 1;
  /* traffic: how far ahead it aims, how fast it may turn, how close it comes to what is in front */
  const AI_AIM = 5200, AI_TURN = 520, AI_GAP = 7400, AI_WIDE = 2300;
  const BUMP = 2500;                          // two cars nearer than this are touching
  const WALK = 44, RUN = 78, BACK = 24, FOOT_TURN = 820, REACH = 5200;
  const WRECK = 100;                          // damage at which a car is written off
  const MSG_NONE = 0, MSG_TAKEN = 1, MSG_WRECK = 2, MSG_OWN = 3;
  const MSGS = ["", "COMMANDEERED FOR TAX PURPOSES", "WRITTEN OFF", "YOUR OWN CAR. HOW NOVEL"];

  ROM.register({
    id: "ledger-on-sea",
    title: TITLE,
    tagline: TAGLINE,
    blurb: BLURB,
    status: "playable",
    base: "games/ledger-on-sea/",
    buttons: { a: "GAS", b: "BRAKE", c: "HANDBRAKE", d: "IN / OUT" },
    cover: HOCUS.cover(drawCover),
    manual: manualHTML,
    pure: { sinA: sinA, cosA: cosA, wrapA: wrapA, solidAt: solidAt, boxHits: boxHits, carStep: carStep, mphOf: mphOf,
      laneAt: laneAt, leftOf: leftOf, rightOf: rightOf, canTurn: canTurn, paveAt: paveAt, inPath: inPath, DX: DX, DY: DY, DIR_A: DIR_A,
      K: { LEFT: K_LEFT, RIGHT: K_RIGHT, GAS: K_GAS, BRAKE: K_BRAKE, HAND: K_HAND }, TS: TS, manualLines: MANUAL, manualHeads: MANUAL_HEADS },

    create: function (api) {
      "use strict";
      const con = HOCUS(api);
      const gfx = con.gfx, snd = con.snd, fx = con.fx, rng = con.rng;
      loadPalette(gfx, A.palette);

      /* =================================================================
         STATE
         The town's cars are one pool: the one you drive (S.car, or -1 on foot), the ones
         you left, and the traffic (ai). People are another. Everything is made here once.
         ================================================================= */
      const S = { mode: MODE_TITLE, tick: 0, t: 0, paused: 0, over: 0, car: 0, msg: 0, msgT: 0, near: -1, dives: 0, taken: 0, wrecks: 0 };
      const me = { x: 0, y: 0, h: 0, step: 0, moving: 0 };
      const cam = { x: 0, y: 0, yaw: 0, h: CAM_H };
      const VEHS = A.vehicles, NPAINT = A.paints;
      const cars = [];
      for (let i = 0; i < CAR_MAX; i++) cars.push({ on: 0, x: 0, y: 0, vx: 0, vy: 0, h: 0, speed: 0, slide: 0, veh: 0, paint: 0, ai: 0, dir: 0, want: 0, inJ: 0, dmg: 0, shunt: 0, wait: 0, lost: 0, keep: 0 });
      const peds = [];
      for (let i = 0; i < PED_MAX; i++) peds.push({ on: 0, x: 0, y: 0, h: 0, tx: 0, ty: 0, dir: 1, st: 0, t: 0, coat: 0, ph: 0, vx: 0, vy: 0 });
      const puffs = [];
      for (let i = 0; i < PUFF_MAX; i++) puffs.push({ on: 0, x: 0, y: 0, z: 0, t: 0, dark: 0 });
      let weightSum = 0;
      for (let i = 0; i < VEHS.length; i++) weightSum += VEHS[i].weight;
      /* a table per paint that turns the first paint's four tones into that paint's */
      const REMAP = new Uint8Array(256 * NPAINT);
      for (let p = 0; p < NPAINT; p++) for (let i = 0; i < 256; i++) REMAP[p * 256 + i] = (i >= IX.paint && i < IX.paint + 4) ? i + p * 4 : i;

      function focusX() { return S.car >= 0 ? cars[S.car].x : me.x; }
      function focusY() { return S.car >= 0 ? cars[S.car].y : me.y; }
      function say(m) { S.msg = m; S.msgT = 150; }

      /* =================================================================
         CARS
         ================================================================= */
      function placeCar(k, tx, ty, ai) {
        const c = cars[k], d = laneAt(tx, ty);
        c.on = 1; c.x = (tx << TS) + HALF_T; c.y = (ty << TS) + HALF_T;
        c.dir = d >= 1 && d <= 4 ? d : 2; c.want = c.dir; c.h = DIR_A[c.dir];
        c.vx = 0; c.vy = 0; c.speed = 0; c.slide = 0; c.ai = ai; c.inJ = 0; c.dmg = 0; c.shunt = 0; c.wait = 0; c.lost = 0; c.keep = 0;
        let r = rng.range(weightSum), v = 0;
        while (v + 1 < VEHS.length && r >= VEHS[v].weight) { r -= VEHS[v].weight; v++; }
        c.veh = v;
        c.paint = rng.range(NPAINT);
        if (v === 4) c.paint = 3;                        // a cab is black
      }
      function carNear(x, y, range, skip) {
        for (let j = 0; j < CAR_MAX; j++) {
          const o = cars[j];
          if (!o.on || j === skip) continue;
          if (fx.abs(o.x - x) < range && fx.abs(o.y - y) < range) return true;
        }
        return false;
      }
      /* traffic comes and goes out of sight: a free place in the pool is filled on a lane some
         way off, and a car left far behind is taken away */
      function traffic() {
        const fxt = focusX() >> TS, fyt = focusY() >> TS;
        for (let k = 0; k < CAR_MAX; k++) {
          const c = cars[k];
          if (!c.on || k === S.car) continue;
          const far = fx.abs((c.x >> TS) - fxt) + fx.abs((c.y >> TS) - fyt);
          if (far > (c.keep ? 60 : 44) || (c.ai && c.lost > 120)) c.on = 0;
        }
        if ((S.tick & 7) !== 0) return;
        let free = -1;
        for (let k = 0; k < CAR_MAX; k++) if (!cars[k].on && k !== S.car) { free = k; break; }
        if (free < 0) return;
        for (let n = 0; n < 4; n++) {
          const dx = rng.range(57) - 28, dy = rng.range(57) - 28;
          if (fx.abs(dx) < 11 && fx.abs(dy) < 11) continue;
          const tx = fxt + dx, ty = fyt + dy, l = laneAt(tx, ty);
          if (l < 1 || l > 4) continue;
          if (carNear((tx << TS) + HALF_T, (ty << TS) + HALF_T, 3 * TILE, -1)) continue;
          placeCar(free, tx, ty, 1);
          return;
        }
      }
      /* what is in this car's way: 0 nothing, 1 other traffic, 2 something that will not move for
         it (your car, a parked one, a wreck, someone in the road, you on foot) */
      function blocked(c, k) {
        let by = 0;
        for (let j = 0; j < CAR_MAX; j++) {
          const o = cars[j];
          if (!o.on || j === k || !inPath(c.x, c.y, c.h, o.x, o.y, AI_GAP, AI_WIDE)) continue;
          if (!o.ai) return 2;
          by = 1;
        }
        for (let j = 0; j < PED_MAX; j++) {
          const p = peds[j];
          if (p.on && inPath(c.x, c.y, c.h, p.x, p.y, 6000, 1700)) return 2;
        }
        if (S.car < 0 && inPath(c.x, c.y, c.h, me.x, me.y, 6000, 1700)) return 2;
        return by;
      }
      /* a traffic car: it reads the lane under it for its direction, picks a way through each
         junction as it enters, aims a little ahead along its lane and turns toward that, and
         waits for whatever is in front. Knocked, it coasts as a car does until it settles. */
      function aiCar(c, k) {
        const V = VEHS[c.veh];
        if (c.dmg >= WRECK) { carStep(c, 0, V, fx); return; }
        if (c.shunt > 0) { c.shunt--; carStep(c, 0, V, fx); return; }
        const tx = c.x >> TS, ty = c.y >> TS, ln = laneAt(tx, ty);
        if (ln >= 1 && ln <= 4) { c.dir = ln; c.inJ = 0; c.lost = 0; }
        else if (ln === 5) {
          c.lost = 0;
          if (c.inJ === 0) {
            c.inJ = 1;
            const r = rng.range(4);
            c.want = r === 0 ? leftOf(c.dir) : (r === 1 ? rightOf(c.dir) : c.dir);
          }
          const ahead = laneAt(tx + DX[c.dir], ty + DY[c.dir]);
          if (c.want !== c.dir && canTurn(tx, ty, c.want)) c.dir = c.want;
          else if (ahead !== 5 && ahead !== c.dir) {
            /* the road ahead ends or runs the other way: take whichever turn there is */
            if (canTurn(tx, ty, leftOf(c.dir))) c.dir = leftOf(c.dir);
            else if (canTurn(tx, ty, rightOf(c.dir))) c.dir = rightOf(c.dir);
          }
        } else c.lost++;
        const d = c.dir;
        let ax = (tx << TS) + HALF_T, ay = (ty << TS) + HALF_T;
        if (d === 2 || d === 4) ax = c.x + DX[d] * AI_AIM; else ay = c.y + DY[d] * AI_AIM;
        const co = cosA(c.h), s = sinA(c.h), wx = ax - c.x, wy = ay - c.y;
        const cross = (co * wy - s * wx) >> 14, dot = (co * wx + s * wy) >> 14;
        let turn = cross >> 3;
        if (dot < 0) turn = cross < 0 ? -AI_TURN : AI_TURN;
        if (turn > AI_TURN) turn = AI_TURN; else if (turn < -AI_TURN) turn = -AI_TURN;
        if (c.speed < 32) turn = (turn * c.speed) >> 5;
        c.h = (c.h + turn) & 65535;
        let tgt = (V.top * 108) >> 8;
        if (cross > 1800 || cross < -1800) tgt >>= 1;
        const by = blocked(c, k);
        if (by === 2) {
          /* it waits, and says so now and then */
          tgt = 0; c.wait++;
          if ((c.wait % 150) === 70 && fx.abs(c.x - focusX()) + fx.abs(c.y - focusY()) < 12 * TILE) snd.note(1, 392 + (k & 3) * 30, 12, 26, 0);
        } else if (by === 1) {
          c.wait++;
          if (c.wait < 200) tgt = 0; else if (c.wait > 260) c.wait = 0;      // two cars each waiting on the other: creep, then wait again
        } else c.wait = 0;
        const dv = tgt - c.speed;
        c.speed += dv > 5 ? 5 : (dv < -12 ? -12 : dv);
        const c2 = cosA(c.h), s2 = sinA(c.h);
        c.vx = (c2 * c.speed) >> 14; c.vy = (s2 * c.speed) >> 14;
        if (boxHits(c.x + c.vx, c.y + c.vy, 900)) { c.speed = 0; c.vx = 0; c.vy = 0; c.lost += 3; }
        else { c.x += c.vx; c.y += c.vy; }
        c.slide = 0;
      }
      function nudge(c, dx, dy) {
        if (!boxHits(c.x + dx, c.y, 900)) c.x += dx;
        if (!boxHits(c.x, c.y + dy, 900)) c.y += dy;
      }
      function hurt(c, k, by) {
        if (by <= 0 || c.dmg >= WRECK) return;
        c.dmg += by;
        if (c.dmg >= WRECK) {
          c.dmg = WRECK; c.ai = 0; S.wrecks++;
          snd.note(3, 90, 22, 60, 1);
          if (k === S.car) say(MSG_WRECK);
        }
      }
      /* cars against cars: pushed apart by their weights, the closing speed shared out the same
         way, and both the worse for it */
      function bumps() {
        for (let i = 0; i < CAR_MAX; i++) {
          const a = cars[i];
          if (!a.on) continue;
          for (let j = i + 1; j < CAR_MAX; j++) {
            const b = cars[j];
            if (!b.on) continue;
            const dx = b.x - a.x, dy = b.y - a.y;
            if (dx > BUMP || dx < -BUMP || dy > BUMP || dy < -BUMP) continue;
            const d = fx.dist(dx, dy);
            if (d >= BUMP || d === 0) continue;
            const nx = fx.div(dx, d), ny = fx.div(dy, d);            // the way from a to b, out of 256
            const ma = VEHS[a.veh].mass, mb = VEHS[b.veh].mass;
            const sa = fx.div(mb, ma + mb), sb = 256 - sa;           // a's share of the shove is b's weight
            const gap = BUMP - d;
            nudge(a, -((nx * gap * sa) >> 16), -((ny * gap * sa) >> 16));
            nudge(b, (nx * gap * sb) >> 16, (ny * gap * sb) >> 16);
            const rv = ((b.vx - a.vx) * nx + (b.vy - a.vy) * ny) >> 8;
            if (rv >= 0) continue;
            const hit = -rv;
            a.vx -= (nx * hit * sa) >> 16; a.vy -= (ny * hit * sa) >> 16;
            b.vx += (nx * hit * sb) >> 16; b.vy += (ny * hit * sb) >> 16;
            if (a.ai && hit > 24) a.shunt = 26;
            if (b.ai && hit > 24) b.shunt = 26;
            if (hit > 70) {
              hurt(a, i, hit >> 5); hurt(b, j, hit >> 5);
              if (i === S.car || j === S.car) snd.note(3, 160, 8, 50, 1);
            }
          }
        }
      }
      function smokeFrom(c) {
        if (c.dmg < 45 || ((S.tick + (c.x >> 6)) & 7) !== 0) return;
        for (let i = 0; i < PUFF_MAX; i++) {
          const p = puffs[i];
          if (p.on) continue;
          p.on = 1; p.x = c.x + ((cosA(c.h) * 1500) >> 14); p.y = c.y + ((sinA(c.h) * 1500) >> 14);
          p.z = 60; p.t = 0; p.dark = c.dmg > 75 ? 1 : 0;
          return;
        }
      }

      /* =================================================================
         PEOPLE
         They walk the pavements tile to tile and dive clear of anything coming at them.
         Nobody is ever hit: a car that reaches one finds them already out of the way.
         ================================================================= */
      function placePed(k, tx, ty) {
        const p = peds[k];
        p.on = 1; p.x = (tx << TS) + HALF_T; p.y = (ty << TS) + HALF_T; p.tx = tx; p.ty = ty;
        p.dir = 1 + rng.range(4); p.h = DIR_A[p.dir]; p.st = 0; p.t = 0; p.coat = rng.range(NPAINT); p.ph = rng.range(256); p.vx = 0; p.vy = 0;
      }
      function people() {
        const fxt = focusX() >> TS, fyt = focusY() >> TS;
        for (let k = 0; k < PED_MAX; k++) {
          const p = peds[k];
          if (p.on && fx.abs((p.x >> TS) - fxt) + fx.abs((p.y >> TS) - fyt) > 40) p.on = 0;
        }
        if ((S.tick & 7) !== 4) return;
        let free = -1;
        for (let k = 0; k < PED_MAX; k++) if (!peds[k].on) { free = k; break; }
        if (free < 0) return;
        for (let n = 0; n < 4; n++) {
          const dx = rng.range(45) - 22, dy = rng.range(45) - 22;
          if (fx.abs(dx) < 7 && fx.abs(dy) < 7) continue;
          if (!paveAt(fxt + dx, fyt + dy)) continue;
          placePed(free, fxt + dx, fyt + dy);
          return;
        }
      }
      function pedStep(p) {
        if (p.st === 1) {
          /* diving: sideways out of the car's way, not into a wall */
          if (!solidAt(p.x + p.vx, p.y + p.vy)) { p.x += p.vx; p.y += p.vy; }
          if (--p.t <= 0) { p.st = 2; p.t = 50; }
          return;
        }
        if (p.st === 2) { if (--p.t <= 0) p.st = 0; return; }
        for (let j = 0; j < CAR_MAX; j++) {
          const c = cars[j];
          if (!c.on || (c.speed < 50 && c.speed > -50)) continue;
          const ch = c.speed < 0 ? (c.h + 32768) & 65535 : c.h;
          if (!inPath(c.x, c.y, ch, p.x, p.y, 9000, 2000)) continue;
          const co = cosA(ch), s = sinA(ch);
          const l = ((p.y - c.y) * co - (p.x - c.x) * s) >> 14;
          const side = l > 0 || (l === 0 && (p.ph & 1) === 1) ? 1 : -1;
          p.vx = (-s * side * 170) >> 14; p.vy = (co * side * 170) >> 14;
          p.st = 1; p.t = 14; S.dives++;
          if (j === S.car) snd.note(1, 880, 5, 34, 1);
          return;
        }
        const gx = (p.tx << TS) + HALF_T + ((p.ph & 15) - 8) * 70, gy = (p.ty << TS) + HALF_T + (((p.ph >> 4) & 15) - 8) * 70;
        const dx = gx - p.x, dy = gy - p.y;
        if (dx < 40 && dx > -40 && dy < 40 && dy > -40) {
          if (!paveAt(p.tx, p.ty)) {
            /* left in the road (a driver turned out of a car, someone who dived): make for the nearest pavement */
            for (let r = 1; r <= 4; r++) for (let q = 1; q <= 4; q++) {
              if (paveAt(p.tx + DX[q] * r, p.ty + DY[q] * r)) { p.dir = q; p.tx += DX[q] * r; p.ty += DY[q] * r; return; }
            }
            p.on = 0;
            return;
          }
          /* at the tile: on ahead if the pavement goes on, else round the corner, else back */
          const r = rng.range(8);
          const a = r === 0 ? leftOf(p.dir) : (r === 1 ? rightOf(p.dir) : p.dir);
          const b = r === 0 ? p.dir : leftOf(p.dir), c3 = rightOf(p.dir), back = leftOf(leftOf(p.dir));
          let nd = back;
          if (paveAt(p.tx + DX[a], p.ty + DY[a])) nd = a;
          else if (paveAt(p.tx + DX[b], p.ty + DY[b])) nd = b;
          else if (paveAt(p.tx + DX[c3], p.ty + DY[c3])) nd = c3;
          if (paveAt(p.tx + DX[nd], p.ty + DY[nd])) { p.dir = nd; p.tx += DX[nd]; p.ty += DY[nd]; }
          return;
        }
        p.x += dx > 22 ? 22 : (dx < -22 ? -22 : dx);
        p.y += dy > 22 ? 22 : (dy < -22 ? -22 : dy);
        const adx = dx < 0 ? -dx : dx, ady = dy < 0 ? -dy : dy;
        p.h = adx > ady ? (dx > 0 ? 0 : 32768) : (dy > 0 ? 16384 : 49152);
      }

      /* =================================================================
         YOU, ON FOOT
         ================================================================= */
      function walk() {
        const h = con.input.held;
        if (h.left) me.h = (me.h - FOOT_TURN) & 65535;
        if (h.right) me.h = (me.h + FOOT_TURN) & 65535;
        let v = 0;
        if (h.up || h.a) v = h.a ? RUN : WALK;
        else if (h.down || h.b) v = -BACK;
        me.moving = v !== 0 ? 1 : 0;
        if (v !== 0) {
          me.step += v > 0 ? v : -v;
          const dx = (cosA(me.h) * v) >> 14, dy = (sinA(me.h) * v) >> 14;
          if (!boxHits(me.x + dx, me.y, 360)) me.x += dx;
          if (!boxHits(me.x, me.y + dy, 360)) me.y += dy;
        }
        /* a car is not walked through, and one that rolls into you moves you aside */
        for (let j = 0; j < CAR_MAX; j++) {
          const c = cars[j];
          if (!c.on) continue;
          const dx = me.x - c.x, dy = me.y - c.y;
          if (dx > 1500 || dx < -1500 || dy > 1500 || dy < -1500) continue;
          const d = fx.dist(dx, dy);
          if (d >= 1500 || d === 0) continue;
          const px = (fx.div(dx, d) * (1500 - d)) >> 8, py = (fx.div(dy, d) * (1500 - d)) >> 8;
          if (!boxHits(me.x + px, me.y, 360)) me.x += px;
          if (!boxHits(me.x, me.y + py, 360)) me.y += py;
        }
      }
      function nearestCar() {
        let best = -1, bd = REACH;
        for (let j = 0; j < CAR_MAX; j++) {
          const c = cars[j];
          if (!c.on) continue;
          const d = fx.dist(c.x - me.x, c.y - me.y);
          if (d < bd) { bd = d; best = j; }
        }
        return best;
      }
      function getIn(k) {
        const c = cars[k];
        if (c.ai) {
          /* its driver steps out onto the road, unhurt and unimpressed */
          let slot = 0, far = -1;
          for (let j = 0; j < PED_MAX; j++) {
            const p = peds[j];
            if (!p.on) { slot = j; break; }
            const d = fx.abs(p.x - me.x) + fx.abs(p.y - me.y);
            if (d > far) { far = d; slot = j; }                    // nobody spare: the furthest away is called on
          }
          const dr = peds[slot];
          placePed(slot, me.x >> TS, me.y >> TS);
          dr.x = me.x; dr.y = me.y; dr.st = 2; dr.t = 70;
          S.taken++;
          say(MSG_TAKEN);
        } else if (c.dmg < WRECK && S.taken === 0) say(MSG_OWN);
        c.ai = 0; c.keep = 1; c.shunt = 0; c.wait = 0;
        S.car = k;
        setCamHeight(CAM_H);
        snd.note(1, 330, 6, 40, 1);
      }
      function getOut() {
        const c = cars[S.car];
        if (c.speed > 60 || c.speed < -60) return;
        /* out of the driver's door, on the right; the other side or behind if a wall is there */
        const rx = -sinA(c.h), ry = cosA(c.h);
        let x = c.x + ((rx * 2500) >> 14), y = c.y + ((ry * 2500) >> 14);
        if (boxHits(x, y, 360)) { x = c.x - ((rx * 2500) >> 14); y = c.y - ((ry * 2500) >> 14); }
        if (boxHits(x, y, 360)) { x = c.x - ((cosA(c.h) * 3600) >> 14); y = c.y - ((sinA(c.h) * 3600) >> 14); }
        if (boxHits(x, y, 360)) return;
        me.x = x; me.y = y; me.h = c.h; me.step = 0; me.moving = 0;
        c.vx = 0; c.vy = 0; c.speed = 0;
        S.car = -1;
        setCamHeight(CAM_H_FOOT);
        snd.note(1, 262, 6, 40, 1);
      }

      /* =================================================================
         CAMERA
         behind you on its own slower heading, pulled in when a wall is in the way
         ================================================================= */
      function camPlace() {
        const co = cosA(cam.yaw), s = sinA(cam.yaw), bx = focusX(), by = focusY();
        const full = S.car >= 0 ? CAM_BACK : CAM_BACK_FOOT;
        let back = full;
        /* step back from the focus and stop short of the first wall */
        for (let k = 1; k <= 8; k++) {
          const d = (full * k) >> 3;
          if (boxHits(bx - ((co * d) >> 14), by - ((s * d) >> 14), 500)) { back = (full * (k - 1)) >> 3; break; }
        }
        if (back < 1200) back = 1200;
        cam.x = bx - ((co * back) >> 14); cam.y = by - ((s * back) >> 14);
      }
      function camStep() {
        const want = S.car >= 0 ? cars[S.car].h : me.h;
        cam.yaw = (cam.yaw + (wrapA(want - cam.yaw) >> CAM_EASE)) & 65535;
        camPlace();
      }

      /* =================================================================
         RENDER
         ================================================================= */
      const frame = gfx.surface(W, H), F = frame.data;
      const FF = A.floors.full, FMID = A.floors.mid, FFLAT = A.floors.flat;
      const WF = A.walls.full, WMID = A.walls.mid, WFLAT = A.walls.flat, SH = A.shade;
      const WFD = A.walls.fullDark, WMIDD = A.walls.midDark, WFLATD = A.walls.flatDark;
      const zcol = new Int32Array(W), colK = new Int32Array(W);
      const rowD = new Int32Array(H), rowS = new Int32Array(H), rowLv = new Uint8Array(H), skyRow = new Uint8Array(H);
      const seen = new Uint16Array(MAP * MAP);
      let frameId = 0, cxq = 0, cyq = 0, fxq = 0, fyq = 0, rxq = 0, ryq = 0;
      let cWall = 0, cFloor = 0, cSteps = 0, cSprite = 0;
      /* sprites met this frame: screen x and the ground's y, depth, what kind, which one */
      const SP_X = new Int32Array(SPR_MAX), SP_Y = new Int32Array(SPR_MAX), SP_Z = new Int32Array(SPR_MAX), SP_K = new Int32Array(SPR_MAX), SP_O = new Int32Array(SPR_MAX);
      const SK_PROP = 1, SK_CAR = 2, SK_PED = 3, SK_ME = 4, SK_PUFF = 5;
      /* street furniture: how far off the middle of its tile each kind stands, and how far away it is still drawn */
      const PROP_OFF = new Int32Array(A.propCount), PROP_FAR = new Int32Array(A.propCount);
      for (let k = 0; k < A.propCount; k++) {
        PROP_OFF[k] = A.props[k].off * (TILE >> 3);
        PROP_FAR[k] = A.props[k].far > 0 ? fx.div(FOC, A.props[k].far) : VIEW;
        if (PROP_FAR[k] > VIEW) PROP_FAR[k] = VIEW;
      }
      let nSp = 0;
      for (let i = 0; i < W; i++) colK[i] = fx.div(i * 2 + 1 - W, W);                   // the column's place across the view, -256 to 256
      /* sixteen bands of sky down to the horizon (5191 over 32768 is 16 over HOR + 1) */
      for (let y = 0; y < H; y++) { const b = (y * 5191) >> 15; skyRow[y] = IX.sky + (b > 15 ? 15 : b); }
      /* the ground's tables for the camera's height: each row's distance, its step from column to
         column, and which of the three sizes of texture it is read from */
      function setCamHeight(h) {
        cam.h = h;
        for (let y = 0; y < H; y++) {
          if (y <= HOR) { rowD[y] = 0; rowS[y] = 0; rowLv[y] = 2; continue; }
          const d = fx.div(h * FOC, y - HOR);            // tiles in 16.16: h is 24.8, so h * FOC * 256 over the rows
          rowD[y] = d;
          rowS[y] = fx.div(d, HALF) >> 8;
          rowLv[y] = rowS[y] < 6000 ? 0 : (rowS[y] < 26000 ? 1 : 2);
        }
      }
      setCamHeight(CAM_H);

      function addSprite(kind, obj, wx, wy, far) {
        if (nSp >= SPR_MAX) return;
        const dx = (wx - cam.x) >> 4, dy = (wy - cam.y) >> 4;
        const zf = (dx * fxq + dy * fyq) >> 14;
        if (zf < NEAR || zf > far) return;
        const side = (dx * rxq + dy * ryq) >> 14;
        const sx = 160 + ((fx.div(side, zf) * FOC) >> 8);
        if (sx < -120 || sx > W + 120) return;
        SP_X[nSp] = sx; SP_Z[nSp] = zf; SP_K[nSp] = kind; SP_O[nSp] = obj;
        SP_Y[nSp] = HOR + ((fx.div(cam.h, zf) * FOC) >> 8);
        nSp++;
      }
      /* a strip of wall: column i from row y0 to y1, the building on tile mi met at distance t on
         the face given, u texels along it */
      function wallStrip(i, y0, y1, mi, t, face, u) {
        const up = M_BT[mi], gr = (M_GT[mi] !== 0 && M_FD[mi] === face) ? M_GT[mi] : up + 1;
        const dark = face === 0 || face === 1;
        const vstep = (t * 819) >> 4;                    // texels a row, 16.16: a tile is 32 texels and FOC rows at one tile
        let vf = (cam.h << 13) + (HOR - y0) * vstep - (vstep >> 1);
        let o = y0 * W + i, y = y0;
        cWall += y1 - y0;
        const G = 32 << 16;                              // where the ground floor ends, in texels 16.16
        if (vstep > (10 << 16)) {
          /* far: one colour a storey */
          const TF = dark ? WFLATD : WFLAT, cu = TF[up], cg = TF[gr];
          for (; y < y1 && vf >= G; y++, o += W, vf -= vstep) F[o] = cu;
          for (; y < y1; y++, o += W) F[o] = cg;
        } else if (vstep > (5 << 15)) {
          /* middling: the texture an eighth the size; the storeys above, then the ground floor */
          const TM = dark ? WMIDD : WMID, um = u >> 2, bu = (up << 6) | um, bg = (gr << 6) | um;
          for (; y < y1 && vf >= G; y++, o += W, vf -= vstep) F[o] = TM[bu | ((7 - ((vf >> 18) & 7)) << 3)];
          for (; y < y1; y++, o += W, vf -= vstep) F[o] = TM[bg | ((7 - (vf < 0 ? 0 : (vf >> 18) & 7)) << 3)];
        } else {
          const TX = dark ? WFD : WF, bu = (up << 10) | u, bg = (gr << 10) | u;
          for (; y < y1 && vf >= G; y++, o += W, vf -= vstep) F[o] = TX[bu | ((31 - ((vf >> 16) & 31)) << 5)];
          for (; y < y1; y++, o += W, vf -= vstep) F[o] = TX[bg | ((31 - (vf < 0 ? 0 : (vf >> 16) & 31)) << 5)];
        }
      }
      function walls() {
        frameId = (frameId + 1) & 65535;
        if (frameId === 0) { seen.fill(0); frameId = 1; }
        nSp = 0; cWall = 0; cSteps = 0;
        const INK = IX.ink;
        for (let i = 0; i < W; i++) {
          const rdx = fxq + ((rxq * colK[i]) >> 8), rdy = fyq + ((ryq * colK[i]) >> 8);
          const adx = rdx < 0 ? -rdx : rdx, ady = rdy < 0 ? -rdy : rdy;
          const ddx = adx < 12 ? (1 << 28) : fx.div(16384, adx), ddy = ady < 12 ? (1 << 28) : fx.div(16384, ady);
          const stepX = rdx < 0 ? -1 : 1, stepY = rdy < 0 ? -1 : 1;
          let mapX = cxq >> 8, mapY = cyq >> 8;
          let sideX = adx < 12 ? (1 << 28) : (((rdx < 0 ? (cxq & 255) : 256 - (cxq & 255)) * ddx) >> 8);
          let sideY = ady < 12 ? (1 << 28) : (((rdy < 0 ? (cyq & 255) : 256 - (cyq & 255)) * ddy) >> 8);
          let yt = H, first = true, n = 0;
          zcol[i] = 1 << 28;
          while (n++ < 220) {
            let t = 0, side = 0;
            if (sideX < sideY) { t = sideX; sideX += ddx; mapX += stepX; } else { t = sideY; sideY += ddy; mapY += stepY; side = 1; }
            if (t > VIEW || ((mapX | mapY) & ~MAPM) !== 0) break;
            const mi = (mapY << 7) | mapX;
            cSteps++;
            if (M_PROP[mi] !== 0 && seen[mi] !== frameId) {
              /* street furniture: what it is in the low six bits, the way it faces in the top two;
                 it stands off the middle of its tile, toward its front or its back */
              const pv = M_PROP[mi], pk = (pv & 63) - 1, pf = (pv >> 6) + 1;
              seen[mi] = frameId;
              addSprite(SK_PROP, pv, (mapX << TS) + HALF_T + DX[pf] * PROP_OFF[pk], (mapY << TS) + HALF_T + DY[pf] * PROP_OFF[pk], PROP_FAR[pk]);
            }
            const hgt = M_BH[mi];
            if (hgt === 0) continue;
            const tt = t < NEAR ? NEAR : t;
            const inv = fx.div(FOC << 8, tt);            // pixels a tile at this distance, 24.8
            const yT = HOR - ((((hgt << 8) - cam.h) * inv) >> 16);
            let y1 = yt;
            if (first) {
              const yB = HOR + ((cam.h * inv) >> 16);
              zcol[i] = t; y1 = yB < H ? yB : H; first = false;
            }
            const y0 = yT < 0 ? 0 : yT;
            if (y0 < y1) {
              let face = 0, u = 0;
              if (side === 0) { u = ((cyq + ((rdy * tt) >> 14)) & 255) >> 3; face = stepX > 0 ? 3 : 1; if (face === 1) u = 31 - u; }
              else { u = ((cxq + ((rdx * tt) >> 14)) & 255) >> 3; face = stepY > 0 ? 0 : 2; if (face === 0) u = 31 - u; }
              wallStrip(i, y0, y1, mi, tt, face, u);
              if (yT >= 0) F[y0 * W + i] = INK;                    // the roof's edge
              yt = y0;
              if (yt <= 0) break;
            }
          }
        }
      }
      /* the sky in bands, then the ground, every row under the horizon, before the walls are stood
         on it. A row is one distance away, so its texture size is chosen once: full near, an
         eighth further off, one colour a tile far away. */
      function ground() {
        cFloor = 0;
        cxq = cam.x >> 4; cyq = cam.y >> 4;
        fxq = cosA(cam.yaw); fyq = sinA(cam.yaw); rxq = -fyq; ryq = fxq;
        const cx16 = cam.x << 4, cy16 = cam.y << 4, VOID = FFLAT[FID.water];
        for (let y = 0, o = 0; y <= HOR; y++) { const c = skyRow[y]; for (let x = 0; x < W; x++, o++) F[o] = c; }
        for (let y = HOR + 1; y < H; y++) {
          const d = rowD[y], st = rowS[y], lv = rowLv[y];
          const sx = (rxq * st) >> 14, sy = (ryq * st) >> 14;
          let px = cx16 + ((fxq >> 2) * (d >> 4) >> 8) - sx * HALF + (sx >> 1);
          let py = cy16 + ((fyq >> 2) * (d >> 4) >> 8) - sy * HALF + (sy >> 1);
          let o = y * W;
          cFloor += COLS;
          if (lv === 0) {
            for (let i = 0; i < COLS; i++, px += sx, py += sy, o += 2) {
              const tx = px >> 16, ty = py >> 16;
              const c = ((tx | ty) & ~MAPM) === 0 ? FF[(M_FLOOR[(ty << 7) | tx] << 8) | ((py >> 8) & 240) | ((px >> 12) & 15)] : VOID;
              F[o] = c; F[o + 1] = c;
            }
          } else if (lv === 1) {
            for (let i = 0; i < COLS; i++, px += sx, py += sy, o += 2) {
              const tx = px >> 16, ty = py >> 16;
              const c = ((tx | ty) & ~MAPM) === 0 ? FMID[(M_FLOOR[(ty << 7) | tx] << 4) | ((py >> 12) & 12) | ((px >> 14) & 3)] : VOID;
              F[o] = c; F[o + 1] = c;
            }
          } else {
            for (let i = 0; i < COLS; i++, px += sx, py += sy, o += 2) {
              const tx = px >> 16, ty = py >> 16;
              const c = ((tx | ty) & ~MAPM) === 0 ? FFLAT[M_FLOOR[(ty << 7) | tx]] : VOID;
              F[o] = c; F[o + 1] = c;
            }
          }
        }
      }
      /* a sprite standing on (x, y), its colours through the table at ro (a car's paint, a coat):
         hidden column by column where a wall is nearer */
      function sblit(spr, x, y, zf, flip, ro) {
        const w = spr.w, h = spr.h, d = spr.data, x0 = x - (flip ? w - 1 - spr.ax : spr.ax), y0 = y - spr.ay;
        for (let sx = 0; sx < w; sx++) {
          const X = x0 + sx;
          if (X < 0 || X >= W || zf > zcol[X]) continue;
          const u = flip ? w - 1 - sx : sx;
          cSprite += h;
          for (let sy = 0; sy < h; sy++) {
            const Y = y0 + sy;
            if (Y < 0) continue;
            if (Y >= H) break;
            const v = d[sy * w + u];
            if (v !== 0) F[Y * W + X] = REMAP[ro + v];
          }
        }
      }
      /* the same at twice the size, for street furniture close to. Not every pixel as four alike:
         where a pixel's neighbours above and beside agree with each other and not with it, that
         corner takes their colour (Scale2x), so a slanting edge stays a slant and does not
         turn into a staircase of blocks. */
      function sblit2(spr, x, y, zf, flip) {
        const w = spr.w, h = spr.h, d = spr.data, x0 = x - (flip ? w - 1 - spr.ax : spr.ax) * 2, y0 = y - spr.ay * 2;
        for (let c = 0; c < w; c++) {
          const X = x0 + c * 2;
          if (X + 1 < 0 || X >= W) continue;
          const okL = X >= 0 && zf <= zcol[X], okR = X + 1 < W && zf <= zcol[X + 1];
          if (!okL && !okR) continue;
          const u = flip ? w - 1 - c : c, ul = flip ? u + 1 : u - 1, ur = flip ? u - 1 : u + 1;
          const hasL = ul >= 0 && ul < w, hasR = ur >= 0 && ur < w;
          cSprite += h * 2;
          for (let v = 0; v < h; v++) {
            const Y = y0 + v * 2;
            if (Y + 1 < 0) continue;
            if (Y >= H) break;
            const o = v * w, e = d[o + u];
            const up = v > 0 ? d[o - w + u] : 0, dn = v + 1 < h ? d[o + w + u] : 0, lf = hasL ? d[o + ul] : 0, rt = hasR ? d[o + ur] : 0;
            let e0 = e, e1 = e, e2 = e, e3 = e;
            if (up !== dn && lf !== rt) {
              if (lf === up) e0 = lf;
              if (up === rt) e1 = rt;
              if (lf === dn) e2 = lf;
              if (dn === rt) e3 = rt;
            }
            if (Y >= 0) {
              const q = Y * W + X;
              if (okL && e0 !== 0) F[q] = e0;
              if (okR && e1 !== 0) F[q + 1] = e1;
            }
            if (Y + 1 < H) {
              const q = (Y + 1) * W + X;
              if (okL && e2 !== 0) F[q] = e2;
              if (okR && e3 !== 0) F[q + 1] = e3;
            }
          }
        }
      }
      /* an upright bar of metal from row ya down to yb, w wide about x: lit on its left, dark on
         its right, an ink line each side once it is wide enough to have sides */
      function bar(x, w, ya, yb, zf) {
        const xl = x - (w >> 1), a = ya < 0 ? 0 : ya, b = yb > H ? H : yb, M = IX.metal;
        if (b <= a) return;
        for (let k = (w >= 2 ? -1 : 0); k <= (w >= 2 ? w : w - 1); k++) {
          const X = xl + k;
          if (X < 0 || X >= W || zf > zcol[X]) continue;
          const col = k < 0 || k >= w ? IX.ink : (w === 1 ? M + 2 : (k * 3 < w ? M + 3 : (k * 3 >= w * 2 ? M + 1 : M + 2)));
          cSprite += b - a;
          for (let Y = a, o = a * W + X; Y < b; Y++, o += W) F[o] = col;
        }
      }
      /* a lamp post's column, hgt 256ths of a tile tall, on a plinth: it returns the row of its top */
      function pole(x, y, px8, zf, hgt) {
        const top = y - ((px8 * hgt) >> 16), ph = (px8 * 56) >> 16;
        let w = (px8 * 9) >> 16, pw = (px8 * 17) >> 16;
        if (w < 1) w = 1;
        if (pw <= w) { bar(x, w, top, y, zf); return top; }
        bar(x, w, top, y - ph, zf);
        bar(x, pw, y - ph, y, zf);
        return top;
      }
      /* a soft dark patch on the road under a car */
      function shadow(x, y, wpx, zf) {
        const rx = wpx >> 1, ry = (wpx >> 3) + 1, rr = ry * ry;
        for (let dy = -ry; dy <= ry; dy++) {
          const Y = y + dy;
          if (Y < 0 || Y >= H) continue;
          const hw = fx.div(rx * (rr - dy * dy), rr) >> 8;
          for (let X = x - hw; X <= x + hw; X++) if (X >= 0 && X < W && zf <= zcol[X]) F[Y * W + X] = SH[F[Y * W + X]];
        }
      }
      function pickSize(table, px) {
        let k = 0;
        while (k + 1 < table.length && table[k + 1] <= px + (px >> 3)) k++;
        return k;
      }
      /* someone on foot: from behind, from the front or from the side, by their heading against the
         camera's; ks is the step of their walk, or 2 for lying down */
      function personAt(x, y, zf, px, h, ks, coat) {
        const P = A.people, base = pickSize(P.sizes, px) * P.per;
        if (ks === 2) { sblit(P.sprites[base + 6], x, y, zf, false, coat << 8); return; }
        const r = ((h - cam.yaw + 4096) & 65535) >> 13;                 // eight ways round
        const view = r === 0 ? 0 : (r === 4 ? 1 : 2);
        sblit(P.sprites[base + view * 2 + ks], x, y, zf, view === 2 && r > 4, coat << 8);
      }
      function sprites() {
        cSprite = 0;
        for (let k = 0; k < CAR_MAX; k++) if (cars[k].on) addSprite(SK_CAR, k, cars[k].x, cars[k].y, VIEW);
        for (let k = 0; k < PED_MAX; k++) if (peds[k].on) addSprite(SK_PED, k, peds[k].x, peds[k].y, VIEW);
        for (let k = 0; k < PUFF_MAX; k++) if (puffs[k].on) addSprite(SK_PUFF, k, puffs[k].x, puffs[k].y, VIEW);
        if (S.car < 0) addSprite(SK_ME, 0, me.x, me.y, VIEW);
        /* far first */
        for (let i = 1; i < nSp; i++) {
          const z = SP_Z[i], x = SP_X[i], y = SP_Y[i], k = SP_K[i], ob = SP_O[i];
          let j = i - 1;
          while (j >= 0 && SP_Z[j] < z) { SP_Z[j + 1] = SP_Z[j]; SP_X[j + 1] = SP_X[j]; SP_Y[j + 1] = SP_Y[j]; SP_K[j + 1] = SP_K[j]; SP_O[j + 1] = SP_O[j]; j--; }
          SP_Z[j + 1] = z; SP_X[j + 1] = x; SP_Y[j + 1] = y; SP_K[j + 1] = k; SP_O[j + 1] = ob;
        }
        for (let i = 0; i < nSp; i++) {
          const zf = SP_Z[i], px = fx.div(FOC, zf), k = SP_K[i], x = SP_X[i], y = SP_Y[i];
          if (k === SK_PROP) {
            /* a sprite stack shows the side it turns to the eye: its facing against the line of
               sight, which for a thing off to one side is not the way the camera points */
            const pv = SP_O[i], P = A.props[(pv & 63) - 1], top = P.sizes[P.sizes.length - 1];
            let hi = 0;
            if (P.turn !== 0) {
              let r = fx.div(x - 160, FOC) >> 2;
              r = r < -128 ? -128 : (r > 128 ? 128 : r);
              const rel = ((((pv >> 6) + 3) << 14) - cam.yaw - A.atan[r + 128]) & 65535;
              hi = A.turnIdx[(P.turn << 8) | (rel >> 8)];
            }
            let py = y;
            if (P.pole !== 0) py = pole(x, y, fx.div(FOC << 8, zf), zf, P.pole);
            if (P.dbl !== 0 && px > top + (top >> 1)) {
              /* nearer than its largest size: that size or the one under it, doubled */
              if (px > top * 4) continue;
              sblit2(P.sprites[(hi & 127) * P.nsz + pickSize(P.sizes, px >> 1)], x, py, zf, (hi & 128) !== 0);
            } else {
              if (px > top * 2) continue;
              sblit(P.sprites[(hi & 127) * P.nsz + pickSize(P.sizes, px)], x, py, zf, (hi & 128) !== 0, 0);
            }
          } else if (k === SK_CAR) {
            const c = cars[SP_O[i]];
            const hi = A.headIdx[((c.h - cam.yaw) & 65535) >> 8];
            shadow(x, y, (px * 3) >> 2, zf);
            sblit(VEHS[c.veh].sprites[(hi & 127) * A.carSizes.length + pickSize(A.carSizes, px)], x, y, zf, (hi & 128) !== 0, (c.dmg >= WRECK ? 3 : c.paint) << 8);
          } else if (k === SK_PED) {
            const p = peds[SP_O[i]];
            personAt(x, y, zf, px, p.h, p.st === 0 ? ((S.tick + p.ph) >> 3) & 1 : 2, p.coat);
          } else if (k === SK_ME) {
            personAt(x, y, zf, px, me.h, me.moving ? (me.step >> 9) & 1 : 0, 4);
          } else {
            const p = puffs[SP_O[i]], R = A.smoke.radii;
            const rp = (px * (70 + p.t * 5)) >> 10;
            sblit(A.smoke.sprites[p.dark * R.length + pickSize(R, rp < 1 ? 1 : rp)], x, y - ((p.z * px) >> 8), zf, false, 0);
          }
        }
      }

      /* =================================================================
         HUD
         ================================================================= */
      function textCS(s, x, y, c, sc) { gfx.textC(s, x + 1, y + 1, IX.shadow, sc); gfx.textC(s, x, y, c, sc); }
      /* the radar: the town round you, turned so ahead is up, a pixel three quarters of a tile */
      const RAD = 46, RAD_X = W - RAD - 6, RAD_Y = H - RAD - 6;
      function radar() {
        const co = cosA(cam.yaw), s = sinA(cam.yaw), half = RAD >> 1, bx = focusX(), by = focusY();
        gfx.rect(RAD_X - 2, RAD_Y - 2, RAD + 4, RAD + 4, IX.panel);
        for (let ry = 0; ry < RAD; ry++) {
          for (let rx = 0; rx < RAD; rx++) {
            const ax = (rx - half) * 3072, ay = (half - ry) * 3072;      // across and ahead, 4096ths of a tile
            const wx = bx + ((co * ay - s * ax) >> 14), wy = by + ((s * ay + co * ax) >> 14);
            const tx = wx >> TS, ty = wy >> TS;
            let c = IX.water;
            if (((tx | ty) & ~MAPM) === 0) {
              const mi = (ty << 7) | tx, f = M_FLOOR[mi];
              c = M_BH[mi] !== 0 ? IX.panelHi : (f === FID.water ? IX.water + 1 : (f === FID.grass ? IX.nature : (f <= FID.centre3 && f >= FID.asphalt ? IX.grey : IX.dim)));
            }
            gfx.pixel(RAD_X + rx, RAD_Y + ry, c);
          }
        }
        /* the other cars, as the radar is turned */
        for (let k = 0; k < CAR_MAX; k++) {
          const c = cars[k];
          if (!c.on || k === S.car) continue;
          const dx = c.x - bx, dy = c.y - by;
          const ahead = (dx * co + dy * s) >> 14, across = (dy * co - dx * s) >> 14;
          const rx = half + fx.div(across, 3072 << 8), ry = half - fx.div(ahead, 3072 << 8);
          if (rx >= 0 && rx < RAD - 1 && ry >= 0 && ry < RAD - 1) gfx.rect(RAD_X + rx, RAD_Y + ry, 2, 2, c.dmg >= WRECK ? IX.ink : IX.white);
        }
        gfx.frame(RAD_X - 2, RAD_Y - 2, RAD + 4, RAD + 4, IX.panelHi);
        gfx.rect(RAD_X + half - 1, RAD_Y + half - 2, 3, 5, IX.radar);
        gfx.pixel(RAD_X + half, RAD_Y + half - 3, IX.white);
      }
      function hud() {
        gfx.rect(0, 0, W, 12, IX.panel);
        gfx.text(DM.name, 4, 3, IX.cream, 1);
        if (S.car >= 0) {
          const c = cars[S.car];
          gfx.textC(VEHS[c.veh].name, 160, 3, IX.dim, 1);
          gfx.textR(mphOf(c.speed) + " MPH", W - 4, 3, IX.amber, 1);
          /* the damage, filling toward a write-off */
          gfx.rect(W - 46, 14, 42, 5, IX.panel);
          gfx.rect(W - 45, 15, (c.dmg * 26214) >> 16, 3, c.dmg > 75 ? IX.red : (c.dmg > 45 ? IX.amber : IX.green));   // 26214 over 65536 is 40 over 100
          if (c.dmg >= WRECK && (S.tick & 32) === 0) textCS("D: GET OUT", 160, 200, IX.white, 1);
        } else {
          gfx.textR("ON FOOT", W - 4, 3, IX.amber, 1);
          if (S.near >= 0) textCS("D: " + (cars[S.near].dmg >= WRECK ? "IT IS A WRITE-OFF" : "GET IN"), 160, 200, IX.white, 1);
        }
        if (S.msgT > 0) textCS(MSGS[S.msg], 160, 30, S.msg === MSG_WRECK ? IX.red : IX.gold, S.msg === MSG_WRECK ? 2 : 1);
        radar();
      }
      function screens() {
        if (S.mode === MODE_TITLE) {
          textCS("LEDGER-ON-SEA", 160, 44, IX.cream, 3);
          textCS("NOTHING TO DECLARE", 160, 76, IX.cream, 1);
          if ((S.t & 32) === 0) textCS("PRESS START", 160, 196, IX.white, 2);
        }
        if (S.paused) { gfx.rect(90, 100, 140, 30, IX.panel); gfx.frame(90, 100, 140, 30, IX.panelHi); gfx.textC("PAUSED", 160, 109, IX.white, 2); }
      }

      /* =================================================================
         UPDATE
         ================================================================= */
      function playerKeys() {
        const h = con.input.held;
        let k = 0;
        if (h.left) k |= K_LEFT;
        if (h.right) k |= K_RIGHT;
        if (h.a || h.up) k |= K_GAS;
        if (h.b || h.down) k |= K_BRAKE;
        if (h.c) k |= K_HAND;
        return k;
      }
      function engineSound() {
        if (S.mode !== MODE_DRIVE || S.paused || S.car < 0 || cars[S.car].dmg >= WRECK) { snd.silence(0); snd.silence(3); return; }
        const c = cars[S.car], sp = c.speed < 0 ? -c.speed : c.speed;
        snd.engine(0, 46 + (sp >> 2), 30, 2);
        if (c.slide > 60 && sp > 120) snd.engine(3, 900 + (c.slide << 1), 16, 0); else snd.silence(3);
      }
      /* the town for a tick: traffic and people come and go, every car moves, cars meet cars */
      function town(keys) {
        traffic();
        people();
        for (let k = 0; k < CAR_MAX; k++) {
          const c = cars[k];
          if (!c.on) continue;
          if (k === S.car) {
            const dead = c.dmg >= WRECK;
            const hit = carStep(c, dead ? keys & (K_LEFT | K_RIGHT | K_HAND) : keys, VEHS[c.veh], fx);   // a write-off steers and coasts, no more
            if (hit > 90) { snd.note(3, 140, 6, 40, 1); hurt(c, k, hit >> 5); }
          } else if (c.ai) aiCar(c, k);
          else carStep(c, 0, VEHS[c.veh], fx);
          smokeFrom(c);
        }
        bumps();
        for (let k = 0; k < PED_MAX; k++) if (peds[k].on) pedStep(peds[k]);
        for (let k = 0; k < PUFF_MAX; k++) {
          const p = puffs[k];
          if (!p.on) continue;
          p.z += 5; p.t++;
          if (p.t > 44) p.on = 0;
        }
      }
      function startTown() {
        rng.seed(20261129);
        for (let k = 0; k < CAR_MAX; k++) cars[k].on = 0;
        for (let k = 0; k < PED_MAX; k++) peds[k].on = 0;
        for (let k = 0; k < PUFF_MAX; k++) puffs[k].on = 0;
        /* your own car, the red hatchback, on the quay road */
        placeCar(0, DM.start[0], DM.start[1], 0);
        const c = cars[0];
        c.h = DM.start[2]; c.veh = 0; c.paint = 0; c.keep = 1;
        S.car = 0; S.msg = MSG_NONE; S.msgT = 0; S.near = -1; S.dives = 0; S.taken = 0; S.wrecks = 0;
        setCamHeight(CAM_H);
        cam.yaw = c.h; camPlace();
        /* the town is already about its business when you arrive */
        for (let n = 0; n < 160; n++) { S.tick++; traffic(); people(); }
      }
      function startDrive() {
        S.mode = MODE_DRIVE; S.t = 0;
        startTown();
        api.setStatus(TITLE + " - " + DM.name);
      }
      function update() {
        S.tick++; S.t++;
        const inp = con.input;
        if (S.mode === MODE_DRIVE && inp.take("start")) S.paused ^= 1;
        if (S.paused) { engineSound(); snd.tick(); return; }
        if (S.msgT > 0) S.msgT--;
        if (S.mode === MODE_TITLE) {
          /* the town goes by while the title waits, the camera drifting round your parked car */
          town(0);
          cam.yaw = (cam.yaw + 40) & 65535;
          camPlace();
          if (inp.take("start") || inp.take("a")) startDrive();
        } else {
          const out = inp.take("d");
          if (S.car >= 0) {
            town(playerKeys());
            if (out) getOut();
          } else {
            town(0);
            walk();
            S.near = nearestCar();
            if (out && S.near >= 0 && cars[S.near].dmg < WRECK) getIn(S.near);
          }
          camStep();
        }
        engineSound();
        snd.tick();
      }

      /* =================================================================
         DRAW
         ================================================================= */
      function draw() {
        ground();
        walls();
        sprites();
        gfx.layer(frame, 0, 0, 0, 0, W, H);
        if (S.mode === MODE_DRIVE) hud();
        screens();
        if (S.over && con.dev) {
          gfx.rect(0, 14, 150, 39, IX.panel);
          gfx.text("WALL PX " + cWall + " STEPS " + cSteps, 2, 16, IX.neon, 1);
          gfx.text("FLOOR " + cFloor, 2, 25, IX.neon, 1);
          gfx.text("SPRITE PX " + cSprite + " N " + nSp, 2, 34, IX.neon, 1);
          gfx.text("TILE " + (focusX() >> TS) + " " + (focusY() >> TS), 2, 43, IX.neon, 1);
        }
        gfx.present();
      }

      function argInt(name) {
        const v = con.arg(name);
        if (!v) return -1;
        let n = 0;
        for (let i = 0; i < v.length; i++) { const d = v.charCodeAt(i) - 48; if (d < 0 || d > 9) return -1; n = (n * 10 + d) | 0; }
        return n;
      }
      startTown();
      api.setStatus(TITLE);
      if (con.dev) {
        /* start=drive drops straight into the car; x, y (tiles) and h (a heading) place it; foot=1 starts beside it */
        if (con.arg("start") === "drive") {
          startDrive();
          const c = cars[0], ax = argInt("x"), ay = argInt("y"), ah = argInt("h");
          if (ax >= 0 && ay >= 0) { c.x = (ax << TS) + HALF_T; c.y = (ay << TS) + HALF_T; }
          if (ah >= 0) c.h = ah & 65535;
          cam.yaw = c.h; camPlace();
          if (con.arg("foot") === "1") { getOut(); cam.yaw = me.h; camPlace(); }
        }
      }

      const DIGEST = new Int32Array(20);
      function stateDigest() {
        const c = cars[S.car >= 0 ? S.car : 0];
        let hc = 0, hp = 0, nc = 0, np = 0;
        for (let k = 0; k < CAR_MAX; k++) { const o = cars[k]; if (o.on) { nc++; hc = (hc * 31 + o.x + o.y * 7 + o.h + o.dmg * 13 + o.speed) | 0; } }
        for (let k = 0; k < PED_MAX; k++) { const p = peds[k]; if (p.on) { np++; hp = (hp * 31 + p.x + p.y * 7 + p.st) | 0; } }
        DIGEST[0] = c.x; DIGEST[1] = c.y; DIGEST[2] = c.vx; DIGEST[3] = c.vy; DIGEST[4] = c.h; DIGEST[5] = c.speed;
        DIGEST[6] = cam.x; DIGEST[7] = cam.y; DIGEST[8] = cam.yaw; DIGEST[9] = S.mode; DIGEST[10] = S.paused; DIGEST[11] = c.slide;
        DIGEST[12] = S.car; DIGEST[13] = me.x; DIGEST[14] = me.y; DIGEST[15] = me.h; DIGEST[16] = hc; DIGEST[17] = hp; DIGEST[18] = nc * 256 + np; DIGEST[19] = S.dives * 65536 + S.taken * 256 + S.wrecks;
        return DIGEST;
      }
      function stats() {
        let nc = 0, np = 0;
        for (let k = 0; k < CAR_MAX; k++) if (cars[k].on) nc++;
        for (let k = 0; k < PED_MAX; k++) if (peds[k].on) np++;
        const c = cars[S.car >= 0 ? S.car : 0];
        return { mode: S.mode, x: focusX() >> TS, y: focusY() >> TS, h: S.car >= 0 ? c.h : me.h, speed: S.car >= 0 ? c.speed : 0, mph: S.car >= 0 ? mphOf(c.speed) : 0,
          onFoot: S.car < 0 ? 1 : 0, cars: nc, people: np, dives: S.dives, taken: S.taken, wrecks: S.wrecks, damage: S.car >= 0 ? c.dmg : 0,
          wallPx: cWall, steps: cSteps, floor: cFloor, spritePx: cSprite, sprites: nSp, ticks: S.tick };
      }

      return HOCUS.run({
        update: update,
        draw: draw,
        setMuted: function (m) { snd.setMuted(m); },
        destroy: function () { con.teardown(); },
        gesture: function () { snd.poke(); },
        stateDigest: stateDigest,
        /* read only, for tools/sim-ledger-on-sea.js's driver and the tests */
        __bot: function () { return { car: S.car >= 0 ? cars[S.car] : me, cars: cars, peds: peds, me: me, onFoot: S.car < 0, cam: cam, mode: S.mode }; },
        key: function (e) {
          if (!con.dev) return;
          if (e.key === "o" || e.key === "O") S.over = !S.over;
          if ((e.key === "h" || e.key === "H") && S.car >= 0) hurt(cars[S.car], S.car, 30);
        }
      }, stateDigest, stats);
    }
  });
})();
