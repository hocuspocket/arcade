/* Tax Patrol - a cartridge for the Hocus Pocket console.

   A flying game over lake country on the last days of January. The patrol jet
   cannot crash: it pulls up on its own before the hills. The day's tax returns
   float over the lakes and the forests, some low over the water, some high in the
   cumulus, and every one must be collected before the sun goes down. Fly through
   one to collect it, or send a missile to fetch it. Five days, each with more
   returns spread wider, the last one 31 January.

   Console shaped like Paper Storm and Mileage Allowance: every pixel goes through a
   surface of our own and con.gfx, every sound through con.snd, every position is an
   int32 in 24.8, every random number from con.rng. The chase view is a voxel
   heightmap renderer: 160 columns, front to back, a y-buffer per column, the depth
   of every step and its reciprocal and fog from a table, so nothing is divided per
   sample. The top view copies rows of the colour map. No browser API is named here.

   Banners in load order: COPY, MANUAL, ASSETS AND PALETTE, PURE, COVER, TUNING, then
   create: STATE, SAVE, LIGHT, AUDIO, WORLD, DAYS, FLIGHT, MISSILES, PARTICLES, UPDATE,
   RENDER (chase), RENDER (top), HUD, DRAW, STEP. */
(function () {
  "use strict";

  if (typeof HOCUS !== "function" || typeof TAX_PATROL_ASSETS === "undefined") return;

  /* =====================================================================
     COPY
     ===================================================================== */
  const TITLE = "TAX PATROL";
  const TAGLINE = "Every return in before the sun goes down.";
  const BLURB = "Fly the patrol jet over lake country at the end of January. Returns float over the water and in the clouds: " +
    "fly through them or send a missile to fetch them, and file the day's batch before sunset.";

  /* =====================================================================
     MANUAL
     ===================================================================== */
  const MANUAL_HEADS = ["TAX PATROL", "CONTROLS", "THE DAY", "MISSILES", "VIEWS", "THE PLACES"];
  const MANUAL = [
    "TAX PATROL",
    "THE LAST WEEK OF JANUARY. THE YEAR'S RETURNS ARE",
    "ADRIFT OVER THE LAKE COUNTRY AND HMRC HAS SENT ITS",
    "PATROL JET TO BRING THEM IN. THE JET CANNOT CRASH:",
    "IT PULLS UP ON ITS OWN BEFORE THE HILLS.",
    "CONTROLS",
    "D-PAD LEFT   BANK AND TURN.",
    "D-PAD RIGHT",
    "D-PAD UP     CLIMB. DOWN DIVES. SWAP THEM IN",
    "             THE SETTINGS.",
    "A            HOLD FOR THE AFTERBURNER.",
    "B            FIRE A MISSILE TO FETCH A RETURN.",
    "C            SWITCH VIEW: CHASE OR TOP DOWN.",
    "D            BARREL ROLL.",
    "START        PAUSE.",
    "SELECT       SETTINGS, ON THE TITLE OR PAUSED.",
    "THE DAY",
    "EVERY DAY IS ONE SORTIE. THE SUN SINKS AS THE",
    "CLOCK AT THE TOP RUNS DOWN; COLLECT EVERY RETURN",
    "BEFORE IT SETS. FLY THROUGH ONE TO COLLECT IT.",
    "THE RADAR AT THE BOTTOM RIGHT SHOWS THE ONES",
    "AROUND YOU, AHEAD AT THE TOP. SOME FLOAT LOW",
    "OVER THE WATER, SOME HIGH IN THE CLOUD.",
    "THE SOONER THE LAST ONE IS IN, THE BETTER THE",
    "GRADE. FIVE DAYS, THE LAST ONE 31 JANUARY.",
    "A BRACKET MARKS THE NEAREST RETURN; OFF SCREEN, AN",
    "ARROW AT THE EDGE POINTS THE WAY. TAKE ANOTHER",
    "WITHIN FIVE SECONDS TO BUILD A CHAIN: EACH LINK",
    "PUTS DAYLIGHT BACK ON THE CLOCK. SKIM A RETURN LOW",
    "OVER THE WATER FOR TWO SECONDS MORE, AND FLY THE",
    "GOLD RINGS LOW OVER THE WATER FOR THREE. LATER",
    "DAYS HAVE RETURNS THAT CIRCLE OR BOB. THE GAUGE",
    "UNDER SPD IS THE BURNER'S HEAT: LET IT RUN OUT AND",
    "THE BURNER COOLS FOR A FEW SECONDS.",
    "MISSILES",
    "FOUR ON THE RAILS. A MISSILE FLIES TO THE",
    "NEAREST RETURN AHEAD OF THE NOSE AND BRINGS IT",
    "IN. WITH NOTHING AHEAD IT FLIES STRAIGHT AND",
    "FALLS. ONE RE-ARMS EVERY FIVE SECONDS.",
    "VIEWS",
    "CHASE: BEHIND THE JET, THE HORIZON AHEAD.",
    "TOP DOWN: NORTH UP, THE JET'S SHADOW SAYS HOW",
    "HIGH IT IS.",
    "SETTINGS: CLOUDS HIGH, HIGH AND LOW, LOW OR OFF.",
    "HIGH AT FIRST: THIN STREAKS FAR OVERHEAD, OUT OF",
    "THE WAY. THE DISTANT HAZE ON OR OFF, OFF AT FIRST",
    "SO EVERY PIXEL STAYS CRISP. UP CLIMBS OR DIVES.",
    "THE RETURNS ARE WHERE THEY ARE EITHER WAY.",
    "THE PLACES",
    "THE LAKES AND THE HARBOUR CITY ARE MADE UP.",
    "WEDNESDAY IS THE REAL JURASSIC COAST IN DORSET:",
    "DURDLE DOOR, LULWORTH COVE, CORFE CASTLE, OLD",
    "HARRY ROCKS, STUDLAND, SANDBANKS, POOLE HARBOUR",
    "AND BROWNSEA ISLAND, THE HILLS STRETCHED UPWARD.",
    "MAP DATA: OPENSTREETMAP CONTRIBUTORS, ODBL.",
    "HEIGHTS: MAPZEN TERRAIN TILES, FROM SRTM,",
    "EU-DEM, ETOPO1 AND OTHERS."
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
     ASSETS AND PALETTE
     ===================================================================== */
  const A = TAX_PATROL_ASSETS;
  const IX = A.idx, SIN = A.sin, PJ = A.proj, DAYS = A.days;
  const MAP = A.world.size, MAPM = MAP - 1, MAPQ = MAP << 8, MAPQM = MAPQ - 1, HALFQ = MAP << 7;
  const LIT_LO = 16, LIT_HI = 120, FX_LO = 160, FX_HI = 176, TOWN_LO = 196, TOWN_HI = 221;
  const BAY = new Uint8Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);
  function loadPalette(g, p) {
    for (let i = 0; i < 256; i++) g.palSet(i, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
  }

  /* =====================================================================
     PURE
     The rules, at module scope so tools/test-tax-patrol.js can run them under node.
     Angles are 16 bit (65536 a turn); the sine is the build's 1024 step table, out of
     16384. Positions are 24.8 texels across and 24.8 height units up; a height unit is
     VS over FOCAL of a texel, so climbing converts with HU.
     ===================================================================== */
  const ONE = 256;
  const HU = PJ.hu, UH = PJ.uh;             // texels to height units and back, out of 256: FOCAL over VS
  const SPD_CRUISE = 140, SPD_BURN = 260, SPD_ACCEL = 3;
  const AUTO_BANK = 2400, BANK_MAX = 10240, BANK_RATE = 480, TURN = 430;
  const PITCH_MAX = 4600, PITCH_RATE = 280;
  const CLEAR = 16, FLOOR = 8, PULL = 640, CEIL = 300 << 8;
  const ROLL_TICKS = 40, ROLL_STEP = 1638;
  const K_UP = 1, K_DOWN = 2, K_LEFT = 4, K_RIGHT = 8, K_BURN = 16;
  const GRAB_XY = 4 * ONE, GRAB_Z = 14 * ONE;

  function sinA(a) { return SIN[(a >> 6) & 1023]; }
  function cosA(a) { return SIN[((a >> 6) + 256) & 1023]; }
  function wrapQ(v) { return v & MAPQM; }
  /* the shortest way across the wrapping world, in 24.8 */
  function wrapDelta(d) { let v = d & MAPQM; if (v >= HALFQ) v -= MAPQ; return v; }
  function groundAt(H, x, y) { return H[(((y >> 8) & MAPM) << 9) | ((x >> 8) & MAPM)]; }
  function approach(v, t, r) { return v < t ? (v + r > t ? t : v + r) : (v - r < t ? t : v - r); }
  /* the height the jet must hold here: the highest ground under it and a little ahead, plus clearance */
  function clearanceAt(H, x, y, yaw) {
    const c = cosA(yaw), s = sinA(yaw);
    let g = groundAt(H, x, y);
    for (let k = 1; k <= 3; k++) {
      const d = k * 9;
      const h = groundAt(H, x + ((c * d) >> 6), y + ((s * d) >> 6));
      if (h > g) g = h;
    }
    return (g + CLEAR) << 8;
  }
  /* one tick of flight. j is the jet; keys a mask of K_*; H the height map. */
  function flightStep(j, keys, H) {
    const tb = (keys & K_LEFT) ? -BANK_MAX : ((keys & K_RIGHT) ? BANK_MAX : 0);
    j.bank = approach(j.bank, tb, BANK_RATE);
    j.yaw = (j.yaw + ((sinA(j.bank) * TURN) >> 14)) & 65535;
    const tp = (keys & K_UP) ? PITCH_MAX : ((keys & K_DOWN) ? -PITCH_MAX : 0);
    j.pitch = approach(j.pitch, tp, PITCH_RATE);
    j.speed = approach(j.speed, (keys & K_BURN) ? SPD_BURN : SPD_CRUISE, SPD_ACCEL);
    const horiz = (j.speed * cosA(j.pitch)) >> 14, vert = (((j.speed * sinA(j.pitch)) >> 14) * HU) >> 8;
    j.x = wrapQ(j.x + ((horiz * cosA(j.yaw)) >> 14));
    j.y = wrapQ(j.y + ((horiz * sinA(j.yaw)) >> 14));
    j.z += vert;
    /* it cannot crash: it pulls up before the ground ahead and never goes below the floor */
    const need = clearanceAt(H, j.x, j.y, j.yaw);
    j.pulling = 0;
    if (j.z < need) {
      j.z += (need - j.z) < PULL ? need - j.z : PULL;
      if (j.pitch < 2400) j.pitch = approach(j.pitch, 2400, PITCH_RATE * 2);
      j.pulling = 1;
    }
    const floor = (groundAt(H, j.x, j.y) + FLOOR) << 8;
    if (j.z < floor) j.z = floor;
    if (j.z > CEIL) { j.z = CEIL; if (j.pitch > 0) j.pitch = approach(j.pitch, 0, PITCH_RATE * 2); }
    if (j.rollT > 0) { j.rollT--; j.roll = (j.roll + j.rollDir * ROLL_STEP) & 65535; if (j.rollT === 0) j.roll = 0; }
  }
  /* is a point close enough to a return to collect it */
  function grabbed(dx, dy, dz, reach) {
    const r = reach || GRAB_XY;
    return dx > -r && dx < r && dy > -r && dy < r && dz > -GRAB_Z && dz < GRAB_Z;
  }
  /* steer a missile toward a target: velocity in 24.8 texels a tick on all three axes */
  const MSL_SPEED = 600, MSL_TURN = 2;
  function homingStep(m, dx, dy, dzT, fx) {
    let d = fx.dist(fx.dist(dx, dy), dzT);
    if (d < ONE) d = ONE;
    const wx = (fx.div(dx, d) * MSL_SPEED) >> 8, wy = (fx.div(dy, d) * MSL_SPEED) >> 8, wz = (fx.div(dzT, d) * MSL_SPEED) >> 8;
    m.vx += (wx - m.vx) >> MSL_TURN; m.vy += (wy - m.vy) >> MSL_TURN; m.vz += (wz - m.vz) >> MSL_TURN;
  }
  /* the grade: how much daylight was left when the last return came in, out of 256 */
  function gradeOf(left, total, fx) {
    const f = fx.div(left, total);
    return f >= 90 ? 0 : (f >= 58 ? 1 : (f >= 26 ? 2 : 3));
  }
  const GRADES = ["S", "A", "B", "C"];
  /* medals: the daylight left, out of 256, that earns bronze, silver and gold; bronze is the old S par */
  const MEDAL_AT = [90, 150, 205], HARD_AT = [110, 170, 222], MEDALS = ["", "BRONZE", "SILVER", "GOLD"];
  /* a windy day asks for less daylight left, out of 256 */
  const WIND_DAY = [0, 0, 0, 1, 2], WIND_EASE = 18, WIND_PUSH = 28, WIND_GUST = 16;
  /* which way and how hard the wind blows, -256 (from the east, pushing west) to 256 (from the west);
     a type 2 day turns it round at midday over six seconds */
  function windDir(day, e, total) {
    const k = WIND_DAY[day];
    if (k === 0) return 0;
    if (k === 1) return -256;
    let t = e - (total >> 1);
    if (t < -90) t = -90;
    if (t > 90) t = 90;
    return (t * 728) >> 8;
  }
  /* hard mode (hard = 1) asks for more daylight left on every medal */
  function medalAt(day, m, hard) { return (hard ? HARD_AT[m] : MEDAL_AT[m]) - (WIND_DAY[day] ? WIND_EASE : 0); }
  function parOf(total, m, day, hard) { return (total * medalAt(day, m, hard)) >> 8; }
  function medalOf(left, total, day, hard) { return left >= parOf(total, 2, day, hard) ? 3 : (left >= parOf(total, 1, day, hard) ? 2 : (left >= parOf(total, 0, day, hard) ? 1 : 0)); }
  /* where the day's light is: which two hours and how far between them, out of 256 */
  function lightAt(elapsed, total, keys, fx) {
    let e = elapsed < 0 ? 0 : (elapsed > total ? total : elapsed);
    const l = fx.div(e * (keys - 1), total);
    let k = l >> 8, t = l & 255;
    if (k >= keys - 1) { k = keys - 2; t = 256; }
    return (k << 9) | t;
  }

  /* =====================================================================
     COVER
     46 x 40: the jet over a lake at sunset with a return in the air. Its colours are
     copied into 120 to 159, which no other cover draws with, on every call.
     ===================================================================== */
  const COVER_BASE = 120, COVER_ROOM = 40, COVER_MAP = new Uint8Array(256), COVER_SRC = [];
  function coverColour(i) {
    if (i === 0) return 0;
    if (COVER_MAP[i] === 0) {
      if (COVER_SRC.length >= COVER_ROOM) throw new Error("tax-patrol: the menu cover draws with more than " + COVER_ROOM + " colours");
      COVER_MAP[i] = COVER_BASE + COVER_SRC.length; COVER_SRC.push(i);
    }
    return COVER_MAP[i];
  }
  /* at 46 x 40 the splinter camouflage and the canopy's highlight are lost anyway, so the cover folds them */
  const COVER_FOLD = new Uint8Array(256);
  for (let i = 0; i < 256; i++) COVER_FOLD[i] = i;
  COVER_FOLD[IX.jet + 4] = IX.jet + 1; COVER_FOLD[IX.jet + 5] = IX.jet + 2; COVER_FOLD[IX.jet + 6] = IX.jet + 3;
  COVER_FOLD[IX.jet + 8] = IX.jet + 7; COVER_FOLD[IX.jet + 11] = IX.jet + 10; COVER_FOLD[IX.jet + 13] = IX.jet + 12;
  COVER_FOLD[IX.paper + 1] = IX.paper;
  function coverSprite(spr) {
    const d = new Uint8Array(spr.data.length);
    for (let i = 0; i < d.length; i++) { d[i] = COVER_FOLD[spr.data[i]]; coverColour(d[i]); }
    return { w: spr.w, h: spr.h, ax: spr.ax, ay: spr.ay, pts: spr.pts, data: d };
  }
  const CV_SKY = [], CV_WATER = [coverColour(IX.water + 2), coverColour(IX.water + 3), coverColour(IX.water + 4)];
  for (let k = 7; k < 16; k += 4) CV_SKY.push(coverColour(IX.sky + k));
  const CV_HAZE = coverColour(IX.haze + 1), CV_GLINT = coverColour(IX.glint + 1), CV_FOAM = coverColour(IX.foam);
  const CV_HILL = [coverColour(IX.land.crimson + 1), coverColour(IX.land.orange + 2), coverColour(IX.land.gold + 3), coverColour(IX.land.rock + 1)];
  const CV_SUN = coverSprite(A.sun), CV_JET = coverSprite(A.jet.cover), CV_RET = [coverSprite(A.returns[10]), coverSprite(A.returns[11])], CV_SPARK = coverSprite(A.spark[1]);
  const CV_FLAME = coverSprite(A.flame[0]), CV_WHITE = coverColour(IX.white);
  function drawCover(g, w, h, tick) {
    const t = tick | 0, p = A.light[2];
    for (let k = 0; k < COVER_SRC.length; k++) { const i = COVER_SRC[k] * 3; g.palSet(COVER_BASE + k, p[i], p[i + 1], p[i + 2]); }
    for (let y = 0; y < 22; y++) g.hline(0, y, w, CV_SKY[y < 7 ? 0 : (y < 15 ? 1 : 2)]);
    g.blit(CV_SUN, 11, 20, false, COVER_MAP);
    g.hline(0, 21, w, CV_HAZE);
    for (let y = 22; y < h; y++) g.hline(0, y, w, CV_WATER[y < 26 ? 2 : (y < 31 ? 1 : 0)]);
    /* an island on the right, the far shore on the left */
    g.rect(27, 19, 19, 3, CV_HILL[3]); g.rect(31, 17, 10, 2, CV_HILL[3]);
    g.rect(24, 22, 22, 2, CV_HILL[0]); g.rect(26, 21, 8, 1, CV_HILL[1]); g.rect(36, 20, 6, 2, CV_HILL[2]);
    g.hline(23, 24, 23, CV_FOAM);
    g.rect(0, 21, 9, 2, CV_HILL[1]);
    for (let k = 0; k < 4; k++) g.pixel(((t >> 2) + k * 13) % 46, 28 + k * 3, CV_GLINT);
    g.blit(CV_RET[(t >> 4) & 1], 34, 9 + ((t >> 5) & 1), false, COVER_MAP);
    if (((t >> 3) & 3) === 0) g.blit(CV_SPARK, 39, 5, false, COVER_MAP);
    const jy = 29 + (((t >> 4) & 3) === 3 ? 1 : 0);
    g.blit(CV_JET, 17, jy, false, COVER_MAP);
    const P = CV_JET.pts;
    if (P) { g.blit(CV_FLAME, 17 + P[0], jy + P[1], false, COVER_MAP); g.blit(CV_FLAME, 17 + P[2], jy + P[3], false, COVER_MAP); }
    g.pixel(17 + (P ? P[4] : -10), jy + (P ? P[5] : 0) + 1, CV_WHITE);
  }

  /* =====================================================================
     TUNING
     ===================================================================== */
  const W = 320, H = 240, COLS = PJ.cols, STEPS = PJ.count, BIN = PJ.bin, NBINS = ((STEPS + BIN - 1) >> 3) + 1;
  const CAM_BACK = 14 * ONE, CAM_UP = 14 * ONE, CAM_NEAR = 384, HORIZON = 104;
  const SUN_YAW = 32768;                    // the sun is in the west
  const RE_ARM = 300, RAILS = 4, MSL_LIFE = 150, MSL_POOL = 6;
  const PART_POOL = 72, TRAIL_N = 20, BB_MAX = 200;
  const CARD_TICKS = 150, LOW_TIME = 1200, VIEW_FADE = 14;
  const CHAIN_TICKS = 300, CHAIN_BONUS = 60, CHAIN_CAP = 4;
  const SKIM_SEC = 2, RING_SEC = 3, RSTREAK_TICKS = 600, RSTREAK_CAP = 3, SWEEP_SEC = 10, MIX_TICKS = 300, MIX_SEC = 3, RING_MAX = 6, RING_R = 6, DRIFT_R = 10, BOB_R = 9;
  const HEAT_MAX = 420, COOL_TICKS = 150;
  const MODE_TITLE = 0, MODE_CARD = 1, MODE_FLY = 2, MODE_CLEAR = 3, MODE_SUNSET = 4, MODE_END = 5;
  const VIEW_CHASE = 0, VIEW_TOP = 1;
  const PT_SMOKE = 1, PT_SPARK = 2, PT_SPRAY = 3;
  const SAVE_MARK = 0xA7, SV_MARK = 0, SV_UNLOCK = 1, SV_INVERT = 2, SV_DONE = 3, SV_BEST = 4, SV_HAZE = 14, SV_CLOUDS = 15, SV_CHAIN = 16, SV_CSIG = 17, CHAIN_SIG = 0xC5, SV_MEDAL = 18, SV_MSIG = 23, MEDAL_SIG = 0xD3, SV_HARD = 24, SV_HSIG = 29, HARD_SIG = 0xE1;
  const RET_MAX = 20, PUFF_MAX = 160, HI_MAX = 24;
  /* the clouds setting: which layers are drawn. The low cumulus are placed either way, so the returns that hide
     in them land where they always did; a save from before the setting reads 0, the high layer alone */
  const CLOUD_NAMES = ["HIGH", "HIGH + LOW", "LOW", "OFF"], SET_ROWS = 3;

  ROM.register({
    id: "tax-patrol",
    title: TITLE,
    tagline: TAGLINE,
    blurb: BLURB,
    status: "playable",
    base: "games/tax-patrol/",
    buttons: { a: "BURNER", b: "MISSILE", c: "VIEW", d: "ROLL" },
    load: A.load,                        // the world, fetched at the first launch
    cover: HOCUS.cover(drawCover),
    manual: manualHTML,
    pure: { sinA: sinA, cosA: cosA, wrapDelta: wrapDelta, groundAt: groundAt, clearanceAt: clearanceAt, flightStep: flightStep,
      grabbed: grabbed, homingStep: homingStep, gradeOf: gradeOf, parOf: parOf, medalOf: medalOf, medalAt: medalAt, windDir: windDir, lightAt: lightAt,
      K: { UP: K_UP, DOWN: K_DOWN, LEFT: K_LEFT, RIGHT: K_RIGHT, BURN: K_BURN }, FLOOR: FLOOR, CEIL: CEIL, CLEAR: CLEAR },

    create: function (api) {
      "use strict";
      const con = HOCUS(api);
      const gfx = con.gfx, snd = con.snd, fx = con.fx, rng = con.rng;
      /* the worlds (banks/world.js, banks/city.js, in by now), one per day as src/days.js says */
      const WORLDS = typeof TAX_PATROL_WORLDS !== "undefined" ? TAX_PATROL_WORLDS : null;
      if (!WORLDS) throw new Error("tax-patrol: the world banks did not load");
      /* the world flown over: its heights and colours, and the halved maps the far land is read from,
         from the step the build names for each */
      let HM = WORLDS[0].height, CM = WORLDS[0].colour, worldNow = -1;
      const LV_H = [], LV_C = [], LV_FROM = [];
      function useWorld(w) {
        if (w === worldNow) return;
        worldNow = w;
        const WD = WORLDS[w];
        HM = WD.height; CM = WD.colour;
        LV_H.length = 0; LV_C.length = 0; LV_FROM.length = 0;
        LV_H.push(HM); LV_C.push(CM); LV_FROM.push(0);
        for (let m = 0; m < WD.mips.length; m++) {
          LV_H.push(WD.mips[m].height); LV_C.push(WD.mips[m].colour);
          let k = 0;
          while (k < PJ.count && PJ.z[k] < (A.world.mips[m][1] << 8)) k++;
          LV_FROM.push(k);
        }
      }
      useWorld(0);
      loadPalette(gfx, A.light[0]);

      /* =================================================================
         STATE
         ================================================================= */
      const S = {
        mode: MODE_TITLE, hard: 0, view: VIEW_CHASE, nextView: VIEW_CHASE, viewT: 0, tick: 0, t: 0, day: 0, pickDay: 0,
        elapsed: 0, got: 0, need: 0, missiles: RAILS, armT: 0, autopilot: 1, invert: 0, clouds: 0, setOpen: 0, setRow: 0, paused: 0, god: 0, over: 0,
        fired: 0, fetched: 0, flown: 0, result: 0, grade: 0, best: 0, unlocked: 1, allDone: 0, lightKey: -1, flash: 0,
        chain: 0, chainT: 0, chainBest: 0, popT: 0, popN: 0, popB: 0, pop2T: 0, pop2K: 0, pop2B: 0, pop2N: 0, rstreak: 0, rstreakT: 0, rstreakBest: 0, sweep: 0, medal: 0, newMedal: 0, mixK: 0, mixT: 0, mix3T: 0, newBest: 0, newChain: 0, prevBest: 0, skims: 0, ringGot: 0, nRings: 0, heat: 0, cool: 0, savedChain: 0,
        haze: 0                                 // the distant haze, dithered; off by default so the picture stays crisp
      };
      const jet = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, bank: 0, speed: SPD_CRUISE, roll: 0, rollT: 0, rollDir: 1, pulling: 0 };
      const cam = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, bank: 0 };
      const ringX = new Int32Array(RING_MAX), ringY = new Int32Array(RING_MAX), ringZ = new Int32Array(RING_MAX), ringOn = new Uint8Array(RING_MAX);
      const bx = new Int32Array(RET_MAX), by = new Int32Array(RET_MAX), bz = new Int32Array(RET_MAX);
      const rets = []; for (let i = 0; i < RET_MAX; i++) rets.push({ alive: false, x: 0, y: 0, z: 0, ph: 0 });
      const puffs = []; for (let i = 0; i < PUFF_MAX; i++) puffs.push({ x: 0, y: 0, z: 0, r: 0 });
      let nPuffs = 0;
      /* the high cloud: thin streaks far above the ceiling, sky only, never flown through */
      const hiX = new Int32Array(HI_MAX), hiY = new Int32Array(HI_MAX), hiW = new Int32Array(HI_MAX);
      let nHi = 0;
      function lowOn() { return S.clouds === 1 || S.clouds === 2; }
      function highOn() { return S.clouds <= 1; }
      const msl = []; for (let i = 0; i < MSL_POOL; i++) msl.push({ alive: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, tgt: -1, life: 0 });
      const parts = []; for (let i = 0; i < PART_POOL; i++) parts.push({ kind: 0, x: 0, y: 0, z: 0, life: 0, max: 0 });
      const trail = new Int32Array(2 * TRAIL_N * 4);       // per wingtip: x, y, z, on
      let trailHead = 0;

      /* =================================================================
         SAVE
         ================================================================= */
      function loadSave() {
        const b = con.save.read();
        if (b[SV_MARK] !== SAVE_MARK) return;
        S.unlocked = b[SV_UNLOCK] < 1 ? 1 : (b[SV_UNLOCK] > DAYS.length ? DAYS.length : b[SV_UNLOCK]);
        S.invert = b[SV_INVERT] & 1;
        S.allDone = b[SV_DONE] & 1;
        S.haze = b[SV_HAZE] & 1;                // a save from before the setting reads 0: off
        S.clouds = b[SV_CLOUDS] & 3;
        if (b[SV_CSIG] === CHAIN_SIG) S.savedChain = b[SV_CHAIN];
      }
      function medalSaved(d) { const b = con.save.read(); return b[SV_MSIG] === MEDAL_SIG ? b[SV_MEDAL + d] : 0; }
      function hardSaved(d) { const b = con.save.read(); return b[SV_HSIG] === HARD_SIG ? b[SV_HARD + d] : 0; }
      /* the five days all at gold opens hard mode */
      function hardOpen() { for (let d = 0; d < DAYS.length; d++) if (medalSaved(d) < 3) return 0; return 1; }
      function weekLeft() { let t = 0; for (let d = 0; d < DAYS.length; d++) { const v = bestOf(d); if (v <= 0) return 0; t += v; } return t; }
      function bestOf(d) { const b = con.save.read(); return b[SV_MARK] === SAVE_MARK ? (b[SV_BEST + d * 2] | (b[SV_BEST + d * 2 + 1] << 8)) : 0; }
      function writeSave(bestDay, bestLeft, medalDay, medal) {
        const b = con.save.read();
        b[SV_MARK] = SAVE_MARK; b[SV_UNLOCK] = S.unlocked; b[SV_INVERT] = S.invert; b[SV_DONE] = S.allDone; b[SV_HAZE] = S.haze; b[SV_CLOUDS] = S.clouds;
        if (S.savedChain > 0) { b[SV_CHAIN] = S.savedChain; b[SV_CSIG] = CHAIN_SIG; }
        if (medalDay >= 0 && S.hard) { if (medal > (b[SV_HSIG] === HARD_SIG ? b[SV_HARD + medalDay] : 0)) { b[SV_HSIG] = HARD_SIG; b[SV_HARD + medalDay] = medal; } }
        else if (medalDay >= 0 && medal > (b[SV_MSIG] === MEDAL_SIG ? b[SV_MEDAL + medalDay] : 0)) { b[SV_MSIG] = MEDAL_SIG; b[SV_MEDAL + medalDay] = medal; }
        if (bestDay >= 0 && !S.hard) { b[SV_BEST + bestDay * 2] = bestLeft & 255; b[SV_BEST + bestDay * 2 + 1] = (bestLeft >> 8) & 255; }
        con.save.write(b);
      }

      /* =================================================================
         LIGHT
         The day's light blends from hour to hour; the surf and the glints are cycled
         on top of whatever the hour says.
         ================================================================= */
      const LIGHT = A.light, NKEYS = LIGHT.length;
      let sunElev = A.sunElev[0];
      function applyLight(elapsed, total) {
        const at = lightAt(elapsed, total, NKEYS, fx), k = at >> 9, t = at & 511;
        const a = LIGHT[k], b = LIGHT[k + 1];
        for (let i = LIT_LO; i < LIT_HI; i++) blendEntry(i, a, b, t);
        for (let i = FX_LO; i < FX_HI; i++) blendEntry(i, a, b, t);
        for (let i = TOWN_LO; i < TOWN_HI; i++) blendEntry(i, a, b, t);
        sunElev = A.sunElev[k] + (((A.sunElev[k + 1] - A.sunElev[k]) * t) >> 8);
        S.lightKey = at;
      }
      function blendEntry(i, a, b, t) {
        const o = i * 3;
        gfx.palSet(i, a[o] + (((b[o] - a[o]) * t) >> 8), a[o + 1] + (((b[o + 1] - a[o + 1]) * t) >> 8), a[o + 2] + (((b[o + 2] - a[o + 2]) * t) >> 8));
      }
      /* =================================================================
         AUDIO
         Chip only: the engine on channel 0, the burner as noise on 3, effects on 1 and 2.
         ================================================================= */
      const SFX_GRAB = [[0, 1, 1047, 5, 130, 1], [5, 1, 1319, 5, 130, 1], [5, 1, 1568, 10, 140, 1]];
      const SFX_FETCH = [[0, 1, 1568, 5, 130, 1], [5, 1, 2093, 10, 140, 1], [0, 2, 523, 12, 110, 1]];
      const SFX_CLEAR = [[0, 1, 784, 8, 140, 2], [8, 1, 988, 8, 140, 2], [8, 1, 1175, 8, 140, 2], [8, 1, 1568, 24, 150, 1],
        [0, 2, 392, 24, 120, 1], [24, 2, 523, 30, 120, 1]];
      const SFX_SWEEP = [[0, 1, 1319, 5, 130, 1], [5, 1, 1568, 5, 130, 1], [5, 1, 1976, 5, 130, 1], [5, 1, 2637, 20, 140, 1], [0, 2, 659, 20, 110, 1]];
      const LATE_TICKS = 60;                    // a day filed with under a second of daylight left is a dusk filing
      const SFX_BEST = [[50, 1, 1568, 6, 130, 1], [6, 1, 1976, 6, 130, 1], [6, 1, 2349, 6, 130, 1], [6, 1, 3136, 30, 140, 1]];
      const SFX_SUNSET = [[0, 1, 784, 14, 120, 1], [14, 1, 659, 14, 120, 1], [14, 1, 523, 14, 120, 1], [14, 1, 392, 40, 120, 1], [0, 2, 196, 40, 100, 1]];
      const SFX_SLIP = [[0, 1, 392, 5, 60, 1], [5, 1, 330, 9, 50, 1]];
      const SFX_DAY = [[0, 1, 659, 6, 110, 2], [8, 1, 880, 6, 110, 2], [8, 1, 1319, 14, 120, 1]];
      /* the day's track on the stream channel; the title plays the first day's. A track already
         playing carries on, so a retry or the next day on the same track does not restart it. */
      let playing = "";
      function music(d) {
        const m = A.music[d] || "";
        if (m === playing) { if (m) snd.musicResume(); return; }
        playing = m;
        if (m) snd.music(m); else snd.musicStop(30);
      }
      function engineSound() {
        if (S.mode === MODE_TITLE || S.mode === MODE_END || S.paused) { snd.silence(0); snd.silence(3); return; }
        snd.engine(0, 60 + (jet.speed >> 2) + (jet.pulling ? 12 : 0), 34, 2);
        if (jet.speed > SPD_CRUISE + 20) snd.engine(3, 180 + (jet.speed >> 1), 22 + ((jet.speed - SPD_CRUISE) >> 3), 0);
        else snd.silence(3);
      }

      /* =================================================================
         WORLD AND DAYS
         ================================================================= */
      function place(day) {
        const D = DAYS[day];
        useWorld(D.world);
        rng.seed((D.seed * 2654435761) >>> 0);
        const sx = 256 << 8, sy = 256 << 8;
        /* the clouds first, so some returns can hide in them */
        nPuffs = 0;
        const CL = A.world.cloud;
        for (let c = 0; c < D.clouds && nPuffs < PUFF_MAX - 6; c++) {
          const cx = rng.range(MAP) << 8, cy = rng.range(MAP) << 8, cz = (CL.zLo + rng.range(CL.zHi - CL.zLo)) << 8;
          const n = CL.puffs[0] + rng.range(CL.puffs[1] - CL.puffs[0] + 1);
          for (let k = 0; k < n; k++) {
            const p = puffs[nPuffs++];
            p.x = wrapQ(cx + ((rng.range(28) - 14) << 8)); p.y = wrapQ(cy + ((rng.range(28) - 14) << 8));
            p.z = cz + ((rng.range(10) - 3) << 8);
            p.r = (CL.radius[0] + rng.range(CL.radius[1] - CL.radius[0] + 1)) << 8;
          }
        }
        /* the high cloud from its own little generator, so the day's dice are not touched */
        const HC = CL.high;
        let hs = (D.seed * 97 + 13) % 65521;
        nHi = 0;
        for (let c = 0; c < HC.n && nHi < HI_MAX; c++) {
          hs = (hs * 75 + 74) % 65537; hiX[nHi] = (hs & MAPM) << 8;
          hs = (hs * 75 + 74) % 65537; hiY[nHi] = (hs & MAPM) << 8;
          hs = (hs * 75 + 74) % 65537; hiW[nHi] = HC.w[0] + hs % (HC.w[1] - HC.w[0] + 1);
          nHi++;
        }
        for (let i = 0; i < RET_MAX; i++) rets[i].alive = false;
        for (let i = 0; i < D.returns; i++) {
          const r = rets[i];
          let tries = 0, ok = false;
          while (!ok && tries < 40) {
            tries++;
            const ang = rng.range(65536), dist = (40 + rng.range(D.spread - 40)) << 8;
            r.x = wrapQ(sx + ((cosA(ang) * (dist >> 8)) >> 6));
            r.y = wrapQ(sy + ((sinA(ang) * (dist >> 8)) >> 6));
            const g = groundAt(HM, r.x, r.y);
            if (rng.range(256) < D.high) {
              /* high: in a cloud if there is one near, else up in the open */
              const p = nPuffs ? puffs[rng.range(nPuffs)] : null;
              if (p && rng.range(2) === 0) { r.x = p.x; r.y = p.y; r.z = p.z; }
              else r.z = (g + 70 + rng.range(60)) << 8;
            } else r.z = (g + 22 + rng.range(30)) << 8;
            if (r.z > CEIL - (20 << 8)) r.z = CEIL - (20 << 8);
            ok = r.z > ((groundAt(HM, r.x, r.y) + 18) << 8);
            /* in the city a return must clear the roofs around it too, so none sits down a street between towers */
            const clr = A.worldClear[D.world];
            for (let dy = -clr; dy <= clr && ok && clr > 0; dy += 4) for (let dx = -clr; dx <= clr && ok; dx += 4)
              if (r.z <= ((groundAt(HM, r.x + (dx << 8), r.y + (dy << 8)) + 18) << 8)) ok = false;
            for (let k = 0; k < i && ok; k++) if (fx.abs(wrapDelta(rets[k].x - r.x)) < (40 << 8) && fx.abs(wrapDelta(rets[k].y - r.y)) < (40 << 8)) ok = false;
          }
          r.alive = true; r.ph = rng.range(65536);
          bx[i] = r.x; by[i] = r.y; bz[i] = r.z;
        }
        /* rings to thread low over the water, from a small generator of their own so the day's dice are untouched */
        S.nRings = 0;
        for (let i = 0; i < RING_MAX; i++) ringOn[i] = 0;
        let rs = (D.seed * 53 + 7) % 65521;
        for (let n = 0, tries = 0; n < D.rings && tries < 80; tries++) {
          rs = (rs * 75 + 74) % 65537; const ang = rs;
          rs = (rs * 75 + 74) % 65537; const dist = 40 + rs % (D.spread - 40);
          const x = wrapQ(sx + ((cosA(ang) * dist) >> 6)), y = wrapQ(sy + ((sinA(ang) * dist) >> 6));
          let wet = groundAt(HM, x, y) <= A.world.water;
          for (let q = 0; q < 8 && wet; q++) if (groundAt(HM, x + (cosA(q * 8192) >> 6) * RING_R, y + (sinA(q * 8192) >> 6) * RING_R) > A.world.water) wet = false;
          if (!wet) continue;
          ringX[n] = x; ringY[n] = y; ringZ[n] = (A.world.water + 16) << 8; ringOn[n] = 1; n++; S.nRings = n;
        }
        S.need = D.returns; S.got = 0;
      }
      function resetJet() {
        /* where the world's day begins: the middle, heading north, or a world's own (the coast's opens off Durdle Door) */
        const ST = A.worldStart[worldNow];
        jet.x = ST[0] << 8; jet.y = ST[1] << 8; jet.yaw = ST[2]; jet.pitch = 0; jet.bank = 0; jet.roll = 0; jet.rollT = 0;
        jet.speed = SPD_CRUISE; jet.z = (groundAt(HM, jet.x, jet.y) + 60) << 8; if (jet.z < (150 << 8)) jet.z = 150 << 8;
        camSnap();
        for (let i = 0; i < MSL_POOL; i++) msl[i].alive = false;
        for (let i = 0; i < PART_POOL; i++) parts[i].life = 0;
        for (let i = 0; i < trail.length; i++) trail[i] = 0;
      }
      function startDay(d) {
        S.day = d; S.mode = MODE_CARD; S.t = 0; S.elapsed = 0; S.missiles = RAILS; S.armT = 0; S.autopilot = 1;
        S.fired = 0; S.fetched = 0; S.paused = 0; S.chain = 0; S.chainT = 0; S.chainBest = 0; S.popT = 0; S.pop2T = 0; S.rstreak = 0; S.rstreakT = 0; S.rstreakBest = 0; S.sweep = 0; S.mixK = 0; S.mixT = 0; S.mix3T = 0; S.skims = 0; S.ringGot = 0; S.heat = 0; S.cool = 0;
        place(d); resetJet(); applyLight(0, DAYS[d].ticks);
        snd.seq(SFX_DAY);
        music(d);
        api.setStatus(TITLE + " - " + DAYS[d].name);
      }
      function toTitle() {
        S.mode = MODE_TITLE; S.t = 0; S.pickDay = S.unlocked - 1;
        place(0); resetJet(); S.autopilot = 1;
        music(0);
        api.setStatus(TITLE);
      }

      /* =================================================================
         FLIGHT AND CAMERA
         ================================================================= */
      function keysNow() {
        const h = con.input.held;
        let k = 0;
        if (h.left) k |= K_LEFT;
        if (h.right) k |= K_RIGHT;
        if (h.up) k |= S.invert ? K_DOWN : K_UP;
        if (h.down) k |= S.invert ? K_UP : K_DOWN;
        if (h.a) k |= K_BURN;
        return k;
      }
      function autoKeys() {
        /* a calm pilot: wings nearly level, gentle turns toward the nearest return (and away from it once close,
           so a hands-off day circles the returns instead of filing them), clear of the ceiling and the floor */
        let want = 0, bd = 2147483647, tdx = 0, tdy = 0;
        for (let i = 0; i < RET_MAX; i++) {
          if (!rets[i].alive) continue;
          const dx = wrapDelta(rets[i].x - jet.x) >> 4, dy = wrapDelta(rets[i].y - jet.y) >> 4, d = fx.dist(dx, dy);
          if (d < bd) { bd = d; tdx = dx; tdy = dy; }
        }
        if (bd < 2147483647) {
          const c = cosA(jet.yaw), sn = sinA(jet.yaw), cross = c * tdy - sn * tdx, dot = c * tdx + sn * tdy;
          if (bd < 720) want = cross >= 0 ? -1 : 1;
          else if (cross > bd * 600) want = 1;
          else if (cross < -bd * 600) want = -1;
          else if (dot < 0) want = 1;
        } else {
          const w = sinA(S.tick * 90);
          want = w > 6000 ? 1 : (w < -6000 ? -1 : 0);
        }
        let k = 0;
        if (want > 0 && jet.bank < AUTO_BANK) k = K_RIGHT;
        else if (want < 0 && jet.bank > -AUTO_BANK) k = K_LEFT;
        const g = groundAt(HM, jet.x, jet.y) << 8;
        if (jet.z < g + (70 << 8)) k |= K_UP;
        else if (jet.z > g + (140 << 8)) k |= K_DOWN;
        return k;
      }
      function camSnap() {
        cam.yaw = jet.yaw; cam.pitch = 0; cam.bank = 0;
        cam.x = wrapQ(jet.x - ((cosA(cam.yaw) * (CAM_BACK >> 8)) >> 6));
        cam.y = wrapQ(jet.y - ((sinA(cam.yaw) * (CAM_BACK >> 8)) >> 6));
        cam.z = jet.z + CAM_UP;
      }
      function camStep() {
        let dy = (jet.yaw - cam.yaw) & 65535; if (dy >= 32768) dy -= 65536;
        cam.yaw = (cam.yaw + (dy >> 2)) & 65535;
        cam.x = wrapQ(jet.x - ((cosA(cam.yaw) * (CAM_BACK >> 8)) >> 6));
        cam.y = wrapQ(jet.y - ((sinA(cam.yaw) * (CAM_BACK >> 8)) >> 6));
        cam.z += ((jet.z + CAM_UP) - cam.z) >> 3;
        const g = (groundAt(HM, cam.x, cam.y) + 6) << 8;
        if (cam.z < g) cam.z = g;
        cam.pitch += ((jet.pitch >> 1) - cam.pitch) >> 3;
        cam.bank += ((jet.bank >> 1) - cam.bank) >> 3;
      }

      /* =================================================================
         MISSILES
         ================================================================= */
      function fire() {
        if (S.missiles <= 0) return;
        let m = null;
        for (let i = 0; i < MSL_POOL && !m; i++) if (!msl[i].alive) m = msl[i];
        if (!m) return;
        S.missiles--; S.fired++;
        if (S.armT <= 0) S.armT = RE_ARM;
        const c = cosA(jet.yaw), s = sinA(jet.yaw), cp = cosA(jet.pitch), sp = sinA(jet.pitch);
        m.alive = true; m.life = MSL_LIFE;
        m.x = jet.x; m.y = jet.y; m.z = jet.z - (2 << 8);
        const v = jet.speed + 300;
        m.vx = (((v * cp) >> 14) * c) >> 14; m.vy = (((v * cp) >> 14) * s) >> 14; m.vz = (v * sp) >> 14;
        m.tgt = pickTarget();
        snd.note(3, 900, 14, 120, 1); snd.note(2, 330, 12, 90, 1);
      }
      /* the nearest return ahead of the nose, within 30 degrees and 120 texels */
      function pickTarget() {
        const c = cosA(jet.yaw), s = sinA(jet.yaw);
        let best = -1, bd = 120 << 8;
        for (let i = 0; i < S.need; i++) {
          const r = rets[i];
          if (!r.alive) continue;
          const dx = wrapDelta(r.x - jet.x), dy = wrapDelta(r.y - jet.y);
          const ahead = (dx * c + dy * s) >> 14, side = (dy * c - dx * s) >> 14;
          if (ahead <= 0 || fx.abs(side) * 7 > ahead * 4) continue;
          const d = fx.dist(dx, dy);
          if (d < bd) { bd = d; best = i; }
        }
        return best;
      }
      function stepMissiles() {
        for (let i = 0; i < MSL_POOL; i++) {
          const m = msl[i];
          if (!m.alive) continue;
          if (m.tgt >= 0 && !rets[m.tgt].alive) m.tgt = pickTarget();
          if (m.tgt >= 0) {
            const r = rets[m.tgt];
            homingStep(m, wrapDelta(r.x - m.x), wrapDelta(r.y - m.y), ((r.z - m.z) * UH) >> 8, fx);
          } else m.vz -= 5;
          m.x = wrapQ(m.x + m.vx); m.y = wrapQ(m.y + m.vy); m.z += (m.vz * HU) >> 8;
          if ((m.life & 1) === 0) spawn(PT_SMOKE, m.x, m.y, m.z, 40);
          for (let k = 0; k < S.need; k++) {
            const r = rets[k];
            if (r.alive && grabbed(wrapDelta(r.x - m.x), wrapDelta(r.y - m.y), r.z - m.z, 4 << 8)) { collect(k, true); m.alive = false; break; }
          }
          if (!m.alive) continue;
          if (m.z < (groundAt(HM, m.x, m.y) << 8)) { m.alive = false; for (let k = 0; k < 4; k++) spawn(PT_SMOKE, m.x, m.y, m.z + (k << 9), 50 + k * 6); continue; }
          if (--m.life <= 0) m.alive = false;
        }
        if (S.missiles < RAILS) {
          if (--S.armT <= 0) { S.missiles++; S.armT = S.missiles < RAILS ? RE_ARM : 0; }
        }
      }
      /* a return and a ring within five seconds of each other, either order, put three seconds back */
      function mixed(kind) {
        if (S.mixT > 0 && S.mixK !== kind) {
          S.elapsed = S.elapsed > MIX_SEC * 60 ? S.elapsed - MIX_SEC * 60 : 0;
          S.mix3T = 90;
          snd.note(2, 1760, 8, 110, 1);
        }
        S.mixK = kind; S.mixT = MIX_TICKS;
      }
      function collect(k, byMissile) {
        const r = rets[k];
        r.alive = false; S.got++;
        if (byMissile) S.fetched++;
        for (let i = 0; i < 3; i++) spawn(PT_SPARK, r.x, r.y, r.z + ((i - 1) << 10), 24 + i * 6);
        snd.seq(byMissile ? SFX_FETCH : SFX_GRAB);
        S.flash = 40;
        mixed(1);
        /* returns taken inside five seconds of each other make a chain; each link past the first puts daylight back */
        S.chain = S.chainT > 0 ? S.chain + 1 : 1;
        S.chainT = CHAIN_TICKS;
        if (S.chain > S.chainBest) S.chainBest = S.chain;
        if (S.chain > 1) {
          const links = S.chain - 1 < CHAIN_CAP ? S.chain - 1 : CHAIN_CAP, add = links * CHAIN_BONUS;
          S.elapsed = S.elapsed > add ? S.elapsed - add : 0;
          S.popT = 90; S.popN = S.chain; S.popB = links;
          snd.note(2, 1100 + S.chain * 140, 10, 110, 1);
        }
        /* a return taken low over the water, the jet skimming it, puts daylight back */
        if (!byMissile && groundAt(HM, jet.x, jet.y) <= A.world.water && jet.z < ((A.world.water + 24) << 8)) {
          S.skims++;
          S.elapsed = S.elapsed > SKIM_SEC * 60 ? S.elapsed - SKIM_SEC * 60 : 0;
          S.pop2T = 90; S.pop2K = 1; S.pop2B = SKIM_SEC;
        }
        if (S.got >= S.need && S.mode === MODE_FLY) dayClear();
      }

      /* =================================================================
         PARTICLES
         ================================================================= */
      let partNext = 0;
      function spawn(kind, x, y, z, life) {
        const p = parts[partNext];
        partNext = (partNext + 1) % PART_POOL;
        p.kind = kind; p.x = x; p.y = y; p.z = z; p.life = life; p.max = life;
      }
      function stepParts() {
        for (let i = 0; i < PART_POOL; i++) {
          const p = parts[i];
          if (p.life <= 0) continue;
          p.life--;
          if (p.kind === PT_SMOKE) p.z += 24;
          else if (p.kind === PT_SPRAY) p.z -= 40;
        }
        /* the wingtips leave vapour when the jet is working hard */
        if ((S.tick & 1) === 0) {
          const on = (fx.abs(jet.bank) > 4000 || jet.speed > SPD_CRUISE + 40 || jet.rollT > 0 || jet.pulling) ? 1 : 0;
          const rx = -sinA(jet.yaw), ry = cosA(jet.yaw), span = 2;
          const lift = (sinA(jet.bank + jet.roll) * span) >> 6;
          for (let w = 0; w < 2; w++) {
            const sgn = w ? 1 : -1, o = (w * TRAIL_N + trailHead) * 4;
            trail[o] = wrapQ(jet.x + sgn * ((rx * span) >> 6) - ((cosA(jet.yaw) * 2) >> 6));
            trail[o + 1] = wrapQ(jet.y + sgn * ((ry * span) >> 6) - ((sinA(jet.yaw) * 2) >> 6));
            trail[o + 2] = jet.z - sgn * ((lift * HU) >> 8);
            trail[o + 3] = on;
          }
          trailHead = (trailHead + 1) % TRAIL_N;
        }
        /* spray when skimming the water */
        if (groundAt(HM, jet.x, jet.y) <= A.world.water && jet.z < ((A.world.water + 16) << 8) && (S.tick & 3) === 0) {
          spawn(PT_SPRAY, wrapQ(jet.x - ((cosA(jet.yaw) * 3) >> 6)), wrapQ(jet.y - ((sinA(jet.yaw) * 3) >> 6)), (A.world.water << 8) + (4 << 8), 22);
        }
      }

      /* =================================================================
         UPDATE
         ================================================================= */
      function dayClear() {
        const D = DAYS[S.day], left = D.ticks - S.elapsed;
        S.mode = MODE_CLEAR; S.t = 0; S.result = left; S.grade = gradeOf(left, D.ticks, fx);
        const best = bestOf(S.day);
        S.best = left > best ? left : best;
        S.prevBest = best; S.newBest = best > 0 && left > best && !S.hard ? 1 : 0;
        S.newChain = S.savedChain > 1 && S.chainBest > S.savedChain ? 1 : 0;
        if (S.day + 1 < DAYS.length && S.unlocked < S.day + 2) S.unlocked = S.day + 2;
        if (S.day + 1 >= DAYS.length) S.allDone = 1;
        if (S.chainBest > S.savedChain) S.savedChain = S.chainBest > 255 ? 255 : S.chainBest;
        S.medal = medalOf(left, D.ticks, S.day, S.hard); S.newMedal = S.medal > (S.hard ? hardSaved(S.day) : medalSaved(S.day)) ? 1 : 0;
        if (left > best) writeSave(S.day, left, S.day, S.medal); else writeSave(-1, 0, S.day, S.medal);
        snd.seq(SFX_CLEAR);
        if (S.newBest || S.newChain || left < LATE_TICKS) snd.seq(SFX_BEST);
      }
      function sunset() {
        S.mode = MODE_SUNSET; S.t = 0;
        snd.musicStop(60); playing = "";
        snd.seq(SFX_SUNSET);
      }
      function update() {
        S.tick++; S.t++;
        if (S.flash > 0) S.flash--;
        if (S.popT > 0) S.popT--;
        if (S.pop2T > 0) S.pop2T--;
        if (S.mix3T > 0) S.mix3T--;
        if (S.mixT > 0 && S.mode === MODE_FLY) S.mixT--;
        if (S.rstreakT > 0 && S.mode === MODE_FLY && --S.rstreakT === 0) S.rstreak = 0;
        if (S.chainT > 0 && S.mode === MODE_FLY && --S.chainT === 0) S.chain = 0;
        const inp = con.input;
        if (S.viewT > 0) { S.viewT--; if (S.viewT === VIEW_FADE) S.view = S.nextView; }
        if (S.mode === MODE_FLY && inp.take("start")) { S.paused ^= 1; S.setOpen = 0; if (S.paused) snd.musicPause(); else snd.musicResume(); }
        if (S.paused) {
          if (S.setOpen) settingsStep(inp); else if (inp.take("select")) { S.setOpen = 1; S.setRow = 0; }
          engineSound(); snd.tick(); return;
        }
        if ((S.mode === MODE_FLY || S.mode === MODE_CARD) && inp.take("c") && S.viewT === 0) { S.nextView = S.view ^ 1; S.viewT = VIEW_FADE * 2; }

        if (S.mode === MODE_TITLE && S.setOpen) settingsStep(inp);
        else if (S.mode === MODE_TITLE) {
          if (inp.take("left") && S.pickDay > 0) S.pickDay--;
          if (inp.take("right") && S.pickDay + 1 < S.unlocked) S.pickDay++;
          if (inp.take("select")) { S.setOpen = 1; S.setRow = 0; }
          if ((inp.take("up") || inp.take("down")) && hardOpen()) S.hard ^= 1;
          if (inp.take("start") || inp.take("a")) startDay(S.pickDay);
        } else if (S.mode === MODE_CARD) {
          if (S.t >= CARD_TICKS || inp.take("start") || inp.take("a")) { S.mode = MODE_FLY; S.t = 0; S.autopilot = 1; }
        } else if (S.mode === MODE_CLEAR) {
          if (S.t > 60 && (inp.take("start") || inp.take("a"))) {
            if (S.day + 1 < DAYS.length) startDay(S.day + 1);
            else { S.mode = MODE_END; S.t = 0; }
          }
        } else if (S.mode === MODE_SUNSET) {
          if (S.t > 60 && (inp.take("start") || inp.take("a"))) startDay(S.day);
          else if (S.t > 60 && inp.take("select")) toTitle();
        } else if (S.mode === MODE_END) {
          if (S.t > 60 && (inp.take("start") || inp.take("a"))) toTitle();
        }

        /* flight runs on every screen, under autopilot when nobody is flying */
        let keys = 0;
        if (S.mode === MODE_FLY) {
          keys = keysNow();
          if (keys || inp.held.b || inp.held.d) S.autopilot = 0;
          if (S.autopilot) keys = autoKeys() | (keys & K_BURN);
          if (inp.take("b")) fire();
          if (inp.take("d") && jet.rollT === 0) { jet.rollT = ROLL_TICKS; jet.rollDir = (keys & K_LEFT) ? -1 : 1; snd.note(3, 420, 22, 60, 1); }
        } else keys = autoKeys();
        if (S.mode === MODE_FLY) {
          if (S.cool > 0) { S.cool--; S.heat = S.heat > 3 ? S.heat - 3 : 0; keys &= ~K_BURN; }
          else if (keys & K_BURN) { if (++S.heat >= HEAT_MAX) { S.cool = COOL_TICKS; keys &= ~K_BURN; } }
          else if (S.heat > 0) S.heat -= S.heat > 1 ? 2 : 1;
        }
        flightStep(jet, keys, HM);
        if (S.mode === MODE_FLY && WIND_DAY[S.day]) {
          /* a cross-wind in gusts: from the east it pushes the jet west, the way the cirrus lies; day 5 turns it round at midday */
          const g = ((WIND_PUSH + ((sinA(S.tick * 37) * WIND_GUST) >> 14)) * windDir(S.day, S.elapsed, DAYS[S.day].ticks)) >> 8;
          jet.x = wrapQ(jet.x + g); jet.y = wrapQ(jet.y + ((sinA(S.tick * 23) * (WIND_GUST >> 1)) >> 14));
        }
        camStep();
        stepParts();
        if (S.mode === MODE_FLY || S.mode === MODE_CLEAR || S.mode === MODE_SUNSET) stepMissiles();

        if (S.mode === MODE_FLY) {
          S.flown++;
          const Dd = DAYS[S.day];
          for (let k = 0; k < S.need; k++) {
            const r = rets[k];
            if (!r.alive) continue;
            const m = (r.ph >> 4) & 255, a = S.tick * 300 + r.ph;
            if (m < Dd.drift) { r.x = wrapQ(bx[k] + ((cosA(a) * DRIFT_R) >> 6)); r.y = wrapQ(by[k] + ((sinA(a) * DRIFT_R) >> 6)); }
            if (((r.ph >> 8) & 255) < Dd.bob) { r.z = bz[k] + ((sinA(S.tick * 220 + r.ph) * BOB_R) >> 6); const lo = (groundAt(HM, r.x, r.y) + 20) << 8; if (r.z < lo) r.z = lo; }
          }
          for (let k = 0; k < S.nRings; k++) {
            if (!ringOn[k]) continue;
            if (fx.dist(wrapDelta(ringX[k] - jet.x), wrapDelta(ringY[k] - jet.y)) < (5 << 8) && fx.abs(ringZ[k] - jet.z) < (9 << 8)) {
              ringOn[k] = 0; S.ringGot++;
              S.rstreak = S.rstreakT > 0 ? S.rstreak + 1 : 1;
              S.rstreakT = RSTREAK_TICKS;
              mixed(2);
              if (S.rstreak > S.rstreakBest) S.rstreakBest = S.rstreak;
              const rb = RING_SEC + (S.rstreak - 1 < RSTREAK_CAP ? S.rstreak - 1 : RSTREAK_CAP);
              S.elapsed = S.elapsed > rb * 60 ? S.elapsed - rb * 60 : 0;
              S.pop2T = 90; S.pop2K = 2; S.pop2B = rb; S.pop2N = S.rstreak;
              snd.seq(SFX_GRAB); S.flash = 40;
              if (S.rstreak > 1) snd.note(2, 900 + S.rstreak * 200, 10, 110, 1);
              if (S.ringGot === S.nRings) {
                S.sweep = 1;
                S.elapsed = S.elapsed > SWEEP_SEC * 60 ? S.elapsed - SWEEP_SEC * 60 : 0;
                S.pop2T = 150; S.pop2K = 3; S.pop2B = SWEEP_SEC; S.flash = 80;
                snd.seq(SFX_SWEEP);
              }
            }
          }
          for (let k = 0; k < S.need; k++) {
            const r = rets[k];
            if (r.alive && grabbed(wrapDelta(r.x - jet.x), wrapDelta(r.y - jet.y), r.z - jet.z)) collect(k, false);
          }
          if (S.mode === MODE_FLY && !S.god) {
            S.elapsed++;
            const left = DAYS[S.day].ticks - S.elapsed;
            if (left <= LOW_TIME && left > 0 && (left % 60) === 0) { if (left > 600) snd.note(1, 880, 3, 50, 1); else snd.note(1, 1760, 4, 90, 1); }
            for (let m = 0; m < 3; m++) if (left === parOf(DAYS[S.day].ticks, m, S.day, S.hard) && (S.hard ? hardSaved(S.day) : medalSaved(S.day)) < m + 1) snd.seq(SFX_SLIP);
            if (left <= 0) sunset();
          }
        }
        if ((S.tick & 3) === 0) {
          if (S.mode === MODE_TITLE) applyLight(DAYS[0].ticks >> 2, DAYS[0].ticks);
          else applyLight(S.elapsed, DAYS[S.day].ticks);
        }
        engineSound();
        snd.tick();
      }

      /* =================================================================
         RENDER (CHASE)
         Everything is drawn into one surface of our own, then laid on the screen
         with gfx.layer; the HUD is drawn over it with gfx.
         ================================================================= */
      const frame = gfx.surface(W, H), F = frame.data;
      const ybuf = new Int32Array(COLS), hc = new Int32Array(COLS), hazeA = new Uint8Array(COLS), hazeB = new Uint8Array(COLS), hazeT = new Uint8Array(COLS), colAng = new Int32Array(COLS);
      const HAZE_EDGE = [60, 150, 280];
      const occ = new Uint8Array(NBINS * COLS);
      const binZ = new Int32Array(NBINS);
      for (let b = 0; b < NBINS; b++) binZ[b] = PJ.z[b * BIN < STEPS ? b * BIN : STEPS - 1];
      let fxq = 0, fyq = 0, rxq = 0, ryq = 0, horizon = HORIZON, tanQ8 = 0, samples = 0, drawn = 0;
      /* the projection of the last point: screen x and y, depth in 24.8 texels */
      let PX = 0, PY = 0, PZ = 0;
      function hcAt(x) { return horizon - (((x - 160) * tanQ8) >> 8); }
      function project(wx, wy, wz) {
        const dx = wrapDelta(wx - cam.x), dy = wrapDelta(wy - cam.y);
        const zf = (dx * fxq + dy * fyq) >> 14;
        if (zf < CAM_NEAR) return false;
        const side = (dx * rxq + dy * ryq) >> 14;
        const sx = 160 + ((fx.div(side, zf) * 160) >> 8);
        if (sx < -80 || sx > W + 80) return false;
        PX = sx; PZ = zf;
        PY = hcAt(sx) + ((fx.div(cam.z - wz, zf) * PJ.vs) >> 8);
        return true;
      }
      function binOf(zf) {
        let b = 0;
        while (b + 1 < NBINS && binZ[b + 1] <= zf) b++;
        return b;
      }
      /* a sprite into the frame, hidden behind the land that stands nearer than it (bin), dithered away with fog */
      function sblit(spr, x, y, bin, fade) {
        const w = spr.w, h = spr.h, d = spr.data, x0 = x - spr.ax, y0 = y - spr.ay;
        for (let sx = 0; sx < w; sx++) {
          const X = x0 + sx;
          if (X < 0 || X >= W) continue;
          const lim = bin >= 0 ? occ[bin * COLS + (X >> 1)] : H;
          drawn += h;
          for (let sy = 0; sy < h; sy++) {
            const Y = y0 + sy;
            if (Y < 0) continue;
            if (Y >= lim) break;
            const v = d[sy * w + sx];
            if (v === 0) continue;
            if (fade > 0 && BAY[((Y & 3) << 2) | (X & 3)] < fade) continue;
            F[Y * W + X] = v;
          }
        }
      }
      /* a mask sprite: every pixel under it goes one step darker through the shade table */
      function sshade(spr, x, y) {
        const w = spr.w, h = spr.h, d = spr.data, x0 = x - spr.ax, y0 = y - spr.ay, L = A.shade;
        for (let sy = 0; sy < h; sy++) {
          const Y = y0 + sy;
          if (Y < 0 || Y >= H) continue;
          for (let sx = 0; sx < w; sx++) {
            const X = x0 + sx;
            if (X < 0 || X >= W || d[sy * w + sx] === 0) continue;
            F[Y * W + X] = L[F[Y * W + X]];
          }
        }
      }
      function line(x0, y0, x1, y1, c) {
        let dx = fx.abs(x1 - x0), dy = -fx.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, n = 0;
        while (n++ < 400) {
          if (x0 >= 0 && x0 < W && y0 >= 0 && y0 < H) F[y0 * W + x0] = c;
          if (x0 === x1 && y0 === y1) break;
          const e2 = err << 1;
          if (e2 >= dy) { err += dy; x0 += sx; }
          if (e2 <= dx) { err += dx; y0 += sy; }
        }
      }

      /* the high cloud: each a few fibres of cirrus lying along the wind (east to west), each fibre cut in
         four and every piece projected from the world, so the streaks lean with the horizon and stretch
         overhead as the jet passes under them. A piece is hidden where the land stands in front of it. */
      function lineOcc(x0, y0, x1, y1, c, bin) {
        let dx = fx.abs(x1 - x0), dy = -fx.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, n = 0;
        while (n++ < 400) {
          if (x0 >= 0 && x0 < W && y0 >= 0 && y0 < occ[bin * COLS + (x0 >> 1)]) F[y0 * W + x0] = c;
          if (x0 === x1 && y0 === y1) break;
          const e2 = err << 1;
          if (e2 >= dy) { err += dy; x0 += sx; }
          if (e2 <= dx) { err += dx; y0 += sy; }
        }
      }
      function highCloud() {
        if (!highOn()) return;
        const HZ = A.world.cloud.high.z << 8;
        for (let i = 0; i < nHi; i++) {
          const w = hiW[i], nf = 3 + (i % 3);
          for (let f = 0; f < nf; f++) {
            const hsh = (i * 131 + f * 29) % 97;
            const len = (w * (60 + (hsh % 40))) >> 7, off = (f * 5 - nf * 2) + (hsh % 3);
            const x0 = hiX[i] - ((len >> 1) << 8) + (((hsh * 7) % 23 - 11) << 8), y0 = hiY[i] + (off << 8);
            const droop = (hsh & 1) ? 0 : 1;            // a mare's tail: the last piece curls down
            let lx = 0, ly = 0, have = false;
            for (let q = 0; q <= 4; q++) {
              const z = HZ - (droop && q === 4 ? (10 << 8) : 0);
              if (!project(x0 + (((len * q) >> 2) << 8), y0 + (droop && q === 4 ? (3 << 8) : 0), z)) { have = false; continue; }
              const px = PX, py = PY, bin = binOf(PZ);
              if (have && fx.abs(px - lx) < 320 && fx.abs(py - ly) < 240) {
                const c = q === 1 || q === 4 ? IX.cloud + 3 : IX.cloud + 4;
                lineOcc(lx, ly, px, py, c, bin);
                /* near ones get a shadowed underside */
                if (PZ < (90 << 8)) lineOcc(lx, ly + 1, px, py + 1, IX.cloud + 2, bin);
              }
              lx = px; ly = py; have = true;
            }
          }
        }
      }

      function terrain() {
        fxq = cosA(cam.yaw); fyq = sinA(cam.yaw); rxq = -fyq; ryq = fxq;
        horizon = HORIZON + ((sinA(cam.pitch) * 160) >> 14);
        /* in a dive the horizon sits a little higher still, so the jet reads against the ground */
        if (cam.pitch < 0) horizon += (sinA(cam.pitch) * 80) >> 14;
        tanQ8 = sinA(cam.bank) >> 6;
        const yawC = cam.yaw >> 6;
        for (let i = 0; i < COLS; i++) {
          ybuf[i] = H;
          hc[i] = hcAt((i << 1) + 1);
          colAng[i] = (yawC + PJ.ang[i]) & 1023;
          /* the haze is gold toward the sun and lilac away from it */
          let d = (colAng[i] - (SUN_YAW >> 6)) & 1023;
          if (d > 512) d = 1024 - d;
          /* two tones and how far between them, dithered pixel by pixel across each edge */
          let k = 0, t = 0;
          while (k < 3 && d >= HAZE_EDGE[k] + 16) k++;
          if (k < 3 && d > HAZE_EDGE[k] - 16) t = (d - (HAZE_EDGE[k] - 16)) >> 1;
          hazeA[i] = IX.haze + k; hazeB[i] = IX.haze + (k < 3 ? k + 1 : 3); hazeT[i] = t;
        }
        const camZq = cam.z >> 4, cx = cam.x, cy = cam.y;
        const lfx = fxq - rxq, lfy = fyq - ryq;
        let lv = 0, hm = HM, cm = CM, sh = 8, msk = MAPM, rsh = 9;
        for (let k = 0; k < STEPS; k++) {
          if (lv + 1 < LV_FROM.length && k === LV_FROM[lv + 1]) { lv++; hm = LV_H[lv]; cm = LV_C[lv]; sh = 8 + lv; msk = MAPM >> lv; rsh = 9 - lv; }
          if ((k & (BIN - 1)) === 0) occ.set(ybuf.subarray(0, COLS), (k >> 3) * COLS);
          const z = PJ.z[k], inv = PJ.inv[k], zd = PJ.zd[k], f = S.haze ? PJ.fog[k] : 0;
          const ddx = (rxq * zd) >> 14, ddy = (ryq * zd) >> 14;
          let px = cx + ((lfx * (z >> 2)) >> 12) + (ddx >> 1), py = cy + ((lfy * (z >> 2)) >> 12) + (ddy >> 1);
          for (let i = 0; i < COLS; i++, px += ddx, py += ddy) {
            const yb = ybuf[i];
            if (yb <= 0) continue;
            const mi = (((py >> sh) & msk) << rsh) | ((px >> sh) & msk);
            let y = hc[i] + (((camZq - (hm[mi] << 4)) * inv) >> 12);
            samples++;
            if (y >= yb) continue;
            if (y < 0) y = 0;
            const col = cm[mi], ha = hazeA[i], hb = hazeB[i], ht = hazeT[i], x0 = i << 1;
            ybuf[i] = y;
            if (f === 0) {
              for (let r = y, o = y * W + x0; r < yb; r++, o += W) { F[o] = col; F[o + 1] = col; }
            } else {
              const b0 = x0 & 3, b1 = (x0 + 1) & 3;
              for (let r = y, o = y * W + x0; r < yb; r++, o += W) {
                const b = (r & 3) << 2;
                F[o] = BAY[b | b0] < f ? (BAY[(b | b0) ^ 5] < ht ? hb : ha) : col;
                F[o + 1] = BAY[b | b1] < f ? (BAY[(b | b1) ^ 5] < ht ? hb : ha) : col;
              }
            }
          }
        }
        occ.set(ybuf.subarray(0, COLS), (NBINS - 1) * COLS);
      }
      function sky() {
        const SK = IX.sky, ST = IX.streak;
        for (let i = 0; i < COLS; i++) {
          const top = ybuf[i], h0 = hc[i], ha = hazeA[i], hb = hazeB[i], ht = hazeT[i], x0 = i << 1, ang = colAng[i];
          /* without haze the strip's two tones meet in a straight line instead of a dither: the farther a column is
             toward the next tone, the more of its strip, from the top down, is that tone */
          const split = 11 - ((ht * 11) >> 4);
          for (let r = 0; r < top; r++) {
            const d = h0 - r, b = (r & 3) << 2, q0 = b | (x0 & 3), q1 = b | ((x0 + 1) & 3);
            if (!S.haze) {
              /* crisp: the haze strip, the brightest sky and the bands, each one solid colour with a clean edge */
              let c = d < 11 ? (d < split ? ha : hb) : (d < 16 ? SK + 15 : SK + ((d - 16) >> 3 > 14 ? 0 : 15 - ((d - 16) >> 3)));
              if ((d === 70 || d === 71 || d === 96) && ((((ang + (d << 3)) >> 6) * 37 + d) & 3) === 0 && BAY[b | (x0 & 3)] < 12) c = ST + (d & 1);
              F[r * W + x0] = c; F[r * W + x0 + 1] = c;
              continue;
            }
            let c0 = BAY[q0 ^ 5] < ht ? hb : ha, c1 = BAY[q1 ^ 5] < ht ? hb : ha;
            if (d < 6) { /* the haze itself */ }
            else if (d < 16) { const th = (d - 6) + 3; if (BAY[q0] < th) c0 = SK + 15; if (BAY[q1] < th) c1 = SK + 15; }
            else {
              const band = (d - 16) >> 3, frac = ((d - 16) & 7) << 1;
              const lo = band > 14 ? 0 : 15 - band, hi = lo > 0 ? lo - 1 : 0;
              c0 = BAY[b | (x0 & 3)] < frac ? SK + hi : SK + lo;
              c1 = BAY[b | ((x0 + 1) & 3)] < frac ? SK + hi : SK + lo;
              /* thin high streaks, fixed to the sky so they turn with it */
              if ((d === 70 || d === 71 || d === 96) && ((((ang + (d << 3)) >> 6) * 37 + d) & 3) === 0 && BAY[b | (x0 & 3)] < 12) { c0 = ST + (d & 1); c1 = c0; }
            }
            F[r * W + x0] = c0; F[r * W + x0 + 1] = c1;
          }
        }
        /* the sun, low in the west, behind any hill in front of it */
        let a = (SUN_YAW - cam.yaw) & 65535; if (a >= 32768) a -= 65536;
        if (a > -12000 && a < 12000) {
          const c = cosA(a);
          if (c > 2000) {
            const sx = 160 + ((fx.div(sinA(a), c) * 160) >> 8);
            sblit(A.sun, sx, hcAt(sx) - sunElev - 4, NBINS - 1, 0);
          }
        }
      }

      const BB_Z = new Int32Array(BB_MAX), BB_X = new Int32Array(BB_MAX), BB_Y = new Int32Array(BB_MAX), BB_K = new Int32Array(BB_MAX), BB_O = new Int32Array(BB_MAX);
      let nBB = 0;
      const BK_PUFF = 1, BK_RET = 2, BK_MSL = 3, BK_PART = 4, BK_MARK = 5;
      function addBB(kind, obj) {
        if (nBB >= BB_MAX) return;
        BB_Z[nBB] = PZ; BB_X[nBB] = PX; BB_Y[nBB] = PY; BB_K[nBB] = kind; BB_O[nBB] = obj; nBB++;
      }
      function pxSize(worldQ8, zf) { return (fx.div(worldQ8, zf) * 160) >> 8; }
      function pickSize(table, px) {
        let k = 0;
        while (k + 1 < table.length && table[k + 1] <= px) k++;
        return k;
      }
      let inCloud = 0;
      /* a puff's sprite: its size, one of the shapes (by its number, so it keeps it), and the lighting */
      const PS = A.puffShapes, PL = A.puffLights;
      function puffSpr(size, i, lit) { return A.puffs[(size * PS + i % PS) * PL + lit]; }
      function billboards() {
        nBB = 0; inCloud = 0;
        /* which side of the view the sun is on, so the puffs are lit from it */
        let sa = (SUN_YAW - cam.yaw) & 65535; if (sa >= 32768) sa -= 65536;
        const lit = sa >= 0 ? 1 : 0;
        const nLow = lowOn() ? nPuffs : 0;
        for (let i = 0; i < nLow; i++) {
          const p = puffs[i];
          const dx = wrapDelta(p.x - cam.x), dy = wrapDelta(p.y - cam.y), dz = fx.abs(p.z - cam.z);
          if (fx.dist(dx, dy) < p.r && dz < ((p.r * 3) >> 2)) inCloud = 1;
          else if (project(p.x, p.y, p.z)) addBB(BK_PUFF, i);
        }
        /* the world's landmarks (Durdle Door, Corfe Castle): four numbers each, x, y, base, kind */
        const MK = A.worldMarks[worldNow];
        for (let i = 0; i < A.worldMarkN[worldNow] * 4; i += 4)
          if (project(((MK[i] << 8) + 128), ((MK[i + 1] << 8) + 128), MK[i + 2] << 8)) addBB(BK_MARK, i);
        for (let i = 0; i < S.need; i++) {
          const r = rets[i];
          if (r.alive && project(r.x, r.y, r.z + ((sinA(S.tick * 400 + r.ph) * 3) >> 6))) addBB(BK_RET, i);
        }
        for (let i = 0; i < MSL_POOL; i++) if (msl[i].alive && project(msl[i].x, msl[i].y, msl[i].z)) addBB(BK_MSL, i);
        for (let i = 0; i < PART_POOL; i++) if (parts[i].life > 0 && project(parts[i].x, parts[i].y, parts[i].z)) addBB(BK_PART, i);
        /* far first */
        for (let i = 1; i < nBB; i++) {
          const z = BB_Z[i], x = BB_X[i], y = BB_Y[i], k = BB_K[i], o = BB_O[i];
          let j = i - 1;
          while (j >= 0 && BB_Z[j] < z) { BB_Z[j + 1] = BB_Z[j]; BB_X[j + 1] = BB_X[j]; BB_Y[j + 1] = BB_Y[j]; BB_K[j + 1] = BB_K[j]; BB_O[j + 1] = BB_O[j]; j--; }
          BB_Z[j + 1] = z; BB_X[j + 1] = x; BB_Y[j + 1] = y; BB_K[j + 1] = k; BB_O[j + 1] = o;
        }
        for (let i = 0; i < nBB; i++) {
          const z = BB_Z[i], bin = binOf(z), fog = S.haze ? PJ.fog[bin * BIN < STEPS ? bin * BIN : STEPS - 1] : 0;
          const k = BB_K[i], x = BB_X[i], y = BB_Y[i];
          if (k === BK_PUFF) {
            const px = pxSize(puffs[BB_O[i]].r, z);
            if (px > 60) continue;
            sblit(puffSpr(pickSize(A.puffR, px), BB_O[i], lit), x, y, bin, fog);
          } else if (k === BK_RET) {
            const px = pxSize(3 << 8, z), s = pickSize(A.returnW, px);
            sblit(A.returns[s * 2 + ((S.tick + BB_O[i] * 7) >> 4 & 1)], x, y, bin, fog > 6 ? 6 : fog);
            if (((S.tick + BB_O[i] * 5) & 31) < 4) sblit(A.spark[1], x + (A.returnW[s] >> 1) + 2, y - A.returnW[s], bin, 0);
          } else if (k === BK_MARK) {
            const MK = A.worldMarks[worldNow], kind = MK[BB_O[i] + 3], px = pxSize(A.markSpan[kind] << 8, z);
            /* the view of the model from where the camera looks: one of markHeads round the compass */
            const hd = ((cam.yaw + (1 << (A.markShift - 1))) >> A.markShift) & (A.markHeads - 1);
            if (px >= 2) sblit(A.marks[(kind * A.markHeads + hd) * A.markW.length + pickSize(A.markW, px)], x, y, bin, fog);
          } else if (k === BK_MSL) {
            sblit(A.missile, x, y, bin, 0);
            sblit(A.flame[S.tick & 1], x, y, bin, 0);
          } else {
            const p = parts[BB_O[i]];
            if (p.kind === PT_SPARK) sblit(A.spark[(p.life >> 2) & 3], x, y, bin, 0);
            else {
              const age = p.max - p.life, size = pxSize((1 << 8) + (age << 4), z), r = size < 1 ? 0 : (size > 4 ? 3 : size - 1);
              const tone = p.kind === PT_SPRAY ? 0 : (age < (p.max >> 2) ? 0 : (age < (p.max >> 1) ? 1 : 2));
              sblit(A.smoke[tone * 4 + r], x, y, bin, (age << 4) > p.max * 12 ? 8 : fog);
            }
          }
        }
      }
      /* the rings to thread: a circle of twelve strokes standing in the air, hidden where the land is in front */
      function ringsChase() {
        for (let k = 0; k < S.nRings; k++) {
          if (!ringOn[k] || !project(ringX[k], ringY[k], ringZ[k] + (RING_R << 8))) continue;
          const cx = PX, cy = PY, bin = binOf(PZ);
          let R = pxSize(RING_R << 8, PZ);
          if (R > 90) continue;
          if (R < 3) R = 3;
          const c = ((S.tick >> 3) + k) & 1 ? IX.gold : IX.cream;
          /* a pole down to the water, with a foot, so a ring far off is easy to spot and to line up */
          if (project(ringX[k], ringY[k], A.world.water << 8)) {
            const by0 = PY, bx0 = PX;
            lineOcc(bx0, by0, cx, cy + R, c, bin);
            lineOcc(bx0 - 3, by0, bx0 + 3, by0, c, bin);
          }
          let lx = 0, ly = 0;
          for (let q = 0; q <= 12; q++) {
            const a = q * 5461, x = cx + ((cosA(a) * R) >> 14), y = cy + ((sinA(a) * R) >> 14);
            if (q > 0) { lineOcc(lx, ly, x, y, c, bin); lineOcc(lx, ly + 1, x, y + 1, c, bin); }
            lx = x; ly = y;
          }
        }
      }
      function trails() {
        for (let w = 0; w < 2; w++) {
          let lx = 0, ly = 0, have = false;
          for (let n = 1; n <= 10; n++) {
            const idx = (trailHead - n + TRAIL_N * 2) % TRAIL_N, o = (w * TRAIL_N + idx) * 4;
            if (!trail[o + 3] || !project(trail[o], trail[o + 1], trail[o + 2])) { have = false; continue; }
            /* dashes, short and kept clear of the bottom of the picture: whole trails read as wires */
            if (have && (n & 1) === 0 && PY < H - 70 && ly < H - 70 && fx.abs(PX - lx) < 60 && fx.abs(PY - ly) < 60) line(lx, ly, PX, PY, n < 5 ? IX.white : IX.cloud + 4);
            lx = PX; ly = PY; have = true;
          }
        }
      }
      function jetChase() {
        if (!project(jet.x, jet.y, jet.z)) return;
        const jx = PX, jy = PY;
        /* its shadow on the ground or the water below */
        const g = groundAt(HM, jet.x, jet.y) << 8;
        if (project(jet.x, jet.y, g) && PY < H) sshade(A.shadow.jet, PX, PY);
        /* the frame: the jet's pitch against the camera's, and its roll against the camera's bank, each through
           the build's table to the nearest frame (rolls are finest through the banks of an ordinary turn) */
        let rp = (jet.pitch - cam.pitch) >> 8;
        if (rp < -32) rp = -32; else if (rp > 32) rp = 32;
        const pi = A.jet.pitchIdx[rp + 32];
        const rel = (jet.bank - cam.bank + jet.roll) & 65535;
        const ri = A.jet.rollIdx[rel >> 8];
        const spr = A.jet.chase[pi * A.jet.rolls + ri];
        sblit(spr, jx, jy, -1, 0);
        const P = spr.pts, burn = jet.speed > SPD_CRUISE + 20;
        for (let n = 0; n < 2; n++) {
          if (burn) sblit(A.flame[(S.tick + n) & 1], jx + P[n * 2], jy + P[n * 2 + 1] + 1, -1, 0);
          else sblit(A.glow, jx + P[n * 2], jy + P[n * 2 + 1], -1, 0);
        }
      }
      function cloudFog() {
        if (!inCloud) return;
        const c = IX.cloud + 4, c2 = IX.cloud + 3;
        for (let y = 0; y < H; y++) {
          const b = (y & 3) << 2;
          for (let x = 0; x < W; x++) { const t = BAY[b | (x & 3)]; if (t < 9) F[y * W + x] = t < 4 ? c2 : c; }
        }
      }
      function drawChase() {
        samples = 0; drawn = 0;
        terrain();
        sky();
        highCloud();
        billboards();
        ringsChase();
        trails();
        jetChase();
        cloudFog();
        if (jet.speed > SPD_CRUISE + 20) speedLines();
      }
      /* the burner: streaks fly out past the edges of the picture, in the sides so the jet stays clear */
      const SL_ANG = [-30, -12, 12, 30, 150, 168, 192, 210, -48, 48, 132, 228];
      function speedLines() {
        /* streaks start as the burner bites and lengthen with the speed; the outer four join past the half way mark */
        const f = jet.speed - SPD_CRUISE, n = f > 60 ? 12 : 8, ln = 4 + (f >> 3);
        for (let i = 0; i < n; i++) {
          const a = SL_ANG[i] * 182, r0 = 100 + (((S.tick * 11 + i * 41) & 63) << 1);
          const cx = cosA(a), sy = sinA(a);
          const x0 = 160 + ((cx * r0) >> 14), y0 = 120 - ((sy * r0) >> 14);
          line(x0, y0, 160 + ((cx * (r0 + ln)) >> 14), 120 - ((sy * (r0 + ln)) >> 14), IX.cloud + 4);
        }
      }

      /* =================================================================
         RENDER (TOP)
         North up, one texel a pixel. The jet's shadow falls east of it, as far as it is high.
         ================================================================= */
      const EDGE = 96;                          // how far off the left and top a sprite's centre may be and still show
      function drawTop() {
        samples = 0; drawn = 0;
        const ox = ((jet.x >> 8) - 160) & MAPM, oy = ((jet.y >> 8) - 120) & MAPM;
        const n1 = MAP - ox < W ? MAP - ox : W;
        for (let r = 0; r < H; r++) {
          const s = ((oy + r) & MAPM) << 9, o = r * W;
          F.set(CM.subarray(s + ox, s + ox + n1), o);
          if (n1 < W) F.set(CM.subarray(s, s + W - n1), o + n1);
        }
        /* screen x and y of a world point: the world wraps, so a point just off the left or top edge comes out
           negative rather than near 512, and a sprite there is clipped by the edge instead of dropped whole */
        function sx(wx) { return ((((wx >> 8) - ox) + EDGE) & MAPM) - EDGE; }
        function sy(wy) { return ((((wy >> 8) - oy) + EDGE) & MAPM) - EDGE; }
        /* cloud shadows */
        const nLow = lowOn() ? nPuffs : 0;
        for (let i = 0; i < nLow; i++) {
          const p = puffs[i], r = p.r >> 8, x = sx(p.x) + ((p.z >> 8) >> 2), y = sy(p.y);
          if (x > W + 50 || y > H + 50) continue;
          sshade(puffSpr(pickSize(A.puffR, r), i, 0), x, y);
        }
        /* the returns, each with its shadow */
        for (let i = 0; i < S.need; i++) {
          const r = rets[i];
          if (!r.alive) continue;
          const x = sx(r.x), y = sy(r.y);
          if (x > W + 20 || y > H + 20) continue;
          const alt = (r.z >> 8) - groundAt(HM, r.x, r.y);
          sshade(A.shadow.small, x + (alt >> 3), y + 2);
          sblit(A.returns[10 + ((S.tick + i * 7) >> 4 & 1)], x, y + ((sinA(S.tick * 400 + r.ph) * 2) >> 14), -1, 0);
          if (((S.tick + i * 5) & 31) < 4) sblit(A.spark[1], x + 7, y - 8, -1, 0);
        }
        for (let k = 0; k < S.nRings; k++) {
          if (!ringOn[k]) continue;
          const x = sx(ringX[k]), y = sy(ringY[k]);
          if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
          for (let q = 0; q < 12; q++) {
            const px = x + ((cosA(q * 5461) * RING_R) >> 14), py = y + ((sinA(q * 5461) * RING_R) >> 14);
            if (px >= 0 && px < W && py >= 0 && py < H) F[py * W + px] = ((S.tick >> 3) + k) & 1 ? IX.gold : IX.cream;
            const qx = x + ((cosA(q * 5461) * (RING_R - 1)) >> 14), qy = y + ((sinA(q * 5461) * (RING_R - 1)) >> 14);
            if (qx >= 0 && qx < W && qy >= 0 && qy < H) F[qy * W + qx] = ((S.tick >> 3) + k) & 1 ? IX.gold : IX.cream;
          }
        }
        for (let i = 0; i < PART_POOL; i++) {
          const p = parts[i];
          if (p.life <= 0) continue;
          const x = sx(p.x), y = sy(p.y);
          if (x > W + 8 || y > H + 8) continue;
          if (p.kind === PT_SPARK) sblit(A.spark[(p.life >> 2) & 3], x, y, -1, 0);
          else { const age = p.max - p.life; sblit(A.smoke[(p.kind === PT_SPRAY ? 0 : (age < (p.max >> 1) ? 1 : 2)) * 4 + (age < 8 ? 0 : 1)], x, y, -1, 0); }
        }
        for (let i = 0; i < MSL_POOL; i++) {
          const m = msl[i];
          if (!m.alive) continue;
          sblit(A.missile, sx(m.x), sy(m.y), -1, 0);
        }
        /* the clouds below the jet, then its shadow and the jet, then the clouds above it */
        topClouds(false);
        const jalt = (jet.z >> 8) - groundAt(HM, jet.x, jet.y);
        const hi = ((jet.yaw + (1 << (A.jet.headShift - 1))) >> A.jet.headShift) & (A.jet.headings - 1), spr = A.jet.top[hi];
        sshade(spr, 160 + (jalt >> 3), 120 + (jalt >> 5));
        sblit(spr, 160, 120, -1, 0);
        if (jet.speed > SPD_CRUISE + 20) { const P = spr.pts; sblit(A.flame[S.tick & 1], 160 + P[0], 120 + P[1], -1, 0); sblit(A.flame[(S.tick + 1) & 1], 160 + P[2], 120 + P[3], -1, 0); }
        topClouds(true);
        function topClouds(above) {
          for (let i = 0; i < nLow; i++) {
            const p = puffs[i], x = sx(p.x), y = sy(p.y), r = p.r >> 8;
            if (x > W + 50 || y > H + 50 || (p.z > jet.z) !== above) continue;
            sblit(puffSpr(pickSize(A.puffR, r), i, 0), x, y, -1, 0);   // the sun is in the west: lit from the left
          }
        }
      }

      /* =================================================================
         LOGO
         The title's logotype, drawn into the frame by its own blitter so it can move pixels
         row by row: PATROL's letters fly in from the right one after another with speed lines
         behind them and settle with a bounce, the TAX badge drops in and its wings unfold,
         then the reflection half ripples like the lake, a glint runs along the horizon line
         and a sheen crosses the sky half now and then.
         ================================================================= */
      const LG = A.logo, LC = IX.logo, LOGO_X = 58, LOGO_Y = 50, BADGE_Y = 33;
      const FLY_T = 18, FLY_GAP = 7, FLY_FROM = 10, BOUNCE = [-3, -4, -3, -2, -1, 0];
      const BADGE_AT = FLY_FROM + 5 * FLY_GAP + FLY_T, WING_AT = BADGE_AT + 14, WING_T = 16, GLINT_AT = WING_AT + WING_T, SHEEN_AT = GLINT_AT + 30;
      const SKY_LO = LC.sky, SKY_HI = LC.sky + 6;
      /* how far right of its place a letter is at title tick t, and how fast it is going */
      function flyOffset(i, t) {
        const k = t - (FLY_FROM + i * FLY_GAP);
        if (k < 0) return 400;
        if (k < FLY_T) { const d = FLY_T - k; return (d * d * 205) >> 8; }
        const b = k - FLY_T;
        return b < BOUNCE.length ? BOUNCE[b] : 0;
      }
      /* one sprite into the frame: rows below the horizon shifted by the ripple, the sheen and the glint on top.
         flip mirrors it about its anchor; cut stops it that many columns from the anchor (the wings unfolding). */
      function logoBlit(spr, x, y, flip, cut, ripple, t) {
        const w = spr.w, h = spr.h, d = spr.data, hy = LG.hy;
        const sheen = t >= SHEEN_AT && ((t - SHEEN_AT) % 200) < 90 ? ((t - SHEEN_AT) % 200) * 4 - 60 : -999;
        const glint = t >= GLINT_AT && ((t - GLINT_AT) % 150) < 80 ? ((t - GLINT_AT) % 150) * 3 - 10 : -999;
        for (let sy = 0; sy < h; sy++) {
          const ry = sy - spr.ay, Y = y + ry;
          if (Y < 0 || Y >= H) continue;
          const shift = ripple && ry > hy ? (sinA(t * 900 + ry * 5200) * 3) >> 15 : 0;
          for (let sx = 0; sx < w; sx++) {
            let v = d[sy * w + sx];
            if (v === 0) continue;
            const rx = flip ? spr.ax - sx : sx - spr.ax;
            if (cut >= 0 && (flip ? -rx : rx) > cut) continue;
            const X = x + rx + shift;
            if (X < 0 || X >= W) continue;
            const lx = X - LOGO_X, ly = Y - LOGO_Y;
            if (v >= SKY_LO && v < SKY_HI) { const b = lx - (ly >> 1) - sheen; if (b >= 0 && b < 5) v = LC.sheen; }
            else if (v === LC.horizon && lx >= glint && lx < glint + 12) v = IX.white;
            F[Y * W + X] = v;
          }
        }
      }
      function drawLogo() {
        const t = S.t;
        /* the letters, last first so an arriving letter's speed lines run behind the ones that have landed */
        for (let i = LG.letters.length - 1; i >= 0; i--) {
          const off = flyOffset(i, t);
          if (off >= 400) continue;
          const spr = LG.letters[i], x = LOGO_X + i * LG.gap + off, k = t - (FLY_FROM + i * FLY_GAP);
          if (k < FLY_T) {
            /* speed lines: as long as the letter is fast, in its own colours */
            const len = (FLY_T - k) * 9;
            for (let r = 3; r < LG.h; r += 7) {
              const c = r < LG.hy ? SKY_LO + ((r * 6) >> 5) : LC.lake + 1;
              const y = LOGO_Y + r, x0 = x + 30 + ((LG.h - r) >> 2);
              if (y < 0 || y >= H) continue;
              for (let xx = x0; xx < x0 + len && xx < W; xx += ((xx - x0) >> 3) + 1) if (xx >= 0) F[y * W + xx] = c;
            }
          }
          logoBlit(spr, x, LOGO_Y, false, -1, k >= FLY_T, t);
        }
        if (t < BADGE_AT) return;
        /* the badge drops in and bounces; the wings unfold from it */
        const kb = t - BADGE_AT, drop = kb < 10 ? ((10 - kb) * (10 - kb) * 3) >> 3 : (kb < 16 ? BOUNCE[kb - 10] >> 1 : 0);
        const by = BADGE_Y - drop, half = LG.badge.w >> 1;
        if (t >= WING_AT) {
          const kw = t - WING_AT, reach = kw >= WING_T ? 999 : (LG.wing.w * kw) >> 4;
          const lift = kw >= WING_T ? ((sinA(t * 500) * 1) >> 14) : 0;      // a slow beat once open
          logoBlit(LG.wing, 160 + half - 3, by + lift, false, reach, false, t);
          logoBlit(LG.wing, 160 - half + 2, by + lift, true, reach, false, t);
        }
        logoBlit(LG.badge, 160, by, false, -1, false, t);
      }

      /* =================================================================
         HUD
         ================================================================= */
      const TXT = IX.white, SHD = IX.ink;
      function textS(s, x, y, c, sc) { gfx.text(s, x + 1, y + 1, SHD, sc); gfx.text(s, x, y, c, sc); }
      function textCS(s, x, y, c, sc) { gfx.textC(s, x + 1, y + 1, SHD, sc); gfx.textC(s, x, y, c, sc); }
      function textRS(s, x, y, c, sc) { gfx.textR(s, x + 1, y + 1, SHD, sc); gfx.textR(s, x, y, c, sc); }
      function pad3(n) { return n < 10 ? "00" + n : (n < 100 ? "0" + n : "" + n); }
      function clockText(ticks) {
        const sec = (ticks * 1093) >> 16;        // ticks over 60
        const min = (sec * 1093) >> 16;          // seconds over 60
        const s = sec - min * 60;
        return min + ":" + (s < 10 ? "0" + s : "" + s);
      }
      function radar() {
        const RX = 274, RY = 194, R = 22;
        gfx.rect(RX - R - 2, RY - R - 2, R * 2 + 5, R * 2 + 5, IX.panel);
        gfx.frame(RX - R - 2, RY - R - 2, R * 2 + 5, R * 2 + 5, IX.panelHi);
        const sw = (S.tick * 1200) & 65535;
        for (let k = 0; k < R; k += 2) gfx.pixel(RX + ((sinA(sw) * k) >> 14), RY - ((cosA(sw) * k) >> 14), IX.radar);
        gfx.pixel(RX, RY, IX.white); gfx.pixel(RX, RY - 1, IX.white);
        const c = cosA(jet.yaw), s = sinA(jet.yaw);
        for (let i = 0; i < S.need; i++) {
          const r = rets[i];
          if (!r.alive) continue;
          const dx = wrapDelta(r.x - jet.x), dy = wrapDelta(r.y - jet.y);
          let ahead = ((dx * c + dy * s) >> 14) >> 11, side = ((dy * c - dx * s) >> 14) >> 11;   // eight texels a pixel
          if (ahead > R) ahead = R; if (ahead < -R) ahead = -R; if (side > R) side = R; if (side < -R) side = -R;
          const hiRet = r.z > jet.z + (20 << 8), loRet = r.z < jet.z - (20 << 8);
          gfx.rect(RX + side, RY - ahead, 2, 2, hiRet ? IX.cream : (loRet ? IX.gold : IX.radar));
        }
      }
      /* where the nearest return is: a bracket round it on screen, else an arrow at the edge it lies toward */
      /* a marker for one thing in the world: brackets and its distance when it is on screen, else an arrow at
         the edge it lies toward; `ey` is the arrow's row, so two markers do not sit on each other */
      function marker(wx, wy, wz, d, col, ey) {
        const dx = wrapDelta(wx - jet.x), dy = wrapDelta(wy - jet.y);
        const c = cosA(jet.yaw), s = sinA(jet.yaw);
        const ahead = (dx * c + dy * s) >> 14, side = (dy * c - dx * s) >> 14;
        const dz = (wz - jet.z) >> 8, txt = "" + (d >> 8);
        if (ahead > 0 && project(wx, wy, wz) && PX > 14 && PX < W - 14 && PY > 18 && PY < H - 20) {
          const x = PX, y = PY;
          gfx.rect(x - 10, y - 10, 4, 1, col); gfx.rect(x - 10, y - 10, 1, 4, col);
          gfx.rect(x + 7, y - 10, 4, 1, col); gfx.rect(x + 10, y - 10, 1, 4, col);
          gfx.rect(x - 10, y + 10, 4, 1, col); gfx.rect(x - 10, y + 7, 1, 4, col);
          gfx.rect(x + 7, y + 10, 4, 1, col); gfx.rect(x + 10, y + 7, 1, 4, col);
          textCS(txt, x, y + 13, col, 1);
        } else {
          const right = side >= 0, x = right ? W - 12 : 12;
          tri(x + (right ? 5 : -5), ey, right ? 1 : -1, col);
          textCS(txt, x, ey + 8, col, 1);
          if (dz > 25) textCS("HIGH", x, ey + 18, IX.dim, 1); else if (dz < -25) textCS("LOW", x, ey + 18, IX.dim, 1);
        }
      }
      function pointer() {
        let best = -1, bd = 1 << 30;
        for (let i = 0; i < S.need; i++) {
          if (!rets[i].alive) continue;
          const d = fx.dist(wrapDelta(rets[i].x - jet.x), wrapDelta(rets[i].y - jet.y));
          if (d < bd) { bd = d; best = i; }
        }
        if (best >= 0) marker(rets[best].x, rets[best].y, rets[best].z, bd, (S.tick & 16) ? IX.gold : IX.cream, 104);
        let rb = -1, rd = 1 << 30;
        for (let k = 0; k < S.nRings; k++) {
          if (!ringOn[k]) continue;
          const d = fx.dist(wrapDelta(ringX[k] - jet.x), wrapDelta(ringY[k] - jet.y));
          if (d < rd) { rd = d; rb = k; }
        }
        if (rb >= 0) marker(ringX[rb], ringY[rb], ringZ[rb] + (RING_R << 8), rd, (S.tick & 16) ? IX.neon : IX.radar, 150);
      }
      function hud() {
        const D = DAYS[S.day];
        gfx.rect(0, 0, W, 12, IX.panel); gfx.hline(0, 12, W, IX.panelHi);
        gfx.text("RETURNS " + S.got + "/" + S.need, 4, 3, S.flash > 0 && (S.flash & 4) ? IX.gold : IX.cream, 1);
        gfx.textC(D.name, 160, 3, IX.dim, 1);
        /* the daylight left, as a bar that reddens */
        const left = D.ticks - S.elapsed, bw = 70, fill = (fx.div(left < 0 ? 0 : left, D.ticks) * bw) >> 8;
        gfx.rect(W - bw - 6, 3, bw + 2, 7, IX.ink);
        gfx.rect(W - bw - 5, 4, fill, 5, left <= LOW_TIME ? ((S.tick & 16) ? IX.red : IX.radar) : IX.gold);
        for (let m = 0; m < 3 && !S.hard; m++) {
          const tx = W - bw - 5 + ((medalAt(S.day, m, 0) * bw) >> 8);
          gfx.rect(tx, 2, 1, 9, fill >= tx - (W - bw - 5) ? (m === 0 ? IX.red : (m === 1 ? IX.white : IX.cream)) : IX.dim);
        }
        gfx.textR(clockText(left < 0 ? 0 : left), W - bw - 10, 3, left <= LOW_TIME ? IX.red : IX.white, 1);
        /* speed, altitude, missiles */
        textS("SPD " + pad3((jet.speed * 3) >> 1), 4, 216, TXT, 1);
        textS("ALT " + ((jet.z >> 8) * 10), 4, 226, TXT, 1);
        gfx.rect(4, 208, 62, 5, IX.ink);
        if (S.cool > 0) { if (S.tick & 8) gfx.rect(5, 209, 60, 3, IX.red); }
        else gfx.rect(5, 209, (fx.div(S.heat, HEAT_MAX) * 60) >> 8, 3, S.heat * 4 > HEAT_MAX * 3 ? IX.red : IX.gold);
        for (let k = 0; k < RAILS; k++) gfx.blit(A.pip[k < S.missiles ? 1 : 0], 76 + k * 5, 222, false);
        if (S.missiles < RAILS) gfx.rect(76, 231, (fx.div(RE_ARM - S.armT, RE_ARM) * 19) >> 8, 1, IX.dim);
        if (S.view === VIEW_CHASE) { radar(); if (S.mode === MODE_FLY) pointer(); }
        if (S.chain > 1 && S.chainT > 0) {
          textRS("CHAIN X" + S.chain, W - 6, 16, IX.gold, 1);
          gfx.rect(W - 6 - ((fx.div(S.chainT, CHAIN_TICKS) * 50) >> 8), 26, (fx.div(S.chainT, CHAIN_TICKS) * 50) >> 8, 2, IX.gold);
        }
        if (S.rstreak > 1 && S.rstreakT > 0) {
          textRS("RING X" + S.rstreak, W - 6, 32, IX.cream, 1);
          gfx.rect(W - 6 - ((fx.div(S.rstreakT, RSTREAK_TICKS) * 50) >> 8), 42, (fx.div(S.rstreakT, RSTREAK_TICKS) * 50) >> 8, 2, IX.cream);
        }
        if (left <= LOW_TIME && left > 0 && S.mode === MODE_FLY) {
          /* the last twenty seconds: a red edge that swells on each second's tick, wider in the last ten */
          const ph = left % 60, wd = ph < 14 ? (left <= 600 ? 4 : 2) : 1;
          gfx.rect(0, 13, wd, H - 13, IX.red); gfx.rect(W - wd, 13, wd, H - 13, IX.red); gfx.rect(0, H - wd, W, wd, IX.red);
        }
        if (S.pop2T > 0) textCS(S.pop2K === 3 ? "RING SWEEP  +" + S.pop2B + " SEC DAYLIGHT" : (S.pop2K === 2 ? (S.pop2N > 1 ? "RING X" + S.pop2N + "  +" : "RING  +") : "SKIM  +") + S.pop2B + " SEC DAYLIGHT", 160, 54, S.pop2K === 3 ? ((S.pop2T & 4) ? IX.gold : IX.white) : ((S.pop2T & 4) ? IX.cream : IX.gold), 1);
        if (S.mix3T > 0) textCS("RING + RETURN  +" + MIX_SEC + " SEC DAYLIGHT", 160, 64, (S.mix3T & 4) ? IX.cream : IX.radar, 1);
        if (S.popT > 0) textCS("CHAIN X" + S.popN + "  +" + S.popB + " SEC DAYLIGHT", 160, 44, (S.popT & 4) ? IX.gold : IX.white, 1);
        else textRS("TOP", W - 6, 226, IX.dim, 1);
        if (WIND_DAY[S.day] && S.mode === MODE_FLY) {
          /* the wind sock: a streamer from a post, pointing where the wind blows (west), turned by the jet's heading */
          const wd = windDir(S.day, S.elapsed, D.ticks), wl = 3 + (((wd < 0 ? -wd : wd) * 13) >> 8), wa = ((wd < 0 ? 32768 : 0) - jet.yaw) & 65535;
          const ax = 24 + ((sinA(wa) * wl) >> 14), ay = 40 - ((cosA(wa) * wl) >> 14);
          textS("WIND", 4, 16, IX.cream, 1);
          if (WIND_DAY[S.day] === 2 && fx.abs(S.elapsed - (D.ticks >> 1)) < 180 && (S.tick & 16)) textS("SHIFTING", 4, 48, IX.radar, 1);
          gfx.rect(22, 38, 5, 5, IX.panelHi); for (let k = 1; k < 8; k++) gfx.rect(24 + (((ax - 24) * k) >> 3), 40 + (((ay - 40) * k) >> 3), 2, 2, IX.cream); gfx.rect(ax - 1, ay - 1, 4, 4, IX.gold);
        }
        if (jet.pulling && (S.tick & 8)) textCS("PULL UP", 160, 30, IX.radar, 1);
        /* the first minute of the first day: say what to do until the first return is in */
        if (S.day === 0 && S.got === 0 && S.mode === MODE_FLY && S.elapsed < 1500) {
          textCS("FLY INTO THE PAPERS", 160, 196, IX.cream, 1);
          textCS("THE SUN IS YOUR CLOCK", 160, 206, IX.cream, 1);
        }
        if (S.autopilot && S.mode === MODE_FLY && (S.tick & 32)) textCS("AUTOPILOT - TAKE THE STICK", 160, 30, IX.cream, 1);
      }
      /* the settings: up and down pick a row, left, right or A change it, B, Select or Start close it */
      function settingsStep(inp) {
        if (inp.take("up")) S.setRow = (S.setRow + SET_ROWS - 1) % SET_ROWS;
        if (inp.take("down")) S.setRow = (S.setRow + 1) % SET_ROWS;
        let d = 0;
        if (inp.take("left")) d = -1;
        if (inp.take("right") || inp.take("a")) d = 1;
        if (d !== 0) {
          if (S.setRow === 0) S.clouds = (S.clouds + 4 + d) & 3;
          else if (S.setRow === 1) S.haze ^= 1;
          else S.invert ^= 1;
          writeSave(-1, 0, -1, 0);
        }
        if (inp.take("b") || inp.take("select") || inp.take("start")) S.setOpen = 0;
      }
      /* a small triangle, pointing left (-1) or right (1), its tip at x; the font has no arrows */
      function tri(x, y, dir, c) { for (let k = 0; k < 3; k++) gfx.rect(x - dir * k, y + 3 - k, 1, k * 2 + 1, c); }
      function settingsPanel() {
        panel(64, 104);
        gfx.textC("SETTINGS", 160, 74, IX.gold, 2);
        const vals = [CLOUD_NAMES[S.clouds], S.haze ? "ON" : "OFF", S.invert ? "DIVES" : "CLIMBS"], names = ["CLOUDS", "HAZE", "UP"];
        for (let r = 0; r < SET_ROWS; r++) {
          const y = 100 + r * 16, on = r === S.setRow;
          if (on) { gfx.rect(28, y - 4, 264, 15, IX.panelHi); tri(36, y, 1, IX.gold); }
          gfx.text(names[r], 44, y, on ? IX.white : IX.dim, 1);
          gfx.textR(vals[r], on ? 270 : 280, y, on ? IX.cream : IX.dim, 1);
          if (on) { tri(276, y, 1, IX.gold); tri(270 - gfx.textW(vals[r], 1) - 6, y, -1, IX.gold); }
        }
        gfx.textC("B: DONE", 160, 154, IX.dim, 1);
      }
      function panel(y0, h) { gfx.rect(20, y0, 280, h, IX.panel); gfx.frame(20, y0, 280, h, IX.panelHi); }
      function screens() {
        const D = DAYS[S.day];
        if (S.mode === MODE_TITLE) {
          if (S.t > BADGE_AT) textCS("EVERY RETURN IN BEFORE THE SUN GOES DOWN", 160, 98, IX.white, 1);
          const d = DAYS[S.pickDay];
          const dt = "DAY " + (S.pickDay + 1) + "  " + d.name + (S.hard ? "  HARD" : ""), dw = gfx.textW(dt, 1);
          textCS(dt, 160, 168, IX.gold, 1);
          if (S.pickDay > 0) tri(160 - (dw >> 1) - 10, 168, -1, IX.gold);
          if (S.pickDay + 1 < S.unlocked) tri(160 + (dw >> 1) + 10, 168, 1, IX.gold);
          const best = bestOf(S.pickDay), mw = S.hard ? hardSaved(S.pickDay) : medalSaved(S.pickDay);
          if (S.savedChain > 1 || best) textCS((best ? "BEST " + clockText(best) + (mw > 0 ? " " + MEDALS[mw] : "") : "") + (S.savedChain > 1 && best ? "   " : "") + (S.savedChain > 1 ? "BEST CHAIN " + S.savedChain : ""), 160, 212, IX.dim, 1);
          textCS((S.hard ? "HARD  " : "") + "B " + clockText(parOf(d.ticks, 0, S.pickDay, S.hard)) + "   S " + clockText(parOf(d.ticks, 1, S.pickDay, S.hard)) + "   G " + clockText(parOf(d.ticks, 2, S.pickDay, S.hard)), 160, 178, mw > 0 ? IX.gold : IX.dim, 1);
          if ((S.t & 32) === 0) textCS("PRESS START", 160, 194, IX.white, 2);
          textCS((hardOpen() ? (S.hard ? "UP: NORMAL MODE   " : "UP: HARD MODE   ") : "") + "SELECT: SETTINGS", 160, 224, hardOpen() && (S.t & 64) ? IX.gold : IX.dim, 1);
          let golds = 0, hg = 0;
          for (let k = 0; k < DAYS.length; k++) { if (medalSaved(k) === 3) golds++; if (hardSaved(k) === 3) hg++; }
          const wk = weekLeft();
          if (golds > 0 || wk > 0) textCS("GOLD " + golds + "/" + DAYS.length + (wk > 0 ? "   WEEK " + clockText(wk) + " LEFT" : "") + (hg > 0 ? "   HARD " + hg + "/" + DAYS.length : ""), 160, 108, IX.cream, 1);
          if (S.setOpen) settingsPanel();
        } else if (S.mode === MODE_CARD) {
          panel(70, WIND_DAY[S.day] ? 104 : 92);
          gfx.textC("DAY " + (S.day + 1) + "  " + D.name, 160, 80, IX.gold, 2);
          gfx.textC(D.where, 160, 100, IX.cream, 1);
          gfx.textC(S.need + " RETURNS BEFORE SUNSET", 160, 116, IX.white, 1);
          gfx.textC(clockText(D.ticks) + " OF DAYLIGHT", 160, 128, IX.dim, 1);
          if (S.nRings > 0) gfx.textC(S.nRings + " RINGS: THREAD THEM LOW FOR DAYLIGHT", 160, 138, IX.gold, 1);
          if (WIND_DAY[S.day]) gfx.textC(WIND_DAY[S.day] === 2 ? "CROSS-WIND TURNS AT MIDDAY: MEDALS EASED" : "CROSS-WIND FROM THE EAST: MEDALS EASED", 160, S.nRings > 0 ? 158 : 150, IX.radar, 1);
          gfx.textC((S.hard ? "HARD MEDALS  B " : "MEDALS  B ") + clockText(parOf(D.ticks, 0, S.day, S.hard)) + "  S " + clockText(parOf(D.ticks, 1, S.day, S.hard)) + "  G " + clockText(parOf(D.ticks, 2, S.day, S.hard)), 160, S.nRings > 0 ? 148 : 140, IX.cream, 1);
        } else if (S.mode === MODE_CLEAR) {
          panel(56, 118);
          if (S.result < LATE_TICKS) gfx.textC("DUSK FILING", 160, 66, (S.t & 16) ? IX.white : IX.gold, 3);
          else gfx.textC("DAY FILED", 160, 66, IX.gold, 3);
          gfx.textC(S.need + " RETURNS IN", 160, 96, IX.white, 1);
          gfx.textC(S.medal > 0 ? clockText(S.result) + " LEFT  " + (S.newMedal ? "NEW " : "") + MEDALS[S.medal] + " MEDAL" : clockText(S.result) + " OF DAYLIGHT LEFT  (BRONZE " + clockText(parOf(D.ticks, 0, S.day, S.hard)) + ")", 160, 108, S.medal > 0 ? ((S.newMedal && (S.t & 8)) ? IX.white : IX.gold) : IX.white, 1);
          gfx.textC(S.fetched + " FETCHED BY MISSILE OF " + S.fired + " FIRED", 160, 120, IX.dim, 1);
          const fl = (S.t & 8) ? IX.gold : IX.white;
          gfx.textC((S.newChain ? "NEW BEST CHAIN " : "CHAIN ") + S.chainBest + (!S.newChain && S.savedChain > 1 ? " (BEST " + S.savedChain + ")" : "") + (S.nRings > 0 ? "   " + (S.sweep ? "SWEEP " : "RINGS ") + S.ringGot + "/" + S.nRings + (S.rstreakBest > 1 ? " X" + S.rstreakBest : "") : "") + (S.skims > 0 ? "   SKIMS " + S.skims : ""), 160, 146, S.newChain || S.sweep ? fl : IX.dim, 1);
          gfx.textC("GRADE " + GRADES[S.grade] + (S.newBest ? "   NEW BEST " : "   BEST ") + clockText(S.best), 160, 132, S.newBest ? fl : IX.cream, 1);
          if (S.newBest || S.newChain || S.sweep || S.result < LATE_TICKS) {
            for (let k = 0; k < 8; k++) {
              const sxp = k < 4 ? 28 + k * 6 : 292 - (k - 4) * 6, syp = 62 + ((k * 37) & 15) * 6;
              if (((S.t + k * 5) & 15) < 8) { gfx.rect(sxp - 2, syp, 5, 1, IX.gold); gfx.rect(sxp, syp - 2, 1, 5, IX.gold); }
            }
          }
          if (S.t > 60 && (S.t & 32) === 0) gfx.textC(S.day + 1 < DAYS.length ? "START: NEXT DAY" : "START", 160, 160, IX.white, 1);
        } else if (S.mode === MODE_SUNSET) {
          panel(64, 86);
          gfx.textC("THE SUN HAS SET", 160, 74, IX.red, 2);
          const n = S.need - S.got;
          gfx.textC(n + (n === 1 ? " RETURN" : " RETURNS") + " STILL ADRIFT", 160, 98, IX.white, 1);
          gfx.textC("THEY WILL BE LATE. THE PENALTY IS YOURS.", 160, 110, IX.dim, 1);
          if (S.t > 60 && (S.t & 32) === 0) gfx.textC("START: FLY THE DAY AGAIN   SELECT: TITLE", 160, 132, IX.white, 1);
        } else if (S.mode === MODE_END) {
          panel(30, 170);
          gfx.textC(S.hard ? "HARD WEEK" : "31 JANUARY", 160, 38, IX.gold, 3);
          gfx.textC("EVERY RETURN FILED ON TIME", 160, 66, IX.white, 1);
          let golds = 0;
          for (let d = 0; d < DAYS.length; d++) {
            const md = S.hard ? hardSaved(d) : medalSaved(d), bd = bestOf(d);
            if (md === 3) golds++;
            gfx.text(DAYS[d].name, 70, 82 + d * 10, IX.cream, 1);
            gfx.text(md > 0 ? MEDALS[md] : "NO MEDAL", 150, 82 + d * 10, md === 3 ? IX.gold : (md > 0 ? IX.white : IX.dim), 1);
            gfx.textR(bd > 0 ? clockText(bd) : "-", 250, 82 + d * 10, IX.dim, 1);
          }
          gfx.textC(golds + " OF " + DAYS.length + " GOLD   BEST CHAIN " + (S.savedChain > 1 ? S.savedChain : 0), 160, 136, golds === DAYS.length ? ((S.t & 16) ? IX.gold : IX.white) : IX.cream, 1);
          gfx.textC("THE LAKES ARE CLEAR. HMRC STANDS THE", 160, 152, IX.dim, 1);
          gfx.textC("PATROL DOWN UNTIL NEXT JANUARY.", 160, 162, IX.dim, 1);
          if (S.t > 60 && (S.t & 32) === 0) gfx.textC("START", 160, 182, IX.white, 1);
        }
        if (S.paused && S.setOpen) settingsPanel();
        else if (S.paused) { panel(96, 40); gfx.textC("PAUSED", 160, 104, IX.white, 2); gfx.textC("SELECT: SETTINGS", 160, 124, IX.dim, 1); }
      }

      /* =================================================================
         DRAW
         ================================================================= */
      function draw() {
        if (S.view === VIEW_TOP) drawTop(); else drawChase();
        if (S.mode === MODE_TITLE) drawLogo();
        gfx.layer(frame, 0, 0, 0, 0, W, H);
        if (S.mode === MODE_FLY || S.mode === MODE_CARD) hud();
        screens();
        if (S.over && con.dev) {
          gfx.rect(0, 14, 150, 30, IX.panel);
          gfx.text("SAMPLES " + samples, 2, 16, IX.neon, 1);
          gfx.text("SPRITE PX " + drawn, 2, 25, IX.neon, 1);
          gfx.text("Z " + (jet.z >> 8) + " G " + groundAt(HM, jet.x, jet.y), 2, 34, IX.neon, 1);
        }
        const fv = S.viewT > 0 ? (S.viewT > VIEW_FADE ? (S.viewT - VIEW_FADE) : VIEW_FADE - S.viewT) : VIEW_FADE;
        gfx.palFade(S.viewT > 0 ? (fv * 256) >> 4 : 256);
        gfx.present();
      }

      /* =================================================================
         STEP
         ================================================================= */
      function argInt(name) {
        const v = con.arg(name);
        if (!v) return undefined;
        let n = 0;
        for (let i = 0; i < v.length; i++) { const d = v.charCodeAt(i) - 48; if (d < 0 || d > 9) return undefined; n = (n * 10 + d) | 0; }
        return n;
      }
      loadSave();
      toTitle();
      applyLight(DAYS[0].ticks >> 2, DAYS[0].ticks);
      if (con.dev) {
        S.god = con.arg("god") === "1";
        if (con.arg("haze") === "1") S.haze = 1;
        if (con.arg("clouds")) S.clouds = argInt("clouds") & 3;
        if (con.arg("view") === "top") S.view = VIEW_TOP;
        if (con.arg("start") === "day") {
          const n = argInt("day");
          startDay(n && n >= 1 && n <= DAYS.length ? n - 1 : 0);
          if (con.arg("fly") === "1") { S.mode = MODE_FLY; S.t = 0; }
          const at = argInt("at");                    // ticks of the day already gone, to see the light later on
          if (at) { S.elapsed = at; applyLight(at, DAYS[S.day].ticks); }
        }
      }

      const DIGEST = new Int32Array(24);
      function stateDigest() {
        let alive = 0, mm = 0;
        for (let i = 0; i < RET_MAX; i++) if (rets[i].alive) alive |= (1 << i);
        for (let i = 0; i < MSL_POOL; i++) if (msl[i].alive) mm |= (1 << i);
        DIGEST[0] = jet.x; DIGEST[1] = jet.y; DIGEST[2] = jet.z; DIGEST[3] = jet.yaw; DIGEST[4] = jet.pitch; DIGEST[5] = jet.bank;
        DIGEST[6] = jet.speed; DIGEST[7] = jet.roll; DIGEST[8] = S.mode; DIGEST[9] = S.day; DIGEST[10] = S.elapsed; DIGEST[11] = S.got;
        DIGEST[12] = alive; DIGEST[13] = mm; DIGEST[14] = S.missiles; DIGEST[15] = S.armT; DIGEST[16] = S.view; DIGEST[17] = cam.yaw;
        DIGEST[18] = cam.z; DIGEST[19] = S.autopilot; DIGEST[20] = S.fired; DIGEST[21] = S.fetched; DIGEST[22] = S.lightKey; DIGEST[23] = S.paused;
        return DIGEST;
      }
      function stats() {
        return { mode: S.mode, day: S.day + 1, got: S.got, need: S.need, elapsed: S.elapsed, fired: S.fired, fetched: S.fetched, view: S.view,
          samples: samples, spritePx: drawn, x: jet.x >> 8, y: jet.y >> 8, z: jet.z >> 8, ground: groundAt(HM, jet.x, jet.y), ticks: S.tick, grade: S.grade };
      }

      return HOCUS.run({
        update: update,
        draw: draw,
        setMuted: function (m) { snd.setMuted(m); },
        destroy: function () { con.teardown(); },
        gesture: function () { snd.poke(); },
        stateDigest: stateDigest,
        /* read only, for tools/sim-tax-patrol.js's pilot and the tests */
        __bot: function () { return { jet: jet, rets: rets.slice(0, S.need), mode: S.mode, map: MAP, S: S, ringX: ringX, ringY: ringY, ringZ: ringZ, ringOn: ringOn }; },
        key: function (e) {
          if (!con.dev) return;
          if ((e.key === "n" || e.key === "N") && S.day + 1 < DAYS.length) startDay(S.day + 1);
          if ((e.key === "e" || e.key === "E") && S.mode === MODE_FLY) { for (let k = 0; k < S.need; k++) if (rets[k].alive) { collect(k, false); if (S.mode !== MODE_FLY) break; } }
          if (e.key === "g" || e.key === "G") S.god = !S.god;
          if (e.key === "o" || e.key === "O") S.over = !S.over;
          if (e.key === "t" || e.key === "T") S.elapsed = DAYS[S.day].ticks - 300;
        }
      }, stateDigest, stats);
    }
  });
})();
