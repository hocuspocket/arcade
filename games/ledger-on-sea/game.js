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
  const MANUAL_HEADS = ["LEDGER-ON-SEA", "CONTROLS", "THE STREETS", "THE TOWN", "ERRANDS", "THE DEBT"];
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
    "AND THEN IT IS WRITTEN OFF. FIND ANOTHER.",
    "ERRANDS",
    "CLIENTS PAY CASH FOR DELIVERIES AGAINST THE CLOCK.",
    "DRIVE INTO THE GREEN BEACON TO COLLECT, THEN INTO",
    "THE GOLD ONE TO DELIVER. AN ARROW AT THE SCREEN'S",
    "EDGE AND A BLIP ON THE RADAR SHOW THE WAY. A CLEAN",
    "CAR, TIME TO SPARE AND A STREAK OF DELIVERIES PAY",
    "MORE. A LATE ONE ENDS THE STREAK. EVERY THIRD JOB",
    "IS A PASSENGER: SKIDS AND CRASHES USE UP THEIR",
    "PATIENCE, AND AT NOTHING THEY GET OUT. PASSING",
    "TRAFFIC CLOSE AT SPEED PAYS A LITTLE. EVERY FIFTH",
    "JOB IS A GETAWAY: AFTER THE PICKUP A BLUE HMRC",
    "CAR CHASES YOU. LOSE HIM OR WRECK HIM. IF HE",
    "STAYS CLOSE ENOUGH, THE JOB IS BUSTED. RAIN",
    "SQUALLS CUT YOUR GRIP FOR HALF A MINUTE. THE",
    "SIREN RISES AS HE CLOSES. A HANDBRAKE TURN WITH",
    "HIM RIGHT BEHIND SPINS HIM OUT. THE GOODS YARD",
    "BETWEEN THE CONES IS CLOSED TO HIM: CUT THROUGH.",
    "A SQUALL CAN FLOOD THE ROAD TO YOUR CLIENT: THEY",
    "MOVE ON AND YOU GET TEN SECONDS. BEST RUN IS KEPT.",
    "THE DEBT",
    "THE INSTITUTE WANTS 8000 BEFORE THE TAX YEAR ENDS.",
    "THE CASH PANEL SHOWS WHAT IS OWED AND THE DAY.",
    "A QUARTER PAID GIVES YOU A LONGER CLOCK ON EACH",
    "JOB, HALF GETS YOU A SPORTS CAR LENT AHEAD ON",
    "YOUR ROAD, THREE QUARTERS ADDS A TIP TO EVERY JOB.",
    "CLEAR IT FOR THE INSTITUTE TO TAKE YOU BACK, OR",
    "LET THE YEAR RUN OUT AND YOU TRY IT AGAIN.",
    "A CLEARED YEAR LEADS TO A SECOND: A BIGGER DEBT,",
    "A FASTER COLLECTOR, AND A MOPED THAT TAKES THE",
    "CORNERS YOUR CAR CANNOT. BEAT IT WITH A HANDBRAKE",
    "TURN OR THE GOODS YARD. A FAST FIRST YEAR",
    "EARNS A MEDAL ON THE TITLE SCREEN.",
    "YEAR THREE IS THE WET YEAR: LONG SQUALLS AND ONLY",
    "MOPEDS. FROM YEAR FOUR A SECOND COLLECTOR DRIVES",
    "STRAIGHT AT YOU, THE FIRST FOLLOWS YOUR TRAIL.",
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
  /* the world is districts side by side, a row 1 << MSH tiles long. The bounds are masks: the open
     width is a power of two (the Old Quay's 128 until a later round opens the next district) and the height too. */
  const MSH = DM.shift, HMASK = DM.h - 1, wMask = DM.districts[0].w - 1;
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
    if (((tx & ~wMask) | (ty & ~HMASK)) !== 0) return true;
    const i = (ty << MSH) | tx;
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
  function carStep(c, keys, V, fx, wet) {
    const speed = fx.abs(c.speed);
    /* steering first: it rises with speed from rest, then falls as the car runs out of grip to turn with */
    let turn = speed < TURN_REF ? (V.turn * speed) >> 7 : (V.turn * 3) >> 2;
    if (speed > TURN_REF * 3) turn = fx.div(V.turn * TURN_REF * 9, speed << 2) >> 8;
    let keep = V.keep + wet;
    if (keys & K_HAND) { turn = (turn * HAND_TURN) >> 8; keep = HAND_KEEP; }
    if (keep > 250) keep = 250;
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
  function laneAt(tx, ty) { return ((tx & ~wMask) | (ty & ~HMASK)) !== 0 ? 0 : M_LANE[(ty << MSH) | tx]; }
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
    if (((tx & ~wMask) | (ty & ~HMASK)) !== 0) return false;
    const f = M_FLOOR[(ty << MSH) | tx];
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
  /* errands: the junctions of the Old Quay's streets (a tile each), the cargo and the clients' names.
     A job is a delivery to one of them against the clock, paid in cash, paid more with a clean car. */
  const JX = DM.jx, JY = DM.jy, JXN = DM.jxn, JYN = DM.jyn;
  const NJ = DM.districts[0].nj;                // the junctions of the districts that are open
  const FARES = ["A NERVOUS DIRECTOR", "AN AUDITOR IN DISGUISE", "A BRIDE, RUNNING LATE", "A VICAR WITH CASH"];
  const CARGO = ["A SUSPICIOUS PARCEL", "SHREDDED RECEIPTS", "CASH IN A BISCUIT TIN", "THE OFFSHORE DEEDS", "A DAMP ENVELOPE", "FORGED P45S"];
  const HM_PAINT = 1, HM_PACE = 214, HM_FAR = 18, HM_CLAMP = 2600, HM_CATCH = 150, HM_BONUS = 60, YD_X0 = 36, YD_X1 = 56, YD_Y0 = 88, YD_Y1 = 93, YD_BONUS = 40;      // the collector's paint, pace out of 256, tiles to lose it, closeness, ticks to be caught, reward
  const RAIN_LEN = 1200, RAIN_GAP = 4200, RAIN_WET = 30, WET_LEN = 2400, WET_GAP = 900;   // year three is the wet one
  const J_NONE = 0, J_PAID = 1, J_LATE = 2, J_SHAVE = 3, J_GOT = 4, J_BAIL = 5, J_BUST = 6, J_SHOOK = 7, J_SPIN = 8, J_YARD = 9, J_FLOOD = 10;
  /* the tax year: clear the debt before day 365 (a day is 200 ticks, so a year is about twenty minutes) */
  const DEBT = 8000, DAY_T = 200, YEAR_DAYS = 365, DEBT_STEP = 3000, BIKE_VEH = 5;      // what the banner says
  const JOB_R = 3 << 12;                                     // a delivery counts within three tiles of the junction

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
      const S = { mode: MODE_TITLE, tick: 0, t: 0, paused: 0, over: 0, car: 0, msg: 0, msgT: 0, near: -1, dives: 0, taken: 0, wrecks: 0,
        cash: 0, jx: 0, jy: 0, jt: 0, jt0: 0, jn: 0, jd: 0, jdmg: 0, ji: 0, di: 0, seq: 0, jph: 0, jk: 0, pat: 0, fast: 0, best: 0, bestStreak: 0, streak: 0, done: 0, jmsg: 0, jmsgT: 0, pay: 0, shake: 0, shave: 0, hm: -1, hmI: 0, trailN: 0, hmC: 0, hmF: 0, hmD: 0, hmS: 0, hmK: 0, wet: 0, rainT: 0, rainIn: 0, rainMsgT: 0, hmG: 0, hmY: 0, yc: 0, yd: 0, end: 0, mile: 0, mileT: 0, flX: 0, flY: 0, yr: 1, hmB: 0, hmN: 0, yrT: 0, h2: -1 };
      const me = { x: 0, y: 0, h: 0, step: 0, moving: 0 };
      const cam = { x: 0, y: 0, yaw: 0, h: CAM_H };
      const VEHS = A.vehicles, NPAINT = A.paints;
      const trailX = new Int32Array(32), trailY = new Int32Array(32);
      const cars = [];
      for (let i = 0; i < CAR_MAX; i++) cars.push({ on: 0, x: 0, y: 0, vx: 0, vy: 0, h: 0, speed: 0, slide: 0, veh: 0, paint: 0, ai: 0, dir: 0, want: 0, inJ: 0, dmg: 0, shunt: 0, wait: 0, lost: 0, keep: 0, hm: 0 });
      const peds = [];
      for (let i = 0; i < PED_MAX; i++) peds.push({ on: 0, x: 0, y: 0, h: 0, tx: 0, ty: 0, dir: 1, st: 0, t: 0, coat: 0, ph: 0, vx: 0, vy: 0 });
      const puffs = [];
      for (let i = 0; i < PUFF_MAX; i++) puffs.push({ on: 0, x: 0, y: 0, z: 0, t: 0, dark: 0 });
      let weightSum = 0;
      for (let i = 0; i < VEHS.length; i++) weightSum += VEHS[i].weight;
      /* a table per paint that turns the first paint's four tones into that paint's */
      const REMAP = new Uint8Array(256 * NPAINT);
      for (let p = 0; p < NPAINT; p++) for (let i = 0; i < 256; i++) REMAP[p * 256 + i] = (i >= IX.paint && i < IX.paint + 4) ? i + p * 4 : i;

      /* progress across launches: a mark, then the best cash in a run as four bytes, then the best streak */
      const SAVE = con.save.read();
      if (SAVE[0] !== 76) { SAVE[0] = 76; for (let i = 1; i < 8; i++) SAVE[i] = 0; }
      function saveBest() {
        const o = SAVE[1] | (SAVE[2] << 8) | (SAVE[3] << 16);
        let ch = 0;
        if (S.cash > o) { SAVE[1] = S.cash & 255; SAVE[2] = (S.cash >> 8) & 255; SAVE[3] = (S.cash >> 16) & 255; ch = 1; }
        if (S.bestStreak > SAVE[5]) { SAVE[5] = S.bestStreak > 255 ? 255 : S.bestStreak; ch = 1; }
        if (S.end === 1 && S.yr === 1) {              // the year it took to clear the debt, stored as days + 1 so 0 means none
          const bd = bestDays();
          if (bd === 0 || S.yd + 1 < bd) { SAVE[6] = (S.yd + 1) & 255; SAVE[7] = (S.yd + 1) >> 8; ch = 1; }
        }
        if (ch === 1) con.save.write(SAVE);          // a flash commit on the device: only when a best moved
      }
      /* each cleared year the Institute asks for more, and sends the collector out faster */
      function debtNow() { return DEBT + (S.yr > 4 ? 3 : S.yr - 1) * DEBT_STEP; }
      function bestDays() { return SAVE[6] | (SAVE[7] << 8); }
      function bestCash() { return SAVE[1] | (SAVE[2] << 8) | (SAVE[3] << 16); }
      function focusX() { return S.car >= 0 ? cars[S.car].x : me.x; }
      function focusY() { return S.car >= 0 ? cars[S.car].y : me.y; }
      function say(m) { S.msg = m; S.msgT = 110; }

      /* =================================================================
         CARS
         ================================================================= */
      function placeCar(k, tx, ty, ai) {
        const c = cars[k], d = laneAt(tx, ty);
        c.on = 1; c.x = (tx << TS) + HALF_T; c.y = (ty << TS) + HALF_T;
        c.dir = d >= 1 && d <= 4 ? d : 2; c.want = c.dir; c.h = DIR_A[c.dir];
        c.vx = 0; c.vy = 0; c.speed = 0; c.slide = 0; c.ai = ai; c.inJ = 0; c.dmg = 0; c.shunt = 0; c.wait = 0; c.lost = 0; c.keep = 0; c.hm = 0;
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
        if (c.dmg >= WRECK) { carStep(c, 0, V, fx, 0); return; }
        if (c.shunt > 0) { c.shunt--; carStep(c, 0, V, fx, 0); return; }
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
        if (k === S.car) { S.shake = 8 + (by > 8 ? 8 : by); if (S.jk === 1 && S.jph === 1) S.pat -= by * 40; }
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
          if (!c.on || c.hm) continue;
          const d = fx.dist(c.x - me.x, c.y - me.y);
          if (d < bd) { bd = d; best = j; }
        }
        return best;
      }
      /* =================================================================
         ERRANDS
         ================================================================= */
      function jobMsg(m, pay) { S.jmsg = m; S.jmsgT = 110; S.pay = pay; }
      /* the next junction in the fixed sequence that lies between lo and hi tiles from (ox, oy) */
      function pickJ(ox, oy, lo, hi, not) {
        let ix = S.seq, d = 0;
        for (let n = 0; n < NJ; n++) {
          ix = (ix * 11 + 7) % NJ;
          d = fx.abs(JX[ix] - ox) + fx.abs(JY[ix] - oy);
          if (d >= lo && d <= hi && ix !== not) break;
        }
        S.seq = ix;
        return ix;
      }
      function nextJob() {
        const fx0 = focusX() >> TS, fy0 = focusY() >> TS;
        const pi = pickJ(fx0, fy0, 6, 30, -1);
        const d1 = fx.abs(JX[pi] - fx0) + fx.abs(JY[pi] - fy0);
        const di = pickJ(JX[pi], JY[pi], 16, 64, pi);
        const d2 = fx.abs(JX[di] - JX[pi]) + fx.abs(JY[di] - JY[pi]);
        S.di = di; S.ji = pi; S.jx = JX[pi]; S.jy = JY[pi]; S.jd = d2; S.jph = 0;
        const sk = S.streak > 6 ? 6 : S.streak, dd = d1 + d2;
        S.jt = 600 + dd * 34 - ((sk * dd * 3) >> 1);
        if (S.mile >= 1) S.jt += S.jt >> 3;
        S.jt0 = S.jt;
        S.jk = (S.done % 3) === 2 ? 1 : ((S.done % 5) === 4 ? 2 : 0);
        dropHm();
        S.jn = pi % 6; S.pat = 1000;
        S.jdmg = S.car >= 0 ? cars[S.car].dmg : 0;
      }
      /* a squall now and then: the whole district goes slick for twenty seconds, the first one
         fifty seconds in and then one every seventy; the weather is a clock, not a dice roll */
      function rainStep() {
        if (S.rainMsgT > 0) S.rainMsgT--;
        if (S.rainT > 0) {
          S.rainT--;
          if (S.rainT === 0) { S.wet = 0; S.rainIn = S.yr === 3 ? WET_GAP : RAIN_GAP; S.flX = 0; S.flY = 0; }
        } else if (S.rainIn > 0) {
          S.rainIn--;
          if (S.rainIn === 0) { S.rainT = S.yr === 3 ? WET_LEN : RAIN_LEN; S.wet = RAIN_WET; S.rainMsgT = 120; snd.note(3, 200, 30, 30, 1); floodRoute(); }
        }
      }
      /* the run's arc: a day goes by every DAY_T ticks. A quarter, a half and three quarters of the debt cleared
         each pay out something you can see: longer clocks, a sports car left ahead of you, tips. */
      function giftCar() {
        let free = -1;
        for (let k = 0; k < CAR_MAX && free < 0; k++) if (k !== S.car && !cars[k].on) free = k;
        for (let k = 0; k < CAR_MAX && free < 0; k++) if (k !== S.car && !cars[k].hm) free = k;
        if (free < 0 || S.car < 0) return;
        const pc = cars[S.car], co = cosA(pc.h), sn = sinA(pc.h);
        for (let n = 9; n < 24; n++) {
          const tx = (pc.x + ((co * n) >> 2)) >> TS, ty = (pc.y + ((sn * n) >> 2)) >> TS, l = laneAt(tx, ty);
          if (l < 1 || l > 5 || carNear((tx << TS) + HALF_T, (ty << TS) + HALF_T, 3 * TILE, free)) continue;
          placeCar(free, tx, ty, 0);
          cars[free].veh = 2; cars[free].paint = 4; cars[free].keep = 1;
          return;
        }
      }
      function arcStep() {
        if (S.end !== 0) return;
        S.yc++;
        if (S.yc >= DAY_T) { S.yc = 0; S.yd++; }
        if (S.mileT > 0) S.mileT--;
        if (S.yrT > 0) S.yrT--;
        const q = debtNow() >> 2;
        if (S.mile < 3 && S.cash >= q * (S.mile + 1)) { S.mile++; S.mileT = 200; if (S.mile === 2) giftCar(); snd.note(1, 523, 6, 50, 0); snd.note(2, 784, 14, 50, 0); }
        if (S.cash >= debtNow()) { S.end = 1; saveBest(); snd.note(1, 659, 10, 50, 0); snd.note(2, 988, 20, 50, 0); }
        else if (S.yd >= YEAR_DAYS) { S.end = 2; saveBest(); snd.note(3, 120, 20, 40, 1); }
      }
      /* the squall floods a road: the junction you were bound for is shut, so the client waits at the next
         one along and the clock gets ten seconds for the detour. The fixed sequence picks it, no dice. */
      function floodRoute() {
        if (S.jt <= 0 || S.jk === 2) return;
        S.flX = S.jx; S.flY = S.jy;
        const ix = pickJ(S.jx, S.jy, 8, 40, S.jph === 0 ? S.ji : S.di);
        S.jx = JX[ix]; S.jy = JY[ix];
        if (S.jph === 0) { S.ji = ix; S.jd = fx.abs(JX[S.di] - S.jx) + fx.abs(JY[S.di] - S.jy); } else S.di = ix;
        S.jt += 600; S.jt0 += 600;
        jobMsg(J_FLOOD, 0); S.rainMsgT = 0;
      }
      /* the HMRC getaway: after the pickup a collector's saloon is set on the road behind you. It
         steers at you with the same tyres, a little slower than your car; a corner it cannot take
         loses it ground. Far enough for three seconds and it is shaken; clamped to your bumper for
         two and a half and you are caught. No random numbers: where it starts is a fixed scan. */
      function dropHm() {
        if (S.hm >= 0) cars[S.hm].on = 0;
        dropH2();
        S.hm = -1; S.hmC = 0; S.hmF = 0; S.hmD = 0;
      }
      function dropH2() { if (S.h2 >= 0) cars[S.h2].on = 0; S.h2 = -1; }
      /* the collector follows your trail: a crumb of where you were every fourth tick, thirty-two of
         them, and he steers for the oldest he has not reached. So he takes the roads you took, and
         a corner you cut at speed is one he may not make. */
      function trailStep() {
        if (S.car < 0 || (S.tick & 3) !== 0) return;
        trailX[S.trailN & 31] = cars[S.car].x; trailY[S.trailN & 31] = cars[S.car].y; S.trailN++;
      }
      /* the collector's edge in later years: a few more of 256 on his pace, a little less time to shake him */
      function hmEdge() { return S.yr > 4 ? 24 : (S.yr - 1) * 8; }
      function spawnHm() {
        let free = -1, far = -1;
        const fxt = focusX() >> TS, fyt = focusY() >> TS;
        for (let k = 0; k < CAR_MAX; k++) {
          if (k === S.car) continue;
          if (!cars[k].on) { free = k; break; }
          const d = fx.abs((cars[k].x >> TS) - fxt) + fx.abs((cars[k].y >> TS) - fyt);
          if (d > far) { far = d; free = k; }
        }
        if (free < 0 || S.trailN < 32) return;
        S.hmI = S.trailN - 31;
        while (S.hmI < S.trailN - 2) {
          const l = laneAt(trailX[S.hmI & 31] >> TS, trailY[S.hmI & 31] >> TS);
          if (l >= 1 && l <= 5) break;               // start him on a road
          S.hmI++;
        }
        if (S.hmI >= S.trailN - 2) return;
        const tx = trailX[S.hmI & 31] >> TS, ty = trailY[S.hmI & 31] >> TS;
        placeCar(free, tx, ty, 0);
        const c = cars[free];
        c.x = trailX[S.hmI & 31]; c.y = trailY[S.hmI & 31];
        S.hmN++;
        S.hmB = S.yr >= 2 && (S.yr >= 3 || (S.hmN & 1) === 0) ? 1 : 0;   // year two: every other collector is on a moped
        c.veh = S.hmB === 1 ? BIKE_VEH : 1; c.paint = HM_PAINT; c.keep = 1; c.hm = 1;
        const nx = trailX[(S.hmI + 1) & 31] - c.x, ny = trailY[(S.hmI + 1) & 31] - c.y;
        if (fx.abs(nx) >= fx.abs(ny)) c.h = nx < 0 ? 32768 : 0; else c.h = ny < 0 ? 49152 : 16384;
        S.hm = free; S.hmC = 0; S.hmF = 0; S.hmG = 0;
        /* from year four a second one drives straight at you, a few crumbs behind the first */
        S.h2 = -1;
        if (S.yr >= 4 && S.hmI + 3 < S.trailN - 2) {
          let f2 = -1;
          for (let k = 0; k < CAR_MAX; k++) if (k !== S.car && k !== free && !cars[k].on) { f2 = k; break; }
          if (f2 >= 0) {
            placeCar(f2, trailX[(S.hmI + 3) & 31] >> TS, trailY[(S.hmI + 3) & 31] >> TS, 0);
            const d = cars[f2];
            d.x = trailX[(S.hmI + 3) & 31]; d.y = trailY[(S.hmI + 3) & 31]; d.h = c.h;
            d.veh = S.hmB === 1 ? 1 : BIKE_VEH; d.paint = HM_PAINT; d.keep = 1; d.hm = 2;
            S.h2 = f2;
          }
        }
      }
      function hmStep(c) {
        const pc = cars[S.car], V = VEHS[c.veh];
        if (c.dmg >= WRECK) { carStep(c, 0, V, fx, S.wet); return; }
        if (S.hmS > 0) { carStep(c, K_BRAKE | K_HAND | K_LEFT, V, fx, S.wet); return; }   // spun out: he slews round and stops
        let ax = pc.x, ay = pc.y;
        const flank = c.hm === 2;
        /* the moped reads the trail further on and takes each corner early, aiming two crumbs ahead */
        const bike = c.veh === BIKE_VEH;
        if (!flank && fx.abs(c.x - pc.x) + fx.abs(c.y - pc.y) > (bike ? 4 : 6) * TILE) {
          const reach = bike ? 4 * TILE : 2 * TILE;
          while (S.hmI < S.trailN - 2 && fx.abs(c.x - trailX[S.hmI & 31]) + fx.abs(c.y - trailY[S.hmI & 31]) < reach) S.hmI++;
          if (S.hmI < S.trailN - 31) S.hmI = S.trailN - 31;
          const ti = bike && S.hmI + 2 < S.trailN ? S.hmI + 2 : S.hmI;
          ax = trailX[ti & 31]; ay = trailY[ti & 31];
        }
        const wx = ax - c.x, wy = ay - c.y;
        const co = cosA(c.h), s = sinA(c.h);
        const cross = (co * wy - s * wx) >> 14, dot = (co * wx + s * wy) >> 14;
        let keys = K_GAS;
        if (dot < 0) keys |= cross < 0 ? K_LEFT : K_RIGHT;
        else if (cross > 600) keys |= K_RIGHT;
        else if (cross < -600) keys |= K_LEFT;
        const ox = c.x, oy = c.y;
        carStep(c, keys, V, fx, S.wet);
        /* the goods yard is closed to him: the gate stops his saloon at the mouth, and he remembers it */
        const gx = c.x >> TS, gy = c.y >> TS;
        if (gx >= YD_X0 && gx <= YD_X1 && gy >= YD_Y0 && gy <= YD_Y1) { c.x = ox; c.y = oy; c.vx = 0; c.vy = 0; c.speed = 0; S.hmG = 300; }
        const cap = (VEHS[pc.veh].top * (flank ? HM_PACE - 10 : (c.veh === BIKE_VEH ? HM_PACE + 30 : HM_PACE + hmEdge()))) >> 8;
        if (c.speed > cap) { const f = fx.div(cap, c.speed); c.vx = scale(c.vx, f); c.vy = scale(c.vy, f); c.speed = cap; }
      }
      /* the chase for a tick: caught, shaken, or still on you */
      function hmWatch() {
        if (S.hm < 0) return;
        const c = cars[S.hm], pc = cars[S.car];
        if (!c.on || c.hm === 0) S.hmF = 151;                       // left so far behind the town took him away
        const dx = c.x - pc.x, dy = c.y - pc.y;
        const d = fx.dist(dx, dy);
        S.hmD = d >> TS;
        const out = c.dmg >= WRECK || S.hmD > HM_FAR;                // a wreck or a long way back is losing him
        if (S.hmF <= 150) S.hmF = out ? S.hmF + 1 : 0;
        if (out) S.hmC = 0;
        else if (d < HM_CLAMP) S.hmC++; else if (S.hmC > 0) S.hmC -= 2;
        if (S.hmC < 0) S.hmC = 0;
        if (S.h2 >= 0) {                                              // the second one squeezes too, while it is on you
          const e = cars[S.h2];
          if (!e.on) S.h2 = -1; else if (e.dmg < WRECK && S.hmS === 0 && fx.dist(e.x - pc.x, e.y - pc.y) < HM_CLAMP) S.hmC++;
        }
        /* a handbrake turn with him close behind: he overshoots and spins, and the grip he had on you slackens */
        if (S.hmG > 0) S.hmG--;
        if (S.hmS > 0) { S.hmS--; S.hmC -= 3; if (S.hmC < 0) S.hmC = 0; }
        else if (S.hmK > 0) S.hmK--;
        else if (con.input.held.c && pc.slide > 40 && mphOf(pc.speed) > 20 && S.hmD >= 2 && S.hmD <= 10 && !out) {
          S.hmS = 80; S.hmK = 300; jobMsg(J_SPIN, 0); snd.note(3, 300, 10, 40, 1);
        }
        if (S.hmC > HM_CATCH - (S.hmB === 1 ? 40 : hmEdge() * 2)) { S.streak = 0; jobMsg(J_BUST, 0); snd.note(3, 120, 14, 40, 1); nextJob(); return; }
        if (S.hmF > 150) {
          if (S.hmG > 0 && S.hmY === 0) {
            S.hmY = 1; S.cash += HM_BONUS + YD_BONUS; jobMsg(J_YARD, HM_BONUS + YD_BONUS);
            snd.note(1, 784, 6, 50, 0); snd.note(2, 1175, 14, 50, 0);
          } else { S.cash += HM_BONUS; jobMsg(J_SHOOK, HM_BONUS); snd.note(1, 659, 6, 50, 0); snd.note(2, 988, 12, 50, 0); }
          if (c.dmg < WRECK && c.hm !== 0) c.on = 0;
          dropH2();
          S.hm = -1; S.hmC = 0; S.hmF = 0;
          return;
        }
        /* the siren: a two-tone wail that rises, speeds up and gets louder as he closes, quiet while he is spinning */
        if (S.hmD < 20 && S.hmS === 0) {
          const per = S.hmD < 8 ? 8 : 16;
          if ((S.tick & (per - 1)) === 0) snd.note(2, 420 + (20 - S.hmD) * 18 + ((S.tick & per) === 0 ? 0 : 220), per, 14 + (20 - S.hmD) * 2, 0);
        }
      }
      function jobStep() {
        if (S.jt <= 0) return;
        S.jt--;
        if (S.jk === 2 && S.jph === 1 && S.car >= 0) { hmWatch(); if (S.jt <= 0) return; }
        if (S.jk === 1 && S.jph === 1) {
          if (S.car >= 0 && cars[S.car].slide > 60 && mphOf(cars[S.car].speed) > 15) S.pat -= 2;
          if (S.pat <= 0) { S.pat = 0; S.streak = 0; jobMsg(J_BAIL, 0); snd.note(3, 120, 14, 40, 1); nextJob(); return; }
        }
        const dx = focusX() - ((S.jx << TS) + HALF_T), dy = focusY() - ((S.jy << TS) + HALF_T);
        if (S.jt === 0) {
          S.streak = 0; jobMsg(J_LATE, 0); snd.note(3, 120, 14, 40, 1);
          nextJob();
        } else if (dx > -JOB_R && dx < JOB_R && dy > -JOB_R && dy < JOB_R) {
          if (S.jph === 0) {
            /* collected: on to the drop */
            S.jph = 1; S.ji = S.di; S.jx = JX[S.di]; S.jy = JY[S.di];
            S.jdmg = S.car >= 0 ? cars[S.car].dmg : 0;
            jobMsg(J_GOT, 0);
            if (S.jk === 2 && S.car >= 0) spawnHm();
            snd.note(1, 440, 5, 50, 0); snd.note(2, 587, 8, 50, 0);
          } else {
            const sk = S.streak > 8 ? 8 : S.streak;
            let pay = 50 + S.jd * 3 + (S.jt >> 5);
            if (S.car >= 0 && cars[S.car].dmg - S.jdmg < 10) pay += 40;
            if (S.jk === 2) pay += pay >> 1;
            if (S.jk === 1) { pay += pay >> 1; pay = fx.div(pay * (500 + (S.pat >> 1)), 1000) >> 8; }
            S.fast = S.jt * 2 > S.jt0 ? 1 : 0;
            if (S.fast) pay += pay >> 2;
            pay = fx.div(pay * (10 + sk), 10) >> 8;
            if (S.mile >= 3) pay += 15;
            S.cash += pay; S.streak++; S.done++;
            if (S.cash > S.best) S.best = S.cash;
            if (S.streak > S.bestStreak) S.bestStreak = S.streak;
            saveBest();
            jobMsg(J_PAID, pay);
            dropHm();
            snd.note(1, 523, 5, 50, 0); snd.note(2, 784, 10, 50, 0);
            nextJob();
          }
        }
        if (S.jmsgT > 0) S.jmsgT--;
        if (S.shake > 0) S.shake--;
        if (S.shave > 0) S.shave--;
      }
      /* a pass close beside traffic at speed pays a little */
      function closeShave() {
        if (S.car < 0 || S.shave > 0) return;
        const c = cars[S.car];
        if (mphOf(c.speed) < 22 || c.speed < 0) return;
        for (let j = 0; j < CAR_MAX; j++) {
          const o = cars[j];
          if (!o.on || j === S.car) continue;
          const dx = o.x - c.x, dy = o.y - c.y;
          if (dx > 3700 || dx < -3700 || dy > 3700 || dy < -3700) continue;
          const d = fx.dist(dx, dy);
          if (d < BUMP + 150 || d > 3500) continue;
          const ahead = (dx * cosA(c.h) + dy * sinA(c.h)) >> 14;
          if (ahead > 1800 || ahead < -1800) continue;
          S.shave = 90; S.cash += 15;
          jobMsg(J_SHAVE, 15);
          snd.note(2, 880, 4, 40, 0);
          return;
        }
      }
      /* the client's beacon: a column over the junction, or an arrow at the screen's edge when it is behind or aside */
      function beacon() {
        if (S.jt <= 0) return;
        const dx = (((S.jx << TS) + HALF_T) - cam.x) >> 4, dy = (((S.jy << TS) + HALF_T) - cam.y) >> 4;
        const zf = (dx * fxq + dy * fyq) >> 14, side = (dx * rxq + dy * ryq) >> 14;
        const col = (S.tick & 16) === 0 ? (S.jph === 0 ? IX.green : IX.gold) : IX.cream;
        if (zf < 96) {
          gfx.rect(side < 0 ? 4 : W - 14, 60, 10, 14, col);
          gfx.text(side < 0 ? "<" : ">", side < 0 ? 6 : W - 12, 63, IX.ink, 1);
          return;
        }
        const sx = 160 + ((fx.div(side, zf) * FOC) >> 8);
        if (sx < 8 || sx > W - 8) {
          gfx.rect(sx < 8 ? 4 : W - 14, 60, 10, 14, col);
          gfx.text(sx < 8 ? "<" : ">", sx < 8 ? 6 : W - 12, 63, IX.ink, 1);
          return;
        }
        const by = HOR + ((fx.div(cam.h, zf) * FOC) >> 8), px = fx.div(FOC, zf);
        let top = by - px * 7;
        if (top < 14) top = 14;
        const w = (px >> 4) + 2;
        gfx.rect(sx - (w >> 1), top, w, by - top, col);
        gfx.rect(sx - px, by - 1, px * 2, 2, col);
        gfx.rect(sx - 4, top - 5, 9, 5, col);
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
      const seen = new Uint16Array(16384);                          // the prop dedupe, a 128 x 128 window (a view is 72 tiles out; widen if a later district opens)
      let frameId = 0, cxq = 0, cyq = 0, fxq = 0, fyq = 0, rxq = 0, ryq = 0;
      let cWall = 0, cFloor = 0, cSteps = 0, cSprite = 0, cFlood = 0, cFloodRows = 0;
      let hmSx = -1, hmSy = 0, hmSp = 0;                              // where the collector's roof is on screen this frame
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
        nSp = 0; cWall = 0; cSteps = 0; hmSx = -1;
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
            if (t > VIEW || ((mapX & ~wMask) | (mapY & ~HMASK)) !== 0) break;
            const mi = (mapY << MSH) | mapX;
            cSteps++;
            const si = ((mapY & 127) << 7) | (mapX & 127);
            if (M_PROP[mi] !== 0 && seen[si] !== frameId) {
              /* street furniture: what it is in the low six bits, the way it faces in the top two;
                 it stands off the middle of its tile, toward its front or its back */
              const pv = M_PROP[mi], pk = (pv & 63) - 1, pf = (pv >> 6) + 1;
              seen[si] = frameId;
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
        cFlood = 0; cFloodRows = 0;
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
              const c = ((tx & ~wMask) | (ty & ~HMASK)) === 0 ? FF[(M_FLOOR[(ty << MSH) | tx] << 8) | ((py >> 8) & 240) | ((px >> 12) & 15)] : VOID;
              F[o] = c; F[o + 1] = c;
            }
          } else if (lv === 1) {
            for (let i = 0; i < COLS; i++, px += sx, py += sy, o += 2) {
              const tx = px >> 16, ty = py >> 16;
              const c = ((tx & ~wMask) | (ty & ~HMASK)) === 0 ? FMID[(M_FLOOR[(ty << MSH) | tx] << 4) | ((py >> 12) & 12) | ((px >> 14) & 3)] : VOID;
              F[o] = c; F[o + 1] = c;
            }
          } else {
            for (let i = 0; i < COLS; i++, px += sx, py += sy, o += 2) {
              const tx = px >> 16, ty = py >> 16;
              const c = ((tx & ~wMask) | (ty & ~HMASK)) === 0 ? FFLAT[M_FLOOR[(ty << MSH) | tx]] : VOID;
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
      /* standing water on the road at the shut junction: a square of ground three tiles across, projected row by
         row. Three pixels in four turn water-blue so the road shows through, with a glint that drifts; walls and
         nearer things still hide it. Only drawn in the squall, and only the rows the square can reach. */
      function flood() {
        const R = 384, cx = ((S.flX << TS) + HALF_T - cam.x) >> 4, cy = ((S.flY << TS) + HALF_T - cam.y) >> 4;
        const zc = (cx * fxq + cy * fyq) >> 14;
        let zlo = zc - 2 * R, zhi = zc + 2 * R;
        if (zhi < NEAR || zlo > 9000) return;
        if (zlo < 160) zlo = 160;
        if (zhi > 9000) zhi = 9000;
        let y0 = HOR + (fx.div(cam.h, zhi) * FOC >> 8), y1 = HOR + (fx.div(cam.h, zlo) * FOC >> 8) + 1;
        if (y0 <= HOR) y0 = HOR + 1;
        if (y1 > H) y1 = H;
        const loX = (cx - R) << 14, hiX = (cx + R) << 14, loY = (cy - R) << 14, hiY = (cy + R) << 14;
        const tone = IX.water + 1, glint = IX.water + 3;
        cFloodRows = (y1 - y0) * (W >> 1);
        for (let Y = y0; Y < y1; Y++) {
          const zf = fx.div(cam.h * FOC, (Y - HOR) << 8);
          const bx = (((rxq * zf) >> 8) * 205) >> 7, by = (((ryq * zf) >> 8) * 205) >> 7;
          let dx = fxq * zf - bx * 160, dy = fyq * zf - by * 160;
          let inside = false;
          for (let X = 0; X < W; X += 2) {
            if (dx > loX && dx < hiX && dy > loY && dy < hiY) {
              inside = true;
              if ((((X >> 1) + Y) & 1) !== 0) {
                const o = Y * W + X, g = (((X >> 3) + (Y >> 1) + (S.t >> 3)) & 7) === 0 ? glint : tone;
                if (zf <= zcol[X]) { F[o] = g; cFlood++; }
                if (zf <= zcol[X + 1]) { F[o + 1] = g; cFlood++; }
              }
            } else if (inside) break;
            dx += bx * 2; dy += by * 2;
          }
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
        if (S.flX !== 0) {
          /* the shut junction: the council's bars across the roads (the water is drawn by flood()) */
          const fxp = (S.flX << TS) + HALF_T, fyp = (S.flY << TS) + HALF_T;
          addSprite(SK_PROP, 80, fxp - TILE * 2, fyp, VIEW); addSprite(SK_PROP, 80, fxp + TILE * 2, fyp, VIEW);
          addSprite(SK_PROP, 16, fxp, fyp - TILE * 2, VIEW); addSprite(SK_PROP, 16, fxp, fyp + TILE * 2, VIEW);
        }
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
            if (c.hm && c.dmg < WRECK) { hmSx = x; hmSy = y; hmSp = px }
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
      /* a dark backing under a banner so it reads over buildings */
      function nextTag(n) { return n === 2 ? ", ON A FASTER COLLECTOR" : (n === 3 ? ", AND A WET YEAR" : ", AND TWO COLLECTORS"); }
      function strip(s, y, sc) { const w = gfx.textW(s, sc) + 10; gfx.rect(160 - (w >> 1), y - 2, w, 7 * sc + 4, IX.panel); }
      function banner(s, c, sc) { strip(s, 54, sc); textCS(s, 160, 54, c, sc); }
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
            if (((tx & ~wMask) | (ty & ~HMASK)) === 0) {
              const mi = (ty << MSH) | tx, f = M_FLOOR[mi];
              c = M_BH[mi] !== 0 ? IX.panelHi : (f === FID.water ? IX.water + 1 : (f === FID.grass ? IX.nature : (f <= FID.centre3 && f >= FID.asphalt ? IX.grey : IX.dim)));
            }
            if (tx >= YD_X0 - 1 && tx <= YD_X1 + 1 && ty >= YD_Y0 && ty <= YD_Y1 && c === IX.dim) c = S.jk === 2 && S.jph === 1 && (S.tick & 16) === 0 ? IX.gold : IX.amber;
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
          if (rx >= 0 && rx < RAD - 1 && ry >= 0 && ry < RAD - 1) gfx.rect(RAD_X + rx, RAD_Y + ry, 2, 2, c.dmg >= WRECK ? IX.ink : (c.hm ? ((S.tick & 8) === 0 ? IX.red : IX.cream) : IX.white));
        }
        if (S.jt > 0) {
          /* the client's junction, pinned to the radar's edge when it is further off */
          const dx = ((S.jx << TS) + HALF_T) - bx, dy = ((S.jy << TS) + HALF_T) - by;
          const ahead = (dx * co + dy * s) >> 14, across = (dy * co - dx * s) >> 14;
          let rx = half + fx.div(across, 3072 << 8), ry = half - fx.div(ahead, 3072 << 8);
          rx = rx < 1 ? 1 : (rx > RAD - 4 ? RAD - 4 : rx); ry = ry < 1 ? 1 : (ry > RAD - 4 ? RAD - 4 : ry);
          gfx.rect(RAD_X + rx, RAD_Y + ry, 3, 3, (S.tick & 8) === 0 ? IX.gold : IX.cream);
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
        if (hmSx >= 0) {
          /* the collector's light bar, over his roof: two lamps that take turns */
          const lw = (hmSp >> 4) + 1, ly = hmSy - (hmSp >> 2) + 4, lh = (hmSp >> 6) + 2;
          gfx.rect(hmSx - lw, ly, lw, lh, (S.tick & 8) === 0 ? IX.red : IX.cream);
          gfx.rect(hmSx, ly, lw, lh, (S.tick & 8) === 0 ? IX.cream : IX.water + 2);
        }
        /* the errand: cash, where, how long, and the last result */
        const oy = 26 + (S.streak > 1 ? 10 : 0);
        gfx.rect(0, 12, 62, 26 + (S.streak > 1 ? 10 : 0) + (S.rainT > 0 ? 10 : 0), IX.panel);
        gfx.text("OWE \u00a3" + (S.cash < debtNow() ? debtNow() - S.cash : 0), 4, 14, IX.green, 1);
        gfx.rect(4, 24, 54, 3, IX.shadow);
        gfx.rect(4, 24, (fx.div(S.cash < debtNow() ? S.cash : debtNow(), debtNow()) * 54) >> 8, 3, IX.gold);
        for (let i = 1; i < 4; i++) gfx.rect(4 + ((i * 54) >> 2), 23, 1, 5, S.mile >= i ? IX.green : IX.cream);
        gfx.text((S.yr > 1 ? "Y" + S.yr + " D" : "DAY ") + S.yd, 4, 30, S.yd > 300 ? IX.red : IX.cream, 1);
        if (S.streak > 1) gfx.text("X" + (S.streak > 9 ? 9 : S.streak) + " STREAK", 4, 40, IX.amber, 1);
        if (S.rainT > 0) {
          for (let i = 0; i < 28; i++) {
            const ry = (S.tick * 7 + i * 61) & 255;
            if (ry < H - 16) gfx.rect((i * 47 + ((S.tick * 3) & 63)) % W, ry, 1, 4, IX.cream);
          }
          gfx.text("WET " + (fx.div(S.rainT, 60) >> 8) + "S", 4, oy + 14, IX.water + 1, 1);
        }
        if (S.jt > 0) {
          /* one panel: what, where, the clock, and a bar for the passenger's patience or the collector's grip on you */
          const sec = fx.div(S.jt, 60) >> 8, bar = S.jk === 1 && S.jph === 1 || S.jk === 2 && S.jph === 1 && S.hm >= 0;
          gfx.rect(64, 14, 192, bar ? 34 : 22, IX.panel);
          gfx.frame(64, 14, 192, bar ? 34 : 22, IX.panelHi);
          gfx.textC(S.jk === 2 ? (S.jph === 0 ? "COLLECT THE UNFILED BOOKS" : "RUN THE BOOKS OUT") : (S.jph === 0 ? "COLLECT " + (S.jk === 1 ? FARES[S.jn & 3] : CARGO[S.jn]) : (S.jk === 1 ? "DRIVE " + FARES[S.jn & 3] : "TAKE " + CARGO[S.jn])), 160, 17, IX.cream, 1);
          gfx.textC(JYN[S.ji] + " + " + JXN[S.ji], 160, 26, IX.gold, 1);
          gfx.textR(sec + "S", 252, 17, S.jt < 900 && (S.tick & 8) === 0 ? IX.red : IX.white, 1);
          if (S.jk === 1 && S.jph === 1) {
            gfx.text("PATIENCE", 68, 37, IX.dim, 1);
            gfx.rect(120, 37, 132, 7, IX.shadow);
            gfx.rect(121, 38, (S.pat * 130) >> 10, 5, S.pat < 300 ? IX.red : (S.pat < 600 ? IX.amber : IX.green));
          }
          if (S.jk === 2 && S.jph === 1 && S.hm >= 0) {
            gfx.text("HMRC " + S.hmD, 68, 37, (S.tick & 8) === 0 && S.hmD < 14 ? IX.red : IX.dim, 1);
            gfx.rect(120, 37, 132, 7, IX.shadow);
            gfx.rect(121, 38, fx.div(S.hmC * 130, 150) >> 8, 5, S.hmF > 0 ? IX.green : IX.red);
            if (S.hmD < 14 && (S.tick & 8) === 0) { gfx.rect(0, 80, 3, 50, IX.red); gfx.rect(W - 3, 80, 3, 50, IX.red); }
            else if (S.hmD < 14) { gfx.rect(0, 80, 3, 50, IX.cream); gfx.rect(W - 3, 80, 3, 50, IX.cream); }
          }
          beacon();
        }
        /* one banner slot under the panel: the errand's result, else a note, else the weather */
        if (S.jmsgT > 0 && S.jmsg !== J_NONE) {
          const y = 54;
          if (S.jmsg === J_PAID) { strip(S.fast ? "DELIVERED. FAST!" : "DELIVERED", y, 2); strip("THE CLIENT PAYS \u00a3" + S.pay, y + 18, 1); textCS(S.fast ? "DELIVERED. FAST!" : "DELIVERED", 160, y, IX.green, 2); textCS("THE CLIENT PAYS \u00a3" + S.pay, 160, y + 18, IX.gold, 1); }
          else if (S.jmsg === J_GOT) banner(S.jk === 2 ? "HMRC SAW YOU. GO GO GO" : (S.jk === 1 ? "ABOARD. DRIVE GENTLY" : "COLLECTED. NOW DELIVER IT"), IX.green, 1);
          else if (S.jmsg === J_BUST) banner("HMRC HAS YOU. ASSESSED", IX.red, 1);
          else if (S.jmsg === J_SPIN) banner("SPUN HIM OUT. GO", IX.green, 1);
          else if (S.jmsg === J_YARD) banner("THE YARD GATE STOPPED HIM  \u00a3" + S.pay, IX.gold, 1);
          else if (S.jmsg === J_FLOOD) banner("RAIN. FLOODED. CLIENT MOVED  +10 SECONDS", IX.cream, 1);
          else if (S.jmsg === J_SHOOK) banner("SHOOK OFF THE COLLECTOR  \u00a3" + S.pay, IX.green, 1);
          else if (S.jmsg === J_BAIL) banner("THE PASSENGER BAILED OUT", IX.red, 1);
          else if (S.jmsg === J_LATE) banner("TOO LATE. THE CLIENT WENT ELSEWHERE", IX.red, 1);
          else banner("CLOSE SHAVE  \u00a3" + S.pay, IX.amber, 1);
        } else if (S.msgT > 0) banner(MSGS[S.msg], S.msg === MSG_WRECK ? IX.red : IX.gold, S.msg === MSG_WRECK ? 2 : 1);
        else if (S.rainMsgT > 0 && S.rainT > 0) banner("RAIN. THE ROADS ARE SLICK", IX.cream, 1);
        if (S.yrT > 0 && S.end === 0) { const m = "YEAR " + S.yr + ". OWE \u00a3" + debtNow() + (S.yr === 2 ? ", COLLECTOR ON YOUR TAIL" : (S.yr === 3 ? ". THE WET YEAR" : ". TWO COLLECTORS")); strip(m, 72, 1); textCS(m, 160, 72, (S.yrT & 16) === 0 ? IX.amber : IX.cream, 1); }
        if (S.mileT > 0 && S.end === 0) { const m = S.mile === 1 ? "QUARTER CLEARED. CLOCKS RUN LONGER" : (S.mile === 2 ? "HALF CLEARED. A SPORTS CAR WAITS AHEAD" : "THREE QUARTERS. CLIENTS TIP \u00a315"); strip(m, 72, 1); textCS(m, 160, 72, IX.gold, 1); }
        radar();
      }
      function screens() {
        if (S.mode === MODE_TITLE) {
          textCS("LEDGER-ON-SEA", 160, 44, IX.cream, 3);
          strip("NOTHING TO DECLARE", 76, 1);
          textCS("NOTHING TO DECLARE", 160, 76, IX.cream, 1);
          if (bestCash() > 0) { const b = "BEST \u00a3" + bestCash() + "  STREAK " + SAVE[5]; strip(b, 110, 1); }
          if (bestCash() > 0) textCS("BEST \u00a3" + bestCash() + "  STREAK " + SAVE[5], 160, 110, IX.gold, 1);
          if (bestDays() > 0) {
            const bdy = bestDays() - 1, mc = bdy < 120 ? IX.gold : (bdy < 200 ? IX.white : IX.amber);
            strip("YEAR ONE CLEARED IN " + bdy + " DAYS", 124, 1);
            textCS("YEAR ONE CLEARED IN " + bdy + " DAYS", 160, 124, IX.green, 1);
            gfx.rect(104, 136, 100, 11, IX.panel);
            gfx.rect(110, 138, 7, 7, mc); gfx.frame(110, 138, 7, 7, IX.shadow);
            textCS((bdy < 120 ? "GOLD" : (bdy < 200 ? "SILVER" : "BRONZE")) + " MEDAL", 164, 138, mc, 1);
          }
          if (SAVE[4] > 1) strip("FURTHEST: YEAR " + SAVE[4], 152, 1);
          if (SAVE[4] > 1) textCS("FURTHEST: YEAR " + SAVE[4], 160, 152, IX.amber, 1);
          strip("PRESS START", 196, 2);
          if ((S.t & 32) === 0) textCS("PRESS START", 160, 196, IX.white, 2);
        }
        if (S.end !== 0) {
          gfx.rect(40, 40, 240, 132, IX.panel); gfx.frame(40, 40, 240, 132, IX.panelHi);
          if (S.end === 1) { gfx.textC("DEBT CLEARED", 160, 50, IX.gold, 2); gfx.textC(S.yr === 1 ? "THE INSTITUTE TAKES YOU BACK" : "YEAR " + S.yr + " CLEARED. THEY WANT MORE", 160, 72, IX.green, 1); }
          else { gfx.textC("THE YEAR IS UP", 160, 50, IX.red, 2); gfx.textC("YOU STILL OWE \u00a3" + (debtNow() - S.cash), 160, 72, IX.red, 1); }
          gfx.textC("DAYS USED " + S.yd + " OF " + YEAR_DAYS, 160, 92, IX.cream, 1);
          gfx.textC("ERRANDS " + S.done + "  BEST STREAK " + S.bestStreak, 160, 104, IX.cream, 1);
          gfx.textC("EARNED \u00a3" + S.cash + " OF \u00a3" + debtNow(), 160, 116, IX.gold, 1);
          if (S.end === 1 && S.yr > 1) gfx.textC("YEAR " + (S.yr + 1) + " OWES \u00a3" + (debtNow() + (S.yr > 3 ? 0 : DEBT_STEP)) + nextTag(S.yr + 1), 160, 134, IX.white, 1);
          else if (S.end === 1) gfx.textC((S.yd + 1 <= bestDays() ? "A NEW BEST YEAR. " : "BEST YEAR " + (bestDays() - 1) + " DAYS. ") + (S.yd < 200 ? "CLEAN BOOKS" : "NO QUESTIONS"), 160, 134, IX.white, 1);
          if (S.end === 1 && S.yr === 1) gfx.textC("YEAR 2 OWES \u00a3" + (DEBT + DEBT_STEP) + nextTag(2), 160, 146, IX.amber, 1);
          if (S.end === 2) {
            const left = debtNow() - S.cash;
            gfx.textC((fx.div(S.cash * 100, debtNow()) >> 8) + " PERCENT PAID", 160, 134, IX.white, 1);
            gfx.textC(left <= 500 ? "SO CLOSE. ONE JOB SHORT" : (left <= 2000 ? "A BAD WEEK AWAY" : "NEXT YEAR, THEN"), 160, 146, IX.amber, 1);
          }
          if ((S.t & 32) === 0) gfx.textC(S.end === 1 ? "START: YEAR " + (S.yr + 1) : "START: YEAR " + S.yr + " AGAIN", 160, 158, IX.white, 1);
        }
        if (S.paused) { gfx.rect(70, 82, 180, 66, IX.panel); gfx.frame(70, 82, 180, 66, IX.panelHi); gfx.textC(S.yr > 1 ? "PAUSED  YEAR " + S.yr : "PAUSED", 160, 87, IX.white, 2);
          gfx.textC("OWE \u00a3" + (S.cash < debtNow() ? debtNow() - S.cash : 0) + " BY DAY " + YEAR_DAYS + " (DAY " + S.yd + ")", 160, 105, IX.amber, 1);
          gfx.textC("THIS RUN \u00a3" + S.cash + "  X" + S.streak, 160, 119, IX.cream, 1);
          gfx.textC("BEST \u00a3" + (S.cash > bestCash() ? S.cash : bestCash()) + "  STREAK " + (S.bestStreak > SAVE[5] ? S.bestStreak : SAVE[5]), 160, 132, IX.gold, 1); }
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
        if (S.mode !== MODE_DRIVE || S.paused || S.end !== 0 || S.car < 0 || cars[S.car].dmg >= WRECK) { snd.silence(0); snd.silence(3); return; }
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
            const hit = carStep(c, dead ? keys & (K_LEFT | K_RIGHT | K_HAND) : keys, VEHS[c.veh], fx, S.wet);   // a write-off steers and coasts, no more
            if (hit > 90) { snd.note(3, 140, 6, 40, 1); hurt(c, k, hit >> 5); }
          } else if (c.hm) hmStep(c);
          else if (c.ai) aiCar(c, k);
          else carStep(c, 0, VEHS[c.veh], fx, 0);
          smokeFrom(c);
        }
        bumps();
        if (S.mode === MODE_DRIVE) { arcStep(); trailStep(); rainStep(); closeShave(); jobStep(); }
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
        S.cash = 0; S.streak = 0; S.done = 0; S.seq = 4; S.jph = 0; S.jk = 0; S.fast = 0; S.jmsg = 0; S.jmsgT = 0; S.shake = 0; S.shave = 0; S.jt = 0;
        S.hm = -1; S.h2 = -1; S.hmC = 0; S.hmF = 0; S.hmD = 0; S.hmS = 0; S.hmK = 0; S.trailN = 0; S.wet = 0; S.rainT = 0; S.rainIn = S.yr === 3 ? 600 : 3000; S.rainMsgT = 0; S.hmG = 0; S.hmY = 0; S.yc = 0; S.yd = 0; S.end = 0; S.mile = 0; S.mileT = 0; S.flX = 0; S.flY = 0; S.flX = 0; S.flY = 0;
        setCamHeight(CAM_H);
        cam.yaw = c.h; camPlace();
        /* the town is already about its business when you arrive */
        for (let n = 0; n < 160; n++) { S.tick++; traffic(); people(); }
      }
      function startDrive() {
        S.mode = MODE_DRIVE; S.t = 0;
        startTown();
        if (S.yr > SAVE[4]) { SAVE[4] = S.yr; con.save.write(SAVE); }   // the furthest year reached, kept
        S.hmN = 0; S.yrT = S.yr > 1 ? 180 : 0;
        nextJob(); S.jt += 900; S.jt0 += 900;                        // the first errand is a short one, with time to look about
        api.setStatus(TITLE + " - " + DM.name);
      }
      function update() {
        S.tick++; S.t++;
        const inp = con.input;
        if (S.end !== 0) {
          if (inp.take("start") || inp.take("a")) { if (S.end === 1) S.yr++; startDrive(); }
          engineSound(); snd.tick(); return;
        }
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
        /* a knock shakes the view: the camera's heading jitters for the frame, then comes back */
        const yaw0 = cam.yaw;
        if (S.shake > 0) cam.yaw = (cam.yaw + (((S.tick & 1) === 0 ? 1 : -1) * S.shake * 28)) & 65535;
        ground();
        walls();
        if (S.flX !== 0) flood();
        sprites();
        cam.yaw = yaw0;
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
        DIGEST[16] = (DIGEST[16] + S.cash * 31 + S.jt * 7 + S.streak) | 0;
        return DIGEST;
      }
      function stats() {
        let nc = 0, np = 0;
        for (let k = 0; k < CAR_MAX; k++) if (cars[k].on) nc++;
        for (let k = 0; k < PED_MAX; k++) if (peds[k].on) np++;
        const c = cars[S.car >= 0 ? S.car : 0];
        return { mode: S.mode, x: focusX() >> TS, y: focusY() >> TS, h: S.car >= 0 ? c.h : me.h, speed: S.car >= 0 ? c.speed : 0, mph: S.car >= 0 ? mphOf(c.speed) : 0,
          onFoot: S.car < 0 ? 1 : 0, cars: nc, people: np, dives: S.dives, taken: S.taken, wrecks: S.wrecks, cash: S.cash, jobs: S.done, phase: S.jph, kind: S.jk, tx: S.jx, ty: S.jy, streak: S.streak, hm: S.hm, hmD: S.hmD, hmC: S.hmC, hmS: S.hmS, wet: S.wet, rainT: S.rainT, day: S.yd, yr: S.yr, yrT: S.yrT, hmB: S.hmB, debt: debtNow(), bestYr: SAVE[4], bestDays: bestDays(), flX: S.flX, flY: S.flY, end: S.end, mile: S.mile, hmG: S.hmG, hmY: S.hmY, jt: S.jt, damage: S.car >= 0 ? c.dmg : 0,
          wallPx: cWall, steps: cSteps, floor: cFloor, spritePx: cSprite, floodPx: cFlood, floodRows: cFloodRows, sprites: nSp, ticks: S.tick };
      }

      return HOCUS.run({
        update: update,
        draw: draw,
        setMuted: function (m) { snd.setMuted(m); },
        destroy: function () { con.teardown(); },
        gesture: function () { snd.poke(); },
        stateDigest: stateDigest,
        /* read only, for tools/sim-ledger-on-sea.js's driver and the tests */
        bank: function (n) { S.cash += n; },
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
