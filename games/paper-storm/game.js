/* Paper Storm - cartridge 02 for the Hocus Pocket console.

   A vertically scrolling shooter in the old style: the compliance drone flies up the
   screen over a city that scrolls under it, schemes arrive in scripted waves along
   flight paths, some hover and shoot, and every quarter ends in a boss. Nothing dies:
   a hit files the scheme, a boss is served and lands. Four quarters, eight bosses, a
   capture beam that turns a scheme into your wingman, power-ups off the ones you file,
   a health bar and three clients.

   Console shaped, like Mileage Allowance: every pixel through con.gfx, every sound through
   con.snd, every position an int32 in 24.8, every colour a palette index, every random
   number from con.rng. No browser API is named here. Banners in load order: COPY, MANUAL,
   PALETTE, PURE, COVER, TUNING, then create: ASSETS, STATE, SAVE, AUDIO, HELPERS, SCROLL,
   SCRIPT, ENEMIES, SHOTS, PICKUPS, PLAYER, BEAM, BOSSES, STAGES AND SCREENS, UPDATE, DRAW, STEP. */
(function () {
  "use strict";

  if (typeof HOCUS !== "function" || typeof PAPER_STORM_ASSETS === "undefined") return;

  /* =====================================================================
     COPY
     ===================================================================== */
  const TITLE = "PAPER STORM";
  const TAGLINE = "Four quarters. File everything that flies.";
  const BLURB = "A vertical shooter over London at dawn. Schemes come in waves along flight paths, their assets sit on the ground, " +
    "a boss ends every quarter, and nothing dies: a hit files it. Chain a scheme, beam one into a wingman, charge a Penalty Notice.";

  /* =====================================================================
     MANUAL
     Plain lines on a 48 column grid; manual() wraps them into the HTML the shell expects.
     ===================================================================== */
  const MANUAL_HEADS = ["PAPER STORM", "CONTROLS", "THE SCRIPT", "ON THE GROUND", "POWER-UPS", "THE BOSSES"];
  const MANUAL = [
    "PAPER STORM",
    "ONE TAX YEAR, FOUR QUARTERS. THE CITY SCROLLS",
    "UNDER YOU AND THE SCHEMES FLY IN. EVERY ONE YOU",
    "HIT IS FILED. A HIT ON YOU TAKES A CHUNK OF THE",
    "BAR; AN EMPTY BAR LOSES A CLIENT. THREE CLIENTS,",
    "THREE APPEALS.",
    "CONTROLS",
    "D-PAD        FLY THE DRONE.",
    "A            AUTOFIRE IS ON. PRESS A TO SWITCH IT",
    "             OFF AND ON AGAIN.",
    "B            HOLD THE DISCLOSURE BEAM. A SCHEME",
    "             HELD IN IT FOR HALF A SECOND SWITCHES",
    "             SIDES AND DOCKS AS YOUR WINGMAN.",
    "C            TIME TO PAY. FREEZES EVERYTHING BUT",
    "             YOU FOR TWO SECONDS. THREE A CLIENT.",
    "D            HOLD TO CHARGE A PENALTY NOTICE; THE",
    "             DRONE HOLDS ITS FIRE WHILE YOU DO. LET",
    "             GO AND IT GOES STRAIGHT UP THROUGH",
    "             EVERY SCHEME IN ITS WAY AND STRIKES OUT",
    "             THE BULLETS IT TOUCHES. HELD TO THE",
    "             FULL IT GOES OUT WIDE.",
    "START        PAUSE.",
    "THE SCRIPT",
    "SCHEMES ARRIVE ON PATHS: DIVES, LOOPS, PINCERS,",
    "SQUADS THAT HOVER AND SHOOT. FILE ONE MID LOOP",
    "FOR DOUBLE. FILE A WHOLE SQUAD FOR A BONUS AND",
    "A GUARANTEED DROP. CONSECUTIVE HITS ON THE SAME",
    "SCHEME BUILD THE CHAIN, UP TO X8; A DIFFERENT",
    "SCHEME, A HIT ON YOU OR A QUIET SPELL RESETS IT.",
    "ON THE GROUND",
    "AN EVADER'S ASSETS DO NOT FLY: BRASS PLATE",
    "OFFICES, SAFES ON ROOFTOPS, CASH VANS ON THEIR",
    "ROUNDS, A TAX COUNSEL AT HIS DESK WHO WRITES",
    "BACK. YOUR SHOT FILES ONE WHEN NOTHING IN THE AIR",
    "IS IN ITS WAY, AND IT IS STAMPED WHERE IT STOOD.",
    "ASSETS PAY FLAT AND KEEP A CHAIN ALIVE; A SAFE",
    "ALWAYS DROPS A POWER-UP.",
    "POWER-UPS",
    "S  SHOT LEVEL: SINGLE, TWIN, SPREAD.",
    "V  SPEED.",
    "E  REASONABLE EXCUSE: A SHIELD FOR THREE HITS.",
    "+  HEALTH.",
    "LOSING A CLIENT COSTS ONE SHOT LEVEL.",
    "THE BOSSES",
    "A MID-BOSS AND AN END BOSS EVERY QUARTER. SOME",
    "ARE STEEL UNTIL THEY HOVER, BANK OR SWOOP; SOME",
    "ONLY TAKE HITS ON ONE PART. ONE THAT IS SMOKING",
    "IS HALF SERVED. SERVED, NOT SHOT DOWN: THEY LAND",
    "UNDER A FILED BANNER."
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
     at the first cover draw and again at the top of create(). The scenery slots
     are reloaded from a stage's colour block when it starts.
     ===================================================================== */
  const A = PAPER_STORM_ASSETS;
  const PAL = A.ui, PLY = A.player, BOSSC = A.boss, FX = A.fx, SC = A.sc;
  let palDone = false;
  function loadPalette(g) {
    const p = A.palette;
    let idx = 0;
    for (let i = 0; i + 2 < p.length && idx < 256; i += 3) { g.palSet(idx, p[i], p[i + 1], p[i + 2]); idx++; }
    palDone = true;
  }
  function loadScenery(g, block) {
    const b = A.scenery.blocks[block < 0 ? 0 : (block >= A.scenery.blocks.length ? A.scenery.blocks.length - 1 : block)];
    const base = A.scenery.base;
    for (let i = 0; i < A.scenery.count; i++) g.palSet(base + i, b[i * 3], b[i * 3 + 1], b[i * 3 + 2]);
  }

  /* =====================================================================
     PURE
     Rules that are arithmetic on tables, at module scope so tools/test-paper-storm.js
     can load them under node. No console exists here, so nothing below touches con.
     ===================================================================== */
  const SEG_LINE = 1, SEG_ARC = 2, SEG_WAVE = 3, SEG_HOLD = 4, SEG_HOME = 5, SEG_LEAVE = 6, SEG_STRIDE = 8;
  const SFLAG_F = 1, SFLAG_V = 2, SFLAG_D = 4;
  const OP_END = 0, OP_SPAWN = 1, OP_MIDBOSS = 2, OP_BOSS = 3, OP_SPEED = 4, OP_CHECK = 5, OP_TEXT = 6, OP_MUSIC = 7, OP_PALETTE = 8, OP_GROUND = 9, EV_STRIDE = 10;
  const EFLAG_MIRROR = 1, EFLAG_BOTH = 2, EFLAG_Y2 = 4;
  const CHAIN_MULT = [1, 1, 2, 2, 3, 4, 6, 8];
  const SHOT_COUNT = [1, 2, 3], SHOT_DX = [[0], [-6, 6], [-6, 0, 6]], SHOT_VX = [[0], [0, 0], [-96, 0, 96]], SHOT_VY = 1024;
  const DRONE_SPEEDS = [320, 416, 512];
  const DMG = [2, 3, 4, 2];              // bullet, contact, heavy contact, nudge
  const PK_SHOT = 0, PK_SPEED = 1, PK_SHIELD = 2, PK_HEALTH = 3;
  const OFF_L = -24, OFF_R = 344, OFF_T = -8, OFF_B = 256;   // the rect a leaving enemy must cross

  function chainMult(chain) { return CHAIN_MULT[chain < 0 ? 0 : (chain > 7 ? 7 : chain)]; }
  function scoreFor(type, bonus, mult) {
    const t = A.enemies[type];
    if (!t) return 0;
    return (bonus ? t.points << 1 : t.points) * mult;
  }
  function rankOf(score) {
    for (let i = 0; i < A.ranks.length; i++) if (score >= A.ranks[i].min) return i;
    return A.ranks.length - 1;
  }
  function shotTable(level) { const l = level < 0 ? 0 : (level > 2 ? 2 : level); return { count: SHOT_COUNT[l], dx: SHOT_DX[l], vx: SHOT_VX[l], vy: SHOT_VY }; }
  function speedFor(level) { return DRONE_SPEEDS[level < 0 ? 0 : (level > 2 ? 2 : level)]; }
  function damageFor(kind) { return kind >= 0 && kind < DMG.length ? DMG[kind] : 0; }
  /* r is 0..15 from the generator; returns a pickup kind or -1 */
  function dropRoll(type, r) {
    const e = A.enemies[type];
    if (!e) return -1;
    let acc = 0;
    for (let k = 0; k < 4; k++) { acc += e.drop[k]; if (r < acc) return k; }
    return -1;
  }
  /* the continue point for a stage script at dist: the last CHECK at or before it */
  /* One band of backdrop out of a quarter's bank, as tools/evaders-scenery/pack.js packed
     it: a token (literals in its high four bits, a match length less four in its low
     four), the literals, a two byte distance back into the band's own bytes, the match.
     A count of fifteen carries on in the bytes that follow for as long as they are 255.
     The band is done when len bytes are out, after literals or after a match. */
  function unpackBand(src, p, dst, o, len) {
    const stop = o + len;
    while (o < stop) {
      const t = src[p++];
      let c = t >> 4;
      if (c === 15) { let x = 255; while (x === 255) { x = src[p++]; c += x; } }
      for (; c > 0; c--) dst[o++] = src[p++];
      if (o >= stop) break;
      let q = o - (src[p] | (src[p + 1] << 8)); p += 2;
      c = (t & 15) + 4;
      if (c === 19) { let x = 255; while (x === 255) { x = src[p++]; c += x; } }
      for (; c > 0; c--) dst[o++] = dst[q++];
    }
    return p;
  }
  function checkpointFor(stageIdx, dist) {
    const st = A.stages[stageIdx];
    if (!st) return 0;
    let best = 0;
    for (let i = 0; i < st.evCount; i++) {
      const at = st.events[i * EV_STRIDE], op = st.events[i * EV_STRIDE + 1];
      if (at > dist) break;
      if (op === OP_CHECK) best = at;
    }
    return best;
  }
  /* first event index at or after cursor whose at is beyond dist, so cursor..that are due */
  function nextEvent(events, cursor, dist) {
    let i = cursor;
    while (events[i * EV_STRIDE + 1] !== OP_END && events[i * EV_STRIDE] <= dist) i++;
    return i;
  }
  function segFlags(st) { return A.patterns.segs[(A.patterns.off[st.pat] + st.seg) * SEG_STRIDE + 7]; }
  /* One tick of a flight path. st is the enemy record: pat, seg, pt (24.8 ticks into the
     segment), x, y, segX, segY (where the segment began), volley (set when a V segment
     starts). speed is the clock step (256 is authored pace), mir 1 or -1, targetX the
     drone's x for homing. Returns 0 running, 2 ended (off the screen or out of segments).
     tools/build-paper-storm.js runs the same arithmetic to find each pattern's bounds. */
  function pathStep(st, speed, mir, targetX, sinFn, cosFn) {
    const P = A.patterns, s = P.segs;
    const base = (P.off[st.pat] + st.seg) * SEG_STRIDE;
    const kind = s[base];
    st.pt += speed;
    const lim = s[base + 1] << 8;
    let pt = st.pt, ended = false;
    if (kind !== SEG_LEAVE && kind !== SEG_HOME && pt >= lim) { pt = lim; ended = true; }
    let x = st.segX, y = st.segY;
    if (kind === SEG_LINE || kind === SEG_LEAVE) { x += mir * ((s[base + 2] * pt) >> 8); y += (s[base + 3] * pt) >> 8; }
    else if (kind === SEG_ARC) {
      const a = (((s[base + 3] << 8) + ((s[base + 4] * pt) >> 8)) >> 8) & 255;
      x += mir * (s[base + 5] + s[base + 2] * cosFn(a)); y += s[base + 6] + s[base + 2] * sinFn(a);
    } else if (kind === SEG_WAVE) {
      x += mir * ((s[base + 2] * pt) >> 8); y += (s[base + 3] * pt) >> 8;
      const w = s[base + 4] * sinFn(((s[base + 5] * pt) >> 16) & 255);
      if (s[base + 6] === 0) x += mir * w; else y += w;
    } else if (kind === SEG_HOME) {
      const dx = targetX - st.x, sx = s[base + 2];
      x = st.x + (dx > sx ? sx : (dx < -sx ? -sx : dx)); y = st.y + s[base + 3];
      if (st.pt >= lim) ended = true;
    }
    st.x = x; st.y = y;
    if (kind === SEG_LEAVE) {
      const px = x >> 8, py = y >> 8;
      return (px < OFF_L || px > OFF_R || py < OFF_T || py > OFF_B) ? 2 : 0;
    }
    if (ended) {
      st.segX = x; st.segY = y; st.pt -= lim; st.seg++;
      if (st.seg >= P.len[st.pat]) return 2;
      st.volley = (s[base + SEG_STRIDE + 7] & SFLAG_V) ? 1 : 0;
    }
    return 0;
  }

  /* =====================================================================
     COVER
     46 x 40 through the console blit path: the drone climbing a road, a scheme coming the
     other way. The menu draws every cartridge's cover out of one bank of colours, and
     another cartridge's cover loads its own palette over this one's, so the cover keeps
     the few colours it draws with in entries of its own, 208 to 239, which no other
     cover draws with (tools measured: Mileage draws below 85, Final Demand in 160 to 203;
     240 up is the shell's), and sets them on every call. COVER_MAP sends a palette index
     to its copy there and COVER_SRC lists the indices copied, in order.
     ===================================================================== */
  const COVER_BASE = 208, COVER_ROOM = 32, COVER_MAP = new Uint8Array(256), COVER_SRC = [];
  function coverColour(i) {
    if (i === 0) return 0;
    if (COVER_MAP[i] === 0) {
      if (COVER_SRC.length >= COVER_ROOM) throw new Error("paper-storm: the menu cover draws with more than " + COVER_ROOM + " colours");
      COVER_MAP[i] = COVER_BASE + COVER_SRC.length; COVER_SRC.push(i);
    }
    return COVER_MAP[i];
  }
  function coverSprite(spr) { for (let i = 0; i < spr.data.length; i++) coverColour(spr.data[i]); }
  const CV_PANEL = coverColour(PAL.panel), CV_ROAD = coverColour(PAL.greyD), CV_DASH = coverColour(PAL.greyL), CV_EDGE = coverColour(FX.beamLo);
  coverSprite(A.sprites.drone[0]); coverSprite(A.sprites.drone[1]); coverSprite(A.sprites.evaders[3][0]); coverSprite(A.sprites.shot[0]);
  function drawCover(g, w, h, tick) {
    const t = tick | 0, bob = (t >> 5) & 1, p = A.palette;
    for (let k = 0; k < COVER_SRC.length; k++) { const i = COVER_SRC[k] * 3; g.palSet(COVER_BASE + k, p[i], p[i + 1], p[i + 2]); }
    g.clear(CV_PANEL);
    g.rect(13, 0, 20, h, CV_ROAD);                                                // a road going by under the drone
    for (let i = 0; i < 5; i++) g.rect(22, ((t >> 1) + i * 11) % (h + 8) - 8, 2, 5, CV_DASH);
    g.blit(A.sprites.evaders[3][0], 37, 9 + bob, false, COVER_MAP);                              // an Umbrella Co on its way in
    if (((t >> 3) & 3) !== 0) g.blit(A.sprites.shot[0], 23, 10 + (((t >> 1) & 7) ^ 7), false, COVER_MAP);
    g.blit(A.sprites.drone[(t >> 2) & 1], 23, h - 15, false, COVER_MAP);
    g.hline(0, h - 1, w, CV_EDGE);
  }

  /* =====================================================================
     TUNING
     24.8 unless the name says ticks or px. One pixel is 256 units.
     ===================================================================== */
  const ONE = 256, W = 320, H = 240;
  const HUD_H = 16, PLAY_H = H - HUD_H;
  const BG_W = 320, BG_H = 480, BAND_H = 48, BANDS = 10, BAND_BYTES = BG_W * BAND_H;
  const DRONE_MIN_X = 10 * ONE, DRONE_MAX_X = 310 * ONE, DRONE_MIN_Y = 60 * ONE, DRONE_MAX_Y = 226 * ONE;
  const DRONE_HOME_X = 160 * ONE, DRONE_HOME_Y = 200 * ONE;
  const DRONE_HW = 7, DRONE_HH = 5;            // px half sizes for the hit box
  const WING_DX = 14 * ONE, WING_GLIDE = 768;
  const SHOT_POOL = 9, WING_SHOTS = 2, SHOT_TOP = (HUD_H + 2) * ONE, FIRE_EVERY = 10;
  const EN_POOL = 32, EN_HW = 7, EN_HH = 7, EN_ENTRY_Y = 4 * ONE, EN_LIFE = 1800;
  const BUL_POOL = 48, PICK_POOL = 6, BOOM_POOL = 12, POP_POOL = 12, SPAWNER_POOL = 8, GROUP_POOL = 16;
  const PICK_VY = 128, PICK_LIFE = 900;
  const HP_MAX = 8, HEAL = 4, SHIELD_HITS = 3, SHIELD_TICKS = 900, INVULN_HIT = 30, INVULN_SPAWN = 120, RESPAWN_TICKS = 60;
  const BEAM_HW = 10, BEAM_TOP = 36, BEAM_MAX = 60, BEAM_CD = 180, BEAM_HOLD = 30, BEAM_SLOW = 128;
  const FREEZE_TICKS = 120, FREEZE_STOCK = 3;
  const CLIENTS = 3, CLIENTS_MAX = 5, APPEALS = 3, EXTEND_FIRST = 15000, EXTEND_EVERY = 25000;
  const CHAIN_IDLE = 150, PITY_LOW = 8, PITY_FIRST = 5, STOP_BOSS = 14, STOP_LOST = 9, CAPTURE_BONUS = 500, CAPTURE_HEAL = 2, SQUAD_BONUS = 200, CLEAN_BONUS = 1000, QUICK_TICKS = 2400, QUICK_BONUS = 500, MAX_LEVEL_BONUS = 500, NOBOMB_BONUS = 750, RAGE_WARN = 50, BK_ZEP = 1, BK_HELI = 3, BK_PHX2 = 6, BK_JET = 8;
  const CLEAR_HOLD = 210, LOST_HOLD = 60, BOOM_TICKS = 18, POP_TICKS = 40, TEXT_TICKS = 90, WARN_TICKS = 120, INTRO_TICKS = 60, MID_INTRO_TICKS = 32, TALLY_TICKS = 96, FILED_STOP = 26;
  const SHELL_VY = 320, SHELL_VX = 128, SMALL_VX = 256, SMALL_VY = 384;
  const BOSS_LAND_VY = 2 * ONE, BOSS_CLEAR_T = 30, BOSS_FLICKER = 60, LIFT_SINK_EVERY = 8;
  const SV_MARK = 0, SV_HI = 1, SV_STAGE = 5, SV_CHAIN = 6, SV_CLEAN = 7, SV_HI_CLEAN = 8, SV_TAB = 12, TAB_N = 3, SV_RANK = 27, SV_TIPS = 31, TIP_TICKS = 230, SAVE_MARK = 0xE5;
  const MODE_TITLE = 0, MODE_PLAY = 1, MODE_BOSS = 2, MODE_CLEAR = 3, MODE_LOST = 4, MODE_WON = 5;
  const BS_SWEEP = 0, BS_OPEN = 1, BS_SPECIAL = 2, BS_LANDING = 3, BS_DONE = 4;
  const BK_NOTICE = 0, BK_LETTER = 1, BK_PELLET = 2, BK_SHELL = 3, BK_SMALL = 4;
  const HK_BULLET = 0, HK_CONTACT = 1, HK_HEAVY = 2, HK_NUDGE = 3;
  const MS_TITLE = 0, MS_BOSS = 5;
  const GROUND_POOL = 14, PUFF_POOL = 8;
  /* the Penalty Notice: D held this long arms it, held to the full it goes out wide; what it does to a scheme, a boss, a bullet */
  const CHARGE_MIN = 40, CHARGE_MAX = 90, BLAST_VY = 5 * ONE, BLAST_HW_S = 9, BLAST_HW_L = 17, BLAST_HITS_S = 3, BLAST_HITS_L = 6, BLAST_BOSS_S = 4, BLAST_BOSS_L = 10, CANCEL_PTS = 10;

  ROM.register({
    id: "paper-storm",
    title: TITLE,
    tagline: TAGLINE,
    blurb: BLURB,
    status: "playable",
    base: "games/paper-storm/",
    buttons: { a: "AUTO", b: "DISCLOSE", c: "FREEZE", d: "CHARGE" },
    load: A.load,                        // the four quarters' backdrops, fetched at the first launch
    cover: HOCUS.cover(drawCover),
    manual: manualHTML,
    pure: { chainMult: chainMult, scoreFor: scoreFor, rankOf: rankOf, pathStep: pathStep, segFlags: segFlags, shotTable: shotTable, speedFor: speedFor,
      damageFor: damageFor, dropRoll: dropRoll, checkpointFor: checkpointFor, nextEvent: nextEvent, unpackBand: unpackBand },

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
      const SPR = A.sprites, EV_SPR = SPR.evaders;
      const BANKS = typeof PAPER_STORM_BANKS !== "undefined" ? PAPER_STORM_BANKS : null;   // banks/stage-N.js, in by now
      const RS = A.rs, SHADE = A.shade;
      const ENEMIES = A.enemies, BOSSES = A.bosses, STAGES = A.stages, PATS = A.patterns, TEXTS = A.texts, GROUNDS = A.grounds;
      const MUSIC = A.music;
      /* the sprite frames of each ground target and each boss, in the order of the records (jsc folds a named key, not a computed one) */
      const GROUND_FR = [SPR.kiosk, SPR.safe, SPR.desk, SPR.cashvan, SPR.superyacht, SPR.speedboat, SPR.launcher];
      const BOSS_NF = [SPR.glider.length, SPR.zeppelin.length, SPR.seaplane.length, SPR.heli.length, SPR.rocket.length, SPR.phoenix.length, SPR.phoenix2.length, SPR.balloon.length, SPR.jet.length];
      const BOSS_FR = [SPR.glider, SPR.zeppelin, SPR.seaplane, SPR.heli, SPR.rocket, SPR.phoenix, SPR.phoenix2, SPR.balloon, SPR.jet];
      if (A.SEG.LINE !== SEG_LINE || A.SEG.LEAVE !== SEG_LEAVE || A.SEG_STRIDE !== SEG_STRIDE || A.EV_STRIDE !== EV_STRIDE || A.OP.SPAWN !== OP_SPAWN || A.OP.PALETTE !== OP_PALETTE || A.OP.GROUND !== OP_GROUND || A.groundPool !== GROUND_POOL) {
        throw new Error("paper-storm: assets.js was built by a different tool; run npm run build-paper-storm");
      }
      /* one remap for the hit flash: every index but zero goes white */
      const FLASH = new Uint8Array(256);
      for (let i = 1; i < 256; i++) FLASH[i] = PAL.white;

      /* =================================================================
         STATE
         Fixed pools, allocated once. Nothing is pushed or spliced in play.
         ================================================================= */
      const S = {
        tick: 0, mode: MODE_TITLE, paused: false, idle: 0, hold: 0,
        stage: 0, score: 0, chain: 0, chainType: -1, chainT: 0, bestChain: 0, clients: CLIENTS, appeals: 0,
        hp: HP_MAX, shotLvl: 0, speedLvl: 0, shieldHits: 0, shieldT: 0, invuln: 0, respawnT: 0, lost: 0,
        freezeStock: FREEZE_STOCK, freezeT: 0, fireT: 0, autofire: true,
        beamOn: false, beamT: 0, beamCd: 0,
        speed: 224, dist24: 0, dist: 0, cursor: 0, checkpoint: 0, bossPhase: 0, bossArriveT: 0, clean: true, nextExtend: EXTEND_FIRST,
        textT: 0, textIdx: -1, warnT: 0, introT: 0, introBig: 0, tallyT: 0, tallyTo: 0, tallyRank: 0, gift: 0, tallyMid: 0, tabbed: 0, tabPos: -1, rankNew: 0, loop: 0, nextLoop: 0, wasOpen: 0, yrT: 0, yrNew: 0, tipT: 0, tipId: 0, tipSeen: 0, tipGap: 0, sinceDrop: 0, hitT: -1, stopT: 0, bossBomb: 0, nbT: 0, rankSh: 0, nbJ: 0,
        practice: 0, hintQ: 0, cpI: 0, cpSum: 0, pq: 0, demo: 0, demoT: 0, demoK: 0, afKeep: 0, dm: 0, dmRun: 0, dmPos: 0, dmEnd: 0,
        theme: 0, bgPix: 0, bgRow: 0, topBand: 0, topSlot: 0, bgLast: 0,
        arena: 0, arenaN: 0, arenaBase: 0, arenaRing: 0, arena24: 0, arenaPix: 0, bandOff: 0,
        charge: 0, blasts: 0, cancelled: 0, assets: 0,
        shotsFired: 0, shotsHit: 0, freezesUsed: 0, captures: 0, pickups: 0, filed: 0,
        glowX: 0, glowY: 0, glowT: 0,
        god: false, over: false, musicSlot: -1, musicOn: false, seedArg: undefined
      };
      const drone = { x: DRONE_HOME_X, y: DRONE_HOME_Y, bank: 0 };
      const wing = { state: 0, x: 0, y: 0, type: 0 };
      const shots = [];
      for (let i = 0; i < SHOT_POOL + WING_SHOTS; i++) shots.push({ alive: false, x: 0, y: 0, vx: 0, vy: 0 });
      const bullets = [];
      for (let i = 0; i < BUL_POOL; i++) bullets.push({ alive: false, kind: 0, x: 0, y: 0, vx: 0, vy: 0 });
      const enemies = [];
      for (let i = 0; i < EN_POOL; i++) enemies.push({ alive: false, type: 0, pat: 0, seg: 0, pt: 0, x: 0, y: 0, segX: 0, segY: 0, mir: 1, volley: 0, hp: 1, flash: 0, fireT: 0, hold: 0, group: -1, life: 0, carry: 0 });
      const pickups = [];
      for (let i = 0; i < PICK_POOL; i++) pickups.push({ alive: false, kind: 0, x: 0, y: 0, t: 0 });
      const booms = [], pops = [];
      for (let i = 0; i < BOOM_POOL; i++) booms.push({ alive: false, x: 0, y: 0, t: 0 });
      for (let i = 0; i < POP_POOL; i++) pops.push({ alive: false, x: 0, y: 0, text: "", col: 0, t: 0, tag: 0 });
      const grounds = [];
      for (let i = 0; i < GROUND_POOL; i++) grounds.push({ alive: false, kind: 0, x: 0, d24: 0, hp: 1, flash: 0, fireT: 0 });
      const puffs = [];
      for (let i = 0; i < PUFF_POOL; i++) puffs.push({ alive: false, x: 0, y: 0, t: 0 });
      const blast = { alive: false, x: 0, y: 0, big: false, mask: 0, gmask: 0, boss: false };
      const spawners = [];
      for (let i = 0; i < SPAWNER_POOL; i++) spawners.push({ active: false, left: 0, gapT: 0, gap: 0, pat: 0, type: 0, ex: 0, ey: 0, spread: 0, count: 0, flags: 0, group: -1 });
      const groups = [];
      for (let i = 0; i < GROUP_POOL; i++) groups.push({ total: 0, alive: 0, filed: 0, open: false });
      let groupNext = 0;
      const boss = { alive: false, kind: -1, hp: 0, hpMax: 0, x: 0, y: 0, baseY: 0, state: BS_SWEEP, sub: 0, t: 0, dir: 1, timer: 0, spawnT: 0, fireT: 0, shellT: 0, flash: 0, ang: 0, bobDa: 0, lane: 0, sinkT: 0, allOpen: false, fired: false, rage: false, rageT: 0 };
      let stage = STAGES[0];

      /* =================================================================
         SAVE
         ================================================================= */
      const SAVE = con.save.read();
      if (SAVE[SV_MARK] !== SAVE_MARK) { for (let i = 0; i < 32; i++) SAVE[i] = 0; SAVE[SV_MARK] = SAVE_MARK; }
      function read32(at) { return (SAVE[at] | (SAVE[at + 1] << 8) | (SAVE[at + 2] << 16)) + (SAVE[at + 3] << 24); }
      function write32(at, v) { SAVE[at] = v & 255; SAVE[at + 1] = (v >> 8) & 255; SAVE[at + 2] = (v >> 16) & 255; SAVE[at + 3] = (v >> 24) & 255; }
      function hiScore() { return read32(SV_HI); }
      /* the table of best runs: three slots of score (4 bytes) and the quarter reached (bit 7 set when the year was closed).
         A run that is appealed and lost again moves its own slot up rather than taking a second one. */
      function tabScore(i) { return read32(SV_TAB + i * 5); }
      function tabPut(i, sc, q) { write32(SV_TAB + i * 5, sc); SAVE[SV_TAB + i * 5 + 4] = q; }
      function tabRun() {
        let changed = false;
        if (S.tabbed > 0) {
          for (let i = 0; i < TAB_N; i++) {
            if (tabScore(i) === S.tabbed) {
              for (let j = i; j < TAB_N - 1; j++) tabPut(j, tabScore(j + 1), SAVE[SV_TAB + (j + 1) * 5 + 4]);
              tabPut(TAB_N - 1, 0, 0); changed = true; i = TAB_N;
            }
          }
        }
        S.tabPos = -1;
        let at = 0;
        while (at < TAB_N && S.score <= tabScore(at)) at++;
        if (at < TAB_N && S.score > 0) {
          for (let j = TAB_N - 1; j > at; j--) tabPut(j, tabScore(j - 1), SAVE[SV_TAB + (j - 1) * 5 + 4]);
          tabPut(at, S.score, (S.stage + 1) | (S.mode === MODE_WON ? 128 : 0) | (S.loop ? 64 : 0));
          S.tabbed = S.score; S.tabPos = at; changed = true;
        }
        return changed;
      }
      function tabText(i) { return (i + 1) + " " + pad(tabScore(i), 7) + " " + ((SAVE[SV_TAB + i * 5 + 4] & 128) ? "WON" : "Q" + (SAVE[SV_TAB + i * 5 + 4] & 63)) + ((SAVE[SV_TAB + i * 5 + 4] & 64) ? " Y2" : ""); }
      /* the best rank filed in each quarter, one byte each after the table: 0 none, 1 B, 2 A, 3 S */
      function rankAt(q, yr) { return (SAVE[SV_RANK + q] >> (yr ? 2 : 0)) & 3; }
      function saveRank() {
        S.rankNew = 0;
        if (S.tallyRank + 1 > rankAt(S.stage, S.loop)) {
          S.rankNew = (S.tallyRank > 0 ? 1 : 0);
          SAVE[SV_RANK + S.stage] = (SAVE[SV_RANK + S.stage] & (S.loop ? 3 : 12)) | ((S.tallyRank + 1) << (S.loop ? 2 : 0)); con.save.write(SAVE);
        }
      }
      function saveRun() {
        let changed = tabRun();
        if (S.score > hiScore()) { write32(SV_HI, S.score); changed = true; }
        if (S.appeals === 0 && S.score > read32(SV_HI_CLEAN)) { write32(SV_HI_CLEAN, S.score); changed = true; }
        if (S.stage + 1 > SAVE[SV_STAGE]) { SAVE[SV_STAGE] = S.stage + 1; changed = true; }
        if (S.bestChain > SAVE[SV_CHAIN]) { SAVE[SV_CHAIN] = S.bestChain; changed = true; }
        if (S.mode === MODE_WON && S.appeals === 0 && !SAVE[SV_CLEAN]) { SAVE[SV_CLEAN] = 1; changed = true; }
        if (S.tabPos >= 0) S.nbJ = 36;   // the table jingle follows the lost or won sting
        if (changed) con.save.write(SAVE);
      }

      /* =================================================================
         AUDIO
         Rows of [dt, channel, frequency, length, volume, envelope]. Channels 0 and 1
         pulse, 2 the bright voice, 3 the noise. Six rows or fewer each, because the
         schedule is small; the hit sound plays at most once a tick for the same reason.
         ================================================================= */
      /* one line of attitude for each boss, in BOSSES order, shown on the arrival card */
      const TAUNTS = ["GIFT AID? NOT ON MY WATCH", "YOUR FILM SCHEME IS MY SCHEME", "I SEE ALL OFFSHORE", "FOUR FIRMS, ONE BIG BILL",
        "NO R AND D CREDIT FOR YOU", "I RISE FROM THE ASHES", "I RISE FROM THE ASHES", "BEARER SHARES, BEARER BOMBS", "ANYTHING TO DECLARE?"];
      const RANKS = ["B", "A", "S"];
      const SFX = {
        shoot:      [[0, 1, 880, 3, 80, 2]],
        hit:        [[0, 3, 200, 3, 120, 1], [0, 0, 660, 4, 110, 1], [2, 0, 990, 4, 100, 1]],
        heavy:      [[0, 3, 90, 4, 140, 1], [0, 0, 220, 6, 120, 1]],
        clink:      [[0, 2, 1400, 2, 80, 2], [2, 2, 1100, 2, 60, 2]],
        dive:       [[0, 0, 523, 3, 90, 0], [3, 0, 494, 3, 90, 0]],
        hurt:       [[0, 1, 330, 8, 140, 1], [4, 1, 180, 12, 140, 1], [0, 3, 70, 8, 130, 1]],
        capture:    [[0, 2, 523, 4, 110, 1], [4, 2, 659, 4, 110, 1], [4, 2, 784, 6, 120, 1], [6, 2, 1047, 10, 130, 1]],
        freeze:     [[0, 2, 1047, 6, 110, 0], [6, 2, 784, 6, 110, 0], [6, 2, 523, 12, 110, 0]],
        squad:      [[0, 0, 784, 4, 110, 1], [4, 0, 988, 4, 110, 1], [4, 0, 1175, 8, 120, 1]],
        clear:      [[0, 0, 523, 6, 130, 1], [6, 1, 659, 6, 130, 1], [6, 0, 784, 6, 130, 1], [6, 1, 1047, 14, 140, 1]],
        lost:       [[0, 0, 440, 10, 130, 0], [10, 0, 415, 10, 130, 0], [10, 0, 392, 10, 130, 0], [10, 0, 349, 20, 130, 0]],
        won:        [[0, 0, 523, 6, 140, 1], [6, 1, 659, 6, 140, 1], [6, 0, 784, 6, 140, 1], [6, 1, 1047, 6, 140, 1], [6, 2, 880, 8, 140, 1], [8, 0, 1047, 20, 150, 1]],
        filed:      [[0, 2, 784, 6, 120, 1], [6, 2, 1047, 12, 130, 1]],
        fanfare:    [[0, 0, 523, 5, 140, 1], [5, 1, 659, 5, 140, 1], [5, 0, 784, 5, 140, 1], [5, 2, 1047, 8, 150, 1], [8, 0, 784, 4, 130, 1], [4, 0, 1047, 18, 150, 1]],
        confirm:    [[0, 1, 880, 3, 100, 1], [4, 1, 1320, 5, 110, 1]],
        pickup:     [[0, 2, 1047, 3, 110, 1], [3, 2, 1568, 5, 120, 1]],
        levelUp:    [[0, 2, 784, 3, 110, 1], [3, 2, 1047, 3, 110, 1], [3, 2, 1568, 8, 130, 1]],
        newBest:    [[0, 2, 784, 3, 120, 1], [3, 2, 988, 3, 120, 1], [3, 2, 1175, 3, 120, 1], [3, 2, 1568, 16, 130, 1]],
        shieldUp:   [[0, 2, 392, 4, 100, 0], [4, 2, 523, 4, 100, 0], [4, 2, 784, 10, 110, 0]],
        shieldHit:  [[0, 3, 400, 3, 110, 1], [0, 2, 1200, 4, 90, 2]],
        pellet:     [[0, 1, 440, 2, 60, 2]],
        letter:     [[0, 0, 300, 3, 70, 2]],
        liquidated: [[0, 3, 60, 10, 140, 0], [4, 0, 220, 8, 120, 0], [8, 0, 165, 8, 120, 0], [8, 1, 110, 16, 120, 0]],
        checkpoint: [[0, 2, 659, 4, 100, 1], [4, 2, 988, 8, 110, 1]],
        extend:     [[0, 2, 659, 4, 120, 1], [4, 2, 784, 4, 120, 1], [4, 2, 988, 4, 120, 1], [4, 2, 1319, 12, 130, 1]],
        warn:       [[0, 1, 110, 8, 120, 0], [10, 1, 110, 8, 120, 0], [10, 1, 147, 16, 130, 0]],
        contact:    [[0, 3, 120, 5, 130, 1]],
        charged:    [[0, 2, 1320, 3, 100, 1]],
        chargedFull: [[0, 2, 1320, 3, 110, 1], [3, 2, 1760, 5, 120, 1]],
        blast:      [[0, 3, 180, 6, 140, 1], [0, 1, 660, 8, 130, 1], [4, 1, 990, 6, 110, 1]],
        blastBig:   [[0, 3, 90, 10, 150, 1], [0, 1, 440, 8, 140, 1], [4, 1, 660, 8, 130, 1], [6, 1, 990, 10, 120, 1]],
        stamp:      [[0, 3, 140, 4, 140, 1], [2, 1, 392, 5, 110, 1]],
        chainEnd:   [[0, 2, 587, 3, 90, 1], [3, 2, 392, 8, 90, 0]],
        bossOpen:   [[0, 2, 988, 3, 110, 1], [3, 2, 1319, 7, 115, 1]],
        chainTop:   [[0, 2, 1175, 3, 115, 1], [3, 2, 1568, 5, 115, 1]],
        rankB:      [[0, 2, 523, 8, 110, 1]],
        rankA:      [[0, 2, 659, 4, 120, 1], [4, 2, 784, 8, 125, 1]],
        rankS:      [[0, 2, 784, 4, 125, 1], [4, 2, 988, 4, 125, 1], [4, 2, 1319, 10, 130, 1]]
      };
      /* chain steps climb a major pentatonic scale, one bell per filing: steps 2 to 7 here, step 8 and up play chainTop */
      const CHAINUP = [[[0, 2, 523, 3, 100, 1]], [[0, 2, 587, 3, 100, 1]], [[0, 2, 659, 3, 105, 1]], [[0, 2, 784, 3, 105, 1]],
        [[0, 2, 880, 3, 110, 1]], [[0, 2, 1047, 3, 110, 1]]];
      function play(rows) { snd.seq(rows); }
      function playHit(rows) { if (S.hitT === S.tick) return; S.hitT = S.tick; snd.seq(rows); }
      function musicFile(slot) {
        const f = MUSIC.files;
        if (slot >= 0 && slot < f.length && f[slot]) return f[slot];
        return f[MS_TITLE] || null;
      }
      function wantMusic(slot) {
        if (slot === MS_BOSS && !MUSIC.files[MS_BOSS]) return;   // no boss track yet: the quarter keeps playing
        const file = slot < 0 ? null : musicFile(slot);
        if (file === null) { if (S.musicOn) { snd.musicStop(30); S.musicOn = false; S.musicSlot = -1; } return; }
        if (!S.musicOn || S.musicSlot !== slot) { snd.music(file); S.musicOn = true; S.musicSlot = slot; }
      }

      /* =================================================================
         HELPERS
         ================================================================= */
      function mn(a, b) { return a < b ? a : b; }
      function ab(a) { return a < 0 ? -a : a; }
      function mx(a, b) { return a > b ? a : b; }
      function pad(n, w) { let s = "" + n; while (s.length < w) s = "0" + s; return s; }
      function nearPx(ax, ay, bx, by, hw, hh) { return fx.abs((ax >> 8) - (bx >> 8)) < hw && fx.abs((ay >> 8) - (by >> 8)) < hh; }
      function addScore(n) {
        if (S.loop) n = n * 2;
        S.score += n; if (S.score > 9999999) S.score = 9999999;
        if (S.score >= S.nextExtend) { S.nextExtend += EXTEND_EVERY; if (S.clients < CLIENTS_MAX) { S.clients++; pop(drone.x, drone.y - 16 * ONE, "EXTEND", PAL.mint); play(SFX.extend); } }
      }
      function oldestPop() { let k = 0; for (let i = 1; i < pops.length; i++) if (pops[i].t < pops[k].t) k = i; return k; }
      function oldestBoom() { let k = 0; for (let i = 1; i < booms.length; i++) if (booms[i].t < booms[k].t) k = i; return booms[k]; }
      function pop(x, y, text, col) {
        let pi = -1;
        for (let i = 0; i < pops.length; i++) if (!pops[i].alive) { pi = i; break; }
        if (pi < 0) pi = oldestPop();
        const p = pops[pi];
        /* a pop that would land on top of a live one in the same spot climbs above it, so both stay readable */
        for (let tries = 0; tries < 6; tries++) {
          let hit = false;
          for (let i = 0; i < pops.length; i++) {
            const q = pops[i];
            if (q.alive && q !== p && ab(q.x - x) < 44 * ONE && ab(q.y - y) < 9 * ONE) { hit = true; break; }
          }
          if (!hit) break;
          y -= 9 * ONE;
        }
        p.alive = true; p.x = x; p.y = y; p.text = text; p.col = col; p.t = POP_TICKS; p.tag = 0;
        return pi;
      }
      function boom(x, y) {
        let b = null;
        for (let i = 0; i < booms.length; i++) if (!booms[i].alive) { b = booms[i]; break; }
        if (!b) b = oldestBoom();
        b.alive = true; b.x = x; b.y = y; b.t = BOOM_TICKS;
      }
      function showText(idx) { S.textIdx = idx; S.textT = TEXT_TICKS; }
      function currentSprite(e) { return EV_SPR[e.type][(S.tick >> 3) & 1]; }

      /* =================================================================
         SCROLL
         One 320 x 480 surface as a ring of ten 48 row bands. The screen shows 224 rows
         of it; when the top of the screen crosses into a new band, the band after that
         is unpacked into the slot that just left the bottom, so the city never repeats
         and the unpacking is never seen. The build renders every band of a quarter
         (tools/evaders-scenery) and packs each on its own into the quarter's bank, so a
         band is a function of its number alone and an appeal rewind shows the same city.
         Stored band k of a bank is world band top - k; bands count downward from 0 as
         the drone climbs.
         ================================================================= */
      const BG = gfx.surface(BG_W, BG_H);
      const BGD = BG.data;
      let bank = null;                     // the quarter's backdrop, or null where no bank was loaded (the unit tests)
      const BANK_KEY = ["0", "1", "2", "3"];   // string keys, so jsc reads the banks off the SD card
      function loadBank(n) { bank = BANKS && n >= 0 && n < 4 && BANKS[BANK_KEY[n]] ? BANKS[BANK_KEY[n]] : null; }
      /* The ring counts its bands as they are scrolled, b; the picture in band b is world band b + bandOff.
         Over a boss with an arena the bands it scrolls are the arena's, round and round: the first of them is
         world band arenaBase, where ring band arenaRing was when the boss arrived. */
      function worldBand(b) {
        if (S.arena !== 0) { const k = S.arenaRing - b; if (k >= 0) return S.arenaBase - (k % S.arenaN); }
        return b + S.bandOff;
      }
      function paintBand(slot, rb) {
        const o = slot * BAND_BYTES, b = worldBand(rb);
        if (!bank) { for (let i = 0; i < BAND_BYTES; i++) BGD[o + i] = PAL.bg; return; }
        let k = bank.top - b;
        if (k < 0) k = 0;
        if (k >= bank.n) k = k % bank.n;   // only the title scrolls past a quarter's end
        unpackBand(bank.data, bank.offs[k], BGD, o, BAND_BYTES);
      }
      function slotOf(b) { return ((b % BANDS) + BANDS) % BANDS; }

      /* =================================================================
         LIGHT
         The scenery's 48 colours are the hour. A quarter may carry keyframes, a block of
         colours at a distance, and the bank is blended between the two it is flying
         between in 32 steps; and cycles, slots that step through a few colours on the
         tick (glitter on the water, the signs). Both are functions of the distance and
         the tick alone, so an appeal comes back to the same light. Shadows are the other
         half: a table a quarter that sends each scenery colour to its shaded one, which
         gfx.shade applies under a mask.
         ================================================================= */
      const LUT_DARK = [null, null, null, null], LUT_LITE = [null, null, null, null];
      const cyclePhase = new Int32Array(8);
      let lightKey = -1;
      function lightReset() {
        lightKey = -1;
        for (let i = 0; i < cyclePhase.length; i++) cyclePhase[i] = -1;
        LUT_DARK[0] = SHADE.dark[S.stage]; LUT_LITE[2] = SHADE.lite[S.stage];
      }
      function applyLight() {
        const L = stage.light, n = L.length >> 1;
        let changed = false;
        if (n > 1) {
          let seg = 0;
          while (seg + 2 < n && S.dist >= L[(seg + 1) << 1]) seg++;
          const a0 = L[seg << 1], a1 = L[(seg + 1) << 1];
          const k = S.dist <= a0 ? 0 : (S.dist >= a1 ? 32 : fx.div((S.dist - a0) << 5, a1 - a0) >> 8);
          const key = (seg << 6) | k;
          if (key !== lightKey) {
            lightKey = key; changed = true;
            const p = A.scenery.blocks[L[(seg << 1) + 1]], q = A.scenery.blocks[L[((seg + 1) << 1) + 1]], base = A.scenery.base;
            for (let i = 0; i < A.scenery.count; i++) {
              const j = i * 3;
              gfx.palSet(base + i, p[j] + (((q[j] - p[j]) * k) >> 5), p[j + 1] + (((q[j + 1] - p[j + 1]) * k) >> 5), p[j + 2] + (((q[j + 2] - p[j + 2]) * k) >> 5));
            }
          }
        }
        const C = stage.cycles;
        for (let i = 0; i < C.length; i++) {
          const cy = C[i], ph = (fx.div(S.tick, cy.every) >> 8) % cy.n;
          if (ph !== cyclePhase[i] || changed) { cyclePhase[i] = ph; gfx.palSet(cy.slot, cy.rgb[ph * 3], cy.rgb[ph * 3 + 1], cy.rgb[ph * 3 + 2]); }
        }
      }
      function bgInit(fromPx) {
        S.bgPix = fromPx; S.bgLast = 0; S.arena = 0; S.bandOff = 0;
        S.topBand = -(fx.div(fromPx + BAND_H - 1, BAND_H) >> 8);
        S.bgRow = -fromPx - S.topBand * BAND_H;
        S.topSlot = slotOf(S.topBand);
        for (let k = 0; k < 5; k++) paintBand(slotOf(S.topBand + k), S.topBand + k);
        paintBand(slotOf(S.topBand - 1), S.topBand - 1);
      }
      function bgScroll(px) {
        for (let i = 0; i < px; i++) {
          S.bgPix++;
          if (--S.bgRow < 0) {
            S.bgRow = BAND_H - 1; S.topBand--; S.topSlot = S.topSlot === 0 ? BANDS - 1 : S.topSlot - 1;
            paintBand(slotOf(S.topBand - 1), S.topBand - 1);
          }
        }
      }
      /* A boss with an arena: the script clock holds at its arrival but the ground goes on moving, over the
         arena's bands in a loop. When it is gone the ring is showing some part of that loop, which is also a
         stretch of the real quarter (the arena is the bands straight above the boss's arrival), so the numbering
         is slid to say so and the clock set to match; nothing on screen changes and the script takes up from there. */
      function arenaStart(n, at) {
        S.arena = 1; S.arenaN = n; S.arenaBase = -(fx.div(at, BAND_H) >> 8) - 1; S.arenaRing = S.arenaBase - S.bandOff; S.arena24 = 0; S.arenaPix = 0;
      }
      function arenaEnd() {
        const k = S.arenaRing - S.topBand;                       // which arena band is at the top of the screen; -1 before the first
        if (k >= 0) S.bandOff = S.arenaBase - S.arenaRing + k - (k % S.arenaN);
        S.arena = 0;
        S.dist = -(S.topBand + S.bandOff) * BAND_H - S.bgRow; S.dist24 = S.dist << 8;
      }
      function updateScroll() {
        if (S.arena !== 0) {
          if (!boss.alive) arenaEnd();
          else {
            if (boss.state === BS_LANDING || boss.state === BS_DONE) return;     // it comes to rest on ground that has stopped
            S.arena24 += S.speed;
            const apx = (S.arena24 >> 8) - S.arenaPix;
            S.arenaPix = S.arena24 >> 8;
            if (apx > 0) bgScroll(apx);
            return;
          }
        }
        if (boss.alive) return;              // the script and the picture hold while a boss without an arena flies
        S.dist24 += S.speed;
        const px = (S.dist24 >> 8) - S.dist;
        S.dist = S.dist24 >> 8;
        if (px > 0) bgScroll(px);
      }

      /* =================================================================
         SCRIPT
         The stage events, keyed by dist. A spawn event arms a spawner, which releases
         its group one member every spacing ticks (or all at once with a spread).
         ================================================================= */
      function newGroup(total) {
        const g = groups[groupNext]; groupNext = (groupNext + 1) % GROUP_POOL;
        g.total = total; g.alive = 0; g.filed = 0; g.open = true;
        return (groupNext + GROUP_POOL - 1) % GROUP_POOL;
      }
      function armSpawner(ev) {
        const E = stage.events;
        for (let i = 0; i < spawners.length; i++) {
          const sp = spawners[i];
          if (sp.active) continue;
          sp.active = true; sp.pat = E[ev + 2]; sp.type = E[ev + 3]; sp.count = E[ev + 4] + ((S.loop && E[ev + 8] === 0 && E[ev + 4] < (S.stage === 3 ? 8 : 5)) ? 1 : 0); sp.left = sp.count; sp.gap = E[ev + 5];
          sp.ex = E[ev + 6]; sp.ey = E[ev + 7]; sp.spread = E[ev + 8]; sp.flags = E[ev + 9] ^ (S.loop ? EFLAG_MIRROR : 0); sp.gapT = 1;   /* year 2 flies the waves from the other side */
          sp.group = newGroup(sp.count * ((sp.flags & EFLAG_BOTH) ? 2 : 1));
          return true;
        }
        return false;
      }
      function spawnEnemy(type, pat, ex, ey, mir, group) {
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (e.alive) continue;
          const side = PATS.side[pat] === 1;
          e.alive = true; e.type = type; e.pat = pat; e.seg = 0; e.pt = 0; e.mir = mir ? -1 : 1;
          e.x = (mir ? W - ex : ex) * ONE; e.y = side ? ey * ONE : EN_ENTRY_Y;
          e.segX = e.x; e.segY = e.y;
          e.volley = (PATS.segs[PATS.off[pat] * SEG_STRIDE + 7] & SFLAG_V) ? 1 : 0;
          e.hp = ENEMIES[type].hp; e.flash = 0; e.hold = 0; e.group = group; e.life = EN_LIFE; e.carry = 0;
          e.fireT = ENEMIES[type].shotEvery + (i & 3) * 8;
          if (group >= 0) groups[group].alive++;
          return e;
        }
        return null;
      }
      function runSpawner(sp) {
        if (--sp.gapT > 0) return;
        const i = sp.count - sp.left;
        if (sp.spread) {
          /* a squad: every member at once, fanned by spread px */
          for (let k = 0; k < sp.count; k++) {
            const ox = (sp.spread * (2 * k - sp.count + 1)) >> 1;
            spawnEnemy(sp.type, sp.pat, sp.ex + ox, sp.ey, (sp.flags & EFLAG_MIRROR) !== 0, sp.group);
            if (sp.flags & EFLAG_BOTH) spawnEnemy(sp.type, sp.pat, sp.ex + ox, sp.ey, true, sp.group);
          }
          sp.left = 0;
        } else {
          const e = spawnEnemy(sp.type, sp.pat, sp.ex, sp.ey, (sp.flags & EFLAG_MIRROR) !== 0, sp.group);
          if (!e) { sp.gapT = 1; return; }
          if (sp.flags & EFLAG_BOTH) spawnEnemy(sp.type, sp.pat, sp.ex, sp.ey, true, sp.group);
          sp.left--; sp.gapT = sp.gap > 0 ? sp.gap : 1;
        }
        if (i === 0) play(SFX.dive);
        if (sp.left <= 0) sp.active = false;
      }
      function fireEvent(ev) {
        const E = stage.events, op = E[ev + 1], a = E[ev + 2];
        if (op === OP_SPAWN) { if ((E[ev + 9] & EFLAG_Y2) !== 0 && !S.loop) return true; return armSpawner(ev); }   /* year2 rows fly in tax year 2 only */
        if (op === OP_MIDBOSS) { startBoss(a, 1); S.introT = MID_INTRO_TICKS; S.stopT = MID_INTRO_TICKS; S.introBig = 0; if (BOSSES[a].arena > 0) arenaStart(BOSSES[a].arena, E[ev]); return true; }
        if (op === OP_BOSS) { flushEnemies(); startBoss(a, 2); S.mode = MODE_BOSS; S.introT = INTRO_TICKS; S.stopT = INTRO_TICKS; S.introBig = 1; return true; }
        if (op === OP_GROUND) { for (let i = 0; i < E[ev + 4]; i++) spawnGround(a, E[ev + 3] + i * E[ev + 5], E[ev] + i * E[ev + 6]); return true; }
        if (op === OP_SPEED) { S.speed = a; return true; }
        if (op === OP_CHECK) { S.checkpoint = E[ev]; if (E[ev] > 0) { pop(160 * ONE, 60 * ONE, "CHECKPOINT", PAL.mint); play(SFX.checkpoint); } return true; }
        if (op === OP_TEXT) { showText(a); return true; }
        if (op === OP_MUSIC) { wantMusic(a); return true; }
        if (op === OP_PALETTE) { loadScenery(gfx, a); return true; }
        return true;
      }
      function updateScript() {
        const E = stage.events;
        while (E[S.cursor * EV_STRIDE + 1] !== OP_END && E[S.cursor * EV_STRIDE] <= S.dist && !boss.alive) {
          if (!fireEvent(S.cursor * EV_STRIDE)) break;   // no free spawner: wait a tick
          S.cursor++;
        }
        for (let i = 0; i < spawners.length; i++) if (spawners[i].active) runSpawner(spawners[i]);
      }
      /* fast forward the cursor to dist without firing anything but speed, palette and music */
      function seekScript(dist) {
        const E = stage.events;
        S.cursor = 0;
        while (E[S.cursor * EV_STRIDE + 1] !== OP_END && E[S.cursor * EV_STRIDE] < dist) {
          const op = E[S.cursor * EV_STRIDE + 1], a = E[S.cursor * EV_STRIDE + 2];
          if (op === OP_SPEED) S.speed = a; else if (op === OP_PALETTE) loadScenery(gfx, a); else if (op === OP_MUSIC) wantMusic(a);
          S.cursor++;
        }
      }
      /* every live enemy jumps to its leave, for the end boss's entrance */
      function flushEnemies() {
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e.alive) continue;
          e.seg = PATS.len[e.pat] - 1; e.pt = 0; e.segX = e.x; e.segY = e.y; e.volley = 0;
        }
        for (let i = 0; i < spawners.length; i++) spawners[i].active = false;
      }

      /* =================================================================
         ENEMIES
         ================================================================= */
      function enemyShoot(e, kind, n, speed) {
        if (kind === 1 && S.loop) aimBullet(BK_LETTER, e.x, e.y + 8 * ONE, speed);   // tax year 2: the shell company aims
        else if (kind === 1) fireBullet(BK_NOTICE, e.x, e.y + 8 * ONE, 0, speed);
        else if (kind === 2) { aimBullet(BK_LETTER, e.x, e.y + 8 * ONE, speed); if (S.loop && S.stage === 0) aimBullet(BK_LETTER, e.x, e.y + 8 * ONE, speed + (speed >> 1)); }   // year 2 Q1: a second, faster letter follows the same line
        else if (kind === 3) { fanBullets(BK_PELLET, e.x, e.y + 8 * ONE, n, speed, 24); }   // year 2 wallets add an aimed letter
      }
      function updateEnemies(frozen) {
        const beamX = drone.x >> 8, beamOn = S.beamOn;
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e.alive) continue;
          if (e.flash > 0) e.flash--;
          if (frozen) continue;
          const T = ENEMIES[e.type];
          /* the beam holds a capturable scheme: its clock crawls and the hold counts up */
          let held = false;
          if (beamOn && T.capturable && wing.state === 0) {
            const ex = e.x >> 8, ey = e.y >> 8;
            if (fx.abs(ex - beamX) <= BEAM_HW && ey > BEAM_TOP && ey < (drone.y >> 8) - 8) { held = true; if (++e.hold >= BEAM_HOLD) { captureEnemy(e); continue; } }
          }
          if (!held && e.hold > 0) e.hold--;
          const r = pathStep(e, held ? BEAM_SLOW : T.speed, e.mir, drone.x, fx.sin, fx.cos);
          if (r === 2 || --e.life <= 0) { leaveEnemy(e); continue; }
          const flags = segFlags(e);
          if (T.shotKind > 0 && (flags & SFLAG_F) && (e.y >> 8) > HUD_H + 4 && (e.y >> 8) < (drone.y >> 8) - 24) {
            if (--e.fireT <= 0) { enemyShoot(e, T.shotKind, T.shotN, T.shotSpeed); e.fireT = (S.loop && S.stage === 0) ? T.shotEvery >> 1 : T.shotEvery; }   // year 2 Q1 shoots twice as often
          }
          if (S.loop && e.type === 4 && VAN_AIM[S.stage] > 0 && ((i & 1) === 0 || S.stage === 0) && (e.y >> 8) > HUD_H + 4 && (e.y >> 8) < (drone.y >> 8) - 24 && --e.fireT <= 0) { aimBullet(BK_LETTER, e.x, e.y + 8 * ONE, 256); e.fireT = VAN_AIM[S.stage]; }   // year 2: cash in hand aims too
          if (e.volley && T.shotKind > 0) { e.volley = 0; enemyShoot(e, T.shotKind, T.shotN, T.shotSpeed); }
          /* contact */
          if (S.respawnT === 0 && nearPx(e.x, e.y, drone.x, drone.y, EN_HW + DRONE_HW - 3, EN_HH + DRONE_HH - 2)) {
            hurtDrone(T.contact >= 4 ? HK_HEAVY : (e.type === 6 ? HK_NUDGE : HK_CONTACT));
            boom(e.x, e.y); play(SFX.contact); leaveEnemy(e); continue;
          }
        }
      }
      function leaveEnemy(e) {
        e.alive = false;
        if (e.group >= 0) { const g = groups[e.group]; g.alive--; g.open = false; }
      }
      function fileEnemy(e, byShot) {
        const T = ENEMIES[e.type];
        if (--e.hp > 0) { e.flash = 4; playHit(SFX.clink); if (byShot) S.shotsHit++; return; }
        const mult = (e.type === S.chainType) ? chainMult(S.chain + 1) : chainMult(1);
        if (e.type === S.chainType) S.chain++; else { S.chain = 1; S.chainType = e.type; }
        S.chainT = CHAIN_IDLE;
        if (S.chain > S.bestChain) S.bestChain = S.chain;
        const bonus = (segFlags(e) & SFLAG_D) !== 0;
        const pts = scoreFor(e.type, bonus, mult);
        addScore(pts);
        boom(e.x, e.y);
        /* chain kills a few ticks apart join one running line instead of stacking a pop each */
        const cp = pops[S.cpI];
        if (mult > 1 && cp.alive && cp.tag === 1 && POP_TICKS - cp.t < 24) {
          S.cpSum += pts; cp.text = "CHAIN X" + mult + "  +" + S.cpSum; cp.x = e.x; cp.y = e.y - 10 * ONE; cp.t = POP_TICKS;
        } else {
          const k = pop(e.x, e.y - 10 * ONE, (bonus ? "MID LOOP " : "") + pts + (mult > 1 ? " X" + mult : ""), mult > 1 ? PAL.amber : PAL.white);
          if (mult > 1) { S.cpI = k; S.cpSum = pts; pops[k].tag = 1; }
        }
        if (byShot) S.shotsHit++;
        S.filed++;
        playHit(SFX.hit);
        if (S.chain >= 8) play(SFX.chainTop); else if (S.chain > 1) play(CHAINUP[S.chain - 2]);
        let forced = false;
        if (e.group >= 0) {
          const g = groups[e.group];
          g.alive--; g.filed++;
          if (g.open && g.alive === 0 && g.filed === g.total && g.total >= 2) { addScore(SQUAD_BONUS); pop(e.x, e.y - 20 * ONE, "SQUAD " + SQUAD_BONUS, PAL.mint); play(SFX.squad); forced = true; }
        }
        dropFrom(e, forced);
        e.alive = false;
      }
      function dropFrom(e, forced) {
        const T = ENEMIES[e.type];
        if (T.dropChance === 0 && !forced) return;
        S.sinceDrop++;
        let go = forced || S.sinceDrop >= (S.shotLvl === 0 ? PITY_LOW : 14);
        if (!go && rng.range(256) < T.dropChance) go = true;
        if (!go) return;
        let kind = dropRoll(e.type, rng.range(16));
        if (kind < 0) kind = rng.range(4);
        if (S.shotLvl === 0 && kind !== PK_HEALTH) kind = PK_SHOT;   // a single shot is the weakest the drone gets: the next reward mends it
        spawnPickup(kind, e.x, e.y);
        S.sinceDrop = 0;
      }

      /* =================================================================
         GROUND
         An evader's assets, on the ground and scrolling with it (src/grounds.js). One is placed by a
         script event and stands at a ground distance, d24, counted on the ring's own scroll counter,
         so it moves with the picture through a freeze and over an arena with no code of its own; a van
         adds its own speed. The drone's shot files one, and a filed asset's stamp is written into the
         ring itself, where it scrolls away with the city and is gone when that band is next unpacked.
         ================================================================= */
      function groundY(g) { return HUD_H + S.bgPix - (g.d24 >> 8); }
      function spawnGround(kind, x, at) {
        const G = GROUNDS[kind];
        for (let i = 0; i < grounds.length; i++) {
          const g = grounds[i];
          if (g.alive) continue;
          g.alive = true; g.kind = kind; g.x = x; g.hp = G.hp; g.flash = 0; g.fireT = G.fireEvery;
          g.d24 = (S.bgPix + (at - S.dist) + G.hh + 2) << 8;         // just over the top edge when the script passes at
          return;
        }
      }
      function stampGround(x, y) {
        const spr = SPR.stamp[0], row0 = S.topSlot * BAND_H + S.bgRow;
        for (let j = 0; j < spr.h; j++) {
          const sy = y - spr.ay + j - HUD_H;
          if (sy < 0 || sy >= PLAY_H) continue;
          let r = row0 + sy;
          if (r >= BG_H) r -= BG_H;
          for (let i = 0; i < spr.w; i++) { const v = spr.data[j * spr.w + i], sx = x - spr.ax + i; if (v !== 0 && sx >= 0 && sx < BG_W) BGD[r * BG_W + sx] = v; }
        }
      }
      function fileGround(g, hits) {
        const G = GROUNDS[g.kind];
        g.hp -= hits;
        if (g.hp > 0) { g.flash = 4; playHit(SFX.clink); return; }
        const gy = groundY(g), x = g.x * ONE, y = gy * ONE;
        addScore(G.points); S.filed++; S.assets++;
        if (S.chain > 0) S.chainT = CHAIN_IDLE;                    // an asset keeps a chain alive and adds nothing to it
        boom(x, y); S.glowX = g.x; S.glowY = gy; S.glowT = 8;
        pop(x, y - 10 * ONE, G.name + " " + G.points, PAL.amber);
        stampGround(g.x, gy);
        if (G.drop) spawnPickup(rng.range(4), x, y);
        play(SFX.stamp);
        g.alive = false;
      }
      function updateGrounds() {
        for (let i = 0; i < grounds.length; i++) {
          const g = grounds[i];
          if (!g.alive) continue;
          const G = GROUNDS[g.kind];
          g.d24 += G.speed;
          if (g.flash > 0) g.flash--;
          const y = groundY(g);
          if (y > H + G.hh + 4) { g.alive = false; continue; }
          if (G.fireEvery > 0 && y > HUD_H + 12 && y < 184 && S.respawnT === 0 && --g.fireT <= 0) { g.fireT = G.fireEvery; if (G.fan) fanBullets(BK_PELLET, g.x * ONE, y * ONE, G.fan, 256, 24); else aimBullet(BK_LETTER, g.x * ONE, y * ONE, 256); }
        }
      }
      /* smoke off a boss that has taken half its hits, more of it at a quarter. Looks only: placed from the tick, no generator. */
      function updatePuffs() {
        for (let i = 0; i < puffs.length; i++) { const p = puffs[i]; if (!p.alive) continue; p.t++; p.y -= 72; p.x -= 40; if (p.t >= 36) p.alive = false; }
        if (!boss.alive || boss.state === BS_DONE || boss.sub === 99 || boss.hp * 2 > boss.hpMax) return;
        if (S.tick % (boss.hp * 4 <= boss.hpMax ? 5 : 11) !== 0) return;
        const bs = BOSSES[boss.kind];
        let p = puffs[0];
        for (let i = 0; i < puffs.length; i++) { if (!puffs[i].alive) { p = puffs[i]; break; } if (puffs[i].t > p.t) p = puffs[i]; }
        p.alive = true; p.t = 0;
        p.x = boss.x + (((S.tick * 37) % bs.hw) - (bs.hw >> 1)) * ONE;
        p.y = boss.y + (((S.tick * 23) % bs.hh) - (bs.hh >> 1)) * ONE;
      }

      /* =================================================================
         SHOTS
         The drone's disclosures go up; every enemy bullet comes down through one pool.
         ================================================================= */
      function fire() {
        const t = shotTable(S.shotLvl);
        let free = 0;
        for (let i = 0; i < SHOT_POOL; i++) if (!shots[i].alive) free++;
        if (free < t.count) return;
        let k = 0;
        for (let i = 0; i < SHOT_POOL && k < t.count; i++) {
          const sh = shots[i];
          if (sh.alive) continue;
          sh.alive = true; sh.x = drone.x + t.dx[k] * ONE; sh.y = drone.y - 8 * ONE; sh.vx = t.vx[k]; sh.vy = -t.vy; k++;
        }
        if (wing.state === 2) for (let i = SHOT_POOL, w = 0; i < shots.length; i++, w++) { const sh = shots[i]; if (sh.alive) continue; sh.alive = true; sh.x = wing.x + (w === 0 ? -3 : 3) * ONE; sh.y = drone.y - 6 * ONE; sh.vx = 0; sh.vy = -t.vy; }
        S.shotsFired++; play(SFX.shoot);
      }
      function fireBullet(kind, x, y, vx, vy) {
        if (S.loop) { vx += (vx >> 3) + (vx >> 4); vy += (vy >> 3) + (vy >> 4); }   // tax year 2: about a fifth faster
        for (let i = 0; i < bullets.length; i++) {
          const q = bullets[i];
          if (q.alive) continue;
          q.alive = true; q.kind = kind; q.x = x; q.y = y; q.vx = vx; q.vy = vy; return q;
        }
        return null;
      }
      function aimBullet(kind, x, y, speed) {
        const dx = drone.x - x, dy = drone.y - y;
        const d = mx(1, fx.dist(dx, dy) >> 8);
        fireBullet(kind, x, y, fx.div(dx >> 8, d) * speed >> 8, fx.div(dy >> 8, d) * speed >> 8);
        play(SFX.letter);
      }
      function fanBullets(kind, x, y, n, speed, step) {
        const a0 = 64 - ((step * (n - 1)) >> 1);
        for (let k = 0; k < n; k++) { const a = (a0 + k * step) & 255; fireBullet(kind, x, y, (speed * fx.cos(a)) >> 8, (speed * fx.sin(a)) >> 8); }
        play(SFX.pellet);
      }
      function bossOpenAt(shotY) {
        const bs = BOSSES[boss.kind];
        if (boss.allOpen) return true;
        if ((bs.steel & 1) && boss.state !== BS_OPEN) return false;
        if (bs.steel & 2) { const row = (shotY >> 8) - ((boss.y >> 8) - bs.hh); if (row < bs.weakY0 || row > bs.weakY1) return false; }
        return true;
      }
      function updateShots() {
        for (let k = 0; k < shots.length; k++) {
          const sh = shots[k];
          if (!sh.alive) continue;
          sh.x += sh.vx; sh.y += sh.vy;
          if (sh.y < SHOT_TOP || (sh.x >> 8) < 0 || (sh.x >> 8) > W) { sh.alive = false; continue; }
          let hit = false;
          for (let i = 0; i < enemies.length && !hit; i++) {
            const e = enemies[i];
            if (e.alive && (e.y >> 8) > HUD_H - 4 && nearPx(sh.x, sh.y, e.x, e.y, EN_HW + 2, EN_HH + 3)) { fileEnemy(e, true); hit = true; }
          }
          for (let i = 0; i < bullets.length && !hit; i++) {
            const q = bullets[i];
            if (q.alive && (q.kind === BK_SHELL || q.kind === BK_SMALL) && nearPx(sh.x, sh.y, q.x, q.y, q.kind === BK_SHELL ? 7 : 4, q.kind === BK_SHELL ? 7 : 4)) { hit = true; S.shotsHit++; splitShell(q); }
          }
          if (!hit && boss.alive && boss.state !== BS_LANDING && boss.state !== BS_DONE && boss.sub !== 99) {
            const bs = BOSSES[boss.kind];
            if (nearPx(sh.x, sh.y, boss.x, boss.y, bs.hw, bs.hh)) {
              hit = true;
              if (bossOpenAt(sh.y)) {
                boss.hp--; boss.flash = 4; S.shotsHit++; playHit(SFX.heavy);
                if (bs.lift) { boss.baseY -= bs.lift * ONE; if (boss.baseY < 40 * ONE) boss.baseY = 40 * ONE; }
                if (boss.hp <= 0) bossFiled(bs);
              } else { playHit(SFX.clink); pop(sh.x, sh.y - 6 * ONE, "STEEL", PAL.dim); }
            }
          }
          /* what is on the ground is hit last: anything in the air over it takes the shot */
          for (let i = 0; i < grounds.length && !hit; i++) {
            const g = grounds[i];
            if (!g.alive) continue;
            const G = GROUNDS[g.kind], gy = groundY(g);
            if (gy > HUD_H + 2 && nearPx(sh.x, sh.y, g.x * ONE, gy * ONE, G.hw + 2, G.hh + 3)) { hit = true; S.shotsHit++; fileGround(g, 1); }
          }
          if (hit) sh.alive = false;
        }
      }
      /* The Penalty Notice. It goes straight up from the drone and through everything: each scheme and each
         asset in its path takes its hits once, a boss takes it once (on its underside, so a weak point there
         counts), and every bullet it touches is struck out for a few points. One in the air at a time. */
      function fireBlast(big) {
        tipDone(8);
        blast.alive = true; blast.x = drone.x; blast.y = drone.y - 14 * ONE; blast.big = big; blast.mask = 0; blast.gmask = 0; blast.boss = false;
        S.blasts++; if (boss.alive) S.bossBomb++; play(big ? SFX.blastBig : SFX.blast);
      }
      function updateBlast() {
        if (!blast.alive) return;
        blast.y -= BLAST_VY;
        if (blast.y < SHOT_TOP - 16 * ONE) { blast.alive = false; return; }
        const hw = blast.big ? BLAST_HW_L : BLAST_HW_S, hits = blast.big ? BLAST_HITS_L : BLAST_HITS_S;
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e.alive || (blast.mask & (1 << i)) !== 0 || (e.y >> 8) <= HUD_H - 4) continue;
          if (!nearPx(blast.x, blast.y, e.x, e.y, hw + EN_HW, 10 + EN_HH)) continue;
          blast.mask |= (1 << i);
          for (let k = 0; k < hits && e.alive; k++) fileEnemy(e, k === 0);
        }
        for (let i = 0; i < bullets.length; i++) {
          const q = bullets[i];
          if (q.alive && nearPx(blast.x, blast.y, q.x, q.y, hw + 3, 12)) { q.alive = false; addScore(CANCEL_PTS); S.cancelled++; boom(q.x, q.y); }
        }
        if (!blast.boss && boss.alive && boss.state !== BS_LANDING && boss.state !== BS_DONE && boss.sub !== 99) {
          const bs = BOSSES[boss.kind];
          if (nearPx(blast.x, blast.y, boss.x, boss.y, bs.hw + hw, bs.hh + 10)) {
            blast.boss = true;
            if (bossOpenAt(mn(blast.y, boss.y + (bs.hh - 1) * ONE))) {
              boss.hp -= blast.big ? BLAST_BOSS_L : BLAST_BOSS_S; boss.flash = 8; S.shotsHit++; playHit(SFX.heavy);
              if (bs.lift) { boss.baseY -= bs.lift * ONE; if (boss.baseY < 40 * ONE) boss.baseY = 40 * ONE; }
              if (boss.hp <= 0) { boss.hp = 0; bossFiled(bs); }
            } else { playHit(SFX.clink); pop(blast.x, blast.y - 6 * ONE, "STEEL", PAL.dim); }
          }
        }
        for (let i = 0; i < grounds.length; i++) {
          const g = grounds[i];
          if (!g.alive || (blast.gmask & (1 << i)) !== 0) continue;
          const G = GROUNDS[g.kind], gy = groundY(g);
          if (gy > HUD_H + 2 && nearPx(blast.x, blast.y, g.x * ONE, gy * ONE, hw + G.hw, 10 + G.hh)) { blast.gmask |= (1 << i); fileGround(g, hits); }
        }
      }
      function updateBullets() {
        for (let i = 0; i < bullets.length; i++) {
          const q = bullets[i];
          if (!q.alive) continue;
          q.x += q.vx; q.y += q.vy;
          const px = q.x >> 8, py = q.y >> 8;
          if (q.kind === BK_SHELL || q.kind === BK_SMALL) { if (px < 4 || px > W - 4) q.vx = -q.vx; }
          if (py > H + 8 || py < HUD_H - 12 || px < -12 || px > W + 12) { q.alive = false; continue; }
          if (S.respawnT === 0 && nearPx(q.x, q.y, drone.x, drone.y, DRONE_HW, DRONE_HH + 2)) { q.alive = false; hurtDrone(HK_BULLET); continue; }
          if (wing.state === 2 && nearPx(q.x, q.y, wing.x, drone.y, 6, 6)) { q.alive = false; loseWing(); }
        }
      }
      function splitShell(q) {
        boom(q.x, q.y); playHit(SFX.hit);
        if (q.kind === BK_SHELL) {
          q.kind = BK_SMALL; q.vx = -SMALL_VX; q.vy = SMALL_VY;
          fireBullet(BK_SMALL, q.x, q.y, SMALL_VX, SMALL_VY);
          addScore(20); pop(q.x, q.y - 8 * ONE, "SPLIT", PAL.dim);
        } else { q.alive = false; addScore(40); }
      }
      function clearBullets() { for (let i = 0; i < bullets.length; i++) bullets[i].alive = false; }

      /* =================================================================
         PICKUPS
         ================================================================= */
      function spawnPickup(kind, x, y) {
        for (let i = 0; i < pickups.length; i++) {
          const p = pickups[i];
          if (p.alive) continue;
          p.alive = true; p.kind = kind; p.x = x; p.y = y; p.t = 0; return;
        }
      }
      /* First-play prompts: one line the first time a tool is useful, never again once it has been used. The save's last byte
         holds a bit per tool (1 beam, 2 excuse, 4 freeze, 8 charge); a tool is shown at most once a run, one at a time. */
      function tipDone(bit) {
        if (S.demo !== 0) return;
        if (S.tipId === bit) S.tipT = 0;
        if ((SAVE[SV_TIPS] & bit) === 0) { SAVE[SV_TIPS] = SAVE[SV_TIPS] | bit; con.save.write(SAVE); }
      }
      function tipShow(bit) {
        if (S.tipT > 0 || S.tipGap > 0 || (SAVE[SV_TIPS] & bit) !== 0 || (S.tipSeen & bit) !== 0) return;
        S.tipId = bit; S.tipT = TIP_TICKS; S.tipSeen = S.tipSeen | bit;
      }
      // two scripted tips per quarter (bit, dist); learnt tips are skipped by tipShow
      const VAN_AIM = [60, 0, 200, 160];
      const TIP_SEED = [2, 500, 4, 1400, 1, 600, 2, 1800, 8, 600, 4, 1800, 2, 600, 4, 1800];
      function updateTips() {
        if (S.yrT > 0) S.yrT--;
        if (S.demo !== 0) return;
        if (S.tipT > 0) { if (--S.tipT === 0) S.tipGap = 150; }
        else if (S.tipGap > 0) S.tipGap--;
        if (boss.alive || S.dist < 150) return;
        const sd = S.stage << 2;
        if (S.dist >= TIP_SEED[sd + 1]) tipShow(TIP_SEED[sd]);
        if (S.dist >= TIP_SEED[sd + 3]) tipShow(TIP_SEED[sd + 2]);
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e.alive || e.y < 56 * ONE || e.y > 150 * ONE) continue;
          if (ENEMIES[e.type].hp >= 6) tipShow(8);
          else if (ENEMIES[e.type].capturable) tipShow(1);
        }
      }
      function collect(p) {
        S.pickups++;
        if (p.kind === PK_SHOT) { if (S.shotLvl < 2) { S.shotLvl++; pop(p.x, p.y - 10 * ONE, "SHOT UP", FX.pickS); play(SFX.levelUp); } else { addScore(MAX_LEVEL_BONUS); pop(p.x, p.y - 10 * ONE, "" + MAX_LEVEL_BONUS, FX.pickS); play(SFX.pickup); } }
        else if (p.kind === PK_SPEED) { if (S.speedLvl < 2) { S.speedLvl++; pop(p.x, p.y - 10 * ONE, "SPEED UP", FX.pickV); play(SFX.levelUp); } else { addScore(MAX_LEVEL_BONUS); pop(p.x, p.y - 10 * ONE, "" + MAX_LEVEL_BONUS, FX.pickV); play(SFX.pickup); } }
        else if (p.kind === PK_SHIELD) { S.shieldHits = SHIELD_HITS; S.shieldT = SHIELD_TICKS; S.rankSh = 0; pop(p.x, p.y - 10 * ONE, "REASONABLE EXCUSE", FX.pickE); play(SFX.shieldUp); tipShow(2); }
        else { S.hp = mn(HP_MAX, S.hp + HEAL); pop(p.x, p.y - 10 * ONE, "HEALTH", FX.pickH); play(SFX.pickup); }
      }
      function updatePickups() {
        for (let i = 0; i < pickups.length; i++) {
          const p = pickups[i];
          if (!p.alive) continue;
          p.t++; p.y += PICK_VY;
          if ((p.y >> 8) > H + 8 || p.t > PICK_LIFE) { p.alive = false; continue; }
          if (S.respawnT === 0 && nearPx(p.x, p.y, drone.x, drone.y, DRONE_HW + 6, DRONE_HH + 7)) { p.alive = false; collect(p); }
        }
      }

      /* =================================================================
         PLAYER
         ================================================================= */
      function hurtDrone(kind) {
        if (S.invuln > 0 || S.respawnT > 0) return;
        if (S.god) { pop(drone.x, drone.y - 14 * ONE, "GOD", PAL.mint); return; }
        S.chain = 0; S.chainType = -1;
        if (S.shieldHits > 0) { S.shieldHits--; if (S.shieldHits === 0) S.shieldT = 0; pop(drone.x, drone.y - 14 * ONE, "EXCUSED", FX.pickE); play(SFX.shieldHit); tipDone(2); S.invuln = INVULN_HIT; return; }
        if (wing.state === 2) { loseWing(); S.invuln = INVULN_HIT; return; }
        S.hp -= damageFor(kind); S.clean = false; S.invuln = INVULN_HIT;
        play(SFX.hurt);
        if (S.hp > 0 && S.freezeStock > 0) tipShow(4);
        if (S.hp <= 0) { S.hp = 0; loseClient(); }
      }
      function loseWing() { boom(wing.x, drone.y); wing.state = 0; pop(wing.x, drone.y - 12 * ONE, "WINGMAN LOST", PAL.dim); play(SFX.hurt); }
      function loseClient() {
        S.clients--; S.lost++; S.stopT = STOP_LOST;
        boom(drone.x, drone.y); boom(drone.x - 8 * ONE, drone.y + 4 * ONE); boom(drone.x + 8 * ONE, drone.y - 4 * ONE);
        clearBullets();
        wing.state = 0; S.beamOn = false; S.beamT = 0; S.shieldHits = 0; S.shieldT = 0; snd.silence(2);
        S.charge = 0;
        S.shotLvl = mx(0, S.shotLvl - 1);
        pop(drone.x, drone.y - 14 * ONE, "CLIENT LOST", PAL.red);
        if (S.clients <= 0) { S.mode = MODE_LOST; S.hold = LOST_HOLD; if (S.practice === 0) saveRun(); play(SFX.lost); api.setStatus("Enquiry opened"); return; }
        S.respawnT = RESPAWN_TICKS;
      }
      function respawn() {
        drone.x = DRONE_HOME_X; drone.y = DRONE_HOME_Y; S.hp = HP_MAX; S.invuln = INVULN_SPAWN; S.freezeStock = FREEZE_STOCK;
      }
      function updatePlayer() {
        const held = con.input.held, take = con.input.take;
        if (S.respawnT > 0) { if (--S.respawnT === 0) respawn(); return; }
        const sp = speedFor(S.speedLvl);
        drone.bank = 0;
        if (held.left || (S.dm & 4) !== 0) { drone.x -= sp; drone.bank = -1; }
        if (held.right || (S.dm & 8) !== 0) { drone.x += sp; drone.bank = 1; }
        if (held.up || (S.dm & 1) !== 0) drone.y -= sp;
        if (held.down || (S.dm & 2) !== 0) drone.y += sp;
        drone.x = fx.clamp(drone.x, DRONE_MIN_X, DRONE_MAX_X);
        drone.y = fx.clamp(drone.y, DRONE_MIN_Y, DRONE_MAX_Y);
        if (S.fireT > 0) S.fireT--;
        if (take("a")) { S.autofire = !S.autofire; pop(drone.x, drone.y - 14 * ONE, S.autofire ? "AUTOFIRE ON" : "AUTOFIRE OFF", PAL.mint); play(SFX.confirm); }
        /* D charges the Penalty Notice and the drone holds its fire while it does; letting go sends it if it is armed */
        if (held.d && !S.beamOn) {
          if (S.charge < CHARGE_MAX) { S.charge++; if (S.charge === CHARGE_MIN) play(SFX.charged); else if (S.charge === CHARGE_MAX) play(SFX.chargedFull); }
        } else if (S.charge > 0) {
          if (S.charge >= CHARGE_MIN && !blast.alive) fireBlast(S.charge >= CHARGE_MAX);
          S.charge = 0;
        }
        if ((S.autofire || held.a) && S.fireT === 0 && S.charge === 0) { fire(); S.fireT = FIRE_EVERY; }
        if (take("c") && S.freezeStock > 0 && S.freezeT === 0) { S.freezeT = FREEZE_TICKS; S.freezeStock--; S.freezesUsed++; tipDone(4); if (boss.alive) S.bossBomb++; play(SFX.freeze); pop(160 * ONE, 100 * ONE, "TIME TO PAY", FX.freeze); }
        if (S.invuln > 0) S.invuln--;
        if (S.shieldT > 0 && --S.shieldT === 0) { S.shieldHits = 0; pop(drone.x, drone.y - 14 * ONE, "EXCUSE EXPIRED", PAL.dim); }
        if (S.chainT > 0 && --S.chainT === 0) { if (S.chain >= 3) play(SFX.chainEnd); S.chain = 0; S.chainType = -1; }
      }

      /* =================================================================
         BEAM
         ================================================================= */
      function updateBeam() {
        const want = con.input.held.b && S.beamCd === 0 && S.beamT < BEAM_MAX && wing.state === 0 && S.respawnT === 0;
        if (want) {
          S.beamOn = true; S.beamT++; if (S.beamT === 20) tipDone(1);
          snd.engine(2, 200 + ((S.tick & 15) << 2), 55, 0);
          if (S.beamT >= BEAM_MAX) { S.beamOn = false; S.beamCd = BEAM_CD; S.beamT = 0; }
        } else {
          if (S.beamOn) { S.beamCd = BEAM_CD; S.beamT = 0; }
          S.beamOn = false;
          snd.silence(2);
        }
        if (S.beamCd > 0 && !S.beamOn) S.beamCd--;
      }
      function captureEnemy(e) {
        wing.state = 1; wing.x = e.x; wing.y = e.y; wing.type = e.type;
        leaveEnemy(e);
        S.captures++;
        pop(wing.x, wing.y - 10 * ONE, "DISCLOSED " + CAPTURE_BONUS, PAL.mint); play(SFX.capture);
        addScore(CAPTURE_BONUS); S.hp = mn(HP_MAX, S.hp + CAPTURE_HEAL);
        S.beamOn = false; S.beamCd = BEAM_CD; S.beamT = 0; snd.silence(2);
      }
      function updateWing() {
        if (wing.state !== 1) { if (wing.state === 2) { wing.x = drone.x + WING_DX; wing.y = drone.y; } return; }
        const tx = drone.x + WING_DX, ty = drone.y;
        const dx = tx - wing.x, dy = ty - wing.y;
        if (fx.abs(dx) < WING_GLIDE && fx.abs(dy) < WING_GLIDE) { wing.x = tx; wing.y = ty; wing.state = 2; pop(tx, ty - 12 * ONE, "WINGMAN", PAL.mint); return; }
        wing.x += dx > 0 ? mn(dx, WING_GLIDE) : mx(dx, -WING_GLIDE);
        wing.y += dy > 0 ? mn(dy, WING_GLIDE) : mx(dy, -WING_GLIDE);
      }

      /* =================================================================
         BOSSES
         One record, one machine. move picks the flight; steel says when hits count.
         ================================================================= */
      /* A painted boss carries its own colours, a block that fills the boss band while it is on
         screen; a boss drawn from a grid wants the band as the palette file has it. */
      function loadBossBand(block) {
        const base = A.bossBand.base, n = A.bossBand.count, p = A.palette;
        if (block >= 0) { const b = A.art.blocks[block], len = A.art.lens[block]; for (let i = 0; i * 3 < len; i++) if (S.loop) gfx.palSet(base + i, mn(255, b[i * 3 + 2] + 40), b[i * 3], mn(255, b[i * 3 + 1] + 56)); else gfx.palSet(base + i, b[i * 3], b[i * 3 + 1], b[i * 3 + 2]); }
        else for (let i = base; i < base + n; i++) if (S.loop) gfx.palSet(i, mn(255, p[i * 3 + 2] + 40), p[i * 3], mn(255, p[i * 3 + 1] + 56)); else gfx.palSet(i, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      }
      function startBoss(kind, phase) {
        loadBossBand(BOSSES[kind].pal);
        const bs = BOSSES[kind];
        boss.kind = kind; boss.alive = true; boss.hp = bs.hp; boss.hpMax = bs.hp; boss.state = BS_SWEEP; boss.sub = 0; boss.t = 0; boss.dir = 1;
        boss.x = 160 * ONE; boss.baseY = bs.y * ONE; boss.y = boss.baseY; boss.timer = bs.openEvery; boss.spawnT = bs.spawnEvery; boss.fireT = bs.fireEvery; boss.shellT = bs.shellEvery;
        boss.rage = false; boss.rageT = 0; boss.flash = 0; boss.ang = 0; boss.bobDa = bs.bobPeriod > 0 ? fx.div(256, bs.bobPeriod) : 0; boss.lane = 160; boss.sinkT = 0; boss.allOpen = false; boss.fired = false;
        if (bs.move === 2) { boss.state = BS_SPECIAL; boss.sub = 0; boss.x = bs.sweepMin * ONE; boss.y = bs.lowY * ONE; boss.dir = 1; }
        if (bs.move === 3) { boss.state = BS_SPECIAL; boss.sub = 0; boss.lane = bs.sweepMin + rng.range(5) * ((bs.sweepMax - bs.sweepMin) >> 2); boss.x = boss.lane * ONE; boss.y = bs.lowY * ONE; }
        S.bossPhase = phase; S.bossArriveT = S.tick; S.warnT = WARN_TICKS; S.bossBomb = 0;
        play(SFX.warn);
        wantMusic(MS_BOSS);
        api.setStatus(bs.name);
      }
      function bossFiled(bs) {
        for (let i = 0; i < 3; i++) boom(boss.x + (i - 1) * 14 * ONE, boss.y + (i & 1) * 6 * ONE);
        S.stopT = STOP_BOSS;
        clearBullets();
        for (let i = 0; i < enemies.length; i++) if (enemies[i].alive) leaveEnemy(enemies[i]);
        if (bs.phase2 >= 0) {
          addScore(bs.phase2Bonus); pop(boss.x, boss.y - 20 * ONE, "LIQUIDATED " + bs.phase2Bonus, PAL.amber); play(SFX.liquidated);
          boss.sub = 99; boss.t = 0; boss.state = BS_SPECIAL;   // the flicker before it re-forms
          return;
        }
        boss.state = BS_LANDING; boss.t = 0;
        const quick = (S.tick - S.bossArriveT) <= QUICK_TICKS;
        const before = S.score;
        addScore(bs.points); pop(boss.x, boss.y - 20 * ONE, "FILED " + bs.points, PAL.mint); play(bs.points > 0 ? SFX.fanfare : SFX.filed);
        if (bs.points > 0) {
          S.stopT = FILED_STOP; S.tallyT = TALLY_TICKS;
          for (let i = 0; i < 6; i++) boom(boss.x + (i - 3) * 16 * ONE, boss.y + ((i * 5) & 7) * 3 * ONE - 8 * ONE);
          for (let i = 0; i < 5; i++) pop(boss.x + (i - 2) * 20 * ONE, boss.y + (i & 1) * 8 * ONE, "=", i & 1 ? PAL.white : PAL.mint);
        }
        if (S.bossBomb === 0 && bs.points > 0) { addScore(NOBOMB_BONUS); S.nbT = 120; pop(boss.x, boss.y - 44 * ONE, "NO BOMB " + NOBOMB_BONUS, PAL.mint); }
        if (quick && bs.points > 0) { addScore(QUICK_BONUS); pop(boss.x, boss.y - 32 * ONE, "QUICK SERVE " + QUICK_BONUS, PAL.amber); }
        S.tallyTo = S.score - before;
        S.tallyRank = (S.bossBomb === 0 ? 1 : 0) + (quick ? 1 : 0);
        S.tallyMid = S.bossPhase === 1 ? 1 : 0;
        if (S.tallyMid === 1 && S.tallyRank > 0 && bs.points > 0) {   // a midboss pays at once: A two hit points, S four and an excuse
          S.hp += S.tallyRank * 2; if (S.hp > HP_MAX) S.hp = HP_MAX;
          if (S.tallyRank === 2) { S.shieldHits = 1; S.shieldT = SHIELD_TICKS; S.rankSh = 1; }
        }
      }
      function reform() {
        const bs = BOSSES[boss.kind], next = BOSSES[bs.phase2];
        const x = boss.x, y = boss.y, bombs = S.bossBomb;
        startBoss(bs.phase2, S.bossPhase);
        S.bossBomb = bombs;
        boss.x = x; boss.y = y; boss.baseY = next.y * ONE;
        pop(boss.x, boss.y - 20 * ONE, "RISES AGAIN", PAL.red);
      }
      function bossFire(bs) {
        if (bs.fireKind === 1) fireBullet(BK_NOTICE, boss.x, boss.y + bs.hh * ONE, 0, bs.fireSpeed);
        else if (bs.fireKind === 2) { for (let k = 0; k < bs.fireN; k++) aimBullet(BK_LETTER, boss.x + (k * 2 - bs.fireN + 1) * 8 * ONE, boss.y + bs.hh * ONE, bs.fireSpeed); }
        else if (bs.fireKind === 3) fanBullets(BK_PELLET, boss.x, boss.y + bs.hh * ONE, bs.fireN, bs.fireSpeed, bs.fireN > 4 ? 16 : 24);
      }
      function sweepX(bs, speed) {
        boss.x += speed * boss.dir;
        if ((boss.x >> 8) > bs.sweepMax) boss.dir = -1; else if ((boss.x >> 8) < bs.sweepMin) boss.dir = 1;
      }
      /* one new attack for each end boss, only once enraged. t counts ticks since the warning ended */
      function rageAttack() {
        const t = boss.rageT - RAGE_WARN, y = boss.y + BOSSES[boss.kind].hh * ONE;
        if (boss.kind === BK_ZEP) {
          /* a wall of notices across the whole screen with one 48 px gap, over where the drone stands */
          if (t % 150 === 0) {
            let gap = 0; while (gap < 7 && (gap + 1) * 40 <= (drone.x >> 8)) gap++;
            for (let k = 0; k < 8; k++) if (k !== gap && k !== gap + 1) fireBullet(BK_NOTICE, (20 + k * 40) * ONE, y, 0, 224);
            play(SFX.pellet);
          }
        } else if (boss.kind === BK_HELI) {
          /* the rotor throws a sweeping stream of pellets: 60 ticks on, 80 off */
          const c = t % 140;
          if (c < 60 && (c & (S.loop ? 7 : 3)) === 0) { const a = 40 + c; fireBullet(BK_PELLET, boss.x, y, (256 * fx.cos(a)) >> 8, (256 * fx.sin(a)) >> 8); if (c === 0) play(SFX.pellet); }
        } else if (boss.kind === BK_PHX2) {
          /* a ring of twelve fireballs from the heart, the ring turning a step each time */
          if (t % 110 === 0) {
            const turn = t >> 3;
            for (let k = 0; k < 12; k++) { const a = (turn + k * 21) & 255; fireBullet(BK_PELLET, boss.x, boss.y, (224 * fx.cos(a)) >> 8, (224 * fx.sin(a)) >> 8); }
            play(SFX.pellet);
          }
        } else if (boss.kind === BK_JET) {
          /* three Shell Cos at once, spread wide, every 100 ticks */
          if (t % 100 === 0) {
            fireBullet(BK_SHELL, boss.x, y, -SHELL_VX * 2, SHELL_VY); fireBullet(BK_SHELL, boss.x, y, 0, SHELL_VY); fireBullet(BK_SHELL, boss.x, y, SHELL_VX * 2, SHELL_VY);
            play(SFX.dive);
          }
        }
      }
      function updateBoss() {
        if (!boss.alive) return;
        const bs = BOSSES[boss.kind];
        boss.t++;
        if (boss.flash > 0) boss.flash--;
        if (boss.state === BS_LANDING) {
          boss.y += BOSS_LAND_VY;
          if ((boss.y >> 8) >= bs.landY) { boss.state = BS_DONE; boss.t = 0; }
          return;
        }
        if (boss.state === BS_DONE) {
          if (boss.t > BOSS_CLEAR_T && S.bossPhase === 1) { boss.alive = false; S.bossPhase = 0; wantMusic(S.stage + 1); api.setStatus("Q" + (S.stage + 1) + "  " + stage.name); }
          return;
        }
        if (boss.sub === 99) { if (boss.t >= BOSS_FLICKER) reform(); return; }
        const openCycle = bs.openEvery > 0;
        /* flight */
        if (bs.move === 0 || bs.move === 1) {
          if (boss.state === BS_SWEEP) {
            sweepX(bs, bs.speed);
            if (openCycle && --boss.timer <= 0) { boss.state = BS_OPEN; boss.timer = bs.openFor; pop(boss.x, boss.y - 18 * ONE, bs.shells ? "BANKING" : "HOVERING", PAL.amber); }
          } else if (boss.state === BS_OPEN) {
            if (bs.shells) sweepX(bs, bs.speed >> 1);
            if (--boss.timer <= 0) { boss.state = BS_SWEEP; boss.timer = bs.openEvery; }
          }
          if (bs.move === 1) { boss.ang += boss.bobDa; boss.y = boss.baseY + bs.bobAmp * fx.sin((boss.ang >> 8) & 255); }
          else boss.y = boss.baseY;
          if (bs.lift && boss.baseY < bs.y * ONE && ++boss.sinkT >= LIFT_SINK_EVERY) { boss.sinkT = 0; boss.baseY += ONE; }
        } else if (bs.move === 2) {
          /* seaplane: strafe low, climb, hover open, descend, strafe back */
          if (boss.state === BS_SPECIAL) {
            if (boss.sub === 0) { boss.x += bs.speed * boss.dir; if ((boss.dir > 0 && (boss.x >> 8) > bs.sweepMax) || (boss.dir < 0 && (boss.x >> 8) < bs.sweepMin)) { boss.sub = 1; boss.t = 0; boss.x = fx.clamp(boss.x, 40 * ONE, 280 * ONE); } }
            else if (boss.sub === 1) { boss.y -= fx.div((bs.lowY - bs.y) * ONE, 30) >> 8; if (boss.t >= 30) { boss.y = bs.y * ONE; boss.state = BS_OPEN; boss.timer = bs.openFor; pop(boss.x, boss.y - 16 * ONE, "HOVERING", PAL.amber); } }
            else { boss.y += fx.div((bs.lowY - bs.y) * ONE, 30) >> 8; if (boss.t >= 30) { boss.y = bs.lowY * ONE; boss.sub = 0; boss.dir = -boss.dir; boss.x = boss.dir > 0 ? bs.sweepMin * ONE : bs.sweepMax * ONE; } }
          } else if (boss.state === BS_OPEN) {
            if (--boss.timer <= 0) { boss.state = BS_SPECIAL; boss.sub = 2; boss.t = 0; }
          }
        } else if (bs.move === 3) {
          /* rocket: rise, hang, fall, wait */
          boss.allOpen = false;
          if (boss.state === BS_SPECIAL) {
            if (boss.sub === 0) { boss.y -= fx.div((bs.lowY - bs.y) * ONE, 48) >> 8; if (boss.t >= 48) { boss.y = bs.y * ONE; boss.state = BS_OPEN; boss.timer = bs.openFor; boss.fireT = bs.fireEvery + 16; pop(boss.x, boss.y - 18 * ONE, "LOCKING ON", PAL.amber); } }   // it says so, then waits a beat before the first volley
            else if (boss.sub === 1) { boss.allOpen = true; boss.y += bs.speed; if ((boss.y >> 8) > H + bs.vh + 4) { boss.sub = 2; boss.t = 0; } }
            else if (boss.t >= bs.openEvery) { boss.sub = 0; boss.t = 0; boss.lane = bs.sweepMin + rng.range(5) * ((bs.sweepMax - bs.sweepMin) >> 2); boss.x = boss.lane * ONE; boss.y = bs.lowY * ONE; play(SFX.dive); }
          } else if (boss.state === BS_OPEN) {
            const dx = drone.x - boss.x; boss.x += dx > 128 ? 128 : (dx < -128 ? -128 : dx);
            boss.x = fx.clamp(boss.x, bs.sweepMin * ONE, bs.sweepMax * ONE);
            if (--boss.timer <= 0) { boss.state = BS_SPECIAL; boss.sub = 1; boss.t = 0; }
          }
        } else if (bs.move === 4) {
          /* phoenix: sweep, swoop to lowY and back, fire at the bottom */
          if (boss.state === BS_SWEEP) {
            sweepX(bs, bs.speed); boss.y = boss.baseY;
            if (--boss.timer <= 0) { boss.state = BS_OPEN; boss.timer = bs.openFor; boss.ang = 0; boss.fired = false; boss.bobDa = fx.div(128, bs.openFor); pop(boss.x, boss.y - 18 * ONE, "SWOOPING", PAL.amber); }
          } else if (boss.state === BS_OPEN) {
            sweepX(bs, bs.speed >> 1);
            boss.ang += boss.bobDa;
            const a = (boss.ang >> 8) & 255;
            boss.y = boss.baseY + (((bs.lowY - bs.y) * fx.sin(a > 128 ? 128 : a)));
            if (a >= 64 && !boss.fired) { boss.fired = true; bossFire(bs); }
            if (--boss.timer <= 0) { boss.state = BS_SWEEP; boss.timer = bs.openEvery; boss.y = boss.baseY; }
          }
        }
        /* enraged phase: the end bosses at a quarter of their health clear the screen, flash, then add one attack */
        if (!boss.rage && S.bossPhase === 2 && boss.hp > 0 && boss.hp * (S.loop ? 2 : 4) <= boss.hpMax && (boss.kind === BK_ZEP || boss.kind === BK_HELI || boss.kind === BK_PHX2 || boss.kind === BK_JET)) {
          boss.rage = true; boss.rageT = 0; clearBullets(); play(SFX.warn); pop(boss.x, boss.y - 20 * ONE, "ENRAGED", PAL.red);
        }
        if (boss.rage) {
          boss.rageT++;
          if (boss.rageT < RAGE_WARN) { if ((boss.rageT & 4) === 0) boss.flash = 2; return; }
          rageAttack();
        }
        /* attacks */
        const open = boss.state === BS_OPEN;
        if (open && S.wasOpen === 0 && bs.openEvery > 0) play(SFX.bossOpen);   // the window opens: a bell, so you look up and shoot
        S.wasOpen = open ? 1 : 0;
        if (bs.fireEvery > 0 && (!bs.fireOpen || open) && boss.state !== BS_SPECIAL) { if (--boss.fireT <= 0) { bossFire(bs); boss.fireT = bs.fireEvery; } }
        if (bs.spawnEvery > 0 && --boss.spawnT <= 0) {
          for (let k = 0; k < bs.spawnCount; k++) spawnEnemy(bs.spawnType, bs.spawnPat, (boss.x >> 8) + (k * 2 - bs.spawnCount + 1) * 12, 0, false, -1);
          for (let i = 0; i < enemies.length; i++) if (enemies[i].alive && enemies[i].group < 0 && enemies[i].pt === 0 && enemies[i].seg === 0) { enemies[i].y = boss.y + bs.hh * ONE; enemies[i].segY = enemies[i].y; }
          boss.spawnT = bs.spawnEvery; play(SFX.dive);
        }
        if (bs.shells && --boss.shellT <= 0) { fireBullet(BK_SHELL, boss.x, boss.y + 8 * ONE, boss.x > drone.x ? -SHELL_VX : SHELL_VX, SHELL_VY); boss.shellT = bs.shellEvery; play(SFX.dive); }
        /* contact */
        if (S.respawnT === 0 && boss.sub !== 99 && nearPx(boss.x, boss.y, drone.x, drone.y, bs.hw + DRONE_HW - 4, bs.hh + DRONE_HH - 3)) hurtDrone(HK_HEAVY);
      }

      /* =================================================================
         STAGES AND SCREENS
         ================================================================= */
      function clearField() {
        for (let i = 0; i < enemies.length; i++) enemies[i].alive = false;
        for (let i = 0; i < spawners.length; i++) spawners[i].active = false;
        for (let i = 0; i < groups.length; i++) groups[i].open = false;
        clearBullets();
        for (let i = 0; i < shots.length; i++) shots[i].alive = false;
        for (let i = 0; i < pickups.length; i++) pickups[i].alive = false;
        for (let i = 0; i < booms.length; i++) booms[i].alive = false;
        for (let i = 0; i < pops.length; i++) pops[i].alive = false;
        for (let i = 0; i < grounds.length; i++) grounds[i].alive = false;
        for (let i = 0; i < puffs.length; i++) puffs[i].alive = false;
        blast.alive = false; S.charge = 0; S.glowT = 0;
        boss.alive = false; S.bossPhase = 0; S.beamOn = false; S.beamT = 0; S.beamCd = 0; S.freezeT = 0; S.stopT = 0; S.textT = 0; S.warnT = 0; S.introT = 0; S.tallyT = 0; S.nbT = 0; snd.silence(2);
      }
      function startStage(n, fromPx) {
        S.yrT = S.loop ? 150 : 0;
        S.stage = n; stage = STAGES[n];
        clearField();
        S.theme = stage.theme; loadScenery(gfx, stage.scenery); loadBank(n); lightReset();
        S.speed = stage.baseSpeed; S.dist24 = fromPx << 8; S.dist = fromPx; S.checkpoint = fromPx; S.clean = true;
        seekScript(fromPx);
        bgInit(fromPx);
        drone.x = DRONE_HOME_X; drone.y = DRONE_HOME_Y; S.respawnT = 0; S.invuln = INVULN_SPAWN; wing.state = 0;
        S.mode = MODE_PLAY;
        if (S.gift > 0) {   // S rank: a full excuse and a full bomb stock; A rank: one hit of excuse
          S.shieldHits = S.gift === 2 ? SHIELD_HITS : 1; S.shieldT = SHIELD_TICKS; S.rankSh = 1;
          if (S.gift === 2) S.freezeStock = FREEZE_STOCK;
          pop(drone.x, drone.y - 14 * ONE, S.gift === 2 ? "S RANK  FULL EXCUSE" : "A RANK  EXCUSE", PAL.mint); play(SFX.shieldUp);
          S.gift = 0;
        }
        api.setStatus("Q" + (n + 1) + "  " + stage.name);
      }
      function startGame(fromStage, fromPx) {
        S.loop = S.nextLoop; S.yrNew = 0;
        S.score = 0; S.chain = 0; S.chainType = -1; S.chainT = 0; S.bestChain = 0; S.clients = CLIENTS; S.lost = 0; S.appeals = 0;
        S.tipT = 0; S.tipGap = 0; S.tipSeen = 0; S.hp = HP_MAX; S.shotLvl = 0; S.speedLvl = 0; S.shieldHits = 0; S.shieldT = 0; S.nbJ = 0; S.nextExtend = EXTEND_FIRST; S.sinceDrop = PITY_FIRST;
        S.freezeStock = FREEZE_STOCK; S.gift = 0; S.tabbed = 0; S.tabPos = -1; S.shotsFired = 0; S.shotsHit = 0; S.freezesUsed = 0; S.captures = 0; S.pickups = 0; S.filed = 0; S.paused = false;
        S.blasts = 0; S.cancelled = 0; S.assets = 0;
        rng.seed(S.seedArg || 0x1E5A7A);
        startStage(fromStage, fromPx);
      }
      function stageDone() { return S.bossPhase === 2 && boss.alive && boss.state === BS_DONE && boss.t > BOSS_CLEAR_T; }
      function finishStage() {
        S.hold = CLEAR_HOLD; S.cleanBonus = 0;
        for (let i = 0; i < 5; i++) boom(boss.x + (i - 2) * 14 * ONE, boss.y + ((i * 5) & 7) * 2 * ONE - 6 * ONE);   // the wreck goes up in paper and the card has a clear floor
        boss.alive = false; S.bossPhase = 0;
        if (S.clean) { S.cleanBonus = CLEAN_BONUS * (S.stage + 1); addScore(S.cleanBonus); }
        if (S.practice === 0) saveRank(); else S.rankNew = 0;
        if (S.practice !== 0) { S.gift = 0; S.mode = MODE_CLEAR; play(SFX.clear); api.setStatus("Q" + (S.stage + 1) + " practice filed"); return; }
        if (S.stage + 1 >= STAGES.length) { S.mode = MODE_WON; S.hold = 0; if ((SAVE[SV_TIPS] & 16) === 0) { S.yrNew = 1; S.nextLoop = 1; } tipDone(16); saveRun(); play(SFX.won); api.setStatus("Tax year closed"); return; }
        S.gift = S.tallyRank;   // the rank is paid out at the start of the next quarter
        S.mode = MODE_CLEAR; play(SFX.clear); api.setStatus("Q" + (S.stage + 1) + " filed");
      }
      function appeal() {
        S.appeals++; S.clients = CLIENTS; S.hp = HP_MAX; S.shotLvl = 0; S.shieldHits = 0; S.shieldT = 0; S.nbJ = 0; S.freezeStock = FREEZE_STOCK; S.chain = 0; S.chainType = -1;
        startStage(S.stage, S.checkpoint);
        play(SFX.confirm);
      }
      /* the title flies the first quarter from its start line, in its first light, with nothing in the air */
      function enterTitle() {
        S.mode = MODE_TITLE; S.idle = 0; S.stage = 0; stage = STAGES[0]; S.practice = 0; S.demo = 0; S.dm = 0; S.paused = false;
        clearField();
        S.theme = stage.theme; loadScenery(gfx, stage.scenery); loadBank(0); lightReset();
        S.dist24 = 0; S.dist = 0; bgInit(0);
        loadBossBand(A.art.of.logo);
        api.setStatus(TITLE);
      }
      /* The attract demo: after DEMO_IDLE quiet ticks on the title the real game flies DEMO_LEN ticks of one quarter from
         a recorded tape of directions (run lengths, tools/bot-paper-storm.js demo=K writes them), quarters in turn and
         year 2 as well once it is unlocked. It is a practice run, so nothing reaches the save; any button ends it. */
      const DEMO_IDLE = 1200, DEMO_LEN = 720;
      const DEMO_PX = [700, 5000, 700, 6200, 700, 5000, 700, 6200];
      /* DEMO-TAPES-BEGIN */
      const DEMO_AT = [0, 206, 376, 404, 558, 912, 1085, 1169, 1350];
      const DEMO_RUNS = [65, 848, 724, 24, 16, 120, 132, 88, 596, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 80, 68, 25, 72, 20, 18, 80, 68, 25, 72, 20, 26, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 26, 21, 48, 84, 41, 72, 22, 18, 48, 84, 41, 72, 22, 18, 48, 84, 41, 72, 22, 26, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 24, 20, 88, 116, 1128, 116, 216, 1264, 40, 64, 1028, 752, 408, 49, 96, 376, 116, 40, 16, 88, 16, 36, 136, 20, 16, 132, 136, 452, 112, 456, 2224, 84, 640, 292, 1952, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 976, 49, 112, 392, 180, 200, 16, 772, 56, 1216, 264, 112, 36, 40, 416, 308, 720, 312, 976, 200, 20, 32, 24, 500, 1152, 232, 720, 20, 2544, 49, 4080, 3280, 680, 32, 20, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 20, 16, 22, 17, 38, 17, 22, 17, 38, 17, 38, 17, 22, 17, 21, 17, 37, 36, 18, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 16, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 16, 36, 40, 18, 24, 65, 848, 728, 16, 452, 264, 1392, 34, 16, 34, 16, 34, 16, 34, 16, 18, 16, 50, 32, 66, 32, 34, 192, 41, 20, 304, 24, 22, 24, 22, 24, 22, 24, 22, 24, 22, 24, 22, 24, 22, 24, 22, 24, 22, 41, 224, 18, 96, 22, 25, 22, 25, 22, 24, 112, 17, 22, 25, 240, 113, 21, 17, 21, 225, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 26, 145, 21, 20, 42, 24, 74, 20, 16, 21, 36, 90, 25, 26, 25, 36, 26, 25, 26, 25, 26, 25, 26, 25, 18, 21, 22, 21, 22, 21, 22, 21, 20, 26, 25, 26, 25, 26, 25, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 26, 25, 26, 25, 26, 25, 26, 25, 22, 21, 22, 21, 22, 21, 22, 85, 20, 26, 21, 26, 21, 26, 21, 26, 21, 240, 18, 16, 66, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 21, 22, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 17, 18, 49, 96, 372, 120, 36, 24, 100, 40, 116, 32, 56, 16, 20, 16, 52, 80, 24, 16, 456, 720, 120, 484, 2208, 312, 1920, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 32, 24, 32, 24, 16, 24, 80, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 32, 20, 32, 20, 16, 20, 960, 49, 112, 388, 184, 196, 792, 260, 262, 52, 22, 36, 54, 122, 73, 149, 97, 2288, 216, 176, 56, 288, 40, 16, 72, 272, 340, 16, 42, 18, 26, 56, 26, 40, 41, 49, 16, 85, 90, 168, 784, 164, 336, 18, 16, 34, 16, 18, 16, 18, 16, 18, 16, 34, 16, 18, 16, 18, 16, 34, 16, 18, 16, 18, 16, 18, 16, 20, 21, 26, 36, 21, 26, 20, 21, 26, 21, 176, 18, 16, 21, 145, 72, 81, 2032, 49, 3936, 50, 16, 66, 16, 18, 16, 50, 16, 66, 16, 18, 16, 50, 16, 20, 24, 20, 24, 84, 37, 273, 1520, 25, 88, 26, 928, 680, 32, 20, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 22, 17, 22, 17, 38, 17, 22, 17, 54, 18, 38, 18, 38, 18, 22, 20, 18, 20, 21, 18, 21, 17, 21, 17, 37, 17, 37, 17, 21, 17, 21, 20, 16, 36, 16, 20, 16, 36, 16, 36, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 32, 20, 32, 20, 48, 20, 32, 20, 32, 20, 16, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 16, 20, 16, 36, 16, 36, 32, 38, 17, 22, 17, 54, 16, 22, 16, 54, 18, 22, 18, 16, 25, 16, 25];
      /* DEMO-TAPES-END */
      /* what a player arrives with at quarter q (0 to 3): practice and the demo start there, not bare */
      function loadout(q) { S.shotLvl = q >= 2 ? 2 : (q === 1 ? 1 : 0); S.speedLvl = q >= 1 ? 1 : 0; }
      function beginDemo() {
        const k = S.demoK, q = k & 3, yr = ((SAVE[SV_TIPS] & 16) !== 0 && (k & 4) !== 0) ? 1 : 0;
        S.demoK = (k + 1) & 7;
        if ((SAVE[SV_TIPS] & 16) === 0 && S.demoK > 3) S.demoK = 0;
        const keep = S.nextLoop;
        S.demo = 1; S.practice = 1; S.nextLoop = yr;
        S.afKeep = S.autofire ? 1 : 0; S.autofire = true; S.fireT = 0;
        startGame(q, DEMO_PX[k & 7]); loadout(q);
        S.nextLoop = keep;
        S.tick = 0; S.demoT = 0; S.dm = 0; S.dmRun = 0;
        S.dmPos = DEMO_AT[k & 7]; S.dmEnd = DEMO_AT[(k & 7) + 1];
        api.setStatus("Demo Q" + (q + 1));
      }
      function demoQuit() {
        const take = con.input.take;
        let n = 0;
        if (take("a")) n++;
        if (take("b")) n++;
        if (take("c")) n++;
        if (take("d")) n++;
        if (take("start")) n++;
        if (take("select")) n++;
        if (take("up")) n++;
        if (take("down")) n++;
        if (take("left")) n++;
        if (take("right")) n++;
        return n > 0;
      }
      function demoStep() {
        if (S.dmRun <= 0) {
          if (S.dmPos < S.dmEnd) { const v = DEMO_RUNS[S.dmPos]; S.dmPos = S.dmPos + 1; S.dm = v & 15; S.dmRun = v >> 4; }
          else { S.dm = 0; S.dmRun = 1000000; }
        }
        S.dmRun--; S.demoT++;
      }
      function endDemo() {
        S.autofire = S.afKeep !== 0;
        enterTitle();
      }
      function startPressed() {
        if (S.mode === MODE_TITLE) { if ((SAVE[SV_TIPS] & 16) === 0 && !con.dev) S.nextLoop = 0; S.practice = S.pq > 0 ? 1 : 0; S.hintQ = 0; startGame(S.pq > 0 ? S.pq - 1 : 0, 0); if (S.practice !== 0) loadout(S.pq - 1); play(SFX.confirm); return; }
        if (S.mode === MODE_CLEAR) { S.hold = 0; return; }
        if (S.mode === MODE_LOST) { if (S.hold <= 0) { if (S.appeals < APPEALS) appeal(); else { const dq = (S.practice === 0 && S.stage >= 1 && S.stage + 1 <= SAVE[SV_STAGE]) ? S.stage + 1 : 0; enterTitle(); S.hintQ = dq; } } return; }
        if (S.mode === MODE_WON) { enterTitle(); return; }
        S.paused = !S.paused;
        if (S.paused) snd.musicPause(); else snd.musicResume();
        api.setStatus(S.paused ? "Paused" : "Q" + (S.stage + 1) + "  " + stage.name);
      }

      /* =================================================================
         UPDATE
         ================================================================= */
      function decayFx() {
        for (let i = 0; i < booms.length; i++) if (booms[i].alive && --booms[i].t <= 0) booms[i].alive = false;
        for (let i = 0; i < pops.length; i++) if (pops[i].alive) { pops[i].y -= 96; if (--pops[i].t <= 0) pops[i].alive = false; }
        if (S.textT > 0) S.textT--;
        if (S.warnT > 0) S.warnT--;
        if (S.introT > 0) S.introT--;
        if (S.tallyT > 0) {
          S.tallyT--;
          if (TALLY_TICKS - S.tallyT === 46) { if (S.tallyRank === 2) play(SFX.rankS); else if (S.tallyRank === 1) play(SFX.rankA); else play(SFX.rankB); }
          if ((S.tallyT & 7) === 0 && S.tallyT > 40) boom(boss.x + (((S.tallyT * 13) & 63) - 32) * ONE, boss.y + (((S.tallyT * 7) & 15) - 8) * ONE);
        }
        if (S.nbT > 0) S.nbT--;
      }
      function updatePlay() {
        const frozen = S.freezeT > 0;
        if (frozen) S.freezeT--;
        updatePlayer();
        updateBeam();
        updateTips();
        updateWing();
        updateShots();
        updateBlast();
        updatePickups();
        if (!frozen) {
          updateScroll();
          updateScript();
          updateGrounds();
          updateEnemies(false);
          updateBoss();
          updateBullets();
        } else updateEnemies(true);
        updatePuffs();
        if (S.glowT > 0) S.glowT--;
        decayFx();
        if ((S.mode === MODE_PLAY || S.mode === MODE_BOSS) && stageDone()) finishStage();
      }
      function update() {
        S.tick++;
        const take = con.input.take;
        if (S.demo !== 0) {
          if (demoQuit() || S.demoT >= DEMO_LEN || (S.mode !== MODE_PLAY && S.mode !== MODE_BOSS)) endDemo();
          else demoStep();
        }
        if (take("start")) startPressed();
        if (S.paused) { snd.tick(); return; }
        if (S.mode === MODE_TITLE) {
          S.idle++;
          if (take("a")) startPressed();
          if (take("select") && (SAVE[SV_TIPS] & 16) !== 0) { S.nextLoop = 1 - S.nextLoop; S.idle = 0; play(SFX.confirm); }
          if (SAVE[SV_STAGE] > 0) {   // practice: left and right pick a quarter already reached, 0 is the full year
            if (take("left")) { S.pq = S.pq <= 0 ? SAVE[SV_STAGE] : S.pq - 1; S.hintQ = 0; S.idle = 0; play(SFX.confirm); }
            if (take("right")) { S.pq = S.pq >= SAVE[SV_STAGE] ? 0 : S.pq + 1; S.hintQ = 0; S.idle = 0; play(SFX.confirm); }
          }
          if (S.mode === MODE_TITLE && S.idle >= DEMO_IDLE) beginDemo();
          else { if ((S.tick & 1) === 0) bgScroll(1); wantMusic(MS_TITLE); }
        } else if ((S.mode === MODE_PLAY || S.mode === MODE_BOSS) && S.stopT > 0) { S.stopT--; decayFx(); }   // the hit stop: the world holds while the bursts play
        else if (S.mode === MODE_PLAY || S.mode === MODE_BOSS) updatePlay();
        else if (S.mode === MODE_CLEAR) {
          decayFx();
          if (--S.hold <= 0) { if (S.practice !== 0) enterTitle(); else startStage(S.stage + 1, 0); }
        } else if (S.mode === MODE_LOST) { if (S.hold > 0) S.hold--; decayFx(); wantMusic(-1); if (S.nbJ > 0 && --S.nbJ === 0) play(SFX.newBest); }
        else if (S.mode === MODE_WON) { decayFx(); wantMusic(-1); if (S.nbJ > 0 && --S.nbJ === 0) play(SFX.newBest); }
        applyLight();
        if (!S.beamOn) snd.silence(2);
        snd.tick();
      }

      /* =================================================================
         DRAW
         ================================================================= */
      function drawBack() {
        const row0 = S.topSlot * BAND_H + S.bgRow;
        const first = mn(PLAY_H, BG_H - row0);
        gfx.layer(BG, 0, row0, 0, HUD_H, W, first);
        if (first < PLAY_H) gfx.layer(BG, 0, 0, 0, HUD_H + first, W, PLAY_H - first);
        /* weather in the foreground: blossom, leaves, snow */
        if (S.theme === 1) return;
        const n = S.theme === 3 ? 16 : 6, col = stage.ramps ? RS.white : (S.theme === 0 ? SC.special2 : (S.theme === 2 ? SC.accent0 : SC.snow));
        for (let i = 0; i < n; i++) {
          const x = (i * 53 + ((S.tick * ((i & 3) + 1)) >> 2) + ((fx.sin((S.tick + i * 40) & 255) * 6) >> 8)) % W;
          const y = HUD_H + ((i * 29 + S.bgPix + (S.tick >> 1)) % PLAY_H);
          gfx.pixel(x < 0 ? x + W : x, y, col);
        }
      }
      function drawGrounds() {
        for (let i = 0; i < grounds.length; i++) {
          const g = grounds[i];
          if (g.alive) gfx.blit(GROUND_FR[g.kind][0], g.x, groundY(g), false, g.flash > 0 ? FLASH : null);
        }
        /* a filed asset lights the ground round it for a moment */
        if (S.glowT > 0) gfx.shade(SHADE.glows[S.glowT > 4 ? 1 : 0], S.glowX, S.glowY, false, LUT_LITE);
      }
      /* the notice itself: a sheet of paper with a red head and lines of small print, mint at its edges, a streak behind it */
      function drawBlast() {
        if (!blast.alive) return;
        const x = blast.x >> 8, y = blast.y >> 8, hw = blast.big ? BLAST_HW_L : BLAST_HW_S, f = S.tick & 2, w = (hw << 1) + 1;
        gfx.rect(x - hw - 1, y - 12, w + 2, 24, f ? FX.beam : FX.beamLo);
        gfx.rect(x - hw, y - 11, w, 22, PAL.white);
        gfx.rect(x - hw, y - 11, w, 5, PAL.red);
        gfx.rect(x - hw + 2, y - 9, w - 4, 1, PAL.white);
        for (let i = 0; i < 4; i++) gfx.rect(x - hw + 2, y - 3 + i * 3, w - 4 - ((i & 1) ? (hw >> 1) : 0), 1, PAL.greyM);
        gfx.rect(x + hw - 5, y + 6, 4, 3, PAL.red);
        gfx.rect(x - 1, y + 12, 3, 8 + (f ? 4 : 0), FX.beam);
        gfx.rect(x - hw + 1, y + 12, 2, 5 + (f ? 0 : 3), FX.beamLo); gfx.rect(x + hw - 2, y + 12, 2, 5 + (f ? 0 : 3), FX.beamLo);
      }
      function drawPuffs() {
        for (let i = 0; i < puffs.length; i++) { const p = puffs[i]; if (p.alive) gfx.blit(SPR.smoke[p.t < 10 ? 0 : (p.t < 24 ? 1 : 2)], p.x >> 8, p.y >> 8, false, null); }
      }
      /* everything that flies throws an oval of shadow on the ground, along the quarter's sun, sized to
         it. Night quarters have none. */
      /* the widest oval is 88 by 28 even under a boss wider than that: every pixel of a shadow is tested every frame */
      function ovalFor(w) { return w <= 12 ? 0 : (w <= 18 ? 1 : (w <= 28 ? 2 : (w <= 40 ? 3 : (w <= 56 ? 4 : (w <= 72 ? 5 : 6))))); }
      function droneShown() { return !(S.mode === MODE_LOST && S.clients <= 0) && S.respawnT <= 0 && !(S.invuln > 0 && (S.tick & 2)); }
      function drawShadows() {
        if (!stage.shadowOn) return;
        const dx = stage.shadowDx, dy = stage.shadowDy;
        for (let i = 0; i < enemies.length; i++) { const e = enemies[i]; if (e.alive) gfx.shade(SHADE.ovals[1], (e.x >> 8) + dx, (e.y >> 8) + dy, false, LUT_DARK); }
        if (boss.alive && !(boss.sub === 99 && (S.tick & 2))) {
          const bs = BOSSES[boss.kind], low = boss.state === BS_LANDING || boss.state === BS_DONE;
          /* a boss flies higher than a scheme, so its shadow lies further off, clear of its own picture; it closes up as the boss lands */
          gfx.shade(SHADE.ovals[ovalFor(bs.hw << 1)], (boss.x >> 8) + (low ? dx >> 1 : dx << 1), (boss.y >> 8) + (low ? (dy >> 1) + (bs.vh >> 1) : (dy << 1) + bs.vh), false, LUT_DARK);
        }
        if (droneShown()) {
          gfx.shade(SHADE.ovals[2], (drone.x >> 8) + dx, (drone.y >> 8) + dy, false, LUT_DARK);
          if (wing.state > 0) gfx.shade(SHADE.ovals[1], (wing.x >> 8) + dx, (wing.y >> 8) + dy, false, LUT_DARK);
        }
      }
      function drawEnemies() {
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e.alive) continue;
          const remap = e.flash > 0 ? FLASH : (e.hold > 0 && (S.tick & 2) ? FLASH : null);
          gfx.blit(currentSprite(e), e.x >> 8, (e.y >> 8) + (((S.tick >> 3) + i) & 1), e.mir < 0, remap);   // a scheme is one picture: it bobs
          if (e.hold > 0) { const w = (e.hold * 16) >> 5; gfx.rect((e.x >> 8) - 8, (e.y >> 8) - 12, 16, 2, PAL.greyD); gfx.rect((e.x >> 8) - 8, (e.y >> 8) - 12, w > 16 ? 16 : w, 2, PAL.mint); }
        }
      }
      function drawBoss() {
        if (!boss.alive) return;
        const bs = BOSSES[boss.kind];
        const open = boss.state === BS_OPEN;
        const frames = BOSS_FR[boss.kind];
        const fr = open ? ((S.tick >> 1) & 1) : ((S.tick >> 2) & 1);
        const spr = frames[fr < BOSS_NF[boss.kind] ? fr : 0];        // a painted boss is one frame
        if (boss.sub === 99 && (S.tick & 2)) return;
        gfx.blit(spr, boss.x >> 8, boss.y >> 8, (bs.shells || bs.faces) && boss.dir < 0, boss.flash > 0 ? FLASH : (boss.sub === 99 ? FLASH : null));
        if (bs.rotor) drawRotor(bs, boss.x >> 8, (boss.y >> 8) - 2);
        if (bs.flame && !(bs.move === 3 && boss.state === BS_SPECIAL && boss.sub !== 0) && boss.state !== BS_LANDING && boss.state !== BS_DONE) drawFlame(bs, boss.x >> 8, (boss.y >> 8) + bs.vh);
        if (boss.state !== BS_DONE && boss.state !== BS_LANDING && boss.sub !== 99) {
          const bx = (boss.x >> 8) - 20, by = mx((boss.y >> 8) - bs.vh - 6, HUD_H + 2);   // a tall boss near the top keeps its bar under the HUD
          gfx.rect(bx - 1, by - 1, 42, 5, PAL.ink);
          gfx.rect(bx, by, boss.hp > 0 ? fx.div(boss.hp * 40, boss.hpMax) >> 8 : 0, 3, (boss.allOpen || (!(bs.steel & 1) || open)) ? PAL.amber : PAL.greyM);
        }
      }
      /* A main rotor over a painting that has only the hub: two blades, four half blades, turned by
         an eighth of a circle every other tick, each with a fainter trailing blade so it reads as a
         blur. It slows to a stop as the boss comes down to land. */
      function drawRotor(bs, cx, cy) {
        const landing = boss.state === BS_LANDING || boss.state === BS_DONE;
        const a0 = landing ? (boss.t > 120 ? 0 : (S.tick * 3) & 255) : (S.tick * 22) & 255;
        for (let k = 0; k < 4; k++) {
          const a = (a0 + k * 64) & 255, b = (a - 14) & 255;
          const ca = fx.cos(a), sa = fx.sin(a), cb = fx.cos(b), sb = fx.sin(b);
          for (let r = 5; r <= bs.rotor; r++) {
            gfx.pixel(cx + ((r * ca) >> 8), cy + ((r * sa) >> 8), r > bs.rotor - 4 ? PAL.greyM : PAL.ink);
            if (!landing && (r & 1)) gfx.pixel(cx + ((r * cb) >> 8), cy + ((r * sb) >> 8), PAL.greyD);
          }
        }
      }
      /* an exhaust under a painted engine: a white core in a gold and orange plume that flickers
         with the tick, tapering to a point; the engine is cut while the rocket falls */
      function drawFlame(bs, cx, y0) {
        const len = bs.flame + ((S.tick * 5) & 3);
        for (let r = 0; r < len; r++) {
          const hw = r < (len >> 2) ? 4 : (r < (len >> 1) ? 3 : (r < ((len * 3) >> 2) ? 2 : 1));
          gfx.rect(cx - hw - 1, y0 + r, (hw << 1) + 2, 1, r > (len >> 1) ? FX.boom4 : FX.boom3);
          if (hw > 0) gfx.rect(cx - hw + 1, y0 + r, (hw << 1) - 2, 1, r < (len >> 2) ? FX.boom1 : FX.boom2);
        }
      }
      function drawShots() {
        for (let k = 0; k < shots.length; k++) if (shots[k].alive) gfx.blit(SPR.shot[0], shots[k].x >> 8, shots[k].y >> 8, false, null);
        for (let i = 0; i < bullets.length; i++) {
          const q = bullets[i];
          if (!q.alive) continue;
          if (q.kind === BK_NOTICE) gfx.blit(SPR.notice[0], q.x >> 8, q.y >> 8, false, null);
          else if (q.kind === BK_LETTER) gfx.blit(SPR.letter[0], q.x >> 8, q.y >> 8, false, null);
          else if (q.kind === BK_PELLET) gfx.blit(SPR.pellet[0], q.x >> 8, q.y >> 8, false, null);
          else if (q.kind === BK_SHELL) gfx.blit(EV_SPR[0][(S.tick >> 3) & 1], q.x >> 8, q.y >> 8, false, null);
          else gfx.blit(SPR.smallShell[0], q.x >> 8, q.y >> 8, false, null);
        }
      }
      function drawPickups() {
        for (let i = 0; i < pickups.length; i++) {
          const p = pickups[i];
          if (!p.alive) continue;
          const wob = (8 * fx.sin((p.t << 1) & 255)) >> 8;
          if (p.t > PICK_LIFE - 120 && (S.tick & 2)) continue;
          gfx.blit(SPR.pickup[p.kind], (p.x >> 8) + wob, p.y >> 8, false, null);
        }
      }
      function drawBeam() {
        if (!S.beamOn) return;
        const x = drone.x >> 8, top = BEAM_TOP, bot = (drone.y >> 8) - 8;
        const wob = (S.tick & 2) ? 1 : 0;
        gfx.rect(x - BEAM_HW - wob, top, (BEAM_HW << 1) + 1 + (wob << 1), bot - top, FX.beamLo);
        gfx.rect(x - 2, top, 5, bot - top, FX.beam);
        if (S.tick & 1) gfx.vline(x, top, bot - top, FX.beamCore);
      }
      function drawDrone() {
        if (!droneShown()) return;
        const fr = drone.bank === 0 ? ((S.tick >> 2) & 1) : 2 + ((S.tick >> 2) & 1);
        if (S.shieldHits > 0 && !(S.shieldT < 120 && (S.tick & 4))) gfx.blit(SPR.aura[(S.tick >> 2) & 1], drone.x >> 8, drone.y >> 8, false, null);
        if (S.charge > 0) {
          /* the notice gathering: sparks closing on the nose, a bar under the drone that fills and then burns white */
          const armed = S.charge >= CHARGE_MIN, full = S.charge >= CHARGE_MAX;
          const r = 20 - (fx.div(S.charge * 14, CHARGE_MAX) >> 8), col = full ? PAL.white : (armed ? FX.beamCore : FX.beam);
          for (let k = 0; k < 6; k++) {
            const a = (S.tick * 9 + k * 43) & 255;
            gfx.pixel((drone.x >> 8) + ((r * fx.cos(a)) >> 8), (drone.y >> 8) - 6 + ((r * fx.sin(a)) >> 8), col);
          }
          gfx.rect((drone.x >> 8) - 9, (drone.y >> 8) + 18, 19, 3, PAL.ink);
          gfx.rect((drone.x >> 8) - 8, (drone.y >> 8) + 19, fx.div(S.charge * 17, CHARGE_MAX) >> 8, 1, full && (S.tick & 2) ? PAL.white : (armed ? FX.beamCore : FX.beamLo));
        }
        gfx.blit(SPR.drone[fr], drone.x >> 8, drone.y >> 8, drone.bank > 0, null);
        if (wing.state > 0) gfx.blit(SPR.wing[(S.tick >> 2) & 1], wing.x >> 8, wing.y >> 8, false, null);
      }
      function drawBooms() {
        for (let i = 0; i < booms.length; i++) { const b = booms[i]; if (b.alive) gfx.blit(SPR.boom[b.t > 12 ? 0 : (b.t > 6 ? 1 : 2)], b.x >> 8, b.y >> 8, false, null); }
        for (let i = 0; i < pops.length; i++) { const p = pops[i]; if (p.alive) gfx.textC(p.text, p.x >> 8, p.y >> 8, p.col, 1); }
      }
      function drawHUD() {
        gfx.rect(0, 0, W, HUD_H, PAL.panel);
        gfx.hline(0, 0, W, PAL.shadow); gfx.hline(0, HUD_H - 1, W, PAL.greyD);
        gfx.vline(68, 3, 10, PAL.greyD); gfx.vline(144, 3, 10, PAL.greyD); gfx.vline(208, 3, 10, PAL.greyD); gfx.vline(280, 3, 10, PAL.greyD);
        gfx.text(pad(S.score, 7), 4, 4, PAL.white, 1);
        if (S.chain > 1) {
          gfx.text("X" + chainMult(S.chain), 50, 4, PAL.amber, 1);
          gfx.rect(4, 12, 42, 2, PAL.greyD); gfx.rect(4, 12, fx.div(42 * S.chainT, CHAIN_IDLE) >> 8, 2, S.chainT < 40 && (S.tick & 4) ? PAL.red : PAL.amber);
        }
        /* the bar */
        for (let i = 0; i < HP_MAX; i++) {
          const on = i < S.hp;
          gfx.rect(72 + i * 6, 5, 5, 6, on ? (S.hp > 4 ? FX.hpGreen : (S.hp > 2 ? FX.hpAmber : FX.hpRed)) : FX.hpBack);
        }
        gfx.text("Q" + (S.stage + 1), 126, 4, S.loop ? PAL.amber : PAL.dim, 1);
        for (let i = 0; i < S.clients; i++) gfx.blit(SPR.life[0], 150 + i * 12, 8, false, null);
        for (let i = 0; i < S.freezeStock; i++) gfx.blit(SPR.coin[0], 214 + i * 10, 8, false, null);
        /* a carried excuse: EX and the hits left, amber while it is a rank reward, blinking in its last two seconds */
        if (S.shieldHits > 0 && !(S.shieldT < 120 && (S.tick & 4))) gfx.text("EX" + S.shieldHits, 188, 4, S.rankSh ? PAL.amber : FX.pickE, 1);
        gfx.text("S" + (S.shotLvl + 1), 244, 4, FX.pickS, 1); gfx.text("V" + (S.speedLvl + 1), 262, 4, FX.pickV, 1);
        if (S.beamCd > 0) { gfx.rect(284, 6, 32, 4, PAL.greyD); gfx.rect(284, 6, fx.div(32 * (BEAM_CD - S.beamCd), BEAM_CD) >> 8, 4, PAL.mint); }
        else if (wing.state !== 2) gfx.text("BEAM", 286, 4, PAL.mint, 1);
        else gfx.text("WING", 286, 4, PAL.mint, 1);
      }
      function drawFreeze() {
        if (S.freezeT <= 0) return;
        gfx.frame(0, HUD_H, W, PLAY_H, FX.freeze); gfx.frame(1, HUD_H + 1, W - 2, PLAY_H - 2, FX.freezeLo);
        if ((S.tick >> 3) & 1) gfx.textC("TIME TO PAY", 160, HUD_H + 6, FX.freeze, 1);
      }
      function banner(text, col, y, sc) {
        const w = gfx.textW(text, sc) + 16, h = 7 * sc + 10;
        gfx.rect(160 - (w >> 1), y - 5, w, h, PAL.panel); gfx.frame(160 - (w >> 1), y - 5, w, h, col);
        gfx.textC(text, 160, y, col, sc);
      }
      function drawTexts() {
        if (S.textT > 0 && S.textIdx >= 0) { const c = S.textT < 20 && (S.tick & 2) ? PAL.dim : PAL.white; gfx.textC(TEXTS[S.textIdx], 160, 40, c, 2); }
        if (S.tipT > 0 && S.introT === 0 && S.mode !== MODE_CLEAR) {
          const m = S.tipId === 1 ? "HOLD B UNDER A SCHEME TO DISCLOSE IT" : (S.tipId === 2 ? "AN EXCUSE TAKES THE NEXT HITS FOR YOU" : (S.tipId === 4 ? "PRESS C TO FREEZE TIME" : "HOLD D TO CHARGE  LET GO TO FIRE"));
          if (S.tipT > 24 || ((S.tick >> 2) & 1)) { gfx.rect(30, 20, 260, 12, PAL.panel); gfx.frame(30, 20, 260, 12, PAL.mint); gfx.textC(m, 160, 23, PAL.white, 1); }
        }
        if (S.yrT > 0 && S.introT === 0 && (S.yrT > 30 || ((S.tick >> 2) & 1))) banner("TAX YEAR 2  BULLETS FASTER  SCORE X2", PAL.amber, 70, 1);
        if (S.nbT > 0 && ((S.tick >> 3) & 1) === 0) banner("NO BOMB BONUS  " + NOBOMB_BONUS, PAL.mint, 84, 1);
        if (boss.rage && boss.rageT < RAGE_WARN && boss.alive && ((S.tick >> 2) & 1)) banner("ENRAGED  " + BOSSES[boss.kind].name, PAL.red, 60, 1);
        if (S.introT > 0 && boss.alive) {
          const nm = BOSSES[boss.kind].name, y = 112, h = S.introBig ? 46 : 30;
          gfx.rect(0, y, W, h, PAL.panel); gfx.hline(0, y, W, PAL.red); gfx.hline(0, y + h - 1, W, PAL.red);
          if (S.introBig) {
            gfx.textC("END OF QUARTER AUDIT", 160, y + 6, PAL.dim, 1);
            gfx.textC(nm, 160, y + 18, PAL.white, 2);
            gfx.textC(TAUNTS[boss.kind], 160, y + 36, PAL.amber, 1);
          } else {
            gfx.textC(nm, 160, y + 6, PAL.white, 1);
            gfx.textC(TAUNTS[boss.kind], 160, y + 18, PAL.amber, 1);
          }
        }
        else if (S.tallyT > 0) {
          const e = TALLY_TICKS - S.tallyT, k = e > 40 ? 40 : e;
          banner("FILED  +" + (fx.div(S.tallyTo * k, 40) >> 8) + (e > 44 ? "   RANK " + RANKS[S.tallyRank] : ""), PAL.mint, 112, 2);
          if (e > 52 && S.tallyRank > 0 && S.tallyMid === 1) banner(S.tallyRank === 2 ? "RANK S  FOUR HIT POINTS AND AN EXCUSE" : "RANK A  TWO HIT POINTS", PAL.amber, 140, 1);
          else if (e > 52 && S.tallyRank > 0 && S.stage + 1 < STAGES.length) banner(S.tallyRank === 2 ? "NEXT QUARTER  FULL EXCUSE AND BOMBS" : "NEXT QUARTER  AN EXCUSE", PAL.amber, 140, 1);
        }
        if (S.introT === 0 && S.warnT > 0 && boss.alive && ((S.tick >> 3) & 1)) banner("WARNING  " + BOSSES[boss.kind].name, PAL.red, 60, 1);
      }
      /* The title: the logo over London going by at dawn, the eight schemes in a row with one named at a time,
         the pad's four buttons, the best score. The logo is a painting and its colours fill the boss band while
         the title is up; a boss loads its own when it arrives. */
      function strip(y, h) { gfx.rect(0, y, W, h, PAL.panel); gfx.hline(0, y, W, PAL.greyD); gfx.hline(0, y + h - 1, W, PAL.greyD); }
      function drawRanks(y, yr) {
        const lab = yr ? "Y2 RANKS" : "RANKS";
        let rk = lab;
        for (let q = 0; q < STAGES.length; q++) rk += "   Q" + (q + 1) + " X";
        let x = 160 - (gfx.textW(rk, 1) >> 1);
        gfx.text(lab, x, y, yr ? PAL.amber : PAL.dim, 1);
        x += gfx.textW(lab, 1);
        for (let q = 0; q < STAGES.length; q++) {
          const rv = rankAt(q, yr);
          gfx.text("   Q" + (q + 1) + " ", x, y, PAL.greyL, 1);
          x += gfx.textW("   Q" + (q + 1) + " ", 1);
          gfx.text(rv > 0 ? RANKS[rv - 1] : "-", x, y, rv === 3 ? PAL.amber : (rv === 2 ? PAL.mint : PAL.white), 1);
          x += gfx.textW("X", 1);
        }
      }
      function drawTitle() {
        gfx.clip(0, HUD_H, W, PLAY_H); drawBack(); gfx.clipOff();
        gfx.rect(0, 0, W, HUD_H, PAL.panel); gfx.hline(0, HUD_H - 1, W, PAL.greyD);
        gfx.textC("HMRC COMPLIANCE DRONE  " + STAGES.length + " QUARTERS", 160, 4, PAL.dim, 1);
        gfx.blit(SPR.logo[0], 160, 62, false, null);
        strip(108, 50);
        const pick = (S.tick >> 6) % ENEMIES.length;
        for (let i = 0; i < ENEMIES.length; i++) {
          const x = 27 + i * 38, on = i === pick;
          if (on) { gfx.rect(x - 16, 111, 33, 30, PAL.shadow); gfx.frame(x - 16, 111, 33, 30, PAL.mint); }
          gfx.blit(EV_SPR[i][0], x, 126 + (on ? ((S.tick >> 3) & 1) : 0), false, null);
        }
        gfx.textC(ENEMIES[pick].name + "   " + ENEMIES[pick].points, 160, 146, PAL.amber, 1);
        strip(166, 15);
        gfx.textC("A AUTO   B DISCLOSE   C FREEZE   D CHARGE", 160, 170, PAL.greyL, 1);
        if ((S.tick >> 4) & 1) { gfx.rect(110, 180, 100, 14, PAL.panel); gfx.frame(110, 180, 100, 14, PAL.mint); gfx.textC("PRESS START", 160, 183, PAL.white, 1); }
        if ((SAVE[SV_TIPS] & 16) !== 0) { if (S.nextLoop) { gfx.rect(216, 180, 76, 14, PAL.panel); gfx.frame(216, 180, 76, 14, PAL.amber); gfx.textC("YEAR 2  X2", 254, 183, PAL.amber, 1); } else { gfx.rect(216, 180, 76, 14, PAL.panel); gfx.frame(216, 180, 76, 14, PAL.dim); gfx.textC("SEL YEAR 2", 254, 183, PAL.dim, 1); } }
        if (SAVE[SV_STAGE] > 0) {
          /* the font has no arrow glyphs, so LEFT and RIGHT are small triangles drawn at the box ends */
          let pc = PAL.dim, pt = "PRACTICE";
          if (S.pq > 0) { pc = PAL.mint; pt = "PRACTICE Q" + S.pq; }
          else if (S.hintQ > 0 && ((S.tick >> 5) & 1)) { pc = PAL.amber; pt = "TRY Q" + S.hintQ; }
          gfx.rect(12, 180, 92, 14, PAL.panel); gfx.frame(12, 180, 92, 14, pc); gfx.textC(pt, 58, 183, pc, 1);
          gfx.rect(18, 186, 1, 1, pc); gfx.rect(19, 185, 1, 3, pc); gfx.rect(20, 184, 1, 5, pc);
          gfx.rect(95, 184, 1, 5, pc); gfx.rect(96, 185, 1, 3, pc); gfx.rect(97, 186, 1, 1, pc);
        }
        strip(224, 16);
        if (tabScore(0) > 0 || SAVE[SV_RANK] > 0) {
          let row = "";
          for (let i = 0; i < TAB_N; i++) if (tabScore(i) > 0) row += (i > 0 ? "  " : "") + tabText(i);
          strip(196, 15); gfx.textC(row, 160, 200, PAL.greyL, 1);
          strip(210, 15);
          drawRanks(214, S.nextLoop);
        }
        gfx.textC("HI SCORE " + pad(hiScore(), 7) + (SAVE[SV_STAGE] > 0 ? "   BEST Q" + SAVE[SV_STAGE] : ""), 160, 228, PAL.dim, 1);
      }
      function card(y0, h) { gfx.rect(24, y0, 272, h, PAL.panel); gfx.frame(24, y0, 272, h, PAL.greyD); }
      function drawCards() {
        if (S.mode === MODE_CLEAR) {
          card(70, 104);
          banner("Q" + (S.stage + 1) + " FILED", PAL.mint, 86, 2);
gfx.textC("RANK " + RANKS[S.tallyRank] + (S.tallyRank === 2 ? "  EXCUSE AND BOMBS" : (S.tallyRank === 1 ? "  AN EXCUSE" : "")), 160, 106, S.tallyRank === 2 ? PAL.amber : (S.tallyRank === 1 ? PAL.mint : PAL.dim), 1);
          if (S.practice !== 0) gfx.textC("PRACTICE  NOT ON THE TABLE", 160, 119, PAL.mint, 1);
          else gfx.textC("NEXT  Q" + (S.stage + 2) + "  " + STAGES[S.stage + 1].name, 160, 119, PAL.white, 1);
          if (S.cleanBonus) gfx.textC("CLEAN QUARTER " + S.cleanBonus, 160, 132, PAL.amber, 1);
          gfx.textC("BEST CHAIN X" + chainMult(S.bestChain) + "   FILED " + S.filed, 160, 145, PAL.dim, 1);
          if (S.rankNew > 0 && ((S.tick >> 3) & 1)) gfx.textC("NEW BEST RANK  " + RANKS[S.tallyRank], 160, 158, PAL.amber, 1);
          else if (rankAt(S.stage, S.loop) > 0) gfx.textC("BEST RANK  " + RANKS[rankAt(S.stage, S.loop) - 1], 160, 158, S.rankNew > 0 ? PAL.white : PAL.dim, 1);
        } else if (S.mode === MODE_LOST) {
          card(70, 104);
          banner("ENQUIRY OPENED", PAL.red, 86, 2);
          gfx.textC("SCORE " + pad(S.score, 7), 160, 116, PAL.white, 1);
          gfx.textC("Q" + (S.stage + 1) + "  " + stage.quarter + "   AT " + S.dist + " OF " + stage.lengthPx, 160, 126, PAL.dim, 1);
          if (boss.alive && boss.hp > 0) gfx.textC((boss.hp * 4 <= boss.hpMax ? "SO CLOSE  " : "") + "BOSS " + (fx.div(boss.hp * 100, boss.hpMax) >> 8) + " PER CENT LEFT", 160, 138, PAL.amber, 1);
          else gfx.textC((S.dist * 10 >= stage.lengthPx * 8 ? "SO CLOSE  " : "") + (fx.div(S.dist * 100, stage.lengthPx) >> 8) + " PER CENT OF THE QUARTER", 160, 138, PAL.amber, 1);
          gfx.rect(110, 147, 100, 3, PAL.greyD);
          gfx.rect(110, 147, (boss.alive && boss.hp > 0) ? fx.div(boss.hp * 100, boss.hpMax) >> 8 : mn(100, fx.div(S.dist * 100, stage.lengthPx) >> 8), 3, PAL.amber);
          if (S.tabPos >= 0) gfx.textC("NEW BEST  NO. " + (S.tabPos + 1) + " ON THE TABLE", 160, 153, ((S.tick >> 3) & 1) ? PAL.amber : PAL.white, 1);
          else if (tabScore(TAB_N - 1) > 0) gfx.textC("NO. " + TAB_N + " TO BEAT  " + pad(tabScore(TAB_N - 1), 7), 160, 153, PAL.dim, 1);
          if (S.hold <= 0 && ((S.tick >> 4) & 1)) gfx.textC(S.appeals < APPEALS ? "PRESS START TO APPEAL  " + (APPEALS - S.appeals) + " LEFT" : "NO APPEALS LEFT  PRESS START", 160, 164, PAL.white, 1);
        } else if (S.mode === MODE_WON) {
          card(34, 182);
          banner("TAX YEAR CLOSED", PAL.mint, 50, 2);
          if (S.yrNew) gfx.textC("TAX YEAR 2 UNLOCKED  SELECT ON THE TITLE", 160, 74, PAL.amber, 1);
          else if (S.loop) gfx.textC("YEAR 2 CLOSED  SCORE X2", 160, 74, PAL.amber, 1);
          else gfx.textC("HMRC  NO FURTHER ACTION", 160, 74, PAL.green, 1);
          gfx.textC("SCORE " + pad(S.score, 7), 160, 94, PAL.white, 1);
          gfx.textC("FILED " + S.filed + "   BEST CHAIN X" + chainMult(S.bestChain) + "   CLIENTS LOST " + S.lost, 160, 106, PAL.dim, 1);
          gfx.textC("CAPTURES " + S.captures + "   PICKUPS " + S.pickups + "   APPEALS " + S.appeals, 160, 118, PAL.dim, 1);
          let r = rankOf(S.score); if (S.appeals > 0 && r < 1) r = 1;
          gfx.textC(A.ranks[r].name, 160, 140, PAL.mint, 2);
          if (S.score >= hiScore() && ((S.tick >> 3) & 1)) gfx.textC("NEW HIGH SCORE", 160, 128, PAL.amber, 1);
          else if (S.appeals > 0 && rankOf(S.score) === 0) gfx.textC("PARTNER MATERIAL NEEDS A CLEAN RUN", 160, 128, PAL.dim, 1);
          drawRanks(160, S.loop);
          for (let i = 0; i < TAB_N; i++) {
            if (tabScore(i) > 0) gfx.textC(tabText(i) + (S.tabPos === i ? "  NEW BEST" : ""), 160, 174 + i * 9, S.tabPos === i && ((S.tick >> 3) & 1) ? PAL.amber : PAL.greyL, 1);
          }
          if ((S.tick >> 4) & 1) gfx.textC("PRESS START", 160, 204, PAL.white, 1);
        }
        if (S.demo !== 0) {
          if ((S.tick >> 5) & 1) banner("DEMO", PAL.amber, 44, 2);
          gfx.rect(96, 226, 128, 11, PAL.panel); gfx.textC("PRESS ANY BUTTON", 160, 229, PAL.white, 1);
        } else if (S.practice !== 0 && S.mode !== MODE_TITLE) {
          gfx.rect(2, 228, 52, 11, PAL.panel); gfx.frame(2, 228, 52, 11, PAL.mint); gfx.text("PRACTICE", 6, 231, PAL.mint, 1);
        }
        if (S.paused) banner("PAUSED", PAL.white, 116, 1);
      }
      function drawDev() {
        if (!con.dev || !S.over) return;
        let alive = 0, bul = 0, sp = 0;
        for (let i = 0; i < enemies.length; i++) if (enemies[i].alive) alive++;
        for (let i = 0; i < bullets.length; i++) if (bullets[i].alive) bul++;
        for (let i = 0; i < spawners.length; i++) if (spawners[i].active) sp++;
        gfx.text("DIST " + S.dist + " EV " + S.cursor + " EN " + alive + " BUL " + bul + " SP " + sp + " BOSS " + (boss.alive ? boss.state + ":" + boss.hp : "-") + " CK " + S.checkpoint, 4, 20, PAL.amber, 1);
      }
      /* no clear: the backdrop and the bar between them cover every pixel of every frame */
      function draw() {
        if (S.mode === MODE_TITLE) { drawTitle(); gfx.present(); return; }
        gfx.clip(0, HUD_H, W, PLAY_H);
        drawBack();
        drawGrounds();
        drawShadows();
        drawPickups();
        drawEnemies();
        drawBoss();
        drawPuffs();
        drawBlast();
        drawShots();
        drawBeam();
        drawDrone();
        drawBooms();
        drawTexts();
        drawFreeze();
        gfx.clipOff();
        drawHUD();
        drawCards();
        drawDev();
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
      S.seedArg = con.dev ? argInt("seed") : undefined;
      /* the title shows stage 1's city drifting past */
      S.theme = STAGES[0].theme; loadScenery(gfx, STAGES[0].scenery); loadBank(0); lightReset(); bgInit(0);
      loadBossBand(A.art.of.logo);
      if (con.dev) {
        S.god = con.arg("god") === "1";
        if (con.arg("loop") === "1") S.nextLoop = 1;
        S.pq = argInt("pq") || 0;
        if (con.arg("start") === "stage") {
          const n = argInt("stage"), from = argInt("from");
          startGame(n && n >= 1 && n <= STAGES.length ? n - 1 : 0, 0);
          if (from && from < stage.lengthPx) startStage(S.stage, from);     // start the quarter part way up, as an appeal would
        }
      }
      if (S.mode === MODE_TITLE) api.setStatus(TITLE);

      const DIGEST = new Int32Array(40);
      function stateDigest() {
        let mask = 0, live = 0, sm = 0, pm = 0, sp = 0;
        for (let i = 0; i < enemies.length; i++) if (enemies[i].alive) mask |= (1 << i);
        for (let i = 0; i < bullets.length; i++) if (bullets[i].alive) live++;
        for (let i = 0; i < shots.length; i++) if (shots[i].alive) sm |= (1 << i);
        for (let i = 0; i < pickups.length; i++) if (pickups[i].alive) pm |= (1 << i);
        for (let i = 0; i < spawners.length; i++) if (spawners[i].active) sp++;
        DIGEST[0] = drone.x; DIGEST[1] = drone.y; DIGEST[2] = wing.state; DIGEST[3] = wing.x; DIGEST[4] = S.score; DIGEST[5] = S.chain;
        DIGEST[6] = S.stage; DIGEST[7] = S.clients; DIGEST[8] = S.hp; DIGEST[9] = S.mode; DIGEST[10] = S.dist24; DIGEST[11] = S.bgPix; DIGEST[12] = S.cursor;
        DIGEST[13] = mask; DIGEST[14] = boss.alive ? boss.x : 0; DIGEST[15] = boss.alive ? boss.hp : 0; DIGEST[16] = boss.alive ? boss.state : -1;
        DIGEST[17] = live; DIGEST[18] = sm; DIGEST[19] = pm; DIGEST[20] = S.freezeT; DIGEST[21] = S.beamT; DIGEST[22] = S.invuln; DIGEST[23] = S.shotLvl;
        DIGEST[24] = S.speedLvl; DIGEST[25] = S.shieldT; DIGEST[26] = S.freezeStock; DIGEST[27] = S.bossPhase; DIGEST[28] = S.checkpoint; DIGEST[29] = S.appeals;
        DIGEST[30] = sp; DIGEST[31] = S.respawnT;
        let tb = 0;   // the save's table, so the C is held to the JavaScript on it; zero until a run is saved
        for (let i = 1; i < 32; i++) tb = (tb * 31 + SAVE[i]) & 0x7FFF;
        let gm = 0;
        for (let i = 0; i < grounds.length; i++) if (grounds[i].alive) gm |= (1 << i);
        DIGEST[32] = S.charge; DIGEST[33] = blast.alive ? blast.y : 0; DIGEST[34] = gm; DIGEST[35] = S.arena; DIGEST[36] = S.bandOff; DIGEST[37] = S.assets; DIGEST[38] = S.cancelled + (tb << 16); DIGEST[39] = S.dist;
        return DIGEST;
      }
      function stats() {
        return { score: S.score, stage: S.stage + 1, dist: S.dist, chain: S.bestChain, clientsLost: S.lost, appeals: S.appeals, shotsFired: S.shotsFired, shotsHit: S.shotsHit,
          freezesUsed: S.freezesUsed, captures: S.captures, pickups: S.pickups, filed: S.filed, assets: S.assets, blasts: S.blasts, cancelled: S.cancelled, mode: S.mode, ticks: S.tick };
      }

      return HOCUS.run({
        update: update,
        draw: draw,
        setMuted: function (m) { snd.setMuted(m); },
        destroy: function () { con.teardown(); },
        gesture: function () { snd.poke(); },
        stateDigest: stateDigest,
        key: function (e) {
          if (!con.dev) return;
          const playing = S.mode === MODE_PLAY || S.mode === MODE_BOSS;
          if ((e.key === "n" || e.key === "N") && playing) { if (S.stage + 1 < STAGES.length) startStage(S.stage + 1, 0); }
          if ((e.key === "b" || e.key === "B") && playing && !boss.alive) {
            /* jump the script to the next boss event */
            const E = stage.events;
            let i = S.cursor;
            while (E[i * EV_STRIDE + 1] !== OP_END && E[i * EV_STRIDE + 1] !== OP_MIDBOSS && E[i * EV_STRIDE + 1] !== OP_BOSS) i++;
            if (E[i * EV_STRIDE + 1] !== OP_END) { const at = E[i * EV_STRIDE]; S.dist24 = at << 8; S.dist = at; S.cursor = i; bgInit(at); }
          }
          if ((e.key === "e" || e.key === "E") && playing) { S.bossPhase = 2; boss.alive = true; boss.state = BS_DONE; boss.t = BOSS_CLEAR_T + 1; }
          if ((e.key === "y" || e.key === "Y") && boss.alive && boss.state !== BS_LANDING && boss.state !== BS_DONE && boss.sub !== 99) { boss.hp = 0; bossFiled(BOSSES[boss.kind]); }
          if (e.key === "g" || e.key === "G") S.god = !S.god;
          if (e.key === "o" || e.key === "O") S.over = !S.over;
        }
      }, stateDigest, stats);
    }
  });
})();
