/* Goal Seek - cartridge 05 for the Hocus Pocket console.

   Six-a-side football in the manner of the old arcade five-a-side games: one captain
   under the pad and five team-mates who take his orders, dashing and jumping, slide
   tackles and shoulder charges that flatten people, a personal super shot for every
   Hocus player and a team shot for every scheme, pitches of tarmac, sand, mud, ice
   and snow, and weather that blows the ball about and strikes puddles with lightning.
   Fouls are refereed by HMRC's points-based penalty regime, and nobody is injured.

   Console shaped, like Paper Storm: every pixel through con.gfx, every sound through
   con.snd, every position an int32 in 24.8, every colour a palette index, every random
   number from con.rng. No browser API is named here. Banners in load order: COPY,
   MANUAL, PALETTE, PURE, COVER, TUNING, then create: ASSETS, STATE, SAVE, AUDIO,
   HELPERS, PITCH, CAMERA, BALL, PLAYERS, AI, KEEPERS, RULES, MATCH, SCREENS, UPDATE,
   DRAW, STEP. */
(function () {
  "use strict";

  if (typeof HOCUS !== "function" || typeof GOAL_SEEK_ASSETS === "undefined") return;

  /* =====================================================================
     COPY
     ===================================================================== */
  const TITLE = "GOAL SEEK";
  const TAGLINE = "Hocus FC v the schemes.";
  const BLURB = "Six-a-side, hot-blooded. You are Sam Total, captain of Hocus FC: dash, jump, call the passes and spend " +
    "your super shots. Fouls earn penalty points. At four, HMRC gives a penalty.";

  /* =====================================================================
     MANUAL
     Plain lines on a 48 column grid; manual() wraps them into the HTML the shell expects.
     ===================================================================== */
  const MANUAL_HEADS = ["GOAL SEEK", "CONTROLS", "SUPER SHOTS", "THE REGIME", "WEATHER", "THE SEASON"];
  const MANUAL = [
    "GOAL SEEK",
    "SIX A SIDE. YOU ARE SAM TOTAL, CAPTAIN OF",
    "HOCUS FC, AND YOU ONLY EVER CONTROL HIM. THE",
    "OTHER FIVE PLAY ON THEIR OWN AND TAKE ORDERS.",
    "NOBODY IS INJURED: FLATTENED PLAYERS GET UP, BUT",
    "IT COSTS STAMINA, AND A MAN WITH NONE LEFT IS",
    "SIGNED OFF FOR THE REST OF THE HALF.",
    "CONTROLS",
    "D-PAD   RUN. TAP LEFT OR RIGHT TWICE TO DASH.",
    "A       WITH THE BALL: SHOOT. HOLD UP OR DOWN",
    "        TO AIM HIGH OR LOW ACROSS THE GOAL.",
    "        WITHOUT IT: SLIDE TACKLE. WHEN A",
    "        TEAM-MATE HAS IT: TELL HIM TO SHOOT.",
    "B       WITH THE BALL: PASS THE WAY YOU FACE.",
    "        WITHOUT IT: SHOULDER CHARGE. WHEN A",
    "        TEAM-MATE HAS IT: CALL FOR THE BALL.",
    "C       JUMP. WITH THE BALL IT GOES UP WITH",
    "        YOU; A IN THE AIR IS A VOLLEY.",
    "START   PAUSE.",
    "SELECT  ATTACK, BALANCED OR DEFEND.",
    "SUPER SHOTS",
    "JUMP WITH THE BALL AND PRESS A AT THE TOP OF THE",
    "JUMP, OR DASH WITH IT FOR A MOMENT AND PRESS A.",
    "EVERY HOCUS PLAYER HAS HIS OWN SHOT: GOAL",
    "SEEK, VLOOKUP, PIVOT, CIRCULAR REF AND THE REST.",
    "EVERY SCHEME HAS ITS TEAM SHOT. EACH SIDE HAS AN",
    "ALLOWANCE OF FOUR A HALF, SHOWN AS GOLD PIPS.",
    "THE REGIME",
    "HMRC REFEREES ON POINTS. A SLIDE THAT TAKES THE",
    "MAN BEFORE THE BALL, A TACKLE FROM BEHIND OR A",
    "CHARGE ON A MAN WITHOUT THE BALL IS A FOUL AND",
    "EARNS A POINT, TWO INSIDE YOUR OWN BOX. AT FOUR",
    "POINTS THE OTHER SIDE TAKES A PENALTY. A CLEAN",
    "QUARTER OF THE TAX YEAR TAKES A POINT OFF.",
    "WEATHER",
    "WIND BENDS A BALL IN THE AIR. RAIN LEAVES",
    "PUDDLES THAT SLOW THE BALL; IN A STORM THE",
    "LIGHTNING FINDS ANYONE STANDING IN ONE. ICE AND",
    "SNOW KEEP YOU SLIDING.",
    "THE SEASON",
    "SEVEN LEAGUE MATCHES, THEN THE TOP FOUR GO TO",
    "THE APPEALS: THE FIRST-TIER TRIBUNAL, THE UPPER",
    "TRIBUNAL, AND THE SUPREME COURT AGAINST HMRC ON",
    "THE ROOF. A DRAWN TIE GOES TO PENALTIES, AND A",
    "LOST ONE ENDS THE SEASON, BUT THERE IS ONE LATE",
    "APPEAL A SEASON: THE TIE IS REHEARD. PICK YOUR",
    "SIX ON THE LINEUP SCREEN BEFORE EACH MATCH;",
    "SAM TOTAL ALWAYS PLAYS. THE SEASON IS SAVED",
    "AFTER EVERY MATCH. FRIENDLY PLAYS ANY SIDE ON",
    "ANY GROUND, AND PENALTIES IS A SHOOTOUT ALONE.",
    "IN A SHOOTOUT UP OR DOWN AIMS YOUR KICK AND A",
    "STRIKES IT; ON THEIRS, HOLD UP OR DOWN TO DIVE."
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
     PALETTE
     Indices only. The shim resets its bank on every launch, so the bank is loaded
     at the first cover draw and again at the top of create(); the scenery slots are
     reloaded from a venue's block, tinted by its weather, at every kickoff.
     ===================================================================== */
  const A = GOAL_SEEK_ASSETS;
  const PAL = A.ui, PH = A.ph, FXC = A.fx, SC = A.sc;
  let palDone = false;
  function loadPalette(g) {
    const p = A.palette;
    for (let i = 0; i < 256; i++) g.palSet(i, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
    palDone = true;
  }
  function loadScenery(g, venue, tr, tg, tb) {
    const b = A.scenery.blocks[venue], base = A.scenery.base;
    for (let i = 0; i < A.scenery.count; i++) {
      let r = (b[i * 3] * tr) >> 8, gg = (b[i * 3 + 1] * tg) >> 8, bb = (b[i * 3 + 2] * tb) >> 8;
      if (r > 255) r = 255;
      if (gg > 255) gg = 255;
      if (bb > 255) bb = 255;
      g.palSet(base + i, r, gg, bb);
    }
  }
  /* A remap from the placeholder sheet colours to one kit, one skin and one hair. */
  function kitRemap(m, team, side, keeper, skin, hair) {
    for (let i = 0; i < 256; i++) m[i] = i;
    const kb = A.kitBase + team * 12 + side * 6;
    m[PH.shirtHi] = kb; m[PH.shirt] = kb + 1; m[PH.shirtLo] = kb + 2; m[PH.shorts] = kb + 3; m[PH.shortsLo] = kb + 4; m[PH.socks] = kb + 5;
    if (keeper >= 0) { const g = A.gkBase + keeper * 3; m[PH.shirtHi] = g; m[PH.shirt] = g + 1; m[PH.shirtLo] = g + 2; }
    const sb = A.skinBase + skin * 3;
    m[PH.skinHi] = sb; m[PH.skin] = sb + 1; m[PH.skinLo] = sb + 2;
    const hb = A.hairBase + hair * 2;
    m[PH.hair] = hb; m[PH.hairLo] = hb + 1;
    return m;
  }

  /* =====================================================================
     PURE
     Rules that are arithmetic on tables, at module scope so tools/test-goal-seek.js
     can run them under node. The shot functions are the ones tools/build-goal-seek.js
     flies every program with; the test holds the two copies to each other. A shot state
     is [x, y, z, sx, sy, sz, tx, ty, tz, dirU, sgnV, seg, pt, n, dx, dy, dz, wave].
     ===================================================================== */
  const SEG_TRAVEL = 1, SEG_MOVE = 2, SEG_LOOP = 3, SEG_STRIDE = 8, ASSET_VERSION = 1;
  function shotStart(fx, segs, off, st) {
    const k = off + st[11] * SEG_STRIDE, kind = segs[k];
    st[3] = st[0]; st[4] = st[1]; st[5] = st[2]; st[12] = 0;
    if (kind === SEG_TRAVEL) {
      const frac = segs[k + 1], speed = segs[k + 2] * 16;
      st[14] = fx.mul(st[6] - st[0], frac); st[15] = fx.mul(st[7] - st[1], frac); st[16] = fx.mul(st[8] - st[2], frac);
      const len = fx.dist(fx.dist(st[14], st[15]), st[16]);
      let n = fx.div(len, speed) >> 8;
      if (n < 1) n = 1;
      st[13] = n;
    } else if (kind === SEG_MOVE) {
      st[14] = segs[k + 1] * 256 * st[9]; st[15] = segs[k + 2] * 256 * st[10]; st[16] = segs[k + 3] * 256;
      st[13] = segs[k + 4];
    } else if (kind === SEG_LOOP) st[13] = segs[k + 2];
    else st[13] = segs[k + 1];
  }
  function shotPos(fx, segs, off, st) {
    const k = off + st[11] * SEG_STRIDE, kind = segs[k], pt = st[12], n = st[13];
    const f = fx.div(pt, n);
    st[17] = 0;
    if (kind === SEG_TRAVEL || kind === SEG_MOVE) {
      st[0] = st[3] + fx.mul(st[14], f); st[1] = st[4] + fx.mul(st[15], f); st[2] = st[5] + fx.mul(st[16], f);
      if (kind === SEG_TRAVEL && segs[k + 3]) {
        const w = segs[k + 4] * fx.sin((segs[k + 5] * f) >> 1);
        if (segs[k + 3] === 1) { st[1] += w * st[10]; st[17] = w * st[10]; } else st[2] += w;
      }
    } else if (kind === SEG_LOOP) {
      const r = segs[k + 1], a = f & 255, u = r * fx.sin(a), v = r * (256 - fx.cos(a));
      st[0] = st[3] + u * st[9];
      if (segs[k + 3] === 1) { st[1] = st[4] + v * st[10]; st[2] = st[5]; }
      else { st[1] = st[4]; st[2] = st[5] + v; }
      if (f >= 256) { st[0] = st[3]; st[1] = st[4]; st[2] = st[5]; }
    } else { st[0] = st[3]; st[1] = st[4]; st[2] = st[5]; }
  }
  function shotTick(fx, segs, off, len, st) {
    st[12]++;
    shotPos(fx, segs, off, st);
    if (st[12] >= st[13]) {
      st[11]++;
      if (st[11] >= len) return false;
      shotStart(fx, segs, off, st);
    }
    return true;
  }
  /* The month of the half (0 to 5) at a clock reading. A half is six months. */
  function monthOf(fx, clock, halfTicks) {
    const mt = fx.div(halfTicks, 6) >> 8;
    const m = fx.div(clock, mt) >> 8;
    return m > 5 ? 5 : (m < 0 ? 0 : m);
  }
  /* The regime: a foul adds points; reaching the threshold is a penalty and clears them. */
  function regimeFoul(points, add, threshold) { const p = points + add; return p >= threshold ? -1 : p; }
  /* A side that stays clean for the expiry spell loses a point. */
  function regimeClean(points, cleanT, limit) { return points > 0 && cleanT >= limit ? points - 1 : points; }
  /* A result for a fixture nobody watches: eight chances each, weighted by rating. Its own
     generator, so a simulated round never moves the match generator. */
  function xorshift(s) { let v = s >>> 0; v ^= v << 13; v >>>= 0; v ^= v >>> 17; v ^= v << 5; return v >>> 0; }
  function quickResult(seed, ra, rb, out) {
    let s = (seed >>> 0) || 0x9E3779B9;
    let pa = 40 + (ra - rb) * 8, pb = 40 + (rb - ra) * 8;
    pa = pa < 8 ? 8 : (pa > 104 ? 104 : pa);
    pb = pb < 8 ? 8 : (pb > 104 ? 104 : pb);
    let ga = 0, gb = 0;
    for (let i = 0; i < 8; i++) { s = xorshift(s); if ((s & 255) < pa) ga++; s = xorshift(s); if ((s & 255) < pb) gb++; }
    out[0] = ga; out[1] = gb;
    return s;
  }
  /* League table rows are Int32Array(8): team, played, won, drawn, lost, for, against,
     points. order is sorted by points, goal difference, goals for, then team index. */
  function tableBefore(a, b) {
    if (a[7] !== b[7]) return a[7] > b[7];
    const da = a[5] - a[6], db = b[5] - b[6];
    if (da !== db) return da > db;
    if (a[5] !== b[5]) return a[5] > b[5];
    return a[0] < b[0];
  }
  function tableSort(rows, order) {
    for (let i = 0; i < order.length; i++) order[i] = i;
    for (let i = 1; i < order.length; i++) {
      const v = order[i];
      let j = i - 1;
      while (j >= 0 && tableBefore(rows[v], rows[order[j]])) { order[j + 1] = order[j]; j--; }
      order[j + 1] = v;
    }
    return order;
  }
  /* The horizontal speed that lands a lofted ball d away when it leaves at vz. */
  function lobSpeed(fx, d, vz, grav) {
    let n = fx.div(2 * vz, grav) >> 8;
    if (n < 1) n = 1;
    let s = fx.div(d, n << 8);
    s += (s * n) >> 9;
    return s;
  }
  /* The speed a ground pass leaves the foot at to arrive d away still moving. */
  function rollSpeed(fx, d, roll, end, lo, hi) {
    const v = end + fx.mul(d, 256 - roll);
    return v < lo ? lo : (v > hi ? hi : v);
  }
  /* The league table from the results so far. fixtures is the tool's round robin as
     (home, away) team pairs; results holds (home goals << 4) | away goals per fixture,
     or -1 unplayed. rows[t] is the row of team t. */
  function leagueTable(fixtures, results, rows, win, draw, loss) {
    for (let t = 0; t < rows.length; t++) { rows[t].fill(0); rows[t][0] = t; }
    for (let f = 0; f < results.length; f++) {
      const r = results[f];
      if (r < 0) continue;
      const h = fixtures[f * 2], a = fixtures[f * 2 + 1], hg = (r >> 4) & 15, ag = r & 15;
      const H = rows[h], Aw = rows[a];
      H[1]++; Aw[1]++; H[5] += hg; H[6] += ag; Aw[5] += ag; Aw[6] += hg;
      if (hg > ag) { H[2]++; Aw[4]++; H[7] += win; Aw[7] += loss; }
      else if (hg < ag) { Aw[2]++; H[4]++; Aw[7] += win; H[7] += loss; }
      else { H[3]++; Aw[3]++; H[7] += draw; Aw[7] += draw; }
    }
    return rows;
  }
  /* A shootout: -1 while it goes on, 0 or 1 for the side that has won it. Five each,
     stopped early once one side cannot be caught, then sudden death in pairs. */
  function shootoutOver(goals, kicks, n) {
    const a = goals[0], b = goals[1], ka = kicks[0], kb = kicks[1];
    if (ka <= n && kb <= n) {
      if (a > b + (n - kb)) return 0;
      if (b > a + (n - ka)) return 1;
      if (ka === n && kb === n && a !== b) return a > b ? 0 : 1;
      return -1;
    }
    if (ka === kb && a !== b) return a > b ? 0 : 1;
    return -1;
  }
  /* The season in its 256 bytes. o carries round, seed, lineup, cup, cupOpp, otherSemi,
     on, late (the late appeal is spent), lostTie (a tie is lost and the late appeal is
     on offer, so quitting at that screen cannot buy a free rehearing) and the results;
     the records live beside it at fixed offsets. */
  const SV_MARK = 0, SV_HALF = 1, SV_FLAGS = 2, SV_ROUND = 3, SV_SEED = 4, SV_LINEUP = 8, SV_CUP = 14, SV_CUPOPP = 15, SV_RES = 16,
    SV_OTHER = 44, SV_BEST = 45, SV_BESTCUP = 46, SV_TROPHIES = 47, SV_SEASONS = 48, SV_VERSION = 49, SV_SCORERS = 50, SAVE_MARK = 0x47, SAVE_VERSION = 1;
  function packSeason(o, b) {
    b[SV_FLAGS] = (o.on ? 1 : 0) | (o.late ? 2 : 0) | (o.lostTie ? 4 : 0);
    b[SV_ROUND] = o.round & 255;
    b[SV_SEED] = o.seed & 255; b[SV_SEED + 1] = (o.seed >>> 8) & 255; b[SV_SEED + 2] = (o.seed >>> 16) & 255; b[SV_SEED + 3] = (o.seed >>> 24) & 255;
    for (let i = 0; i < 6; i++) b[SV_LINEUP + i] = o.lineup[i];
    b[SV_CUP] = o.cup; b[SV_CUPOPP] = o.cupOpp < 0 ? 255 : o.cupOpp; b[SV_OTHER] = o.otherSemi < 0 ? 255 : o.otherSemi;
    for (let i = 0; i < 28; i++) b[SV_RES + i] = o.res[i] < 0 ? 255 : o.res[i];
    for (let i = 0; i < 12; i++) b[SV_SCORERS + i] = o.sc[i];
    b[SV_VERSION] = SAVE_VERSION;
    return b;
  }
  function unpackSeason(b, o) {
    o.on = (b[SV_FLAGS] & 1) !== 0 && b[SV_VERSION] === SAVE_VERSION;
    o.late = (b[SV_FLAGS] & 2) !== 0;
    o.lostTie = (b[SV_FLAGS] & 4) !== 0;
    o.round = b[SV_ROUND];
    o.seed = (b[SV_SEED] | (b[SV_SEED + 1] << 8) | (b[SV_SEED + 2] << 16) | (b[SV_SEED + 3] << 24)) >>> 0;
    for (let i = 0; i < 6; i++) o.lineup[i] = b[SV_LINEUP + i];
    o.cup = b[SV_CUP]; o.cupOpp = b[SV_CUPOPP] === 255 ? -1 : b[SV_CUPOPP]; o.otherSemi = b[SV_OTHER] === 255 ? -1 : b[SV_OTHER];
    for (let i = 0; i < 28; i++) o.res[i] = b[SV_RES + i] === 255 ? -1 : b[SV_RES + i];
    for (let i = 0; i < 12; i++) o.sc[i] = b[SV_SCORERS + i];
    if (o.round > 7 || o.cup > 5) o.on = false;
    return o;
  }
  /* A pure 32 bit hash for painting the pitch: the same pixel is the same colour every time. */
  function hash2(x, y, salt) {
    let h = Math.imul(x | 0, 0x27D4EB2D) ^ Math.imul(y | 0, 0x165667B1) ^ (salt | 0);
    h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15;
    return h >>> 0;
  }

  /* =====================================================================
     COVER
     46 x 40 through the console blit path: a striker and the ball at the far post.
     ===================================================================== */
  const COVER_KIT = new Uint8Array(256);
  function drawCover(g, w, h, tick) {
    if (!palDone) loadPalette(g);
    kitRemap(COVER_KIT, 0, 0, -1, 0, 1);
    const t = tick | 0;
    g.clear(SC.ground0);
    for (let i = 0; i < 6; i++) if (i & 1) g.rect(i * 8, 12, 8, h - 12, SC.ground1);
    g.rect(0, 0, w, 12, SC.sky0);
    g.rect(0, 9, w, 3, SC.board0);
    for (let i = 0; i < 5; i++) g.rect(2 + i * 10, 10, 6, 1, SC.board1);
    g.hline(0, 13, w, SC.line);
    /* the goal at the right */
    g.vline(37, 16, 16, SC.post); g.vline(44, 22, 16, SC.post); g.hline(37, 16, 3, SC.post);
    for (let y = 17; y < 37; y += 2) g.hline(38, y, 6, SC.netD);
    const run = (t >> 3) & 3, fr = run === 0 ? 1 : (run === 1 ? 2 : (run === 2 ? 3 : 4));
    const B0 = A.sprites.body[fr];
    const px = 10 + ((t >> 2) & 15);
    g.blit(B0, px, 34, false, COVER_KIT);
    g.blit(A.sprites.heads[1][0], px + (B0.nx - B0.ax), 34 + (B0.ny - B0.ay), false, COVER_KIT);
    const bx = 18 + ((t >> 1) & 31);
    g.blit(A.sprites.ball[(t >> 2) & 3], bx > 40 ? 40 : bx, 30 - ((t >> 3) & 3), false, null);
  }

  /* =====================================================================
     TUNING
     24.8 unless the name says ticks or px. One pixel is 256 units.
     ===================================================================== */
  const ONE = 256, W = 320, H = 240, HUD_H = 20, VIEW_H = 220;
  const WORLD_W = 1024, WORLD_H = 384, SURF_W = 1120, SURF_H = 384, BACK_H = 64;
  const TOP_Y = 64, BOT_Y = 352, LEFT_X = 64, RIGHT_X = 960, MID_X = 512, MID_Y = 208, PITCH_L = 896;
  const GOAL_Y0 = 180, GOAL_Y1 = 236, BAR_Z = 32, NET_D = 18;
  const BOX_D = 112, BOX_Y0 = 128, BOX_Y1 = 288, AREA_D = 40, AREA_Y0 = 160, AREA_Y1 = 256, SPOT_D = 76, CIRCLE_R = 44, ARC_R = 40;
  const CAM_MAX_X = SURF_W - W, CAM_MAX_Y = WORLD_H - VIEW_H;
  /* the ball */
  const GRAV = 22, BALL_STOP = 40, BOUNCE_MIN = 72;
  const PASS_MIN = 700, PASS_MAX = 1640, PASS_END = 320, LOB_VZ = 704, CROSS_VZ = 840, PUNT_VZ = 920, THROW_VZ = 520;
  const SHOT_BASE = 1240, SHOT_POW = 26, SHOT_VZ_LO = 180, SHOT_VZ_HI = 540, DASH_SHOT = 160;
  const DRIBBLE_X = 7, DRIBBLE_Y = 5;
  const TRAP_DX = 9, TRAP_DY = 7, TRAP_Z = 12, HEAD_Z0 = 13, HEAD_Z1 = 32, FAST_BALL = 1150;
  const KICK_NOGO = 12, LOSE_NOGO = 24;
  /* players */
  const TOP_BASE = 300, TOP_STAT = 16, DASH_MUL = 384, CARRY_MUL = 232, SLUMP_MUL = 150, PUDDLE_MUL = 192;
  const JUMP_VZ = 760, PGRAV = 40, APEX = 120, DASH_SUPER = 30;
  const SLIDE_V = 720, SLIDE_T = 26, CHARGE_V = 620, CHARGE_T = 16;
  const KNOCK_VZ = 560, KNOCK_V = 300, LIE_T = 40, GETUP_T = 14, INV_T = 24;
  const KICK_T = 10, CELEB_T = 150, ZAP_T = 50, DIVE_T = 22, DIVE_V = 660;
  const BODY_DX = 10, BODY_DY = 6;
  const STA_BASE = 120, STA_STAT = 8, STA_DASH = 4, STA_REGEN = 16, STA_FOUL = 40, STA_CLEAN = 24, STA_ZAP = 32, STA_HALF = 128, STA_SLUMP = 32;
  const DECIDE = 6, TACKLE_CD = 36, HOLD_T = 50, CARRY_MAX = 160;
  /* match */
  const WALKON_T = 50, KICKOFF_AI = 40, KICKOFF_AUTO = 240, DEAD_T = 40, SET_T = 40, SET_FORCE = 300, GOAL_T = 180, HALF_T = 180, FULL_T = 200, PEN_T = 50, FK_RANGE = 190, FK_BEND = 12, FK_CURL = 12, FK_CURL_T = 30, PARRY_WIDE = 75, TIP_WIDE = 30;
  const BANNER_T = 90, POP_T = 50;
  /* screens and phases */
  const MODE_TITLE = 0, MODE_FRIENDLY = 1, MODE_FIXTURE = 2, MODE_MATCH = 3, MODE_RESULT = 4, MODE_MENU = 5, MODE_LINEUP = 6, MODE_TABLE = 7,
    MODE_BRACKET = 8, MODE_END = 9;
  const PH_WALKON = 0, PH_KICKOFF = 1, PH_PLAY = 2, PH_DEAD = 3, PH_SET = 4, PH_GOAL = 5, PH_HALF = 6, PH_FULL = 7, PH_PEN = 8,
    PH_SO_READY = 9, PH_SO_FLY = 10, PH_SO_SHOW = 11;
  const K_FRIENDLY = 0, K_LEAGUE = 1, K_CUP = 2, K_PENALTIES = 3, K_DEMO = 4;
  const SLOT_NAME = ["GK", "DEF", "DEF", "MID", "FWD", "FWD"], CAPTAIN_SLOT = 4;
  const SO_ORDER = [4, 5, 3, 1, 2, 0];
  const R_NONE = 0, R_THROW = 1, R_CORNER = 2, R_GOALKICK = 3, R_KICKOFF = 4, R_PENALTY = 5, R_FREEKICK = 6;
  const ST_NORMAL = 0, ST_KICK = 1, ST_JUMP = 2, ST_SLIDE = 3, ST_CHARGE = 4, ST_KNOCK = 5, ST_LIE = 6, ST_GETUP = 7, ST_DIVE = 8, ST_HOLD = 9,
    ST_THROW = 10, ST_CELEB = 11, ST_ZAP = 12, ST_OFF = 13;
  const RO_HOLD = 0, RO_CHASE = 1, RO_PRESS = 2, RO_COVER = 3, RO_MARK = 4, RO_SUPPORT = 5, RO_RECEIVE = 6, RO_CARRY = 7;
  const POS_GK = 0, POS_DEF = 1, POS_MID = 2, POS_FWD = 3;
  const SLOT_POS = [POS_GK, POS_DEF, POS_DEF, POS_MID, POS_FWD, POS_FWD];
  const ORD_NONE = 0, ORD_SHOOT = 1, ORD_PASS = 2;
  const MS_TITLE = 0, MS_MATCH = 1, MS_FINAL = 2;
  /* formation: [distance from own goal line, across from the middle] px for GK, DEF, DEF, MID, FWD, FWD */
  const FORM = [[14, 0], [196, -62], [196, 62], [380, 0], [574, -54], [574, 54]];
  const FORM_LO = [8, 80, 80, 150, 250, 250], FORM_HI = [40, 520, 520, 700, 836, 836];
  const TACTIC = [56, 0, -56], TACTIC_NAME = ["ATTACK", "BALANCED", "DEFEND"];

  ROM.register({
    id: "goal-seek",
    title: TITLE,
    tagline: TAGLINE,
    blurb: BLURB,
    status: "playable",
    base: "games/goal-seek/",
    buttons: { a: "SHOOT", b: "PASS", c: "JUMP" },
    cover: HOCUS.cover(drawCover),
    manual: manualHTML,
    pure: { shotStart: shotStart, shotPos: shotPos, shotTick: shotTick, monthOf: monthOf, regimeFoul: regimeFoul, regimeClean: regimeClean,
      quickResult: quickResult, tableSort: tableSort, lobSpeed: lobSpeed, rollSpeed: rollSpeed, hash2: hash2,
      leagueTable: leagueTable, shootoutOver: shootoutOver, packSeason: packSeason, unpackSeason: unpackSeason },

    create: function (api) {
      "use strict";
      const con = HOCUS(api);
      const gfx = con.gfx, snd = con.snd, fx = con.fx, rng = con.rng;
      palDone = false;
      loadPalette(gfx);

      /* =================================================================
         ASSETS
         Every read of the generated file goes through here.
         ================================================================= */
      if (A.VERSION !== ASSET_VERSION || A.SEG_STRIDE !== SEG_STRIDE || A.SEG.TRAVEL !== SEG_TRAVEL || A.SEG.LOOP !== SEG_LOOP) {
        throw new Error("goal-seek: assets.js was built by a different tool; run npm run build-goal-seek");
      }
      const SPR = A.sprites, BODY = SPR.body, WIDE = SPR.wide, HEADS = SPR.heads;
      const TEAMS = A.teams, SQUADS = A.players, VENUES = A.venues, SURFACES = A.surfaces, WEATHERS = A.weathers, SHOTS = A.shots, SEASON = A.season;
      const MUSIC = A.music;
      const SF = A.SF;
      function bodyIndex(name) { const i = SPR.bodyNames.indexOf(name); if (i < 0) throw new Error("goal-seek: no body frame " + name); return i; }
      function wideIndex(name) { const i = SPR.wideNames.indexOf(name); if (i < 0) throw new Error("goal-seek: no wide frame " + name); return i; }
      const F_STAND = bodyIndex("stand"), F_RUN = bodyIndex("run0"), F_KICK0 = bodyIndex("kick0"), F_KICK1 = bodyIndex("kick1"), F_JUMP = bodyIndex("jump"),
        F_HEADER = bodyIndex("header"), F_VOLLEY = bodyIndex("volley"), F_CHARGE = bodyIndex("charge"), F_THROW = bodyIndex("throw"),
        F_CELEB0 = bodyIndex("celeb0"), F_CELEB1 = bodyIndex("celeb1"), F_GKREADY = bodyIndex("gkReady"), F_GKHOLD = bodyIndex("gkHold"),
        F_GETUP = bodyIndex("getup"), F_SLUMP = bodyIndex("slump");
      const WF_SLIDE = wideIndex("slide"), WF_FLAT = wideIndex("flat"), WF_KNOCK = wideIndex("knock"), WF_DIVE = wideIndex("dive");
      const FLASH = new Uint8Array(256);
      for (let i = 1; i < 256; i++) FLASH[i] = PAL.white;
      const KIT = [];
      for (let i = 0; i < 12; i++) KIT.push(new Uint8Array(256));
      const SURF_GRASS = 0, SURF_TARMAC = 1, SURF_SAND = 2, SURF_MUD = 3, SURF_ICE = 4, SURF_SNOW = 5;
      const SURF_KEYS = ["grass", "tarmac", "sand", "mud", "ice", "snow"];
      for (let i = 0; i < SURF_KEYS.length; i++) if (!SURFACES[i] || SURFACES[i].key !== SURF_KEYS[i]) throw new Error("goal-seek: surfaces are out of order in src/venues.js");

      /* =================================================================
         STATE
         Fixed pools, allocated once. Nothing is pushed or spliced in play.
         ================================================================= */
      const S = {
        tick: 0, mode: MODE_TITLE, paused: false, idle: 0, hold: 0, row: 0,
        opp: 1, venue: -1, weather: -1, halfLen: 1, lineup: new Uint8Array([10, 6, 8, 4, 0, 1]),
        auto: false, autoSeason: false, stayResult: false, penMode: false, fixtureNext: false,
        seed: 0x60A1, over: false, musicOn: false, musicSlot: -1, hitT: -1, kickT: -1, bounceT: -1
      };
      const M = {
        phase: PH_WALKON, t: 0, half: 0, clock: 0, halfTicks: 9000, monthTicks: 1500, month: 0, venue: 0, surf: SURFACES[0], surfKind: 0, wea: WEATHERS[0],
        home: 0, away: 1, kickFirst: 0, kick: 0, restart: R_NONE, rteam: 0, rx: 0, ry: 0, taker: -1,
        banner: "", bannerT: 0, bannerCol: 0, sub: "", subT: 0,
        wx: 0, wy: 0, windStr: 0, windAng: 0, gustT: 0, gustOn: 0, boltT: 0, flashT: 0, warn: 0, pud: 0,
        camX: 0, camY: 0, freeze: 0, shake: 0, goalFlash: 0, cardT: 0, cardX: 0, cardY: 0, cardCol: 0, teach: 0, ease: 0, sharp: 0, intro: false, lastTouch: 0, penAim: 0, penKeeper: 0, penLive: 0, friendly: true, final: false, seed: 0, done: false,
        kind: K_FRIENDLY, aiCap: false, fixture: -1, cupStage: 0,
        so: { on: false, turn: 0, first: 0, goals: new Int8Array(2), kicks: new Int8Array(2), marks: new Int8Array(64), winner: -1, kicker: -1, keeper: -1, scored: false }
      };
      function makeTeam() {
        return { ti: 0, kitSide: 0, gk: 0, dir: 1, score: 0, points: 0, cleanT: 0, allow: 0, tactic: 1, pace: 0, passRate: 8, shootDist: 200, dirty: 2,
          press: 30, line: 0, rush: 16, superUse: 8, human: false, shots: 0, onTarget: 0, fouls: 0, poss: 0, supers: 0, pens: 0 };
      }
      const TM = [makeTeam(), makeTeam()];
      function makePlayer(i) {
        return { i: i, team: i < 6 ? 0 : 1, slot: i % 6, pid: 0, pos: 0, tag: "", x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, face: 1, view: 0,
          state: ST_NORMAL, st: 0, anim: 0, sta: 0, staMax: 0, spd: 8, pow: 8, ctl: 8, tkl: 8, kpr: 4, shot: 0, head: 0, top: 0,
          role: RO_HOLD, tx: 0, ty: 0, ax: 0, ay: 0, nogo: 0, inv: 0, flash: 0, dash: 0, dashDir: 0, tapL: -99, tapR: -99, prevL: false, prevR: false,
          tackCD: 0, hitBall: false, hitMask: 0, order: ORD_NONE, holdT: 0, off: false, captain: false, aimV: 0, superArm: false, dashBall: 0, airKick: false,
          human: false, dashT: 0 };
      }
      const PL = [];
      for (let i = 0; i < 12; i++) PL.push(makePlayer(i));
      const B = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, owner: -1, last: -1, lastTeam: 0, passTo: -1, shot: -1, shotTeam: 0, power: 0, flags: 0,
        relaunch: false, spin: 0, inNet: 0, hitMask: 0, shooter: -1, onTarget: false, deadT: 0, shotDist: 0, shotT: 0, isShot: false, curl: 0, curlT: 0 };
      const SHST = new Int32Array(18), PRED = new Int32Array(18);
      const PB = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
      const V = { x: 0, y: 0 };
      const DUST = [], POPS = [], TRAIL = [];
      for (let i = 0; i < 16; i++) DUST.push({ alive: false, x: 0, y: 0, t: 0, kind: 0 });
      for (let i = 0; i < 12; i++) POPS.push({ alive: false, x: 0, y: 0, t: 0, text: "", col: 0 });
      for (let i = 0; i < 24; i++) TRAIL.push({ alive: false, x: 0, y: 0, z: 0, t: 0, kind: 0 });
      const PUD = new Int32Array(16 * 4);
      const SCORERS = [];
      for (let i = 0; i < 24; i++) SCORERS.push({ team: 0, tag: "", month: 0, half: 0, own: false, super: false });
      let nScorers = 0;
      const ORDER = new Uint8Array(20), SKEY = new Int32Array(20);
      const STATS = {
        shots: 0, onTarget: 0, goals: 0, saves: 0, parries: 0, posts: 0, passes: 0, lobs: 0, tackles: 0, slides: 0, charges: 0, fouls: 0, knockdowns: 0,
        penalties: 0, penGoals: 0, expiries: 0, supers: 0, superGoals: 0, superByShot: new Int32Array(SHOTS.count), restarts: new Int32Array(7),
        maxStall: 0, signedOff: 0, zaps: 0, bolts: 0, headers: 0, volleys: 0, blocks: 0, interceptions: 0, playTicks: 0, possTicks: new Int32Array(2),
        offScreen: 0, outOfBounds: 0, matches: 0, popOverflow: 0, goalLog: []
      };

      /* =================================================================
         SAVE
         The layout is at module scope beside packSeason: the mark, the half length,
         the season in progress (round, seed, lineup, results, the cup) and the records.
         ================================================================= */
      const SEA = { on: false, late: false, round: 0, seed: 0, lineup: S.lineup, cup: 0, cupOpp: -1, otherSemi: -1, res: new Int16Array(28),
        finish: 0, champion: false, lastRound: -1, lostTie: false, out: false, sc: new Uint8Array(12) };
      const SAVE = con.save.read();
      if (SAVE[SV_MARK] !== SAVE_MARK) { for (let i = 0; i < 256; i++) SAVE[i] = 0; SAVE[SV_MARK] = SAVE_MARK; SAVE[SV_HALF] = 1; SAVE[SV_VERSION] = SAVE_VERSION; }
      S.halfLen = SAVE[SV_HALF] <= 2 ? SAVE[SV_HALF] : 1;
      unpackSeason(SAVE, SEA);
      if (!SEA.on) { SEA.res.fill(-1); }
      const LINEUP_OK = function () { const seen = new Uint8Array(12); for (let i = 0; i < 6; i++) { if (S.lineup[i] > 11 || seen[S.lineup[i]]) return false; seen[S.lineup[i]] = 1; } return S.lineup[CAPTAIN_SLOT] === 0; };
      if (!LINEUP_OK()) { const d = [10, 6, 8, 4, 0, 1]; for (let i = 0; i < 6; i++) S.lineup[i] = d[i]; }
      function saveOptions() { SAVE[SV_HALF] = S.halfLen; con.save.write(SAVE); }
      function saveSeason() { packSeason(SEA, SAVE); con.save.write(SAVE); }

      /* =================================================================
         AUDIO
         Rows of [dt, channel, frequency, length, volume, envelope]. Channels 0 and 1
         pulse, 2 the bright voice, 3 the noise. Six rows or fewer each.
         ================================================================= */
      const SFX = {
        kick:     [[0, 3, 300, 2, 110, 1], [0, 1, 180, 3, 90, 1]],
        pass:     [[0, 3, 520, 2, 80, 1]],
        shot:     [[0, 3, 200, 3, 140, 1], [0, 0, 330, 4, 110, 1]],
        bounce:   [[0, 2, 220, 2, 60, 1]],
        post:     [[0, 0, 1320, 4, 120, 2], [3, 0, 990, 6, 100, 2]],
        net:      [[0, 3, 120, 8, 120, 1]],
        whistle:  [[0, 0, 2093, 8, 110, 0], [10, 0, 2093, 16, 110, 0]],
        pip:      [[0, 0, 2093, 10, 110, 0]],
        final:    [[0, 0, 2093, 8, 110, 0], [10, 0, 2093, 8, 110, 0], [10, 0, 2093, 28, 120, 0]],
        tackle:   [[0, 3, 160, 4, 130, 1]],
        thud:     [[0, 3, 80, 6, 140, 1], [0, 1, 110, 6, 110, 1]],
        foul:     [[0, 0, 2093, 6, 110, 0], [8, 1, 220, 8, 120, 0]],
        point:    [[0, 1, 440, 4, 110, 1], [4, 1, 330, 8, 110, 1]],
        penalty:  [[0, 0, 392, 8, 130, 0], [8, 0, 330, 8, 130, 0], [8, 0, 262, 16, 130, 0]],
        jump:     [[0, 2, 330, 4, 90, 1], [3, 2, 494, 4, 90, 1]],
        charge:   [[0, 3, 240, 4, 120, 1]],
        super:    [[0, 2, 523, 4, 130, 1], [3, 2, 784, 4, 130, 1], [3, 2, 1047, 4, 130, 1], [3, 0, 1568, 10, 120, 2], [0, 3, 300, 10, 120, 1]],
        save:     [[0, 3, 260, 4, 120, 1], [2, 1, 660, 6, 110, 1]],
        goal:     [[0, 0, 523, 8, 140, 1], [8, 1, 659, 8, 140, 1], [8, 0, 784, 8, 140, 1], [8, 1, 1047, 20, 150, 1], [0, 3, 400, 30, 90, 0]],
        zap:      [[0, 3, 900, 12, 150, 0], [0, 1, 1760, 8, 120, 2], [8, 3, 200, 16, 140, 1]],
        warn:     [[0, 3, 60, 30, 90, 0]],
        splash:   [[0, 3, 1400, 3, 70, 1]],
        move:     [[0, 1, 880, 2, 80, 1]],
        confirm:  [[0, 1, 880, 3, 100, 1], [4, 1, 1320, 5, 110, 1]],
        back:     [[0, 1, 660, 3, 90, 1], [4, 1, 440, 5, 90, 1]],
        expire:   [[0, 2, 784, 4, 100, 1], [4, 2, 1047, 6, 110, 1]],
        signoff:  [[0, 0, 440, 6, 110, 0], [6, 0, 349, 6, 110, 0], [6, 0, 262, 12, 110, 0]]
      };
      function play(rows) { snd.seq(rows); }
      function playKick(rows) { if (S.kickT === S.tick) return; S.kickT = S.tick; snd.seq(rows); }
      function playHit(rows) { if (S.hitT === S.tick) return; S.hitT = S.tick; snd.seq(rows); }
      function musicFile(slot) {
        const f = MUSIC.files;
        if (slot >= 0 && slot < f.length && f[slot]) return f[slot];
        return f[MS_TITLE] || null;
      }
      function wantMusic(slot) {
        const file = slot < 0 ? null : musicFile(slot);
        if (file === null) { if (S.musicOn) { snd.musicStop(30); S.musicOn = false; S.musicSlot = -1; } return; }
        if (!S.musicOn || S.musicSlot !== slot) { snd.music(file); S.musicOn = true; S.musicSlot = slot; }
      }

      /* =================================================================
         HELPERS
         ================================================================= */
      function mn(a, b) { return a < b ? a : b; }
      function mx(a, b) { return a > b ? a : b; }
      function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
      function sgn(v) { return v > 0 ? 1 : (v < 0 ? -1 : 0); }
      function dirTo(dx, dy, speed) {
        const d = fx.dist(dx, dy);
        if (d < 16) { V.x = 0; V.y = 0; return 0; }
        V.x = fx.div(fx.mul(dx, speed), d); V.y = fx.div(fx.mul(dy, speed), d);
        return d;
      }
      function speedOf(vx, vy) { return fx.dist(vx, vy); }
      function ownLine(t) { return t.dir > 0 ? LEFT_X : RIGHT_X; }
      function attackLine(t) { return t.dir > 0 ? RIGHT_X : LEFT_X; }
      /* distance from a team's own goal line, in its own frame, px */
      function uOf(t, x) { return t.dir > 0 ? (x >> 8) - LEFT_X : RIGHT_X - (x >> 8); }
      function goalDist(p) { const t = TM[p.team]; return t.dir > 0 ? RIGHT_X - (p.x >> 8) : (p.x >> 8) - LEFT_X; }
      /* inside the penalty area a team defends */
      function inOwnBox(ti, x, y) {
        const t = TM[ti], px = x >> 8, py = y >> 8;
        if (py < BOX_Y0 || py > BOX_Y1) return false;
        return t.dir > 0 ? (px >= LEFT_X - 4 && px <= LEFT_X + BOX_D) : (px <= RIGHT_X + 4 && px >= RIGHT_X - BOX_D);
      }
      function keeperOf(ti) { return PL[ti * 6]; }
      function canAct(p) { return !p.off && (p.state === ST_NORMAL || p.state === ST_KICK); }
      function isDown(p) { return p.off || p.state === ST_KNOCK || p.state === ST_LIE || p.state === ST_GETUP || p.state === ST_ZAP || p.state === ST_DIVE; }
      function canTouch(p) { return !p.off && p.nogo === 0 && (p.state === ST_NORMAL || p.state === ST_JUMP || p.state === ST_KICK || p.state === ST_CHARGE); }
      function captainOf() { for (let i = 0; i < 6; i++) if (PL[i].captain) return PL[i]; return PL[4]; }
      function fromBehind(p, q) { return q.face * sgn(p.x - q.x) < 0; }
      function pop(x, y, text, col) {
        let p = null;
        for (let i = 0; i < POPS.length; i++) if (!POPS[i].alive) { p = POPS[i]; break; }
        if (!p) { p = POPS[0]; STATS.popOverflow++; for (let i = 1; i < POPS.length; i++) if (POPS[i].t < p.t) p = POPS[i]; }
        p.alive = true; p.x = x; p.y = y; p.t = POP_T; p.text = text; p.col = col;
      }
      function dust(x, y, kind) {
        let d = null;
        for (let i = 0; i < DUST.length; i++) if (!DUST[i].alive) { d = DUST[i]; break; }
        if (!d) return;
        d.alive = true; d.x = x; d.y = y; d.t = 18; d.kind = kind;
      }
      function trail(x, y, z, kind) {
        let d = null;
        for (let i = 0; i < TRAIL.length; i++) if (!TRAIL[i].alive) { d = TRAIL[i]; break; }
        if (!d) return;
        d.alive = true; d.x = x; d.y = y; d.z = z; d.t = 14; d.kind = kind;
      }
      function banner(text, col, sub, strip) { M.banner = text; M.bannerT = BANNER_T; M.bannerCol = col; M.sub = sub || ""; M.strip = !!strip; }
      function inPuddle(x, y) {
        const px = x >> 8, py = y >> 8;
        for (let i = 0; i < M.pud; i++) {
          const k = i * 4, dx = px - PUD[k], dy = py - PUD[k + 1], rx = PUD[k + 2], ry = PUD[k + 3];
          if (dx * dx * ry * ry + dy * dy * rx * rx <= rx * rx * ry * ry) return true;
        }
        return false;
      }

      /* =================================================================
         PITCH
         One indexed surface the width of the sheared world, painted once at kickoff
         from the venue and the weather, and copied to the screen with one layer blit a
         frame. The projection is sx = x + y / 4, sy = y - z: the quarter shear makes the
         goal lines diagonal, so an end-on goal still reads as a frame. The back of each
         goal is painted into the ground; the front (near post, crossbar, near and roof
         nets) is a sprite drawn in depth order with the players.
         ================================================================= */
      const PITCH = gfx.surface(SURF_W, SURF_H);
      function makeGoalSprite(back, line) {
        const x0 = mn(back, line), x1 = mx(back, line);
        const u0 = x0 + (GOAL_Y0 >> 2) - 2, u1 = x1 + (GOAL_Y1 >> 2) + 2, v0 = GOAL_Y0 - BAR_Z - 2, v1 = GOAL_Y1 + 2;
        const w = u1 - u0 + 1, h = v1 - v0 + 1;
        return { w: w, h: h, ax: line + (GOAL_Y1 >> 2) - u0, ay: GOAL_Y1 - v0, data: new Uint8Array(w * h), u0: u0, v0: v0, line: line, back: back };
      }
      const GOALF = [makeGoalSprite(LEFT_X - NET_D, LEFT_X), makeGoalSprite(RIGHT_X + NET_D, RIGHT_X)];
      function plot(g, x, y, z, c) {
        const u = x + (y >> 2), v = y - z;
        if (g === null) {
          if (u >= 0 && u < SURF_W && v >= 0 && v < SURF_H) PITCH.data[v * SURF_W + u] = c;
        } else {
          const a = u - g.u0, b = v - g.v0;
          if (a >= 0 && a < g.w && b >= 0 && b < g.h) g.data[b * g.w + a] = c;
        }
      }
      function paintGoal(gi) {
        const g = GOALF[gi], line = g.line, back = g.back, x0 = mn(line, back), x1 = mx(line, back);
        const inner = gi === 0 ? -1 : 1;
        g.data.fill(0);
        /* behind everything, painted into the ground */
        for (let y = GOAL_Y0; y <= GOAL_Y1; y++) for (let z = 0; z <= BAR_Z; z++) if (((y + z) & 1) === 0) plot(null, back, y, z, SC.netD);
        for (let x = x0; x <= x1; x++) for (let z = 0; z <= BAR_Z; z++) if (((x + z) & 1) === 0) plot(null, x, GOAL_Y0, z, SC.netD);
        for (let z = 0; z <= BAR_Z; z++) { plot(null, back, GOAL_Y0, z, SC.netD); plot(null, line, GOAL_Y0, z, SC.post); plot(null, line + inner, GOAL_Y0, z, SC.postD); }
        for (let x = x0; x <= x1; x++) plot(null, x, GOAL_Y0, BAR_Z, SC.netD);
        for (let y = GOAL_Y0; y <= GOAL_Y1; y++) plot(null, back, y, BAR_Z, SC.netD);
        /* in front, the sprite */
        for (let x = x0; x <= x1; x++) for (let y = GOAL_Y0; y <= GOAL_Y1; y++) if (((x + y) & 1) === 1) plot(g, x, y, BAR_Z, SC.net);
        for (let x = x0; x <= x1; x++) for (let z = 0; z <= BAR_Z; z++) if (((x + z) & 1) === 1) plot(g, x, GOAL_Y1, z, SC.net);
        for (let z = 0; z <= BAR_Z; z++) plot(g, back, GOAL_Y1, z, SC.netD);
        for (let x = x0; x <= x1; x++) plot(g, x, GOAL_Y1, BAR_Z, SC.netD);
        for (let y = GOAL_Y0; y <= GOAL_Y1; y++) { plot(g, line, y, BAR_Z, SC.post); plot(g, line, y, BAR_Z - 1, SC.postD); }
        for (let z = 0; z <= BAR_Z; z++) { plot(g, line, GOAL_Y1, z, SC.post); plot(g, line + inner, GOAL_Y1, z, SC.postD); }
      }
      function ring(dx, dy, r) { const q = dx * dx + dy * dy; return q >= (r - 1) * (r - 1) && q <= (r + 1) * (r + 1); }
      function isLine(x, y) {
        if (x < LEFT_X - 1 || x > RIGHT_X + 1 || y < TOP_Y || y > BOT_Y) return false;
        if (y <= TOP_Y + 1 || y >= BOT_Y - 1) return true;
        if (x <= LEFT_X || x >= RIGHT_X) return true;
        if (x === MID_X || x === MID_X - 1) return true;
        for (let side = 0; side < 2; side++) {
          const ix = side ? RIGHT_X - x : x - LEFT_X;
          if (ix < 0 || ix > BOX_D + ARC_R) continue;
          if (ix <= BOX_D + 1) {
            if (y >= BOX_Y0 && y <= BOX_Y1 && (ix === BOX_D || ix === BOX_D + 1)) return true;
            if ((y === BOX_Y0 || y === BOX_Y0 + 1 || y === BOX_Y1 || y === BOX_Y1 - 1)) return true;
            if (ix <= AREA_D + 1) {
              if (y >= AREA_Y0 && y <= AREA_Y1 && (ix === AREA_D || ix === AREA_D + 1)) return true;
              if ((y === AREA_Y0 || y === AREA_Y0 + 1 || y === AREA_Y1 || y === AREA_Y1 - 1)) return true;
            }
            if (ix >= SPOT_D - 1 && ix <= SPOT_D + 1 && y >= MID_Y - 1 && y <= MID_Y) return true;
          } else if (ring(ix - SPOT_D, y - MID_Y, ARC_R)) return true;
        }
        const dx = x - MID_X, dy = y - MID_Y;
        if (ring(dx, dy, CIRCLE_R)) return true;
        return dx >= -1 && dx <= 1 && dy >= -1 && dy <= 1;
      }
      function groundPixel(stripes, kind, x, y, salt) {
        const h = hash2(x, y, salt);
        const onPitch = x >= LEFT_X - 6 && x <= RIGHT_X + 6 && y >= TOP_Y - 4 && y <= BOT_Y + 4;
        if (!onPitch) return (h & 7) === 0 ? SC.apronD : SC.apron;
        if (isLine(x, y)) return (h & 15) === 0 ? SC.lineD : SC.line;
        let c = SC.ground0;
        if (stripes && ((fx.div(x - LEFT_X, stripes) >> 8) & 1)) c = SC.ground1;
        const n = h & 63, lo = hash2(x >> 2, y >> 1, salt ^ 0x5A5A) & 15;
        if (kind === SURF_GRASS) { if (n === 0) c = SC.ground2; else if (n === 1) c = SC.ground3; }
        else if (kind === SURF_TARMAC) {
          if (n < 3) c = SC.tex1; else if (n === 3) c = SC.ground2;
          if (((x * 3 + y * 5 + (lo << 2)) & 127) === 0) c = SC.tex0;
          if (lo === 0 && (h & 3) === 0) c = SC.ground3;
        } else if (kind === SURF_SAND) {
          if (n < 6) c = SC.ground2; else if (n < 9) c = SC.ground3; else if (n === 9) c = SC.tex0; else if (n === 10) c = SC.tex1;
          if (lo < 2) c = SC.ground1;
        } else if (kind === SURF_MUD) {
          if (lo < 4) c = SC.ground2; else if (lo > 14) c = SC.ground3;
          if (n === 0) c = SC.tex0; else if (n === 1 && (y < TOP_Y + 30 || y > BOT_Y - 30)) c = SC.tex1;
        } else if (kind === SURF_ICE) {
          if (((x + y * 2 + (h & 3)) & 63) === 0) c = SC.tex0;
          if ((((x - y) >> 3) & 15) === 0 && (h & 1)) c = SC.ground3;
          if (n === 0) c = SC.tex1;
        } else {
          if (lo < 2 && (h & 2)) c = SC.ground2; else if (n < 2) c = SC.tex1; else if (n === 2) c = SC.ground3;
        }
        return c;
      }
      function puddleAt(x, y) {
        for (let i = 0; i < M.pud; i++) {
          const k = i * 4, dx = x - PUD[k], dy = y - PUD[k + 1], rx = PUD[k + 2], ry = PUD[k + 3];
          const q = dx * dx * ry * ry + dy * dy * rx * rx, r = rx * rx * ry * ry;
          if (q <= r) return (dy < 0 && q * 4 > r * 3) ? 2 : 1;
        }
        return 0;
      }
      /* the 64 rows behind the far touchline: the view, a crowd, the ad boards */
      function backPixel(kind, u, v, salt) {
        const h = hash2(u, v, salt);
        if (v >= 56) {
          const panel = u >> 6, k = u & 63;
          if (v === 56 || v === 63) return SC.board0;
          if (k < 4 || k > 59) return SC.board0;
          const hp = hash2(panel, 7, salt);
          const ink = (hp & 1) ? SC.board1 : ((hp & 2) ? SC.board3 : SC.board2);
          if (v >= 58 && v <= 61 && k >= 10 && k <= 53 && (hash2(panel, k >> 2, salt) & 3) !== 0 && (k & 3) !== 3) return ink;
          return SC.board0;
        }
        if (v >= 40) {
          const cell = u >> 2, cx = u & 3, rowB = v >= 48, base = rowB ? 48 : 40, r = v - base;
          const hc = hash2(cell, rowB ? 1 : 0, salt);
          if ((hc & 7) === 0) return rowB ? SC.stand1 : SC.stand2;
          if (r <= 2 && cx >= 1 && cx <= 2) return (hc & 8) ? SC.crowd1 : SC.crowd0;
          if (r >= 3 && cx <= 3) return SC.crowd2 + ((hc >>> 4) % 6);
          return rowB ? SC.stand0 : SC.stand1;
        }
        const sky = (v < 14 || (v === 14 && (u & 1))) ? SC.sky0 : SC.sky1;
        if (kind === 1) {                                            /* office */
          if (v < 4) return sky;
          if (v === 4) return SC.wallD;
          if ((v & 7) === 7) return SC.wallD;
          return (u % 12 < 8 && (v & 7) >= 2 && (v & 7) <= 5) ? SC.wallHi : SC.wall;
        }
        if (kind === 2) {                                            /* sea */
          if (v < 16) return sky;
          if (v < 28) return ((u + v * 3) % 9 === 0) ? SC.wallHi : (v < 20 ? SC.wallD : SC.wall);
          if (v < 30) return SC.wallHi;
          const hut = u % 18, which = hash2(fx.div(u, 18 * ONE), 3, salt) % 3;
          if (hut >= 14) return SC.ground0;
          if (v < 32) return SC.wallD;
          return which === 0 ? SC.stand0 : (which === 1 ? SC.stand1 : SC.stand2);
        }
        if (kind === 3) {                                            /* marquee */
          if (v < 12) return sky;
          const k = u % 48;
          if (k < 40) {
            const roof = 12 + (k < 20 ? 20 - k : k - 20) - 4;
            if (v < roof) return sky;
            if (v < roof + 4) return ((k >> 2) & 1) ? SC.stand2 : SC.stand0;
            return ((k & 7) === 0) ? SC.stand1 : SC.stand0;
          }
          return v < 26 ? sky : ((h & 3) === 0 ? SC.wallD : SC.wall);
        }
        if (kind === 4 || kind === 6 || kind === 9) {                /* towers, flats, skyline */
          const col = fx.div(u, 28 * ONE) >> 8, hc = hash2(col, 11, salt);
          const top = kind === 4 ? 2 + (hc % 22) : (kind === 6 ? 8 + (hc % 18) : 6 + (hc % 26));
          if (v < top) {
            if (kind === 9 && (h % 61) === 0) return SC.wallHi;
            return kind === 9 ? SC.sky0 : sky;
          }
          const wx = u % 28;
          if (wx >= 24) return kind === 9 ? SC.sky0 : sky;
          if (kind === 4) return ((wx >> 2) & 1) ? SC.wall : (((v & 3) === 0) ? SC.wallHi : SC.wallD);
          const lit = (wx & 3) !== 0 && (v & 3) !== 0 && (hash2(u >> 2, v >> 2, salt) & 3) === 0;
          return lit ? SC.wallHi : (((wx & 3) === 0) ? SC.wallD : SC.wall);
        }
        if (kind === 5) {                                            /* trees */
          const bump = (u & 15) < 8 ? (u & 15) : 15 - (u & 15);
          const top = 14 + (hash2(u >> 4, 5, salt) & 7) - (bump >> 1);
          if (v < top) return sky;
          const n = h & 7;
          return n === 0 ? SC.wallHi : (n < 3 ? SC.wallD : SC.wall);
        }
        if (kind === 7) {                                            /* palace */
          if (v < 6) return sky;
          if (v < 9) return SC.wallHi;
          if (u % 16 < 3) return SC.wallHi;
          if (v >= 14 && v <= 30 && u % 16 >= 6 && u % 16 <= 12) return (v < 18) ? SC.wallD : SC.sky1;
          return SC.wall;
        }
        if (kind === 8) {                                            /* fair */
          if (v < 18) return sky;
          if (v === 18) return (u % 6 === 0) ? SC.wallHi : sky;
          if (v < 24) return ((u >> 3) & 1) ? SC.wall : SC.stand0;
          return ((u & 31) < 2) ? SC.wallD : (((u >> 2) & 3) === 0 && v < 30 ? SC.wallHi : SC.wallD);
        }
        /* crowd: the stands go all the way up */
        const cell = u >> 2, rowK = v >> 3, r = v & 7, cx = u & 3, hc = hash2(cell, rowK + 9, salt);
        if (r <= 2 && cx >= 1 && cx <= 2) return (hc & 8) ? SC.crowd1 : SC.crowd0;
        if (r >= 3 && r <= 6) return SC.crowd2 + ((hc >>> 4) % 6);
        return SC.stand2;
      }
      function makePuddles(count, seed) {
        M.pud = 0;
        let s = (seed ^ 0x51D) >>> 0;
        for (let i = 0; i < count && i < 16; i++) {
          s = xorshift(s); const x = LEFT_X + 40 + (s % (PITCH_L - 80));
          s = xorshift(s); const y = TOP_Y + 24 + (s % (BOT_Y - TOP_Y - 48));
          s = xorshift(s); const rx = 12 + (s % 14);
          s = xorshift(s); const ry = 5 + (s % 6);
          PUD[M.pud * 4] = x; PUD[M.pud * 4 + 1] = y; PUD[M.pud * 4 + 2] = rx; PUD[M.pud * 4 + 3] = ry;
          M.pud++;
        }
      }
      function paintPitch(vi, wi, seed) {
        const V0 = VENUES[vi], WE = WEATHERS[wi], kind = V0.surface, d = PITCH.data, salt = (seed & 0xFFFF) ^ (vi << 16);
        makePuddles(WE.puddles, seed);
        for (let v = 0; v < SURF_H; v++) {
          const row = v * SURF_W;
          if (v < BACK_H) { for (let u = 0; u < SURF_W; u++) d[row + u] = backPixel(V0.backdrop, u, v, salt); continue; }
          const sh = v >> 2;
          for (let u = 0; u < SURF_W; u++) {
            const x = u - sh;
            let c = groundPixel(V0.stripes, kind, x, v, salt);
            if (M.pud && c !== SC.line && c !== SC.lineD) { const pk = puddleAt(x, v); if (pk) c = pk === 2 ? SC.puddleHi : SC.puddle; }
            d[row + u] = c;
          }
        }
        paintGoal(0);
        paintGoal(1);
      }

      /* =================================================================
         CAMERA
         Follows the ball with a little lead, inside a dead zone, an eighth a tick.
         ================================================================= */
      function camTarget() {
        const bx = B.x >> 8, by = B.y >> 8, bz = B.z >> 8;
        V.x = bx + (by >> 2) - 160 + clamp(B.vx >> 5, -48, 48);
        V.y = by - bz - 124;
      }
      function camera(snap) {
        camTarget();
        let gx = M.camX, gy = M.camY;
        if (snap) { gx = V.x; gy = V.y; }
        else {
          if (V.x > M.camX + 28) gx = V.x - 28; else if (V.x < M.camX - 28) gx = V.x + 28;
          if (V.y > M.camY + 18) gy = V.y - 18; else if (V.y < M.camY - 18) gy = V.y + 18;
          const dx = gx - M.camX, dy = gy - M.camY;
          gx = M.camX + (dx >> 3) + (dx > 0 && (dx >> 3) === 0 ? 1 : 0) + (dx < 0 && (dx >> 3) === -1 ? 0 : 0);
          gy = M.camY + (dy >> 3) + (dy > 0 && (dy >> 3) === 0 ? 1 : 0);
        }
        M.camX = clamp(gx, 0, CAM_MAX_X);
        M.camY = clamp(gy, 0, CAM_MAX_Y);
      }

      /* =================================================================
         BALL
         ================================================================= */
      function touch() { M.lastTouch = S.tick; }
      /* impact: a few frames of hit pause and a rattle of the camera (draw only) */
      function impact(frz, shk) { if (frz > M.freeze) M.freeze = frz; if (shk > M.shake) M.shake = shk; }
      function gain(p) {
        B.owner = p.i; B.passTo = -1; B.last = p.i; B.lastTeam = p.team; B.shot = -1; B.isShot = false; B.curlT = 0;
        B.vx = 0; B.vy = 0; B.vz = 0; p.holdT = 0; p.dashBall = 0; p.order = ORD_NONE;
        touch();
      }
      function release(p, anim) {
        B.owner = -1; B.last = p.i; B.lastTeam = p.team; p.nogo = KICK_NOGO; B.isShot = false;
        if (anim) { p.state = p.state === ST_JUMP ? ST_JUMP : ST_KICK; p.st = KICK_T; p.airKick = p.z > 0; }
        touch();
      }
      function kickToward(p, tx, ty, speed, vz) {
        dirTo(tx - B.x, ty - B.y, speed);
        B.vx = V.x; B.vy = V.y; B.vz = vz; B.curlT = 0;
        if (B.z < ONE) B.z = ONE;
        release(p, true);
      }
      function attachBall(p) {
        const moveY = fx.abs(p.vy) > fx.abs(p.vx) + 32;
        B.x = p.x + (moveY ? 0 : p.face * DRIBBLE_X * ONE);
        B.y = p.y + (moveY ? sgn(p.vy) * DRIBBLE_Y * ONE : ONE);
        B.z = p.state === ST_THROW ? 20 * ONE : (p.state === ST_HOLD ? 8 * ONE : p.z);
        if (p.state === ST_HOLD) { B.x = p.x + TM[p.team].dir * 4 * ONE; B.y = p.y + ONE; }
        B.vx = p.vx; B.vy = p.vy; B.vz = 0;
      }
      function ballPhysics(b, su, wind) {
        if (b.z > 0 || b.vz > 0) {
          b.vz -= GRAV;
          b.x += b.vx; b.y += b.vy; b.z += b.vz;
          b.vx = (b.vx * su.air) >> 8; b.vy = (b.vy * su.air) >> 8;
          if (wind && b.z > 4 * ONE) { b.vx += M.wx; b.vy += M.wy; }
          if (b.z <= 0) {
            b.z = 0;
            if (b.vz < -BOUNCE_MIN) {
              const nv = ((-b.vz) * su.bounce) >> 8;
              b.vz = nv < BOUNCE_MIN ? 0 : nv;
              b.vx = (b.vx * 240) >> 8; b.vy = (b.vy * 240) >> 8;
              return 1;
            }
            b.vz = 0;
          }
        } else {
          b.x += b.vx; b.y += b.vy;
          const keep = (M.pud && wind && inPuddle(b.x, b.y)) ? su.puddle : su.roll;
          b.vx = (b.vx * keep) >> 8; b.vy = (b.vy * keep) >> 8;
          if (fx.abs(b.vx) + fx.abs(b.vy) < BALL_STOP) { b.vx = 0; b.vy = 0; }
        }
        return 0;
      }
      /* Goals, posts, the bar, the net and the lines. px0 is the ball's x before the step. */
      function ballEdges(px0) {
        const x = B.x >> 8, y = B.y >> 8, z = B.z >> 8;
        if (B.inNet) {
          const g = GOALF[B.inNet - 1], back = g.back, line = g.line, inward = B.inNet === 1 ? 1 : -1;
          if ((B.inNet === 1 && x <= back + 2) || (B.inNet === 2 && x >= back - 2)) { B.x = (back + inward * 2) * ONE; B.vx = -(B.vx >> 2); }
          if (y <= GOAL_Y0 + 1) { B.y = (GOAL_Y0 + 2) * ONE; B.vy = -(B.vy >> 1); }
          if (y >= GOAL_Y1 - 1) { B.y = (GOAL_Y1 - 2) * ONE; B.vy = -(B.vy >> 1); }
          if (z >= BAR_Z - 2) { B.z = (BAR_Z - 3) * ONE; B.vz = -(fx.abs(B.vz) >> 1); }
          if ((B.inNet === 1 && x > line - 1) || (B.inNet === 2 && x < line + 1)) { B.x = (line + (B.inNet === 1 ? -2 : 2)) * ONE; B.vx = 0; }
          return;
        }
        if (M.phase !== PH_PLAY && M.phase !== PH_SO_FLY) return;
        for (let side = 0; side < 2; side++) {
          const line = side ? RIGHT_X : LEFT_X, lp = line * ONE;
          const crossed = side ? (px0 <= lp && B.x > lp) : (px0 >= lp && B.x < lp);
          if (!crossed) continue;
          if (y > GOAL_Y0 + 1 && y < GOAL_Y1 - 1 && z < BAR_Z - 1) { B.inNet = side + 1; goalScored(side); return; }
          if ((fx.abs(y - GOAL_Y0) <= 2 || fx.abs(y - GOAL_Y1) <= 2) && z <= BAR_Z) {
            B.x = px0; B.vx = -((B.vx * 3) >> 2); B.vy += (y < MID_Y ? -1 : 1) * 96;
            STATS.posts++; play(SFX.post); pop(x, y, "POST!", PAL.amber); touch(); impact(4, 10);
            return;
          }
          if (y > GOAL_Y0 && y < GOAL_Y1 && z >= BAR_Z - 1 && z <= BAR_Z + 4) {
            B.x = px0; B.vx = -(B.vx >> 1); B.vz = fx.abs(B.vz) >> 1;
            STATS.posts++; play(SFX.post); pop(x, y, "BAR!", PAL.amber); touch(); impact(4, 10);
            return;
          }
        }
        if (x < LEFT_X - 3 || x > RIGHT_X + 3) { goalLineOut(x < LEFT_X ? 0 : 1); return; }
        if (y < TOP_Y - 3 || y > BOT_Y + 3) touchlineOut();
      }
      function ballStep() {
        const px0 = B.x;
        if (B.owner >= 0) {
          attachBall(PL[B.owner]);
          if (M.phase === PH_PLAY && PL[B.owner].state !== ST_HOLD) ballEdges(px0);
          return;
        }
        if (B.shot >= 0) { superStep(); ballEdges(px0); return; }
        const bounced = ballPhysics(B, M.surf, true);
        if (B.passTo >= 0 && B.vx === 0 && B.vy === 0 && B.z === 0) B.passTo = -1;
        if (bounced && B.vz > 160 && S.bounceT !== S.tick) { S.bounceT = S.tick; play(SFX.bounce); if (M.wea.rain && inPuddle(B.x, B.y)) dust(B.x, B.y, 1); }
        if (B.curlT > 0) { B.curlT--; B.vy += B.curl; }
        ballEdges(px0);
        if (M.phase === PH_DEAD || M.phase === PH_GOAL) { B.vx = (B.vx * 248) >> 8; B.vy = (B.vy * 248) >> 8; }
        B.spin += fx.abs(B.vx) + fx.abs(B.vy);
      }

      /* ===== super shots ===== */
      function superRelease(p) {
        const t = TM[p.team], k = p.shot, keeper = keeperOf(p.team ^ 1);
        t.allow--; t.supers++; STATS.supers++; STATS.superByShot[k]++;
        const flags = SHOTS.flags[k];
        let ty;
        if ((flags & SF.A) || p.aimV === 0) ty = (keeper.y >> 8) < MID_Y ? GOAL_Y1 - 10 : GOAL_Y0 + 10;
        else ty = p.aimV < 0 ? GOAL_Y0 + 10 : GOAL_Y1 - 10;
        ty += rng.between(-4, 5);
        SHST.fill(0);
        SHST[0] = B.x; SHST[1] = B.y; SHST[2] = mx(B.z, 2 * ONE);
        SHST[6] = (attackLine(t) + t.dir * 6) * ONE; SHST[7] = ty * ONE; SHST[8] = SHOTS.tz[k] * ONE;
        SHST[9] = t.dir; SHST[10] = (ty * ONE > B.y) ? -1 : 1;
        shotStart(fx, SHOTS.segs, SHOTS.off[k], SHST);
        B.shot = k; B.shotTeam = p.team; B.flags = flags; B.power = SHOTS.power[k]; B.hitMask = 0; B.relaunch = (flags & SF.R) !== 0;
        B.shooter = p.i; B.onTarget = true; B.passTo = -1;
        B.x = SHST[0]; B.y = SHST[1]; B.z = SHST[2];
        release(p, true);
        t.shots++; t.onTarget++; STATS.shots++; STATS.onTarget++;
        play(SFX.super);
        banner(SHOTS.names[k], PAL.gold, p.tag, true);
      }
      function superEnd(keepVel) {
        B.shot = -1;
        if (!keepVel) { B.vx = 0; B.vy = 0; B.vz = 0; }
      }
      function superStep() {
        const k = B.shot;
        const alive = shotTick(fx, SHOTS.segs, SHOTS.off[k], SHOTS.len[k], SHST);
        B.vx = SHST[0] - B.x; B.vy = SHST[1] - B.y; B.vz = SHST[2] - B.z;
        B.x = SHST[0]; B.y = SHST[1]; B.z = SHST[2];
        B.spin += 900;
        if ((S.tick & 1) === 0) {
          const f = B.flags;
          trail(B.x, B.y, B.z, (f & SF.F) ? 1 : ((f & SF.I) ? 2 : ((f & SF.T) ? 3 : 0)));
        }
        const opp = B.shotTeam ^ 1;
        /* outfield players in the way */
        for (let i = opp * 6 + 1; i < opp * 6 + 6; i++) {
          const q = PL[i];
          if (q.off || isDown(q) || (B.hitMask & (1 << i))) continue;
          if (fx.abs(q.x - B.x) >= 8 * ONE || fx.abs(q.y - B.y) >= 7 * ONE) continue;
          const rz = (B.z - q.z) >> 8;
          if (rz < 0 || rz > 26) continue;
          B.hitMask |= (1 << i);
          if (B.flags & SF.P) continue;
          if (B.flags & SF.K) { knockDown(q, sgn(B.vx), STA_CLEAN); continue; }
          if (rng.range(256) < 48 + q.tkl * 6) {
            superEnd(true); B.vx = -(B.vx >> 2); B.vy = rng.between(-200, 201); B.vz = 200;
            B.last = q.i; B.lastTeam = q.team; STATS.blocks++; play(SFX.thud); pop(q.x >> 8, q.y >> 8, "BLOCKED", PAL.white); touch();
            return;
          }
          knockDown(q, sgn(B.vx), STA_CLEAN);
        }
        /* the keeper */
        const kp = keeperOf(opp);
        if (!(B.hitMask & (1 << kp.i)) && !kp.off && kp.state !== ST_KNOCK && kp.state !== ST_LIE && kp.state !== ST_GETUP) {
          const dy = kp.state === ST_DIVE ? 16 : 10;
          const rz = (B.z - kp.z) >> 8;
          if (fx.abs(kp.x - B.x) < 10 * ONE && fx.abs(kp.y - B.y) < dy * ONE && rz >= -2 && rz < 34) {
            B.hitMask |= (1 << kp.i);
            if ((B.flags & SF.W) && kp.kpr < 13) {
              knockDown(kp, TM[B.shotTeam].dir, STA_CLEAN);
              kp.vx = TM[B.shotTeam].dir * 520;
              pop(kp.x >> 8, kp.y >> 8, "CARRIED IN", PAL.gold);
            } else {
              let power = B.power;
              if (B.flags & SF.G) power += 32;
              if (B.flags & SF.S) power += 40;
              const score = kp.kpr * 16 + rng.range(64);
              if (score >= power) {
                const caught = score >= power + 32;
                if (B.relaunch) {
                  /* it comes back: once more at the other post */
                  B.relaunch = false; B.hitMask = 0;
                  SHST[7] = SHST[7] < MID_Y * ONE ? (GOAL_Y1 - 10) * ONE : (GOAL_Y0 + 10) * ONE;
                  SHST[11] = SHOTS.len[k] - 1;
                  shotStart(fx, SHOTS.segs, SHOTS.off[k], SHST);
                  pop(kp.x >> 8, kp.y >> 8, "REOPENED", PAL.red); play(SFX.save);
                  return;
                }
                superEnd(false);
                STATS.saves++;
                if (caught) { gain(kp); kp.state = ST_HOLD; kp.holdT = 0; pop(kp.x >> 8, kp.y >> 8, "SAVED", PAL.mint); }
                else { STATS.parries++; B.vx = -(fx.mul(B.vx, 80)); B.vy = rng.between(-280, 281); B.vz = 320; B.last = kp.i; B.lastTeam = kp.team; touch(); pop(kp.x >> 8, kp.y >> 8, "PARRIED", PAL.mint); }
                play(SFX.save);
                return;
              }
            }
          }
        }
        if (!alive) superEnd(true);
      }

      /* =================================================================
         PLAYERS
         ================================================================= */
      function knockDown(q, dir, cost) {
        if (q.off || q.inv > 0 || q.state === ST_KNOCK || q.state === ST_LIE || q.state === ST_GETUP || q.state === ST_ZAP) return false;
        if (B.owner === q.i) {
          B.owner = -1; B.vx = dir * 220 + (q.vx >> 1); B.vy = rng.between(-160, 161); B.vz = 200; B.last = q.i; B.lastTeam = q.team;
          q.nogo = LOSE_NOGO;
        }
        q.state = ST_KNOCK; q.st = 0; q.vz = KNOCK_VZ; q.vx = dir * KNOCK_V; q.vy = 0; q.z = mx(q.z, ONE); q.flash = 16;
        q.sta -= cost; q.order = ORD_NONE; q.superArm = false;
        STATS.knockdowns++; playHit(SFX.thud); dust(q.x, q.y, 0); impact(3, 8);
        touch();
        return true;
      }
      function signOff(p) {
        p.off = true; p.state = ST_OFF; p.vx = 0; p.vy = 0; p.z = 0;
        p.x = (MID_X - 72 + (p.team * 6 + p.slot) * 12) * ONE; p.y = (BOT_Y + 20) * ONE;
        STATS.signedOff++; play(SFX.signoff);
        pop(p.x >> 8, (BOT_Y - 6), p.tag + " SIGNED OFF", PAL.red);
      }
      function topSpeed(p) {
        let s = p.top;
        if (p.state === ST_NORMAL && p.dash) s = (s * DASH_MUL) >> 8;
        if (B.owner === p.i) s = (s * CARRY_MUL) >> 8;
        if (p.sta <= 0 && p.captain) s = (s * SLUMP_MUL) >> 8;
        if (M.pud && M.surfKind !== SURF_ICE && inPuddle(p.x, p.y)) s = (s * PUDDLE_MUL) >> 8;
        return s;
      }
      function steer(p, tx, ty) {
        const top = topSpeed(p);
        const d = dirTo(tx - p.x, ty - p.y, top);
        if (d < 5 * ONE) { p.wx = 0; p.wy = 0; return; }
        if (d < 24 * ONE) { p.wx = fx.div(fx.mul(V.x, d), 24 * ONE); p.wy = fx.div(fx.mul(V.y, d), 24 * ONE); return; }
        p.wx = V.x; p.wy = V.y;
      }
      function jump(p) {
        p.state = ST_JUMP; p.vz = JUMP_VZ; p.z = ONE; p.st = 0; p.airKick = false;
        play(SFX.jump);
      }
      function startSlide(p) {
        p.state = ST_SLIDE; p.st = SLIDE_T; p.hitBall = false; p.hitMask = 0;
        const sv = (SLIDE_V * M.surf.slide) >> 8;
        p.vx = p.face * sv; p.vy = p.wy >> 1;
        STATS.slides++; play(SFX.tackle); dust(p.x, p.y, 0);
      }
      function startCharge(p) {
        p.state = ST_CHARGE; p.st = CHARGE_T; p.hitMask = 0;
        p.vx = p.face * CHARGE_V; p.vy = p.wy >> 1;
        STATS.charges++; play(SFX.charge);
      }
      function foul(p, q, why) {
        const t = TM[p.team];
        if (!why) why = "FOUL";
        M.cardT = 100; M.cardX = (p.x >> 8) + (p.x > q.x ? 26 : -26); M.cardY = p.y >> 8; M.cardCol = PAL.gold;
        const add = inOwnBox(p.team, q.x, q.y) ? SEASON.box : SEASON.foul;
        t.fouls++; t.cleanT = 0; STATS.fouls++;
        const after = regimeFoul(t.points, add, SEASON.threshold);
        if (after < 0) {
          t.points = 0;
          play(SFX.penalty);
          M.cardCol = PAL.red;
          banner("\u00a3200 PENALTY", PAL.red, why + ": " + TEAMS[t.ti].short + " REACHED " + SEASON.threshold + " POINTS");
          awardPenalty(q.team);
        } else {
          t.points = after;
          play(SFX.foul);
          pop(q.x >> 8, q.y >> 8, "FOUL +" + add, PAL.red);
          banner(why, PAL.red, TEAMS[t.ti].short + " FOUL", true);
          if (M.phase === PH_PLAY) restartAt(R_FREEKICK, q.team, clamp(q.x >> 8, LEFT_X + 8, RIGHT_X - 8), clamp(q.y >> 8, TOP_Y + 8, BOT_Y - 8));
        }
      }
      function slideHits(p) {
        const fxp = p.x + p.face * 8 * ONE;
        if (!p.hitBall && B.shot < 0 && !B.inNet && fx.abs(B.x - fxp) < 9 * ONE && fx.abs(B.y - p.y) < 7 * ONE && B.z < 10 * ONE) {
          const ow = B.owner;
          if (ow < 0 || PL[ow].team !== p.team) {
            p.hitBall = true;
            if (ow >= 0) PL[ow].nogo = LOSE_NOGO;
            B.owner = -1; B.vx = p.vx + p.face * 160; B.vy = (p.vy >> 1) + rng.between(-120, 121); B.vz = 120;
            B.last = p.i; B.lastTeam = p.team; B.passTo = -1;
            STATS.tackles++; playHit(SFX.tackle); touch();
          }
        }
        const o = p.team ^ 1;
        for (let i = o * 6; i < o * 6 + 6; i++) {
          const q = PL[i];
          if (q.off || isDown(q) || (p.hitMask & (1 << i))) continue;
          if (fx.abs(q.x - fxp) >= 9 * ONE || fx.abs(q.y - p.y) >= 7 * ONE || q.z >= 12 * ONE) continue;
          p.hitMask |= (1 << i);
          if (q.state === ST_HOLD) { foul(p, q, "CHARGED THE KEEPER"); continue; }
          const isFoul = !p.hitBall || fromBehind(p, q);
          if (knockDown(q, p.face, isFoul ? STA_FOUL : STA_CLEAN) && isFoul) foul(p, q, !p.hitBall ? "SLIDE MISSED THE BALL" : "TACKLE FROM BEHIND");
        }
      }
      function chargeHits(p) {
        const cx = p.x + p.face * 6 * ONE, o = p.team ^ 1;
        for (let i = o * 6; i < o * 6 + 6; i++) {
          const q = PL[i];
          if (q.off || isDown(q) || (p.hitMask & (1 << i))) continue;
          if (fx.abs(q.x - cx) >= 8 * ONE || fx.abs(q.y - p.y) >= 6 * ONE || fx.abs(q.z - p.z) >= 14 * ONE) continue;
          p.hitMask |= (1 << i);
          if (q.state === ST_HOLD) { foul(p, q, "CHARGED THE KEEPER"); if (p.st > 4) p.st = 4; continue; }
          const isFoul = B.owner !== q.i || fromBehind(p, q) || (q.pos === POS_GK && inOwnBox(q.team, q.x, q.y));
          if (B.owner === q.i) STATS.tackles++;
          if (knockDown(q, p.face, isFoul ? STA_FOUL : STA_CLEAN) && isFoul) foul(p, q, B.owner !== q.i ? "CHARGE OFF THE BALL" : (fromBehind(p, q) ? "TACKLE FROM BEHIND" : "CHARGED THE KEEPER"));
          if (p.st > 4) p.st = 4;
        }
      }
      function stepPlayer(p) {
        if (p.off) return;
        if (p.nogo > 0) p.nogo--;
        if (p.inv > 0) p.inv--;
        if (p.flash > 0) p.flash--;
        if (p.tackCD > 0) p.tackCD--;
        const su = M.surf;
        switch (p.state) {
          case ST_NORMAL: {
            const acc = p.dash ? su.accel + (su.accel >> 1) : su.accel;
            p.vx += ((p.wx - p.vx) * acc) >> 8; p.vy += ((p.wy - p.vy) * acc) >> 8;
            if (p.wx === 0 && p.wy === 0 && fx.abs(p.vx) + fx.abs(p.vy) < 24) { p.vx = 0; p.vy = 0; }
            p.x += p.vx; p.y += p.vy;
            if (p.dash) { p.dashT++; if ((p.dashT & (STA_DASH - 1)) === 0) p.sta--; } else p.dashT = 0;
            if (B.owner === p.i) { p.holdT++; if (p.dash) p.dashBall++; else p.dashBall = 0; }
            if (!p.human && fx.abs(p.vx) > 40) p.face = sgn(p.vx);
            break;
          }
          case ST_KICK:
            p.vx = (p.vx * 216) >> 8; p.vy = (p.vy * 216) >> 8; p.x += p.vx; p.y += p.vy;
            if (--p.st <= 0) p.state = ST_NORMAL;
            break;
          case ST_JUMP:
            p.vz -= PGRAV; p.z += p.vz; p.x += p.vx; p.y += p.vy;
            if (p.superArm && B.owner === p.i && fx.abs(p.vz) <= APEX) { p.superArm = false; superRelease(p); }
            if (p.z <= 0) { p.z = 0; p.vz = 0; p.state = ST_NORMAL; p.superArm = false; }
            break;
          case ST_SLIDE:
            p.x += p.vx; p.y += p.vy;
            p.vx = (p.vx * 242) >> 8; p.vy = (p.vy * 242) >> 8;
            slideHits(p);
            if (--p.st <= 0) { p.state = ST_GETUP; p.st = 10; p.vx = 0; p.vy = 0; }
            break;
          case ST_CHARGE:
            p.x += p.vx; p.y += p.vy;
            chargeHits(p);
            if (--p.st <= 0) { p.state = ST_KICK; p.st = 8; }
            break;
          case ST_KNOCK:
            p.vz -= PGRAV; p.z += p.vz; p.x += p.vx; p.y += p.vy;
            if (p.z <= 0) { p.z = 0; p.vz = 0; p.state = ST_LIE; p.st = LIE_T; p.vx = 0; p.vy = 0; dust(p.x, p.y, 0); }
            break;
          case ST_LIE:
            if (--p.st <= 0) { p.state = ST_GETUP; p.st = GETUP_T; }
            break;
          case ST_GETUP:
            if (--p.st <= 0) {
              if (p.sta <= 0 && !p.captain && p.pos !== POS_GK) { signOff(p); return; }
              p.state = ST_NORMAL; p.inv = INV_T;
            }
            break;
          case ST_DIVE:
            p.vz -= PGRAV; p.z += p.vz; if (p.z < 0) p.z = 0;
            p.x += p.vx; p.y += p.vy;
            p.vy = (p.vy * 236) >> 8;
            if (--p.st <= 0) { p.state = ST_LIE; p.st = 22; p.vx = 0; p.vy = 0; p.z = 0; }
            break;
          case ST_HOLD:
            p.vx = 0; p.vy = 0;
            break;
          case ST_THROW:
            p.vx = 0; p.vy = 0;
            break;
          case ST_CELEB:
            p.vx = 0; p.vy = 0;
            if (--p.st <= 0) p.state = ST_NORMAL;
            break;
          case ST_ZAP:
            p.flash = 4;
            if (--p.st <= 0) { p.state = ST_LIE; p.st = 30; }
            break;
        }
        /* anybody left in the air by a state that does not fly comes down: a keeper who
           catches at the top of a jump lands holding it */
        if (p.z > 0 && p.state !== ST_JUMP && p.state !== ST_KNOCK && p.state !== ST_DIVE) {
          p.vz -= PGRAV; p.z += p.vz;
          if (p.z <= 0) { p.z = 0; p.vz = 0; }
        }
        if (p.state !== ST_NORMAL || !p.dash) {
          if (p.sta < p.staMax && (S.tick & (STA_REGEN - 1)) === 0) p.sta++;
        }
        /* bounds: the pitch and a strip round it, never inside a goal unless knocked in */
        const xmin = (LEFT_X - 26) * ONE, xmax = (RIGHT_X + 26) * ONE;
        if (p.x < xmin) p.x = xmin;
        if (p.x > xmax) p.x = xmax;
        if (p.y < (TOP_Y - 10) * ONE) p.y = (TOP_Y - 10) * ONE;
        if (p.y > (BOT_Y + 12) * ONE) p.y = (BOT_Y + 12) * ONE;
        const py = p.y >> 8;
        if (py >= GOAL_Y0 - 4 && py <= GOAL_Y1 + 4 && p.state !== ST_KNOCK && p.state !== ST_LIE) {
          if (p.x < (LEFT_X + 3) * ONE && p.x > (LEFT_X - NET_D - 4) * ONE) p.x = (LEFT_X + 3) * ONE;
          if (p.x > (RIGHT_X - 3) * ONE && p.x < (RIGHT_X + NET_D + 4) * ONE) p.x = (RIGHT_X - 3) * ONE;
        }
        if (p.state === ST_KNOCK || p.state === ST_LIE) {
          if (p.x < (LEFT_X - NET_D + 3) * ONE && py > GOAL_Y0 && py < GOAL_Y1) p.x = (LEFT_X - NET_D + 3) * ONE;
          if (p.x > (RIGHT_X + NET_D - 3) * ONE && py > GOAL_Y0 && py < GOAL_Y1) p.x = (RIGHT_X + NET_D - 3) * ONE;
        }
        if (p.state === ST_NORMAL || p.state === ST_KICK) {
          const sp = fx.abs(p.vx) + fx.abs(p.vy);
          p.anim += sp;
          if (fx.abs(p.vy) > fx.abs(p.vx) + 48) p.view = p.vy > 0 ? 1 : 2; else if (sp > 48) p.view = 0;
        }
      }
      /* players push each other apart; nobody walks through anybody */
      function bodies() {
        for (let i = 0; i < 12; i++) {
          const a = PL[i];
          if (a.off || isDown(a) || a.z > 8 * ONE) continue;
          for (let j = i + 1; j < 12; j++) {
            const b = PL[j];
            if (b.off || isDown(b) || b.z > 8 * ONE) continue;
            const dx = b.x - a.x, dy = b.y - a.y, ax = fx.abs(dx), ay = fx.abs(dy);
            if (ax >= BODY_DX * ONE || ay >= BODY_DY * ONE) continue;
            const px = BODY_DX * ONE - ax, py = BODY_DY * ONE - ay;
            if (px * BODY_DY < py * BODY_DX) {
              const s = (dx >= 0 ? 1 : -1) * (px >> 1);
              a.x -= s; b.x += s;
              /* walking into each other: slide off sideways rather than stand there pushing */
              if ((a.vx - b.vx) * (dx >= 0 ? 1 : -1) > 64) {
                const side = dy > 0 ? 1 : (dy < 0 ? -1 : ((i & 1) ? 1 : -1));
                a.y -= side * 64; b.y += side * 64;
              }
            } else {
              const s = (dy >= 0 ? 1 : -1) * (py >> 1);
              a.y -= s; b.y += s;
            }
          }
        }
      }

      /* =================================================================
         AI
         Each side thinks every DECIDE ticks, the two sides three ticks apart: who
         presses, who covers, who marks, who chases a loose ball, where everybody
         else stands. The ball carrier decides in the same pass. Chasers and pressers
         re-aim every tick; everybody else walks to the point they were given.
         ================================================================= */
      function anchor(t, p, phase) {
        const s = p.slot, bu = uOf(t, B.x), bv = (B.y >> 8) - MID_Y;
        let u = FORM[s][0];
        if (s > 0) {
          u += ((bu - 448) * 96) >> 8;
          u += TACTIC[t.tactic] + t.line + (phase > 0 ? 32 : (phase < 0 ? -24 : 0));
          u = clamp(u, FORM_LO[s], FORM_HI[s]);
        }
        let v = FORM[s][1] + ((bv * 80) >> 8);
        v = clamp(v, TOP_Y + 14 - MID_Y, BOT_Y - 14 - MID_Y);
        p.ax = (t.dir > 0 ? LEFT_X + u : RIGHT_X - u) * ONE;
        p.ay = (MID_Y + v) * ONE;
      }
      function nearestOpp(p, maxD) {
        let best = -1, bd = maxD;
        const o = p.team ^ 1;
        for (let i = o * 6; i < o * 6 + 6; i++) {
          const q = PL[i];
          if (q.off || isDown(q)) continue;
          const d = fx.dist(q.x - p.x, q.y - p.y);
          if (d < bd) { bd = d; best = i; }
        }
        V.x = bd;
        return best;
      }
      function nearestTo(x, y, team, maxD) {
        let best = -1, bd = maxD;
        for (let i = team * 6; i < team * 6 + 6; i++) {
          const q = PL[i];
          if (q.off || isDown(q)) continue;
          const d = fx.dist(q.x - x, q.y - y);
          if (d < bd) { bd = d; best = i; }
        }
        return best;
      }
      function laneBlocked(p, q) {
        const dx = q.x - p.x, dy = q.y - p.y, len = fx.dist(dx, dy);
        if (len < ONE) return false;
        const o = p.team ^ 1;
        for (let i = o * 6; i < o * 6 + 6; i++) {
          const r = PL[i];
          if (r.off || isDown(r)) continue;
          const rx = r.x - p.x, ry = r.y - p.y;
          const along = fx.div(fx.mul(rx, dx) + fx.mul(ry, dy), len);
          if (along < -2 * ONE || along > len - 4 * ONE) continue;
          const across = fx.abs(fx.div(fx.mul(rx, dy) - fx.mul(ry, dx), len));
          if (across < 10 * ONE) return true;
        }
        return false;
      }
      /* the best team-mate to pass to; with a facing, only those in front of it */
      function bestPass(p, face) {
        const t = TM[p.team];
        let best = -1, bs = -100000;
        for (let i = p.team * 6; i < p.team * 6 + 6; i++) {
          const q = PL[i];
          if (q === p || q.off || isDown(q)) continue;
          const dx = q.x - p.x, dy = q.y - p.y, d = fx.dist(dx, dy) >> 8;
          if (d < 28 || d > 330) continue;
          const qx = q.x >> 8, qy = q.y >> 8;
          if (qx < LEFT_X + 6 || qx > RIGHT_X - 6 || qy < TOP_Y + 4 || qy > BOT_Y - 4) continue;
          if (face && sgn(dx) !== face && fx.abs(dx) > fx.abs(dy) >> 1) continue;
          const gain = (uOf(t, q.x) - uOf(t, p.x));
          nearestOpp(q, 64 * ONE);
          const open = V.x >> 8;
          let score = gain + open * 2 - (d >> 2);
          if (q.pos === POS_GK) score -= 160;
          if (laneBlocked(p, q)) score -= 120;
          if (q.captain && t.human) score += 24;
          if (score > bs) { bs = score; best = i; }
        }
        V.y = bs;
        return best;
      }
      /* B with a direction held: the mate best lined up with the stick (a cone by dot product), or -1 */
      function stickPass(p, sx, sy) {
        const t = TM[p.team];
        const diag = sx !== 0 && sy !== 0;
        let best = -1, bs = -100000;
        for (let i = p.team * 6; i < p.team * 6 + 6; i++) {
          const q = PL[i];
          if (q === p || q.off || isDown(q)) continue;
          const dx = q.x - p.x, dy = q.y - p.y, d = fx.dist(dx, dy) >> 8;
          if (d < 28 || d > 330) continue;
          const qx = q.x >> 8, qy = q.y >> 8;
          if (qx < LEFT_X + 6 || qx > RIGHT_X - 6 || qy < TOP_Y + 4 || qy > BOT_Y - 4) continue;
          const dot = (dx >> 8) * sx + (dy >> 8) * sy;
          if (dot <= 0) continue;
          const cosv = diag ? ((fx.div(dot, d) * 181) >> 8) : fx.div(dot, d);
          if (cosv < 150) continue;
          nearestOpp(q, 64 * ONE);
          const open = V.x >> 8;
          let score = cosv * 2 + open * 2 - (d >> 2);
          if (q.pos === POS_GK) score -= 160;
          if (laneBlocked(p, q)) score -= 120;
          if (q.captain && t.human) score += 24;
          if (score > bs) { bs = score; best = i; }
        }
        return best;
      }
      function passTo(p, q, forceLob) {
        const d = fx.dist(q.x - p.x, q.y - p.y);
        const lob = forceLob || (d > 190 * ONE) || laneBlocked(p, q);
        let speed, vz, n;
        if (lob) {
          vz = d > 260 * ONE ? PUNT_VZ : LOB_VZ;
          speed = lobSpeed(fx, d, vz, GRAV);
          n = fx.div(2 * vz, GRAV) >> 8;
          STATS.lobs++;
        } else {
          speed = rollSpeed(fx, d, M.surf.roll, PASS_END, PASS_MIN, PASS_MAX);
          vz = 0;
          n = fx.div(d, speed) >> 8;
        }
        /* lead the runner */
        const lead = clamp(n, 0, 40);
        const tx = clamp(q.x + q.vx * lead, (LEFT_X + 10) * ONE, (RIGHT_X - 10) * ONE), ty = clamp(q.y + q.vy * lead, (TOP_Y + 6) * ONE, (BOT_Y - 6) * ONE);
        if (lob) speed = lobSpeed(fx, fx.dist(tx - p.x, ty - p.y), vz, GRAV);
        kickToward(p, tx, ty, speed, vz);
        B.passTo = q.i; B.power = speed >> 3; B.onTarget = false;
        q.role = RO_RECEIVE; q.tx = tx; q.ty = ty; q.order = ORD_NONE;
        STATS.passes++;
        playKick(SFX.pass);
      }
      function shoot(p, aimV, dashBonus) {
        const t = TM[p.team], kp = keeperOf(p.team ^ 1);
        let ty;
        if (aimV < 0) ty = GOAL_Y0 + 6;
        else if (aimV > 0) ty = GOAL_Y1 - 6;
        else ty = (kp.y >> 8) < MID_Y ? GOAL_Y1 - 7 : GOAL_Y0 + 7;
        const gd = goalDist(p);
        nearestOpp(p, 30 * ONE);
        const jit = 24 - p.ctl + (gd >> 4) + (V.x < 30 * ONE ? 6 : 0);
        ty += rng.between(-jit, jit + 1);
        const speed = SHOT_BASE + p.pow * SHOT_POW + (dashBonus ? DASH_SHOT : 0);
        let vz = rng.between(SHOT_VZ_LO, SHOT_VZ_HI);
        if (gd < 90) vz = vz >> 1;
        if (gd > 240) vz += 140;
        kickToward(p, (attackLine(t) + t.dir * 4) * ONE, ty * ONE, speed, vz);
        B.power = speed >> 3; B.shooter = p.i; B.passTo = -1; B.shotDist = gd; B.shotT = S.tick; B.isShot = true;
        B.onTarget = ty > GOAL_Y0 && ty < GOAL_Y1;
        t.shots++; STATS.shots++;
        if (B.onTarget) { t.onTarget++; STATS.onTarget++; }
        play(SFX.shot);
      }
      function wantSuper(p) {
        const t = TM[p.team], gd = goalDist(p);
        return t.allow > 0 && gd >= 90 && gd <= 250 && fx.abs((p.y >> 8) - MID_Y) < 100;
      }
      /* the carrier, AI side */
      function carrierThink(p) {
        const t = TM[p.team];
        if (p.state !== ST_NORMAL) return;
        const gd = goalDist(p), across = fx.abs((p.y >> 8) - MID_Y);
        /* orders from the captain first */
        if (p.order === ORD_SHOOT) { p.order = ORD_NONE; if (wantSuper(p) && rng.range(16) < 10) { p.superArm = true; jump(p); } else shoot(p, 0, false); return; }
        if (p.order === ORD_PASS) { p.order = ORD_NONE; const c = captainOf(); if (!c.off && !isDown(c)) { passTo(p, c, false); return; } }
        const near = nearestOpp(p, 200 * ONE), nd = V.x;
        const pressure = near >= 0 && nd < 26 * ONE;
        const range = p.pos === POS_DEF ? 130 : t.shootDist;
        /* anybody carrying it into range may spend the allowance, defenders included */
        if (wantSuper(p) && rng.range(p.pos === POS_FWD ? 128 : 160) < t.superUse) { p.superArm = true; jump(p); return; }
        if (gd < range && across < 118) {
          if (gd < range - 36 || (pressure && gd < range - 10) || rng.range(6) === 0) { shoot(p, 0, p.dash !== 0); return; }
        }
        const q = bestPass(p, 0), qs = V.y;
        if (q >= 0 && (pressure ? qs > -60 : (qs > 40 && rng.range(96) < t.passRate))) { passTo(p, PL[q], false); return; }
        if (p.holdT > CARRY_MAX && q >= 0) { passTo(p, PL[q], false); return; }
        if (p.holdT > CARRY_MAX + 60) { shoot(p, 0, false); return; }
        /* dribble at goal, around whoever is in the way */
        let tx = (attackLine(t) - t.dir * 30) * ONE, ty = (MID_Y + (((p.y >> 8) - MID_Y) >> 1)) * ONE;
        if (near >= 0 && nd < 48 * ONE) {
          const q2 = PL[near];
          if ((q2.x - p.x) * t.dir > 0) ty = p.y + (q2.y < p.y ? 40 : -40) * ONE;
        }
        p.tx = tx; p.ty = clamp(ty, (TOP_Y + 12) * ONE, (BOT_Y - 12) * ONE);
        p.dash = (gd < 300 && nd > 40 * ONE && p.sta > 40) ? 1 : 0;
      }
      function teamThink(ti) {
        const t = TM[ti], cap = captainOf();
        const ownBall = B.owner >= 0 ? PL[B.owner].team === ti : (B.passTo >= 0 && PL[B.passTo].team === ti);
        const oppBall = B.owner >= 0 && PL[B.owner].team !== ti;
        const phase = ownBall ? 1 : (oppBall ? -1 : 0);
        for (let s = 0; s < 6; s++) anchor(t, PL[ti * 6 + s], phase);
        for (let s = 1; s < 6; s++) {
          const p = PL[ti * 6 + s];
          if (p.off) continue;
          if (p.role === RO_RECEIVE && B.passTo === p.i && B.owner < 0) continue;
          p.role = RO_HOLD; p.tx = p.ax; p.ty = p.ay; p.dash = p.human ? p.dash : 0;
        }
        if (M.phase !== PH_PLAY) return;
        const humanCap = t.human && !M.aiCap ? cap : null;
        if (ownBall) {
          if (B.owner >= 0) {
            const c = PL[B.owner];
            if (c !== humanCap) { c.role = RO_CARRY; if (c.pos !== POS_GK) carrierThink(c); }
          }
          for (let s = 1; s < 6; s++) {
            const p = PL[ti * 6 + s];
            if (p.off || p.role !== RO_HOLD || p === humanCap) continue;
            p.role = RO_SUPPORT;
            let tx = p.ax, ty = p.ay;
            if (p.pos === POS_FWD && B.owner >= 0 && uOf(t, PL[B.owner].x) > 300) tx += t.dir * 40 * ONE;
            const near = nearestOpp(p, 28 * ONE);
            if (near >= 0) ty += (PL[near].y < p.y ? 22 : -22) * ONE;
            if (B.owner >= 0) {
              const c = PL[B.owner];
              if (fx.dist(c.x - tx, c.y - ty) < 40 * ONE) ty += (ty < c.y ? -36 : 36) * ONE;
            }
            p.tx = tx; p.ty = clamp(ty, (TOP_Y + 10) * ONE, (BOT_Y - 10) * ONE);
          }
          return;
        }
        if (oppBall && PL[B.owner].state === ST_HOLD) {
          /* their keeper has it: everybody out of his box */
          const limit = PITCH_L - BOX_D - 12;
          for (let s = 1; s < 6; s++) {
            const p = PL[ti * 6 + s];
            if (p.off || p === humanCap) continue;
            if (uOf(t, p.ax) > limit) p.ax = (t.dir > 0 ? LEFT_X + limit : RIGHT_X - limit) * ONE;
            p.tx = p.ax; p.ty = p.ay;
          }
          return;
        }
        if (oppBall) {
          const c = PL[B.owner];
          let first = -1, second = -1, d1 = 1 << 30, d2 = 1 << 30;
          for (let s = 1; s < 6; s++) {
            const p = PL[ti * 6 + s];
            if (p.off || isDown(p)) continue;
            let d = fx.dist(p.x - c.x, p.y - c.y);
            if (p === humanCap) d -= 24 * ONE;
            if (d < d1) { second = first; d2 = d1; first = p.i; d1 = d; } else if (d < d2) { second = p.i; d2 = d; }
          }
          if (first >= 0 && PL[first] === humanCap) { first = second; second = -1; }
          if (first >= 0) PL[first].role = RO_PRESS;
          if (second >= 0 && PL[second] !== humanCap) {
            const p = PL[second], g = ownLine(t) * ONE;
            p.role = RO_COVER;
            dirTo(g - c.x, MID_Y * ONE - c.y, 40 * ONE);
            p.tx = c.x + V.x; p.ty = c.y + V.y;
          }
          let taken = 0;
          for (let s = 1; s < 6; s++) {
            const p = PL[ti * 6 + s];
            if (p.off || p.role !== RO_HOLD || p === humanCap || p.pos === POS_FWD) continue;
            let best = -1, bd = 120 * ONE;
            const o = ti ^ 1;
            for (let i = o * 6 + 1; i < o * 6 + 6; i++) {
              const q = PL[i];
              if (q.off || q.i === B.owner || (taken & (1 << i))) continue;
              const d = fx.dist(q.x - p.ax, q.y - p.ay);
              if (d < bd) { bd = d; best = i; }
            }
            if (best >= 0) {
              taken |= (1 << best);
              const q = PL[best];
              p.role = RO_MARK; p.tx = q.x - t.dir * 12 * ONE; p.ty = q.y;
            }
          }
          return;
        }
        /* loose: the quickest to it chases, the next covers */
        let first = -1, d1 = 1 << 30, capD = 1 << 30;
        const bx = B.x + B.vx * 6, by = B.y + B.vy * 6;
        for (let s = 1; s < 6; s++) {
          const p = PL[ti * 6 + s];
          if (p.off || isDown(p)) continue;
          const d = fx.div(fx.dist(p.x - bx, p.y - by), mx(p.top, 64));
          if (p === humanCap) { capD = d; continue; }
          if (d < d1) { d1 = d; first = p.i; }
        }
        if (first >= 0 && (humanCap === null || d1 < capD + 8 * ONE || fx.dist(PL[first].x - bx, PL[first].y - by) < 40 * ONE)) PL[first].role = RO_CHASE;
      }
      /* an AI defender close enough to the carrier goes in, cleanly if he can */
      function tryTackle(p, c, reach) {
        const t = TM[p.team];
        if (p.tackCD > 0 || c.state === ST_HOLD || c.state === ST_THROW || c.off) return;
        const dx = c.x - p.x, dy = c.y - p.y, d = fx.dist(dx, dy);
        if (d >= reach * ONE || fx.abs(dy) >= 10 * ONE) return;
        if (fromBehind(p, c) && rng.range(16) >= t.dirty) { p.tackCD = 10; return; }
        p.face = sgn(dx) || p.face;
        if (d < 18 * ONE && fx.abs(dy) < 6 * ONE && rng.range(3) === 0) startCharge(p);
        else startSlide(p);
        p.tackCD = TACKLE_CD + rng.range(40);
      }
      function aiPlayer(p) {
        if (p.off || p.pos === POS_GK) return;
        if (!(p.state === ST_NORMAL)) { p.wx = 0; p.wy = 0; return; }
        const t = TM[p.team];
        switch (p.role) {
          case RO_CHASE:
            if (B.owner >= 0 && PL[B.owner].team === p.team) { steer(p, p.ax, p.ay); break; }
            steer(p, B.x + B.vx * 6, B.y + B.vy * 6);
            if (B.owner < 0 && B.shot < 0 && B.z > 10 * ONE && B.z < 28 * ONE && fx.dist(B.x - p.x, B.y - p.y) < 22 * ONE && B.vz < 0 && rng.range(8) === 0) jump(p);
            break;
          case RO_PRESS: {
            if (B.owner < 0 || PL[B.owner].team === p.team) { steer(p, p.ax, p.ay); break; }
            const c = PL[B.owner];
            steer(p, c.x + c.vx * 4, c.y + c.vy * 4);
            tryTackle(p, c, t.press);
            break;
          }
          case RO_RECEIVE:
            if (B.passTo !== p.i || B.owner >= 0) { p.role = RO_HOLD; steer(p, p.ax, p.ay); break; }
            if (fx.dist(B.x - p.x, B.y - p.y) < 40 * ONE || speedOf(B.vx, B.vy) < 360) steer(p, B.x + B.vx * 3, B.y + B.vy * 3);
            else steer(p, p.tx, p.ty);
            break;
          case RO_CARRY:
            if (B.owner !== p.i) { p.role = RO_HOLD; steer(p, p.ax, p.ay); break; }
            steer(p, p.tx, p.ty);
            break;
          default:
            steer(p, p.tx, p.ty);
            if ((p.role === RO_MARK || p.role === RO_COVER) && B.owner >= 0 && PL[B.owner].team !== p.team) tryTackle(p, PL[B.owner], 20);
        }
      }

      /* =================================================================
         KEEPERS
         Stand on the line from the ball to the goal; when a shot comes, fly the ball
         forward with the same physics to see where it crosses, and go there.
         ================================================================= */
      function predictCross(k, out) {
        const t = TM[k.team], lineX = (ownLine(t) + t.dir * 2) * ONE, kx = k.x;
        if (B.shot >= 0) {
          for (let i = 0; i < 18; i++) PRED[i] = SHST[i];
          let n = 0, alive = true;
          while (n < 60) {
            n++;
            if (alive) alive = shotTick(fx, SHOTS.segs, SHOTS.off[B.shot], SHOTS.len[B.shot], PRED);
            if ((PRED[0] - kx) * t.dir <= 0 || (PRED[0] - lineX) * t.dir <= 0) { out[0] = PRED[1]; out[1] = PRED[2]; out[2] = n; return true; }
            if (!alive) break;
          }
          return false;
        }
        PB.x = B.x; PB.y = B.y; PB.z = B.z; PB.vx = B.vx; PB.vy = B.vy; PB.vz = B.vz;
        for (let n = 1; n <= 60; n++) {
          ballPhysics(PB, M.surf, false);
          if ((PB.x - kx) * t.dir <= 0 || (PB.x - lineX) * t.dir <= 0) { out[0] = PB.y; out[1] = PB.z; out[2] = n; return true; }
          if (PB.vx === 0 && PB.vy === 0 && PB.z === 0) return false;
        }
        return false;
      }
      const CROSS = new Int32Array(3);
      function keeperThink(k) {
        if (k.off) return;
        const t = TM[k.team];
        if (k.state === ST_HOLD) {
          if (B.owner !== k.i) { k.state = ST_NORMAL; return; }
          k.holdT++;
          if (M.phase === PH_PLAY && k.holdT > HOLD_T && (k.holdT > HOLD_T * 4 || nearestTo(k.x, k.y, k.team ^ 1, 34 * ONE) < 0)) distribute(k);
          return;
        }
        if (k.state !== ST_NORMAL) { k.wx = 0; k.wy = 0; return; }
        if (B.owner === k.i && inOwnBox(k.team, k.x, k.y)) { k.state = ST_HOLD; k.holdT = 0; k.wx = 0; k.wy = 0; return; }
        const line = ownLine(t);
        let tx = (line + t.dir * t.rush) * ONE;
        let ty = (MID_Y + ((((B.y >> 8) - MID_Y) * 96) >> 8)) * ONE;
        ty = clamp(ty, (GOAL_Y0 - 2) * ONE, (GOAL_Y1 + 2) * ONE);
        if (uOf(t, B.x) < 260) tx = (line + t.dir * (t.rush >> 1)) * ONE;
        if (B.owner < 0 && !B.inNet && M.phase === PH_PLAY) {
          const toward = B.shot >= 0 ? B.shotTeam !== k.team : (B.vx * t.dir < -300);
          if (toward && B.curlT === 0 && predictCross(k, CROSS)) {
            const cy = CROSS[0] >> 8, cz = CROSS[1] >> 8, n = CROSS[2];
            if (cy > GOAL_Y0 - 16 && cy < GOAL_Y1 + 16 && cz < BAR_Z + 10) {
              ty = CROSS[0]; tx = k.x;
              const dy = CROSS[0] - k.y;
              if (n < 14 && fx.abs(dy) > 9 * ONE && fx.abs(dy) < 46 * ONE) {
                k.state = ST_DIVE; k.st = DIVE_T; k.vy = sgn(dy) * (DIVE_V + k.kpr * 16); k.vx = 0; k.vz = 260 + (cz << 4);
                k.view = 1;
                return;
              }
            }
          }
          /* a loose ball in his own box, nobody near it: go and get it */
          if (B.shot < 0 && inOwnBox(k.team, B.x, B.y) && speedOf(B.vx, B.vy) < 520) {
            const kd = fx.dist(B.x - k.x, B.y - k.y);
            const near = nearestTo(B.x, B.y, k.team ^ 1, kd + 8 * ONE);
            if (near < 0 || kd < 30 * ONE) { tx = B.x; ty = B.y; }
          }
        }
        steer(k, tx, ty);
      }
      /* an open man if there is one, otherwise a long kick to the furthest forward */
      function distribute(k) {
        const t = TM[k.team];
        const q = bestPass(k, 0), qs = V.y;
        B.z = 14 * ONE;
        if (q >= 0 && qs > 40) passTo(k, PL[q], true);
        else {
          let f = -1, fu = -1;
          for (let s = 1; s < 6; s++) { const p = PL[k.team * 6 + s]; if (!p.off && uOf(t, p.x) > fu) { fu = uOf(t, p.x); f = p.i; } }
          const tx = f >= 0 ? PL[f].x : k.x + t.dir * 260 * ONE, ty = f >= 0 ? PL[f].y : MID_Y * ONE;
          const d = clamp(fx.dist(tx - k.x, ty - k.y), 120 * ONE, 330 * ONE);
          kickToward(k, tx, ty, lobSpeed(fx, d, PUNT_VZ, GRAV), PUNT_VZ);
          if (f >= 0) { B.passTo = f; PL[f].role = RO_RECEIVE; PL[f].tx = tx; PL[f].ty = ty; }
          STATS.lobs++;
        }
        k.state = ST_KICK; k.st = KICK_T;
      }
      /* the keeper's hands: a catch, a parry, or nothing */
      function keeperHands(k) {
        if (k.off || B.owner >= 0 || B.shot >= 0 || B.inNet) return false;
        if (!(k.state === ST_NORMAL || k.state === ST_DIVE || k.state === ST_JUMP) || k.nogo > 0) return false;
        if (!inOwnBox(k.team, k.x, k.y)) return false;
        const reach = k.state === ST_DIVE ? 16 : 10;
        const rz = (B.z - k.z) >> 8;
        if (fx.abs(k.x - B.x) >= 10 * ONE || fx.abs(k.y - B.y) >= reach * ONE || rz < -2 || rz >= 34) return false;
        const sp = speedOf(B.vx, B.vy);
        if (B.lastTeam === k.team && B.last !== k.i && sp < FAST_BALL) { gain(k); k.state = ST_HOLD; k.holdT = 0; return true; }
        if (sp < 560) { gain(k); k.state = ST_HOLD; k.holdT = 0; return true; }
        const power = B.power, score = k.kpr * 16 + rng.range(64);
        const wasShot = B.isShot;
        if (wasShot && score >= power + 14 && rng.range(100) < TIP_WIDE) {
          B.vx = -TM[k.team].dir * 150; B.vy = (B.y >= MID_Y * ONE ? 1 : -1) * (420 + rng.range(160)); B.vz = 300;
          B.last = k.i; B.lastTeam = k.team; B.passTo = -1; k.nogo = 8; B.isShot = false; STATS.saves++; STATS.parries++;
          pop(k.x >> 8, k.y >> 8, "TIPPED", PAL.mint); play(SFX.save); touch();
          return true;
        }
        if (score >= power + 14) { gain(k); k.state = ST_HOLD; k.holdT = 0; if (wasShot) { STATS.saves++; impact(2, 6); } pop(k.x >> 8, k.y >> 8, "SAVED", PAL.mint); play(SFX.save); return true; }
        if (score >= power - 30) {
          if (rng.range(100) < PARRY_WIDE) { B.vx = -TM[k.team].dir * 150; B.vy = (B.y >= MID_Y * ONE ? 1 : -1) * (420 + rng.range(160)); }
          else { B.vx = -fx.mul(B.vx, 72); B.vy = rng.between(-300, 301); }
          B.vz = 300; B.last = k.i; B.lastTeam = k.team; B.passTo = -1;
          k.nogo = 8; if (B.isShot) { STATS.saves++; STATS.parries++; } B.isShot = false; pop(k.x >> 8, k.y >> 8, "PARRIED", PAL.mint); play(SFX.save); touch();
          return true;
        }
        k.nogo = 20;
        return false;
      }

      /* =================================================================
         RULES
         Traps, headers, restarts, the regime and the clock.
         ================================================================= */
      function possession() {
        if (B.owner >= 0 || B.shot >= 0 || B.inNet || M.phase !== PH_PLAY) return;
        if (keeperHands(keeperOf(0)) || keeperHands(keeperOf(1))) return;
        let best = -1, bd = 1 << 30, head = -1, hd = 1 << 30;
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          if (!canTouch(p)) continue;
          const dx = fx.abs(p.x - B.x), dy = fx.abs(p.y - B.y), rz = (B.z - p.z) >> 8;
          if (dx >= TRAP_DX * ONE || dy >= TRAP_DY * ONE) continue;
          if (rz >= -4 && rz < TRAP_Z) {
            const d = dx + dy;
            if (d < bd || (d === bd && best >= 0 && p.ctl > PL[best].ctl)) { bd = d; best = i; }
          } else if (rz >= HEAD_Z0 && rz <= HEAD_Z1) {
            const d = dx + dy;
            if (d < hd) { hd = d; head = i; }
          }
        }
        if (best >= 0) {
          const p = PL[best];
          const sp = speedOf(B.vx, B.vy);
          if (B.isShot && sp > FAST_BALL && B.lastTeam !== p.team && rng.range(256) > 112 + p.ctl * 9) {
            B.vx = -(B.vx >> 2) + rng.between(-120, 121); B.vy = rng.between(-200, 201); B.vz = 220; B.last = p.i; B.lastTeam = p.team; B.isShot = false;
            p.nogo = 8; STATS.blocks++; playHit(SFX.thud); touch();
            return;
          }
          if (B.lastTeam !== p.team && B.passTo >= 0) STATS.interceptions++;
          if (p.state === ST_JUMP && B.owner < 0 && !p.human && wantShotFrom(p)) { header(p, true); return; }
          gain(p);
          return;
        }
        if (head >= 0) header(PL[head], false);
      }
      function wantShotFrom(p) { return goalDist(p) < 170 && fx.abs((p.y >> 8) - MID_Y) < 90; }
      function header(p, volley) {
        const t = TM[p.team];
        if (wantShotFrom(p)) {
          const kp = keeperOf(p.team ^ 1);
          const ty = ((kp.y >> 8) < MID_Y ? GOAL_Y1 - 10 : GOAL_Y0 + 10) + rng.between(-12, 13);
          kickToward(p, (attackLine(t) + t.dir * 4) * ONE, ty * ONE, SHOT_BASE + p.pow * 18, volley ? 160 : 60);
          B.power = (SHOT_BASE + p.pow * 18) >> 3; B.shooter = p.i; B.onTarget = ty > GOAL_Y0 && ty < GOAL_Y1; B.isShot = true; B.shotDist = goalDist(p); B.shotT = S.tick;
          t.shots++; STATS.shots++; if (B.onTarget) { t.onTarget++; STATS.onTarget++; }
        } else {
          dirTo(t.dir * 120 * ONE, (MID_Y * ONE - p.y) >> 1, 900);
          B.vx = V.x; B.vy = V.y; B.vz = 300; release(p, false);
        }
        if (volley) STATS.volleys++; else STATS.headers++;
        playKick(SFX.kick);
      }
      function goalLineOut(side) {
        const line = side ? RIGHT_X : LEFT_X;
        const defending = TM[0].dir > 0 ? (side === 0 ? 0 : 1) : (side === 0 ? 1 : 0);
        const y = B.y >> 8;
        if (B.lastTeam === defending) restartAt(R_CORNER, defending ^ 1, line, y < MID_Y ? TOP_Y : BOT_Y);
        else restartAt(R_GOALKICK, defending, line, y);
      }
      function touchlineOut() {
        restartAt(R_THROW, B.lastTeam ^ 1, clamp(B.x >> 8, LEFT_X + 8, RIGHT_X - 8), (B.y >> 8) < MID_Y ? TOP_Y : BOT_Y);
      }
      function restartAt(kind, team, x, y) {
        if (M.so.on) { soResult(false, "MISSED"); return; }
        M.restart = kind; M.rteam = team; M.rx = x; M.ry = y;
        M.phase = PH_DEAD; M.t = DEAD_T;
        STATS.restarts[kind]++;
        B.owner = -1; B.passTo = -1; B.shot = -1;
        if (kind === R_FREEKICK) return;
        play(SFX.pip);
        banner(kind === R_THROW ? "THROW IN" : (kind === R_CORNER ? "CORNER" : "GOAL KICK"), PAL.white, TEAMS[TM[team].ti].short, true);
        M.bannerT = 50;
      }
      function awardPenalty(team) {
        M.restart = R_PENALTY; M.rteam = team;
        M.phase = PH_DEAD; M.t = DEAD_T + 20;
        B.passTo = -1;
        STATS.penalties++; TM[team].pens++;
        STATS.restarts[R_PENALTY]++;
      }
      function goalScored(side) {
        if (M.so.on) { soResult(true, "SCORED"); return; }
        const scoring = TM[0].dir > 0 ? (side === 1 ? 0 : 1) : (side === 1 ? 1 : 0);
        const t = TM[scoring];
        t.score++; STATS.goals++;
        const by = B.last >= 0 ? PL[B.last] : null;
        const own = by !== null && by.team !== scoring;
        if (SEA.on && scoring === 0 && by !== null && !own) SEA.sc[by.pid] = mn(255, SEA.sc[by.pid] + 1);
        const wasSuper = B.shot >= 0;
        if (STATS.goalLog.length < 40) {
          const kp = keeperOf(scoring ^ 1);
          STATS.goalLog.push((wasSuper ? "S" + SHOTS.keys[B.shot] : (B.shooter === B.last ? "shot" + B.shotDist + "/" + (S.tick - B.shotT) : "other")) + " k" + kp.state + " kpr" + kp.kpr + (own ? " OG" : ""));
        }
        if (wasSuper) { STATS.superGoals++; superEnd(true); }
        if (M.penLive > 0 && B.lastTeam === scoring) STATS.penGoals++;
        M.penLive = 0;
        if (nScorers < SCORERS.length) {
          const s = SCORERS[nScorers++];
          s.team = scoring; s.tag = by ? by.tag : "?"; s.month = M.month + M.half * 6; s.half = M.half; s.own = own; s.super = wasSuper;
        }
        M.phase = PH_GOAL; M.t = GOAL_T; M.kick = scoring ^ 1;
        B.owner = -1; B.passTo = -1;
        play(SFX.goal);
        banner(own ? "OWN GOAL" : "GOAL!", PAL.gold, by ? by.tag + "  " + SEASON.months[M.month + M.half * 6] : "");
        M.bannerT = 150; M.goalFlash = 30;
        impact(wasSuper ? 14 : 10, wasSuper ? 32 : 24);
        if (by && !own && !by.off) { by.state = ST_CELEB; by.st = CELEB_T; }
        for (let i = scoring * 6; i < scoring * 6 + 6; i++) if (PL[i] !== by && canAct(PL[i]) && rng.range(2) === 0) { PL[i].state = ST_CELEB; PL[i].st = 80 + rng.range(60); }
      }
      function regimeTick() {
        const limit = SEASON.expireMonths * M.monthTicks;
        for (let i = 0; i < 2; i++) {
          const t = TM[i];
          t.cleanT++;
          const after = regimeClean(t.points, t.cleanT, limit);
          if (after !== t.points) {
            t.points = after; t.cleanT = 0; STATS.expiries++;
            play(SFX.expire);
            pop(i === 0 ? 60 : 260, -1, "POINT EXPIRED", PAL.mint);
          }
        }
      }
      function weatherTick() {
        const we = M.wea;
        if (we.windMax > 0) {
          if (--M.gustT <= 0) { M.gustOn = we.gust ? (M.gustOn ? 0 : 1) : 0; M.gustT = M.gustOn ? 120 : rng.between(300, 600); }
          const s = M.windStr * (M.gustOn ? 6 : 3);
          M.wx = (fx.cos(M.windAng) * s) >> 8; M.wy = (fx.sin(M.windAng) * s) >> 10;
        }
        if (we.boltMax > 0) {
          M.boltT--;
          if (M.boltT === 60) { M.warn = 60; play(SFX.warn); }
          if (M.warn > 0) M.warn--;
          if (M.boltT <= 0) {
            M.boltT = rng.between(we.boltMin, we.boltMax + 1);
            M.flashT = 6; STATS.bolts++; play(SFX.zap);
            let zapped = 0;
            for (let i = 0; i < 12; i++) {
              const p = PL[i];
              if (p.off || p.z > 0 || !inPuddle(p.x, p.y)) continue;
              if (B.owner === p.i) { B.owner = -1; B.vz = 300; B.vx = rng.between(-300, 301); B.vy = rng.between(-300, 301); B.last = p.i; B.lastTeam = p.team; }
              p.state = ST_ZAP; p.st = ZAP_T; p.vx = 0; p.vy = 0; p.sta -= STA_ZAP; p.superArm = false;
              STATS.zaps++;
              if (zapped++ === 0) pop(p.x >> 8, p.y >> 8, "ZAPPED", PAL.amber);
            }
          }
        }
        if (M.flashT > 0) M.flashT--;
        if (M.penLive > 0) M.penLive--;
      }
      function tint() {
        const we = M.wea;
        let tr = we.tr, tg = we.tg, tb = we.tb;
        if (M.warn > 0) { tr = (tr * 200) >> 8; tg = (tg * 200) >> 8; tb = (tb * 210) >> 8; }
        if (M.flashT > 0) { tr = 400; tg = 400; tb = 420; }
        loadScenery(gfx, M.venue, tr, tg, tb);
      }

      /* =================================================================
         MATCH
         ================================================================= */
      const EASE_PACE = [0, 1, 1, 2], EASE_PASS = [8, 6, 5, 4], EASE_SHOOT = [8, 7, 7, 6], EASE_CLEAN = [8, 5, 3, 0], SH_PACE = [0, 0, 1, 1], SH_PRESS = [0, 2, 4, 6], SH_SUP = [0, 1, 2, 3], SH_KPR = [0, 0, 1, 2];
      function setupTeam(side, ti, kitSide, keeperKit, human, squadPick) {
        const t = TM[side], T0 = TEAMS[ti];
        t.ti = ti; t.kitSide = kitSide; t.gk = keeperKit; t.human = human;
        t.score = 0; t.points = 0; t.cleanT = 0; t.allow = SEASON.allowance; t.tactic = 1;
        t.pace = T0.pace; t.passRate = T0.passRate; t.shootDist = T0.shootDist; t.dirty = T0.dirty; t.press = T0.press; t.line = T0.line; t.rush = T0.rush; t.superUse = T0.superUse;
        if (side === 1 && M.ease > 0) {
          /* the ramp: level 3 is the opening fixture (slow, shy, clean), level 0 is the side as written; eighths kept */
          const k = M.ease;
          t.pace -= EASE_PACE[k]; t.passRate = (t.passRate * EASE_PASS[k]) >> 3; t.shootDist = (t.shootDist * EASE_SHOOT[k]) >> 3;
          t.dirty = (t.dirty * EASE_CLEAN[k]) >> 3; t.press = (t.press * EASE_PASS[k]) >> 3; t.rush = (t.rush * EASE_PASS[k]) >> 3; t.superUse = (t.superUse * EASE_CLEAN[k]) >> 3;
        }
        if (side === 1 && M.sharp > 0) { t.pace += SH_PACE[M.sharp]; t.press += SH_PRESS[M.sharp]; t.superUse += SH_SUP[M.sharp]; t.shootDist += SH_PRESS[M.sharp] * 4; }
        t.shots = 0; t.onTarget = 0; t.fouls = 0; t.poss = 0; t.supers = 0; t.pens = 0;
        const squad = SQUADS[ti];
        for (let s = 0; s < 6; s++) {
          const p = PL[side * 6 + s], d = squad[squadPick[s]];
          /* the slot decides the role, the man brings his stats: a keeper can play up front */
          p.pid = squadPick[s]; p.pos = SLOT_POS[s]; p.tag = d.tag; p.head = d.head;
          p.spd = d.spd; p.pow = d.pow; p.ctl = d.ctl; p.tkl = d.tkl; p.kpr = d.kpr; p.shot = d.shot;
          if (side === 1 && M.ease > 0 && p.pos === POS_GK) p.kpr = p.kpr > M.ease ? p.kpr - M.ease : 0;
          if (side === 1 && M.sharp > 0 && p.pos === POS_GK) p.kpr += SH_KPR[M.sharp];
          p.captain = !!d.captain && human; p.human = p.captain && !M.aiCap;
          p.top = ((TOP_BASE + (d.spd + t.pace) * TOP_STAT) * M.surf.top) >> 8;
          p.staMax = STA_BASE + d.sta * STA_STAT; p.sta = p.staMax; p.off = false;
          kitRemap(KIT[p.i], ti, kitSide, s === 0 ? keeperKit : -1, d.skin, d.hair);
        }
      }
      const PICK = new Uint8Array(6);
      function startMatch(homeTi, awayTi, venue, weather, seed, kind) {
        M.venue = venue; M.surfKind = VENUES[venue].surface; M.surf = SURFACES[M.surfKind]; M.wea = WEATHERS[weather];
        M.seed = seed >>> 0; M.kind = kind; M.friendly = kind === K_FRIENDLY; M.final = awayTi === SEASON.finalist || homeTi === SEASON.finalist;
        M.aiCap = S.auto || kind === K_DEMO;
        M.ease = kind === K_LEAGUE && SEA.on && SEA.round < 3 ? 3 - SEA.round : 0;
        M.sharp = kind === K_LEAGUE && SEA.on && SEA.round >= 4 ? SEA.round - 3 : (kind === K_CUP && SEA.cup === 3 ? 3 : 0);
        M.intro = (M.ease === 3 && !M.aiCap) || M.friendly;
        M.so.on = false; M.so.winner = -1;
        rng.seed(M.seed ^ 0xA5A5F00D);
        const n = TEAMS.length, cl = (homeTi * n + awayTi) * 3;
        /* Hocus is always side 0, on the left at kickoff, whichever is at home */
        const alpHome = homeTi === 0;
        const other = alpHome ? awayTi : homeTi;
        const alpKit = alpHome ? 0 : A.clash[cl], otherKit = alpHome ? A.clash[cl] : 0;
        const alpGk = alpHome ? A.clash[cl + 1] : A.clash[cl + 2], otherGk = alpHome ? A.clash[cl + 2] : A.clash[cl + 1];
        for (let i = 0; i < 6; i++) PICK[i] = S.lineup[i];
        setupTeam(0, 0, alpKit, alpGk, true, PICK);
        for (let i = 0; i < 6; i++) PICK[i] = i;
        setupTeam(1, other, otherKit, otherGk, false, PICK);
        TM[0].dir = 1; TM[1].dir = -1;
        M.home = alpHome ? 0 : 1;
        M.halfTicks = SEASON.halves[S.halfLen]; M.monthTicks = fx.div(M.halfTicks, 6) >> 8;
        M.half = 0; M.clock = 0; M.month = 0; M.kickFirst = rng.range(2); M.kick = M.kickFirst;
        M.windStr = rng.between(M.wea.windMin, M.wea.windMax + 1); M.windAng = rng.range(256); M.gustT = 200; M.gustOn = 0; M.wx = 0; M.wy = 0;
        M.boltT = M.wea.boltMax > 0 ? rng.between(M.wea.boltMin, M.wea.boltMax + 1) : 0; M.flashT = 0; M.warn = 0; M.freeze = 0; M.shake = 0; M.goalFlash = 0; M.cardT = 0; M.teach = 0;
        nScorers = 0;
        for (let i = 0; i < POPS.length; i++) POPS[i].alive = false;
        for (let i = 0; i < DUST.length; i++) DUST[i].alive = false;
        for (let i = 0; i < TRAIL.length; i++) TRAIL[i].alive = false;
        paintPitch(venue, weather, M.seed);
        tint();
        STATS.matches++;
        setupKickoff(M.kick);
        S.mode = MODE_MATCH;
        api.setStatus(TEAMS[TM[0].ti].short + " " + TM[0].score + " - " + TM[1].score + " " + TEAMS[TM[1].ti].short);
      }
      function placeKickoff(team) {
        for (let side = 0; side < 2; side++) {
          const t = TM[side];
          for (let s = 0; s < 6; s++) {
            const p = PL[side * 6 + s];
            if (p.off) continue;
            let u = FORM[s][0] + (s > 0 ? -56 : 0), v = FORM[s][1];
            if (s >= 4) { u = side === team ? 430 : 388; v = side === team ? (s === 4 ? 0 : 30) : FORM[s][1] + (s === 4 ? -10 : 10); }
            if (s === 3) { u = 300; v = 0; }
            u = mn(u, 436);
            p.x = (t.dir > 0 ? LEFT_X + u : RIGHT_X - u) * ONE; p.y = (MID_Y + v) * ONE; p.z = 0;
            if (side === team && s === 4) { p.x = (MID_X - t.dir * 6) * ONE; p.y = MID_Y * ONE; }
            p.vx = 0; p.vy = 0; p.vz = 0; p.wx = 0; p.wy = 0; p.face = t.dir; p.view = 0;
            p.state = ST_NORMAL; p.st = 0; p.nogo = 0; p.inv = 0; p.role = RO_HOLD; p.order = ORD_NONE; p.dash = 0; p.superArm = false;
            p.ax = p.x; p.ay = p.y; p.tx = p.x; p.ty = p.y;
          }
        }
      }
      function setupKickoff(team) {
        M.kick = team;
        placeKickoff(team);
        B.x = MID_X * ONE; B.y = MID_Y * ONE; B.z = 0; B.vx = 0; B.vy = 0; B.vz = 0; B.inNet = 0; B.shot = -1; B.passTo = -1; B.flags = 0;
        gain(PL[team * 6 + 4]);
        M.phase = PH_WALKON; M.t = WALKON_T; M.restart = R_KICKOFF; M.taker = team * 6 + 4;
        camera(true);
      }
      function setupSetPiece() {
        const kind = M.restart, t = TM[M.rteam];
        let taker = null;
        if (kind === R_GOALKICK) taker = keeperOf(M.rteam);
        else if (kind === R_PENALTY) {
          if (t.human) taker = captainOf();
          else { let bp = -1; for (let s = 1; s < 6; s++) { const p = PL[M.rteam * 6 + s]; if (!p.off && (bp < 0 || p.pow > PL[bp].pow)) bp = p.i; } taker = PL[bp]; }
          if (taker.off) taker = PL[M.rteam * 6 + 4];
        } else if ((kind === R_FREEKICK || kind === R_CORNER) && t.human && !M.aiCap && !captainOf().off && captainOf().i !== M.rteam * 6) {
          taker = captainOf();
        } else {
          let bd = 1 << 30;
          for (let s = 1; s < 6; s++) {
            const p = PL[M.rteam * 6 + s];
            if (p.off) continue;
            const d = fx.dist(p.x - M.rx * ONE, p.y - M.ry * ONE);
            if (d < bd) { bd = d; taker = p; }
          }
        }
        if (!taker) taker = PL[M.rteam * 6 + 4];
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          if (p.off) continue;
          if (isDown(p) || p.state === ST_CELEB || p.state === ST_HOLD || p.state === ST_THROW) { p.state = ST_NORMAL; p.z = 0; p.vz = 0; }
          p.vx = 0; p.vy = 0; p.nogo = 0; p.superArm = false; p.order = ORD_NONE;
        }
        let x = M.rx, y = M.ry;
        if (kind === R_THROW) { y = M.ry === TOP_Y ? TOP_Y - 4 : BOT_Y + 4; taker.state = ST_THROW; taker.face = t.dir; }
        else if (kind === R_CORNER) { y = M.ry === TOP_Y ? TOP_Y + 2 : BOT_Y - 2; x = M.rx; taker.face = -t.dir; }
        else if (kind === R_FREEKICK) { taker.face = t.dir; }
        else if (kind === R_GOALKICK) { x = ownLine(t) + t.dir * AREA_D; y = MID_Y + (M.ry < MID_Y ? -24 : 24); taker.face = t.dir; }
        else if (kind === R_PENALTY) {
          y = MID_Y;
          x = TM[M.rteam ^ 1].dir > 0 ? LEFT_X + SPOT_D : RIGHT_X - SPOT_D;
          taker.face = t.dir;
          /* everybody else outside the box, the keeper on his line */
          const dk = keeperOf(M.rteam ^ 1), dt = TM[M.rteam ^ 1];
          dk.x = (ownLine(dt) + dt.dir * 2) * ONE; dk.y = MID_Y * ONE; dk.face = dt.dir; dk.state = ST_NORMAL;
          let k = 0;
          for (let i = 0; i < 12; i++) {
            const p = PL[i];
            if (p === taker || p === dk || p.off) continue;
            const u = BOX_D + 16 + (k & 1) * 22;
            p.x = (ownLine(dt) + dt.dir * u) * ONE; p.y = (MID_Y - 90 + (k * 17) % 180) * ONE;
            p.face = -dt.dir; k++;
          }
        }
        taker.x = x * ONE - (kind === R_PENALTY ? t.dir * 10 * ONE : 0); taker.y = y * ONE; taker.z = 0;
        B.x = x * ONE; B.y = y * ONE; B.z = 0; B.vx = 0; B.vy = 0; B.vz = 0; B.shot = -1; B.passTo = -1; B.inNet = 0;
        if (kind !== R_PENALTY) gain(taker);
        else { B.owner = -1; B.last = taker.i; B.lastTeam = taker.team; }
        M.taker = taker.i; M.t = 0;
        M.phase = kind === R_PENALTY ? PH_PEN : PH_SET;
        if (kind === R_PENALTY) { M.penAim = 0; banner("PENALTY", PAL.red, taker.tag); }
        /* keep the other side off the taker */
        const o = M.rteam ^ 1;
        if (kind !== R_PENALTY) for (let i = o * 6; i < o * 6 + 6; i++) {
          const p = PL[i];
          const d = fx.dist(p.x - taker.x, p.y - taker.y);
          if (d < 30 * ONE) { dirTo(p.x - taker.x, p.y - taker.y, 30 * ONE); p.x = taker.x + V.x; p.y = taker.y + V.y; }
        }
      }
      /* the set piece itself */
      function takeSetPiece(taker) {
        const t = TM[taker.team], kind = M.restart, h = taker.human && !M.aiCap ? con.input.held : null;
        if (kind === R_FREEKICK) {
          if (goalDist(taker) < FK_RANGE) freeKickShot(taker, h ? (h.up ? -1 : (h.down ? 1 : 0)) : fkSide(rng.range(4)));
          else {
            let q = bestPass(taker, 0);
            if (q < 0) q = taker.team * 6 + 3;
            passTo(taker, PL[q], false);
          }
        } else if (kind === R_THROW) {
          let q = bestPass(taker, 0);
          if (q < 0) q = taker.team * 6 + 3;
          const tq = PL[q];
          const d = fx.dist(tq.x - taker.x, tq.y - taker.y);
          taker.state = ST_NORMAL;
          kickToward(taker, tq.x, tq.y, lobSpeed(fx, mn(d, 120 * ONE), THROW_VZ, GRAV), THROW_VZ);
          B.passTo = q; tq.role = RO_RECEIVE; tq.tx = tq.x; tq.ty = tq.y;
        } else if (kind === R_CORNER) {
          let dx = 40 + rng.range(40), dy = rng.between(-36, 37);
          if (h) { if (h.up) dy = -30; else if (h.down) dy = 30; if (h.left || h.right) dx = (h.right ? t.dir > 0 : t.dir < 0) ? 34 : 78; }
          const tx = (attackLine(t) - t.dir * dx) * ONE, ty = (MID_Y + dy) * ONE;
          kickToward(taker, tx, ty, lobSpeed(fx, fx.dist(tx - B.x, ty - B.y), CROSS_VZ, GRAV), CROSS_VZ);
          STATS.lobs++;
        } else if (kind === R_GOALKICK) {
          distribute(taker);
        }
        M.phase = PH_PLAY; M.restart = R_NONE;
        playKick(SFX.kick);
      }
      function fkSide(v) { return v === 0 ? 0 : ((v & 1) ? 1 : -1); }
      /* a direct free kick: a clean strike, or one bent in from the other side of the keeper's line (aim 0 is the clean one) */
      function freeKickShot(taker, aim) {
        const t = TM[taker.team], kp = keeperOf(taker.team ^ 1);
        const side = aim, bent = side !== 0;
        let ty = side < 0 ? GOAL_Y0 + 6 : (side > 0 ? GOAL_Y1 - 6 : ((kp.y >> 8) < MID_Y ? GOAL_Y1 - 8 : GOAL_Y0 + 8));
        const gd = goalDist(taker);
        ty += rng.between(-8, 9);
        const speed = SHOT_BASE + taker.pow * SHOT_POW;
        const aimY = bent ? ty + side * FK_BEND : ty;
        kickToward(taker, (attackLine(t) + t.dir * 4) * ONE, aimY * ONE, speed, rng.between(SHOT_VZ_LO, SHOT_VZ_HI) >> 1);
        if (bent) { B.curl = -side * FK_CURL; B.curlT = FK_CURL_T; }
        B.power = speed >> 3; B.shooter = taker.i; B.passTo = -1; B.shotDist = gd; B.shotT = S.tick; B.isShot = true;
        B.onTarget = ty > GOAL_Y0 && ty < GOAL_Y1;
        t.shots++; STATS.shots++;
        if (B.onTarget) { t.onTarget++; STATS.onTarget++; }
        play(SFX.shot);
      }
      function takePenalty(taker, aim) {
        const t = TM[taker.team], dk = keeperOf(taker.team ^ 1);
        const ty = aim < 0 ? GOAL_Y0 + 8 : (aim > 0 ? GOAL_Y1 - 8 : MID_Y + rng.between(-6, 7));
        const speed = SHOT_BASE + 200 + taker.pow * 16;
        B.owner = taker.i;
        kickToward(taker, (attackLine(t) + t.dir * 4) * ONE, (ty + rng.between(-3, 4)) * ONE, speed, rng.between(80, 300));
        B.power = speed >> 3; B.shooter = taker.i; B.onTarget = true; B.passTo = -1; B.isShot = true; B.shotDist = SPOT_D; B.shotT = S.tick;
        t.shots++; t.onTarget++; STATS.shots++; STATS.onTarget++;
        /* the keeper guesses */
        let dive;
        if (TM[dk.team].human && !M.aiCap && M.penKeeper !== 0) dive = M.penKeeper;
        else { const g = rng.range(24); dive = g < dk.kpr + 3 ? sgn(ty - MID_Y) : (g < 18 ? -sgn(ty - MID_Y) || 1 : 0); }
        if (dive !== 0) { dk.state = ST_DIVE; dk.st = DIVE_T; dk.vy = dive * (DIVE_V + dk.kpr * 16); dk.vx = 0; dk.vz = 280; }
        M.phase = M.so.on ? PH_SO_FLY : PH_PLAY; M.restart = R_NONE; M.penLive = 120; M.t = 0;
        play(SFX.shot);
      }
      /* ===== the shootout =====
         Both sides shoot at the right-hand goal: the kicking side's direction is turned
         to face it for each kick. Five each, then sudden death. */
      function startShootout() {
        const so = M.so;
        so.on = true; so.goals.fill(0); so.kicks.fill(0); so.marks.fill(0); so.winner = -1;
        so.first = rng.range(2); so.turn = so.first;
        for (let i = 0; i < 12; i++) { const p = PL[i]; p.off = false; p.state = ST_NORMAL; p.z = 0; p.vz = 0; }
        M.phase = PH_SO_READY; M.t = 90;
        play(SFX.whistle);
        banner("PENALTIES", PAL.amber, TEAMS[TM[so.first].ti].name + " FIRST");
        M.bannerT = 90;
      }
      function soSetup() {
        const so = M.so, kt = so.turn, dt = kt ^ 1;
        TM[kt].dir = 1; TM[dt].dir = -1;
        let kicker = null;
        for (let k = 0; k < 6 && !kicker; k++) {
          const p = PL[kt * 6 + SO_ORDER[(so.kicks[kt] + k) % 6]];
          if (!p.off) kicker = p;
        }
        const dk = keeperOf(dt);
        so.kicker = kicker.i; so.keeper = dk.i;
        let n = 0;
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          p.state = ST_NORMAL; p.vx = 0; p.vy = 0; p.z = 0; p.vz = 0; p.nogo = 0; p.superArm = false; p.order = ORD_NONE;
          if (p === kicker || p === dk) continue;
          p.x = (MID_X + 40 + (n % 5) * 16) * ONE; p.y = (MID_Y - 30 + ((n >> 0) % 5) * 15 + (n >= 5 ? 6 : 0)) * ONE; p.face = 1;
          n++;
        }
        dk.x = (RIGHT_X - 2) * ONE; dk.y = MID_Y * ONE; dk.face = -1;
        const sx = RIGHT_X - SPOT_D;
        kicker.x = (sx - 10) * ONE; kicker.y = MID_Y * ONE; kicker.face = 1;
        B.x = sx * ONE; B.y = MID_Y * ONE; B.z = 0; B.vx = 0; B.vy = 0; B.vz = 0; B.owner = -1; B.shot = -1; B.inNet = 0; B.passTo = -1;
        B.last = kicker.i; B.lastTeam = kicker.team;
        M.taker = kicker.i; M.t = 0; M.penAim = 0; M.penKeeper = 0;
        M.phase = PH_PEN;
        camera(true);
      }
      function soResult(scored, word) {
        const so = M.so, kt = so.turn;
        if (B.inNet === 0 && scored) B.inNet = 2;
        so.marks[kt * 32 + so.kicks[kt]] = scored ? 1 : 2;
        so.kicks[kt]++;
        if (scored) so.goals[kt]++;
        so.winner = shootoutOver(so.goals, so.kicks, SEASON.kicks);
        M.phase = PH_SO_SHOW; M.t = 80;
        play(scored ? SFX.net : SFX.save);
        banner(word, scored ? PAL.gold : PAL.mint, PL[so.kicker].tag + "  " + so.goals[0] + " - " + so.goals[1]);
        M.bannerT = 70;
        if (scored) STATS.penGoals++;
        STATS.penalties++;
      }
      function halfTime() {
        M.phase = PH_HALF; M.t = HALF_T;
        play(SFX.whistle);
        banner("HALF TIME", PAL.white, "5 OCT");
        M.bannerT = HALF_T;
      }
      function secondHalf() {
        M.half = 1; M.clock = 0; M.month = 0;
        for (let i = 0; i < 2; i++) { TM[i].dir = -TM[i].dir; TM[i].allow = SEASON.allowance; }
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          p.sta = mn(p.staMax, mx(p.sta, 0) + STA_HALF);
          if (p.off) { p.off = false; p.state = ST_NORMAL; }
        }
        setupKickoff(M.kickFirst ^ 1);
      }
      function fullTime() {
        M.phase = PH_FULL; M.t = FULL_T;
        play(SFX.final);
        banner("FULL TIME", PAL.white, TM[0].score + " - " + TM[1].score);
        M.bannerT = FULL_T;
      }

      /* the captain under the pad */
      function humanCaptain(p) {
        const inp = con.input, held = inp.held, take = inp.take;
        const a = take("a"), b = take("b"), c = take("c");
        const dx = (held.right ? 1 : 0) - (held.left ? 1 : 0), dy = (held.down ? 1 : 0) - (held.up ? 1 : 0);
        if (held.left && !p.prevL) { if (S.tick - p.tapL < 14) { p.dash = 1; p.dashDir = -1; } p.tapL = S.tick; }
        if (held.right && !p.prevR) { if (S.tick - p.tapR < 14) { p.dash = 1; p.dashDir = 1; } p.tapR = S.tick; }
        p.prevL = held.left; p.prevR = held.right;
        if (p.dash && dx !== p.dashDir) p.dash = 0;
        if (p.sta <= 0) p.dash = 0;
        p.aimV = dy;
        if (!(p.state === ST_NORMAL || p.state === ST_JUMP || p.state === ST_KICK)) { p.wx = 0; p.wy = 0; return; }
        const top = topSpeed(p);
        if (dx !== 0 && dy !== 0) { p.wx = dx * ((top * 181) >> 8); p.wy = dy * ((top * 181) >> 8); }
        else { p.wx = dx * top; p.wy = dy * top; }
        if (dx !== 0 && p.state === ST_NORMAL) p.face = dx;
        if (M.phase !== PH_PLAY) return;
        const own = B.owner === p.i;
        const mate = B.owner >= 0 && !own && PL[B.owner].team === p.team ? PL[B.owner] : null;
        if (own) {
          if (a) {
            if (p.state === ST_JUMP) {
              if (fx.abs(p.vz) <= APEX && TM[p.team].allow > 0) { superRelease(p); return; }
              STATS.volleys++; shoot(p, dy, false); return;
            }
            if (p.dash && p.dashBall >= DASH_SUPER && TM[p.team].allow > 0) { superRelease(p); return; }
            shoot(p, dy, p.dash !== 0);
            return;
          }
          if (b && p.state === ST_NORMAL) {
            let q = dx !== 0 || dy !== 0 ? stickPass(p, dx, dy) : -1;
            if (q < 0) q = bestPass(p, p.face);
            if (q < 0) q = bestPass(p, 0);
            if (q >= 0) passTo(p, PL[q], false);
            else kickToward(p, p.x + p.face * 140 * ONE, p.y, rollSpeed(fx, 140 * ONE, M.surf.roll, PASS_END, PASS_MIN, PASS_MAX), 0);
            return;
          }
          if (c && p.state === ST_NORMAL) { jump(p); p.vx = p.vx >> 1; p.vy = p.vy >> 1; return; }
          return;
        }
        if (mate) {
          if (a) { mate.order = ORD_SHOOT; pop(mate.x >> 8, (mate.y >> 8) - 30, "SHOOT!", PAL.amber); }
          if (b) { mate.order = ORD_PASS; pop(mate.x >> 8, (mate.y >> 8) - 30, "HERE!", PAL.amber); }
          if (c && p.state === ST_NORMAL) jump(p);
          if (mate.order !== ORD_NONE && mate.state === ST_NORMAL && mate.pos !== POS_GK) carrierThink(mate);
          return;
        }
        if (p.state !== ST_NORMAL) return;
        if (a) {
          const d = fx.dist(B.x - p.x, B.y - p.y);
          if (B.owner < 0 && B.shot < 0 && !B.inNet && d < 14 * ONE && B.z < 24 * ONE && p.nogo === 0) { STATS.volleys++; shoot(p, dy, false); return; }
          startSlide(p);
          return;
        }
        if (b) { startCharge(p); return; }
        if (c) jump(p);
      }

      function updatePlay() {
        const cap = captainOf();
        M.clock++; STATS.playTicks++;
        M.month = monthOf(fx, M.clock, M.halfTicks);
        if (B.owner >= 0) { STATS.possTicks[PL[B.owner].team]++; TM[PL[B.owner].team].poss++; }
        if (M.intro && M.teach === 0 && B.owner >= 0 && PL[B.owner].team === 1) M.teach = 360;
        else if (M.teach > 0 && --M.teach === 0) M.teach = -1;
        if (cap.human) humanCaptain(cap);
        if ((S.tick % DECIDE) === 0) teamThink(0);
        if ((S.tick % DECIDE) === 3) teamThink(1);
        for (let i = 0; i < 12; i++) { const p = PL[i]; if (!p.human) aiPlayer(p); }
        keeperThink(keeperOf(0)); keeperThink(keeperOf(1));
        for (let i = 0; i < 12; i++) stepPlayer(PL[i]);
        bodies();
        ballStep();
        possession();
        regimeTick();
        weatherTick();
        const stall = S.tick - M.lastTouch;
        if (stall > STATS.maxStall) STATS.maxStall = stall;
        if (M.phase === PH_PLAY && M.clock >= M.halfTicks) { if (M.half === 0) halfTime(); else fullTime(); }
      }
      /* the parts of a tick everybody shares outside open play: people walk to their
         marks, the ball rolls, nobody can touch it */
      function updateDead(moveAI, still) {
        if (moveAI && (S.tick % DECIDE) === 0) { teamThink(0); teamThink(1); }
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          if (i === still) { p.wx = 0; p.wy = 0; }
          else if (p.human && p.state === ST_NORMAL) humanCaptain(p);
          else if (moveAI && p.pos !== POS_GK && p.state === ST_NORMAL) steer(p, p.ax, p.ay);
          else { p.wx = 0; p.wy = 0; }
        }
        if (moveAI) { for (let s = 0; s < 2; s++) { const k = keeperOf(s); if (k.i !== still) keeperThink(k); } }
        for (let i = 0; i < 12; i++) stepPlayer(PL[i]);
        bodies();
        ballStep();
        weatherTick();
      }
      function updateMatch() {
        if (M.shake > 0) M.shake--;
        if (M.goalFlash > 0) M.goalFlash--;
        if (M.cardT > 0) M.cardT--;
        if (M.freeze > 0) { M.freeze--; return; }
        switch (M.phase) {
          case PH_WALKON:
            for (let i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(PL[i]); }
            ballStep();
            if (--M.t <= 0) { M.phase = PH_KICKOFF; M.t = 0; play(SFX.whistle); if (M.half === 0 && M.clock === 0 && TM[0].score + TM[1].score === 0) banner("KICK OFF", PAL.white, VENUES[M.venue].name); }
            break;
          case PH_KICKOFF: {
            M.t++;
            const k = PL[M.taker];
            for (let i = 0; i < 12; i++) { const p = PL[i]; if (p !== k) { p.wx = 0; p.wy = 0; } }
            if (k.human) {
              const take = con.input.take;
              k.face = TM[k.team].dir;
              if (take("b") || take("a") || M.t >= KICKOFF_AUTO) {
                M.phase = PH_PLAY;
                const q = bestPass(k, 0);
                passTo(k, PL[q >= 0 ? q : k.team * 6 + 3], false);
              }
            } else if (M.t >= KICKOFF_AI) {
              M.phase = PH_PLAY;
              passTo(k, PL[k.team * 6 + (rng.range(2) ? 3 : 5)], false);
            }
            for (let i = 0; i < 12; i++) stepPlayer(PL[i]);
            ballStep();
            break;
          }
          case PH_PLAY:
            updatePlay();
            break;
          case PH_DEAD:
            updateDead(true, -1);
            if (--M.t <= 0) setupSetPiece();
            break;
          case PH_SET: {
            M.t++;
            const k = PL[M.taker];
            if (B.owner !== k.i) { M.phase = PH_PLAY; break; }
            updateDead(true, k.i);
            k.vx = 0; k.vy = 0;
            if (k.human && M.restart !== R_GOALKICK) {
              const take = con.input.take;
              if (take("b") || take("a") || M.t >= SET_FORCE) takeSetPiece(k);
            } else if (M.t >= SET_T) takeSetPiece(k);
            break;
          }
          case PH_PEN: {
            M.t++;
            const k = PL[M.taker], held = con.input.held;
            for (let i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(PL[i]); }
            if (TM[k.team].human && !M.aiCap) {
              M.penAim = held.up ? -1 : (held.down ? 1 : 0);
              if ((con.input.take("a") && M.t > 20) || M.t >= SET_FORCE) takePenalty(k, M.penAim);
            } else {
              if (TM[k.team ^ 1].human) M.penKeeper = held.up ? -1 : (held.down ? 1 : 0);
              if (M.t >= PEN_T) takePenalty(k, rng.range(3) - 1);
            }
            break;
          }
          case PH_GOAL:
            updateDead(false, -1);
            if (--M.t <= 0) setupKickoff(M.kick);
            break;
          case PH_HALF:
            for (let i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(PL[i]); }
            if (--M.t <= 0) secondHalf();
            break;
          case PH_FULL:
            for (let i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(PL[i]); }
            if (--M.t <= 0) {
              if (M.kind === K_CUP && TM[0].score === TM[1].score) startShootout();
              else matchOver();
            }
            break;
          case PH_SO_READY:
            for (let i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(PL[i]); }
            if (--M.t <= 0) soSetup();
            break;
          case PH_SO_FLY: {
            M.t++;
            const dk = PL[M.so.keeper];
            for (let i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(PL[i]); }
            ballStep();
            if (M.phase === PH_SO_FLY && keeperHands(dk)) soResult(false, "SAVED");
            if (M.phase === PH_SO_FLY && (M.t > 150 || (M.t > 30 && B.vx === 0 && B.vy === 0 && B.z === 0))) soResult(false, "MISSED");
            break;
          }
          case PH_SO_SHOW:
            for (let i = 0; i < 12; i++) { PL[i].wx = 0; PL[i].wy = 0; stepPlayer(PL[i]); }
            ballStep();
            if (--M.t <= 0) {
              if (M.so.winner >= 0) matchOver();
              else { M.so.turn ^= 1; soSetup(); }
            }
            break;
        }
        decayFx();
        tint();
        camera(false);
        if (S.mode === MODE_MATCH) api.setStatus(TEAMS[TM[0].ti].short + " " + TM[0].score + " - " + TM[1].score + " " + TEAMS[TM[1].ti].short);
        let off = true;
        const sx = (B.x >> 8) + ((B.y >> 8) >> 2) - M.camX, sy = (B.y >> 8) - (B.z >> 8) - M.camY;
        if (sx >= 0 && sx < W && sy >= 0 && sy < VIEW_H) off = false;
        if (off && M.phase === PH_PLAY) STATS.offScreen++;
      }
      function decayFx() {
        for (let i = 0; i < DUST.length; i++) if (DUST[i].alive && --DUST[i].t <= 0) DUST[i].alive = false;
        for (let i = 0; i < TRAIL.length; i++) if (TRAIL[i].alive && --TRAIL[i].t <= 0) TRAIL[i].alive = false;
        for (let i = 0; i < POPS.length; i++) if (POPS[i].alive) { if ((S.tick & 1) === 0) POPS[i].y--; if (--POPS[i].t <= 0) POPS[i].alive = false; }
        if (M.bannerT > 0) M.bannerT--;
      }

      /* =================================================================
         SEASON
         Seven rounds of the round robin; the other fixtures of a round are simulated
         from team ratings with their own generator, so the match generator never moves.
         The top four go to the appeals.
         ================================================================= */
      const ROWS = [];
      for (let i = 0; i < 8; i++) ROWS.push(new Int32Array(8));
      const ORDER8 = new Uint8Array(8), ORDERP = new Uint8Array(8), PRES = new Int16Array(28), QR = new Int32Array(2);
      function fixtureSeed(f) { return hash2(SEA.seed | 0, f + 1, 0x5EA5) >>> 0; }
      function table() { leagueTable(SEASON.fixtures, SEA.res, ROWS, SEASON.win, SEASON.draw, SEASON.loss); return tableSort(ROWS, ORDER8); }
      /* where we stood before the round just played */
      function prevPosition() {
        for (let f = 0; f < 28; f++) PRES[f] = SEA.res[f];
        for (let k = 0; k < 4; k++) PRES[SEA.lastRound * 4 + k] = -1;
        leagueTable(SEASON.fixtures, PRES, ROWS, SEASON.win, SEASON.draw, SEASON.loss);
        tableSort(ROWS, ORDERP);
        for (let i = 0; i < 8; i++) if (ORDERP[i] === 0) return i;
        return 7;
      }
      function positionOf(team) { table(); for (let i = 0; i < 8; i++) if (ORDER8[i] === team) return i; return 7; }
      function newSeason() {
        SEA.on = true; SEA.late = false; SEA.round = 0; SEA.cup = 0; SEA.cupOpp = -1; SEA.otherSemi = -1; SEA.res.fill(-1); SEA.sc.fill(0);
        SEA.seed = (hash2(S.seed, S.tick, 0x51A7) | 1) >>> 0; SEA.champion = false; SEA.finish = 0; SEA.lastRound = -1; SEA.out = false; SEA.lostTie = false;
        SAVE[SV_SEASONS] = mn(255, SAVE[SV_SEASONS] + 1);
        saveSeason();
      }
      /* the fixture Hocus plays next, as [home, away, venue, weather, kind, label] */
      const NEXT = { home: 0, away: 1, venue: 0, weather: 0, kind: K_LEAGUE, label: "", fixture: -1 };
      function nextTie() {
        if (SEA.cup === 0) {
          const f = SEA.round * 4, h = SEASON.fixtures[f * 2], a = SEASON.fixtures[f * 2 + 1];
          NEXT.home = h; NEXT.away = a; NEXT.venue = TEAMS[h].venue; NEXT.weather = VENUES[NEXT.venue].weather; NEXT.kind = K_LEAGUE; NEXT.fixture = f;
          NEXT.label = "LEAGUE, ROUND " + (SEA.round + 1) + " OF 7";
        } else {
          const opp = SEA.cup === 3 ? SEASON.finalist : SEA.cupOpp;
          NEXT.kind = K_CUP; NEXT.fixture = -1;
          NEXT.label = SEASON.appeals[SEA.cup - 1];
          if (SEA.cup === 3) { NEXT.home = opp; NEXT.away = 0; NEXT.venue = TEAMS[opp].venue; }
          else {
            const usHigher = positionOf(0) < positionOf(opp);
            NEXT.home = usHigher ? 0 : opp; NEXT.away = usHigher ? opp : 0; NEXT.venue = TEAMS[NEXT.home].venue;
          }
          NEXT.weather = VENUES[NEXT.venue].weather;
        }
        return NEXT;
      }
      function oppOf(n) { return n.home === 0 ? n.away : n.home; }
      function playTie() {
        const n = nextTie();
        M.fixture = n.fixture; M.cupStage = SEA.cup;
        startMatch(n.home, n.away, n.venue, n.weather, hash2(SEA.seed | 0, (SEA.round << 4) + SEA.cup + (SEA.late ? 99 : 0), 77) >>> 0, n.kind);
      }
      /* the rest of a league round, played on paper */
      function simulateRound(r) {
        for (let i = 1; i < 4; i++) {
          const f = r * 4 + i, h = SEASON.fixtures[f * 2], a = SEASON.fixtures[f * 2 + 1];
          quickResult(fixtureSeed(f), TEAMS[h].rating + 1, TEAMS[a].rating, QR);
          SEA.res[f] = (mn(QR[0], 15) << 4) | mn(QR[1], 15);
        }
      }
      function quickTie(a, b, salt) {
        quickResult(fixtureSeed(100 + salt), TEAMS[a].rating, TEAMS[b].rating, QR);
        if (QR[0] !== QR[1]) return QR[0] > QR[1] ? a : b;
        return (hash2(SEA.seed | 0, salt, 9) & 1) ? a : b;
      }
      /* what the result means for the season */
      function matchOver() {
        S.mode = MODE_RESULT; S.hold = 40; play(SFX.confirm);
        api.setStatus("Full time");
        const ours = TM[0].score, theirs = TM[1].score;
        let won = ours > theirs;
        if (M.so.on && M.so.winner >= 0) won = M.so.winner === 0;
        if (M.kind === K_LEAGUE && SEA.on) {
          const homeGoals = M.home === 0 ? ours : theirs, awayGoals = M.home === 0 ? theirs : ours;
          SEA.res[M.fixture] = (mn(homeGoals, 15) << 4) | mn(awayGoals, 15);
          simulateRound(SEA.round);
          SEA.lastRound = SEA.round;
          SEA.round++;
          if (SEA.round >= 7) {
            const pos = positionOf(0);
            SEA.finish = pos + 1;
            if (!SAVE[SV_BEST] || SEA.finish < SAVE[SV_BEST]) SAVE[SV_BEST] = SEA.finish;
            if (pos < 4) { SEA.cup = 1; SEA.cupOpp = ORDER8[3 - pos]; const others = []; for (let i = 0; i < 4; i++) if (ORDER8[i] !== 0 && ORDER8[i] !== SEA.cupOpp) others.push(ORDER8[i]); SEA.otherSemi = quickTie(others[0], others[1], 1); }
            else SEA.on = false;
          }
          saveSeason();
        } else if (M.kind === K_CUP && SEA.on) {
          if (won) {
            if (SEA.cup === 1) { SEA.cup = 2; SEA.cupOpp = SEA.otherSemi; }
            else if (SEA.cup === 2) { SEA.cup = 3; SEA.cupOpp = SEASON.finalist; }
            else { SEA.cup = 4; SEA.champion = true; SEA.on = false; SAVE[SV_TROPHIES] = mn(255, SAVE[SV_TROPHIES] + 1); }
            if (SEA.cup > SAVE[SV_BESTCUP]) SAVE[SV_BESTCUP] = SEA.cup;
          } else if (!SEA.late) SEA.lostTie = true;
          else { SEA.on = false; SEA.lostTie = false; SEA.out = true; }
          saveSeason();
        }
      }
      /* where the result screen leads */
      function afterResult() {
        if (M.kind === K_DEMO) { toTitle(); return; }
        if (M.kind === K_LEAGUE) { S.mode = MODE_TABLE; S.hold = 30; api.setStatus("League table"); return; }
        if (M.kind === K_CUP) {
          if (SEA.champion) { S.mode = MODE_END; S.hold = 60; api.setStatus("Supreme Court: appeal allowed"); return; }
          if (SEA.lostTie || SEA.out) { S.mode = MODE_END; S.hold = 40; api.setStatus(SEA.lostTie ? "Late appeal?" : "Season over"); return; }
          S.mode = MODE_BRACKET; S.hold = 30; api.setStatus("The appeals"); return;
        }
        openMenu();
      }

      /* =================================================================
         SCREENS
         ================================================================= */
      function toTitle() { S.mode = MODE_TITLE; S.idle = 0; S.hold = 20; api.setStatus(TITLE); }
      const MENU_ROWS = [];
      function menuRows() {
        MENU_ROWS.length = 0;
        if (SEA.on) MENU_ROWS.push(0);
        MENU_ROWS.push(1, 2, 3, 4);
        return MENU_ROWS;
      }
      function openMenu() { S.mode = MODE_MENU; S.row = 0; S.hold = 12; menuRows(); api.setStatus(TITLE); }
      function updateMenu() {
        const take = con.input.take, rows = menuRows();
        if (take("up")) { S.row = (S.row + rows.length - 1) % rows.length; play(SFX.move); }
        if (take("down")) { S.row = (S.row + 1) % rows.length; play(SFX.move); }
        const item = rows[S.row];
        if (item === 4 && (take("left") || take("right"))) { S.halfLen = (S.halfLen + 1) % 3; saveOptions(); play(SFX.move); }
        if (take("b")) { toTitle(); play(SFX.back); return; }
        if (!((take("start") || take("a")) && S.hold <= 0)) return;
        play(SFX.confirm);
        if (item === 0) openSeasonStep();
        else if (item === 1) { newSeason(); openLineup(); }
        else if (item === 2) { S.penMode = false; openFriendly(); }
        else if (item === 3) { S.penMode = true; openFriendly(); }
        else { S.halfLen = (S.halfLen + 1) % 3; saveOptions(); }
      }
      /* back into a season where it was left */
      function openSeasonStep() {
        if (SEA.lostTie) { S.mode = MODE_END; S.hold = 20; return; }
        if (SEA.cup > 0) { S.mode = MODE_BRACKET; S.hold = 20; return; }
        if (SEA.round > 0) { S.mode = MODE_TABLE; S.hold = 20; return; }
        openLineup();
      }
      function openLineup() { S.mode = MODE_LINEUP; S.row = 0; S.hold = 12; api.setStatus("Lineup"); }
      function updateLineup() {
        const take = con.input.take;
        if (take("up")) { S.row = (S.row + 5) % 6; play(SFX.move); }
        if (take("down")) { S.row = (S.row + 1) % 6; play(SFX.move); }
        const l = take("left"), r = take("right");
        if ((l || r) && S.row !== CAPTAIN_SLOT) {
          /* the next man not already picked */
          let n = S.lineup[S.row];
          for (let k = 0; k < 12; k++) {
            n = (n + (r ? 1 : 11)) % 12;
            let used = false;
            for (let i = 0; i < 6; i++) if (i !== S.row && S.lineup[i] === n) used = true;
            if (!used) break;
          }
          S.lineup[S.row] = n;
          saveSeason();
          play(SFX.move);
        }
        if (take("b")) { openMenu(); play(SFX.back); return; }
        if (((take("start") || take("a")) && S.hold <= 0) || (S.auto && S.hold <= 0)) { S.fixtureNext = true; openFixture(); play(SFX.confirm); }
      }
      const FR_ROWS = 5;
      function friendlyVenue() { return S.venue < 0 ? TEAMS[S.opp].venue : S.venue; }
      function friendlyWeather() { return S.weather < 0 ? VENUES[friendlyVenue()].weather : S.weather; }
      function openFriendly() { S.mode = MODE_FRIENDLY; S.row = 0; S.hold = 10; S.fixtureNext = false; api.setStatus(S.penMode ? "Penalties" : "Friendly"); }
      function openFixture() { S.mode = MODE_FIXTURE; S.hold = 20; api.setStatus(S.fixtureNext ? nextTie().label : (S.penMode ? "Penalties v " : "Friendly v ") + TEAMS[S.opp].name); }
      function kickOff() {
        if (S.fixtureNext) { playTie(); return; }
        if (S.penMode) { startMatch(0, S.opp, friendlyVenue(), friendlyWeather(), S.seed + S.tick, K_PENALTIES); startShootout(); return; }
        startMatch(0, S.opp, friendlyVenue(), friendlyWeather(), S.seed + S.tick, K_FRIENDLY);
      }
      function updateFriendly() {
        const take = con.input.take;
        if (take("up")) { S.row = (S.row + FR_ROWS - 1) % FR_ROWS; play(SFX.move); }
        if (take("down")) { S.row = (S.row + 1) % FR_ROWS; play(SFX.move); }
        const l = take("left"), r = take("right");
        if (l || r) {
          const d = r ? 1 : -1;
          if (S.row === 0) { S.opp += d; if (S.opp < 1) S.opp = TEAMS.length - 1; if (S.opp >= TEAMS.length) S.opp = 1; }
          else if (S.row === 1) { S.venue += d; if (S.venue < -1) S.venue = VENUES.length - 1; if (S.venue >= VENUES.length) S.venue = -1; }
          else if (S.row === 2) { S.weather += d; if (S.weather < -1) S.weather = WEATHERS.length - 1; if (S.weather >= WEATHERS.length) S.weather = -1; }
          else if (S.row === 3) { S.halfLen = (S.halfLen + 3 + d) % 3; saveOptions(); }
          play(SFX.move);
        }
        if (take("b")) { openMenu(); play(SFX.back); return; }
        if ((take("start") || take("a")) && S.hold <= 0) { openFixture(); play(SFX.confirm); }
      }
      function updateTable() {
        const take = con.input.take;
        if (!(((take("start") || take("a")) && S.hold <= 0) || (S.auto && S.hold <= 0))) { if (take("b")) openMenu(); return; }
        play(SFX.confirm);
        if (SEA.cup > 0) { S.mode = MODE_BRACKET; S.hold = 30; return; }
        if (!SEA.on) { S.mode = MODE_END; S.hold = 40; return; }
        openLineup();
      }
      function updateBracket() {
        const take = con.input.take;
        if (!(((take("start") || take("a")) && S.hold <= 0) || (S.auto && S.hold <= 0))) { if (take("b")) openMenu(); return; }
        play(SFX.confirm);
        if (SEA.on && SEA.cup >= 1 && SEA.cup <= 3) openLineup();
        else { S.mode = MODE_END; S.hold = 40; }
      }
      function updateEnd() {
        const take = con.input.take;
        if (SEA.lostTie) {
          if ((take("start") || take("a") || (S.auto && S.hold <= 0)) && S.hold <= 0) { SEA.lostTie = false; SEA.late = true; saveSeason(); play(SFX.confirm); openLineup(); return; }
          if (take("b") && S.hold <= 0) { SEA.lostTie = false; SEA.on = false; SEA.out = true; saveSeason(); play(SFX.back); return; }
          return;
        }
        if (((take("start") || take("a")) && S.hold <= 0) || (S.auto && S.hold <= 0 && !S.stayResult)) { SEA.out = false; SEA.champion = false; play(SFX.confirm); toTitle(); }
      }
      /* the title's attract match: AI on both sides until a button */
      function startDemo() {
        const opp = 1 + (hash2(S.tick, 3, 1) % 8);
        startMatch(0, opp, TEAMS[opp].venue, VENUES[TEAMS[opp].venue].weather, S.tick * 7919, K_DEMO);
        M.halfTicks = 1800; M.monthTicks = 300;
      }

      /* =================================================================
         UPDATE
         ================================================================= */
      function anyButton(take) { return take("start") || take("a") || take("b") || take("c"); }
      function update() {
        S.tick++;
        if (S.hold > 0) S.hold--;
        const take = con.input.take;
        if (S.mode === MODE_MATCH) {
          if (M.kind === K_DEMO) {
            if (anyButton(take)) { toTitle(); snd.tick(); return; }
            if (M.phase === PH_FULL || (M.half === 1 && M.clock > 1200)) { toTitle(); snd.tick(); return; }
          } else if (take("start")) {
            S.paused = !S.paused;
            if (S.paused) snd.musicPause(); else snd.musicResume();
          }
          if (S.paused) { snd.tick(); return; }
          if (M.kind !== K_DEMO && take("select")) { const t = TM[0]; t.tactic = (t.tactic + 1) % 3; pop(160, -1, TACTIC_NAME[t.tactic], PAL.mint); play(SFX.move); }
          updateMatch();
          wantMusic(M.kind === K_DEMO ? MS_TITLE : (M.final ? MS_FINAL : MS_MATCH));
        } else if (S.mode === MODE_TITLE) {
          S.idle++;
          wantMusic(MS_TITLE);
          if ((take("start") || take("a")) && S.hold <= 0) { openMenu(); play(SFX.confirm); }
          else if (S.auto && S.idle > 30) openMenu();
          else if (S.idle > 900 && !S.auto) { S.idle = 0; startDemo(); }
        } else if (S.mode === MODE_MENU) {
          wantMusic(MS_TITLE);
          if (S.auto && S.hold <= 0) {
            /* the measuring bot plays the season if there is one, a friendly otherwise */
            if (S.autoSeason) { if (SEA.on) openSeasonStep(); else { newSeason(); openLineup(); } }
            else { S.penMode = false; openFriendly(); }
          } else updateMenu();
        } else if (S.mode === MODE_LINEUP) {
          wantMusic(MS_TITLE);
          updateLineup();
        } else if (S.mode === MODE_FRIENDLY) {
          wantMusic(MS_TITLE);
          updateFriendly();
          if (S.auto && S.hold <= 0) openFixture();
        } else if (S.mode === MODE_FIXTURE) {
          if (take("b")) { if (S.fixtureNext) openLineup(); else openFriendly(); play(SFX.back); }
          else if (((take("start") || take("a")) && S.hold <= 0) || (S.auto && S.hold <= 0)) { kickOff(); play(SFX.whistle); }
        } else if (S.mode === MODE_RESULT) {
          wantMusic(MS_TITLE);
          if (((take("start") || take("a")) && S.hold <= 0) || (S.auto && S.hold <= 0 && !S.stayResult)) { play(SFX.confirm); afterResult(); }
        } else if (S.mode === MODE_TABLE) { wantMusic(MS_TITLE); updateTable(); }
        else if (S.mode === MODE_BRACKET) { wantMusic(MS_TITLE); updateBracket(); }
        else if (S.mode === MODE_END) { wantMusic(MS_TITLE); updateEnd(); }
        snd.tick();
      }

      /* =================================================================
         DRAW
         ================================================================= */
      function screenX(x, y) { return (x >> 8) + ((y >> 8) >> 2) - M.camX; }
      function screenY(y, z) { return HUD_H + (y >> 8) - (z >> 8) - M.camY; }
      function drawShadows() {
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          if (p.off && p.state === ST_OFF) continue;
          const sx = screenX(p.x, p.y), sy = screenY(p.y, 0);
          if (sx < -20 || sx > W + 20) continue;
          const wide = p.state === ST_SLIDE || p.state === ST_LIE || p.state === ST_DIVE || (p.state === ST_KNOCK && p.z < 6 * ONE);
          const s = wide ? SPR.flatShadow : SPR.shadow;
          gfx.blit(s[(sx + sy) & 1], sx, sy, false, null);
        }
        if (B.owner < 0 || B.z > 0) {
          const sx = screenX(B.x, B.y), sy = screenY(B.y, 0);
          gfx.blit(SPR.ballShadow[(sx + sy) & 1], sx, sy, false, null);
        }
      }
      function drawPlayer(p) {
        const sx = screenX(p.x, p.y), sy = screenY(p.y, p.z);
        if (sx < -24 || sx > W + 24 || sy < -8 || sy > H + 40) return;
        const flip = p.face < 0;
        const map = (p.flash > 0 && (S.tick & 2)) ? FLASH : KIT[p.i];
        let wide = -1, f = F_STAND;
        switch (p.state) {
          case ST_NORMAL: {
            const moving = fx.abs(p.vx) + fx.abs(p.vy) > 64;
            if (moving) f = F_RUN + ((p.anim >> 10) & 3);
            else if (p.pos === POS_GK && uOf(TM[p.team], B.x) < 300) f = F_GKREADY;
            else if (p.captain && p.sta <= STA_SLUMP && p.sta <= 0) f = F_SLUMP;
            break;
          }
          case ST_KICK: f = p.airKick ? F_VOLLEY : (p.st > KICK_T - 3 ? F_KICK0 : F_KICK1); break;
          case ST_JUMP: f = p.airKick ? F_VOLLEY : (B.owner < 0 && fx.abs(B.x - p.x) < 12 * ONE && B.z > p.z + 10 * ONE ? F_HEADER : F_JUMP); break;
          case ST_SLIDE: wide = WF_SLIDE; break;
          case ST_CHARGE: f = F_CHARGE; break;
          case ST_KNOCK: wide = WF_KNOCK; break;
          case ST_LIE: wide = WF_FLAT; break;
          case ST_ZAP: wide = (S.tick & 4) ? WF_KNOCK : -1; f = F_JUMP; break;
          case ST_GETUP: f = F_GETUP; break;
          case ST_DIVE: wide = WF_DIVE; break;
          case ST_HOLD: f = F_GKHOLD; break;
          case ST_THROW: f = F_THROW; break;
          case ST_CELEB: f = ((p.st >> 3) & 1) ? F_CELEB0 : F_CELEB1; break;
          case ST_OFF: f = F_GETUP; break;
        }
        if (wide >= 0) {
          let wflip = flip;
          if (p.state === ST_DIVE) wflip = p.vy !== 0 ? (TM[p.team].dir < 0) : flip;
          gfx.blit(WIDE[wide], sx, sy, wflip, map);
          return;
        }
        const b = BODY[f];
        gfx.blit(b, sx, sy, flip, map);
        const v = b.hv >= 0 ? b.hv : p.view;
        const hs = HEADS[p.head][v];
        const dx = b.nx - b.ax;
        gfx.blit(hs, sx + (flip ? -dx : dx), sy + (b.ny - b.ay), flip && v === 0, map);
      }
      function drawBall() {
        if (B.shot >= 0 && (B.flags & SF.G) && ((S.tick >> 3) & 1)) return;
        const sx = screenX(B.x, B.y), sy = screenY(B.y, B.z);
        const big = B.shot >= 0 && (B.flags & SF.B);
        if (big) gfx.blit(SPR.bigball[(B.spin >> 11) & 1], sx, sy, false, null);
        else gfx.blit(SPR.ball[(B.spin >> 10) & 3], sx, sy, false, null);
        if (B.shot >= 0 && (B.flags & SF.S)) {
          const g = SHOTS.ghosts[B.shot], w = SHST[17];
          for (let i = 1; i <= g; i++) {
            const gy = B.y - w * (i === 1 ? 2 : 1);
            gfx.blit(SPR.ball[(B.spin >> 10) & 3], screenX(B.x, gy), screenY(gy, B.z), false, null);
          }
        }
      }
      function drawEntities() {
        let n = 0;
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          ORDER[n] = i; SKEY[n] = ((p.y >> 8) << 2) + 1; n++;
        }
        ORDER[n] = 12; SKEY[n] = ((B.y >> 8) << 2) + 2; n++;
        ORDER[n] = 13; SKEY[n] = (GOAL_Y1 << 2) + 3; n++;
        ORDER[n] = 14; SKEY[n] = (GOAL_Y1 << 2) + 3; n++;
        for (let i = 1; i < n; i++) {
          const o = ORDER[i], k = SKEY[i];
          let j = i - 1;
          while (j >= 0 && SKEY[j] > k) { ORDER[j + 1] = ORDER[j]; SKEY[j + 1] = SKEY[j]; j--; }
          ORDER[j + 1] = o; SKEY[j + 1] = k;
        }
        for (let i = 0; i < n; i++) {
          const o = ORDER[i];
          if (o < 12) drawPlayer(PL[o]);
          else if (o === 12) drawBall();
          else {
            const g = GOALF[o - 13];
            gfx.blit(g, g.line + (GOAL_Y1 >> 2) - M.camX, HUD_H + GOAL_Y1 - M.camY, false, null);
          }
        }
      }
      function drawFx() {
        for (let i = 0; i < TRAIL.length; i++) {
          const d = TRAIL[i];
          if (!d.alive) continue;
          const sx = screenX(d.x, d.y), sy = screenY(d.y, d.z) - 3;
          const c = d.kind === 1 ? (d.t > 8 ? FXC.fireHi : FXC.fire) : (d.kind === 2 ? (d.t > 8 ? FXC.iceHi : FXC.ice) : (d.kind === 3 ? FXC.spark : FXC.ghost));
          const s = d.t > 8 ? 3 : 2;
          gfx.rect(sx - 1, sy - 1, s, s, c);
        }
        for (let i = 0; i < DUST.length; i++) {
          const d = DUST[i];
          if (!d.alive) continue;
          const spr = d.kind === 1 ? SPR.splash : SPR.dust;
          gfx.blit(spr[d.t > 12 ? 0 : (d.t > 6 ? 1 : 2)], screenX(d.x, d.y), screenY(d.y, 0), false, null);
        }
      }
      function drawWeather() {
        const we = M.wea;
        if (we.rain) {
          const lean = M.windStr > 0 ? sgn(fx.cos(M.windAng)) : 0;
          for (let i = 0; i < we.rain; i++) {
            const h = hash2(i, 77, 3);
            const x = (h + S.tick * (3 + (h & 1)) * lean + i * 7) % (W + 16);
            const y = HUD_H + ((h >>> 9) + S.tick * 7) % VIEW_H;
            gfx.vline(x - 8, y, 4, FXC.rain);
            if (lean) gfx.pixel(x - 8 - lean, y + 4, FXC.rain);
          }
        }
        if (we.snow) {
          const drift = M.windStr > 0 ? sgn(fx.cos(M.windAng)) * M.windStr : 0;
          for (let i = 0; i < we.snow; i++) {
            const h = hash2(i, 91, 5);
            const x = ((h & 1023) + S.tick * drift + (fx.sin((S.tick + i * 23) & 255) >> 6)) % (W + 8);
            const y = HUD_H + ((h >>> 10) + S.tick * (1 + (h & 1))) % VIEW_H;
            gfx.rect(x < 0 ? x + W : x, y, 2, 2, FXC.snow);
          }
        }
        if (M.flashT > 3) {
          const bx = (hash2(STATS.bolts, 5, 9) % 240) + 40;
          let x = bx;
          for (let y = HUD_H; y < HUD_H + 140; y += 6) { const nx = x + ((hash2(y, STATS.bolts, 1) & 7) - 3); gfx.rect(mn(x, nx), y, fx.abs(nx - x) + 2, 6, FXC.bolt); x = nx; }
        }
      }
      function drawCursor() {
        const p = captainOf();
        if (p.off) return;
        const sx = screenX(p.x, p.y), sy = screenY(p.y, p.z) - 28;
        if (sx >= 4 && sx < W - 4 && sy >= HUD_H + 2 && sy < H) gfx.blit(SPR.cursor[0], sx, sy, false, null);
        else {
          const ex = clamp(sx, 6, W - 7), ey = clamp(sy, HUD_H + 6, H - 8);
          gfx.rect(ex - 3, ey - 3, 7, 7, PAL.amber); gfx.frame(ex - 3, ey - 3, 7, 7, PAL.ink);
        }
      }
      function drawPops() {
        for (let i = 0; i < POPS.length; i++) {
          const p = POPS[i];
          if (!p.alive) continue;
          let x, y;
          if (p.y < 0) { x = p.x; y = HUD_H + 4 + (POP_T - p.t >> 2); }
          else { x = p.x + (p.y >> 2) - M.camX; y = HUD_H + p.y - M.camY - 30; }
          const w = gfx.textW(p.text, 1);
          x = clamp(x - (w >> 1), 2, W - w - 2);
          gfx.text(p.text, x + 1, y + 1, PAL.ink, 1);
          gfx.text(p.text, x, y, p.col, 1);
        }
      }
      function drawBanner() {
        if (M.bannerT <= 0 || !M.banner) return;
        if (M.strip) {
          const txt = M.sub ? M.sub + ": " + M.banner : M.banner, tw = gfx.textW(txt, 1);
          gfx.rect(160 - (tw >> 1) - 6, HUD_H + 2, tw + 12, 11, PAL.panel);
          gfx.frame(160 - (tw >> 1) - 6, HUD_H + 2, tw + 12, 11, M.bannerCol);
          gfx.text(txt, 160 - (tw >> 1), HUD_H + 4, M.bannerCol, 1);
          return;
        }
        const w = gfx.textW(M.banner, 2);
        const y = 64;
        gfx.rect(0, y - 6, W, M.sub ? 34 : 26, PAL.panel);
        gfx.hline(0, y - 6, W, M.bannerCol); gfx.hline(0, y + (M.sub ? 27 : 19), W, M.bannerCol);
        gfx.text(M.banner, 160 - (w >> 1) + 1, y + 1, PAL.ink, 2);
        gfx.text(M.banner, 160 - (w >> 1), y, M.bannerCol, 2);
        if (M.sub) gfx.textC(M.sub, 160, y + 17, PAL.white, 1);
      }
      function shirtOf(side) { return A.kitBase + TM[side].ti * 12 + TM[side].kitSide * 6 + 1; }
      function drawHud() {
        gfx.rect(0, 0, W, HUD_H, PAL.panel);
        gfx.hline(0, HUD_H - 1, W, PAL.ink);
        for (let side = 0; side < 2; side++) {
          const t = TM[side], right = side === 1;
          const sw = right ? W - 7 : 3;
          gfx.rect(sw, 3, 4, 13, shirtOf(side)); gfx.frame(sw - 1, 2, 6, 15, PAL.ink);
          const name = TEAMS[t.ti].short;
          if (right) gfx.textR(name, W - 10, 3, PAL.white, 1); else gfx.text(name, 10, 3, PAL.white, 1);
          for (let i = 0; i < SEASON.threshold; i++) {
            const px = right ? W - 16 - i * 6 : 10 + i * 6;
            gfx.blit(SPR.pip[i < t.points ? 1 : 0], px, 12, false, null);
          }
          const sc = "" + t.score;
          if (right) gfx.textR(sc, W - 38, 3, PAL.amber, 2); else gfx.text(sc, 38, 3, PAL.amber, 2);
          for (let i = 0; i < t.allow; i++) {
            const px = right ? W - 66 - i * 7 : 58 + i * 7;
            gfx.blit(SPR.pip[2], px, 3, false, null);
          }
          if (side === 0) {
            const c = captainOf(), w = clamp(fx.div(mx(c.sta, 0) * 32, c.staMax) >> 8, 0, 32);
            gfx.rect(58, 13, 32, 3, PAL.greyD); gfx.rect(58, 13, w, 3, c.sta < 40 ? FXC.stamLo : FXC.stam);
          }
        }
        if (M.so.on) {
          gfx.textC("PENALTIES " + M.so.goals[0] + "-" + M.so.goals[1], 160, 3, PAL.amber, 1);
          for (let side = 0; side < 2; side++) {
            const n = mx(5, mx(M.so.kicks[0], M.so.kicks[1]));
            for (let k = 0; k < n && k < 10; k++) {
              const m = M.so.marks[side * 32 + k];
              const x = side === 0 ? 156 - (k + 1) * 6 : 164 + k * 6;
              gfx.rect(x, 12, 5, 4, m === 1 ? PAL.mint : (m === 2 ? PAL.red : PAL.greyD));
            }
          }
          return;
        }
        const mi = M.half * 6 + M.month;
        gfx.textC((M.half ? "H2 " : "H1 ") + SEASON.months[mi], 160, 3, PAL.white, 1);
        for (let i = 0; i < 12; i++) {
          const x = 124 + i * 6 + (i >= 6 ? 1 : 0);
          const col = i < mi ? PAL.mint : (i === mi ? ((S.tick & 16) ? PAL.amber : PAL.mint) : PAL.greyD);
          gfx.rect(x, 12, 5, 4, col);
        }
        if (M.windStr > 0) {
          const ax = 160 + (fx.cos(M.windAng) * M.windStr * (M.gustOn ? 2 : 1) >> 7), ay = 18;
          gfx.hline(mn(160, ax), ay, fx.abs(ax - 160) + 1, PAL.blue);
        }
      }
      function drawMinimap() {
        const x0 = W - 62, y0 = H - 22, w = 58, h = 20;
        gfx.rect(x0 - 1, y0 - 1, w + 2, h + 2, PAL.ink);
        gfx.rect(x0, y0, w, h, SC.ground0);
        gfx.frame(x0, y0, w, h, SC.line);
        gfx.vline(x0 + (w >> 1), y0, h, SC.line);
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          if (p.off) continue;
          const px = x0 + 1 + (((p.x >> 8) - LEFT_X) >> 4), py = y0 + 1 + (((p.y >> 8) - TOP_Y) >> 4);
          gfx.rect(clamp(px, x0, x0 + w - 2), clamp(py, y0, y0 + h - 2), 2, 2, p.captain ? PAL.amber : shirtOf(p.team));
        }
        const bx = x0 + 1 + (((B.x >> 8) - LEFT_X) >> 4), by = y0 + 1 + (((B.y >> 8) - TOP_Y) >> 4);
        gfx.pixel(clamp(bx, x0, x0 + w - 1), clamp(by, y0, y0 + h - 1), PAL.white);
      }
      function prompt(txt, up) {
        const w = gfx.textW(txt, 1), y = H - 37 - (up | 0);
        gfx.rect(160 - (w >> 1) - 4, y, w + 8, 12, PAL.panel);
        gfx.text(txt, 160 - (w >> 1), y + 3, PAL.amber, 1);
      }
      function drawMatch() {
        const cx = M.camX, cy = M.camY;
        if (M.shake > 0) {
          const a = M.shake >> 2, s = (M.shake & 1) ? 1 : -1;
          M.camX = clamp(cx + s * a, 0, CAM_MAX_X); M.camY = clamp(cy - s * (a >> 1), 0, CAM_MAX_Y);
        }
        gfx.clipOff();
        gfx.layer(PITCH, M.camX, M.camY, 0, HUD_H, W, VIEW_H);
        gfx.clip(0, HUD_H, W, VIEW_H);
        drawShadows();
        drawFx();
        drawEntities();
        drawWeather();
        drawCursor();
        drawPops();
        drawMinimap();
        if (M.phase === PH_PEN && !M.aiCap) {
          const k = PL[M.taker];
          if (TM[k.team].human) prompt("UP OR DOWN TO AIM, A TO SHOOT");
          else if (TM[k.team ^ 1].human) prompt("HOLD UP OR DOWN TO DIVE THAT WAY");
        }
        if (M.phase === PH_KICKOFF && PL[M.taker].human) {
          prompt("B TO KICK OFF");
          if (M.intro && M.half === 0 && M.clock === 0 && TM[0].score + TM[1].score === 0) {
            prompt("A SHOOT   B PASS   C JUMP", 14);
            prompt("HOLD A DIRECTION WITH B TO PASS THAT WAY", 28);
          }
        }
        if (M.teach > 0 && M.phase === PH_PLAY) {
          prompt("A SLIDES AT THE BALL, B CHARGES THE MAN", 14);
          prompt("HIT THE BALL OR IT IS A FOUL: THE CARD COUNTS", 0);
        }
        if (M.cardT > 0) {
          const cx0 = M.cardX + (M.cardY >> 2) - M.camX - 3, cy0 = HUD_H + M.cardY - M.camY - 44;
          gfx.rect(cx0 - 1, cy0 - 1, 8, 11, PAL.ink); gfx.rect(cx0, cy0, 6, 9, M.cardCol);
        }
        if (M.goalFlash > 0) {
          const g = M.goalFlash, col = (g & 4) ? PAL.white : PAL.gold;
          for (let k = 0; k < (g >> 3) + 1; k++) gfx.frame(k, HUD_H + k, W - 2 * k, H - HUD_H - 2 * k, col);
        }
        if (M.phase === PH_SET && PL[M.taker].human && M.restart !== R_GOALKICK) prompt(M.restart === R_THROW ? "B TO THROW IT IN" : (M.restart === R_CORNER ? "UP OR DOWN AIMS  B CROSSES" : (goalDist(PL[M.taker]) < FK_RANGE ? "UP OR DOWN BENDS IT  B SHOOTS" : "B TO PLAY IT")));
        gfx.clipOff();
        drawBanner();
        drawHud();
        if (S.paused) {
          gfx.rect(96, 104, 128, 32, PAL.panel); gfx.frame(96, 104, 128, 32, PAL.mint);
          gfx.textC("PAUSED", 160, 110, PAL.white, 2);
        }
        if (M.kind === K_DEMO && ((S.tick >> 5) & 1)) gfx.textC("DEMO  PRESS START", 160, H - 34, PAL.white, 1);
        if (S.over) drawDev();
        M.camX = cx; M.camY = cy;
      }
      function drawDev() {
        gfx.text("PH " + M.phase + " T " + M.t + " CLK " + M.clock + " OWN " + B.owner + " PT " + B.passTo + " SH " + B.shot, 2, 22, PAL.white, 1);
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          const sx = screenX(p.x, p.y), sy = screenY(p.y, p.z);
          if (sx > 0 && sx < W - 8 && sy > 30 && sy < H) gfx.text("" + p.role, sx - 2, sy + 2, PAL.amber, 1);
        }
      }
      /* the title: the lawn at Hurlingham under the name */
      let titlePainted = false;
      function drawTitle() {
        if (!titlePainted) { M.venue = 2; paintPitch(2, 0, 7); loadScenery(gfx, 2, 256, 256, 256); titlePainted = true; }
        const cx = 200 + (fx.sin((S.tick >> 2) & 255) >> 3);
        gfx.layer(PITCH, cx, 0, 0, 0, W, H);
        gfx.rect(0, 70, W, 74, PAL.panel);
        gfx.hline(0, 70, W, PAL.mint); gfx.hline(0, 143, W, PAL.mint);
        gfx.textC(TITLE, 162, 82, PAL.ink, 4);
        gfx.textC(TITLE, 160, 80, PAL.mint, 4);
        gfx.textC("HOCUS FC V THE SCHEMES", 160, 116, PAL.amber, 1);
        gfx.textC("CARTRIDGE 05", 160, 128, PAL.grey, 1);
        if ((S.tick >> 5) & 1) gfx.textC("PRESS START", 160, 186, PAL.white, 2);
        const run = (S.tick >> 3) & 3, x = ((S.tick * 2) % (W + 60)) - 30;
        kitRemap(KIT[0], 0, 0, -1, 0, 1);
        const b = BODY[F_RUN + run];
        gfx.blit(b, x, 168, false, KIT[0]);
        gfx.blit(HEADS[1][0], x + (b.nx - b.ax), 168 + (b.ny - b.ay), false, KIT[0]);
        gfx.blit(SPR.ball[(S.tick >> 2) & 3], x + 10, 168, false, null);
      }
      function row(y, label, value, on) {
        if (on) { gfx.rect(30, y - 4, 260, 16, PAL.panelHi); gfx.frame(30, y - 4, 260, 16, PAL.mint); }
        gfx.text(label, 40, y, on ? PAL.white : PAL.grey, 1);
        gfx.textR(value, 280, y, on ? PAL.amber : PAL.white, 1);
      }
      function drawFriendly() {
        gfx.clear(PAL.panel);
        gfx.textC(S.penMode ? "PENALTIES" : "FRIENDLY", 160, 24, PAL.mint, 2);
        gfx.textC(S.penMode ? "FIVE EACH, THEN SUDDEN DEATH." : "A PRACTICE MATCH. NO POINTS, NO TABLE.", 160, 46, PAL.grey, 1);
        const HALF_NAME = ["SHORT", "STANDARD", "LONG"];
        row(76, "OPPONENT", TEAMS[S.opp].name, S.row === 0);
        row(96, "VENUE", S.venue < 0 ? "HOME GROUND: " + VENUES[friendlyVenue()].name : VENUES[S.venue].name, S.row === 1);
        row(116, "WEATHER", S.weather < 0 ? "USUAL: " + WEATHERS[friendlyWeather()].key.toUpperCase() : WEATHERS[S.weather].key.toUpperCase(), S.row === 2);
        row(136, "HALVES", HALF_NAME[S.halfLen], S.row === 3);
        row(164, "", "KICK OFF", S.row === 4);
        gfx.textC("LEFT AND RIGHT CHANGE, START PLAYS, B GOES BACK", 160, 214, PAL.grey, 1);
      }
      function drawFixture() {
        gfx.clear(PAL.panel);
        let label, home, away, v, we;
        if (S.fixtureNext) { const n = nextTie(); label = n.label; home = n.home; away = n.away; v = n.venue; we = n.weather; }
        else { label = S.penMode ? "PENALTIES" : "FRIENDLY"; home = 0; away = S.opp; v = friendlyVenue(); we = friendlyWeather(); }
        gfx.textC(label, 160, 30, PAL.amber, 1);
        if (S.fixtureNext && SEA.late && SEA.cup > 0) gfx.textC("LATE APPEAL: THE TIE IS REHEARD", 160, 42, PAL.red, 1);
        gfx.textC(TEAMS[home].name, 160, 62, home === 0 ? PAL.mint : PAL.white, 2);
        gfx.textC("V", 160, 86, PAL.grey, 1);
        gfx.textC(TEAMS[away].name, 160, 100, away === 0 ? PAL.mint : PAL.white, 2);
        gfx.textC(VENUES[v].name, 160, 140, PAL.white, 1);
        gfx.textC(SURFACES[VENUES[v].surface].key.toUpperCase() + ", " + WEATHERS[we].key.toUpperCase(), 160, 154, PAL.grey, 1);
        if (S.fixtureNext && SEA.cup > 0) gfx.textC("A DRAW GOES TO PENALTIES", 160, 168, PAL.grey, 1);
        if ((S.tick >> 5) & 1) gfx.textC("PRESS START", 160, 196, PAL.white, 2);
      }
      function ordinal(n) { return n + (n === 1 ? "ST" : (n === 2 ? "ND" : (n === 3 ? "RD" : "TH"))); }
      function drawMenu() {
        gfx.clear(PAL.panel);
        gfx.textC(TITLE, 161, 21, PAL.ink, 3);
        gfx.textC(TITLE, 160, 20, PAL.mint, 3);
        const rows = menuRows(), HALF_NAME = ["SHORT", "STANDARD", "LONG"];
        for (let i = 0; i < rows.length; i++) {
          const it = rows[i], y = 64 + i * 22, on = S.row === i;
          let label, value = "";
          if (it === 0) { label = "CONTINUE SEASON"; value = SEA.lostTie ? "LATE APPEAL" : (SEA.cup > 0 ? SEASON.appeals[mn(SEA.cup, 3) - 1] : "ROUND " + (SEA.round + 1) + " OF 7"); }
          else if (it === 1) { label = "NEW SEASON"; value = SEA.on ? "STARTS OVER" : "SEVEN ROUNDS AND THE APPEALS"; }
          else if (it === 2) { label = "FRIENDLY"; value = "ANY SIDE, ANY GROUND"; }
          else if (it === 3) { label = "PENALTIES"; value = "A SHOOTOUT ON ITS OWN"; }
          else { label = "HALVES"; value = HALF_NAME[S.halfLen]; }
          row(y, label, value, on);
        }
        const best = SAVE[SV_BEST], cups = SAVE[SV_BESTCUP];
        gfx.textC("TROPHIES " + SAVE[SV_TROPHIES] + "   BEST FINISH " + (best ? ordinal(best) : "-") + "   BEST CUP RUN " + (cups ? SEASON.appeals[mn(cups, 3) - 1] : "-"), 160, 196, PAL.grey, 1);
        gfx.textC("START CHOOSES, B GOES BACK", 160, 214, PAL.greyD, 1);
      }
      function statBar(x, y, label, v) {
        gfx.text(label, x, y, PAL.grey, 1);
        gfx.rect(x + 22, y + 1, 45, 5, PAL.greyD);
        gfx.rect(x + 22, y + 1, v * 3, 5, v >= 12 ? PAL.mint : (v >= 9 ? PAL.green : PAL.amber));
      }
      function drawLineup() {
        gfx.clear(PAL.panel);
        const n = nextTie(), opp = oppOf(n);
        gfx.text("LINEUP", 8, 6, PAL.mint, 2);
        gfx.textR(n.label, 312, 6, PAL.amber, 1);
        gfx.textR("V " + TEAMS[opp].name + (n.home === 0 ? ", AT HOME" : ", AWAY"), 312, 16, PAL.white, 1);
        const squad = SQUADS[0];
        for (let i = 0; i < 6; i++) {
          const d = squad[S.lineup[i]], y = 36 + i * 18, on = S.row === i;
          if (on) { gfx.rect(6, y - 4, 188, 16, PAL.panelHi); gfx.frame(6, y - 4, 188, 16, PAL.mint); }
          gfx.text(SLOT_NAME[i], 12, y, PAL.grey, 1);
          gfx.text(d.name, 38, y, i === CAPTAIN_SLOT ? PAL.amber : PAL.white, 1);
          const nat = ["GK", "DEF", "MID", "FWD"][d.pos];
          if (nat !== SLOT_NAME[i]) gfx.textR("(" + nat + ")", 190, y, PAL.red, 1);
        }
        const d = squad[S.lineup[S.row]];
        gfx.frame(200, 32, 116, 106, PAL.greyD);
        gfx.text(d.tag, 206, 38, PAL.white, 1);
        statBar(206, 52, "SPD", d.spd); statBar(206, 62, "POW", d.pow); statBar(206, 72, "CTL", d.ctl);
        statBar(206, 82, "TKL", d.tkl); statBar(206, 92, "STA", d.sta); statBar(206, 102, "KPR", d.kpr);
        gfx.text("SUPER SHOT", 206, 116, PAL.grey, 1);
        gfx.text(SHOTS.names[d.shot], 206, 126, PAL.gold, 1);
        let bench = "";
        for (let k = 0; k < 12; k++) { let used = false; for (let i = 0; i < 6; i++) if (S.lineup[i] === k) used = true; if (!used) bench += (bench ? ", " : "") + squad[k].tag; }
        gfx.text("BENCH", 12, 150, PAL.grey, 1);
        gfx.text(bench, 12, 162, PAL.white, 1);
        if (S.row === CAPTAIN_SLOT) gfx.textC("THE CAPTAIN ALWAYS PLAYS UP FRONT", 160, 188, PAL.amber, 1);
        gfx.textC("UP, DOWN: A PLACE    LEFT, RIGHT: THE MAN", 160, 204, PAL.grey, 1);
        gfx.textC("START KICKS OFF, B FOR THE MENU", 160, 216, PAL.grey, 1);
      }
      function drawConfetti(n) {
        for (let i = 0; i < n; i++) {
          const h = hash2(i, 0, 0xC0F1);
          const x = (h >>> 4) % 320, sp = 1 + (h & 3), y = ((h >>> 12) % 240 + ((S.tick * sp) >> 1)) % 240;
          gfx.rect(x, y, 2, 3, CONFETTI[(h >>> 20) & 3]);
        }
      }
      /* the standing strip under the table: place, points and the move since last week */
      function drawStanding(order, prev) {
        let pos = 0;
        for (let i = 0; i < 8; i++) if (order[i] === 0) pos = i;
        const final = SEA.round >= 7, flash = S.hold > 0 && ((S.hold >> 2) & 1);
        let move, bg = PAL.panelHi, fg = PAL.white;
        if (final) {
          move = pos === 0 ? "CHAMPIONS" : (pos < 4 ? "TOP FOUR" : "SEASON OVER");
          if (pos === 0) { bg = PAL.gold; fg = PAL.ink; } else if (pos < 4) { bg = PAL.mint; fg = PAL.ink; } else { bg = PAL.greyD; }
        } else if (SEA.lastRound === 0) move = "OPENING WEEK";
        else if (pos < prev) { move = "UP " + (prev - pos); bg = PAL.mint; fg = PAL.ink; }
        else if (pos > prev) { move = "DOWN " + (pos - prev); bg = PAL.red; }
        else move = "NO CHANGE";
        gfx.rect(6, 178, 308, 18, flash ? PAL.white : bg);
        gfx.text(ordinal(pos + 1) + "  " + ROWS[0][7] + " PTS", 12, 182, fg, 2);
        gfx.textR(move, 308, 182, fg, 2);
      }
      function drawTable() {
        gfx.clear(PAL.panel);
        const prev = SEA.lastRound > 0 ? prevPosition() : -1;
        const order = table();
        if (SEA.round >= 7 && order[0] === 0 && ((S.tick >> 2) & 1)) drawConfetti(24);
        gfx.text("LEAGUE TABLE", 8, 6, PAL.mint, 2);
        gfx.textR(SEA.round >= 7 ? "FINAL TABLE" : "AFTER ROUND " + SEA.round + " OF 7", 312, 10, PAL.amber, 1);
        const y0 = 30;
        gfx.text("TEAM", 30, y0, PAL.grey, 1);
        const COLS = [166, 184, 202, 220, 244, 268, 300], HEAD = ["P", "W", "D", "L", "F", "A", "PTS"];
        for (let c = 0; c < 7; c++) gfx.textR(HEAD[c], COLS[c], y0, PAL.grey, 1);
        for (let i = 0; i < 8; i++) {
          const t = order[i], R = ROWS[t], y = y0 + 12 + i * 12;
          if (t === 0) gfx.rect(6, y - 2, 308, 11, PAL.panelHi);
          gfx.textR("" + (i + 1), 22, y, i < 4 ? PAL.mint : PAL.grey, 1);
          gfx.text(TEAMS[t].name, 30, y, t === 0 ? PAL.amber : PAL.white, 1);
          for (let c = 0; c < 7; c++) gfx.textR("" + R[c + 1 === 7 ? 7 : c + 1], COLS[c], y, c === 6 ? PAL.white : PAL.grey, 1);
          if (i === 3) gfx.hline(6, y + 10, 308, PAL.mint);
        }
        if (SEA.lastRound >= 0) {
          const r = SEA.lastRound;
          gfx.text("ROUND " + (r + 1), 8, 142, PAL.grey, 1);
          /* form guide: Hocus's last five league results, oldest first */
          const form = [];
          for (let f = 0; f < 28 && f <= r * 4 + 3; f++) {
            const res = SEA.res[f];
            if (res < 0 || (SEASON.fixtures[f * 2] !== 0 && SEASON.fixtures[f * 2 + 1] !== 0)) continue;
            const us = SEASON.fixtures[f * 2] === 0 ? (res >> 4) & 15 : res & 15, them = SEASON.fixtures[f * 2] === 0 ? res & 15 : (res >> 4) & 15;
            form.push(us > them ? 2 : (us === them ? 1 : 0));
          }
          const n = mn(form.length, 5);
          gfx.textR("FORM", 312 - n * 12 - 4, 142, PAL.grey, 1);
          for (let i = 0; i < n; i++) {
            const v = form[form.length - n + i];
            gfx.rect(312 - (n - i) * 12 + 2, 141, 10, 9, v === 2 ? PAL.mint : (v === 1 ? PAL.greyD : PAL.red));
            gfx.text(v === 2 ? "W" : (v === 1 ? "D" : "L"), 312 - (n - i) * 12 + 4, 142, PAL.ink, 1);
          }
          for (let i = 0; i < 4; i++) {
            const f = r * 4 + i, res = SEA.res[f];
            if (res < 0) continue;
            const h = SEASON.fixtures[f * 2], a = SEASON.fixtures[f * 2 + 1];
            const txt = TEAMS[h].short + " " + ((res >> 4) & 15) + "-" + (res & 15) + " " + TEAMS[a].short;
            gfx.text(txt, 8 + (i & 1) * 156, 153 + (i >> 1) * 11, (h === 0 || a === 0) ? PAL.amber : PAL.white, 1);
          }
        }
        if (SEA.lastRound >= 0) drawStanding(order, prev);
        let foot = "PRESS START FOR THE NEXT ROUND";
        if (SEA.round >= 7) foot = SEA.cup > 0 ? "TOP FOUR: ON TO THE APPEALS" : "OUTSIDE THE TOP FOUR: THE SEASON IS OVER";
        gfx.text("TOP FOUR: THE APPEALS", 8, 203, PAL.grey, 1);
        let top = -1;
        for (let k = 0; k < 12; k++) if (SEA.sc[k] > 0 && (top < 0 || SEA.sc[k] > SEA.sc[top])) top = k;
        if (top >= 0) gfx.textR("TOP SCORER " + SQUADS[0][top].tag + " " + SEA.sc[top], 312, 203, PAL.gold, 1);
        if ((S.tick >> 5) & 1) gfx.textC(foot, 160, 223, PAL.white, 1);
      }
      const CONFETTI = [PAL.gold, PAL.mint, PAL.red, PAL.white];
      function drawBracket() {
        gfx.clear(PAL.panel);
        const order = table();
        gfx.text("THE APPEALS", 8, 6, PAL.mint, 2);
        const us = 0, semiA = [order[0], order[3]], semiB = [order[1], order[2]];
        const ourSemi = (semiA[0] === us || semiA[1] === us) ? semiA : semiB, otherSemi = ourSemi === semiA ? semiB : semiA;
        const wonSemi = SEA.cup >= 2 || (SEA.cup === 2 && !SEA.out), wonFinal = SEA.cup >= 3, champion = SEA.cup >= 4;
        function line(y, a, b, winner, decided) {
          const ca = decided ? (winner === a ? PAL.mint : PAL.greyD) : (a === 0 ? PAL.amber : PAL.white);
          const cb = decided ? (winner === b ? PAL.mint : PAL.greyD) : (b === 0 ? PAL.amber : PAL.white);
          gfx.textR(TEAMS[a].name, 150, y, ca, 1); gfx.textC("V", 160, y, PAL.grey, 1); gfx.text(TEAMS[b].name, 170, y, cb, 1);
        }
        gfx.textC(SEASON.appeals[0], 160, 34, PAL.amber, 1);
        line(48, ourSemi[0], ourSemi[1], wonSemi ? us : (SEA.out && SEA.cup === 1 ? (ourSemi[0] === us ? ourSemi[1] : ourSemi[0]) : -1), wonSemi || (SEA.out && SEA.cup === 1));
        line(60, otherSemi[0], otherSemi[1], SEA.otherSemi, SEA.cup >= 1);
        gfx.textC(SEASON.appeals[1], 160, 86, PAL.amber, 1);
        if (SEA.cup >= 2) line(100, us, SEA.otherSemi >= 0 ? SEA.otherSemi : otherSemi[0], wonFinal ? us : (SEA.out && SEA.cup === 2 ? SEA.otherSemi : -1), wonFinal || (SEA.out && SEA.cup === 2));
        else gfx.textC("THE WINNERS OF THE TWO TRIBUNALS", 160, 100, PAL.greyD, 1);
        gfx.textC(SEASON.appeals[2] + ", ON THE HMRC ROOF", 160, 126, PAL.amber, 1);
        if (SEA.cup >= 3) line(140, us, SEASON.finalist, champion ? us : (SEA.out ? SEASON.finalist : -1), champion || (SEA.out && SEA.cup === 3));
        else line(140, SEA.cup >= 2 ? us : order[0], SEASON.finalist, -1, false);
        if (SEA.on && SEA.cup >= 1 && SEA.cup <= 3) {
          const n = nextTie();
          gfx.textC("NEXT: " + n.label + " V " + TEAMS[oppOf(n)].name, 160, 176, PAL.white, 1);
          if ((S.tick >> 5) & 1) gfx.textC("PRESS START FOR THE LINEUP", 160, 210, PAL.white, 1);
        } else if ((S.tick >> 5) & 1) gfx.textC("PRESS START", 160, 210, PAL.white, 1);
      }
      function drawEnd() {
        gfx.clear(PAL.panel);
        if (SEA.champion) {
          /* a cone of light, the cup on a plinth, confetti, and the shelf of every cup won */
          for (let r = 0; r < 12; r++) gfx.rect(160 - 20 - r * 6, 36 + r * 10, 40 + r * 12, 10, (r & 1) ? PAL.panelHi : PAL.panel);
          gfx.textC("APPEAL ALLOWED", 160, 12, PAL.gold, 2);
          gfx.blit(SPR.trophy[0], 160, 92 + (((S.tick >> 3) & 1) ? 0 : 1), false, null);
          gfx.rect(130, 112, 60, 8, PAL.gold); gfx.rect(124, 120, 72, 6, PAL.amber);
          gfx.textC("HOCUS FC WIN AT THE SUPREME COURT", 160, 134, PAL.white, 1);
          gfx.textC("HMRC BEATEN ON THEIR OWN ROOF", 160, 146, PAL.grey, 1);
          if (SEA.finish) gfx.textC("LEAGUE: " + ordinal(SEA.finish) + "   APPEALS: ALL THREE WON", 160, 160, PAL.amber, 1);
          const n = mn(SAVE[SV_TROPHIES], 16), x0 = 160 - ((n * 16) >> 1);
          for (let i = 0; i < n; i++) {
            const cx = x0 + i * 16 + 4;
            gfx.rect(cx, 174, 8, 6, PAL.gold); gfx.rect(cx + 3, 180, 2, 4, PAL.gold); gfx.rect(cx + 1, 184, 6, 2, PAL.amber);
          }
          gfx.textC("TROPHIES " + SAVE[SV_TROPHIES], 160, 192, PAL.amber, 1);
          drawConfetti(48);
        } else if (SEA.lostTie) {
          gfx.textC("APPEAL DISMISSED", 160, 40, PAL.red, 2);
          gfx.textC(SEASON.appeals[mn(SEA.cup, 3) - 1] + ": " + TM[0].score + " - " + TM[1].score + " V " + TEAMS[TM[1].ti].name, 160, 74, PAL.white, 1);
          gfx.textC("ONE LATE APPEAL IS ALLOWED A SEASON", 160, 104, PAL.grey, 1);
          gfx.textC("START: LATE APPEAL, THE TIE IS REHEARD", 160, 150, PAL.amber, 1);
          gfx.textC("B: ACCEPT THE DECISION", 160, 166, PAL.white, 1);
          return;
        } else {
          gfx.textC("SEASON OVER", 160, 40, PAL.white, 2);
          if (SEA.finish) gfx.textC("FINISHED " + ordinal(SEA.finish) + " IN THE LEAGUE", 160, 80, PAL.amber, 1);
          if (SEA.cup > 0) gfx.textC("OUT AT THE " + SEASON.appeals[mn(SEA.cup, 3) - 1], 160, 96, PAL.white, 1);
          else gfx.textC("THE TOP FOUR GO TO THE APPEALS. NEXT YEAR.", 160, 96, PAL.grey, 1);
        }
        if ((S.tick >> 5) & 1) gfx.textC("PRESS START", 160, 210, PAL.white, 2);
      }
      function drawResult() {
        gfx.clear(PAL.panel);
        gfx.textC("FULL TIME", 160, 18, PAL.grey, 1);
        gfx.textC(TEAMS[TM[0].ti].name, 90, 40, PAL.mint, 1);
        gfx.textC(TEAMS[TM[1].ti].name, 230, 40, PAL.amber, 1);
        gfx.textC("" + TM[0].score, 90, 54, PAL.white, 3);
        gfx.textC("" + TM[1].score, 230, 54, PAL.white, 3);
        gfx.textC("-", 160, 58, PAL.grey, 2);
        if (M.so.on) gfx.textC("PENALTIES " + M.so.goals[0] + " - " + M.so.goals[1], 160, 80, PAL.amber, 1);
        let y0 = 94, y1 = 94;
        for (let i = 0; i < nScorers && i < 12; i++) {
          const s = SCORERS[i];
          const txt = s.tag + " " + SEASON.months[s.month] + (s.own ? " OG" : "");
          if (s.team === 0) { gfx.textC(txt, 90, y0, PAL.white, 1); y0 += 10; } else { gfx.textC(txt, 230, y1, PAL.white, 1); y1 += 10; }
        }
        const r = 170;
        gfx.hline(30, r - 8, 260, PAL.greyD);
        gfx.textC("SHOTS", 160, r, PAL.grey, 1); gfx.textC("" + TM[0].shots, 90, r, PAL.white, 1); gfx.textC("" + TM[1].shots, 230, r, PAL.white, 1);
        gfx.textC("FOULS", 160, r + 12, PAL.grey, 1); gfx.textC("" + TM[0].fouls, 90, r + 12, PAL.white, 1); gfx.textC("" + TM[1].fouls, 230, r + 12, PAL.white, 1);
        gfx.textC("SUPER SHOTS", 160, r + 24, PAL.grey, 1); gfx.textC("" + TM[0].supers, 90, r + 24, PAL.white, 1); gfx.textC("" + TM[1].supers, 230, r + 24, PAL.white, 1);
        if ((S.tick >> 5) & 1) gfx.textC("PRESS START", 160, 222, PAL.white, 1);
      }
      function draw() {
        gfx.clipOff();
        if (S.mode === MODE_MATCH) drawMatch();
        else if (S.mode === MODE_TITLE) drawTitle();
        else if (S.mode === MODE_FRIENDLY) drawFriendly();
        else if (S.mode === MODE_FIXTURE) drawFixture();
        else if (S.mode === MODE_RESULT) drawResult();
        else if (S.mode === MODE_MENU) drawMenu();
        else if (S.mode === MODE_LINEUP) drawLineup();
        else if (S.mode === MODE_TABLE) drawTable();
        else if (S.mode === MODE_BRACKET) drawBracket();
        else if (S.mode === MODE_END) drawEnd();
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
      function argKey(name, list) {
        const v = con.arg(name);
        if (!v) return -1;
        for (let i = 0; i < list.length; i++) if (list[i].key === v) return i;
        const n = argInt(name);
        return n !== undefined && n < list.length ? n : -1;
      }
      if (con.dev) {
        S.auto = con.arg("auto") === "1";
        S.over = con.arg("over") === "1";
        S.stayResult = con.arg("stay") === "1";
        const sd = argInt("seed");
        if (sd !== undefined) S.seed = sd;
        const hl = argInt("half");
        if (hl !== undefined && hl <= 2) S.halfLen = hl;
        /* lineup=GK,DEF,DEF,MID,FWD,FWD as squad indices; Sam Total (0) must be one of them */
        const lu = con.arg("lineup");
        if (lu) {
          const parts = lu.split(","), pick = [];
          for (let i = 0; i < parts.length && i < 6; i++) { let n = 0; for (let k = 0; k < parts[i].length; k++) n = n * 10 + (parts[i].charCodeAt(k) - 48); pick.push(n); }
          if (pick.length === 6 && pick.indexOf(0) >= 0 && pick.every(function (n) { return n >= 0 && n < 12; })) for (let i = 0; i < 6; i++) S.lineup[i] = pick[i];
        }
        S.autoSeason = con.arg("autoseason") === "1";
        if (con.arg("start") === "season") {
          /* a fresh season; round=N plays the rounds before it on paper first */
          newSeason();
          const rd = argInt("round");
          if (rd !== undefined) for (let r = 0; r < mn(rd, 7); r++) {
            const f = r * 4, h = SEASON.fixtures[f * 2], a = SEASON.fixtures[f * 2 + 1];
            quickResult(fixtureSeed(f), TEAMS[h].rating, TEAMS[a].rating, QR);
            SEA.res[f] = (mn(QR[0], 15) << 4) | mn(QR[1], 15);
            simulateRound(r); SEA.round = r + 1; SEA.lastRound = r;
          }
          saveSeason();
          openLineup();
          /* dev: show=table or show=end jumps to that screen for a look */
          const sh = con.arg("show");
          if (sh === "table") { SEA.sc[S.lineup[5]] = 5; SEA.sc[S.lineup[4]] = 3; S.mode = MODE_TABLE; S.hold = 30; }
          else if (sh === "end") { SEA.champion = true; SEA.finish = 2; SEA.on = false; SAVE[SV_TROPHIES] = 3; S.mode = MODE_END; S.hold = 30; }
        }
        if (con.arg("start") === "match") {
          let away = argKey("away", TEAMS);
          if (away <= 0) away = 1;
          let venue = argKey("venue", VENUES);
          if (venue < 0) venue = TEAMS[away].venue;
          let weather = argKey("weather", WEATHERS);
          if (weather < 0) weather = VENUES[venue].weather;
          S.opp = away;
          /* dev: round=N plays that league round (7 is the HMRC final) against away, for the difficulty ramp check */
          const lr = argInt("round");
          if (lr !== undefined && con.arg("pens") !== "1") { SEA.on = true; SEA.round = mn(lr, 6); SEA.cup = lr >= 7 ? 3 : 0; }
          startMatch(0, away, venue, weather, S.seed, con.arg("pens") === "1" ? K_PENALTIES : lr === undefined ? K_FRIENDLY : lr >= 7 ? K_CUP : K_LEAGUE);
          if (con.arg("pens") === "1") startShootout();
          const mo = argInt("month");
          if (mo !== undefined) { M.halfTicks = mx(600, mo * 6); M.monthTicks = fx.div(M.halfTicks, 6) >> 8; }
        }
      }
      if (S.mode === MODE_TITLE) api.setStatus(TITLE);

      const DIGEST = new Int32Array(64);
      function stateDigest() {
        DIGEST[0] = S.mode; DIGEST[1] = M.phase; DIGEST[2] = M.t; DIGEST[3] = M.half; DIGEST[4] = M.clock; DIGEST[5] = M.month;
        DIGEST[6] = TM[0].score; DIGEST[7] = TM[1].score; DIGEST[8] = TM[0].points; DIGEST[9] = TM[1].points; DIGEST[10] = TM[0].allow; DIGEST[11] = TM[1].allow;
        DIGEST[12] = B.x; DIGEST[13] = B.y; DIGEST[14] = B.z; DIGEST[15] = B.vx; DIGEST[16] = B.vy; DIGEST[17] = B.vz; DIGEST[18] = B.owner;
        DIGEST[19] = (B.shot << 8) | (SHST[11] & 255); DIGEST[20] = SHST[12]; DIGEST[21] = M.restart;
        DIGEST[22] = M.camX; DIGEST[23] = M.camY;
        let states0 = 0, states1 = 0, sta0 = 0, sta1 = 0, air = 0, faces = 0;
        for (let i = 0; i < 12; i++) {
          const p = PL[i];
          DIGEST[24 + i * 2] = p.x; DIGEST[25 + i * 2] = p.y;
          if (i < 6) { states0 = states0 * 16 + p.state; sta0 += p.sta; } else { states1 = states1 * 16 + p.state; sta1 += p.sta; }
          if (p.z > 0) air |= (1 << i);
          if (p.face < 0) faces |= (1 << i);
        }
        DIGEST[48] = states0; DIGEST[49] = states1; DIGEST[50] = sta0; DIGEST[51] = sta1; DIGEST[52] = air; DIGEST[53] = faces;
        DIGEST[54] = B.passTo; DIGEST[55] = TM[0].tactic; DIGEST[56] = M.wx; DIGEST[57] = M.wy; DIGEST[58] = M.boltT; DIGEST[59] = STATS.fouls;
        DIGEST[60] = B.inNet; DIGEST[61] = TM[0].cleanT; DIGEST[62] = TM[1].cleanT; DIGEST[63] = S.tick;
        return DIGEST;
      }
      function stats() {
        const by = {};
        for (let i = 0; i < SHOTS.count; i++) if (STATS.superByShot[i]) by[SHOTS.keys[i]] = STATS.superByShot[i];
        return {
          mode: S.mode, phase: M.phase, half: M.half, clock: M.clock, score: [TM[0].score, TM[1].score], teams: [TEAMS[TM[0].ti].key, TEAMS[TM[1].ti].key],
          shots: STATS.shots, onTarget: STATS.onTarget, goals: STATS.goals, saves: STATS.saves, parries: STATS.parries, posts: STATS.posts, passes: STATS.passes,
          lobs: STATS.lobs, tackles: STATS.tackles, slides: STATS.slides, charges: STATS.charges, fouls: STATS.fouls, knockdowns: STATS.knockdowns,
          penalties: STATS.penalties, penGoals: STATS.penGoals, expiries: STATS.expiries, supers: STATS.supers, superGoals: STATS.superGoals, superBy: by,
          restarts: Array.prototype.slice.call(STATS.restarts), maxStall: STATS.maxStall, signedOff: STATS.signedOff, zaps: STATS.zaps, bolts: STATS.bolts,
          headers: STATS.headers, volleys: STATS.volleys, blocks: STATS.blocks, interceptions: STATS.interceptions, playTicks: STATS.playTicks,
          poss: Array.prototype.slice.call(STATS.possTicks), offScreen: STATS.offScreen, goalLog: STATS.goalLog.slice(),
          season: { on: SEA.on, round: SEA.round, cup: SEA.cup, finish: SEA.finish, champion: SEA.champion, late: SEA.late, out: !!SEA.out, lostTie: !!SEA.lostTie,
            trophies: SAVE[SV_TROPHIES], kind: M.kind, shootout: M.so.on ? [M.so.goals[0], M.so.goals[1]] : null, res: Array.prototype.slice.call(SEA.res) }, popOverflow: STATS.popOverflow, matches: STATS.matches, ticks: S.tick
        };
      }

      return HOCUS.run({
        update: update,
        draw: draw,
        setMuted: function (m) { snd.setMuted(m); },
        destroy: function () { con.teardown(); },
        gesture: function () { snd.poke(); },
        stateDigest: stateDigest,
        key: function (e) {
          if (!con.dev || S.mode !== MODE_MATCH) return;
          const k = e.key;
          if (k === "g" || k === "G") { B.last = PL[4].i; B.lastTeam = 0; B.owner = -1; B.x = (attackLine(TM[0]) + TM[0].dir * 2) * ONE; B.y = MID_Y * ONE; B.z = 4 * ONE; B.inNet = 0; goalScored(TM[0].dir > 0 ? 1 : 0); }
          if (k === "h" || k === "H") { B.last = PL[10].i; B.lastTeam = 1; B.owner = -1; B.x = (attackLine(TM[1]) + TM[1].dir * 2) * ONE; B.y = MID_Y * ONE; B.z = 4 * ONE; B.inNet = 0; goalScored(TM[1].dir > 0 ? 1 : 0); }
          if (k === "p" || k === "P") foul(PL[7], PL[4]);
          if (k === "t" || k === "T") { TM[1].points = SEASON.threshold - 1; foul(PL[7], PL[4]); }
          if (k === "n" || k === "N") M.clock = mn(M.halfTicks - 1, M.clock + M.monthTicks);
          if (k === "f" || k === "F") { M.half = 1; M.clock = M.halfTicks - 1; }
          if (k === "l" || k === "L") M.boltT = 1;
          if (k === "s" || k === "S") { TM[0].allow = SEASON.allowance; TM[1].allow = SEASON.allowance; }
          if (k === "o" || k === "O") S.over = !S.over;
          if (k === "c" || k === "C") {
            /* the ball at the captain's feet, play on */
            const c = captainOf();
            if (M.phase !== PH_PLAY) { M.phase = PH_PLAY; M.restart = R_NONE; }
            c.state = ST_NORMAL; c.z = 0; c.vz = 0; c.nogo = 0;
            B.shot = -1; B.inNet = 0; B.z = 0; gain(c); attachBall(c);
          }
        }
      }, stateDigest, stats);
    }
  });
})();
