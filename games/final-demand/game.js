/* Final Demand: a fighting game for the Hocus Pocket console.

   A one-on-one fighting game: six fighters, two bosses and an unlisted witness,
   best of three rounds, a FINAL NOTICE to settle the last one. Written against the
   console shim (runtime/console-shim.js) and nothing else: every table comes from
   games/final-demand/assets.js and the per-fighter banks that the shell loads at
   launch (the registration's `load` list), all built by tools/build-final-demand.js.

   Integer maths throughout: positions and speeds are 24.8 (256 is one pixel), the
   only randomness is the shim's generator, the only clock is the tick. Heights are
   measured up from the floor, so y is 0 standing and grows in a jump.

   Banners: COPY, MANUAL, PURE, COVER, then inside create: SETUP, PALETTE, SOUND,
   INPUT, FIGHTERS, MOVES, SPECIALS, COMBAT, PROJECTILES, AI, ROUNDS, SCREENS,
   SAVE, DRAW, UPDATE, DEV, RETURN. */
(function () {
  "use strict";
  if (typeof HOCUS !== "function" || typeof FINAL_DEMAND_ASSETS === "undefined") return;
  const A = FINAL_DEMAND_ASSETS;

  /* ===== COPY ===== */
  const TITLE = "FINAL DEMAND";
  const TAGLINE = "SETTLE IT ON THE FLOOR";
  const BLURB = "ONE ON ONE AGAINST THE SHOEBOX'S FINEST AND THE SCHEMES HE CHASES. SIX FIGHTERS, THREE SPECIALS EACH, A FINAL NOTICE FOR THE LAST ROUND, AND HMRC'S ALGORITHM AT THE TOP OF THE LADDER.";

  /* ===== MANUAL ===== */
  const MANUAL_HEADS = ["THE BUTTONS", "SPECIALS", "THE LADDER", "MATCH SETUP", "FIGHTER FILES", "THE TRAINING LAB"];
  const MANUAL = [
    "THE BUTTONS",
    "A PUNCH. TAP TWICE FOR A JAB AND A CROSS.",
    "B KICK. BACK+B ROUNDHOUSE, DOWN+B LOW KICK,",
    "  DOWN-BACK+B SWEEP.",
    "C BLOCK, STANDING OR CROUCHING. LOWS ONLY",
    "  CROUCHING, JUMP ATTACKS ONLY STANDING.",
    "SHOTS FROM BEHIND BEAT A FORWARD GUARD.",
    "  DUCK HIGH SHOTS OR JUMP A LOW WAVE.",
    "D POWER. DOWN+D UPPERCUT, CLOSE AND FORWARD+D",
    "  THROWS, ON ITS OWN A HEAVY STRIKE.",
    "TAP D AFTER A NORMAL GRAB TO BREAK IT.",
    "THE MINT WINDOW IS BRIEF. HOLDING D FAILS.",
    "COMMAND GRABS MUST BE JUMPED OR INTERRUPTED.",
    "UP JUMPS, UP-FORWARD AND UP-BACK FLIP.",
    "DEADLINE: HIGHER HEALTH PERCENTAGE WINS.",
    "EQUAL PERCENTAGES DRAW. KNOCKOUTS COME FIRST.",
    "START PAUSES WITH YOUR MOVE LIST. SELECT ON",
    "THE PAUSE SCREEN RETURNS TO FIGHTER SELECT.",
    "IN A MATCH, UP/DOWN SWITCHES YOUR FILE AND",
    "THE RIVAL FILE. BOSSES INCLUDE COUNTER TIPS.",
    "SPECIALS",
    "EVERY FIGHTER HAS THREE, MOSTLY A SHORT MOTION",
    "AND D. EXCEL MARLOW: BACK, FORWARD+D #REF!.",
    "FORWARD, DOWN, DOWN-FORWARD+D AUTOSUM.",
    "DOWN, DOWN+D CTRL+Z. THE REST ARE LISTED ON",
    "THE FIGHTER FILE: C ON SELECT. LEFT/RIGHT",
    "CHANGES BETWEEN THE DOSSIER AND MOVE LIST.",
    "NON-DOM'S TRUST COUNTERS MELEE ATTACKS.",
    "GRABS AND SHOTS BEAT IT. THE GOLD MARKS",
    "COUNT DOWN ITS WINDOW; RECOVERY IS EXPOSED.",
    "GOLD PLATES COUNT ARMOURED MELEE HITS LEFT.",
    "WARRANT TAKES ONE, STANDARD RATE TAKES TWO.",
    "ARMOUR HALVES DAMAGE AND KEEPS ATTACKING.",
    "PROJECTILES AND GRABS BYPASS ARMOUR.",
    "WIN THE MATCH BY KO FOR SETTLE UP!",
    "ENTER YOUR FINAL NOTICE AT THE RIGHT RANGE.",
    "OR OFFER A SETTLEMENT: BACK, DOWN, FWD + A",
    "AT CLOSE RANGE. EACH FIGHTER HAS A GIFT.",
    "THE GOLD LINE SHOWS TIME LEFT TO FINISH.",
    "IN THE PIT AND VAT: CLOSE, DOWN, DOWN+B.",
    "  RELEASE DOWN BETWEEN TAPS.",
    "THE LADDER",
    "EIGHT LETTERS FROM HMRC, FROM REMINDER TO",
    "TRIBUNAL, THEN VAT, THEN THE ALGORITHM.",
    "ON ARCADE, LEFT/RIGHT CHOOSES DIFFICULTY.",
    "STORY IS GENTLER. STANDARD IS THE ORIGINAL",
    "LADDER. EXPERT STARTS WITH TOUGHER RIVALS.",
    "ALL THREE CAN EARN ENDINGS AND DISCOVERIES.",
    "THE LADDER WAITS BETWEEN CASES. C OPENS THE",
    "NEXT RIVAL'S FILE; A OR START CONTINUES.",
    "THREE APPEALS A RUN. AFTER WINS THREE AND",
    "SIX, BREAK THE SEAL CAN EARN ONE MORE.",
    "HOLD A, THEN RELEASE IN THE GOLD WINDOW.",
    "OPEN THREE FILES BEFORE TIME RUNS OUT.",
    "AFTER DEFEAT, A OR START USES AN APPEAL.",
    "YOU HAVE TEN SECONDS. B CLOSES THE FILE.",
    "THE RUN SUMMARY WAITS FOR YOUR CHOICE.",
    "THREE CLEAN AUDIT ROUNDS, NO APPEAL SPENT:",
    "AN UNLISTED CASE MAY FOLLOW EITHER BONUS.",
    "ACCEPT OR PASS. YOUR LADDER IS PRESERVED.",
    "FINISH THE MATCH TO REVEAL THE WITNESS FOR",
    "VERSUS AND PRACTICE. WIN TO CLOSE THE FILE.",
    "MATCH SETUP",
    "VERSUS AND PRACTICE START WITH EIGHT RIVALS,",
    "INCLUDING VAT AND THE ALGORITHM. CHOOSE AN",
    "ARENA BEFORE THE FIGHT. VERSUS ALSO HAS",
    "EIGHT DIFFICULTIES: NOVICE TO RELENTLESS.",
    "UP/DOWN SELECTS A ROW, LEFT/RIGHT CHANGES",
    "IT. A OR START FIGHTS; B RETURNS TO RIVALS.",
    "AFTER VERSUS: REMATCH THE SAME CASE, CHANGE",
    "SETUP OR CHOOSE ANOTHER FIGHTER. UP/DOWN",
    "CHOOSES; A OR START CONFIRMS. B: RIVALS.",
    "FIGHTER FILES",
    "C ON SELECT OPENS THE DOSSIER AND COMMANDS.",
    "FWD AND BACK ARE RELATIVE TO YOUR OPPONENT.",
    "DF MEANS DOWN-FORWARD. REPEATED DIRECTIONS",
    "NEED A RELEASE BETWEEN TAPS.",
    "IN THE STORY: A NEXT PAGE, START SKIPS.",
    "EVERY FIGHTER HAS A DIFFERENT ENDING.",
    "B ON THE TITLE OPENS RESTORED FILES.",
    "CLEAR ARCADE TO REVISIT THAT ENDING.",
    "THE TRAINING LAB",
    "IN PRACTICE, SELECT RESETS BOTH FIGHTERS.",
    "START OPENS THE LAB: UP/DOWN CHOOSES AN",
    "OPTION, LEFT/RIGHT CHANGES IT, A CONFIRMS.",
    "C TURNS TO THE DOSSIER AND MOVE LIST.",
    "ON THE MOVE LIST, UP/DOWN PICKS A SPECIAL.",
    "A STARTS ITS GUIDE; B CLEARS THE GUIDE.",
    "FOLLOW THE DIRECTIONS, THEN PRESS THE BUTTON.",
    "DONE COUNTS A CORRECT INPUT, EVEN ON A MISS.",
    "TRY A STANDING OR CROUCHING GUARD, GUARD",
    "AFTER THE FIRST HIT, OR A SPARRING PARTNER.",
    "REVEALED RIVALS AND BOTH BOSSES CAN SPAR.",
    "RIVAL MOVE REPEATS NORMALS, SPECIALS OR THROWS.",
    "CHOOSE THROW TO PRACTISE THE D BREAK WINDOW.",
    "PRACTISE A RESPONSE, THEN PUNISH RECOVERY.",
    "SELECT RESTARTS THE SAME LESSON. CHANGING",
    "DUMMY OR CHOOSING A FINISHER ENDS REPEATS.",
    "INPUTS READ RELATIVE TO THE WAY YOU FACE.",
    "HITBOXES: RED ATTACK, MINT VULNERABLE BODY.",
    "ARROWS SHOW WHICH WAY PROJECTILES TRAVEL.",
    "FRAME TIMING SHOWS BOTH FIGHTERS: READY,",
    "STARTUP, ACTIVE, RECOVERY OR LOST CONTROL.",
    "EACH DOT IS ONE LIVE FRAME. PAUSE AND",
    "HIT-STOP FREEZE THE 64-FRAME HISTORY.",
    "A AFTER A JAB CHAINS INTO THE CROSS.",
    "FINAL NOTICE DRILL HAS NO TIME LIMIT. IT",
    "RESETS AFTER SUCCESS. PRACTICE EARNS NO SAVES.",
    "PIT AND VAT ALSO OFFER ARENA DEMAND DRILLS.",
    "SETTLEMENT DRILLS PRACTISE A FRIENDLY END."
  ];
  function manualHTML() {
    let html = "", open = false;
    MANUAL.forEach(function (l) {
      if (MANUAL_HEADS.indexOf(l) >= 0) {
        if (open) html += "</pre></section>";
        html += "<section><h2 class=\"sec-title\">" + l + "</h2><pre style=\"font-family:'IBM Plex Mono',monospace;font-size:12px;line-height:1.7;margin:0;white-space:pre-wrap\">";
        open = true;
      } else html += l + "\n";
    });
    if (open) html += "</pre></section>";
    return html;
  }

  /* ===== PURE =====
     Rules that need no state, at module scope so tools/test-final-demand.js can hold them. */
  /* numpad notation: 5 is neutral, 6 forward, 4 back, 8 up, 2 down */
  function numpad(x, y) { return 5 + x + 3 * y; }
  /* does a direction satisfy a motion step: a cardinal step also takes its two diagonals */
  function stepOk(d, s) {
    if (d === s) return true;
    if (s === 2) return d === 1 || d === 3;
    if (s === 4) return d === 1 || d === 7;
    if (s === 6) return d === 3 || d === 9;
    if (s === 8) return d === 7 || d === 9;
    return false;
  }
  /* A motion read backwards through the last 22 ticks of directions. The last step
     must be within 10 ticks of now; a step that repeats the one after it (down,
     down) needs the stick to leave it in between. */
  const MOTION_WINDOW = 22, MOTION_LAST = 10;
  function motionMatch(hist, head, motion) {
    if (!motion.length) return false;   // no steps never matches (JavaScript read motion[-1] as undefined)
    let j = motion.length - 1, needGap = false, sawOther = false;
    for (let k = 0; k < MOTION_WINDOW; k++) {
      const d = hist[(head - 1 - k) & 31];
      if (j === motion.length - 1 && k > MOTION_LAST) return false;
      if (needGap && !stepOk(d, motion[j + 1])) sawOther = true;
      if ((!needGap || sawOther) && stepOk(d, motion[j])) {
        j--;
        if (j < 0) return true;
        needGap = motion[j] === motion[j + 1];
        sawOther = false;
      }
    }
    return false;
  }
  function overlap(a, b) { return a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3]; }
  /* damage after the combo scaling: the nth hit of a combo does less */
  function scaled(dmg, combo, table) { const k = combo < table.length ? table[combo] : table[table.length - 1]; return (dmg * k * 41) >> 12; }
  /* which way a blocking fighter must stand: zone 0 high, 1 mid, 2 low, 3 overhead */
  function blocks(zone, crouching) { if (zone === 1) return true; if (zone === 2) return crouching; return !crouching; }
  /* 99 DAYS: the clock in days from ticks left */
  function daysLeft(ticks, perDay) { let d = 0, t = ticks; while (t >= perDay) { t -= perDay; d++; } return t > 0 ? d + 1 : d; }

  /* ===== COVER =====
     46 x 40, Excel Marlow and Audit face to face, fists meeting in a flash. Its colours
     live in entries 160 to 203, which no other cover draws with, and are set on every
     call, so another cartridge's cover can never leave them wrong. The flash flares for
     six ticks in every thirty-two: its own pixels blitted again through FLARE, which
     moves each of its colours to a lighter one of the cover's. */
  const FLARE = new Uint8Array(256);
  function fillFlare() {
    for (let i = 0; i < 256; i++) FLARE[i] = i;
    const f = A.cover.flare;
    for (let i = 0; i + 1 < f.length; i += 2) FLARE[f[i]] = f[i + 1];
  }
  fillFlare();
  /* { name: its index } for a list of names, built once at set-up */
  function byName(names) {
    const o = {};
    names.forEach(function (n, i) { o[n] = i; });
    return o;
  }
  function drawCover(g, w, h, tick) {
    const C = A.cover;
    for (let i = 0; i < C.pal.length; i++) g.palSet(C.pal[i][0], C.pal[i][1], C.pal[i][2], C.pal[i][3]);
    g.blit(C.art, 0, 0, false, null);
    if (C.flash.w > 0 && ((tick | 0) & 31) < 6) g.blit(C.flash, C.flash.x, C.flash.y, false, FLARE);
  }

  ROM.register({
    id: "final-demand", title: TITLE, tagline: TAGLINE, blurb: BLURB, status: "in development",
    base: "games/final-demand/",
    buttons: { a: "PUNCH", b: "KICK", c: "BLOCK", d: "POWER" },
    load: A.load,
    cover: HOCUS.cover(drawCover),
    manual: manualHTML,
    pure: { numpad: numpad, stepOk: stepOk, motionMatch: motionMatch, overlap: overlap, scaled: scaled, blocks: blocks, daysLeft: daysLeft, MOTION_WINDOW: MOTION_WINDOW },
    create: function (api) {
      /* ===== SETUP ===== */
      const con = HOCUS(api);
      const gfx = con.gfx, snd = con.snd, rng = con.rng, input = con.input;
      const BANK = (typeof FINAL_DEMAND_BANKS !== "undefined") ? FINAL_DEMAND_BANKS : {};
      /* a fighter's bank, looked up each time: on the console the banks live on the SD card and
         one not read for a while may be dropped to make room, so nothing keeps one across ticks */
      function fbank(f) { return BANK[f.id]; }
      const R = A.rules, ONE = 256, W = 320, H = 240;
      const STAGE_W = R.stageW, FLOOR = R.floorY, MARGIN = R.margin;
      const UI = A.ui, FXC = A.fx;
      const FI = byName(A.frames);
      /* a fighter or a stage by its id; each record carries its index from the build */
      function fighterById(id) {
        for (let i = 0; i < A.fighters.length; i++) if (A.fighters[i].id === id) return A.fighters[i];
        return undefined;
      }
      function stageById(id) {
        for (let i = 0; i < A.stages.length; i++) if (A.stages[i].id === id) return A.stages[i];
        return undefined;
      }
      /* rosters as indices into A.fighters and A.stages, so each record stays one */
      const ALL_FIGHTERS = A.fighters.map(function (f, i) { return i; });
      const ALL_STAGES = A.stages.map(function (s, i) { return i; });
      const PLAYABLE = ALL_FIGHTERS.filter(function (i) { return A.fighters[i].playable; });
      const PUBLIC_RIVALS = ALL_FIGHTERS.filter(function (i) { return !A.fighters[i].secret; });
      const PUBLIC_STAGES = ALL_STAGES.filter(function (i) { return !A.stages[i].secret; });

      /* fighter states */
      const ST_STAND = 0, ST_WALK = 1, ST_CROUCH = 2, ST_PREJUMP = 3, ST_AIR = 4, ST_LAND = 5, ST_ATTACK = 6, ST_BLOCK = 7,
        ST_BLOCKSTUN = 8, ST_HIT = 9, ST_LAUNCH = 10, ST_FLOOR = 11, ST_GETUP = 12, ST_THROWN = 13, ST_THROW = 14,
        ST_DIZZY = 15, ST_WIN = 16, ST_KO = 17, ST_VANISH = 18, ST_FINISH = 19, ST_BURIED = 20, ST_BREAK = 21;
      /* screens */
      const M_TITLE = 0, M_MENU = 1, M_SELECT = 2, M_VS = 3, M_FIGHT = 4, M_LADDER = 5, M_CONTINUE = 6, M_ENDING = 7, M_OVER = 8, M_STORY = 9, M_SETUP = 10, M_RESULT = 11, M_BONUS = 12, M_SECRET = 13, M_MARGIN = 14, M_GALLERY = 15;
      /* what kind of fight */
      const K_ARCADE = 0, K_VERSUS = 1, K_PRACTICE = 2, K_DEMO = 3;
      /* fight phases */
      const PH_INTRO = 0, PH_FIGHT = 1, PH_KO = 2, PH_ROUNDOVER = 3, PH_FINISH = 4, PH_FINALE = 5, PH_DONE = 6;
      /* special kinds, as tools/build-final-demand.js numbers them */
      const SK_PROJECTILE = 1, SK_RISE = 2, SK_TELEPORT = 3, SK_RUSH = 4, SK_STRIKE = 5, SK_CGRAB = 6, SK_DIVE = 7, SK_COUNTER = 8;
      const BTN = ["a", "b", "d"];

      const S = { mode: M_TITLE, t: 0, idle: 0, menu: 0, kind: K_ARCADE, cur: [0, 1], pick: 0, stageSel: 0, p1: "excel", p2: "audit", stage: "temple",
        rung: 0, order: [], appeals: 0, paused: false, pauseRival: false, over: false, god: false, auto: false, endT: 0, storyPage: 0, dossier: -1,
        setupRow: 0, vsLevel: 3, setupOpponent: -1, resultRow: 0, bonusSeen: 0, flowReady: false,
        cleanAudits: 0, appealed: false, secretOffered: false, secretBattle: false, secretOutcome: 0,
        secretCheated: false, secretPreview: false, devReveal: false };
      const FT = { phase: PH_INTRO, pt: 0, round: 1, ticks: 0, hitstop: 0, shake: 0, banner: "", banner2: "", bannerT: 0, camX: 80,
        winner: -1, finFx: -1, finT: 0, finName: "", stats: null, firstHit: -1, ambienceT: 0 };
      const CLERK = { hits: 0, t: 0, seen: false, side: 0 };
      const TRIAL = { index: -1, step: 0, count: 0, t: 0, fail: 0, face: 1 };
      const GALLERY = { pick: 0, replay: false, savedFighter: "excel" };
      const P = [null, null];
      let SHOTS = [];
      /* questions about the projectiles in flight, asked of a fighter's slot */
      function hasLiveShot(slot) { for (let i = 0; i < SHOTS.length; i++) if (SHOTS[i].o === slot && !SHOTS[i].decoy) return true; return false; }
      function hasLowShot(slot) { for (let i = 0; i < SHOTS.length; i++) if (SHOTS[i].o === slot && SHOTS[i].mv.low) return true; return false; }
      function liveShotNear(slot, x, range) {
        for (let i = 0; i < SHOTS.length; i++) {
          const s = SHOTS[i];
          if (s.o === slot && !s.decoy && ((s.x > x ? s.x - x : x - s.x) >> 8) < range) return true;
        }
        return false;
      }
      let FXL = [];
      const STATS = { fights: 0, rounds: 0, hits: 0, blocks: 0, throws: 0, throwBreaks: 0, specials: 0, finishers: 0, settlements: 0, timeouts: 0, kos: 0, combosMax: 0, stuck: 0, matches: 0, lastWinner: -1 };
      const TRAIN = { dummy: 0, drill: 0, display: 1, row: 0, guarded: false, inputs: new Uint16Array(8), head: 0, count: 0, last: -1,
        move: "READY", zone: 1, damage: 0, best: 0, hits: 0, quiet: 0, guide: -1, pick: 0, guideCount: 0, guideT: 0,
        pattern: -1, patternWait: 0, patternCount: 0,
        time0: new Uint8Array(64), time1: new Uint8Array(64), timeHead: 0, timeCount: 0, contactMask: 0 };
      const DUMMIES = ["STAND", "CROUCH", "GUARD HIGH", "GUARD LOW", "GUARD AFTER HIT", "SPARRING"];
      const DISPLAYS = ["CLEAN", "INPUTS", "HITBOXES", "INPUTS + HITBOXES", "FRAME TIMING"];
      const TIMING_COLOURS = [UI.dark, UI.mint, UI.gold, UI.red, UI.neon, UI.grey];
      const ZONE_NAMES = ["HIGH", "MID", "LOW", "OVERHEAD", "THROW"];
      const BONUS = { tier: 0, t: 0, time: 0, opened: 0, phase: 0, power: 0, charging: false, ready: false,
        started: false, strike: 0, attack: 0, hitY: 0, message: "", done: 0, resultT: 0, x: 112 };
      const BONUS_STRIKE = ["lowpunch", "lowkick", "lowkick"];

      /* ===== PALETTE ===== */
      /* a fighter's pixel holds its colour (1 to 48) in the low six bits and a rim-light tag in the top two */
      function remapFor(base) { const r = new Uint8Array(256); for (let t = 0; t < 4; t++) for (let i = 1; i <= 48; i++) r[(t << 6) | i] = base + i - 1; return r; }
      const REMAP = [remapFor(A.bands.p1), remapFor(A.bands.p2)];
      const FLASH = new Uint8Array(256);
      for (let i = 1; i < 256; i++) FLASH[i] = FXC.white;
      /* PAL mirrors the console's palette, for the light tables below */
      const PAL = new Uint8Array(768);
      function loadBand(base, pal, n) {
        for (let i = 0; i < n; i++) {
          const k = (base + i) * 3;
          PAL[k] = pal[i * 3]; PAL[k + 1] = pal[i * 3 + 1]; PAL[k + 2] = pal[i * 3 + 2];
          gfx.palSet(base + i, PAL[k], PAL[k + 1], PAL[k + 2]);
        }
      }

      /* ===== STAGE LIGHT =====
         The rim light on a fighter's edges belongs to the stage: its lamps on the left
         and on the right, a colour each (stages.js, or picked from the painting by the
         build). Four tables send any palette index to the index nearest the colour
         lit by that lamp: strongly on a fighter's outermost edge pixel, faintly on the
         one inside it. gfx.shade applies them to the pixels the build tagged, so the
         light stays on the stage's side whichever way a fighter faces. */
      const LIT0 = new Uint8Array(256), LIT1 = new Uint8Array(256), LIT2 = new Uint8Array(256), LIT3 = new Uint8Array(256);
      const LIT = [LIT0, LIT1, LIT2, LIT3];
      const LIGHT_R = [LIT[0], LIT[1], LIT[2], LIT[3]], LIGHT_L = [LIT[2], LIT[3], LIT[0], LIT[1]];
      function litTable(out, r, g, b, a) {
        for (let i = 0; i < 256; i++) {
          const k = i * 3;
          const tr = (PAL[k] * (256 - a) + r * a) >> 8, tg = (PAL[k + 1] * (256 - a) + g * a) >> 8, tb = (PAL[k + 2] * (256 - a) + b * a) >> 8;
          let best = i, bd = 1 << 30;
          for (let j = 1; j < 256; j++) {
            const q = j * 3, dr = PAL[q] - tr, dg = PAL[q + 1] - tg, db = PAL[q + 2] - tb;
            const d = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
            if (d < bd) { bd = d; best = j; }
          }
          out[i] = best;
        }
      }
      function lightStage(id) {
        const st = stageById(id), L = st && st.light ? st.light : null;
        if (!L) { for (let i = 0; i < 4; i++) for (let j = 0; j < 256; j++) LIT[i][j] = j; return; }
        litTable(LIT[0], L[0], L[1], L[2], R.rimOuter); litTable(LIT[1], L[0], L[1], L[2], R.rimInner);
        litTable(LIT[2], L[3], L[4], L[5], R.rimOuter); litTable(LIT[3], L[3], L[4], L[5], R.rimInner);
      }
      function loadFighterBand(slot, id, alt) { const b = BANK[id]; if (b) loadBand(slot ? A.bands.p2 : A.bands.p1, alt ? b.alt : b.pal, 48); }
      function loadStage(id) { const b = BANK["stage:" + id]; if (b) loadBand(A.bands.stage, b.pal, 128); }
      // One slow wave changes only authored emissive entries. The indexed art and
      // rim lookup tables stay fixed; reflected rim pixels share the moving light.
      const GLOW_WAVE = [0, 10, 37, 79, 128, 177, 219, 246, 256, 246, 219, 177, 128, 79, 37, 10];
      // Uneven low-amplitude lantern light, without consuming combat RNG.
      const LANTERN_WAVE = [0, 88, 36, 156, 72, 208, 104, 40, 168, 80, 256, 128, 64, 184, 96, 32];
      function animateStageLight() {
        if (S.mode !== M_FIGHT || S.paused || FT.phase === PH_FINALE) return;
        const st = stageById(S.stage), g = st ? st.glow : null;
        if (!g) return;
        const b = BANK["stage:" + S.stage];
        // The round clock already stops for pause and hit-stop. Other phases use
        // the original painting, including the prompt before a Final Notice.
        const t = FT.phase === PH_FIGHT ? (FT.pt % g.period) * 16 : 0;
        const i = cdiv(t, g.period), f = t % g.period;
        const curve = g.curve === 1 ? LANTERN_WAVE : GLOW_WAVE;
        const wave = curve[i] + cdiv((curve[(i + 1) & 15] - curve[i]) * f, g.period);
        const gain = 256 - ((wave * g.depth) >> 8);
        for (let n = 0; n < g.colours.length; n++) {
          const p = g.colours[n] * 3, k = (A.bands.stage + g.colours[n]) * 3;
          const r = (b.pal[p] * gain) >> 8, green = (b.pal[p + 1] * gain) >> 8, blue = (b.pal[p + 2] * gain) >> 8;
          if (PAL[k] === r && PAL[k + 1] === green && PAL[k + 2] === blue) continue;
          PAL[k] = r; PAL[k + 1] = green; PAL[k + 2] = blue;
          gfx.palSet(A.bands.stage + g.colours[n], r, green, blue);
        }
      }
      function campaignScene() {
        const id = S.mode === M_ENDING ? A.story.fighters[S.p1].endingScenes[S.storyPage] :
          (S.storyPage < A.story.prologue.length ? A.story.prologue[S.storyPage].scene : "");
        return id ? BANK["scene:" + id] : null;
      }
      function loadCampaignPage() {
        const b = campaignScene();
        if (b) loadBand(A.bands.stage, b.pal, 128);
        else { loadFighterBand(0, S.p1, false); loadStage(fighterById(S.p1).stage); }
      }
      function finaleLight() {
        const b = BANK["stage:" + S.stage];
        if (!b) return;
        // The arena recedes while the fighters and effect colours stay bright.
        // This palette change happens in update; drawing never advances it.
        for (let i = 0; i < 128; i++) {
          const p = i * 3, k = (A.bands.stage + i) * 3;
          for (let c = 0; c < 3; c++) PAL[k + c] = (b.pal[p + c] * 90) >> 8;
          gfx.palSet(A.bands.stage + i, PAL[k], PAL[k + 1], PAL[k + 2]);
        }
      }
      /* The title logo has up to sixteen colours of its own and the title draws nothing in
         the FX band, so the logo borrows that band while the title is up. Every other
         screen has the FX colours back before it draws a spark or builds a light table. */
      const FX_PAL = new Uint8Array(48);
      for (let i = 0; i < 48; i++) FX_PAL[i] = A.palette[A.bands.fx * 3 + i];
      let logoBand = false;
      function titleBand(on) {
        if (!A.logo || on === logoBand) return;
        logoBand = on;
        if (on) loadBand(A.bands.fx, A.logo.band, A.logo.n);
        else loadBand(A.bands.fx, FX_PAL, 16);
      }
      gfx.palLoad(A.palette); PAL.set(A.palette);

      /* ===== SOUND ===== */
      const SFX = {
        jab: [[0, 3, 300, 3, 110, 1], [0, 0, 520, 3, 90, 1]],
        punch: [[0, 3, 220, 4, 140, 1], [0, 0, 330, 4, 110, 1]],
        kick: [[0, 3, 180, 5, 150, 1], [0, 1, 260, 4, 100, 1]],
        heavy: [[0, 3, 120, 8, 200, 1], [0, 0, 110, 8, 160, 1], [2, 1, 80, 8, 140, 1]],
        uppercut: [[0, 3, 140, 8, 200, 1], [0, 0, 180, 4, 140, 1], [3, 0, 360, 6, 140, 1]],
        block: [[0, 3, 800, 3, 90, 1], [0, 0, 1200, 3, 70, 1]],
        // Guard materials share the same short tail; every note starts at contact.
        blockSteel: [[0, 3, 1200, 3, 75, 1], [0, 0, 784, 3, 60, 2], [0, 2, 1176, 3, 50, 1]],
        blockShell: [[0, 3, 2200, 3, 85, 1], [0, 0, 1568, 3, 45, 1], [0, 2, 392, 3, 60, 1]],
        blockLeather: [[0, 3, 420, 3, 90, 1], [0, 0, 196, 3, 65, 1]],
        blockCloth: [[0, 3, 1100, 3, 70, 1], [0, 0, 294, 3, 55, 1]],
        blockSludge: [[0, 3, 140, 3, 100, 1], [0, 0, 98, 3, 70, 1], [0, 2, 147, 3, 35, 1]],
        blockData: [[0, 3, 2200, 3, 65, 1], [0, 0, 660, 3, 55, 2], [0, 2, 990, 3, 60, 1]],
        armourClang: [[0, 3, 1600, 3, 100, 1], [0, 0, 784, 5, 105, 2], [2, 2, 1176, 6, 75, 1]],
        armourBreak: [[0, 3, 900, 7, 135, 1], [0, 1, 147, 7, 110, 1], [2, 2, 784, 3, 95, 2], [3, 2, 392, 6, 80, 1]],
        whoosh: [[0, 3, 600, 4, 40, 0]],
        swingPunch: [[0, 3, 1800, 3, 60, 1], [0, 2, 196, 2, 20, 1]],
        swingKick: [[0, 3, 800, 4, 70, 1], [0, 2, 392, 3, 25, 1]],
        swingHeavy: [[0, 3, 350, 5, 85, 1], [0, 2, 98, 4, 50, 1]],
        swingPalm: [[0, 3, 1450, 5, 68, 1], [0, 2, 196, 4, 30, 1]],
        swingClamp: [[0, 3, 200, 5, 90, 1], [0, 2, 73, 4, 55, 1]],
        swingPincer: [[0, 3, 520, 5, 80, 1], [0, 2, 147, 4, 42, 1]],
        swingBackfist: [[0, 3, 1050, 5, 70, 1], [0, 2, 294, 4, 28, 1]],
        swingChop: [[0, 3, 2300, 5, 55, 1], [0, 2, 392, 4, 22, 1]],
        swingRise: [[0, 3, 1600, 4, 70, 1], [0, 2, 588, 4, 35, 1]],
        swingAir: [[0, 3, 1000, 5, 60, 1], [0, 2, 262, 5, 25, 1]],
        stepShoe: [[0, 3, 1200, 2, 42, 1], [0, 2, 147, 2, 16, 1]],
        stepBoot: [[0, 3, 300, 3, 58, 1], [0, 2, 98, 3, 30, 1]],
        stepClaw: [[0, 3, 2200, 2, 36, 1], [0, 2, 784, 2, 18, 1]],
        stepCloth: [[0, 3, 1600, 2, 24, 1]],
        stepSludge: [[0, 3, 160, 4, 65, 1], [0, 2, 73, 4, 42, 1]],
        stepMetal: [[0, 3, 900, 3, 45, 1], [0, 2, 587, 3, 30, 1]],
        throw: [[0, 3, 100, 10, 180, 1], [4, 1, 90, 10, 150, 1]],
        throwBreak: [[0, 3, 850, 3, 115, 1], [0, 2, 784, 4, 100, 2], [3, 2, 1175, 5, 95, 1]],
        special: [[0, 0, 660, 4, 110, 1], [3, 0, 880, 4, 110, 1], [3, 0, 1320, 6, 110, 1]],
        refCast: [[0, 0, 1176, 2, 100, 2], [2, 0, 588, 2, 105, 2], [2, 2, 294, 4, 85, 1]],
        autosumCast: [[0, 2, 392, 2, 90, 1], [1, 0, 784, 2, 95, 1], [1, 0, 1568, 3, 105, 1]],
        redInkCast: [[0, 3, 1800, 2, 95, 1], [0, 2, 440, 3, 75, 1], [2, 3, 900, 4, 105, 1]],
        enquiryCast: [[0, 2, 784, 2, 95, 2], [2, 2, 1176, 2, 90, 2], [2, 2, 1568, 4, 100, 2]],
        paperTrailCast: [[0, 3, 600, 2, 90, 1], [0, 2, 147, 6, 85, 1], [2, 3, 1000, 2, 90, 1], [2, 3, 1400, 3, 75, 1]],
        seizureCast: [[0, 0, 1176, 2, 95, 2], [0, 2, 196, 5, 105, 1], [3, 0, 784, 4, 85, 2]],
        clampCast: [[0, 3, 1200, 3, 85, 1], [0, 2, 165, 4, 105, 1], [3, 3, 700, 3, 90, 1], [3, 2, 110, 3, 95, 1]],
        warrantCast: [[0, 3, 90, 4, 110, 1], [0, 0, 147, 5, 100, 1], [3, 2, 294, 5, 90, 2]],
        shellGameCast: [[0, 2, 294, 3, 110, 2], [2, 2, 440, 3, 95, 2], [2, 2, 294, 4, 100, 1]],
        pincerCast: [[0, 3, 1400, 2, 100, 1], [0, 2, 784, 3, 90, 2], [3, 3, 1000, 2, 85, 1], [0, 2, 392, 5, 100, 2]],
        pumpCast: [[0, 0, 330, 2, 95, 1], [1, 0, 660, 2, 100, 1], [1, 0, 1320, 3, 110, 1]],
        dumpCast: [[0, 0, 880, 2, 100, 1], [1, 0, 440, 2, 105, 1], [1, 0, 110, 4, 115, 1], [0, 3, 120, 4, 75, 1]],
        rugPullCast: [[0, 3, 1500, 3, 85, 1], [0, 0, 1320, 2, 90, 2], [2, 0, 165, 4, 105, 1]],
        remittanceCast: [[0, 2, 523, 3, 100, 2], [2, 2, 1047, 3, 95, 2], [2, 2, 784, 4, 85, 2]],
        vatRush: [[0, 3, 110, 6, 100, 1], [0, 1, 70, 12, 110, 1], [5, 1, 85, 8, 115, 1], [5, 1, 110, 6, 120, 1]],
        vatShot: [[0, 3, 200, 4, 75, 1], [0, 2, 200, 5, 115, 1], [4, 2, 150, 4, 100, 1], [4, 2, 300, 5, 120, 1]],
        vatGrab: [[0, 3, 100, 3, 100, 1], [0, 0, 180, 3, 110, 1], [3, 0, 120, 4, 120, 1]],
        dataCast: [[0, 0, 588, 3, 100, 1], [3, 0, 784, 3, 105, 1], [3, 0, 1176, 4, 110, 1]],
        waveCast: [[0, 1, 196, 6, 100, 1], [4, 1, 147, 6, 105, 1], [4, 1, 98, 6, 115, 1], [4, 3, 160, 4, 75, 1]],
        sludgeHit: [[0, 3, 180, 5, 150, 1], [0, 2, 150, 4, 145, 1], [3, 2, 75, 7, 130, 1], [3, 3, 340, 4, 90, 1]],
        dataHit: [[0, 3, 1800, 3, 110, 1], [0, 0, 1568, 3, 130, 2], [2, 0, 1176, 3, 105, 2], [2, 0, 784, 5, 90, 1]],
        waveHit: [[0, 3, 300, 5, 130, 1], [0, 2, 196, 4, 150, 1], [3, 2, 98, 7, 140, 1], [1, 1, 392, 4, 90, 2]],
        warpCast: [[0, 2, 1397, 2, 90, 1], [2, 0, 2093, 2, 85, 1], [2, 3, 1800, 2, 65, 1]],
        ledgerFold: [[0, 2, 1176, 3, 95, 2], [3, 2, 784, 3, 90, 2], [3, 2, 392, 5, 80, 1]],
        ledgerReturn: [[0, 2, 784, 3, 90, 2], [3, 2, 1176, 5, 95, 1]],
        offshoreDive: [[0, 3, 260, 6, 85, 1], [0, 2, 294, 4, 100, 2], [4, 2, 147, 6, 80, 1]],
        offshoreRise: [[0, 3, 400, 5, 80, 1], [0, 2, 196, 3, 90, 2], [3, 2, 392, 5, 100, 1]],
        domicileFade: [[0, 1, 196, 7, 75, 1], [0, 3, 900, 4, 65, 1], [3, 2, 294, 5, 85, 1]],
        domicileReturn: [[0, 1, 147, 6, 70, 1], [0, 2, 588, 4, 90, 2], [3, 2, 392, 5, 80, 1]],
        dataReturn: [[0, 0, 2093, 2, 85, 2], [2, 2, 1397, 3, 95, 2], [2, 3, 1600, 3, 60, 1]],
        ko: [[0, 3, 90, 20, 220, 1], [0, 1, 110, 20, 180, 1], [8, 1, 70, 30, 160, 1]],
        banner: [[0, 0, 523, 6, 130, 1], [6, 0, 784, 10, 130, 1]],
        roundCall: [[0, 1, 131, 16, 90, 1], [0, 2, 523, 8, 115, 2], [5, 2, 392, 12, 90, 1]],
        roundTick: [[0, 0, 784, 2, 70, 1], [0, 3, 1200, 2, 45, 1]],
        deadlineTick: [[0, 2, 1176, 3, 75, 2], [3, 2, 784, 3, 65, 1]],
        enquiryHold: [[0, 3, 850, 3, 85, 1], [0, 2, 1568, 4, 100, 2], [4, 2, 1176, 4, 85, 2], [4, 2, 784, 6, 75, 1]],
        enquiryRelease: [[0, 2, 784, 3, 80, 2], [3, 2, 1568, 5, 70, 1]],
        trustReady: [[0, 2, 392, 5, 90, 2], [4, 2, 588, 7, 85, 1], [0, 3, 1800, 2, 45, 1]],
        trustReversal: [[0, 3, 1200, 5, 130, 1], [0, 1, 196, 8, 105, 1], [0, 2, 1176, 4, 110, 2], [4, 2, 1568, 7, 95, 1]],
        fileCast: [[0, 3, 2600, 3, 65, 1], [0, 2, 659, 4, 90, 2], [3, 2, 330, 5, 75, 1]],
        paperHit: [[0, 3, 2200, 4, 110, 1], [0, 1, 165, 5, 100, 1], [2, 2, 494, 3, 80, 2]],
        omittedFade: [[0, 3, 1700, 3, 60, 1], [0, 2, 440, 4, 85, 2], [3, 2, 220, 5, 70, 1]],
        omittedReturn: [[0, 3, 2500, 2, 55, 1], [0, 2, 330, 3, 80, 2], [2, 2, 659, 4, 90, 1]],
        objectionReady: [[0, 2, 330, 4, 90, 2], [3, 2, 494, 5, 80, 1]],
        objectionReversal: [[0, 3, 2100, 4, 110, 1], [0, 1, 165, 6, 100, 1], [0, 2, 988, 5, 100, 2]],
        introExcel: [[0, 3, 2400, 3, 45, 1], [2, 3, 1600, 2, 30, 1]],
        introAudit: [[0, 2, 1568, 2, 55, 1], [0, 3, 3200, 1, 35, 1]],
        introBailiff: [[0, 1, 196, 4, 65, 1], [0, 3, 1800, 2, 55, 1], [2, 2, 784, 3, 40, 1]],
        introShell: [[0, 2, 1568, 3, 50, 1], [2, 2, 1176, 3, 40, 1]],
        introHodl: [[0, 0, 659, 2, 45, 1], [2, 0, 988, 2, 40, 1]],
        introNondom: [[0, 3, 1400, 5, 35, 1], [1, 2, 294, 4, 25, 1]],
        introVat: [[0, 3, 180, 5, 65, 1], [0, 1, 82, 6, 55, 1], [3, 3, 320, 3, 40, 1]],
        introAlgorithm: [[0, 2, 660, 4, 45, 1], [2, 2, 990, 4, 45, 1]],
        introRedacted: [[0, 3, 2700, 3, 45, 1], [2, 2, 330, 3, 30, 1]],
        roundFight: [[0, 3, 110, 6, 120, 1], [0, 1, 98, 12, 115, 1], [0, 2, 784, 8, 125, 2], [3, 2, 1176, 9, 105, 1]],
        tick: [[0, 0, 880, 3, 90, 1]],
        confirm: [[0, 0, 660, 4, 110, 1], [4, 0, 990, 6, 110, 1]],
        caseWon: [[0, 0, 523, 6, 105, 1], [5, 0, 659, 6, 110, 1], [10, 0, 784, 12, 115, 1], [0, 1, 131, 20, 70, 1]],
        caseLost: [[0, 1, 196, 9, 100, 1], [8, 1, 175, 9, 95, 1], [16, 1, 131, 18, 100, 1]],
        sealBreak: [[0, 3, 160, 7, 160, 1], [0, 1, 131, 8, 120, 1], [5, 0, 784, 6, 100, 1]],
        appeal: [[0, 0, 392, 5, 100, 1], [5, 0, 523, 5, 105, 1], [10, 0, 659, 5, 110, 1], [15, 0, 1047, 14, 115, 1]],
        appealTick: [[0, 0, 784, 4, 85, 1]],
        land: [[0, 3, 160, 3, 70, 1]],
        bodyLand: [[0, 3, 95, 7, 125, 1], [0, 1, 65, 9, 120, 1], [2, 3, 180, 4, 60, 1]],
        // Steel and weight arrive together; no delayed note can steal a later hit.
        bailiffLand: [[0, 3, 180, 4, 95, 1], [0, 2, 73, 7, 85, 1], [0, 0, 440, 4, 45, 1]],
        bailiffFall: [[0, 3, 100, 7, 120, 1], [0, 1, 65, 9, 100, 1], [0, 2, 147, 7, 70, 1], [0, 0, 392, 6, 55, 1]],
        vatLand: [[0, 3, 90, 6, 100, 1], [0, 1, 65, 12, 130, 1], [2, 0, 392, 5, 80, 2], [3, 2, 98, 8, 80, 1]],
        algorithmLand: [[0, 3, 700, 3, 80, 1], [0, 0, 196, 7, 110, 1], [2, 2, 784, 3, 80, 2], [2, 2, 392, 5, 75, 1]],
        settlement: [[0, 2, 523, 14, 70, 2], [6, 2, 659, 12, 65, 2], [12, 2, 784, 16, 60, 2]],
        settleTea: [[0, 2, 1320, 9, 65, 2], [4, 2, 1760, 12, 45, 2]],
        settleClearance: [[0, 3, 1800, 4, 45, 1], [3, 2, 1047, 12, 65, 2]],
        settleKeys: [[0, 2, 1568, 6, 60, 2], [3, 2, 2093, 6, 50, 2], [6, 2, 1319, 10, 45, 2]],
        settleBoat: [[0, 3, 700, 7, 35, 1], [2, 0, 392, 14, 55, 2], [5, 2, 784, 10, 45, 2]],
        settleIce: [[0, 3, 1300, 3, 50, 1], [2, 2, 988, 10, 55, 2], [6, 2, 1319, 9, 40, 2]],
        settleRoots: [[0, 3, 170, 5, 55, 1], [3, 0, 330, 10, 45, 2], [7, 2, 659, 14, 50, 2]],
        finisher: [[0, 3, 70, 30, 230, 1], [0, 1, 98, 20, 180, 1], [10, 0, 523, 8, 150, 1], [8, 0, 659, 8, 150, 1], [8, 0, 784, 16, 160, 1]],
        finLedger: [[0, 3, 160, 10, 180, 1], [0, 1, 131, 10, 170, 1], [8, 0, 523, 6, 120, 1], [6, 0, 659, 6, 120, 1], [6, 0, 784, 18, 120, 1]],
        finSeal: [[0, 3, 90, 14, 210, 1], [0, 0, 196, 12, 180, 1], [10, 0, 392, 8, 120, 1], [8, 0, 294, 16, 100, 1]],
        finClamp: [[0, 3, 700, 5, 180, 1], [3, 3, 120, 15, 200, 1], [0, 0, 82, 16, 180, 1], [12, 0, 165, 12, 120, 1]],
        finTide: [[0, 3, 360, 26, 140, 1], [0, 1, 440, 8, 130, 1], [6, 1, 330, 8, 130, 1], [6, 1, 220, 12, 130, 1], [8, 1, 110, 18, 100, 1]],
        finCrash: [[0, 0, 880, 5, 160, 1], [4, 0, 660, 5, 160, 1], [4, 0, 440, 5, 160, 1], [4, 0, 220, 5, 160, 1], [4, 3, 80, 22, 200, 1]],
        finShred: [[0, 3, 620, 9, 170, 1], [7, 3, 420, 9, 150, 1], [7, 3, 240, 12, 140, 1], [8, 0, 98, 16, 120, 1]],
        finCompound: [[0, 2, 98, 12, 150, 1], [5, 3, 260, 6, 120, 1], [6, 2, 73, 14, 150, 1], [7, 3, 180, 8, 110, 1], [6, 2, 49, 20, 130, 1]],
        finEstate: [[0, 1, 220, 24, 140, 1], [0, 0, 277, 24, 100, 1], [0, 2, 330, 24, 100, 1], [20, 0, 110, 24, 130, 1]]
      };
      const TRIAL_SOUND = [[0, 2, 392, 5, 55, 2], [4, 2, 494, 5, 55, 2], [4, 2, 587, 9, 60, 2]];
      const CLERK_SOUND = [[0, 3, 140, 4, 65, 1], [0, 0, 330, 7, 55, 2], [3, 2, 660, 10, 50, 2]];
      const SETTLEMENT_SOUNDS = ["settleTea", "settleClearance", "settleKeys", "settleBoat", "settleIce", "settleRoots"];
      const FIN_SOUNDS = ["finLedger", "finSeal", "finClamp", "finTide", "finCrash", "finEstate", "finShred", "finCompound"];
      const BOSS_CAST_SOUNDS = {standard:"vatRush", added:"vatShot", reverse:"vatGrab", stream:"dataCast", storm:"waveCast", relocate:"warpCast", sealed:"fileCast", omitted:"omittedFade", objection:"objectionReady"};
      const FIGHTER_CAST_SOUNDS = {
        ref:"refCast", autosum:"autosumCast", ctrlz:"ledgerFold",
        redpen:"redInkCast", enquiry:"enquiryCast", papertrail:"paperTrailCast",
        seizure:"seizureCast", clamp:"clampCast", warrant:"warrantCast",
        offshore:"offshoreDive", shellgame:"shellGameCast", pincer:"pincerCast",
        pump:"pumpCast", dump:"dumpCast", rugpull:"rugPullCast",
        remittance:"remittanceCast", domicile:"domicileFade", trust:"trustReady"
      };
      const TELEPORT_RETURN_SOUNDS = ["ledgerReturn", "offshoreRise", "domicileReturn", "dataReturn", "omittedReturn"];
      const INTRO_SOUNDS = {excel:"introExcel", audit:"introAudit", bailiff:"introBailiff", shell:"introShell", hodl:"introHodl", nondom:"introNondom", vat:"introVat", algorithm:"introAlgorithm", redacted:"introRedacted"};
      const STEP_SOUNDS = {excel:"stepShoe", audit:"stepShoe", bailiff:"stepBoot", shell:"stepClaw", hodl:"stepBoot", nondom:"stepCloth", vat:"stepSludge", algorithm:"stepMetal", redacted:"stepCloth"};
      const HEAVY_SWING_SOUNDS = {audit:"swingPalm", bailiff:"swingClamp", shell:"swingPincer", hodl:"swingBackfist", nondom:"swingChop"};
      const GUARD_SOUNDS = {excel:"block", audit:"block", bailiff:"blockSteel", shell:"blockShell", hodl:"blockLeather", nondom:"blockCloth", vat:"blockSludge", algorithm:"blockData", redacted:"blockCloth"};
      // Footsteps yield until every note already scheduled on their channels ends.
      // This clock only controls quiet foley; it never gates a combat sound.
      const soundUntil = new Int32Array(4);
      let sfxTick = -1;
      function queueSound(rows) {
        let at = con.tick;
        for (let i = 0; i < rows.length; i++) {
          const r = rows[i]; at += r[0];
          if (soundUntil[r[1]] < at + r[3]) soundUntil[r[1]] = at + r[3];
        }
        snd.seq(rows);
      }
      function play(name) { const r = SFX[name]; if (r) queueSound(r); }
      function playHit(name) { if (sfxTick === con.tick) return; sfxTick = con.tick; play(name); }
      function footstep(f, previousX) {
        if (FT.phase !== PH_FIGHT || f.s !== ST_WALK || f.y || f.freeze || f.vanish || f.at !== 0) return;
        if (f.frame !== FI.walk1 && f.frame !== FI.walk4) return;
        const moved = f.x - previousX;
        if (moved > -128 && moved < 128) return;
        const name = STEP_SOUNDS[f.id], rows = SFX[name];
        for (let i = 0; i < rows.length; i++) if (soundUntil[rows[i][1]] > con.tick) return;
        play(name);
      }
      let musicNow = null;
      function music(slot) {
        const file = slot ? A.music[slot] : null;
        if (file === musicNow) return;
        musicNow = file;
        if (file) snd.music(file); else snd.musicStop(30);
      }

      /* ===== INPUT =====
         A fighter reads a controller: the player's pad or an AI's, one record for both,
         read through padDir, padBlock, padPeek, padTake and padStart. dir is numpad
         relative to the way the fighter faces. The hold, press and startInput fields
         let the checks under tools/ steer a fighter: holdDir and holdBlock (-1 when
         unused) override the stick and the guard; with scripted set, the only button
         is press (-1 for none), spent when taken; startInput reads START from the
         player on an AI's pad. */
      function newPad(human, level) {
        const lv = A.ladder.ai[level < 0 ? 0 : (level > 7 ? 7 : level)];
        return { human: human, ai: { level: level, lv: lv, fx: 0, fy: 0, c: false, buf: [0, 0, 0], plan: [], pi: 0, pt: 0, think: 20, idle: level < 0, spT: 0 },
          holdDir: -1, holdBlock: -1, scripted: false, press: -1, startInput: false };
      }
      function playerPad() { const pad = newPad(true, -1); pad.ai = null; return pad; }
      function aiPad(level) { return newPad(false, level); }
      function padDir(pad, face) {
        if (pad.holdDir >= 0) return pad.holdDir;
        if (!pad.human) return pad.ai ? numpad(pad.ai.fx, pad.ai.fy) : 5;
        const h = input.held;
        let x = (h.right ? 1 : 0) - (h.left ? 1 : 0);
        const y = (h.up ? 1 : 0) - (h.down ? 1 : 0);
        if (face < 0) x = -x;
        return numpad(x, y);
      }
      function padBlock(pad) {
        if (pad.holdBlock >= 0) return pad.holdBlock > 0;
        if (!pad.human) return pad.ai ? pad.ai.c : false;
        return !!input.held.c;
      }
      function padPeek(pad, b) {
        if (pad.scripted) return b === pad.press;
        if (!pad.human) return pad.ai ? pad.ai.buf[b] > 0 : false;
        return input.peek(BTN[b]);
      }
      function padTake(pad, b) {
        if (pad.scripted) { if (b !== pad.press) return false; pad.press = -1; return true; }
        if (!pad.human) {
          const ai = pad.ai;
          if (!ai || ai.buf[b] <= 0) return false;
          ai.buf[b] = 0;
          return true;
        }
        return input.take(BTN[b]);
      }
      function padStart(pad) { return pad.human || pad.startInput ? input.take("start") : false; }

      /* ===== FIGHTERS ===== */
      function newFighter(slot, id, alt, pad) {
        const d = fighterById(id);
        return {
          slot: slot, id: id, d: d, b: BANK[id], alt: alt, pad: pad,   // b for the checks only; the game reads fbank(f)
          x: 0, y: 0, vx: 0, vy: 0, face: slot ? -1 : 1, s: ST_STAND, st: 0,
          mv: null, seq: null, si: 0, sk: 0, hitDone: false, special: null,
          hp: d.health, maxHp: d.health, shownHp: d.health, healthSeen: d.health, healthHold: 0, stun: 0, juggle: 0, invul: 0, armor: 0, combo: 0,
          pushV: 0, flash: 0, freeze: 0, vanish: 0, counter: 0, throwInvul: 0, crouching: false, airUsed: false,
          frame: FI.idle1, an: null, ai: 0, at: 0, rev: false, hist: new Uint8Array(32), head: 0,
          wins: 0, perfect: true, throwDmg: 0, throwKind: 0, throwBreak: 0, breakAt: 0, partner: null, comboShow: 0, comboT: 0, comboDamage: 0, impact: "", impactT: 0, koFall: false
        };
      }
      function setAnim(f, name, rev) {
        const an = A.anims[name];
        if (f.an === an && f.rev === !!rev) return;
        f.an = an; f.rev = !!rev; f.ai = 0; f.at = 0;
        f.frame = an.frames[f.rev ? an.frames.length - 1 : 0];
      }
      function tickAnim(f) {
        const an = f.an;
        if (!an) return;
        f.at++;
        if (f.at < an.ticks) return;
        f.at = 0;
        const n = an.frames.length;
        if (f.ai + 1 < n) f.ai++;
        else if (an.loop) f.ai = 0;
        f.frame = an.frames[f.rev ? n - 1 - f.ai : f.ai];
      }
      function grounded(f) { return f.y <= 0 && f.vy === 0; }
      function toState(f, s) {
        if (f.s === ST_THROW && s !== ST_THROW) releaseThrow(f);
        f.s = s; f.st = 0;
      }
      function standUp(f) {
        f.mv = null; f.seq = null; f.special = null; f.vx = 0; f.armor = 0; f.counter = 0;
        f.throwKind = 0; f.throwBreak = 0; f.breakAt = 0;
        const d = padDir(f.pad, f.face);
        if (d <= 3) { toState(f, ST_CROUCH); setAnim(f, "crouch"); f.crouching = true; }
        else { toState(f, ST_STAND); setAnim(f, "idle"); f.crouching = false; }
      }
      function faceOpp(f, o) { if (o.x > f.x + ONE) f.face = 1; else if (o.x < f.x - ONE) f.face = -1; }

      /* ===== MOVES ===== */
      function startMove(f, mv, special) {
        toState(f, ST_ATTACK);
        f.mv = mv; f.seq = mv.seq; f.si = 0; f.sk = 0; f.hitDone = false; f.special = special ? special : null;
        f.frame = f.seq[0];
        f.crouching = !!mv.crouching;
        if (S.kind === K_PRACTICE && f.slot === 0) {
          TRAIN.move = mv.name; TRAIN.zone = mv.zone;
          if (TRAIN.guide >= 0 && special === f.d.specials[TRAIN.guide]) { TRAIN.guideCount++; TRAIN.guideT = 90; }
        }
        if (S.kind === K_PRACTICE && f.slot === 1 && TRAIN.pattern >= 0 && ((TRAIN.pattern < 3 && special === f.d.specials[TRAIN.pattern]) || (TRAIN.pattern >= 3 && mv === patternMove(f)))) {
          TRAIN.patternCount++; TRAIN.patternWait = 60;
        }
        if (!mv.air && !(special && special.airOnly)) f.vx = 0;
        if (special) { STATS.specials++; play((f.d.boss ? BOSS_CAST_SOUNDS[special.id] : FIGHTER_CAST_SOUNDS[special.id]) || "special"); onSpecialStep(f); }
        else swingSound(f);
      }
      // The swish belongs to the first active pose, not the held windup.
      // All rows start together so a later swish cannot overwrite a hit sound.
      function swingSound(f) {
        if (f.special || f.seq[f.si * 3 + 2] !== 1) return;
        for (let i = 0; i < f.si; i++) if (f.seq[i * 3 + 2] === 1) return;
        const mv = f.mv;
        // Actual heavy strikes get their material texture; other normals keep their class cue.
        if (mv === f.d.moves.heavy && HEAVY_SWING_SOUNDS[f.id]) { play(HEAVY_SWING_SOUNDS[f.id]); return; }
        play(mv.zone === 4 ? "whoosh" : (mv.air ? "swingAir" : (mv.launch ? "swingRise" :
          (mv.sound === "heavy" ? "swingHeavy" : (mv.sound === "kick" ? "swingKick" : "swingPunch")))));
      }
      function stepMove(f) {
        f.sk++;
        if (f.sk < f.seq[f.si * 3 + 1]) return;
        f.sk = 0; f.si++;
        if (f.si * 3 >= f.seq.length) { endMove(f); return; }
        f.frame = f.seq[f.si * 3];
        if (f.special) onSpecialStep(f);
        else swingSound(f);
      }
      function endMove(f) {
        /* a move still in the air holds its last step until the floor */
        if (f.y > 0) { f.si = lastStep(f.seq); f.sk = 0; return; }
        standUp(f);
      }
      function lastStep(seq) { let n = 0, k = 0; while (k + 3 < seq.length) { k += 3; n++; } return n; }
      function active(f) { return f.s === ST_ATTACK && f.seq && f.seq[f.si * 3 + 2] === 1 && !f.hitDone; }

      /* ===== SPECIALS ===== */
      function onSpecialStep(f) {
        const sp = f.special, o = P[1 - f.slot];
        const isH = f.seq[f.si * 3 + 2] === 1;
        if (sp.kind === SK_PROJECTILE && f.si === sp.spawnAt && f.sk === 0) spawnShot(f, sp);
        else if (sp.kind === SK_RISE && isH && f.y === 0 && f.vy === 0) { f.vy = sp.vy; f.vx = f.face * sp.vx; f.invul = sp.invul; f.y = 1; }
        else if (sp.kind === SK_RUSH) f.vx = isH ? f.face * sp.vx : 0;
        else if (sp.kind === SK_TELEPORT && f.si === sp.vanishAt && f.sk === 0) { f.vanish = sp.vanish; f.invul = sp.vanish + 4; teleportFeedback(f, false); }
        else if (sp.kind === SK_DIVE && isH && f.sk === 0) { f.vx = f.face * sp.vx; f.vy = sp.vy; }
        else if (sp.kind === SK_CGRAB && isH && f.sk === 0) { if (tryThrow(f, o, sp.throwRange, sp.dmg)) return; }
        else if (sp.kind === SK_COUNTER && f.si === 0 && f.sk === 0) f.counter = f.seq[1];
        if (sp.armor && f.si === 0 && f.sk === 0) f.armor = sp.armor;
      }
      function trySpecial(f, air) {
        const sps = f.d.specials;
        for (let i = 0; i < sps.length; i++) {
          const sp = sps[i];
          if (!!sp.airOnly !== !!air) continue;
          if (!padPeek(f.pad, sp.button)) continue;
          if (!motionMatch(f.hist, f.head, sp.motion)) continue;
          if (sp.kind === SK_PROJECTILE && hasLiveShot(f.slot)) continue;
          padTake(f.pad, sp.button);
          startMove(f, sp, sp);
          return true;
        }
        return false;
      }
      function tryFinisher(f) {
        const o = P[1 - f.slot], arena = stageById(S.stage).finisher;
        let fin = f.d.finisher;
        if (arena && f.d.playable && padPeek(f.pad, arena.button) && motionMatch(f.hist, f.head, arena.motion)) fin = arena;
        const offer = f.d.settlement;
        if (offer && padPeek(f.pad, offer.button) && motionMatch(f.hist, f.head, offer.motion)) fin = offer;
        if (!fin || FT.phase !== PH_FINISH || o.s !== ST_DIZZY) return false;
        if (!padPeek(f.pad, fin.button) || !motionMatch(f.hist, f.head, fin.motion)) return false;
        const dx = (o.x > f.x ? o.x - f.x : f.x - o.x) >> 8;
        const close = fin.fx >= 6 ? throwReach(f, o, 80) : 80;
        if (fin.far ? dx < 110 : dx > close) return false;
        padTake(f.pad, fin.button);
        FT.phase = PH_FINALE; FT.pt = 0; FT.finFx = fin.fx; FT.finName = fin.name;
        FT.hitstop = 0; SHOTS = []; FXL = [];
        f.pushV = 0; o.pushV = 0; o.flash = 0; o.freeze = 0;
        const settlement = fin.fx >= 8, arenaFinish = fin.fx >= 6 && fin.fx < 8, gap = arenaFinish || settlement ? 66 : (fin.far ? 80 : 40);
        f.x = (240 - f.face * gap) * ONE; o.x = (240 + f.face * gap) * ONE;
        f.y = 0; o.y = 0; f.vy = 0; o.vy = 0; o.vx = 0; o.face = -f.face; FT.camX = 80;
        finaleLight();
        toState(f, ST_FINISH); f.mv = null; f.seq = null; f.frame = settlement ? FI.settle1 : (arenaFinish ? FI.coil : FI.fin1); f.vx = 0;
        if (arenaFinish) toState(o, ST_BURIED);
        STATS.finishers++;
        if (settlement) { STATS.settlements++; play("settlement"); music(null); }
        else play("finisher");
        FT.bannerT = 0;
        if (!arenaFinish && S.kind === K_ARCADE && f.slot === 0) {
          if (settlement) { if (!S.god && !S.secretCheated && !S.secretPreview) SAVE.settlements |= 1 << f.d.index; }
          else SAVE.fin |= 1 << f.d.index;
          saveWrite();
        }
        return true;
      }
      function vanishEnd(f) {
        const o = P[1 - f.slot], sp = f.special;
        let nx;
        if (sp && sp.to === 1) nx = o.x + (o.x > f.x ? 40 : -40) * ONE;
        else nx = o.x + (o.face > 0 ? -44 : 44) * ONE;
        nx = clampX(nx);
        f.x = nx; faceOpp(f, o);
        teleportFeedback(f, true);
      }
      function teleportFeedback(f, arrival) {
        const style = f.id === "excel" ? 0 : (f.id === "shell" ? 1 : (f.id === "nondom" ? 2 : (f.id === "redacted" ? 4 : 3)));
        FXL.push({k:7, x:f.x >> 8, y:FLOOR - (f.y >> 8), h:sprite(f).ay, t:0, o:f.slot, style:style, arrival:arrival});
        if (arrival) play(TELEPORT_RETURN_SOUNDS[style]);
      }

      /* ===== COMBAT ===== */
      const RA = [0, 0, 0, 0], RB = [0, 0, 0, 0];
      function boxOf(f, which, out, reach) {
        const k = f.frame * 4, src = which ? fbank(f).hit : fbank(f).hurt;
        let x0 = src[k], y0 = src[k + 1], x1 = src[k + 2], y1 = src[k + 3];
        if (reach) x1 += reach;
        const px = f.x >> 8, py = FLOOR - (f.y >> 8);
        if (f.face > 0) { out[0] = px + x0; out[2] = px + x1; } else { out[0] = px - x1; out[2] = px - x0; }
        out[1] = py + y0; out[3] = py + y1;
        return out;
      }
      function hittable(d) {
        if (S.kind === K_PRACTICE && TRAIN.drill && d.slot === 1) return false;
        if (d.invul > 0 || d.vanish > 0) return false;
        if (d.s === ST_FLOOR || d.s === ST_GETUP || d.s === ST_THROWN || d.s === ST_KO || d.s === ST_BURIED || d.s === ST_WIN) return false;
        if (d.s === ST_LAUNCH && d.juggle >= R.juggleMax) return false;
        return true;
      }
      function isBlocking(d, travel) {
        if (!(d.s === ST_BLOCK || d.s === ST_BLOCKSTUN) || d.y > 0) return false;
        if (!padBlock(d.pad)) return false;
        return d.face === -travel;
      }
      function spark(x, y, kind, face, strong) { FXL.push({ k: kind, x: x, y: y, t: 0, face: face || 0, strong: !!strong }); }
      function noteUppercut(a, d, mv, lost, fromShot, counter, x) {
        if (FT.phase !== PH_FIGHT || S.kind === K_PRACTICE || S.kind === K_DEMO || a.slot !== 0 || !a.d.playable || fromShot || counter || lost <= 0 || mv !== a.d.moves.uppercut) return;
        if (CLERK.hits < 3) CLERK.hits++;
        if (CLERK.hits < 3 || CLERK.seen || d.hp <= 0) return;
        CLERK.seen = true; CLERK.t = 96; CLERK.side = x - FT.camX < 160 ? 1 : 0;
      }
      function updateClerk() {
        if (!CLERK.t) return;
        if (FT.phase !== PH_FIGHT) { CLERK.t = 0; return; }
        CLERK.t--;
        if (CLERK.t === 60) {
          queueSound(CLERK_SOUND);
          if (S.kind === K_ARCADE && !S.auto && !S.god && !S.secretCheated && !S.secretPreview && !SAVE.clerk) { SAVE.clerk = 1; saveWrite(); }
        }
      }
      function shotImpact(a, mv, x, y, face) {
        if (!(mv.shotArt >= 0) || !fbank(a).shots || mv.shotArt >= fbank(a).shots.length) return false;
        FXL.push({ k: 3, x: x, y: y, t: 0, o: a.slot, art: mv.shotArt, face: face || a.face });
        return true;
      }
      function announce(f, text) { f.impact = text; f.impactT = 72; }
      function banner(a, b, t) { FT.banner = a; FT.banner2 = b || ""; FT.bannerT = t; }
      /* a landed or blocked attack from a (or its shot) on d */
      function strike(a, d, mv, cx, cy, fromShot, shotFace) {
        // A projectile keeps its direction after its owner crosses or teleports.
        // A returning boomerang hits from its current path, not its launch side.
        const away = fromShot && shotFace ? shotFace : (a.x > d.x ? -1 : 1);
        if (d.counter > 0 && !fromShot && a.s === ST_ATTACK) {
          /* a counter stance answers: the attacker eats the counter's strike */
          const sp = d.special;
          d.counter = 0;
          if (sp && sp.strike) { d.seq = sp.strike; d.si = 0; d.sk = 0; d.frame = d.seq[0]; d.hitDone = true; }
          FXL.push({k:6, x:cx, y:cy, t:0, face:d.face});
          land(a, d, sp, (a.x + d.x) >> 9, cy, false, true);
          return;
        }
        if (isBlocking(d, away)) {
          if (!blocks(mv.zone, d.crouching)) { land(d, a, mv, cx, cy, fromShot, false, shotFace); return; }
          if (a.slot === 0) failTrial(3);
          timingContact(a, fromShot);
          toState(d, ST_BLOCKSTUN); d.stun = mv.blockstun; d.throwInvul = R.throwInvul;
          d.pushV = away * mv.push * 48;
          if (mv.chip && !(S.god && d.slot === 0)) { const before = d.hp; d.hp -= mv.chip; if (d.hp < 1) d.hp = 1; if (d.hp < before) d.perfect = false; }
          spark(cx, cy, 1, away); playHit(GUARD_SOUNDS[d.id] || "block"); STATS.blocks++;
          if (S.kind === K_PRACTICE) TRAIN.quiet = 0;
          FT.hitstop = R.hitstopLight >> 1;
          return;
        }
        land(d, a, mv, cx, cy, fromShot, false, shotFace);
      }
      function land(d, a, mv, cx, cy, fromShot, counter, shotFace) {
        timingContact(a, fromShot);
        const away = fromShot && shotFace ? shotFace : (a.x > d.x ? -1 : 1);
        const armoured = d.armor > 0 && !fromShot;
        const protectedPlayer = S.god && d.slot === 0;
        const dmg = armoured ? mv.dmg >> 1 : scaled(mv.dmg, d.combo, R.comboScale);
        const lost = protectedPlayer ? 0 : (d.hp < dmg ? d.hp : dmg);
        if (lost > 0 && (a.slot !== 0 || armoured || fromShot || counter)) failTrial(a.slot === 0 ? 2 : 4);
        // Armour changes the damage once. Even a fatal armoured hit must not fall
        // through and apply the full damage a second time.
        if (!protectedPlayer) d.hp -= dmg;
        if (lost > 0) d.perfect = false;
        if (S.kind === K_PRACTICE) { TRAIN.quiet = 0; if (d.slot === 1 && lost > 0) TRAIN.guarded = true; }
        if (FT.firstHit < 0 && lost > 0) { FT.firstHit = a.slot; announce(a, "FIRST STRIKE"); }
        if (armoured) {
          d.armor--; d.flash = 6;
          FXL.push({k:8, x:cx, y:cy, t:0, face:away, broken:d.armor === 0});
          playHit(counter ? (a.id === "redacted" ? "objectionReversal" : "trustReversal") : (d.armor ? "armourClang" : "armourBreak"));
          STATS.hits++;
          if (S.kind === K_PRACTICE && a.slot === 0) {
            TRAIN.damage = lost; if (lost > TRAIN.best) TRAIN.best = lost; if (TRAIN.hits < 1) TRAIN.hits = 1;
          }
          announce(d, "ARMOUR");
          FT.hitstop = R.hitstopLight >> 1;
          if (d.hp > 0) return;
          d.hp = 0;
          if (S.kind === K_PRACTICE) { d.hp = d.maxHp; return; }
          if (FT.phase === PH_FIGHT && P[1 - d.slot].wins + 1 >= 2) {
            STATS.kos++; play("ko"); FT.winner = 1 - d.slot; roundWon(1 - d.slot, 0); return;
          }
          knock(d, away, 2400, 900, true);
          return;
        }
        if (counter) announce(a, "REVERSAL");
        else if (d.s === ST_ATTACK && !fromShot) {
          let recovering = false;
          if (d.seq) for (let i = 0; i < d.si; i++) if (d.seq[i * 3 + 2]) recovering = true;
          announce(a, recovering && d.seq[d.si * 3 + 2] !== 1 ? "PUNISH" : "COUNTER HIT");
        }
        if (d.combo === 0) a.comboDamage = 0;
        a.comboDamage += lost;
        trainingDamage(a);
        if (S.kind === K_PRACTICE && d.hp <= 0) d.hp = d.maxHp;
        d.combo++; a.comboShow = d.combo; a.comboT = 60;
        if (d.combo > STATS.combosMax) STATS.combosMax = d.combo;
        d.flash = 4; d.throwInvul = R.throwInvul; d.counter = 0; d.armor = 0;
        if (fromShot) d.face = -away;
        STATS.hits++;
        noteUppercut(a, d, mv, lost, fromShot, counter, cx);
        recordTrialHit(a, d, mv, lost, fromShot, counter);
        const heavy = mv.dmg >= 100 || mv.knockdown || mv.launch;
        FT.hitstop = heavy ? R.hitstopHeavy : R.hitstopLight;
        if (heavy) FT.shake = 8;
        if (!fromShot || !shotImpact(a, mv, cx, cy, shotFace)) spark(cx, cy, 0, away, heavy);
        playHit(counter ? (a.id === "redacted" ? "objectionReversal" : "trustReversal") : (mv.freeze && d.hp > 0 ? "enquiryHold" : (mv.sound || "punch")));
        if (mv.freeze && d.hp > 0) { d.freeze = mv.freeze; }
        if (d.special && d.s === ST_ATTACK) { d.special = null; }
        if (d.hp <= 0) {
          d.hp = 0;
          /* the blow that decides the match leaves the loser dazed on his feet: SETTLE UP! */
          if (FT.phase === PH_FIGHT && P[1 - d.slot].wins + 1 >= 2) { STATS.kos++; play("ko"); FT.winner = 1 - d.slot; roundWon(1 - d.slot, 0); return; }
          knock(d, away, 2400, 900, true);
          return;
        }
        if (mv.launch || d.y > 0 || d.s === ST_LAUNCH) { knock(d, away, mv.launch || 1600, 500, false); d.juggle++; return; }
        if (mv.sweep) { knock(d, away, 900, 300, false); return; }
        if (mv.knockdown) { knock(d, away, 1300, 900, false); return; }
        toState(d, ST_HIT); d.stun = mv.hitstun; d.mv = null; d.seq = null; d.vx = 0;
        d.pushV = away * mv.push * 56;
        setAnim(d, d.crouching ? "hitcrouch" : (mv.zone === 2 || mv.zone === 1 ? "hitbody" : "hithigh"));
      }
      function knock(d, away, vy, vx, ko) {
        toState(d, ST_LAUNCH); d.mv = null; d.seq = null; d.special = null; d.vanish = 0;
        d.vy = vy; d.vx = away * vx; d.y = d.y > 0 ? d.y : 1; d.koFall = ko; d.crouching = false;
        setAnim(d, "knockback");
      }
      function throwReach(a, d, range) {
        // A normal grab must reach past physical separation, including giants
        // and a Bailiff mirror. Longer command-grab ranges keep their reach.
        const touch = a.d.width + d.d.width + 4;
        return range > touch ? range : touch;
      }
      function tryThrow(a, d, range, dmg, normal) {
        if (S.kind === K_PRACTICE && TRAIN.drill && d.slot === 1) return false;
        if (!grounded(d) || d.throwInvul > 0 || d.invul > 0 || d.vanish > 0) return false;
        if (d.s === ST_LAUNCH || d.s === ST_FLOOR || d.s === ST_GETUP || d.s === ST_THROWN || d.s === ST_KO || d.s === ST_HIT || d.s === ST_BLOCKSTUN) return false;
        const dx = (d.x > a.x ? d.x - a.x : a.x - d.x) >> 8;
        if (dx > throwReach(a, d, range)) return false;
        toState(a, ST_THROW); a.seq = A.throwSeq; a.si = 0; a.sk = 0; a.frame = a.seq[0]; a.mv = null; a.special = null; a.throwDmg = dmg; a.vx = 0;
        toState(d, ST_THROWN); d.mv = null; d.seq = null; d.special = null; d.vx = 0; d.face = -a.face; d.crouching = false;
        setAnim(d, "thrown");
        d.x = clampX(a.x + a.face * 26 * ONE);
        a.partner = d; STATS.throws++;
        a.throwKind = normal ? 1 : 2; a.throwBreak = normal && FT.phase === PH_FIGHT ? R.throwBreakTicks : 0; a.breakAt = 0;
        if (a.throwBreak) {
          // A buffered or held power button from before the grab cannot escape.
          padTake(d.pad, 2);
          const ai = d.pad.ai;
          if (ai && !ai.idle && (S.kind !== K_PRACTICE || (TRAIN.dummy === 5 && TRAIN.pattern < 0))) {
            const chance = ai.level > 0 ? ai.level * 5 : 0;
            if (chance && rng.range(100) < chance) a.breakAt = R.throwBreakTicks - (ai.lv.react < R.throwBreakTicks ? ai.lv.react : R.throwBreakTicks - 1);
          }
        }
        if (normal && S.kind === K_PRACTICE && a.slot === 1 && TRAIN.pattern === 3) { TRAIN.patternCount++; TRAIN.patternWait = 60; }
        if (S.kind === K_PRACTICE && a.slot === 0) { TRAIN.move = "THROW"; TRAIN.zone = 4; }
        play("throw");
        return true;
      }
      function releaseThrow(a) {
        // An interrupted grab drops its captive without applying throw damage.
        const d = a.partner;
        a.partner = null; a.throwKind = 0; a.throwBreak = 0; a.breakAt = 0;
        if (d && d.s === ST_THROWN) knock(d, -a.face, 600, 250, d.hp <= 0);
      }
      function breakThrow(a, d) {
        const half = ((a.d.width + d.d.width + 32) * ONE) >> 1;
        let centre = (a.x + d.x) >> 1;
        if (centre < MARGIN * ONE + half) centre = MARGIN * ONE + half;
        if (centre > (STAGE_W - MARGIN) * ONE - half) centre = (STAGE_W - MARGIN) * ONE - half;
        a.x = centre - a.face * half; d.x = centre + a.face * half;
        for (let i = 0; i < 2; i++) {
          const f = i ? d : a;
          f.partner = null; f.mv = null; f.seq = null; f.special = null;
          f.y = 0; f.vx = 0; f.vy = 0; f.pushV = 0; f.freeze = 0; f.vanish = 0; f.armor = 0; f.counter = 0;
          f.throwKind = 0; f.throwBreak = 0; f.breakAt = 0; f.combo = 0; f.juggle = 0; f.crouching = false;
          f.invul = R.throwBreakRecover; f.throwInvul = R.throwBreakRecover + 6; f.hist.fill(0); f.head = 0;
          for (let b = 0; b < 3; b++) padTake(f.pad, b);
          if (f.pad.ai) { f.pad.ai.plan = []; f.pad.ai.buf.fill(0); f.pad.ai.fx = 0; f.pad.ai.fy = 0; f.pad.ai.think = R.throwBreakRecover; }
          toState(f, ST_BREAK); setAnim(f, "block");
        }
        STATS.throwBreaks++; announce(d, "THROW BREAK");
        FXL.push({k:9, x:centre >> 8, y:FLOOR - 84, t:0}); play("throwBreak");
        if (S.kind === K_PRACTICE) { TRAIN.quiet = 0; if (d.slot === 0) { TRAIN.move = "THROW BREAK"; TRAIN.zone = 4; } }
      }
      function updateThrowBreaks() {
        for (let i = 0; i < 2; i++) {
          const a = P[i], d = a.partner;
          if (!a.throwBreak) continue;
          if (FT.phase !== PH_FIGHT || a.s !== ST_THROW || !d || d.s !== ST_THROWN) { a.throwBreak = 0; a.breakAt = 0; continue; }
          if (d.pad.ai) d.pad.ai.buf[2] = a.breakAt && a.throwBreak === a.breakAt ? 8 : 0;
          if (padTake(d.pad, 2)) breakThrow(a, d);
          else a.throwBreak--;
        }
      }
      function throwTick(a) {
        const d = a.partner;
        a.sk++;
        if (a.sk >= a.seq[a.si * 3 + 1]) {
          a.sk = 0; a.si++;
          if (a.si * 3 >= a.seq.length) { a.partner = null; standUp(a); return; }
          a.frame = a.seq[a.si * 3];
          if (a.si === 2 && d) {
            /* the toss: over the shoulder and down behind */
            d.x = clampX(a.x - a.face * 28 * ONE); d.y = 30 * ONE;
            const lost = S.god && d.slot === 0 ? 0 : (d.hp < a.throwDmg ? d.hp : a.throwDmg);
            d.hp -= lost;
            if (lost > 0) {
              d.perfect = false;
              if (FT.firstHit < 0) { FT.firstHit = a.slot; announce(a, "FIRST STRIKE"); }
            }
            if (d.combo === 0) a.comboDamage = 0;
            a.comboDamage += lost;
            trainingDamage(a);
            if (S.kind === K_PRACTICE) { TRAIN.quiet = 0; if (d.slot === 1 && lost > 0) TRAIN.guarded = true; }
            d.combo++; a.comboShow = d.combo; a.comboT = 60; d.flash = 4;
            if (S.kind === K_PRACTICE && d.hp <= 0) d.hp = d.maxHp;
            FT.hitstop = R.hitstopHeavy; FT.shake = 10; playHit("heavy");
            spark(d.x >> 8, FLOOR - 40, 0, -a.face, true);
            if (d.hp <= 0) d.hp = 0;
            knock(d, -a.face, 600, 700, d.hp <= 0);
          }
        }
        if (d && d.s === ST_THROWN) {
          // The captive changes pose with the grab and lift, before release.
          d.frame = a.si === 1 ? FI.thrown2 : FI.thrown1;
          if (a.si === 1) { d.x = clampX(a.x + a.face * (16 - (a.sk >> 1)) * ONE); d.y = (12 + a.sk * 2) * ONE; }
          else d.y = 0;
        }
      }
      function clampX(x) { const lo = MARGIN * ONE, hi = (STAGE_W - MARGIN) * ONE; return x < lo ? lo : (x > hi ? hi : x); }

      /* ===== PROJECTILES ===== */
      function spawnShot(f, sp) {
        const n = 1 + (sp.decoys | 0);
        for (let i = 0; i < n; i++) {
          SHOTS.push({ o: f.slot, mv: sp, x: f.x + f.face * sp.spawnX * ONE, originX: f.x + f.face * 34 * ONE,
            y: sp.spawnY + (sp.low ? 0 : (i - (n >> 1)) * 18), vx: f.face * sp.speed, life: sp.life, t: 0,
            decoy: i !== 0, back: false, shot: sp.shot, face: f.face });
        }
      }
      function shotBox(s, out) {
        const x = s.x >> 8, y = FLOOR - s.y;
        out[0] = x - 9; out[2] = x + 9; out[1] = y - 7; out[3] = y + 7;
        // The launch span applies for the first tick only, including at a wall.
        if (s.t === 1 && s.mv.spawnX > 34) {
          const ox = s.originX >> 8;
          if (ox - 9 < out[0]) out[0] = ox - 9;
          if (ox + 9 > out[2]) out[2] = ox + 9;
        }
        return out;
      }
      function updateShots() {
        if (FT.phase !== PH_FIGHT && FT.phase !== PH_FINISH) return;
        for (let i = 0; i < SHOTS.length; i++) {
          const s = SHOTS[i];
          if (s.dead) continue;
          s.t++; s.x += s.vx; s.life--;
          if (s.mv.boomerang && !s.back && s.life < (s.mv.life >> 1)) { s.back = true; s.vx = -s.vx; }
          const owner = P[s.o];
          if (s.back && ((s.vx > 0 && s.x > owner.x) || (s.vx < 0 && s.x < owner.x))) { s.dead = true; continue; }
          const sweep = s.t === 1 && s.mv.spawnX > 34, outside = s.x < 0 || s.x > STAGE_W * ONE;
          if (s.life <= 0 || (outside && !sweep)) { s.dead = true; continue; }
          if (s.decoy) { if (outside) s.dead = true; continue; }
          /* two shots meeting cancel */
          for (let j = 0; j < SHOTS.length; j++) {
            const t = SHOTS[j];
            if (t === s || t.dead || t.o === s.o || t.decoy) continue;
            const dx = t.x > s.x ? t.x - s.x : s.x - t.x, dy = t.y > s.y ? t.y - s.y : s.y - t.y;
            if (dx < 16 * ONE && dy < 24) { spark((s.x + t.x) >> 9, FLOOR - s.y, 1); t.dead = true; s.dead = true; break; }
          }
          if (s.dead) continue;
          const d = P[1 - s.o];
          if (!hittable(d)) { if (outside) s.dead = true; continue; }
          const sx = s.x >> 8, sy = FLOOR - s.y;
          shotBox(s, RA);
          if (overlap(RA, boxOf(d, 0, RB, 0))) {
            const cx = sweep ? ((RA[0] > RB[0] ? RA[0] : RB[0]) + (RA[2] < RB[2] ? RA[2] : RB[2])) >> 1 : sx;
            strike(owner, d, s.mv, cx, sy, true, s.vx < 0 ? -1 : 1); s.dead = true;
          }
          if (outside) s.dead = true;
        }
        let n = 0;
        for (let i = 0; i < SHOTS.length; i++) if (!SHOTS[i].dead) SHOTS[n++] = SHOTS[i];
        SHOTS.length = n;
      }

      /* ===== AI =====
         An AI drives a pad with plans: a list of [forward, up, block, button, ticks].
         It thinks every few ticks (its level's reaction time) and otherwise follows
         the plan it made. Everything it decides comes from the shim's generator. */
      function plan(ai, steps) { ai.plan = steps; ai.pi = 0; ai.pt = 0; }
      /* a plan built a step at a time: [stick x, stick y, block, button or -1, ticks] each */
      function planStart(ai) { ai.plan = []; ai.pi = 0; ai.pt = 0; }
      function planStep(ai, fx, fy, c, btn, ticks) { ai.plan.push([fx, fy, c, btn, ticks]); }
      const AI_NORMALS = ["jab", "frontkick", "sweep", "uppercut", "heavy", "roundhouse", "lowpunch", "lowkick"];
      const AI_NORMAL_PADS = [[0,0,0,7], [0,0,1,14], [-1,-1,1,12], [0,-1,2,12], [0,0,2,16], [-1,0,1,16], [0,-1,0,8], [0,-1,1,12]];
      const PATTERN_NORMALS = [0, 1, 6, 7, 5, 2, 4, 3];
      // Keep the existing special indices and OFF-to-THROW shortcut stable.
      const PATTERN_ORDER = [-1, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 3];
      function patternMove(f) {
        return TRAIN.pattern < 3 ? f.d.specials[TRAIN.pattern] :
          (TRAIN.pattern === 3 ? f.d.moves.throw : f.d.moves[AI_NORMALS[PATTERN_NORMALS[TRAIN.pattern - 4]]]);
      }
      const AI_POKES = [1, 5, 2];
      // Read the visible pose and authored active frames, without changing either
      // fighter or predicting a future input. A target can still move during startup.
      function moveFits(f, o, mv, face, first) {
        if (!hittable(o)) return false;
        boxOf(o, 0, RB, 0);
        const px = f.x >> 8, py = FLOOR - (f.y >> 8), hit = fbank(f).hit;
        for (let i = first; i < mv.seq.length; i += 3) {
          if (!(mv.seq[i + 2] & 1)) continue;
          const k = mv.seq[i] * 4, x0 = hit[k], x1 = hit[k + 2] + mv.reach;
          RA[0] = face > 0 ? px + x0 : px - x1; RA[2] = face > 0 ? px + x1 : px - x0;
          RA[1] = py + hit[k + 1]; RA[3] = py + hit[k + 3];
          if (overlap(RA, RB)) return true;
        }
        return false;
      }
      function normalFits(f, o, mv) {
        return moveFits(f, o, mv, o.x < f.x ? -1 : 1, 0);
      }
      // A committed normal uses its real facing and only the contact frames left.
      function normalThreatens(f, o) {
        if (f.s !== ST_ATTACK || !f.mv || f.hitDone) return false;
        return moveFits(f, o, f.mv, f.face, f.si * 3);
      }
      function planNormal(f, o, n) {
        if (!normalFits(f, o, f.d.moves[AI_NORMALS[n]])) return false;
        const p = AI_NORMAL_PADS[n];
        planStart(f.pad.ai);
        if (n === 0) { planStep(f.pad.ai, 0, 0, false, 0, 7); planStep(f.pad.ai, 0, 0, false, 0, 12); }
        else planStep(f.pad.ai, p[0], p[1], false, p[2], p[3]);
        return true;
      }
      function pokeOrApproach(f, o, preference) {
        for (let i = 0; i < 3; i++) if (planNormal(f, o, AI_POKES[(preference + i) % 3])) return;
        if (planNormal(f, o, 7) || planNormal(f, o, 6)) return;
        planStart(f.pad.ai); planStep(f.pad.ai, 1, 0, false, -1, 8);
      }
      const ND = [[0, 0], [-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
      function motionSteps(ai, motion, btn) {
        for (let i = 0; i < motion.length; i++) {
          if (i > 0 && motion[i] === motion[i - 1]) planStep(ai, 0, 0, false, -1, 2);
          const v = ND[motion[i]];
          planStep(ai, v[0], v[1], false, i === motion.length - 1 ? btn : -1, 2);
        }
        planStep(ai, 0, 0, false, -1, 6);
      }
      function motionPlan(motion, btn) {
        const out = [];
        for (let i = 0; i < motion.length; i++) {
          if (i > 0 && motion[i] === motion[i - 1]) out.push([0, 0, false, -1, 2]);
          const v = ND[motion[i]];
          out.push([v[0], v[1], false, i === motion.length - 1 ? btn : -1, 2]);
        }
        out.push([0, 0, false, -1, 6]);
        return out;
      }
      /* Which of a fighter's specials suits the moment: a shot from far, a rush from the
         middle distance, a rising blow against a jump or up close, a grab or a short
         strike in reach, a teleport to slip a shot, a counter to meet a blow. One of
         those that fit, picked by the generator, or null. */
      const W_FAR = 0, W_MID = 1, W_CLOSE = 2, W_AIR = 3, W_SHOT = 4, W_BLOW = 5;
      const FIT = [null, null, null];
      function fitSpecial(sps, w, dx) {
        let n = 0;
        for (let i = 0; i < sps.length; i++) {
          const s = sps[i], k = s.kind;
          if (s.airOnly) continue;
          let ok = false;
          if (w === W_FAR) ok = k === SK_PROJECTILE || k === SK_TELEPORT;
          else if (w === W_MID) ok = (k === SK_PROJECTILE && dx > 100) || k === SK_RUSH || k === SK_DIVE;
          else if (w === W_CLOSE) ok = (k === SK_RISE && dx < 56) || (k === SK_STRIKE && dx < 60 + s.reach) || (k === SK_CGRAB && dx < s.throwRange) || (k === SK_RUSH && dx < 60);
          else if (w === W_AIR) ok = k === SK_RISE;
          else if (w === W_SHOT) ok = k === SK_TELEPORT;
          else if (w === W_BLOW) ok = k === SK_COUNTER;
          if (ok && n < 3) FIT[n++] = s;
        }
        return n ? FIT[rng.range(n)] : null;
      }
      function patternAI(f, o) {
        const ai = f.pad.ai, sp = patternMove(f), normal = TRAIN.pattern >= 4;
        if (FT.hitstop > 0) return;
        ai.fx = 0; ai.fy = 0; ai.c = false;
        for (let b = 0; b < 3; b++) if (ai.buf[b] > 0) ai.buf[b]--;
        const airMotion = sp.airOnly && (f.s === ST_PREJUMP || f.s === ST_AIR);
        if (FT.phase !== PH_FIGHT || f.freeze > 0 || (!actionable(f) && !airMotion)) {
          ai.plan = []; ai.buf.fill(0); return;
        }
        if (ai.plan.length) {
          const st = ai.plan[ai.pi];
          ai.fx = st[0]; ai.fy = st[1];
          if (ai.pt === 0 && st[3] >= 0) ai.buf[st[3]] = 8;
          ai.pt++;
          if (ai.pt >= st[4]) { ai.pt = 0; ai.pi++; if (ai.pi >= ai.plan.length) ai.plan = []; }
          return;
        }
        if (f.y > 0 || !actionable(f)) return;
        if (TRAIN.patternWait > 0) { TRAIN.patternWait--; return; }
        if (sp.kind === SK_PROJECTILE && hasLiveShot(f.slot)) return;
        faceOpp(f, o);
        const dx = (o.x > f.x ? o.x - f.x : f.x - o.x) >> 8;
        const range = normal ? f.d.width + o.d.width : (TRAIN.pattern === 3 || sp.kind === SK_CGRAB ? throwReach(f, o, sp.throwRange) - 4 :
          (sp.kind === SK_RISE || sp.kind === SK_STRIKE || sp.kind === SK_COUNTER ? f.d.width + o.d.width + 12 :
          (sp.kind === SK_RUSH ? 160 : (sp.airOnly ? f.d.width + o.d.width + 12 : 0))));
        if (range && dx > range) { ai.fx = 1; return; }
        const p = normal ? AI_NORMAL_PADS[PATTERN_NORMALS[TRAIN.pattern - 4]] : null;
        planStart(ai);
        if (sp.airOnly) planStep(ai, 0, 1, false, -1, 5);
        if (normal) planStep(ai, p[0], p[1], false, p[2], p[3]);
        else if (TRAIN.pattern === 3) planStep(ai, 1, 0, false, 2, 1);
        else motionSteps(ai, sp.motion, sp.button);
        // Keep the approach held so Audit cannot read a second forward tap.
        if (TRAIN.pattern === 3) ai.fx = 1;
      }
      function aiTick(f, o) {
        const ai = f.pad.ai;
        if (!ai) return;
        // Planned inputs share the fighters' live clock during impact freeze.
        if (FT.hitstop > 0) return;
        // A defeated fighter cannot act. Discard its inputs without drawing
        // combat choices from the winner's finishing-window RNG stream.
        if (f.hp <= 0) {
          ai.plan.length = 0; ai.buf.fill(0);
          ai.fx = 0; ai.fy = 0; ai.c = false; ai.pi = 0; ai.pt = 0;
          return;
        }
        if (S.kind === K_PRACTICE && f.slot === 1 && TRAIN.pattern >= 0) { patternAI(f, o); return; }
        for (let b = 0; b < 3; b++) if (ai.buf[b] > 0) ai.buf[b]--;
        if (S.kind === K_PRACTICE && f.slot === 1 && (TRAIN.drill || TRAIN.dummy !== 5)) {
          ai.fx = 0; ai.fy = 0; ai.c = false;
          if (TRAIN.drill) return;
          ai.fy = TRAIN.dummy === 1 || TRAIN.dummy === 3 ? -1 : 0;
          ai.c = TRAIN.dummy === 2 || TRAIN.dummy === 3 || (TRAIN.dummy === 4 && TRAIN.guarded);
          if (TRAIN.dummy === 4 && ai.c) ai.fy = o.mv && o.mv.zone === 2 ? -1 : 0;
          return;
        }
        if (ai.idle) { ai.fx = 0; ai.fy = 0; ai.c = false; return; }
        if (ai.plan.length) {
          const st = ai.plan[ai.pi];
          if (ai.pt === 0) { ai.fx = st[0]; ai.fy = st[1]; ai.c = st[2]; if (st[3] >= 0) ai.buf[st[3]] = 8; }
          ai.pt++;
          if (ai.pt >= st[4]) { ai.pt = 0; ai.pi++; if (ai.pi >= ai.plan.length) { ai.plan = []; ai.fx = 0; ai.fy = 0; ai.c = false; } }
          return;
        }
        if (ai.spT > 0) ai.spT--;
        if (--ai.think > 0) return;
        const lv = ai.lv, prof = f.d.ai;
        /* a special, then a wait before the next: an AI that throws one every chance it gets is no fun */
        const spReady = ai.spT <= 0;
        function special(s) { ai.spT = 120 - lv.special + rng.range(40); planStart(ai); motionSteps(ai, s.motion, s.button); }
        ai.think = lv.react + rng.range(5);
        const dx = (o.x > f.x ? o.x - f.x : f.x - o.x) >> 8;
        function roll(pct) { return rng.range(100) < pct; }
        if (FT.phase === PH_FINISH && f.d.finisher && o.s === ST_DIZZY) {
          const fin = f.d.finisher;
          if (fin.far ? dx < 115 : dx > 75) { planStart(ai); planStep(ai, fin.far ? -1 : 1, 0, false, -1, 10); return; }
          if (roll(30 + lv.special)) { planStart(ai); motionSteps(ai, fin.motion, fin.button); return; }
          planStart(ai); planStep(ai, 0, 0, false, 0, 4);
          return;
        }
        if (FT.phase !== PH_FIGHT && FT.phase !== PH_FINISH) { ai.fx = 0; ai.fy = 0; ai.c = false; return; }
        /* defence first: an attack on its way */
        let threat = false;
        if (o.s === ST_ATTACK && o.mv) threat = o.special || o.mv.zone === 4 ? dx < 110 : normalThreatens(o, f);
        if (!threat) threat = liveShotNear(o.slot, f.x, 90);
        if (threat && roll(lv.block)) {
          /* a teleport slips a shot, a counter stance meets a blow */
          const shotIn = !(o.s === ST_ATTACK && o.mv);
          const ev = spReady ? fitSpecial(f.d.specials, shotIn ? W_SHOT : W_BLOW, dx) : null;
          if (ev && roll(35)) { special(ev); return; }
          const low = (!!o.mv && o.mv.zone === 2) || hasLowShot(o.slot);
          /* a high shot is ducked */
          if (shotIn && !low && roll(40)) { planStart(ai); planStep(ai, 0, -1, false, -1, 22 + rng.range(8)); return; }
          const jumpOver = !o.mv && roll(30);
          if (jumpOver) { planStart(ai); planStep(ai, 1, 1, false, -1, 4); planStep(ai, 1, 1, false, -1, 20); planStep(ai, 0, 0, false, 1, 4); return; }
          planStart(ai); planStep(ai, 0, low ? -1 : 0, true, -1, 18 + rng.range(10));
          return;
        }
        /* anti-air */
        if (o.y > 20 * ONE && dx < 90 && roll(lv.antiair)) {
          const up = spReady ? fitSpecial(f.d.specials, W_AIR, dx) : null;
          if (up && roll(45)) { special(up); return; }
          planStart(ai); planStep(ai, 0, -1, false, -1, dx < 55 ? 1 : 6); planStep(ai, 0, -1, false, 2, 6); return;
        }
        /* punish an opponent stuck in recovery or stun */
        if ((o.s === ST_HIT || (o.s === ST_ATTACK && o.seq && o.si * 3 + 3 >= o.seq.length)) && dx < 70 && roll(lv.punish)) {
          const rising = roll(50);
          if (normalFits(f, o, rising ? f.d.moves.uppercut : f.d.moves.jab)) {
            planStart(ai);
            if (rising) planStep(ai, 0, -1, false, 2, 8);
            else { planStep(ai, 0, 0, false, 0, 6); planStep(ai, 0, 0, false, 0, 10); }
          }
          else pokeOrApproach(f, o, 0);
          return;
        }
        if (o.s === ST_FLOOR || o.s === ST_GETUP || o.s === ST_KO) { planStart(ai); planStep(ai, roll(50) ? -1 : 0, 0, false, -1, 14); return; }
        const sps = f.d.specials;
        if (dx > 150) {
          const sf = spReady ? fitSpecial(sps, W_FAR, dx) : null;
          if (sf && roll(((lv.special * 2) >> 2) + (sf.kind === SK_PROJECTILE ? (prof.zoning >> 2) : 0))) { special(sf); return; }
          if (roll(prof.aggression >> 2)) { planStart(ai); planStep(ai, 1, 1, false, -1, 4); planStep(ai, 1, 1, false, -1, 18); planStep(ai, 0, 0, false, 1, 10); return; }
          planStart(ai); planStep(ai, 1, 0, false, -1, 16 + rng.range(20));
          return;
        }
        if (dx > 72) {
          const r = rng.range(100);
          if (spReady && r < (lv.special >> 1)) { const s = fitSpecial(sps, W_MID, dx); if (s) { special(s); return; } }
          if (r < 40) { planStart(ai); planStep(ai, 1, 0, false, -1, 10 + rng.range(14)); return; }
          if (r < 55) { planStart(ai); planStep(ai, 1, 1, false, -1, 4); planStep(ai, 1, 1, false, -1, 16); planStep(ai, 0, 0, false, rng.range(2), 12); return; }
          if (r < 70) { pokeOrApproach(f, o, (r - 55) % 3); return; }
          if (r < 80) { planStart(ai); planStep(ai, -1, 0, false, -1, 12); return; }
          planStart(ai); planStep(ai, 1, 0, false, -1, 8);
          return;
        }
        if (dx <= throwReach(f, o, f.d.moves.throw.throwRange) - 2 && roll(lv.throwChance)) { planStart(ai); planStep(ai, 1, 0, false, 2, 6); return; }
        const r = rng.range(100);
        if (r < 76) {
          const n = r < 22 ? 0 : (r < 38 ? 1 : (r < 50 ? 2 : (r < 60 ? 3 : (r < 68 ? 4 : 5))));
          if (!planNormal(f, o, n)) pokeOrApproach(f, o, r % 3);
          return;
        }
        if (spReady && r < 80) { const s = fitSpecial(sps, W_CLOSE, dx); if (s) { special(s); return; } }
        if (r < 92) { planStart(ai); planStep(ai, 0, 0, true, -1, 14); return; }
        planStart(ai); planStep(ai, -1, 0, false, -1, 10);
      }

      /* ===== FIGHTER UPDATE ===== */
      function actionable(f) { return f.s === ST_STAND || f.s === ST_WALK || f.s === ST_CROUCH || f.s === ST_BLOCK || (f.s === ST_LAND && f.st > 1); }
      function think(f, o) {
        if (FT.phase !== PH_FIGHT && FT.phase !== PH_FINISH) {
          if (actionable(f) && f.s !== ST_STAND) standUp(f);
          return;
        }
        if (f.s === ST_AIR && !f.airUsed) {
          if (trySpecial(f, true)) { f.airUsed = true; return; }
          const pd = f.pad;
          const mv = padTake(pd, 0) ? f.d.moves.jumppunch : padTake(pd, 1) ? f.d.moves.jumpkick : padTake(pd, 2) ? f.d.moves.jumpheavy : null;
          if (mv) { f.airUsed = true; const vx = f.vx, vy = f.vy; startMove(f, mv, null); f.vx = vx; f.vy = vy; }
          return;
        }
        if (f.s === ST_ATTACK && f.mv && f.mv.chain && f.si >= 1 && padPeek(f.pad, 0)) {
          padTake(f.pad, 0); startMove(f, f.d.moves[f.mv.chain], null); return;
        }
        if (!actionable(f)) return;
        faceOpp(f, o);
        const pd = f.pad, d = padDir(pd, f.face);
        if (tryFinisher(f)) return;
        if (trySpecial(f, false)) return;
        if (padPeek(pd, 2) && (d === 6 || d === 4) && tryThrow(f, o, f.d.moves.throw.throwRange, f.d.moves.throw.dmg, true)) { padTake(pd, 2); return; }
        if (padTake(pd, 2)) { startMove(f, d <= 3 ? f.d.moves.uppercut : (d === 6 || d === 4 ? f.d.moves.throw : f.d.moves.heavy), null); return; }
        if (padTake(pd, 1)) { startMove(f, d === 4 ? f.d.moves.roundhouse : (d === 1 ? f.d.moves.sweep : (d <= 3 ? f.d.moves.lowkick : f.d.moves.frontkick)), null); return; }
        if (padTake(pd, 0)) { startMove(f, d <= 3 ? f.d.moves.lowpunch : f.d.moves.jab, null); return; }
        if (padBlock(pd)) {
          f.crouching = d <= 3;
          if (f.s !== ST_BLOCK) toState(f, ST_BLOCK);
          setAnim(f, f.crouching ? "crouchblock" : "block");
          f.vx = 0;
          return;
        }
        if (d >= 7) { toState(f, ST_PREJUMP); setAnim(f, "jumpcrouch"); f.jdir = d === 9 ? 1 : (d === 7 ? -1 : 0); f.vx = 0; return; }
        if (d <= 3) { if (f.s !== ST_CROUCH) { toState(f, ST_CROUCH); setAnim(f, "crouchdown"); } f.crouching = true; f.vx = 0; return; }
        f.crouching = false;
        if (d === 6) { if (f.s !== ST_WALK || f.rev) { toState(f, ST_WALK); setAnim(f, "walk", false); } f.vx = f.face * f.d.walkF; return; }
        if (d === 4) { if (f.s !== ST_WALK || !f.rev) { toState(f, ST_WALK); setAnim(f, "walk", true); } f.vx = -f.face * f.d.walkB; return; }
        if (f.s !== ST_STAND) { toState(f, ST_STAND); setAnim(f, "idle"); }
        f.vx = 0;
      }
      function updateFighter(f, o) {
        f.st++;
        if (f.invul > 0) f.invul--;
        if (f.throwInvul > 0) f.throwInvul--;
        if (f.flash > 0) f.flash--;
        if (f.comboT > 0) f.comboT--;
        if (f.impactT > 0) f.impactT--;
        if (f.counter > 0) f.counter--;
        if (f.freeze > 0) {
          f.freeze--;
          if (f.freeze === 0 && f.hp > 0 && FT.phase === PH_FIGHT) {
            const spr = sprite(f), ax = f.face < 0 ? spr.w - 1 - spr.ax : spr.ax;
            FXL.push({k:5, x:(f.x >> 8) - ax - 3, y:FLOOR - (f.y >> 8) - spr.ay + 3, w:spr.w + 6, h:spr.h - 6, t:0});
            play("enquiryRelease");
          }
          return;
        }
        if (f.vanish > 0) { f.vanish--; if (f.vanish === 0) vanishEnd(f); }
        /* the direction history for motions, relative to facing */
        f.hist[f.head & 31] = padDir(f.pad, f.face); f.head = (f.head + 1) & 31;
        think(f, o);
        switch (f.s) {
          case ST_STAND: case ST_WALK: case ST_BLOCK: tickAnim(f); break;
          case ST_CROUCH: tickAnim(f); if (f.st > 3 && f.an === A.anims.crouchdown) setAnim(f, "crouch"); break;
          case ST_PREJUMP:
            if (f.st >= 3) {
              toState(f, ST_AIR); f.vy = f.d.jumpV; f.vx = f.jdir * f.face * f.d.jumpX; f.y = 1; f.airUsed = false;
              setAnim(f, f.d.jumpAnim === "bound" ? "bound" : (f.jdir ? f.d.jumpAnim : "jumpup"), f.d.jumpAnim !== "bound" && f.jdir < 0);
            }
            break;
          case ST_AIR: tickAnim(f); break;
          case ST_LAND: if (f.st >= 4) standUp(f); break;
          case ST_ATTACK: if (f.mv) stepMove(f); break;
          case ST_THROW: throwTick(f); break;
          case ST_BREAK: if (f.st >= R.throwBreakRecover) standUp(f); break;
          case ST_BLOCKSTUN: if (--f.stun <= 0) { toState(f, ST_BLOCK); if (!padBlock(f.pad)) standUp(f); } break;
          case ST_HIT: if (--f.stun <= 0) { f.combo = 0; standUp(f); } break;
          case ST_LAUNCH: setAnim(f, f.vy < 0 && f.y < 40 * ONE ? "fall" : "knockback"); break;
          case ST_FLOOR:
            if (f.koFall) { f.s = ST_KO; break; }
            if (f.st >= R.knockdownTicks) { toState(f, ST_GETUP); setAnim(f, "getup"); f.invul = 24; }
            break;
          case ST_GETUP: tickAnim(f); if (f.st >= 20) { f.invul = R.getupInvul; f.combo = 0; f.juggle = 0; standUp(f); } break;
          case ST_DIZZY: tickAnim(f); break;
          case ST_WIN: tickAnim(f); break;
          case ST_FINISH: if (f.st === 20 && FT.finFx < 8) f.frame = FI.fin2; break;
          default: break;
        }
        /* motion */
        if (f.pushV) {
          f.x += f.pushV >> 2;
          f.pushV = f.pushV > 0 ? (f.pushV > 40 ? f.pushV - 40 : 0) : (f.pushV < -40 ? f.pushV + 40 : 0);
        }
        if (f.s !== ST_THROWN && (f.y > 0 || f.vy > 0)) {
          f.y += f.vy; f.x += f.vx; f.vy -= R.gravity;
          if (f.y <= 0) { f.y = 0; f.vy = 0; landed(f); }
        } else if (f.s === ST_WALK || (f.s === ST_ATTACK && f.vx)) f.x += f.vx;
        f.x = clampX(f.x);
      }
      function landed(f) {
        if (f.s === ST_LAUNCH) { toState(f, ST_FLOOR); setAnim(f, "floor"); f.vx = 0; landingFeedback(f, true); if (f.koFall) f.s = ST_KO; return; }
        if (f.s === ST_THROWN) { toState(f, ST_FLOOR); setAnim(f, "floor"); return; }
        if (f.s === ST_ATTACK || f.s === ST_AIR) { f.mv = null; f.seq = null; f.special = null; f.vx = 0; toState(f, ST_LAND); setAnim(f, "land"); landingFeedback(f, false); return; }
        f.vx = 0;
      }
      // Contact is emitted once by motion, never by drawing or the landing hold.
      function landingFeedback(f, heavy) {
        const style = f.id === "vat" ? 1 : (f.id === "algorithm" ? 2 : (f.id === "bailiff" ? 3 : 0));
        const shake = heavy ? 4 : (style === 1 ? 3 : (style === 2 || style === 3 ? 2 : 0));
        if (FT.shake < shake) FT.shake = shake;
        play(style === 1 ? "vatLand" : (style === 2 ? "algorithmLand" : (style === 3 ? (heavy ? "bailiffFall" : "bailiffLand") : (heavy ? "bodyLand" : "land"))));
        FXL.push({k:4, x:f.x >> 8, y:FLOOR - 1, t:0, style:style, heavy:heavy, w:f.d.width});
      }
      /* the two bodies cannot overlap on the ground; a jump can cross over */
      function separate() {
        const a = P[0], b = P[1];
        if (a.y > 36 * ONE || b.y > 36 * ONE) return;
        if (a.s === ST_THROWN || b.s === ST_THROWN || a.vanish || b.vanish || a.s === ST_KO || b.s === ST_KO || a.s === ST_BURIED || b.s === ST_BURIED) return;
        const need = (a.d.width + b.d.width) * ONE;
        const dx = b.x - a.x, ad = dx < 0 ? -dx : dx;
        if (ad >= need) return;
        const push = (need - ad) >> 1, dir = dx === 0 ? (a.face > 0 ? 1 : -1) : (dx > 0 ? 1 : -1);
        let ax = clampX(a.x - dir * push), bx = clampX(b.x + dir * push);
        /* one of them against the wall: the other takes the rest of the push */
        const left = need - (bx - ax) * dir;
        if (left > 0) { if (clampX(ax - dir * ONE) === ax) bx = clampX(bx + dir * left); else ax = clampX(ax - dir * left); }
        a.x = ax; b.x = bx;
      }
      /* Both sides are tested before either blow lands, so two attacks that connect on
         the same tick trade instead of the left fighter's always winning. */
      const HIT_AT = [0, 0, 0, 0], HIT_ON = [0, 0];
      function hits() {
        if (FT.phase !== PH_FIGHT && FT.phase !== PH_FINISH) return;
        for (let i = 0; i < 2; i++) {
          const a = P[i], d = P[1 - i];
          HIT_ON[i] = 0;
          if (!active(a) || !hittable(d)) continue;
          const reach = a.mv && a.mv.reach ? a.mv.reach : 0;
          boxOf(a, 1, RA, reach); boxOf(d, 0, RB, 0);
          if (!overlap(RA, RB)) continue;
          if (a.mv && a.mv.zone === 4) { a.hitDone = true; continue; }    // the throw's grab is resolved by tryThrow, never as a hit
          HIT_ON[i] = 1;
          HIT_AT[i * 2] = ((RA[0] > RB[0] ? RA[0] : RB[0]) + (RA[2] < RB[2] ? RA[2] : RB[2])) >> 1;
          HIT_AT[i * 2 + 1] = ((RA[1] > RB[1] ? RA[1] : RB[1]) + (RA[3] < RB[3] ? RA[3] : RB[3])) >> 1;
        }
        const mv0 = P[0].mv, mv1 = P[1].mv, ph = FT.phase;
        for (let i = 0; i < 2; i++) {
          if (!HIT_ON[i]) continue;
          if (FT.phase !== ph) break;    // the first blow decided the match: SETTLE UP! stands, the trade does not land

          const a = P[i], d = P[1 - i];
          a.hitDone = true;
          strike(a, d, i ? mv1 : mv0, HIT_AT[i * 2], HIT_AT[i * 2 + 1], false);
          if (a.special && a.special.kind === SK_RUSH) a.vx = 0;
        }
      }

      /* ===== ROUNDS ===== */
      function resetTrial(clearCount) {
        TRIAL.step = 0; TRIAL.t = 0; TRIAL.fail = 0;
        if (clearCount) TRIAL.count = 0;
      }
      function failTrial(reason) {
        if (S.kind !== K_PRACTICE || TRIAL.index < 0 || TRIAL.step >= A.trials[TRIAL.index].steps.length) return;
        TRIAL.step = 0; TRIAL.fail = reason; TRIAL.t = 75;
      }
      function recordTrialHit(a, d, mv, lost, fromShot, counter) {
        if (S.kind !== K_PRACTICE || TRIAL.index < 0 || a.slot !== 0 || lost <= 0 || fromShot || counter) return;
        const lesson = A.trials[TRIAL.index];
        if (d.combo === 1) {
          if (TRIAL.step && TRIAL.step < lesson.steps.length) failTrial(1);
          TRIAL.step = 0;
        } else if (TRIAL.step === lesson.steps.length) return;
        if (d.combo !== TRIAL.step + 1 || mv !== a.d.moves[lesson.steps[TRIAL.step]]) { failTrial(2); return; }
        TRIAL.fail = 0; TRIAL.t = 0; TRIAL.step++;
        if (TRIAL.step === lesson.steps.length) { TRIAL.count++; TRIAL.t = 120; queueSound(TRIAL_SOUND); }
      }
      function updateTrial() {
        if (S.kind !== K_PRACTICE || TRIAL.index < 0) return;
        if (TRIAL.t > 0) TRIAL.t--;
        if (TRIAL.step > 0 && TRIAL.step < A.trials[TRIAL.index].steps.length && P[1].combo === 0) failTrial(1);
        if (!TRIAL.t) { TRIAL.fail = 0; if (TRIAL.step === A.trials[TRIAL.index].steps.length) TRIAL.step = 0; }
      }
      function trainingDamage(a) {
        if (S.kind !== K_PRACTICE || a.slot !== 0) return;
        TRAIN.damage = a.comboDamage;
        if (TRAIN.damage > TRAIN.best) TRAIN.best = TRAIN.damage;
        const count = P[1].combo + 1;
        if (count > TRAIN.hits) TRAIN.hits = count;
      }
      function practiceFinisher() {
        return TRAIN.drill === 3 ? P[0].d.settlement : (TRAIN.drill === 2 ? stageById(S.stage).finisher : P[0].d.finisher);
      }
      function resetPractice() {
        resetTrial(false);
        CLERK.hits = 0; CLERK.t = 0; CLERK.seen = false; CLERK.side = 0;
        if (FT.finFx >= 8) { music(stageById(S.stage).music); if (S.paused) snd.musicPause(); }
        // Fresh fighters clear throws, projectiles, motion buffers, AI plans and
        // temporary effects together. Resetting in the middle of any move is safe.
        P[0] = newFighter(0, S.p1, false, S.auto ? aiPad(4) : playerPad());
        P[1] = newFighter(1, S.p2, S.p1 === S.p2, aiPad(3));
        placeFighters();
        loadStage(S.stage);
        TRAIN.guarded = false; TRAIN.inputs.fill(0); TRAIN.count = 0; TRAIN.head = 0; TRAIN.last = -1;
        TRAIN.move = "READY"; TRAIN.zone = 1; TRAIN.damage = 0; TRAIN.quiet = 0;
        TRAIN.guideCount = 0; TRAIN.guideT = 0;
        TRAIN.patternCount = 0; TRAIN.patternWait = TRAIN.pattern >= 0 ? 30 : 0;
        clearTiming();
        FT.phase = PH_FIGHT; FT.pt = 0; FT.round = 1; FT.ticks = R.roundTicks;
        FT.hitstop = 0; FT.shake = 0; FT.firstHit = -1; FT.winner = -1; FT.finFx = -1; FT.finName = ""; FT.bannerT = 0;
        if (TRAIN.guide >= 0 && P[0].d.specials[TRAIN.guide].kind === SK_CGRAB) {
          const gap = (P[0].d.width + P[1].d.width + 4) >> 1;
          P[0].x = (240 - gap) * ONE; P[1].x = (240 + gap) * ONE;
        }
        if (TRIAL.index >= 0) {
          const gap = (P[0].d.width + P[1].d.width + 4) >> 1;
          P[0].x = (240 - TRIAL.face * gap) * ONE; P[1].x = (240 + TRIAL.face * gap) * ONE;
          P[0].face = TRIAL.face; P[1].face = -TRIAL.face;
        }
        if (TRAIN.drill && P[0].d.playable && practiceFinisher()) {
          const fin = practiceFinisher(), gap = fin.far ? 90 : 32;
          P[0].x = (240 - gap) * ONE; P[1].x = (240 + gap) * ONE;
          P[1].hp = 0; P[1].shownHp = 0; P[1].healthSeen = 0; toState(P[1], ST_DIZZY); setAnim(P[1], "dizzy");
          FT.phase = PH_FINISH; FT.winner = 0;
        } else TRAIN.drill = 0;
        for (let i = 0; i < BTN.length; i++) input.take(BTN[i]);
        input.take("c");
        if (!S.paused) status();
      }
      function trainingInput() {
        let mask = padDir(P[0].pad, P[0].face);
        const keys = ["a", "b", "c", "d"];
        for (let i = 0; i < 4; i++) if (input.held[keys[i]] || input.peek(keys[i])) mask |= 1 << (i + 4);
        if (mask === TRAIN.last) return;
        TRAIN.last = mask; TRAIN.inputs[TRAIN.head] = mask; TRAIN.head = (TRAIN.head + 1) & 7;
        if (TRAIN.count < 8) TRAIN.count++;
      }
      function inputLabel(mask) {
        const dirs = ["", "DB", "DOWN", "DF", "BACK", "N", "FWD", "UB", "UP", "UF"], keys = ["A", "B", "C", "D"];
        let s = (mask & 15) === 5 && (mask & 240) ? "" : dirs[mask & 15];
        for (let i = 0; i < 4; i++) if (mask & (1 << (i + 4))) s += (s ? "+" : "") + keys[i];
        return s;
      }
      function clearTiming() { TRAIN.time0.fill(0); TRAIN.time1.fill(0); TRAIN.timeHead = 0; TRAIN.timeCount = 0; TRAIN.contactMask = 0; }
      function timingContact(f, fromShot) {
        if (!fromShot && S.kind === K_PRACTICE && TRAIN.display === 4 && !TRAIN.drill) TRAIN.contactMask |= 1 << f.slot;
      }
      function sequenceLeft(f, end) {
        let n = -f.sk;
        for (let i = f.si * 3; i < end; i += 3) n += f.seq[i + 1];
        return n > 0 ? n : 0;
      }
      // Presentation only: a fighter's current control state, not a promise
      // about projectile travel, landing time or a guaranteed punish.
      function timingState(f) {
        if (f.freeze > 0) return {kind:5, label:"FROZEN", left:f.freeze};
        if (f.vanish > 0) return {kind:5, label:"VANISH", left:f.vanish};
        if (f.s === ST_HIT || f.s === ST_BLOCKSTUN) return {kind:5, label:f.s === ST_HIT ? "HITSTUN" : "BLOCKSTUN", left:f.stun};
        if (f.s === ST_THROWN) return {kind:5, label:"GRABBED", left:0};
        if (f.s === ST_BREAK) return {kind:5, label:"THROW BREAK", left:R.throwBreakRecover - f.st};
        if (f.s === ST_THROW) return {kind:f.si < 2 ? 3 : 4, label:f.si < 2 ? "THROW" : "RECOVERY", left:sequenceLeft(f, f.si < 2 ? 6 : f.seq.length)};
        if (f.s === ST_LAUNCH) return {kind:5, label:"FALLING", left:0};
        if (f.s === ST_FLOOR) return {kind:5, label:"DOWN", left:f.koFall ? 0 : R.knockdownTicks - f.st};
        if (f.s === ST_GETUP) return {kind:5, label:"GETUP", left:20 - f.st};
        if (actionable(f)) return {kind:1, label:"READY", left:0};
        if (f.s === ST_PREJUMP) return {kind:2, label:"JUMP START", left:3 - f.st};
        if (f.s === ST_AIR) return {kind:f.airUsed ? 4 : 1, label:f.airUsed ? "AIR RECOVERY" : "AIR READY", left:0};
        if (f.s === ST_LAND) return {kind:4, label:"LANDING", left:2 - f.st};
        if (f.s !== ST_ATTACK || !f.seq || !f.mv) return {kind:5, label:"WAIT", left:0};
        const sp = f.special, at = f.si * 3;
        if (TRAIN.contactMask & (1 << f.slot)) return {kind:3, label:"CONTACT", left:0};
        if (f.counter > 0) return {kind:3, label:"COUNTER", left:f.counter};
        if (sp && sp.kind === SK_COUNTER) return {kind:4, label:"RECOVERY", left:sequenceLeft(f, f.seq.length)};
        if (sp && sp.kind === SK_PROJECTILE) {
          if (f.si < sp.spawnAt) return {kind:2, label:"STARTUP", left:sequenceLeft(f, sp.spawnAt * 3)};
          if (f.si === sp.spawnAt && f.sk === 0) return {kind:3, label:"RELEASE", left:1};
          return {kind:4, label:"RECOVERY", left:sequenceLeft(f, f.seq.length)};
        }
        if (sp && sp.kind === SK_TELEPORT) return {kind:f.si < sp.vanishAt ? 2 : 4, label:f.si < sp.vanishAt ? "STARTUP" : "RECOVERY", left:sequenceLeft(f, f.si < sp.vanishAt ? sp.vanishAt * 3 : f.seq.length)};
        let first = f.seq.length;
        for (let i = 0; i < f.seq.length; i += 3) if (f.seq[i + 2] === 1) { first = i; break; }
        if (at < first) return {kind:2, label:"STARTUP", left:sequenceLeft(f, first)};
        if (f.mv.zone === 4) return {kind:4, label:"GRAB MISS", left:sequenceLeft(f, f.seq.length)};
        if (f.seq[at + 2] === 1 && !f.hitDone) {
          let end = at + 3;
          while (end < f.seq.length && f.seq[end + 2] === 1) end += 3;
          return {kind:3, label:f.y > 0 ? "AIR ATTACK" : "ACTIVE", left:f.y > 0 ? 0 : sequenceLeft(f, end)};
        }
        return {kind:4, label:f.y > 0 ? "AIR RECOVERY" : "RECOVERY", left:f.y > 0 ? 0 : sequenceLeft(f, f.seq.length)};
      }
      function recordTiming() {
        if (S.kind !== K_PRACTICE || TRAIN.display !== 4 || TRAIN.drill || S.mode !== M_FIGHT || FT.phase !== PH_FIGHT) return;
        TRAIN.time0[TRAIN.timeHead] = timingState(P[0]).kind;
        TRAIN.time1[TRAIN.timeHead] = timingState(P[1]).kind;
        TRAIN.timeHead = (TRAIN.timeHead + 1) & 63;
        if (TRAIN.timeCount < 64) TRAIN.timeCount++;
      }
      function updateMoveGuide() {
        const n = P[0].d.specials.length;
        if (input.take("up")) { TRAIN.pick = (TRAIN.pick + n - 1) % n; play("tick"); }
        if (input.take("down")) { TRAIN.pick = (TRAIN.pick + 1) % n; play("tick"); }
        if (input.take("b")) { TRAIN.guide = -1; TRAIN.guideCount = 0; TRAIN.guideT = 0; play("tick"); }
        if (input.take("a")) {
          TRIAL.index = -1; resetTrial(true);
          TRAIN.guide = TRAIN.pick; TRAIN.drill = 0; TRAIN.pattern = -1; resetPractice();
          S.paused = false; S.dossier = -1; snd.musicResume(); status(); play("confirm");
        }
      }
      function guideReady(f, m) {
        if (m.airOnly ? f.s !== ST_AIR || f.airUsed : !actionable(f)) return false;
        if (m.kind === SK_PROJECTILE && hasLiveShot(f.slot)) return false;
        return motionMatch(f.hist, f.head, m.motion);
      }
      function updateTrainingMenu() {
        if (input.take("up")) { TRAIN.row = (TRAIN.row + 5) % 6; play("tick"); }
        if (input.take("down")) { TRAIN.row = (TRAIN.row + 1) % 6; play("tick"); }
        const left = input.take("left"), right = input.take("right"), accept = input.take("a");
        if (!left && !right && !accept) return;
        const dir = left ? -1 : 1;
        if (TRAIN.row === 0) { TRAIN.pattern = -1; TRAIN.dummy = (TRAIN.dummy + dir + DUMMIES.length) % DUMMIES.length; }
        else if (TRAIN.row === 1) {
          const roster = availableRivals(), current = roster.indexOf(P[1].d.index), i = (current + dir + roster.length) % roster.length;
          S.p2 = A.fighters[roster[i]].id; S.stage = A.fighters[roster[i]].stage;
          S.cur[1] = i; S.setupOpponent = i;
          loadFighterBand(1, S.p2, S.p1 === S.p2); loadStage(S.stage); lightStage(S.stage);
          music(stageById(S.stage).music); snd.musicPause(); TRAIN.best = 0; TRAIN.hits = 0;
        } else if (TRAIN.row === 2) {
          TRAIN.guide = -1; TRAIN.pattern = -1;
          const choices = P[0].d.playable ? (stageById(S.stage).finisher ? [0, 1, 2, 3, 4, 5] : [0, 1, 3, 4, 5]) : [0];
          const current = TRIAL.index >= 0 ? TRIAL.index + 4 : TRAIN.drill, next = choices[(choices.indexOf(current) + dir + choices.length) % choices.length];
          TRIAL.index = next >= 4 ? next - 4 : -1; TRIAL.face = 1; resetTrial(true);
          TRAIN.drill = next >= 4 ? 0 : next;
          if (TRIAL.index >= 0) TRAIN.dummy = 0;
        }
        else if (TRAIN.row === 3) { TRAIN.display = (TRAIN.display + dir + DISPLAYS.length) % DISPLAYS.length; clearTiming(); play("tick"); return; }
        else if (TRAIN.row === 4) { TRIAL.index = -1; resetTrial(true); TRAIN.pattern = PATTERN_ORDER[(PATTERN_ORDER.indexOf(TRAIN.pattern) + dir + PATTERN_ORDER.length) % PATTERN_ORDER.length]; TRAIN.drill = 0; TRAIN.guide = -1; }
        else if (!accept) return;
        resetPractice(); play("confirm");
      }
      function placeFighters() {
        P[0].x = (STAGE_W >> 1) * ONE - 70 * ONE; P[1].x = (STAGE_W >> 1) * ONE + 70 * ONE;
        for (let i = 0; i < 2; i++) {
          const f = P[i];
          f.y = 0; f.vx = 0; f.vy = 0; f.hp = f.maxHp; f.shownHp = f.maxHp; f.healthSeen = f.maxHp; f.healthHold = 0; f.combo = 0; f.juggle = 0; f.stun = 0; f.invul = 0; f.flash = 0;
          f.freeze = 0; f.vanish = 0; f.counter = 0; f.armor = 0; f.perfect = true; f.koFall = false; f.partner = null;
          f.throwKind = 0; f.throwBreak = 0; f.breakAt = 0;
          f.impact = ""; f.impactT = 0; f.comboDamage = 0; f.comboShow = 0; f.comboT = 0;
          f.face = i ? -1 : 1; f.mv = null; f.seq = null; f.special = null; f.crouching = false;
          toState(f, ST_STAND); setAnim(f, "idle");
          if (f.pad.ai) {
            const ai = f.pad.ai;
            ai.plan = []; ai.buf.fill(0);
            ai.fx = 0; ai.fy = 0; ai.c = false; ai.pi = 0; ai.pt = 0;
            ai.think = 30; ai.spT = 0;
          }
        }
        SHOTS = []; FXL = [];
        FT.camX = (STAGE_W - W) >> 1;
      }
      function startFight(p1, p2, stage, kind, level) {
        TRIAL.index = -1; TRIAL.face = 1; resetTrial(true);
        CLERK.hits = 0; CLERK.t = 0; CLERK.seen = false; CLERK.side = 0;
        S.p1 = p1; S.p2 = p2; S.stage = stage; S.kind = kind;
        const mirror = p1 === p2;
        const pad0 = (kind === K_DEMO || S.auto) ? aiPad(4) : playerPad();
        const pad1 = aiPad(kind === K_PRACTICE ? 3 : level);
        P[0] = newFighter(0, p1, false, pad0);
        P[1] = newFighter(1, p2, mirror, pad1);
        titleBand(false);
        loadFighterBand(0, p1, false); loadFighterBand(1, p2, mirror); loadStage(stage); lightStage(stage);
        FT.round = 1; FT.winner = -1; FT.finFx = -1; FT.finName = "";
        STATS.fights++;
        go(M_FIGHT);
        startRound();
        if (kind === K_PRACTICE) { TRAIN.dummy = 0; TRAIN.drill = 0; TRAIN.row = 0; TRAIN.best = 0; TRAIN.hits = 0; TRAIN.guide = -1; TRAIN.pick = 0; TRAIN.pattern = -1; resetPractice(); }
        music(stageById(stage) ? stageById(stage).music : null);
      }
      function decidingMusic() {
        const stage = stageById(S.stage);
        return S.kind !== K_PRACTICE && P[0].wins === 1 && P[1].wins === 1 && stage && A.music[stage.finalMusic] ? stage.finalMusic : null;
      }
      function startRound() {
        clearTiming();
        placeFighters();
        FT.firstHit = -1;
        FT.phase = PH_INTRO; FT.pt = 0; FT.ticks = R.roundTicks; FT.hitstop = 0; FT.shake = 0;
        banner(P[0].wins === 1 && P[1].wins === 1 ? "FINAL ROUND" : "ROUND " + FT.round, "", 100);
        if (S.kind !== K_PRACTICE) play("roundCall");
        const finalMusic = decidingMusic();
        if (finalMusic) music(finalMusic);
        status();
      }
      function status() {
        if (S.mode === M_FIGHT) api.setStatus(S.kind === K_PRACTICE ? "TRAINING LAB / SELECT RESET / START OPTIONS" : P[0].d.short + " VS " + P[1].d.short + "  ROUND " + FT.round + "  " + P[0].wins + "-" + P[1].wins);
      }
      function roundWon(w, reason) {
        FT.winner = w;
        if (w >= 0) P[w].wins++;
        STATS.rounds++;
        if (reason === 1) STATS.timeouts++;
        if (S.kind === K_ARCADE && !S.secretBattle && !S.god && !S.secretCheated && w === 0 && reason === 0 && P[0].perfect && S.cleanAudits < 3) S.cleanAudits++;
        const matchOver = w >= 0 && P[w].wins >= 2;
        if (matchOver && reason === 0 && S.kind !== K_PRACTICE) {
          /* the deciding round: the loser stays on his feet, dazed, and SETTLE UP! */
          stopRoundActions();
          const l = P[1 - w];
          l.hp = 0; l.y = 0; l.vy = 0; l.vx = 0; l.koFall = false; l.mv = null; l.seq = null; l.special = null; l.vanish = 0;
          toState(l, ST_DIZZY); setAnim(l, "dizzy");
          FT.phase = PH_FINISH; FT.pt = 0;
          banner("SETTLE UP!", "", R.dizzyTicks);
          play("banner");
          return;
        }
        endRound(reason);
      }
      function endRound(reason) {
        if (FT.phase === PH_FINALE) loadStage(S.stage);
        FT.phase = PH_ROUNDOVER; FT.pt = 0;
        stopRoundActions();
        const w = FT.winner;
        if (w >= 0) {
          const f = P[w];
          banner(f.d.short + " WINS", reason === 1 ? "DEADLINE" : (f.perfect ? "CLEAN AUDIT" : ""), 150);
        } else banner("DRAW", reason === 1 ? "DEADLINE" : "", 150);
        play("banner");
        status();
      }
      function stopRoundActions() {
        CLERK.t = 0;
        // A decided round cannot receive a late hit, throw or teleport. Keep
        // impact hit-stop and knockout physics, and release captives first.
        SHOTS = [];
        for (let i = 0; i < 2; i++) {
          const f = P[i];
          if (f.partner) releaseThrow(f);
          if (f.s === ST_THROW) standUp(f);
        }
        for (let i = 0; i < 2; i++) {
          const f = P[i];
          f.mv = null; f.seq = null; f.special = null;
          f.vanish = 0; f.freeze = 0; f.counter = 0; f.armor = 0; f.invul = 0; f.pushV = 0;
          f.throwKind = 0; f.throwBreak = 0; f.breakAt = 0;
          if (f.s === ST_ATTACK || f.s === ST_PREJUMP || f.s === ST_WALK || f.s === ST_BREAK) {
            if (f.y > 0) { toState(f, ST_AIR); setAnim(f, f.d.jumpAnim === "bound" ? "bound" : "jumpup"); }
            else { toState(f, ST_STAND); setAnim(f, "idle"); f.vx = 0; }
          }
        }
        for (let i = FXL.length - 1; i >= 0; i--) if (FXL[i].k === 7) FXL.splice(i, 1);
      }
      function updateRound() {
        FT.pt++;
        if (FT.bannerT > 0) FT.bannerT--;
        switch (FT.phase) {
          case PH_INTRO:
            if (FT.pt === 70) banner("READY", "", 30);
            if (FT.pt === 70 || FT.pt === 80 || FT.pt === 90) play("roundTick");
            // The next input tick is live as soon as the player sees FIGHT.
            if (FT.pt >= 100) { FT.phase = PH_FIGHT; FT.pt = 0; banner("FIGHT!", "", 24); play("roundFight"); }
            break;
          case PH_FIGHT: {
            if (S.kind !== K_PRACTICE) { if (FT.ticks > 0) FT.ticks--; }
            const k0 = P[0].hp <= 0, k1 = P[1].hp <= 0;
            if (S.kind === K_PRACTICE) {
              TRAIN.quiet++;
              if (TRAIN.quiet > 90 && actionable(P[0]) && actionable(P[1])) {
                for (let i = 0; i < 2; i++) P[i].hp = P[i].maxHp;
                TRAIN.guarded = false;
              }
              break;
            }
            if (k0 || k1) {
              STATS.kos++;
              play("ko");
              FT.phase = PH_KO; FT.pt = 0;
              FT.winner = k0 && k1 ? -1 : (k0 ? 1 : 0);
              stopRoundActions();
              banner("FILED!", "", 60);
              break;
            }
            if (FT.ticks <= 0) {
              // Compare the same health proportions shown by the bars. Cross
              // products preserve exact ties without division or rounding.
              const left = P[0].hp * P[1].maxHp, right = P[1].hp * P[0].maxHp;
              const w = left === right ? -1 : (left > right ? 0 : 1);
              roundWon(w, 1);
            } else if (FT.ticks === R.dayTicks * 10 || (FT.ticks <= R.dayTicks * 3 && FT.ticks % R.dayTicks === 0)) play("deadlineTick");
            break;
          }
          case PH_KO:
            /* the knocked-out fighter falls; the round ends once he is down */
            if (FT.pt > 30) {
              const w = FT.winner;
              if (w >= 0 && P[w].wins + 1 >= 2) {
                const l = P[1 - w];
                if (l.s === ST_KO || l.s === ST_FLOOR || FT.pt > 120) { roundWon(w, 0); }
              } else if (FT.pt > 70) { roundWon(w, 0); }
            }
            break;
          case PH_FINISH:
            if (S.kind === K_PRACTICE && TRAIN.drill) break;
            if (FT.pt >= R.dizzyTicks) {
              const l = P[1 - FT.winner];
              knock(l, l.face > 0 ? -1 : 1, 1200, 400, true);
              endRound(0);
            } else {
              const l = P[1 - FT.winner];
              if (l.s === ST_LAUNCH || l.s === ST_KO || l.s === ST_FLOOR) endRound(0);
            }
            break;
          case PH_FINALE: {
            const settlement = FT.finFx >= 8, arena = FT.finFx >= 6 && FT.finFx < 8, impact = arena ? 84 : 72;
            if (settlement) {
              if (FT.pt === 30) music("settlement");
              if (FT.pt === 72) {
                const recipient = P[1 - FT.winner];
                P[FT.winner].frame = FI.settle2;
                standUp(recipient); toState(recipient, ST_STAND); setAnim(recipient, "idle"); recipient.crouching = false;
                play(SETTLEMENT_SOUNDS[FT.finFx - 8]);
              }
              if (FT.pt >= 240) { if (S.kind === K_PRACTICE && TRAIN.drill) resetPractice(); else endRound(0); }
              break;
            }
            if (arena && FT.pt < impact) P[FT.winner].frame = FT.pt < 18 ? FI.coil : (FT.pt < 38 ? FI.uppercut : FI.stance);
            if (arena && FT.pt === 18) { const w = P[FT.winner]; FT.shake = 5; spark((w.x >> 8) + w.face * (w.d.width + 14), FLOOR - 90, 0); play("punch"); }
            if (arena && FT.pt === 56) play(FIN_SOUNDS[FT.finFx]);
            if (FT.pt === impact) {
              const l = P[1 - FT.winner]; toState(l, ST_BURIED); FT.shake = 12; if (!arena) play(FIN_SOUNDS[FT.finFx]);
              if (arena) { const w = P[FT.winner]; toState(w, ST_WIN); setAnim(w, "win"); }
            }
            if (FT.pt >= (arena ? 220 : 200)) { if (S.kind === K_PRACTICE && TRAIN.drill) resetPractice(); else endRound(0); }
            break;
          }
          case PH_ROUNDOVER: {
            const w = FT.winner;
            if (w >= 0 && FT.pt === 30) { const f = P[w]; if (f.s !== ST_KO) { toState(f, ST_WIN); setAnim(f, "win"); f.mv = null; f.seq = null; f.vx = 0; } }
            if (FT.pt === 130) {
              const finalMusic = decidingMusic();
              if (finalMusic && A.music[finalMusic] !== musicNow) snd.musicStop(30);
            }
            if (FT.pt >= 160) {
              if (w >= 0 && P[w].wins >= 2) matchOver(w);
              else { FT.round++; startRound(); }
            }
            break;
          }
          default: break;
        }
      }
      function matchOver(w) {
        STATS.matches++; STATS.lastWinner = w;
        FT.phase = PH_DONE;
        if (S.kind === K_DEMO) { go(M_TITLE); return; }
        if (S.kind === K_VERSUS) { go(M_RESULT); return; }
        if (S.kind === K_ARCADE) {
          if (S.secretBattle) {
            S.secretOutcome = w === 0 ? 1 : 2;
            if (!S.secretPreview && !S.secretCheated && !S.god) {
              SAVE.secret |= w === 0 ? 3 : 1;
              saveWrite();
            }
            go(M_SECRET); return;
          }
          if (w === 0) {
            S.rung++;
            const fi = fighterById(S.p1).index;
            if (S.rung > SAVE.best[fi]) { SAVE.best[fi] = S.rung; saveWrite(); }
            if (S.rung >= A.ladder.rungs.length) { go(M_ENDING); return; }
            const tier = A.ladder.bonus.after.indexOf(S.rung);
            if (tier >= 0 && !(S.bonusSeen & (1 << tier))) { go(M_BONUS); return; }
            go(M_LADDER); return;
          }
          go(S.appeals > 0 ? M_CONTINUE : M_OVER); return;
        }
      }

      /* ===== SCREENS ===== */
      function go(m) {
        const previous = S.mode;
        if (GALLERY.replay && m !== M_ENDING) { S.p1 = GALLERY.savedFighter; GALLERY.replay = false; }
        if (previous === M_FIGHT && m !== M_FIGHT && S.kind === K_PRACTICE) { TRIAL.index = -1; resetTrial(true); }
        S.mode = m; S.t = 0; S.idle = 0; S.dossier = -1; S.paused = false; S.pauseRival = false;
        titleBand(m === M_TITLE);
        for (let k = 0; k < 3; k++) input.take(BTN[k]);
        input.take("start");
        if (m === M_TITLE) { music("title"); api.setStatus(TITLE); S.kind = K_ARCADE; loadFighterBand(0, "excel", false); loadFighterBand(1, "audit", false); loadStage("temple"); }
        else if (m === M_MENU) { music("title"); api.setStatus(TITLE); loadStage("temple"); }
        else if (m === M_GALLERY) { S.flowReady = false; music("ending"); loadBand(A.bands.stage, A.portraitPal, 128); api.setStatus("RESTORED FILES / EARNED ENDINGS"); }
        else if (m === M_MARGIN) { S.flowReady = false; music("title"); loadStage("temple"); api.setStatus("MARGIN NOTES / MARGOT QUILL"); }
        else if (m === M_SELECT) {
          if (S.cur[S.pick] >= selectionRoster().length) S.cur[S.pick] = 0;
          music("select"); api.setStatus(S.pick ? "PICK AN OPPONENT" : "SELECT A FIGHTER"); loadBand(A.bands.stage, A.portraitPal, 128); loadFighterBand(0, A.fighters[selectionRoster()[S.cur[S.pick]]].id, false);
        }
        else if (m === M_SETUP) {
          S.setupRow = 0;
          const stages = availableStages(); S.stageSel = 0;
          for (let k = 0; k < stages.length; k++) if (A.stages[stages[k]].id === S.stage) S.stageSel = k;
          S.stage = A.stages[stages[S.stageSel]].id;
          loadFighterBand(0, S.p1, false); loadFighterBand(1, S.p2, S.p1 === S.p2); loadStage(S.stage); lightStage(S.stage);
          music(stageById(S.stage).music); api.setStatus(S.kind === K_PRACTICE ? "TRAINING SETUP" : "VERSUS SETUP");
        }
        else if (m === M_RESULT) {
          S.resultRow = 0;
          S.cur[0] = P[0].d.playable ? P[0].d.index : 0; S.cur[1] = P[1].d.index;
          S.setupOpponent = S.cur[1]; S.vsLevel = P[1].pad.ai.level;
          for (let k = 0; k < A.stages.length; k++) if (A.stages[k].id === S.stage) S.stageSel = k;
          play(FT.winner === 0 ? "caseWon" : "caseLost"); api.setStatus(P[FT.winner].d.short + " WINS / MATCH RESULT");
        }
        else if (m === M_STORY) { S.storyPage = 0; music("title"); api.setStatus(A.story.title); loadCampaignPage(); }
        else if (m === M_VS) { api.setStatus(P1NAME() + " VS " + fighterById(S.p2).short); loadFighterBand(0, S.p1, false); loadFighterBand(1, S.p2, S.p1 === S.p2); loadStage(S.stage); lightStage(S.stage); }
        else if (m === M_LADDER) { S.flowReady = false; music("select"); api.setStatus("RUNG " + (S.rung + 1) + " OF " + A.ladder.rungs.length + " / C RIVAL FILE / A CONTINUE"); loadBand(A.bands.stage, A.portraitPal, 128); }
        else if (m === M_SECRET) {
          S.flowReady = false;
          loadFighterBand(1, "redacted", false); loadStage("archive"); lightStage("archive"); music("archive");
          api.setStatus(S.secretOutcome ? "WITNESS FILE / A CONTINUE THE LADDER" : "AN UNLISTED WITNESS / A ACCEPT / B PASS");
          play(S.secretOutcome === 1 ? "caseWon" : "fileCast");
        }
        else if (m === M_BONUS) {
          BONUS.tier = A.ladder.bonus.after.indexOf(S.rung); if (BONUS.tier < 0) BONUS.tier = 0;
          S.bonusSeen |= 1 << BONUS.tier;
          BONUS.t = 0; BONUS.time = A.ladder.bonus.ticks; BONUS.opened = 0; BONUS.phase = 0; BONUS.power = 0;
          BONUS.charging = false; BONUS.ready = false; BONUS.started = false; BONUS.strike = 0; BONUS.attack = 0; BONUS.hitY = 0; BONUS.done = 0; BONUS.resultT = 0; BONUS.message = "";
          const punch = BANK[S.p1].frames[A.frames.indexOf("lowpunch")];
          BONUS.x = 205 - (punch.w - punch.ax - 1); if (BONUS.x < 64) BONUS.x = 64; if (BONUS.x > 160) BONUS.x = 160;
          loadFighterBand(0, S.p1, false); loadStage(S.stage);
          loadBand(A.bands.p2, BANK.bonus.pal, 48); lightStage(S.stage);
          music("bonus"); api.setStatus("BREAK THE SEAL / BONUS CASE");
        }
        else if (m === M_CONTINUE || m === M_OVER) {
          S.flowReady = false;
          loadFighterBand(0, S.p1, false); loadFighterBand(1, S.p2, S.p1 === S.p2);
          loadStage(S.stage); finaleLight(); lightStage(S.stage);
          if (m === M_CONTINUE || previous !== M_CONTINUE) play("caseLost");
          music("appeal"); api.setStatus(m === M_CONTINUE ? "APPEAL / A OR START RETRY / B CLOSE FILE" : "CASE CLOSED / RUN SUMMARY");
        }
        else if (m === M_ENDING) { S.storyPage = 0; if (GALLERY.replay) S.flowReady = false; api.setStatus("SETTLED"); music("ending"); loadCampaignPage(); }
      }
      function P1NAME() { return fighterById(S.p1).short; }
      function arcadeOrder(p1) {
        const others = [];
        for (let i = 0; i < PLAYABLE.length; i++) if (A.fighters[PLAYABLE[i]].id !== p1) others.push(A.fighters[PLAYABLE[i]].id);
        for (let i = others.length - 1; i > 0; i--) { const j = rng.range(i + 1), t = others[i]; others[i] = others[j]; others[j] = t; }
        /* p1 goes in at mirrorAt (at the end when that is past it); six rungs are kept */
        const mirrorAt = 2 + rng.range(4), order = [];
        for (let i = 0; i < others.length && order.length < 6; i++) {
          if (i === mirrorAt) order.push(p1);
          if (order.length < 6) order.push(others[i]);
        }
        if (mirrorAt >= others.length && order.length < 6) order.push(p1);
        return order;
      }
      function rungOpponent() {
        const r = A.ladder.rungs[S.rung];
        return r.boss ? r.boss : S.order[S.rung];
      }
      function startRung() {
        S.p2 = rungOpponent();
        S.stage = fighterById(S.p2).stage;
        go(M_VS);
      }
      function updateTitle() {
        if (input.take("b")) { play("confirm"); go(M_GALLERY); return; }
        if (SAVE.clerk && input.take("c")) { play("confirm"); go(M_MARGIN); return; }
        S.idle++;
        if (input.take("start") || input.take("a")) { play("confirm"); S.menu = 0; go(M_MENU); return; }
        if (S.idle > 900) {
          const a = A.fighters[PLAYABLE[rng.range(PLAYABLE.length)]].id, b = A.fighters[PLAYABLE[rng.range(PLAYABLE.length)]].id;
          startFight(a, b, fighterById(b).stage, K_DEMO, 3);
        }
      }
      const MENU = ["ARCADE LADDER", "VERSUS CPU", "PRACTICE"];
      const DIFFICULTY = ["NOVICE", "EASY", "CASUAL", "STANDARD", "HARD", "EXPERT", "MASTER", "RELENTLESS"];
      const ARCADE_NAMES = ["STANDARD", "STORY", "EXPERT"], ARCADE_ORDER = [1, 0, 2];
      const ARCADE_HINTS = ["THE ORIGINAL EIGHT-CASE CHALLENGE.", "A GENTLER ROUTE THROUGH THE STORY.", "TOUGHER RIVALS FROM THE FIRST CASE."];
      const RESULT_OPTIONS = ["REMATCH", "MATCH SETUP", "FIGHTER SELECT"];
      function availableRivals() { if ((SAVE.secret & 1) || S.devReveal) return ALL_FIGHTERS; return PUBLIC_RIVALS; }
      function availableStages() { if ((SAVE.secret & 1) || S.devReveal) return ALL_STAGES; return PUBLIC_STAGES; }
      function selectionRoster() { if (S.pick) return availableRivals(); return PLAYABLE; }
      function resetSecretRun() {
        S.cleanAudits = 0; S.appealed = false; S.secretOffered = false; S.secretBattle = false;
        S.secretOutcome = 0; S.secretCheated = false; S.secretPreview = false;
      }
      function updateMenu() {
        if (input.take("up")) { S.menu = (S.menu + MENU.length - 1) % MENU.length; play("tick"); }
        if (input.take("down")) { S.menu = (S.menu + 1) % MENU.length; play("tick"); }
        const left = input.take("left"), right = input.take("right");
        if (S.menu === 0 && (left || right)) {
          const index = ARCADE_ORDER.indexOf(SAVE.arcade);
          SAVE.arcade = ARCADE_ORDER[(index + (left ? 2 : 1)) % ARCADE_ORDER.length];
          saveWrite(); play("tick");
        }
        if (input.take("b")) { go(M_TITLE); return; }
        if (input.take("start") || input.take("a")) {
          play("confirm");
          S.kind = S.menu === 0 ? K_ARCADE : (S.menu === 1 ? K_VERSUS : K_PRACTICE);
          S.pick = 0;
          go(M_SELECT);
        }
      }
      function updateSelect() {
        if (S.dossier >= 0) {
          if (input.take("left") || input.take("right")) { S.dossier = 1 - S.dossier; play("tick"); }
          if (input.take("b") || input.take("c")) { S.dossier = -1; play("tick"); }
          return;
        }
        if (input.take("c")) { S.dossier = 0; play("confirm"); return; }
        const k = S.pick, roster = selectionRoster(), n = roster.length, cols = S.pick && n <= 8 ? 4 : 3;
        let c = S.cur[k];
        if (input.take("left")) { c = (c + n - 1) % n; play("tick"); }
        if (input.take("right")) { c = (c + 1) % n; play("tick"); }
        const up = input.take("up"), down = input.take("down");
        if (up || down) { c = (c + (up && n > 8 ? n - cols : cols)) % n; play("tick"); }
        if (c !== S.cur[k]) { S.cur[k] = c; loadFighterBand(0, A.fighters[roster[c]].id, false); }
        if (input.take("b")) { if (S.pick) { S.pick = 0; loadFighterBand(0, A.fighters[PLAYABLE[S.cur[0]]].id, false); } else go(M_MENU); return; }
        if (input.take("start") || input.take("a")) {
          play("confirm");
          if (S.pick === 0) {
            S.p1 = A.fighters[PLAYABLE[S.cur[0]]].id;
            if (S.kind === K_ARCADE) { resetSecretRun(); S.rung = 0; S.appeals = A.ladder.appeals; S.bonusSeen = 0; S.order = arcadeOrder(S.p1); go(M_STORY); return; }
            S.pick = 1; if (S.cur[1] >= availableRivals().length) S.cur[1] = 0;
            api.setStatus("PICK AN OPPONENT"); loadFighterBand(0, A.fighters[availableRivals()[S.cur[1]]].id, false);
            return;
          }
          S.p2 = A.fighters[roster[S.cur[1]]].id;
          if (S.setupOpponent !== S.cur[1]) S.stage = fighterById(S.p2).stage;
          S.setupOpponent = S.cur[1];
          go(M_SETUP);
        }
      }
      function updateSetup() {
        if (input.take("b")) { S.pick = 1; go(M_SELECT); return; }
        const up = input.take("up"), down = input.take("down");
        if ((up || down) && S.kind === K_VERSUS) { S.setupRow = 1 - S.setupRow; play("tick"); }
        const left = input.take("left"), right = input.take("right");
        if (left || right) {
          const dir = left ? -1 : 1;
          if (S.setupRow === 0) {
            const stages = availableStages(); S.stageSel = (S.stageSel + dir + stages.length) % stages.length;
            S.stage = A.stages[stages[S.stageSel]].id; loadStage(S.stage); lightStage(S.stage); music(stageById(S.stage).music);
          } else S.vsLevel = (S.vsLevel + dir + DIFFICULTY.length) % DIFFICULTY.length;
          play("tick");
        }
        if (input.take("start") || input.take("a")) { play("confirm"); go(M_VS); }
      }
      function updateResult() {
        // Let the result arrive before accepting a buffered combat button.
        if (S.t < 20) { input.take("a"); input.take("b"); input.take("start"); return; }
        if (input.take("up")) { S.resultRow = (S.resultRow + RESULT_OPTIONS.length - 1) % RESULT_OPTIONS.length; play("tick"); }
        if (input.take("down")) { S.resultRow = (S.resultRow + 1) % RESULT_OPTIONS.length; play("tick"); }
        if (input.take("b")) { S.pick = 1; go(M_SELECT); return; }
        if (input.take("start") || input.take("a")) {
          play("confirm");
          if (S.resultRow === 0) startFight(S.p1, S.p2, S.stage, K_VERSUS, S.vsLevel);
          else if (S.resultRow === 1) go(M_SETUP);
          else { S.pick = 0; go(M_SELECT); }
        }
      }
      function arcadeLevel() {
        const level = S.secretBattle ? 5 : A.ladder.rungs[S.rung].level;
        if (SAVE.arcade === 1) return level >> 1;
        if (SAVE.arcade === 2) return level + 2 > 7 ? 7 : level + 2;
        return level;
      }
      function updateVS() {
        if (S.t > (S.kind === K_ARCADE ? 360 : 150) || (S.t > 20 && (input.take("start") || input.take("a")))) {
          const level = S.kind === K_ARCADE ? arcadeLevel() : S.vsLevel;
          startFight(S.p1, S.p2, S.stage, S.kind, level); return;
        }
        const beat = S.kind === K_ARCADE ? 42 : 30, delay = S.kind === K_ARCADE ? 180 : 66;
        if (S.t === beat) play(INTRO_SOUNDS[S.p1]);
        if (S.t === beat + delay) play(INTRO_SOUNDS[S.p2]);
      }
      function updateLadder() {
        if (S.auto && S.t > 150 && S.dossier < 0) { startRung(); return; }
        const released = !input.held.a && !input.held.b && !input.held.c && !input.held.start;
        if (S.t <= 30) S.flowReady = released;
        else if (released) S.flowReady = true;
        if (S.t <= 30 || !S.flowReady) { input.take("a"); input.take("b"); input.take("c"); input.take("start"); return; }
        if (input.take("start") || input.take("a")) { play("confirm"); startRung(); return; }
        if (S.dossier >= 0) {
          if (input.take("b") || input.take("c")) { S.dossier = -1; play("tick"); }
          else if (input.take("left") || input.take("right")) { S.dossier = 1 - S.dossier; play("tick"); }
        } else if (input.take("c")) { S.dossier = 0; play("confirm"); }
      }
      function appealInputReady() {
        const released = !input.held.a && !input.held.b && !input.held.start;
        if (S.t <= 24) S.flowReady = released;
        else if (released) S.flowReady = true;
        if (S.t <= 24 || !S.flowReady) { input.take("a"); input.take("b"); input.take("start"); return false; }
        return true;
      }
      function updateContinue() {
        if (S.appeals <= 0 || S.t >= 600) { go(M_OVER); return; }
        if (S.t === 420 || S.t === 480 || S.t === 540) play("appealTick");
        if (!appealInputReady()) return;
        if (input.take("b")) { go(M_OVER); return; }
        if (input.take("start") || input.take("a")) { S.appeals--; S.appealed = true; play("confirm"); music("select"); startRung(); }
      }
      function finishBonus(won) {
        if (BONUS.done) return;
        BONUS.done = won ? 1 : 2; BONUS.resultT = 0; BONUS.charging = false;
        if (won) { if (S.appeals < A.ladder.bonus.maxAppeals) S.appeals++; play("appeal"); }
        else play("caseLost");
        api.setStatus(won ? "APPEAL GRANTED / BREAK THE SEAL" : "SEAL HELD / BONUS CASE");
      }
      function leaveBonus() {
        snd.musicResume();
        if (S.cleanAudits >= 3 && !S.appealed && !S.secretOffered && !S.secretCheated && !S.god && A.ladder.bonus.after.indexOf(S.rung) >= 0) {
          S.secretOffered = true; go(M_SECRET);
        } else go(M_LADDER);
      }
      function updateSecret() {
        if (!appealInputReady()) return;
        if (S.dossier >= 0) {
          if (input.take("left") || input.take("right")) { S.dossier = 1 - S.dossier; play("tick"); }
          if (input.take("b") || input.take("c")) { S.dossier = -1; play("tick"); }
          return;
        }
        if (!S.secretOutcome && input.take("c")) { S.dossier = 0; play("confirm"); return; }
        if (input.take("b")) { S.secretBattle = false; S.secretOutcome = 0; go(M_LADDER); return; }
        if (input.take("start") || input.take("a")) {
          play("confirm");
          if (S.secretOutcome) { S.secretBattle = false; S.secretOutcome = 0; go(M_LADDER); }
          else { S.secretBattle = true; S.p2 = "redacted"; S.stage = "archive"; go(M_VS); }
        }
      }
      function bonusImpactY(frame) {
        let top = frame.h, bottom = 0;
        for (let y = 0; y < frame.h; y++) for (let x = frame.w - 8; x < frame.w; x++) {
          if (frame.data[y * frame.w + x]) { if (y < top) top = y; if (y > bottom) bottom = y; }
        }
        return 201 - frame.ay + ((top + bottom) >> 1);
      }
      function updateBonus() {
        if (BONUS.t < 24) { BONUS.t++; input.take("a"); input.take("b"); input.take("start"); if (!input.held.a) BONUS.ready = true; return; }
        if (input.take("start")) {
          S.paused = !S.paused;
          if (S.paused) snd.musicPause();
          else { snd.musicResume(); BONUS.charging = false; BONUS.phase = 0; BONUS.power = 0; BONUS.ready = !input.held.a; }
          return;
        }
        if (input.take("b")) { leaveBonus(); return; }
        if (S.paused) return;
        BONUS.t++;
        if (BONUS.strike > 0) BONUS.strike--;
        if (BONUS.done) {
          BONUS.resultT++;
          if (BONUS.resultT >= 150 || (BONUS.resultT > 24 && input.take("a"))) leaveBonus();
          return;
        }
        if (!input.held.a) BONUS.ready = true;
        if (!BONUS.charging && !BONUS.strike && BONUS.ready && input.take("a")) {
          BONUS.charging = true; BONUS.started = true; BONUS.phase = 0; BONUS.power = 0; BONUS.ready = false; BONUS.message = "";
        }
        if (BONUS.charging) {
          if (!input.held.a) {
            const target = A.ladder.bonus.windows[BONUS.tier], shift = BONUS.opened * 7;
            const good = BONUS.power >= target[0] - shift && BONUS.power <= target[1] - shift;
            BONUS.attack = BONUS.opened;
            BONUS.hitY = bonusImpactY(BANK[S.p1].frames[A.frames.indexOf(BONUS_STRIKE[BONUS.attack])]);
            BONUS.message = good ? "SEAL BROKEN" : (BONUS.power < target[0] - shift ? "UNDERCHARGED" : "OVERCHARGED");
            BONUS.charging = false; BONUS.strike = 20;
            play(good ? "sealBreak" : "block");
            if (good) { BONUS.opened++; if (BONUS.opened === A.ladder.bonus.seals) finishBonus(true); }
          } else {
            BONUS.phase = (BONUS.phase + A.ladder.bonus.speed[BONUS.tier]) % 200;
            BONUS.power = BONUS.phase <= 100 ? BONUS.phase : 200 - BONUS.phase;
          }
        }
        if (BONUS.started && !BONUS.done) { if (BONUS.time > 0) BONUS.time--; if (!BONUS.time) finishBonus(false); }
      }
      function updateStory() {
        if (S.t < 20) return;
        if (input.take("start")) { startRung(); return; }
        if (input.take("a")) {
          play("confirm"); S.storyPage++; S.t = 0;
          if (S.storyPage > A.story.prologue.length) startRung();
          else loadCampaignPage();
        }
      }
      function updateMargin() {
        const released = !input.held.a && !input.held.b && !input.held.c && !input.held.start;
        if (S.t <= 24) S.flowReady = released;
        else if (released) S.flowReady = true;
        if (S.t <= 24 || !S.flowReady) { input.take("a"); input.take("b"); input.take("c"); input.take("start"); return; }
        const a = input.take("a"), b = input.take("b"), c = input.take("c"), start = input.take("start");
        if (a || b || c || start) { play("tick"); go(M_TITLE); }
      }
      function galleryCleared(index) { return SAVE.best[PLAYABLE[index]] >= A.ladder.rungs.length; }
      function galleryReady() {
        const released = !input.held.a && !input.held.b && !input.held.start && !input.held.left && !input.held.right && !input.held.up && !input.held.down;
        if (S.t <= 24) S.flowReady = released;
        else if (released) S.flowReady = true;
        if (S.t <= 24 || !S.flowReady) {
          input.take("a"); input.take("b"); input.take("start"); input.take("left"); input.take("right"); input.take("up"); input.take("down"); return false;
        }
        return true;
      }
      function updateGallery() {
        input.take("c");
        if (!galleryReady()) return;
        const back = input.take("b"), start = input.take("start"), accept = input.take("a");
        if (back || start) { play("tick"); go(M_TITLE); return; }
        let next = GALLERY.pick;
        if (input.take("left")) next = (next + PLAYABLE.length - 1) % PLAYABLE.length;
        else if (input.take("right")) next = (next + 1) % PLAYABLE.length;
        else if (input.take("up") || input.take("down")) next = (next + 3) % PLAYABLE.length;
        if (next !== GALLERY.pick) { GALLERY.pick = next; play("tick"); }
        if (accept) {
          if (!galleryCleared(GALLERY.pick)) { play("block"); return; }
          GALLERY.savedFighter = S.p1; GALLERY.replay = true; S.p1 = A.fighters[PLAYABLE[GALLERY.pick]].id;
          play("confirm"); go(M_ENDING);
        }
      }
      function updateEnding() {
        if (GALLERY.replay) {
          input.take("c");
          if (!galleryReady()) return;
          const back = input.take("b"), start = input.take("start"), accept = input.take("a"), left = input.take("left"), right = input.take("right");
          if (back || start) { play("tick"); go(M_GALLERY); return; }
          if (left && S.storyPage > 0) { S.storyPage--; S.t = 0; S.flowReady = false; play("tick"); loadCampaignPage(); }
          else if (accept || right) {
            play("confirm"); S.storyPage++; S.t = 0; S.flowReady = false;
            if (S.storyPage >= A.story.fighters[S.p1].ending.length) go(M_GALLERY);
            else loadCampaignPage();
          }
          return;
        }
        if (S.t < 30) return;
        if (input.take("start")) { go(M_TITLE); return; }
        if (input.take("a")) {
          play("confirm"); S.storyPage++; S.t = 0;
          if (S.storyPage >= A.story.fighters[S.p1].ending.length) go(M_TITLE);
          else loadCampaignPage();
        }
      }
      function updateOver() {
        if (!appealInputReady()) return;
        if (input.take("b")) { go(M_TITLE); return; }
        if (input.take("start") || input.take("a")) { S.pick = 0; S.cur[0] = fighterById(S.p1).index; play("confirm"); go(M_SELECT); }
      }

      /* ===== SAVE =====
         Byte 0 'K', 1 the layout version, 2 to 9 the furthest rung each fighter has
         reached (8 is the whole ladder), 10 the finishers found, a bit a fighter.
         Byte 11: witness revealed (1), testimony received (2).
         Byte 12: discovered Settlements, one bit per playable fighter.
         Byte 13: Margot Quill's margin notes discovered (1).
         Byte 14: arcade difficulty, 0 Standard, 1 Story, 2 Expert. */
      const SAVE = { best: new Uint8Array(8), fin: 0, secret: 0, settlements: 0, clerk: 0, arcade: 0 };
      function saveRead() {
        const b = con.save.read();
        if (b[0] !== 75 || b[1] !== 1) return;
        for (let i = 0; i < 8; i++) SAVE.best[i] = b[2 + i];
        SAVE.fin = b[10];
        SAVE.secret = b[11] & 3;
        SAVE.settlements = b[12] & 63;
        SAVE.clerk = b[13] & 1;
        SAVE.arcade = b[14] <= 2 ? b[14] : 0;
        if (SAVE.secret & 2) SAVE.secret |= 1;
      }
      saveRead();
      function saveWrite() {
        const b = new Uint8Array(256);
        b[0] = 75; b[1] = 1;
        for (let i = 0; i < 8; i++) b[2 + i] = SAVE.best[i];
        b[10] = SAVE.fin & 255;
        b[11] = SAVE.secret & 3;
        b[12] = SAVE.settlements & 63;
        b[13] = SAVE.clerk & 1;
        b[14] = SAVE.arcade;
        con.save.write(b);
      }

      /* ===== DRAW ===== */
      const SHADOW = [6, 10, 13, 14, 14, 13, 10, 6];
      function sprite(f) { return fbank(f).frames[f.frame]; }
      function fighterScreenX(f, camX) {
        let x = (f.x >> 8) - camX;
        if (f.s === ST_WIN) {
          // Keep one anchor for both poses, including wide palms near a wall.
          let left = 0, right = 0;
          for (let i = 0; i < A.anims.win.frames.length; i++) {
            const spr = fbank(f).frames[A.anims.win.frames[i]], ax = f.face < 0 ? spr.w - 1 - spr.ax : spr.ax;
            if (ax > left) left = ax;
            if (spr.w - ax > right) right = spr.w - ax;
          }
          if (x < left + 8) x = left + 8;
          if (x > W - right - 8) x = W - right - 8;
        }
        return x;
      }
      // Render-only camera. The fight simulation keeps its original world bounds.
      // One scanline is reused for nearest-neighbour sprites and opaque scenery.
      const VIEW = { rise: 0, scale: 256, center: 160, inv: 65536, active: false };
      const VIEW_ROW_DATA = new Uint8Array(W);
      const VIEW_ROW = { w: W, h: 1, ax: 0, ay: 0, data: VIEW_ROW_DATA };
      const VIEW_ZERO = new Uint8Array(W), VIEW_COL = new Uint16Array(W);
      const VIEW_FRAMES = [FI.stance, FI.jumpup, FI.flip1, FI.flip2, FI.flip3, FI.jumppunch, FI.jumpkick];
      function viewX(x) { return 160 + (((x + FT.camX - VIEW.center) * VIEW.scale) >> 8); }
      function viewY(y) { return FLOOR + (((y - FLOOR + VIEW.rise) * VIEW.scale) >> 8); }
      function prepareView() {
        VIEW.rise = fightViewRise();
        VIEW.scale = fightViewScale();
        VIEW.inv = cdiv(16777216, VIEW.scale);
        const half = cdiv(160 * 256, VIEW.scale);
        VIEW.center = FT.camX + 160;
        if (half * 2 > STAGE_W) VIEW.center = STAGE_W >> 1;
        else {
          if (VIEW.center < half) VIEW.center = half;
          if (VIEW.center > STAGE_W - half) VIEW.center = STAGE_W - half;
        }
      }
      function sceneSprite(spr, x, y, flip, map, luts) {
        if (!VIEW.active || (VIEW.scale === 256 && !VIEW.rise)) {
          gfx.blit(spr, x, y, flip, map);
          if (luts) gfx.shade(spr, x, y, flip, luts);
          return;
        }
        if (!spr || !spr.data || spr.w <= 0 || spr.h <= 0) return;
        const ax = flip ? spr.w - 1 - spr.ax : spr.ax;
        const x0 = viewX(x - ax), y0 = viewY(y - spr.ay);
        const x1 = viewX(x - ax + spr.w), y1 = viewY(y - spr.ay + spr.h);
        const left = x0 < 0 ? 0 : x0, right = x1 > W ? W : x1;
        const top = y0 < 0 ? 0 : y0, bottom = y1 > H ? H : y1;
        const width = right - left;
        if (width <= 0 || bottom <= top) return;
        VIEW_ROW.w = width;
        for (let py = top; py < bottom; py++) {
          const sy = ((py - y0) * VIEW.inv) >> 16, offset = sy * spr.w;
          for (let px = left; px < right; px++) {
            const dx = px - left, sample = ((px - x0) * VIEW.inv) >> 16;
            const sx = flip ? spr.w - 1 - sample : sample, source = spr.data[offset + sx];
            let colour = source ? (map ? map[source] : source) : 0;
            if (source && luts) {
              const tag = source >> 6;
              const k = tag === 1 ? 0 : (tag === 2 ? 2 : (sx > 0 && (spr.data[offset + sx - 1] >> 6) === 1 ? 1 : 3));
              if (tag && luts[k]) colour = luts[k][colour];
            }
            VIEW_ROW_DATA[dx] = colour;
            VIEW_ZERO[dx] = source && !colour ? 1 : 0;
          }
          gfx.blit(VIEW_ROW, left, py, false, null);
          for (let px = 0; px < width; px++) if (VIEW_ZERO[px]) gfx.pixel(left + px, py, 0);
        }
        VIEW_ROW.w = W;
      }
      function sceneRect(x, y, w, h, colour, kind) {
        if (w <= 0 || h <= 0) return;
        if (VIEW.active && (VIEW.scale < 256 || VIEW.rise)) {
          const x1 = viewX(x + w), y1 = viewY(y + h);
          x = viewX(x); y = viewY(y); w = x1 - x; h = y1 - y;
          if (w < 1) w = 1; if (h < 1) h = 1;
        }
        if (kind === 1) gfx.frame(x, y, w, h, colour);
        else if (kind === 2) gfx.hline(x, y, w, colour);
        else if (kind === 3) gfx.vline(x, y, h, colour);
        else if (kind === 4) gfx.pixel(x, y, colour);
        else gfx.rect(x, y, w, h, colour);
      }
      /* drawing in the fight's world, through the camera's zoom */
      function wgRect(x, y, w, h, c) { sceneRect(x, y, w, h, c, 0); }
      function wgFrame(x, y, w, h, c) { sceneRect(x, y, w, h, c, 1); }
      function wgHline(x, y, w, c) { sceneRect(x, y, w, 1, c, 2); }
      function wgVline(x, y, h, c) { sceneRect(x, y, 1, h, c, 3); }
      function wgPixel(x, y, c) { sceneRect(x, y, 1, 1, c, 4); }
      function wgText(s, x, y, c, size) { gfx.text(s, VIEW.active ? viewX(x) : x, VIEW.active ? viewY(y) : y, c, size); }
      function drawWideStage(id, camX, oy) {
        const b = BANK["stage:" + id];
        if (!b) { gfx.clear(UI.dark); return; }
        const scale = VIEW.scale, inv = VIEW.inv, center = VIEW.center, rise = VIEW.rise;
        if (VIEW.scale < 171) VIEW.scale = 171;
        VIEW.inv = cdiv(16777216, VIEW.scale);
        const half = cdiv(160 * 256 + VIEW.scale - 1, VIEW.scale);
        if (VIEW.center < half) VIEW.center = half;
        if (VIEW.center > STAGE_W - half) VIEW.center = STAGE_W - half;
        // Scenery has its own depth: stop its zoom/pan at the painted edges.
        // The fighter camera can still follow a very high airborne exchange.
        const minRise = FLOOR + (((H - 1 - FLOOR) * VIEW.inv) >> 16) - oy - (b.surface.h - 1);
        const maxRise = FLOOR + (((40 - FLOOR) * VIEW.inv) >> 16) - oy + (b.ceiling ? b.ceiling.h : 0);
        VIEW.rise = rise < minRise ? minRise : (rise > maxRise ? maxRise : rise);
        for (let x = 0; x < W; x++) {
          let sx = VIEW.center + (((x - 160) * VIEW.inv) >> 16);
          if (sx < 0) sx = 0; if (sx >= STAGE_W) sx = STAGE_W - 1;
          VIEW_COL[x] = sx;
        }
        VIEW_ROW.w = W;
        for (let y = 0; y < H; y++) {
          let sy = FLOOR - VIEW.rise + (((y - FLOOR) * VIEW.inv) >> 16) - oy;
          let surface = b.surface;
          if (sy < 0 && b.ceiling) { surface = b.ceiling; sy += surface.h; }
          if (sy < 0) sy = 0; if (sy >= surface.h) sy = surface.h - 1;
          const offset = sy * surface.w;
          for (let x = 0; x < W; x++) VIEW_ROW_DATA[x] = surface.data[offset + VIEW_COL[x]];
          gfx.layer(VIEW_ROW, 0, 0, 0, y, W, 1);
        }
        drawAmbience(id, camX, oy);
        VIEW.scale = scale; VIEW.inv = inv; VIEW.center = center; VIEW.rise = rise;
      }
      function drawFighter(f, camX, oy) {
        if (f.vanish > 0 || f.s === ST_BURIED) return;
        const spr = sprite(f);
        const sx = fighterScreenX(f, camX), sy = FLOOR - (f.y >> 8) + oy;
        const flash = f.flash > 0 && (f.flash & 1);
        sceneSprite(spr, sx, sy, f.face < 0, flash ? FLASH : REMAP[f.slot], flash ? null : (f.face < 0 ? LIGHT_L : LIGHT_R));
        if (enquiryHeld(f)) drawEnquiry(f, spr, sx, sy);
        if (trustPhase(f) === 1) drawTrust(f, sx, sy);
        if (armourPhase(f) === 1) drawArmour(f, sx, sy);
      }
      function armourPhase(f) {
        if ((FT.phase !== PH_FIGHT && FT.phase !== PH_FINISH) || f.hp <= 0 || f.s !== ST_ATTACK || !f.special || !f.special.armor) return 0;
        return f.armor > 0 ? 1 : 2;
      }
      function drawArmour(f, sx, sy) {
        // One riveted plate per remaining melee absorption, attached to the
        // leading shoulder. These are hit charges, not a timed guard window.
        const x = sx + f.face * (f.d.width + 9), y = sy - 90;
        for (let i = 0; i < f.armor; i++) {
          const py = y - i * 16;
          wgVline(x - 4, py - 4, 9, FXC.gold); wgVline(x + 4, py - 4, 9, FXC.gold);
          wgHline(x - 2, py - 6, 5, FXC.gold); wgHline(x - 2, py + 6, 5, FXC.gold);
          for (let side = -1; side <= 1; side += 2) {
            wgPixel(x + side * 3, py - 5, FXC.gold); wgPixel(x + side * 3, py + 5, FXC.gold);
          }
          wgVline(x, py - 3, 7, FXC.sparkHot); wgPixel(x, py - 4, FXC.spark); wgPixel(x, py + 4, FXC.spark);
        }
      }
      function trustPhase(f) {
        if (FT.phase !== PH_FIGHT || f.hp <= 0 || f.s !== ST_ATTACK || !f.special || f.special.kind !== SK_COUNTER || f.hitDone) return 0;
        return f.counter > 0 ? 1 : 2;
      }
      function drawTrust(f, sx, sy) {
        const x = sx + f.face * (f.d.width + 7), y = sy - 84;
        if (f.id === "redacted") {
          wgVline(x - 8, y - 24, 49, FXC.paperLine); wgVline(x + 8, y - 24, 49, FXC.paperLine);
          wgHline(x - 8, y - 24, 17, FXC.paper); wgHline(x - 8, y + 24, 17, FXC.paper);
          for (let i = 0; i < cdiv(f.counter + 5, 6); i++) {
            wgRect(x - 5, y - 14 + i * 12, 11, 4, FXC.paper);
            wgHline(x - 3, y - 12 + i * 12, 7, FXC.stamp);
          }
          return;
        }
        // A small curved ward follows the cloak. Its last mark is the last
        // real counter tick, including the transition into the recovery pose.
        for (let row = -32; row <= 32; row++) {
          const bend = 11 - cdiv(row * row * 11, 1024), px = x + f.face * bend;
          wgPixel(px, y + row, FXC.gold);
          if (row > -24 && row < 24) wgPixel(px - f.face * 3, y + row, FXC.stamp);
        }
        const marks = cdiv(f.counter + 5, 6);
        for (let i = 0; i < marks; i++) {
          const py = y - 15 + i * 10, px = x + f.face * 15;
          wgPixel(px, py - 2, FXC.spark); wgPixel(px, py + 2, FXC.spark);
          wgPixel(px - 2, py, FXC.spark); wgPixel(px + 2, py, FXC.spark);
        }
      }
      function enquiryHeld(f) { return f.freeze > 0 && f.hp > 0 && FT.phase === PH_FIGHT; }
      function enquiryBrackets(x, y, w, h, colour) {
        for (let side = 0; side < 2; side++) for (let end = 0; end < 2; end++) {
          const px = x + side * (w - 1), py = y + end * (h - 1);
          wgHline(px - side * 5, py, 6, colour);
          wgVline(px, py - end * 5, 6, colour);
        }
      }
      function drawEnquiry(f, spr, sx, sy) {
        const flip = f.face < 0, x = sx - (flip ? spr.w - 1 - spr.ax : spr.ax), y = sy - spr.ay;
        // Scan only opaque pixels. The move clock holds during pause/hit-stop.
        for (let band = 0; band < 2; band++) for (let r = 0; r < 3; r++) {
          const row = (f.st * 3 + band * (spr.h >> 1) + r) % spr.h;
          for (let col = 0; col < spr.w; col++) if (spr.data[row * spr.w + col] & 63) {
            wgPixel(x + (flip ? spr.w - 1 - col : col), y + row, r === 1 ? FXC.block : FXC.blockDeep);
          }
        }
        enquiryBrackets(x - 3, y + 3, spr.w + 6, spr.h - 6, FXC.block);
      }
      function drawShadow(f, camX, oy) {
        if (f.vanish > 0 || f.s === ST_BURIED) return;
        const h = f.y >> 8, sc = h > 60 ? 1 : (h > 25 ? 2 : 3), sx = fighterScreenX(f, camX);
        for (let r = 0; r < 4; r++) {
          const w = (SHADOW[r + 2] * sc) >> 1;
          wgHline(sx - w, FLOOR - 1 + r + oy - 1, w * 2, FXC.shadow);
        }
      }
      // Charge cues use the move clock, so they freeze with the fighter and
      // disappear immediately on release or interruption. They consume no RNG.
      function drawBossCharge(f, camX, oy) {
        if (!f.d.boss || f.s !== ST_ATTACK || !f.special || f.si !== 0 || f.seq[2] || f.vanish) return;
        const sp = f.special, p = cdiv((f.sk + 1) * 16, f.seq[1]), face = f.face;
        let x = (f.x >> 8) - camX, y = FLOOR - (f.y >> 8) + oy;
        if (f.id === "redacted") {
          if (sp.kind === SK_PROJECTILE) {
            x += face * sp.chargeX; y -= sp.spawnY;
            wgFrame(x - 8, y - 11, 17, 22, FXC.paperLine);
            wgHline(x - 5, y - 5, 11, FXC.paper);
            wgHline(x - 5, y, 11, FXC.shadow);
            wgRect(x - 1, y + 5, 3, 3, p > 10 ? FXC.sparkRed : FXC.stamp);
          }
          return;
        }
        const col = f.id === "vat" ? FXC.gold : FXC.neon;
        if (sp.kind === SK_RUSH) {
          x += face * (f.d.width + 3); y -= 5;
          for (let j = 0; j < 3; j++) for (let r = 0; r < 4; r++) {
            const c = p > j * 5 ? FXC.sparkHot : FXC.dustLo;
            wgRect(x + face * (j * 9 + 3 - r), y - r, 1, 1, c);
            wgRect(x + face * (j * 9 + 3 - r), y + r, 1, 1, c);
          }
        } else if (sp.kind === SK_CGRAB) {
          x += face * 35; y -= 92;
          const r = 17 - (p >> 1);
          wgVline(x - r, y - 6, 13, col); wgVline(x + r, y - 6, 13, col);
          wgHline(x - r, y - 6, 5, col); wgHline(x - r, y + 6, 5, col);
          wgHline(x + r - 4, y - 6, 5, col); wgHline(x + r - 4, y + 6, 5, col);
        } else if (sp.kind === SK_PROJECTILE && sp.low) {
          x += face * sp.chargeX; y -= sp.spawnY;
          for (let j = 0; j < 3; j++) {
            const w = 4 + p + j * 5;
            wgHline(x - (w >> 1), y - 4 + j * 3, w, j === 1 ? col : FXC.neonLo);
          }
          wgRect(x - 1, y - 3, 3, 6, (f.sk & 2) ? col : FXC.white);
        } else if (sp.kind === SK_PROJECTILE) {
          x += face * sp.chargeX; y -= sp.spawnY;
          const r = 22 - p;
          for (let j = 0; j < 6; j++) {
            const a = (j * 43 + f.sk * 9) & 255;
            const px = x + ((con.fx.sin(a) * r) >> 8), py = y + ((con.fx.sin((a + 64) & 255) * r) >> 8);
            if (f.id === "vat") wgRect(px, py, 2, 2, col);
            else wgFrame(px - 1, py - 1, 3, 3, col);
          }
          const n = 2 + (p >> 2);
          wgHline(x - n, y, n * 2 + 1, FXC.white); wgVline(x, y - n, n * 2 + 1, col);
        } else if (sp.kind === SK_TELEPORT) {
          y -= 86;
          const r = 23 - p;
          wgVline(x - r, y - 14, 29, col); wgVline(x + r, y - 14, 29, col);
          wgHline(x - r, y - 14, 6, col); wgHline(x + r - 5, y + 14, 6, col);
          wgHline(x - 4, y - r, 9, FXC.block); wgHline(x - 4, y + r, 9, FXC.block);
        }
      }
      /* Boss specials select their own four-frame loop. Other fighters keep the
         projectile painted with their poses, in the same owner palette. */
      const SHOT_F = [FI.shot1, FI.shot2, FI.shot3, FI.shot4];
      function drawShot(s, camX, oy) {
        const x = (s.x >> 8) - camX, y = FLOOR - s.y + oy, ph = (s.t >> 2) & 1;
        const own = fbank(P[s.o]), k = s.mv.shotArt, art = own && own.shots && k >= 0 && k < own.shots.length ? own.shots[k] : null;
        const spr = art ? art.flight[(s.t >> 2) & 3] : (own ? own.frames[SHOT_F[(s.t >> 2) & 3]] : null);
        if (spr && spr.w > 1) { sceneSprite(spr, x, y, s.vx < 0, REMAP[s.o]); return; }
        switch (s.shot) {
          case 0: /* #REF!: an error cell */
            wgRect(x - 10, y - 6, 20, 12, FXC.neonLo); wgFrame(x - 10, y - 6, 20, 12, FXC.neon);
            wgText("!", x - 2, y - 3, ph ? FXC.white : FXC.spark, 1);
            break;
          case 1: wgRect(x - 14, y - 2, 28, 4, FXC.block); wgRect(x - 8, y - 4, 16, 8, ph ? FXC.white : FXC.blockDeep); break;
          case 2: for (let i = 0; i < 3; i++) wgRect(x - 9 + i * 6, y - 4 - ((ph + i) & 1) * 3, 4, 6 + ((ph + i) & 1) * 3, FXC.sparkHot); break;
          case 3: wgRect(x - 7, y - 4, 14, 8, s.decoy ? FXC.dustLo : FXC.paper); wgRect(x - 5, y - 2, 10, 4, FXC.dust); break;
          case 4: if (ph) { wgRect(x - 9, y - 2, 18, 4, FXC.paper); } else { wgRect(x - 2, y - 9, 4, 18, FXC.paper); } break;
          case 5: wgRect(x - 7, y - 7, 14, 14, FXC.gold); wgRect(x - 5, y - 5, 10, 10, FXC.paper); wgVline(x, y - 4, 4, FXC.shadow); wgHline(x, y, 4, FXC.shadow); break;
          case 7:
            wgRect(x - 9, y - 6, 18, 12, FXC.paperLine); wgRect(x - 8, y - 5, 16, 10, FXC.paper);
            wgHline(x - 5, y - 2, 10, FXC.shadow); wgRect(x + (ph ? 3 : 2), y + 1, 3, 3, FXC.stamp);
            break;
          default: for (let i = 0; i < 4; i++) wgRect(x - 12 + i * 6, y - 3 + ((s.t + i) & 3), 4, 4, i & 1 ? FXC.neon : FXC.neonLo); break;
        }
      }
      // Real contacts show their weight on the frozen impact tick. Projectile
      // clashes keep the original neutral burst; all effects use the fight clock.
      const SPARK = A.effects && A.effects.spark && A.effects.spark.length === 5 ? A.effects.spark : null;
      const SPARK_HIT = [0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4], SPARK_BLOCK = [0, 0, 1, 1, 1, 3, 3, 4, 4, 4, 4];
      const CONTACT_HIT = [1, 1, 1, 3, 3, 3, 4, 4, 4, 4, 4], CONTACT_HEAVY = [2, 2, 2, 2, 3, 3, 4, 4, 4, 4, 4];
      const BLOCKED = new Uint8Array(256);
      for (let i = 0; i < 256; i++) BLOCKED[i] = i;
      BLOCKED[FXC.spark] = FXC.block; BLOCKED[FXC.gold] = FXC.block; BLOCKED[FXC.sparkHot] = FXC.blockDeep; BLOCKED[FXC.sparkRed] = FXC.blockDeep;
      function drawContact(e, x, y) {
        const t = e.t, face = e.face;
        if (!face) return;
        if (e.k === 1 && t < 5) {
          const radius = 12 + t * 2, colour = t < 2 ? FXC.block : FXC.blockDeep;
          for (let row = -18; row <= 18; row++) {
            const bend = cdiv((324 - row * row) * radius, 324), px = x + face * bend;
            wgHline(px - (face < 0 ? 1 : 0), y + row, 2, colour);
          }
        } else if (e.k === 0 && e.strong && t < 9) {
          const colour = t < 3 ? FXC.spark : (t < 6 ? FXC.sparkHot : FXC.sparkRed), length = t < 4 ? 5 : 3;
          for (let i = 0; i < 4; i++) {
            const row = i < 2 ? i - 2 : i - 1, px = x + face * (12 + t * 3 + (i & 1) * 4);
            const py = y + row * (3 + t) + ((t * t) >> 3);
            wgHline(px - (face < 0 ? length - 1 : 0), py, length, colour);
          }
        }
      }
      function drawFx(e, camX, oy) {
        const x = e.x - camX, y = e.y + oy, t = e.t;
        if (e.k === 9) {
          const col = t < 4 ? UI.white : UI.mint;
          for (let side = -1; side <= 1; side += 2) {
            const px = x + side * (4 + t * 2);
            wgVline(px, y - 6, 13, col);
            wgHline(side < 0 ? px : px - 4, y - 7, 5, col); wgHline(side < 0 ? px : px - 4, y + 7, 5, col);
            wgHline(px + side * 5 - 1, y - t, 3, col);
          }
          return;
        }
        if (e.k === 8) {
          const radius = 5 + t * (e.broken ? 3 : 2), col = t < 3 ? FXC.spark : (t < 7 ? FXC.gold : FXC.sparkRed);
          for (let i = 0; i < 8; i++) {
            const angle = i * 32 + 16, px = x + ((con.fx.sin(angle) * radius) >> 8) + e.face * t, py = y + ((con.fx.sin((angle + 64) & 255) * radius) >> 8) + (t * t >> 4);
            wgHline(px - 1, py, 3, col); wgPixel(px, py - 1, col);
          }
          if (t < 7) for (let side = -1; side <= 1; side += 2) {
            const split = e.broken ? t + 2 : 0, px = x + side * (5 + split);
            wgVline(px, y - 5, 11, col);
            wgHline(side < 0 ? px : px - 3, y - 7, 4, col);
            wgHline(side < 0 ? px : px - 3, y + 7, 4, col);
          }
          return;
        }
        if (e.k === 7) {
          const spread = e.arrival ? 14 - t : t, bright = t < 8;
          if (e.style === 0) {
            // The ledger breaks into cells, then folds back around its owner.
            for (let i = 0; i < 12; i++) {
              const px = x + (i % 3 - 1) * (9 + spread * 2), py = y - e.h + 12 + cdiv(i, 3) * 25 - spread;
              wgRect(px - 3, py, 6, 4, bright ? FXC.paper : FXC.paperLine);
              wgHline(px - 2, py + 2, 4, FXC.gold);
            }
          } else if (e.style === 1) {
            const radius = 10 + spread * 2;
            for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 24; i++) {
              const angle = cdiv(i * 256, 24), px = x + ((con.fx.sin(angle) * radius) >> 8), py = y - 3 - ring * 20 + ((con.fx.sin((angle + 64) & 255) * (4 + (spread >> 2))) >> 8);
              wgHline(px, py, 2, bright ? FXC.block : FXC.blockDeep);
            }
            for (let i = 0; i < 6; i++) {
              const side = i & 1 ? 1 : -1, px = x + side * (8 + spread + i * 2), py = y - 12 - i * 14 - spread * 2;
              wgFrame(px - 1, py - 1, 3, 3, bright ? FXC.block : FXC.blockDeep);
            }
          } else if (e.style === 2) {
            for (let i = 0; i < 6; i++) {
              const side = i & 1 ? 1 : -1, px = x + side * (8 + spread * 2 + i * 2), py = y - 22 - i * 16 - spread, wing = (t + i) & 2 ? 2 : -2;
              wgRect(px - 1, py - 1, 3, 3, FXC.stamp);
              wgHline(px - 5, py + wing, 4, bright ? FXC.gold : FXC.stamp);
              wgHline(px + 2, py + wing, 4, bright ? FXC.gold : FXC.stamp);
            }
          } else if (e.style === 4) {
            for (let i = 0; i < 6; i++) {
              const side = i & 1 ? 1 : -1, px = x + side * spread * 2, py = y - e.h + 10 + i * 19;
              wgRect(px - 14, py, 28, 5, bright ? FXC.paper : FXC.paperLine);
              wgHline(px - 11, py + 2, 22, FXC.shadow);
              wgPixel(px + 12, py + 4, FXC.stamp);
            }
          } else {
            for (let i = 0; i < 5; i++) {
              const px = x + (i - 2) * (7 + spread), py = y - e.h + 10 + ((i * 23 + spread * 5) % (e.h - 20));
              wgRect(px, py, 2, 8, bright ? FXC.neon : FXC.neonLo);
              wgHline(px - 3, py + 3, 8, bright ? FXC.block : FXC.neonLo);
            }
            wgFrame(x - 16 - spread, y - 7, 33 + spread * 2, 5, bright ? FXC.neon : FXC.neonLo);
          }
          return;
        }
        if (e.k === 6) {
          const radius = 8 + t * 3, colour = t < 3 ? FXC.spark : (t < 7 ? FXC.gold : FXC.stamp);
          for (let i = 0; i < 8; i++) {
            const angle = i * 32 + 16, dx = (con.fx.sin(angle) * radius) >> 8, dy = (con.fx.sin((angle + 64) & 255) * radius) >> 8;
            wgPixel(x + dx, y + dy - 2, colour); wgPixel(x + dx, y + dy + 2, colour);
            wgPixel(x + dx - 2, y + dy, colour); wgPixel(x + dx + 2, y + dy, colour);
          }
          const tail = x - e.face * (radius >> 1);
          wgHline(e.face > 0 ? tail : tail - 7, y, 8, colour);
          return;
        }
        if (e.k === 5) {
          enquiryBrackets(x - t, y - (t >> 1), e.w + t * 2, e.h + (t >> 1) * 2, t < 4 ? FXC.block : FXC.blockDeep);
          return;
        }
        if (e.k === 4) {
          const spread = (e.w >> 1) + t * (e.heavy || e.style === 1 || e.style === 3 ? 2 : 1);
          if (e.style === 2) {
            // Two boot contacts discharge outwards, then lose their bright edge.
            const c = t < 4 ? FXC.neon : FXC.neonLo, len = t < 8 ? 8 - (t >> 1) : 2;
            for (let side = -1; side <= 1; side += 2) {
              const px = x + side * spread;
              wgHline(side < 0 ? px - len + 1 : px, y, len, c);
              if (t < 7) wgVline(px, y - 2, 2, c);
              if (t < 10) wgPixel(x + side * (spread - 4), y - 3 - (t >> 2), FXC.neonLo);
            }
          } else {
            const count = e.heavy || e.style === 1 || e.style === 3 ? 3 : 2;
            for (let side = -1; side <= 1; side += 2) for (let i = 0; i < count; i++) {
              const size = t < 5 ? 3 : (t < 10 ? 2 : 1), reach = spread + i * 5;
              const lift = ((t * (14 - t)) >> 4) + i;
              wgRect(side < 0 ? x - reach - size + 1 : x + reach, y - lift - size, size, size, t < 5 ? FXC.dust : FXC.dustLo);
            }
            if (e.style === 1 && t < 5) wgHline(x - spread, y, spread * 2 + 1, FXC.dustLo);
            if (e.style === 3 && t < 4) {
              const heel = (e.w >> 1) - 2;
              wgHline(x - heel - 3, y, 7, FXC.dustLo);
              wgHline(x + heel - 3, y, 7, FXC.dustLo);
            }
          }
          return;
        }
        if (e.k === 3) {
          const art = fbank(P[e.o]).shots[e.art], k = t < 3 ? 0 : (t < 5 ? 1 : (t < 8 ? 2 : 3));
          sceneSprite(art.burst[k], x, y, e.face < 0, REMAP[e.o]);
          return;
        }
        if (SPARK && e.k < 2) {
          const k = t > 10 ? 10 : t;
          drawContact(e, x, y);
          if (e.k === 0) sceneSprite(SPARK[(e.face ? (e.strong ? CONTACT_HEAVY : CONTACT_HIT) : SPARK_HIT)[k]], x, y, e.face < 0, null);
          else sceneSprite(SPARK[SPARK_BLOCK[k]], x, y, e.face < 0, BLOCKED);
          return;
        }
        if (e.k === 0) {
          const r = 3 + t * 2, c = t < 3 ? FXC.white : (t < 6 ? FXC.spark : FXC.sparkHot);
          wgHline(x - r, y, r * 2 + 1, c); wgVline(x, y - r, r * 2 + 1, c);
          if (t > 1) { for (let i = 1; i < r; i += 2) { wgPixel(x - i, y - i, c); wgPixel(x + i, y - i, c); wgPixel(x - i, y + i, c); wgPixel(x + i, y + i, c); } }
        } else if (e.k === 1) {
          const r = 2 + t;
          wgFrame(x - r, y - r, r * 2 + 1, r * 2 + 1, t < 4 ? FXC.white : FXC.block);
        } else {
          for (let i = 0; i < 4; i++) wgRect(x - 14 + i * 8 - t, y - 2 - (t >> 1), 3, 2, FXC.dust);
        }
      }
      function drawArenaFinale(camX, front) {
        const t = FT.pt, l = P[1 - FT.winner], prop = BANK["stage:" + S.stage].arena;
        let left = prop.back.ax, right = prop.back.w - prop.back.ax - 1;
        const poses = [FI.dizzy1, FI.dizzy2, FI.knockback, FI.fall];
        for (let i = 0; i < poses.length; i++) {
          const fr = fbank(l).frames[poses[i]], a = l.face < 0 ? fr.w - fr.ax - 1 : fr.ax, b = fr.w - a - 1;
          if (a > left) left = a; if (b > right) right = b;
        }
        let x = (l.x >> 8) - camX;
        if (x < 8 + left) x = 8 + left; if (x > 312 - right) x = 312 - right;
        const base = 216, lip = base - prop.front.ay;
        if (!front) {
          if (t >= 18) gfx.blit(prop.back, x, base, false, null);
          if (t < 84) {
            const age = t - 18, fr = fbank(l).frames[t < 18 ? (t < 14 ? FI.dizzy1 : FI.dizzy2) : (age < 18 ? FI.knockback : FI.fall)];
            let sy = FLOOR;
            if (t >= 18 && t < 50) sy -= (age * (32 - age) * 70) >> 8;
            else if (t >= 50) sy += (t - 50) * 6;
            if (sy - fr.ay < 48) sy = 48 + fr.ay;
            const top = sy - fr.ay, w = P[FT.winner];
            const origin = (w.x >> 8) - camX + w.face * (w.d.width + l.d.width + 4);
            const victimX = t < 18 ? origin : (t < 50 ? origin + (((x - origin) * (t - 18)) >> 5) : x);
            let h = fr.h;
            if (t >= 50 && top + h > lip) h = lip - top;
            if (h > 0) {
              const cut = { w: fr.w, h: h, ax: fr.ax, ay: fr.ay, data: fr.data };
              gfx.blit(cut, victimX, sy, l.face < 0, REMAP[l.slot]);
              gfx.shade(cut, victimX, sy, l.face < 0, l.face < 0 ? LIGHT_L : LIGHT_R);
            }
          }
          return;
        }
        if (t >= 18) gfx.blit(prop.front, x, base, false, null);
        if (t < 60) return;
        const age = t - 60;
        for (let i = 0; i < 24; i++) {
          const life = age - i * 2;
          if (life < 0 || life > 72) continue;
          const dx = ((i * 23) % 85) - 42, px = x + dx + ((dx * life) >> 7);
          const py = 217 - ((life * (72 - life)) >> 5);
          if (FT.finFx === 6) finalePaper(px, py, 3 + (i & 3), 5 + (i & 3));
          else {
            const r = 2 + (i & 3);
            gfx.frame(px - r, py - r, r * 2, r * 2, i & 1 ? FXC.neon : FXC.gold);
            gfx.rect(px - 1, py - r + 1, 2, 2, FXC.spark);
          }
        }
        if (FT.finFx === 7 && age < 110) finaleRing(x, 218, 46, 5, FXC.neonLo, t * 3);
      }
      function drawFinale(camX) {
        const t = FT.pt, l = P[1 - FT.winner], x = (l.x >> 8) - camX;
        const impact = t >= 72, settle = t > 88 ? 0 : ((88 - t) & 3);
        const prop = fbank(P[FT.winner]).finale, base = 222 + (impact ? settle : 0);
        switch (FT.finFx) {
          case 0: { // Excel: every loose return goes into one final filing cabinet.
            for (let i = 0; i < 18; i++) {
              const age = (t + i * 11) % 100, angle = (i * 43 + t * 3) & 255;
              if (!impact || age < 24) {
                const px = x + ((con.fx.sin(angle) * (impact ? 46 : 62)) >> 8);
                const py = 55 + age + ((i * 13) % 45);
                finalePaper(px, py, 10, 8);
              }
            }
            if (t >= 48) gfx.blit(prop, x, base + (impact ? 0 : (72 - t) * 5), false, null);
            if (impact) gfx.textC("FILED", x, base - prop.ay + 56, FXC.stamp, 1);
            break;
          }
          case 1: { // Audit: scan the evidence, then seal the completed assessment.
            if (!impact) {
              const scan = 95 + ((t * 3) % 118);
              gfx.hline(x - 48, scan, 96, FXC.stamp); gfx.hline(x - 48, scan + 1, 96, FXC.sparkRed);
              for (let i = 0; i < 4; i++) {
                const px = x + (i & 1 ? 42 : -52), py = 108 + (i >> 1) * 65;
                gfx.frame(px, py, 10, 14, FXC.stamp); gfx.rect(px + 3, py + 4, 4, 4, FXC.sparkRed);
              }
            }
            if (t >= 36) {
              const y = impact ? base : 42 + (t - 36) * 5;
              gfx.blit(prop, x, y, false, null);
              if (impact) { gfx.textC("AUDITED", x, y - prop.ay + 59, FXC.stamp, 1); gfx.textC("NO EXCEPTIONS", x, y - prop.ay + 91, FXC.shadow, 1); }
            }
            break;
          }
          case 2: { // Bailiff: a mechanical clamp closes around the seized property.
            const open = impact ? 43 : 43 + ((72 - t) >> 1);
            if (impact) {
              gfx.blit(prop, x, base, false, null);
              gfx.textC("SEIZED", x, base - prop.ay + 82, FXC.stamp, 1);
              break;
            }
            for (let side = -1; side <= 1; side += 2) {
              const px = x + side * open - 9;
              gfx.rect(px, 116, 18, 104, FXC.shadow); gfx.frame(px, 116, 18, 104, FXC.dust);
              for (let j = 0; j < 6; j++) gfx.rect(px + 3, 122 + j * 16, 12, 7, j & 1 ? FXC.gold : FXC.dustLo);
              gfx.rect(side < 0 ? px + 12 : px - 8, 117, 14, 10, FXC.dust);
              gfx.rect(side < 0 ? px + 12 : px - 8, 208, 14, 10, FXC.dust);
            }
            break;
          }
          case 3: { // Shell: the register and its subject disappear offshore.
            const radius = impact ? 58 - ((t - 72) >> 2) : 22 + (t >> 1), r = radius < 24 ? 24 : radius;
            for (let j = 0; j < 4; j++) finaleRing(x, 210 - j * 3, r + j * 3, 9 + j * 2, j & 1 ? FXC.block : FXC.neonLo, t + j * 12);
            for (let i = 0; i < 16; i++) {
              const angle = (i * 16 + t * 3) & 255;
              const px = x + ((con.fx.sin(angle) * 51) >> 8), py = 149 + ((con.fx.sin((angle + 64) & 255) * 52) >> 8);
              if (!impact || t < 106) finalePaper(px, py, 7, 5);
            }
            if (impact) {
              const lift = t < 100 ? 100 - t : 0;
              const y = base + lift;
              gfx.blit(prop, x, y, false, null);
              gfx.textC("STRUCK", x, y - prop.ay + 55, FXC.stamp, 1);
              gfx.textC("OFF", x, y - prop.ay + 66, FXC.stamp, 1);
            }
            break;
          }
          case 4: { // Hodl: the last green candle becomes a terminal red crash.
            if (t < 24) break;
            const y = base + (impact ? 0 : (72 - t) * 2), left = x - 33, top = y - prop.ay + 27;
            gfx.blit(prop, x, y, false, null);
            for (let i = 1; i < 4; i++) gfx.hline(left, top + i * 11, 66, UI.dark);
            for (let i = 1; i < 5; i++) gfx.vline(left + i * 13, top, 43, UI.dark);
            for (let i = 0; i < 8; i++) {
              if (t < i * 6) continue;
              const high = 5 + i * 4, px = left + 3 + i * 8, bottom = top + 43;
              const h = impact ? 2 + (7 - i) : high;
              gfx.vline(px + 1, bottom - h - 3, h + 4, impact ? FXC.stamp : FXC.neon);
              gfx.rect(px, bottom - h, 3, h, impact ? FXC.stamp : FXC.neonLo);
            }
            if (impact) {
              gfx.rect(x - 12, top + 2, 24, 27, FXC.shadow); gfx.textC("0", x, top + 5, FXC.sparkRed, 3);
              for (let i = 0; i < 16; i++) {
                const age = t - 72 + i * 3;
                if (age < 90) { const px = x - 58 + (i * 23) % 116, py = 86 + ((age * age) >> 5); gfx.rect(px, py, 4, 5, i & 1 ? FXC.gold : FXC.sparkHot); }
              }
            }
            break;
          }
          case 5: { // Non-Dom: the estate closes its doors and revokes the trust.
            const y = 101;
            if (!impact) {
              for (let i = 0; i < 7; i++) gfx.hline(x - 39 + i * 4, y - i * 5, 78 - i * 8, FXC.gold);
              gfx.rect(x - 43, y, 5, 121, FXC.dustLo); gfx.rect(x + 38, y, 5, 121, FXC.dustLo);
              const w = (t * 139) >> 8;
              gfx.rect(x - 38, y, w, 120, FXC.shadow); gfx.frame(x - 38, y, w, 120, FXC.gold);
              gfx.rect(x + 38 - w, y, w, 120, FXC.shadow); gfx.frame(x + 38 - w, y, w, 120, FXC.gold);
            }
            if (impact) {
              gfx.blit(prop, x, base, false, null);
              gfx.textC("TRUST", x, base - prop.ay + 52, FXC.shadow, 1); gfx.textC("REVOKED", x, base - prop.ay + 62, FXC.stamp, 1);
              for (let i = 0; i < 6; i++) {
                const age = t - 72 + i * 5, px = x + ((i & 1 ? 1 : -1) * age >> 1), py = 108 - ((age + i * 9) >> 2);
                if (age < 110) { const wing = (t + i * 3) & 8 ? 2 : -2; gfx.rect(px - 1, py, 3, 4, FXC.dustLo); gfx.hline(px - 6, py + wing, 5, FXC.dustLo); gfx.hline(px + 2, py + wing, 5, FXC.dustLo); }
              }
            }
            break;
          }
          default: break;
        }
      }
      function finalePaper(x, y, w, h) {
        const left = x - (w >> 1);
        gfx.rect(left, y, w, h, FXC.paper); gfx.frame(left, y, w, h, FXC.paperLine);
        if (w < 20) { gfx.hline(left + 2, y + 3, w - 4, FXC.paperLine); return; }
        for (let row = 8; row < h - 5; row += 11) gfx.hline(left + 7, y + row, w - 14, FXC.paperLine);
      }
      function finaleRing(x, y, rx, ry, colour, phase) {
        for (let i = 0; i < 64; i++) {
          const a = (i * 4 + phase) & 255;
          gfx.rect(x + ((con.fx.sin(a) * rx) >> 8), y + ((con.fx.sin((a + 64) & 255) * ry) >> 8), 2, 1, colour);
        }
      }
      function drawFinaleTitles() {
        const f = P[FT.winner], lore = A.story.fighters[f.id], settlement = FT.finFx >= 8 ? f.d.settlement : null, arena = FT.finFx >= 6 && FT.finFx < 8 ? stageById(S.stage).finisher : null;
        const setup = ["ONE LAST RETURN.", "THE EVIDENCE IS COMPLETE.", "THIS PROPERTY HAS BEEN SEIZED.", "NO FORWARDING ADDRESS.", "PAST PERFORMANCE GUARANTEES NOTHING.", "YOUR NAME IS NO LONGER ON THE DEED."];
        gfx.rect(0, 0, W, 41, UI.ink); gfx.hline(8, 40, 304, UI.gold);
        gfx.textC(settlement ? "SETTLEMENT" : (arena ? "ARENA DEMAND" : "FINAL NOTICE"), 160, 6, settlement ? UI.mint : UI.grey, 1);
        const impact = FT.pt >= (arena ? 84 : 72);
        gfx.textC(FT.finName, 160, 20, impact ? UI.gold : UI.white, 2);
        if (settlement) {
          gfx.rect(0, 41, W, 20, UI.ink);
          gfx.textC(impact ? settlement.victory : settlement.setup, 160, 48, UI.grey, 1);
        } else footer(arena ? (impact ? arena.victory : arena.setup) : (impact ? lore.victory : setup[FT.finFx]));
      }
      function drawSettlement(camX) {
        if (FT.pt < 72) return;
        const f = P[FT.winner], x = (f.x >> 8) - camX + f.face * 40, age = FT.pt - 72;
        // Quiet motes mark the offer without covering either face or the prop.
        for (let i = 0; i < 8; i++) {
          const t = (age + i * 13) % 96;
          if (t < 64) gfx.pixel(x + ((con.fx.sin((i * 32 + age) & 255) * (18 + (t >> 2))) >> 8), 166 - (t >> 1), i & 1 ? UI.mint : UI.gold);
        }
      }
      function updateHealth(f) {
        // The gold bar is immediate; the red loss stays readable after a hit.
        // A follow-up restarts the hold, while replenishment clears old damage.
        if (f.hp > f.healthSeen) { f.shownHp = f.hp; f.healthHold = 0; }
        else if (f.hp < f.healthSeen) f.healthHold = 24;
        else if (f.healthHold > 0) f.healthHold--;
        else if (f.shownHp > f.hp) f.shownHp -= f.shownHp - f.hp > 8 ? 8 : f.shownHp - f.hp;
        else f.shownHp = f.hp;
        f.healthSeen = f.hp;
      }
      function bar(x, w, f, right) {
        gfx.rect(x - 1, 9, w + 2, 10, UI.ink);
        gfx.rect(x, 10, w, 8, UI.barBack);
        const sw = cdiv(f.shownHp * w, f.maxHp), cw = cdiv(f.hp * w, f.maxHp);
        if (right) { gfx.rect(x + w - sw, 10, sw, 8, UI.barDrain); gfx.rect(x + w - cw, 10, cw, 8, UI.barHp); gfx.rect(x + w - cw, 16, cw, 2, UI.barHpLo); }
        else { gfx.rect(x, 10, sw, 8, UI.barDrain); gfx.rect(x, 10, cw, 8, UI.barHp); gfx.rect(x, 16, cw, 2, UI.barHpLo); }
        if (sw > cw && f.healthHold > 18) gfx.vline(right ? x + w - sw : x + sw - 1, 10, 8, UI.white);
      }
      function cdiv(a, b) { return con.fx.div(a, b) >> 8; }
      function combatLabel(text, side, y, colour) {
        const width = text.length * 6 - 1, x = side ? 312 - width : 8;
        gfx.rect(x - 3, y - 2, width + 6, 11, UI.ink);
        gfx.text(text, x, y, colour, 1);
      }
      function drawHud() {
        const lab = S.kind === K_PRACTICE && (TRAIN.drill || TRAIN.display || TRAIN.guide >= 0 || TRAIN.pattern >= 0 || TRIAL.index >= 0);
        const airborne = P[0].y > 0 || P[1].y > 0;
        gfx.rect(0, 0, W, 40, UI.ink);
        gfx.hline(8, 39, 304, UI.dark);
        bar(8, 132, P[0], false); bar(180, 132, P[1], true);
        gfx.text(P[0].d.short, 8, 22, UI.white, 1);
        gfx.textR(P[1].d.short, 312, 22, UI.white, 1);
        for (let i = 0; i < 2; i++) {
          for (let k = 0; k < P[i].wins; k++) {
            const x = i ? 306 - k * 10 : 8 + k * 10;
            gfx.rect(x, 31, 7, 7, UI.ink); gfx.rect(x + 1, 32, 5, 5, UI.gold);
          }
          const f = P[i];
          if (!lab && f.comboT > 0 && f.comboShow > 1) {
            const s = f.comboShow + " HITS / " + f.comboDamage;
            combatLabel(s, i, airborne ? 200 : 44, UI.amber);
          }
          const grip = P[1 - i];
          if (f.s === ST_THROWN && grip.partner === f) {
            const open = grip.throwBreak > 0, y = lab ? 31 : (airborne ? 213 : 57);
            combatLabel(open ? (f.pad.ai ? "BREAK WINDOW" : "D: BREAK") : (grip.throwKind === 2 ? "COMMAND GRAB" : "GRAB LOCKED"), i, y, open ? UI.mint : UI.grey);
            if (open) gfx.hline(i ? 264 : 8, y + 8, cdiv(grip.throwBreak * 48, R.throwBreakTicks), UI.mint);
          } else if (enquiryHeld(f)) {
            combatLabel("ENQUIRY HOLD", i, lab ? 31 : (airborne ? 213 : 57), FXC.block);
          } else if (trustPhase(f)) {
            combatLabel(f.special.name + (trustPhase(f) === 1 ? " READY" : " RECOVERY"), i, lab ? 31 : (airborne ? 213 : 57), trustPhase(f) === 1 ? FXC.gold : UI.grey);
          } else if (armourPhase(f)) {
            combatLabel(armourPhase(f) === 1 ? "ARMOUR " + f.armor : "ARMOUR SPENT", i, lab ? 31 : (airborne ? 213 : 57), armourPhase(f) === 1 ? FXC.gold : UI.grey);
          } else if (f.impactT > 0) {
            combatLabel(f.impact, i, lab ? 31 : (airborne ? 213 : 57), UI.white);
          }
        }
        const days = daysLeft(FT.ticks, R.dayTicks);
        const ds = days < 10 ? "0" + days : "" + days;
        const pulse = S.kind !== K_PRACTICE && FT.phase === PH_FIGHT && FT.ticks > 0 && days <= 10 && (FT.ticks - 1) % R.dayTicks >= R.dayTicks - 6;
        if (pulse) gfx.frame(144, 3, 32, 34, UI.red);
        gfx.textC(S.kind === K_PRACTICE ? "--" : ds, 160, 8, UI.ink, 2);
        gfx.textC(S.kind === K_PRACTICE ? "--" : ds, 160, 7, pulse ? UI.white : (days <= 10 ? UI.red : UI.gold), 2);
        gfx.textC("DAYS", 160, 23, UI.grey, 1);
      }
      function roundCallVisible() {
        return FT.phase === PH_INTRO || (FT.phase === PH_FIGHT && FT.banner === "FIGHT!" && FT.bannerT > 0);
      }
      function drawRoundCall() {
        if (!roundCallVisible()) return;
        const ready = FT.phase === PH_INTRO && FT.pt >= 70, live = FT.phase === PH_FIGHT;
        const age = live ? 24 - FT.bannerT : (ready ? FT.pt - 70 : FT.pt);
        const spread = age < 10 ? ((10 - age) * (10 - age)) >> 2 : 0;
        const size = FT.banner.length > 10 ? 2 : 3, width = (FT.banner.length * 6 - 1) * size + 30;
        const left = 160 - (width >> 1) - spread, right = left + width + spread * 2 - 1;
        const colour = live ? UI.white : UI.gold;
        gfx.rect(left, 41, right - left + 1, 31, UI.ink);
        gfx.hline(left, 41, right - left + 1, UI.dark); gfx.hline(left, 71, right - left + 1, UI.dark);
        gfx.vline(left, 44, 24, colour); gfx.vline(right, 44, 24, colour);
        gfx.textC(FT.banner, 160, (ready ? 44 : 46) + (3 - size) * 3, colour, size);
        if (ready) for (let i = 0; i < 3; i++) gfx.rect(144 + i * 12, 68, 8, 2, FT.pt >= 70 + i * 10 ? UI.gold : UI.dark);
      }
      function drawBanner() {
        if (FT.bannerT <= 0 || !FT.banner) return;
        if (roundCallVisible()) return;
        if (S.kind === K_PRACTICE && TRAIN.drill && FT.phase === PH_FINISH) return;
        const finish = FT.phase === PH_FINISH, sub = finish ? (P[FT.winner].d.finisher ? "FINAL NOTICE" : "LAST STRIKE") : FT.banner2;
        const colour = FT.phase === PH_KO ? UI.white : UI.gold;
        let width = (FT.banner.length * 6 - 1) * 3 + 28;
        if (width < 140) width = 140;
        const spread = FT.pt < 8 ? (8 - FT.pt) * 2 : 0;
        width += spread * 2;
        const left = 160 - (width >> 1), right = left + width - 1, height = sub ? 38 : 31;
        // The plate stays below the HUD and above grounded faces. It draws
        // before the fighters, so airborne silhouettes and crowns stay whole.
        gfx.rect(left, 41, width, height, UI.ink);
        gfx.hline(left, 41, width, UI.dark); gfx.hline(left, 40 + height, width, UI.dark);
        gfx.vline(left, 44, height - 6, colour); gfx.vline(right, 44, height - 6, colour);
        gfx.textC(FT.banner, 160, 45, colour, 3);
        if (sub) gfx.textC(sub, 160, 70, sub === "CLEAN AUDIT" ? UI.mint : UI.white, 1);
        if (finish) {
          const remaining = R.dizzyTicks - FT.pt;
          gfx.hline(left + 1, 40 + height, cdiv((width - 2) * remaining, R.dizzyTicks), UI.gold);
        }
      }
      function drawStage(id, camX, oy) {
        const b = BANK["stage:" + id];
        if (b) {
          if (oy > 0 && b.ceiling) {
            const rows = oy > b.ceiling.h ? b.ceiling.h : oy, top = oy - rows;
            for (let y = 0; y < top; y++) gfx.layer(b.ceiling, camX, 0, 0, y, W, 1);
            gfx.layer(b.ceiling, camX, b.ceiling.h - rows, 0, top, W, rows);
          }
          gfx.layer(b.surface, camX, 0, 0, oy, W, H - oy);
          // Upward shake exposes at most two rows below the native arena.
          for (let y = H + oy; y < H; y++) gfx.layer(b.surface, camX, H - 1, 0, y, W, 1);
        }
        else gfx.clear(UI.dark);
        drawAmbience(id, camX, oy);
      }
      // A bounded cosmetic layer: no RNG calls and no particles in combat state.
      // Their world-space positions parallax against the camera. Every stage has
      // its own pace and direction; all effects stay behind the fighters.
      function drawAmbience(id, camX, oy) {
        const air = stageById(id).ambience;
        if (!air) return;
        const t = FT.ambienceT, c = UI[air.colour];
        for (let i = 0; i < air.count; i++) {
          let x = (i * 97 + 19 + ((t * ((i & 1) ? 1 : 2)) >> 4)) % STAGE_W - (camX >> 1);
          const life = (t + i * 31) % 180;
          let y = 0;
          if (air.kind === "data") {
            y = 34 + ((t + i * 13) % 150) + oy;
            x = (i * 31 + 23) % STAGE_W - camX;
            for (let j = 0; j < 4; j++) wgHline(x + (j & 1), y - j * 6, 2 + ((i + j) & 1), j ? UI.dark : c);
          } else if (air.kind === "bubbles") {
            y = 191 - life + oy;
            x += con.fx.sin((t + i * 29) & 255) >> 6;
            if (life < 150 && (i & 3) === 0) wgFrame(x, y, 3, 3, c);
            else if (life < 165) wgRect(x, y, 1, 1, c);
          } else if (air.kind === "snow") {
            y = 26 + life + oy;
            x += life >> 2;
            wgRect(x, y, 1 + (i & 1), 1, c);
          } else {
            y = 190 - life + oy;
            x += con.fx.sin((t + i * 19) & 255) >> 5;
            if (life < 145 && ((t + i * 7) & 31) < 24) wgRect(x, y, 1, air.kind === "embers" && (i & 1) ? 2 : 1, c);
          }
        }
      }
      // Stable pose bounds prevent zoom changes between animation frames.
      function fightViewRise() {
        if (FT.phase === PH_FINALE) return 0;
        // Keep a vanished fighter's height: it will reappear in a few ticks.
        return (P[0].y < P[1].y ? P[0].y : P[1].y) >> 8;
      }
      function fightViewScale() {
        if (FT.phase === PH_FINALE) return 256;
        let height = FLOOR - 44;
        const rise = fightViewRise();
        for (let i = 0; i < 2; i++) {
          const f = P[i];
          if (f.vanish || f.s === ST_BURIED) continue;
          let body = 0;
          for (let k = 0; k < VIEW_FRAMES.length; k++) if (fbank(f).frames[VIEW_FRAMES[k]].ay > body) body = fbank(f).frames[VIEW_FRAMES[k]].ay;
          const need = (f.y >> 8) + body - rise;
          if (need > height) height = need;
        }
        return cdiv((FLOOR - 44) * 256, height);
      }
      function drawClerk() {
        if (!CLERK.t || FT.phase !== PH_FIGHT) return;
        const t = 96 - CLERK.t, slide = t < 12 ? 72 - t * 6 : (t > 84 ? (t - 84) * 6 : 0);
        const x = CLERK.side ? 286 + slide : 34 - slide, frame = t < 16 ? 0 : (t < 36 ? 1 : 2);
        gfx.blit(A.effects.clerk[frame], x, 228, !!CLERK.side, null);
        if (t >= 36 && t <= 84) {
          gfx.rect(x - 33, 151, 66, 13, UI.ink);
          gfx.textC(A.story.clerk.caption, x, 154, UI.gold, 1);
        }
      }
      function drawFight() {
        prepareView();
        const sh = FT.shake > 0 ? ((FT.shake & 2) ? 2 : -2) : 0;
        const camX = FT.camX;
        VIEW.active = true;
        if (VIEW.scale < 256 || VIEW.rise) drawWideStage(S.stage, camX, sh); else drawStage(S.stage, camX, sh);
        VIEW.active = false;
        // Round calls sit behind moving fighters, keeping opening attacks clear.
        drawRoundCall();
        if (FT.phase !== PH_FINALE) drawBanner();
        if (FT.phase === PH_FINALE && FT.finFx >= 6 && FT.finFx < 8) drawArenaFinale(camX, false);
        drawClerk();
        VIEW.active = true;
        drawShadow(P[0], camX, sh); drawShadow(P[1], camX, sh);
        // A captive is held in front of the thrower, then passes behind on
        // release. Otherwise a giant's torso hides the entire lift.
        const first = P[0].s === ST_THROWN ? 1 : (P[1].s === ST_THROWN ? 0 : (P[0].s === ST_ATTACK || P[0].s === ST_THROW ? 1 : 0));
        drawFighter(P[first], camX, sh); drawFighter(P[1 - first], camX, sh);
        drawBossCharge(P[0], camX, sh); drawBossCharge(P[1], camX, sh);
        for (let i = 0; i < SHOTS.length; i++) drawShot(SHOTS[i], camX, sh);
        for (let i = 0; i < FXL.length; i++) drawFx(FXL[i], camX, sh);
        VIEW.active = false;
        if (FT.phase === PH_FINALE) { if (FT.finFx >= 8) drawSettlement(camX); else if (FT.finFx >= 6) drawArenaFinale(camX, true); else drawFinale(camX); }
        if (FT.phase === PH_FINALE) drawFinaleTitles();
        else drawHud();
        if (FT.phase === PH_INTRO) {
          if (P[0].wins === 1 && P[1].wins === 1) footer("NEXT ROUND DECIDES THE MATCH");
          else if (P[0].wins === 1 || P[1].wins === 1) footer(P[P[0].wins === 1 ? 0 : 1].d.short + " ON MATCH POINT");
          else footer("BEST OF THREE / FIRST TO TWO");
        }
        if (FT.phase === PH_FINISH && FT.winner === 0 && !P[0].pad.ai && P[0].d.playable && !(S.kind === K_PRACTICE && TRAIN.drill)) footer(stageById(S.stage).finisher && cdiv(FT.pt, 75) % 2 === 0 ? "ARENA DEMAND: DOWN DOWN B / CLOSE" : "SETTLEMENT: BACK DOWN FWD A / CLOSE");
        if (S.kind === K_PRACTICE && FT.phase !== PH_FINALE) drawTrainingHud(camX);
        if (FT.phase === PH_ROUNDOVER && FT.winner >= 0) {
          const lore = A.story.fighters[P[FT.winner].id];
          if (lore.victory) footer(FT.finFx >= 8 ? P[FT.winner].d.settlement.victory : lore.victory);
        }
        if (S.kind === K_DEMO) {
          const y = FT.phase === PH_INTRO || FT.phase === PH_ROUNDOVER || FT.phase === PH_FINALE ? 218 : 229;
          gfx.rect(0, y, W, H - y, UI.ink);
          gfx.textC("CPU DEMO / A OR START TO PLAY", 160, y === 218 ? 227 : 231, UI.gold, 1);
        }
        if (S.over) drawOverlay(camX);
        if (S.paused) {
          if (S.kind === K_PRACTICE && S.dossier === 2) drawTrainingMenu();
          else drawDossier(P[S.pauseRival ? 1 : 0].d, S.dossier < 0 ? 1 : S.dossier, true);
        }
      }
      function timingPanelY(slot, camX) {
        const left = slot ? 177 : 5, right = left + 134;
        const oy = FT.shake > 0 ? ((FT.shake & 2) ? 2 : -2) : 0;
        let above = 0, below = 0;
        for (let i = 0; i < 2; i++) {
          const f = P[i];
          if (f.vanish > 0 || f.s === ST_BURIED) continue;
          const spr = sprite(f), ax = f.face < 0 ? spr.w - 1 - spr.ax : spr.ax;
          const sx = fighterScreenX(f, camX) - ax, sy = FLOOR - (f.y >> 8) + oy - spr.ay;
          const x = viewX(sx), y = viewY(sy), w = viewX(sx + spr.w) - x, h = viewY(sy + spr.h) - y;
          const x0 = x > left ? x : left, x1 = x + w < right ? x + w : right;
          if (x1 <= x0) continue;
          const top0 = y > 42 ? y : 42, top1 = y + h < 73 ? y + h : 73;
          const low0 = y > 198 ? y : 198, low1 = y + h < 229 ? y + h : 229;
          if (top1 > top0) above += (x1 - x0) * (top1 - top0);
          if (low1 > low0) below += (x1 - x0) * (low1 - low0);
        }
        return below < above ? 200 : 44;
      }
      function drawTimingHud(camX) {
        for (let slot = 0; slot < 2; slot++) {
          const f = P[slot], info = timingState(f), x = slot ? 180 : 8, y = timingPanelY(slot, camX);
          const line = info.label + (info.left > 0 ? " " + info.left + "F" : "");
          const move = f.mv ? f.mv.name + (f.mv.chain && f.si >= 1 ? " / A:CHAIN" : "") :
            (f.s === ST_THROW ? (f.throwKind === 2 ? "COMMAND GRAB" : "THROW") : (info.kind === 1 ? (f.s === ST_AIR ? "AIR ATTACK READY" : "MOVE OR ATTACK") : "WAIT FOR CONTROL"));
          combatLabel(line, slot, y, TIMING_COLOURS[info.kind]);
          combatLabel(move, slot, y + 13, UI.white);
          gfx.rect(x - 2, y + 22, 132, 7, UI.ink);
          const history = slot ? TRAIN.time1 : TRAIN.time0;
          for (let i = 0; i < 64; i++) {
            const ago = 64 - i, index = (TRAIN.timeHead - ago + 64) & 63;
            const kind = ago <= TRAIN.timeCount ? history[index] : 0;
            gfx.rect(x + i * 2, y + 23, 1, 4, TIMING_COLOURS[kind]);
          }
          gfx.vline(x + 127, y + 22, 6, UI.white);
        }
      }
      function drawTrialHud(camX) {
        const lesson = A.trials[TRIAL.index], high = P[0].y >= P[1].y ? P[0] : P[1];
        const airborne = high.y > 0, side = airborne && ((high.x >> 8) - camX) > 160 ? 1 : 0;
        const done = TRIAL.step === lesson.steps.length, failures = ["", "COMBO DROPPED", "WRONG MOVE", "BLOCKED", "INTERRUPTED"];
        const title = done ? "COMPLETE / " + TRIAL.count : (TRIAL.fail ? failures[TRIAL.fail] : lesson.name + " / " + TRIAL.step + " OF " + lesson.steps.length);
        let hint = done ? "SELECT RETRY. KEEP THE HITS CONNECTED." : lesson.hints[TRIAL.step];
        const apart = (P[0].x > P[1].x ? P[0].x - P[1].x : P[1].x - P[0].x) >> 8;
        if (!done && !TRIAL.step && apart > P[0].d.width + P[1].d.width + 18) hint = "STEP CLOSER, THEN " + lesson.command;
        combatLabel(title, side, airborne ? 200 : 44, done ? UI.mint : (TRIAL.fail ? UI.amber : UI.gold));
        combatLabel(hint, side, airborne ? 213 : 57, UI.white);
      }
      function drawTrialSteps() {
        const lesson = A.trials[TRIAL.index];
        let x = 8;
        const label = TRIAL.fail ? "RETRY: " : "TRIAL: "; gfx.text(label, x, 232, TRIAL.fail ? UI.amber : UI.grey, 1); x += label.length * 6;
        for (let i = 0; i < lesson.labels.length; i++) {
          if (i) { gfx.text(" / ", x, 232, UI.grey, 1); x += 18; }
          gfx.text(lesson.labels[i], x, 232, i < TRIAL.step ? UI.mint : (i === TRIAL.step ? UI.gold : UI.grey), 1); x += lesson.labels[i].length * 6;
        }
        gfx.textR("SELECT RETRY", 312, 232, UI.white, 1);
      }
      function drawTrainingHud(camX) {
        if (TRAIN.display & 2) drawBoxes(camX);
        if (TRAIN.drill) {
          const fin = practiceFinisher(), dx = (P[1].x > P[0].x ? P[1].x - P[0].x : P[0].x - P[1].x) >> 8;
          const ready = fin.far ? dx >= 110 : dx <= (fin.fx >= 6 ? throwReach(P[0], P[1], 80) : 80);
          combatLabel(fin.name + ": " + command(fin.motion, fin.button, false, 0), 0, 44, UI.gold);
          combatLabel(ready ? "RANGE READY" : (fin.far ? "MOVE BACK" : "MOVE CLOSER"), 0, 57, ready ? UI.mint : UI.amber);
        } else if (TRAIN.display === 4) {
          drawTimingHud(camX);
        } else if (TRIAL.index >= 0) {
          drawTrialHud(camX);
        } else if (TRAIN.guide >= 0) {
          const f = P[0], m = f.d.specials[TRAIN.guide], high = f.y >= P[1].y ? f : P[1];
          const airborne = high.y > 0, side = airborne && ((high.x >> 8) - camX) > 160 ? 1 : 0;
          const ready = guideReady(f, m), prompt = TRAIN.guideT ? "DONE " + TRAIN.guideCount + ": " : (ready ? "PRESS " + BTN[m.button].toUpperCase() + ": " : (m.airOnly && !f.y ? "JUMP, THEN " : "TRY: "));
          combatLabel(prompt + m.name, side, airborne ? 200 : 44, TRAIN.guideT ? UI.mint : UI.gold);
          combatLabel(command(m.motion, m.button, m.airOnly, f.face), side, airborne ? 213 : 57, ready ? UI.mint : UI.white);
        } else if (TRAIN.pattern >= 0) {
          const rival = P[1], m = patternMove(rival), high = P[0].y >= rival.y ? P[0] : rival;
          const airborne = high.y > 0, side = airborne && ((high.x >> 8) - camX) > 160 ? 1 : 0;
          const ready = actionable(rival) && TRAIN.patternWait > 0;
          combatLabel((ready ? "NEXT " + daysLeft(TRAIN.patternWait, 60) + "S: " : "RIVAL: ") + m.name + " / " + TRAIN.patternCount, side, airborne ? 200 : 44, UI.gold);
          const tip = TRAIN.pattern >= 4 ? (m.zone === 2 ? "CROUCH-BLOCK OR JUMP. WATCH RECOVERY." :
            (m.zone === 0 ? "STAND-BLOCK. PUNISH THE RECOVERY." : "BLOCK HIGH OR LOW. WATCH RECOVERY.")) :
            (TRAIN.pattern === 3 ? "TAP D AFTER THE GRAB. HOLDING D FAILS." : (m.kind === SK_CGRAB ? "JUMP OR INTERRUPT THE GRAB." :
            (m.kind === SK_COUNTER ? "PROJECTILES AND GRABS BEAT THIS COUNTER." :
            (m.armor ? "SHOTS AND GRABS BYPASS ARMOUR." :
            (m.kind === SK_PROJECTILE ? (m.low ? "JUMP OR CROUCH-BLOCK THE LOW SHOT." : "DUCK OR BLOCK THE SHOT. WATCH RECOVERY.") : "BLOCK, EVADE OR INTERRUPT. WATCH RECOVERY.")))));
          combatLabel(tip, side, airborne ? 213 : 57, UI.white);
        } else if (TRAIN.display) {
          const high = P[0].y >= P[1].y ? P[0] : P[1], airborne = high.y > 0, side = airborne && ((high.x >> 8) - camX) > 160 ? 1 : 0;
          combatLabel(TRAIN.move + " / " + ZONE_NAMES[TRAIN.zone], side, airborne ? 200 : 44, UI.mint);
          combatLabel("LAST " + TRAIN.damage + "  BEST " + TRAIN.best + " / " + TRAIN.hits + (TRAIN.hits === 1 ? " HIT" : " HITS"), side, airborne ? 213 : 57, UI.grey);
        }
        gfx.rect(0, 230, W, 10, UI.ink);
        if (TRIAL.index >= 0) drawTrialSteps();
        else if (TRAIN.display === 4 && !TRAIN.drill) {
          gfx.text("READY", 8, 232, UI.mint, 1); gfx.text("STARTUP", 46, 232, UI.gold, 1);
          gfx.text("ACTIVE", 98, 232, UI.red, 1); gfx.text("RECOVER", 144, 232, UI.neon, 1);
          gfx.text("LOCKED", 196, 232, UI.grey, 1); gfx.text("1F/DOT", 252, 232, UI.white, 1);
        } else if (TRAIN.display & 1) {
          let line = "";
          for (let i = 0; i < TRAIN.count; i++) {
            const s = inputLabel(TRAIN.inputs[(TRAIN.head - 1 - i) & 7]);
            const next = s + (line ? "  " + line : "");
            if (next.length > 50) break;
            line = next;
          }
          gfx.text(line || "INPUT HISTORY / RELATIVE TO FACING", 8, 232, UI.white, 1);
        } else gfx.textC("SELECT RESET   START TRAINING LAB", 160, 232, UI.grey, 1);
      }
      function drawTrainingMenu() {
        gfx.clear(UI.ink); gfx.hline(10, 7, 300, UI.gold);
        gfx.text("TRAINING LAB", 12, 16, UI.gold, 2);
        gfx.text("C: FILES / MOVES / LAB", 12, 36, UI.mint, 1);
        gfx.textR("PAUSED", 308, 36, UI.grey, 1); gfx.hline(10, 48, 300, UI.dark);
        const labels = ["DUMMY", "OPPONENT", "DRILL", "DISPLAY", "RIVAL MOVE", "RESET POSITIONS"];
        const values = [TRAIN.pattern >= 0 ? "REPEAT MOVE" : DUMMIES[TRAIN.dummy], P[1].d.short, TRIAL.index >= 0 ? "TRIAL: " + A.trials[TRIAL.index].name : (TRAIN.guide >= 0 ? "GUIDE: " + P[0].d.specials[TRAIN.guide].name : (TRAIN.drill === 3 ? "SETTLEMENT" : (TRAIN.drill === 2 ? "ARENA DEMAND" : (TRAIN.drill ? "FINAL DEMAND" : "FREE PRACTICE")))), DISPLAYS[TRAIN.display], TRAIN.pattern === 3 ? "THROW" : (TRAIN.pattern >= 0 ? patternMove(P[1]).name : "OFF"), "A TO RESET"];
        for (let i = 0; i < 6; i++) {
          const y = 61 + i * 21, selected = TRAIN.row === i;
          if (selected) { gfx.rect(8, y - 4, 304, 17, UI.dark); gfx.rect(8, y - 4, 2, 17, UI.gold); }
          gfx.text(labels[i], 16, y, selected ? UI.white : UI.grey, 1);
          gfx.textR(values[i], 304, y, selected ? UI.gold : UI.mint, 1);
        }
        const dummyTips = ["A STILL TARGET FOR MOTIONS AND COMBOS.", "DUCK HIGH SHOTS. TRY MIDS AND LOWS.", "BLOCKS HIGH AND MID. TRY A LOW ATTACK.", "BLOCKS LOW AND MID. TRY AN AIR ATTACK.", "GUARD AFTER HIT TESTS GAPS IN YOUR COMBO.", "A LEVEL-THREE RIVAL. HEALTH REPLENISHES."];
        const tips = [TRAIN.pattern >= 0 ? "L/R RETURNS TO A STANDARD DUMMY." : dummyTips[TRAIN.dummy], availableRivals().length > 8 ? "NINE RIVALS. THE WITNESS FILE IS OPEN." : "ALL EIGHT FIGHTERS, INCLUDING BOTH BOSSES.", TRIAL.index >= 0 ? A.trials[TRIAL.index].hint : "FINISHERS AND TWO GUIDED COMBO TRIALS.", TRAIN.display === 4 ? "BOTH FIGHTERS / LAST 64 LIVE FRAMES." : "MINT: VULNERABLE BODY. RED: ACTIVE ATTACK.", "REPEATS NORMALS, SPECIALS OR A THROW.", "SELECT RESETS INSTANTLY WHILE PLAYING."];
        gfx.text(tips[TRAIN.row], 12, 188, UI.grey, 1);
        gfx.text(TRAIN.row === 2 && TRIAL.index >= 0 ? "HOLD L/R + SELECT TO SWAP FACING." : (TRAIN.row === 3 ? (TRAIN.display === 4 ? "ONE DOT PER FRAME. HIT-STOP PAUSES IT." : "ARROWS SHOW PROJECTILE TRAVEL.") : (TRAIN.row === 2 && stageById(S.stage).finisher ? "THIS ARENA ALSO HAS A FINAL DEMAND." : "SETTINGS APPLY NOW. START RESUMES.")), 12, 201, UI.white, 1);
        footer("U/D OPTION  L/R CHANGE  C PAGES  START PLAY");
      }
      function drawBoxes(camX) {
        VIEW.active = true;
        const oy = FT.shake > 0 ? ((FT.shake & 2) ? 2 : -2) : 0;
        for (let i = 0; i < 2; i++) {
          const f = P[i], shift = fighterScreenX(f, camX) - ((f.x >> 8) - camX);
          boxOf(f, 0, RA, 0); wgFrame(RA[0] - camX + shift, RA[1] + oy, RA[2] - RA[0] + 1, RA[3] - RA[1] + 1, UI.mint);
          if (active(f)) { boxOf(f, 1, RB, f.mv.reach || 0); wgFrame(RB[0] - camX + shift, RB[1] + oy, RB[2] - RB[0] + 1, RB[3] - RB[1] + 1, UI.red); }
        }
        for (let i = 0; i < SHOTS.length; i++) {
          const s = SHOTS[i];
          if (s.dead || s.decoy) continue;
          shotBox(s, RA); wgFrame(RA[0] - camX, RA[1] + oy, RA[2] - RA[0] + 1, RA[3] - RA[1] + 1, UI.red);
          const x = (s.x >> 8) - camX, y = RA[1] + oy - 4, dir = s.vx < 0 ? -1 : 1;
          wgHline(x - 3, y, 7, UI.red);
          wgPixel(x + dir * 2, y - 1, UI.red); wgPixel(x + dir * 2, y + 1, UI.red);
          wgPixel(x + dir, y - 2, UI.red); wgPixel(x + dir, y + 2, UI.red);
        }
        VIEW.active = false;
      }
      function drawOverlay(camX) {
        drawBoxes(camX);
        for (let i = 0; i < 2; i++) {
          const f = P[i];
          gfx.text("S" + f.s + " HP" + f.hp, i ? 200 : 8, 56, UI.white, 1);
        }
      }
      function drawIdle(id, slot, x, face, t, floor) {
        const b = BANK[id];
        if (!b) return;
        const an = A.anims.idle, fr = an.frames[(t >> 3) % an.frames.length];
        gfx.blit(b.frames[fr], x, floor === undefined ? FLOOR : floor, face < 0, REMAP[slot]);
      }
      function drawTitle() {
        drawStage("temple", 80, 0);
        drawIdle("excel", 0, 60, 1, S.t); drawIdle("audit", 1, 260, -1, S.t);
        let below = 110;
        if (A.logo) { gfx.blit(A.logo, 160 - (A.logo.w >> 1), 4, false, null); below = 4 + A.logo.h + 3; }
        else {
          gfx.textC("FINAL", 162, 30, UI.ink, 5); gfx.textC("FINAL", 160, 28, UI.gold, 5);
          gfx.textC("DEMAND", 162, 68, UI.ink, 5); gfx.textC("DEMAND", 160, 66, UI.red, 5);
        }
        gfx.textC(TAGLINE, 161, below + 1, UI.ink, 1); gfx.textC(TAGLINE, 160, below, UI.white, 1);
        if ((S.t >> 5) & 1) gfx.textC("PRESS START", 160, 196, UI.white, 2);
        gfx.rect(72, 216, 176, 11, UI.ink); gfx.textC("B / RESTORED FILES", 160, 218, UI.gold, 1);
        if (SAVE.clerk) { gfx.rect(72, 229, 176, 11, UI.ink); gfx.textC("C / MARGIN NOTES", 160, 231, UI.mint, 1); }
      }
      function drawGallery() {
        gfx.clear(UI.ink); gfx.hline(10, 7, 300, UI.gold);
        gfx.text("RESTORED FILES", 12, 16, UI.gold, 2);
        gfx.text("THE LAST RETURN / ENDINGS", 12, 37, UI.grey, 1);
        let count = 0;
        for (let i = 0; i < PLAYABLE.length; i++) {
          const f = A.fighters[PLAYABLE[i]], open = galleryCleared(i), x = 12 + (i % 3) * 102, y = 57 + cdiv(i, 3) * 66;
          if (open) count++;
          gfx.rect(x, y, 92, 58, UI.dark);
          if (open) gfx.blit(A.portraitHeads[f.index], x + 26, y + 3, false, null);
          else {
            gfx.rect(x + 32, y + 4, 28, 29, UI.ink); gfx.frame(x + 32, y + 4, 28, 29, UI.grey);
            gfx.hline(x + 38, y + 11, 16, UI.grey); gfx.hline(x + 38, y + 15, 16, UI.grey);
            gfx.frame(x + 42, y + 23, 8, 6, UI.gold); gfx.frame(x + 44, y + 20, 4, 5, UI.gold);
          }
          if (i === GALLERY.pick) { gfx.frame(x - 2, y - 2, 96, 62, UI.gold); gfx.hline(x + 2, y - 2, 88, UI.white); }
          if (open) { gfx.pixel(x + 79, y + 6, UI.mint); gfx.pixel(x + 80, y + 7, UI.mint); for (let k = 0; k < 5; k++) gfx.pixel(x + 81 + k, y + 8 - k, UI.mint); }
          gfx.textC(f.short, x + 46, y + 38, open ? UI.white : UI.grey, 1);
          for (let k = 0; k < A.ladder.rungs.length; k++) gfx.rect(x + 15 + k * 8, y + 49, 5, 3, k < SAVE.best[f.index] ? (open ? UI.mint : UI.gold) : UI.ink);
        }
        gfx.textR(count + " / " + PLAYABLE.length, 308, 37, UI.mint, 1);
        const f = A.fighters[PLAYABLE[GALLERY.pick]], open = galleryCleared(GALLERY.pick);
        gfx.hline(12, 188, 296, UI.dark);
        gfx.textC(open ? A.story.fighters[f.id].endingTitle : f.short + " / FILE SEALED", 160, 195, open ? UI.mint : UI.gold, 1);
        gfx.textC(open ? "THE NAMES YOU BROUGHT BACK." : "CLEAR THE EIGHT-CASE ARCADE LADDER.", 160, 207, UI.grey, 1);
        footer("D-PAD CHOOSE  A READ  B/START TITLE");
      }
      function drawMargin() {
        const lore = A.story.clerk;
        drawStage("temple", 80, 0);
        gfx.rect(0, 0, W, 64, UI.ink); gfx.hline(10, 63, 300, UI.gold);
        gfx.textC(lore.name, 160, 14, UI.gold, 2); gfx.textC(lore.role, 160, 43, UI.mint, 1);
        gfx.rect(126, 72, 185, 135, UI.ink);
        let y = paragraph(lore.origin, 137, 81, 27, UI.white, 11);
        paragraph(lore.motive, 137, y + 13, 27, UI.grey, 11);
        gfx.blit(A.effects.clerk[S.t < 30 ? 0 : (S.t < 60 ? 1 : 2)], 64, 183, false, null);
        gfx.textC(lore.caption, 64, 196, UI.gold, 1);
        footer("A / B / C / START RETURN");
      }
      function drawMenu() {
        drawStage("temple", 80, 0);
        gfx.rect(70, 70, 180, 90, UI.ink); gfx.frame(70, 70, 180, 90, UI.gold);
        for (let i = 0; i < MENU.length; i++) gfx.textC(MENU[i], 160, 86 + i * 22, i === S.menu ? UI.gold : UI.grey, i === S.menu ? 2 : 1);
        if (S.menu === 0) {
          gfx.rect(28, 169, 264, 39, UI.ink);
          gfx.textC("DIFFICULTY: " + ARCADE_NAMES[SAVE.arcade], 160, 176, UI.mint, 1);
          gfx.textC(ARCADE_HINTS[SAVE.arcade], 160, 193, UI.grey, 1);
        }
        footer(S.menu === 0 ? "LEFT/RIGHT LEVEL  A START  B TITLE" : "A/START CHOOSE   B TITLE");
      }
      // Text panels use the console font's six-pixel advance, with bounded widths.
      function paragraph(text, x, y, columns, colour, spacing) {
        let line = "", start = 0;
        for (let i = 0; i <= text.length; i++) {
          if (i < text.length && text.charCodeAt(i) !== 32) continue;
          const word = text.slice(start, i);
          start = i + 1;
          const next = line ? line + " " + word : word;
          if (next.length > columns && line) { gfx.text(line, x, y, colour, 1); y += spacing; line = word; }
          else line = next;
        }
        if (line) { gfx.text(line, x, y, colour, 1); y += spacing; }
        return y;
      }
      function footer(text) {
        gfx.rect(0, 218, W, 22, UI.ink); gfx.hline(10, 218, 300, UI.dark);
        gfx.textC(text, 160, 227, UI.grey, 1);
      }
      /* a move's input as text: motion and button; airOnly for a special that needs a jump.
         Specials and finishers are records of different shapes, so the fields come apart. */
      function command(motion, button, airOnly, face) {
        const forward = face < 0 ? "LEFT" : "RIGHT", back = face < 0 ? "RIGHT" : "LEFT";
        const dirs = face ? ["", "DOWN+" + back, "DOWN", "DOWN+" + forward, back, "", forward, "UP+" + back, "UP", "UP+" + forward] : ["", "DB", "DOWN", "DF", "BACK", "", "FWD", "UB", "UP", "UF"];
        let line = airOnly ? "AIR: " : "";
        for (let i = 0; i < motion.length; i++) line += (i ? "," : "") + dirs[motion[i]];
        return line + " + " + BTN[button].toUpperCase();
      }
      function drawDossier(f, page, paused) {
        const lore = A.story.fighters[f.id], bossGuide = f.boss && (!paused || S.pauseRival), lesson = paused && S.kind === K_PRACTICE && page === 1;
        gfx.clear(UI.ink);
        gfx.hline(10, 7, 300, UI.gold);
        gfx.text(f.name, 12, 16, UI.gold, 2);
        gfx.textR(paused ? (S.kind === K_PRACTICE ? "PAUSED" : (S.pauseRival ? "RIVAL / PAUSED" : "YOU / PAUSED")) : (page ? "02 / 02" : "01 / 02"), 308, 36, UI.grey, 1);
        gfx.text(page ? (lesson ? "U/D MOVE / C PAGE" : (bossGuide ? "BOSS PATTERNS / L-R" : "MOVE LIST / L-R")) : "FIGHTER FILE / L-R", 12, 36, UI.mint, 1);
        gfx.hline(10, 48, 300, UI.dark);
        if (!page) {
          gfx.text(lore.role, 12, 58, UI.white, 1);
          let y = paragraph(lore.origin, 12, 76, 48, UI.grey, 11);
          gfx.text("THE STAKES", 12, y + 9, UI.gold, 1);
          y = paragraph(lore.motive, 12, y + 23, 48, UI.white, 11);
          gfx.text(lore.style, 12, y + 9, UI.mint, 1);
          paragraph(lore.tip, 12, y + 23, 48, UI.grey, 11);
        } else {
          for (let i = 0; i < f.specials.length; i++) {
            const m = f.specials[i], y = 58 + i * 32;
            const selected = lesson && TRAIN.pick === i;
            if (selected) { gfx.rect(8, y - 4, 304, 29, UI.dark); gfx.rect(8, y - 4, 2, 29, UI.gold); }
            gfx.text(m.name, 12, y, selected ? UI.gold : UI.white, 1);
            gfx.text(bossGuide ? lore.counters[m.id] : command(m.motion, m.button, m.airOnly, lesson ? P[0].face : 0), 12, y + 12, UI.mint, 1);
          }
          if (f.finisher) {
            gfx.text("FINAL NOTICE / " + f.finisher.name, 12, f.settlement ? 151 : 157, UI.gold, 1);
            gfx.text(command(f.finisher.motion, f.finisher.button, false, lesson ? P[0].face : 0) + (f.finisher.far ? " / FAR" : " / CLOSE"), 12, f.settlement ? 163 : 169, UI.white, 1);
          } else if (bossGuide) {
            gfx.text("READ THE TELL. PUNISH THE RECOVERY.", 12, 157, UI.gold, 1);
          }
          if (f.settlement) {
            gfx.text("SETTLEMENT / " + f.settlement.name, 12, 181, UI.mint, 1);
            gfx.text(command(f.settlement.motion, f.settlement.button, false, lesson ? P[0].face : 0) + " / CLOSE", 12, 193, UI.white, 1);
            gfx.text(lesson ? "DIRECTIONS FOLLOW YOUR CURRENT FACING." : "BOTH FINISHERS: DURING SETTLE UP!", 12, 207, UI.grey, 1);
          } else {
            gfx.text(lesson ? "DIRECTIONS FOLLOW YOUR CURRENT FACING." : (bossGuide ? "C GUARDS HIGH. DOWN+C GUARDS LOW." : "FWD/BACK FACE YOUR OPPONENT. DF: DOWN-FWD"), 12, 191, UI.grey, 1);
            gfx.text(lesson ? "RELEASE BETWEEN REPEATED DIRECTIONS." : (bossGuide ? "GRABS IGNORE GUARD. JUMP OR INTERRUPT." : "RELEASE BETWEEN REPEATS. FINISH: SETTLE UP!"), 12, 202, UI.grey, 1);
          }
        }
        if (paused && S.kind !== K_PRACTICE) {
          gfx.rect(0, 218, W, 22, UI.ink); gfx.hline(10, 218, 300, UI.dark);
          gfx.textC("UP/DOWN RIVAL  LEFT/RIGHT PAGE", 160, 221, UI.gold, 1);
          gfx.textC("START RESUME   SELECT FIGHTERS", 160, 231, UI.grey, 1);
        } else footer(lesson ? "A PRACTISE  B CLEAR GUIDE  START RESUME" : (paused ? "L/R PAGE  START RESUME  SELECT FIGHTERS" : (S.mode === M_LADDER ? "L/R PAGE  B/C BACK  A/START FIGHT" : "L/R PAGE   B OR C BACK")));
      }
      function drawSelect() {
        const roster = selectionRoster(), f = A.fighters[roster[S.cur[S.pick]]], compact = roster.length > 8, cols = S.pick && !compact ? 4 : 3;
        if (S.dossier >= 0) { drawDossier(f, S.dossier, false); return; }
        gfx.clear(UI.ink);
        gfx.textC(S.pick ? "CHOOSE YOUR OPPONENT" : "CHOOSE YOUR FIGHTER", 160, 10, UI.gold, 2);
        for (let i = 0; i < roster.length; i++) {
          const col = i % cols, row = cdiv(i, cols), x = (S.pick ? 9 : 15) + col * (S.pick ? 44 : 47), y = 36 + row * (compact ? 35 : 53), h = compact ? 32 : 48;
          const fi = roster[i];
          gfx.rect(x - 1, y - 1, 42, h + 2, UI.dark);
          gfx.blit(compact ? A.portraitHeads[fi] : A.portraits[fi], x, y, false, null);
          if (i === S.cur[S.pick]) { gfx.frame(x - 2, y - 2, 44, h + 4, UI.gold); gfx.frame(x - 3, y - 3, 46, h + 6, UI.white); }
          if ((fi < SAVE.best.length && SAVE.best[fi] >= A.ladder.rungs.length) || (A.fighters[roster[i]].secret && (SAVE.secret & 2))) gfx.rect(x + 34, y + 2, 4, 4, UI.gold);
          if (SAVE.settlements & (1 << fi)) gfx.rect(x + 28, y + 2, 4, 4, UI.mint);
        }
        // The full-size painted fighter stands beside the roster; the lower panel
        // deliberately masks the feet so names and biographies never overlap art.
        drawIdle(f.id, 0, 244, -1, S.t, f.boss && !f.secret ? 178 : 158);
        gfx.rect(0, 143, W, 75, UI.ink);
        gfx.hline(12, 143, 296, UI.gold);
        gfx.text(f.name, 12, 151, UI.white, 2);
        gfx.text(A.story.fighters[f.id].style, 12, 171, UI.mint, 1);
        paragraph(f.bio, 12, 185, 49, UI.grey, 10);
        footer(f.boss ? "A SELECT   C FILE + COUNTERS   B BACK" : "A SELECT   C DOSSIER + MOVES   B BACK");
      }
      function drawSetup() {
        drawStage(S.stage, 80, 0);
        drawIdle(S.p1, 0, 80, 1, S.t); drawIdle(S.p2, 1, 240, -1, S.t);
        gfx.rect(0, 0, W, 51, UI.ink);
        gfx.textC(S.kind === K_PRACTICE ? "TRAINING SETUP" : "VERSUS SETUP", 160, 10, UI.gold, 2);
        gfx.text(fighterById(S.p1).name, 10, 35, UI.white, 1); gfx.textR(fighterById(S.p2).name, 310, 35, UI.white, 1);
        gfx.rect(0, 159, W, 59, UI.ink); gfx.hline(10, 159, 300, UI.gold);
        const rows = S.kind === K_PRACTICE ? 1 : 2;
        for (let i = 0; i < rows; i++) {
          const y = 165 + i * 25;
          if (S.setupRow === i) { gfx.rect(8, y, 304, 22, UI.dark); gfx.rect(8, y, 3, 22, UI.mint); }
          gfx.text(i ? "CPU" : "ARENA", 18, y + 7, UI.grey, 1);
          gfx.text(i ? DIFFICULTY[S.vsLevel] : stageById(S.stage).name, 76, y + 7, UI.white, 1);
          if (i) for (let p = 0; p < 8; p++) gfx.rect(230 + p * 9, y + 8, 6, 5, p <= S.vsLevel ? UI.gold : UI.grey);
        }
        if (S.kind === K_PRACTICE) gfx.text("DUMMY SETTINGS: START INSIDE THE LAB", 18, 199, UI.grey, 1);
        footer(S.kind === K_PRACTICE ? "L/R ARENA   A TRAIN   B RIVALS" : "U/D ROW  L/R CHANGE  A FIGHT  B RIVALS");
      }
      function drawBonus() {
        drawStage(S.stage, 80, 0);
        const bank = BANK[S.p1], target = A.ladder.bonus.windows[BONUS.tier], opened = BONUS.opened < 3 ? BONUS.opened : 2;
        let frame;
        if (BONUS.strike > 0) frame = A.frames.indexOf(BONUS_STRIKE[BONUS.attack]);
        else if (BONUS.done === 1) frame = A.anims.win.frames[BONUS.resultT < 38 ? 0 : 1];
        else if (BONUS.charging) frame = A.frames.indexOf("crouch");
        else frame = A.anims.idle.frames[cdiv(BONUS.t, A.anims.idle.ticks) % A.anims.idle.frames.length];
        for (let r = 0; r < 4; r++) gfx.hline(BONUS.x - SHADOW[r + 2], 200 + r, SHADOW[r + 2] * 2, FXC.shadow);
        gfx.blit(bank.frames[frame], BONUS.x, 201, false, REMAP[0]); gfx.shade(bank.frames[frame], BONUS.x, 201, false, LIGHT_R);
        const prop = BONUS.opened - (BONUS.strike > 16 && BONUS.message === "SEAL BROKEN" ? 1 : 0);
        gfx.blit(BANK.bonus.frames[prop], 236, 201, false, REMAP[1]);
        if (BONUS.strike > 10) {
          const spark = A.effects.spark[(20 - BONUS.strike) >> 1];
          gfx.blit(spark, 205, BONUS.hitY, false, BONUS.message === "SEAL BROKEN" ? null : BLOCKED);
        }
        gfx.rect(0, 0, W, 65, UI.ink);
        gfx.textC(BONUS.done ? (BONUS.done === 1 ? "APPEAL GRANTED" : "SEAL HELD") : "BREAK THE SEAL", 160, 8, BONUS.done === 1 ? UI.mint : UI.gold, 2);
        const hint = BONUS.done ? (BONUS.done === 1 ? "THEIR NAMES HAVE A SECOND CHANCE." : "YOUR APPEALS ARE UNCHANGED.") :
          (BONUS.message || (BONUS.started ? "RELEASE WHEN THE MARKER IS IN GOLD" : "OPEN THREE FILES. EARN AN APPEAL."));
        gfx.textC(hint, 160, 32, UI.white, 1);
        gfx.text("FILES " + BONUS.opened + " / 3", 12, 51, UI.mint, 1);
        gfx.textR(BONUS.done ? "APPEALS " + S.appeals : cdiv(BONUS.time + 59, 60) + " SECONDS", 308, 51, UI.grey, 1);
        gfx.rect(36, 207, 248, 18, UI.ink); gfx.rect(48, 211, 224, 10, UI.dark);
        const lo = cdiv((target[0] - opened * 7) * 224, 100), hi = cdiv((target[1] - opened * 7) * 224, 100);
        gfx.rect(48 + lo, 211, hi - lo + 1, 10, BONUS.done === 1 ? UI.mint : UI.gold);
        const needle = 48 + cdiv(BONUS.power * 224, 100);
        gfx.rect(needle - 1, 208, 3, 16, UI.white);
        footer(BONUS.done ? "A NEXT CASE   B SKIP   START PAUSE" : "A HOLD / RELEASE   B SKIP   START PAUSE");
        if (S.paused) {
          gfx.rect(42, 91, 236, 56, UI.ink); gfx.frame(42, 91, 236, 56, UI.gold);
          gfx.textC("PAUSED", 160, 101, UI.white, 2); gfx.textC("CHARGE RESETS ON RESUME", 160, 128, UI.grey, 1);
        }
      }
      function drawResult() {
        const winner = P[FT.winner], anim = A.anims.win, lore = A.story.fighters[winner.id];
        const frame = cdiv(S.t, anim.ticks), spr = fbank(winner).frames[anim.frames[frame < anim.frames.length ? frame : anim.frames.length - 1]];
        drawStage(S.stage, 80, 0);
        gfx.blit(spr, 78, 223, false, REMAP[winner.slot]); gfx.shade(spr, 78, 223, false, LIGHT_R);
        gfx.rect(0, 0, W, 65, UI.ink);
        gfx.textC(FT.winner === 0 ? "VICTORY" : "DEFEAT", 160, 10, FT.winner === 0 ? UI.gold : UI.red, 2);
        gfx.text(P[0].d.short, 12, 36, FT.winner === 0 ? UI.white : UI.grey, 1);
        gfx.textR(P[1].d.short, 308, 36, FT.winner === 1 ? UI.white : UI.grey, 1);
        gfx.textC(P[0].wins + " - " + P[1].wins, 160, 32, UI.gold, 2);
        gfx.text(stageById(S.stage).name, 12, 53, UI.grey, 1); gfx.textR("CPU " + DIFFICULTY[S.vsLevel], 308, 53, UI.grey, 1);
        gfx.hline(12, 64, S.t < 12 ? S.t * 24 : 296, UI.gold);
        gfx.rect(158, 77, 152, 108, UI.ink); gfx.text("NEXT CASE", 170, 86, UI.mint, 1);
        for (let i = 0; i < RESULT_OPTIONS.length; i++) {
          const y = 101 + i * 27;
          if (S.resultRow === i) { gfx.rect(162, y, 144, 23, UI.dark); gfx.rect(162, y, 3, 23, UI.mint); }
          gfx.text(RESULT_OPTIONS[i], 173, y + 8, S.resultRow === i ? UI.white : UI.grey, 1);
        }
        gfx.rect(0, 190, W, 28, UI.ink); gfx.textC(FT.finFx >= 8 ? winner.d.settlement.victory : (lore.victory || lore.reply), 160, 201, UI.white, 1);
        footer("U/D CHOOSE   A OR START   B RIVALS");
      }
      function introPose(slot) {
        const arcade = S.kind === K_ARCADE, t = S.t - (slot ? (arcade ? 180 : 66) : 0);
        if (t < (arcade ? 18 : 12) || t >= (arcade ? 144 : 84)) return -1;
        return t < (arcade ? 42 : 30) || t >= (arcade ? 132 : 72) ? FI.intro1 : FI.intro2;
      }
      function drawIntroduction(id, slot, x, face) {
        const bank = BANK[id], pose = introPose(slot), idle = A.anims.idle;
        const frame = bank.frames[pose < 0 ? idle.frames[(S.t >> 3) % idle.frames.length] : pose];
        gfx.blit(frame, x, FLOOR, face < 0, REMAP[slot]);
        gfx.shade(frame, x, FLOOR, face < 0, face < 0 ? LIGHT_L : LIGHT_R);
      }
      function drawVS() {
        drawStage(S.stage, 80, 0);
        gfx.textC("VS", 161, 77, UI.ink, 3); gfx.textC("VS", 160, 76, UI.red, 3);
        drawIntroduction(S.p1, 0, 80, 1); drawIntroduction(S.p2, 1, 240, -1);
        gfx.rect(0, 0, W, 51, UI.ink);
        if (S.kind === K_ARCADE) {
          const title = S.secretBattle ? "THE UNLISTED CASE" : A.ladder.rungs[S.rung].name;
          gfx.textC(title, 160, 8, UI.gold, title.length > 23 ? 1 : 2);
        } else gfx.textC(S.kind === K_PRACTICE ? "TRAINING SESSION" : "VERSUS", 160, 8, UI.gold, 2);
        gfx.text(fighterById(S.p1).name, 10, 35, UI.white, 1);
        gfx.textR(fighterById(S.p2).name, 310, 35, UI.white, 1);
        if (S.kind === K_ARCADE) {
          const pair = S.p1 === S.p2 ? A.story.mirror : A.story.rivals[S.p1 + ":" + S.p2];
          const side = S.t < 180 ? 0 : 1;
          const said = A.story.fighters[side ? S.p2 : S.p1];
          const text = pair ? pair[side] : (side ? said.reply : said.challenge);
          gfx.rect(6, 165, 308, 49, UI.ink); gfx.hline(6, 165, 308, side ? UI.red : UI.mint);
          gfx.text(fighterById(side ? S.p2 : S.p1).short, 14, 173, side ? UI.gold : UI.mint, 1);
          paragraph(text, 14, 186, 48, UI.white, 11);
        }
        footer("A FIGHT / " + stageById(S.stage).name);
      }
      function drawCampaign(header, title, text, count, hint) {
        const b = campaignScene();
        gfx.clear(UI.ink);
        if (b) gfx.layer(b.surface, 0, 0, 0, 16, 320, 144);
        else {
          // The third opening card introduces the selected fighter in their own
          // arena. The two shared events and every ending have painted panels.
          drawStage(fighterById(S.p1).stage, 80, 0);
          drawIdle(S.p1, 0, 252, -1, S.t, 160);
          const lore = A.story.fighters[S.p1];
          gfx.rect(8, 43, 186, 91, UI.ink); gfx.hline(8, 43, 186, UI.gold);
          paragraph(lore.role, 16, 54, 28, UI.mint, 11);
          paragraph(lore.motive, 16, 83, 28, UI.white, 11);
        }
        // A short shutter reveal is derived entirely from the tick. Drawing the
        // card never changes a palette or any gameplay state.
        const shutter = S.t < 12 ? (12 - S.t) * 6 : 0;
        if (shutter) { gfx.rect(0, 16, W, shutter, UI.ink); gfx.rect(0, 160 - shutter, W, shutter, UI.ink); }
        gfx.rect(0, 0, W, 16, UI.ink);
        gfx.text(header, 10, 5, UI.gold, 1);
        gfx.textR("0" + (S.storyPage + 1) + " / 0" + count, 310, 5, UI.mint, 1);
        gfx.rect(0, 160, W, 58, UI.ink); gfx.hline(0, 160, W, UI.gold);
        gfx.text(title, 10, 168, UI.mint, 1);
        paragraph(text, 10, 181, 50, UI.white, 10);
        footer(hint);
      }
      function drawStory() {
        const opening = S.storyPage >= A.story.prologue.length;
        const title = opening ? fighterById(S.p1).name : A.story.prologue[S.storyPage].title;
        const text = opening ? A.story.fighters[S.p1].opening : A.story.prologue[S.storyPage].text;
        drawCampaign(A.story.title, title, text, A.story.prologue.length + 1, "A NEXT   START SKIP");
      }
      function drawLadder() {
        if (S.dossier >= 0) { drawDossier(fighterById(rungOpponent()), S.dossier, false); return; }
        gfx.clear(UI.ink);
        gfx.textC("THE LADDER", 160, 10, UI.gold, 2);
        gfx.text(ARCADE_NAMES[SAVE.arcade], 10, 14, UI.grey, 1);
        gfx.textR("CPU " + DIFFICULTY[arcadeLevel()], 310, 27, UI.grey, 1);
        const n = A.ladder.rungs.length;
        for (let i = 0; i < n; i++) {
          const idx = n - 1 - i, r = A.ladder.rungs[idx], y = 34 + i * 22;
          const done = idx < S.rung, selected = idx === S.rung;
          const c = done ? UI.mint : (selected ? UI.gold : UI.grey);
          if (selected) { gfx.rect(8, y, 198, 20, UI.dark); gfx.rect(8, y, 3, 20, UI.gold); }
          else gfx.frame(8, y, 198, 20, UI.dark);
          gfx.text("" + (idx + 1), 16, y + 7, c, 1);
          gfx.text(r.name, 31, y + 7, c, 1);
          if (done) { gfx.hline(188, y + 10, 8, UI.mint); gfx.vline(195, y + 6, 5, UI.mint); }
        }
        const f = fighterById(rungOpponent());
        gfx.vline(215, 34, 174, UI.dark);
        gfx.textC(f.boss ? (S.rung === n - 1 ? "FINAL BOSS" : "SUB-BOSS") : "NEXT RIVAL", 266, 41, UI.mint, 1);
        gfx.frame(244, 58, 44, 52, UI.gold); gfx.blit(A.portraits[f.index], 246, 60, false, null);
        gfx.textC(f.short, 266, 121, UI.white, 1);
        gfx.textC("RUNG " + (S.rung + 1) + " / " + n, 266, 142, UI.grey, 1);
        gfx.textC("APPEALS " + S.appeals, 266, 160, UI.grey, 1);
        gfx.textC("WINS " + S.rung, 266, 178, UI.mint, 1);
        gfx.textC("C RIVAL FILE", 266, 192, UI.mint, 1);
        gfx.textC("A/START FIGHT", 266, 205, UI.gold, 1);
        footer(S.cleanAudits && !S.appealed && !S.secretOffered && !S.secretCheated ? "CLEAN AUDITS " + S.cleanAudits + "/3 / NO APPEAL SPENT" : "READ THE CASE. FIGHT WHEN READY.");
      }
      function drawSecret() {
        if (S.dossier >= 0) { drawDossier(fighterById("redacted"), S.dossier, false); return; }
        drawStage("archive", 80, 0);
        const bank = BANK.redacted, complete = S.secretOutcome > 0, won = S.secretOutcome === 1;
        const frame = complete ? (S.t < 18 ? FI.win1 : FI.win2) : A.anims.idle.frames[(S.t >> 3) % 8];
        const spr = bank.frames[frame];
        gfx.blit(spr, 76, 215, false, REMAP[1]); gfx.shade(spr, 76, 215, false, LIGHT_R);
        gfx.rect(0, 0, W, 48, UI.ink);
        gfx.textC(complete ? (won ? "TESTIMONY RECEIVED" : "WITNESS REVEALED") : "AN UNLISTED WITNESS", 160, 10, UI.gold, 2);
        gfx.textC(complete ? "THE MAIN CASE CONTINUES" : "THREE CLEAN AUDITS. NO APPEAL SPENT.", 160, 35, UI.grey, 1);
        gfx.rect(139, 59, 173, 146, UI.ink); gfx.hline(147, 67, 157, UI.gold);
        gfx.text(complete ? "NAME WITHHELD BY REQUEST" : "OPTIONAL CASE", 147, 78, UI.mint, 1);
        if (complete) {
          paragraph(won ? "MY NAME IS MINE. THE TESTIMONY IS YOURS." : "YOU CANNOT ERASE A WITNESS TWICE.", 147, 96, 25, UI.white, 11);
          paragraph(S.secretPreview || S.secretCheated || S.god ? "ASSISTED MATCH. FILE NOT RECORDED." : "REDACTED AND THE ARCHIVE ARE NOW AVAILABLE IN VERSUS AND PRACTICE.", 147, 141, 25, UI.grey, 11);
        } else {
          paragraph("THE CORE ERASED A WITNESS. A CARBON COPY SURVIVED.", 147, 96, 25, UI.white, 11);
          paragraph("WIN OR LOSE, YOUR LADDER AND APPEALS ARE PRESERVED.", 147, 141, 25, UI.grey, 11);
          gfx.text("C READ THE FILE", 147, 187, UI.mint, 1);
        }
        footer(complete ? "A / START / B CONTINUE THE LADDER" : "A / START ACCEPT   B PASS   C FILE");
      }
      function drawRunEnd(closed) {
        drawStage(S.stage, 80, 0);
        const bank = BANK[S.p1], lore = A.story.fighters[S.p1], anim = A.anims.dizzy;
        const spr = bank.frames[closed ? FI.getup1 : anim.frames[cdiv(S.t, anim.ticks) % anim.frames.length]];
        const x = closed ? 80 : 86;
        for (let r = 0; r < 4; r++) gfx.hline(x - SHADOW[r + 2], 200 + r, SHADOW[r + 2] * 2, FXC.shadow);
        gfx.blit(spr, x, 201, false, REMAP[0]); gfx.shade(spr, x, 201, false, LIGHT_R);
        gfx.rect(0, 0, W, 60, UI.ink);
        gfx.textC(closed ? "CASE CLOSED" : "ONE MORE APPEAL?", 160, 10, closed ? UI.red : UI.gold, 2);
        gfx.textC(fighterById(S.p1).short + " / " + A.ladder.rungs[S.rung].name, 160, 38, UI.white, 1);
        gfx.hline(12, 59, S.t < 12 ? S.t * 24 : 296, closed ? UI.red : UI.gold);
        gfx.rect(174, 70, 134, 132, UI.ink); gfx.frame(174, 70, 134, 132, UI.dark);
        if (closed) {
          const best = SAVE.best[fighterById(S.p1).index];
          gfx.textC("CASES WON", 241, 81, UI.grey, 1);
          gfx.textC(S.rung + " / 8", 241, 97, UI.mint, 2);
          gfx.textC("BEST RUN", 241, 125, UI.grey, 1);
          gfx.textC((best > S.rung ? best : S.rung) + " / 8", 241, 141, UI.gold, 2);
          gfx.textC("LAST: " + fighterById(S.p2).short, 241, 181, UI.grey, 1);
        } else {
          gfx.textC("APPEALS LEFT", 241, 81, UI.grey, 1);
          gfx.textC("" + S.appeals, 241, 97, UI.mint, 2);
          gfx.textC("TIME LEFT", 241, 124, UI.grey, 1);
          gfx.textC("" + cdiv(600 - S.t + 59, 60), 241, 140, S.t >= 420 ? UI.red : UI.gold, 4);
          gfx.textC("A OR START", 241, 181, UI.white, 1);
        }
        gfx.rect(0, 207, W, 13, UI.ink); gfx.textC(closed ? lore.setback : lore.appeal, 160, 210, UI.white, 1);
        footer(closed ? "A / START NEW RUN   B TITLE" : "A / START RETRY   B CLOSE FILE");
      }
      function drawContinue() { drawRunEnd(false); }
      function drawEnding() {
        const lore = A.story.fighters[S.p1];
        drawCampaign("ACCOUNT SETTLED / " + fighterById(S.p1).short, lore.endingTitle, lore.ending[S.storyPage], lore.ending.length,
          GALLERY.replay ? (S.storyPage ? "LEFT PREVIOUS  A/B/START FILES" : "A/RIGHT NEXT  B/START FILES") : (S.storyPage ? "A CLOSE THE FILE   START TITLE" : "A NEXT   START TITLE"));
      }
      function drawOver() { drawRunEnd(true); }

      /* ===== UPDATE ===== */
      function updateFight() {
        if (padStart(P[0].pad) && S.kind !== K_DEMO) {
          S.paused = !S.paused; S.pauseRival = false;
          if (S.paused) {
            S.dossier = S.kind === K_PRACTICE ? 2 : 1;
            if (S.kind !== K_PRACTICE) { input.take("up"); input.take("down"); }
            snd.musicPause(); api.setStatus("PAUSED / START RESUMES");
          } else { S.dossier = -1; snd.musicResume(); status(); }
        }
        if (S.paused) {
          if (S.kind !== K_PRACTICE) {
            const up = input.take("up"), down = input.take("down");
            if (up || down) { S.pauseRival = !S.pauseRival; play("tick"); }
          }
          const pages = S.kind === K_PRACTICE ? 3 : 2;
          if (input.take("c")) S.dossier = (S.dossier + 1) % pages;
          else if (S.dossier === 2) updateTrainingMenu();
          else if (S.kind === K_PRACTICE && S.dossier === 1) {
            updateMoveGuide();
            if (input.take("left")) S.dossier = 0;
            else if (input.take("right")) S.dossier = 2;
          }
          else if (input.take("left")) S.dossier = (S.dossier + pages - 1) % pages;
          else if (input.take("right")) S.dossier = (S.dossier + 1) % pages;
          if (input.take("select")) { snd.musicResume(); S.pick = 0; go(M_SELECT); }
          return;
        }
        if (S.kind === K_PRACTICE) {
          if (input.take("select")) {
            if (TRIAL.index >= 0) { if (input.held.left) TRIAL.face = -1; else if (input.held.right) TRIAL.face = 1; }
            resetPractice(); play("confirm"); return;
          }
          trainingInput();
        }
        if (S.kind === K_DEMO && (input.take("start") || input.take("a"))) { play("confirm"); S.menu = 0; S.kind = K_ARCADE; go(M_MENU); return; }
        for (let i = 0; i < 2; i++) aiTick(P[i], P[1 - i]);
        if (FT.hitstop > 0) { FT.hitstop--; return; }
        const stepX0 = P[0].x, stepX1 = P[1].x;
        const clerkTick = CLERK.t > 0;
        TRAIN.contactMask = 0;
        updateThrowBreaks();
        if (TRAIN.guideT > 0) TRAIN.guideT--;
        if (FT.shake > 0) FT.shake--;
        updateFighter(P[0], P[1]); updateFighter(P[1], P[0]);
        separate();
        hits();
        updateShots();
        for (let i = FXL.length - 1; i >= 0; i--) { FXL[i].t++; if (FXL[i].t > (FXL[i].k === 4 || FXL[i].k === 7 ? 14 : 10)) FXL.splice(i, 1); }
        for (let i = 0; i < 2; i++) updateHealth(P[i]);
        /* the camera follows the midpoint; the fighters stay on screen */
        let cam = ((P[0].x + P[1].x) >> 9) - (W >> 1);
        if (cam < 0) cam = 0; if (cam > STAGE_W - W) cam = STAGE_W - W;
        FT.camX = cam;
        for (let i = 0; i < 2; i++) {
          const f = P[i], lo = (cam + 16) * ONE, hi = (cam + W - 16) * ONE;
          if (f.s !== ST_THROWN && f.vanish === 0) { if (f.x < lo) f.x = lo; if (f.x > hi) f.x = hi; }
        }
        // Anchor the new arrival after body separation and camera clamping.
        for (let i = 0; i < FXL.length; i++) if (FXL[i].k === 7 && FXL[i].arrival && FXL[i].t === 1) {
          const f = P[FXL[i].o]; FXL[i].x = f.x >> 8; FXL[i].y = FLOOR - (f.y >> 8);
        }
        updateRound();
        // Resolve same-tick knockouts and deadlines before the visible stamp.
        if (clerkTick) updateClerk();
        updateTrial();
        recordTiming();
        // Contact cues and round calls have first use of the chip channels.
        // Alternating the order gives coincident footsteps both voices over time.
        if (con.tick & 16) { footstep(P[1], stepX1); footstep(P[0], stepX0); }
        else { footstep(P[0], stepX0); footstep(P[1], stepX1); }
      }
      function update() {
        S.t++;
        if (!S.paused && FT.hitstop <= 0) FT.ambienceT++;
        switch (S.mode) {
          case M_TITLE: updateTitle(); break;
          case M_MENU: updateMenu(); break;
          case M_SELECT: updateSelect(); break;
          case M_SETUP: updateSetup(); break;
          case M_RESULT: updateResult(); break;
          case M_BONUS: updateBonus(); break;
          case M_SECRET: updateSecret(); break;
          case M_MARGIN: updateMargin(); break;
          case M_GALLERY: updateGallery(); break;
          case M_VS: updateVS(); break;
          case M_FIGHT: updateFight(); break;
          case M_LADDER: updateLadder(); break;
          case M_CONTINUE: updateContinue(); break;
          case M_ENDING: updateEnding(); break;
          case M_OVER: updateOver(); break;
          case M_STORY: updateStory(); break;
          default: break;
        }
        animateStageLight();
        snd.tick();
      }
      function draw() {
        switch (S.mode) {
          case M_TITLE: drawTitle(); break;
          case M_MENU: drawMenu(); break;
          case M_SELECT: drawSelect(); break;
          case M_SETUP: drawSetup(); break;
          case M_RESULT: drawResult(); break;
          case M_BONUS: drawBonus(); break;
          case M_SECRET: drawSecret(); break;
          case M_MARGIN: drawMargin(); break;
          case M_GALLERY: drawGallery(); break;
          case M_VS: drawVS(); break;
          case M_FIGHT: drawFight(); break;
          case M_LADDER: drawLadder(); break;
          case M_CONTINUE: drawContinue(); break;
          case M_ENDING: drawEnding(); break;
          case M_OVER: drawOver(); break;
          case M_STORY: drawStory(); break;
          default: break;
        }
        gfx.present();
      }

      /* ===== DEV =====
         Under ?dev: start=fight with p1, p2, stage, seed, level and auto=1 (the AI
         plays both sides), start=ladder with p1 and rung, start=select. */
      const seedArg = con.dev ? con.arg("seed") : null;
      rng.seed(seedArg ? (parseInt(seedArg, 10) >>> 0) : 20261108);
      if (con.dev) {
        S.over = con.arg("over") === "1";
        S.auto = con.arg("auto") === "1";
        const start = con.arg("start");
        S.devReveal = con.arg("reveal") === "1" || con.arg("p1") === "redacted" || con.arg("p2") === "redacted";
        const p1 = fighterById(con.arg("p1")) ? con.arg("p1") : "excel";
        const p2 = fighterById(con.arg("p2")) ? con.arg("p2") : "audit";
        const stg = stageById(con.arg("stage")) ? con.arg("stage") : fighterById(p2).stage;
        const lvA = con.arg("level"), level = lvA ? (parseInt(lvA, 10) | 0) : 3;
        if (start === "secret") {
          S.kind = K_ARCADE; S.p1 = fighterById(p1).playable ? p1 : "excel"; S.order = arcadeOrder(S.p1);
          S.rung = 3; S.appeals = A.ladder.appeals; S.bonusSeen = 1; S.cleanAudits = 3; S.secretOffered = true; S.secretPreview = true;
          go(M_SECRET);
        }
        else if (start === "margin") go(M_MARGIN);
        else if (start === "fight") startFight(p1, p2, stg, K_VERSUS, level);
        else if (start === "practice") startFight(p1, p2, stg, K_PRACTICE, -1);
        else if (start === "ladder" || start === "laddercard") { S.kind = K_ARCADE; S.p1 = p1; S.appeals = A.ladder.appeals; S.order = arcadeOrder(p1); S.rung = con.arg("rung") ? (parseInt(con.arg("rung"), 10) | 0) : 0; if (start === "laddercard") go(M_LADDER); else startRung(); }
        else if (start === "bonus") { S.kind = K_ARCADE; S.p1 = fighterById(p1).playable ? p1 : "excel"; S.stage = stageById(con.arg("stage")) ? con.arg("stage") : fighterById(S.p1).stage; S.order = arcadeOrder(S.p1); S.appeals = A.ladder.appeals; S.rung = A.ladder.bonus.after[con.arg("tier") === "1" ? 1 : 0]; go(M_BONUS); }
        else if (start === "continue" || start === "over") {
          S.kind = K_ARCADE; S.p1 = fighterById(p1).playable ? p1 : "excel"; S.order = arcadeOrder(S.p1);
          S.rung = con.arg("rung") ? parseInt(con.arg("rung"), 10) | 0 : 0; if (S.rung < 0) S.rung = 0; if (S.rung > 7) S.rung = 7;
          S.appeals = con.arg("appeals") === null ? A.ladder.appeals : parseInt(con.arg("appeals"), 10) | 0;
          if (S.appeals < 0) S.appeals = 0; if (S.appeals > A.ladder.bonus.maxAppeals) S.appeals = A.ladder.bonus.maxAppeals;
          S.p2 = rungOpponent(); S.stage = stageById(con.arg("stage")) ? con.arg("stage") : fighterById(S.p2).stage;
          go(start === "continue" && S.appeals > 0 ? M_CONTINUE : M_OVER);
        }
        else if (start === "story" || start === "ending") { S.p1 = fighterById(p1).playable ? p1 : "excel"; S.order = arcadeOrder(S.p1); S.appeals = A.ladder.appeals; go(start === "story" ? M_STORY : M_ENDING); }
        else if (start === "gallery") go(M_GALLERY);
        else if (start === "select") { S.kind = K_VERSUS; go(M_SELECT); }
        else go(M_TITLE);
      } else go(M_TITLE);

      /* ===== RETURN ===== */
      function stateDigest(out) {
        let i = 0;
        out[i++] = S.mode; out[i++] = S.t; out[i++] = FT.phase; out[i++] = FT.pt; out[i++] = FT.round; out[i++] = FT.ticks; out[i++] = FT.hitstop; out[i++] = FT.camX;
        for (let k = 0; k < 2; k++) {
          const f = P[k];
          if (!f) { for (let q = 0; q < 14; q++) out[i++] = 0; continue; }
          out[i++] = f.x; out[i++] = f.y; out[i++] = f.vx; out[i++] = f.vy; out[i++] = f.hp; out[i++] = f.s; out[i++] = f.st;
          out[i++] = f.si; out[i++] = f.sk; out[i++] = f.face; out[i++] = f.frame; out[i++] = f.combo; out[i++] = f.wins; out[i++] = f.stun;
        }
        out[i++] = S.storyPage; out[i++] = S.dossier; out[i++] = S.paused ? 1 : 0;
        out[i++] = SHOTS.length;
        for (let k = 0; k < SHOTS.length && k < 6; k++) { out[i++] = SHOTS[k].x; out[i++] = SHOTS[k].life; }
        if (S.kind === K_PRACTICE) {
          out[i++] = TRAIN.dummy; out[i++] = TRAIN.drill; out[i++] = TRAIN.display; out[i++] = TRAIN.row; out[i++] = TRAIN.guarded ? 1 : 0;
          out[i++] = TRAIN.damage; out[i++] = TRAIN.best; out[i++] = TRAIN.hits; out[i++] = TRAIN.quiet;
          out[i++] = TRAIN.head; out[i++] = TRAIN.count; out[i++] = TRAIN.last;
          for (let k = 0; k < 8; k++) out[i++] = TRAIN.inputs[k];
        }
        out[i++] = S.kind; out[i++] = S.menu; out[i++] = S.pick; out[i++] = S.cur[0]; out[i++] = S.cur[1];
        out[i++] = S.stageSel; out[i++] = S.vsLevel; out[i++] = S.setupRow; out[i++] = S.setupOpponent;
        out[i++] = fighterById(S.p1).index; out[i++] = fighterById(S.p2).index;
        if (FT.phase === PH_FINALE && FT.finFx >= 6) out[i++] = FT.finFx;
        if (S.mode === M_RESULT) out[i++] = S.resultRow;
        if (S.mode === M_CONTINUE || S.mode === M_OVER || S.mode === M_LADDER || S.mode === M_SECRET || S.mode === M_MARGIN) out[i++] = S.flowReady ? 1 : 0;
        if (S.kind === K_ARCADE) { out[i++] = S.rung; out[i++] = S.appeals; out[i++] = S.bonusSeen; }
        if (S.mode === M_BONUS) {
          out[i++] = BONUS.tier; out[i++] = BONUS.t; out[i++] = BONUS.time; out[i++] = BONUS.opened; out[i++] = BONUS.phase; out[i++] = BONUS.power;
          out[i++] = BONUS.charging ? 1 : 0; out[i++] = BONUS.ready ? 1 : 0; out[i++] = BONUS.started ? 1 : 0;
          out[i++] = BONUS.strike; out[i++] = BONUS.attack; out[i++] = BONUS.hitY; out[i++] = BONUS.done; out[i++] = BONUS.resultT; out[i++] = BONUS.x;
        }
        if (S.kind === K_PRACTICE && (TRAIN.guide >= 0 || TRAIN.pick)) {
          out[i++] = TRAIN.guide; out[i++] = TRAIN.pick; out[i++] = TRAIN.guideCount; out[i++] = TRAIN.guideT;
        }
        if (S.kind === K_PRACTICE && TRAIN.pattern >= 0) { out[i++] = TRAIN.pattern; out[i++] = TRAIN.patternWait; out[i++] = TRAIN.patternCount; }
        for (let k = 0; k < 2; k++) if (P[k] && P[k].s === ST_THROW) { out[i++] = k; out[i++] = P[k].throwKind; out[i++] = P[k].throwBreak; out[i++] = P[k].breakAt; }
        if (S.kind === K_PRACTICE && TRAIN.display === 4) {
          out[i++] = TRAIN.timeHead; out[i++] = TRAIN.timeCount; out[i++] = TRAIN.contactMask;
          for (let k = 0; k < 64; k++) { out[i++] = TRAIN.time0[k]; out[i++] = TRAIN.time1[k]; }
        }
        if (S.cleanAudits || S.appealed || S.secretOffered || S.secretCheated || S.secretPreview || S.devReveal || SAVE.secret) {
          out[i++] = S.cleanAudits; out[i++] = S.appealed ? 1 : 0; out[i++] = S.secretOffered ? 1 : 0;
          out[i++] = S.secretBattle ? 1 : 0; out[i++] = S.secretOutcome; out[i++] = S.secretCheated ? 1 : 0;
          out[i++] = S.secretPreview ? 1 : 0; out[i++] = S.devReveal ? 1 : 0; out[i++] = SAVE.secret;
        }
        if (STATS.settlements || SAVE.settlements) { out[i++] = STATS.settlements; out[i++] = SAVE.settlements; }
        if (CLERK.hits || CLERK.t || CLERK.seen || SAVE.clerk) { out[i++] = CLERK.hits; out[i++] = CLERK.t; out[i++] = CLERK.seen ? 1 : 0; out[i++] = CLERK.side; out[i++] = SAVE.clerk; }
        if (S.kind === K_PRACTICE && TRIAL.index >= 0) { out[i++] = TRIAL.index; out[i++] = TRIAL.step; out[i++] = TRIAL.count; out[i++] = TRIAL.t; out[i++] = TRIAL.fail; out[i++] = TRIAL.face; }
        if (S.mode === M_GALLERY || GALLERY.replay) { out[i++] = GALLERY.pick; out[i++] = GALLERY.replay ? 1 : 0; out[i++] = S.flowReady ? 1 : 0; out[i++] = GALLERY.replay ? fighterById(GALLERY.savedFighter).index : -1; }
        if (SAVE.arcade) out[i++] = SAVE.arcade;
        if (S.paused && S.pauseRival) out[i++] = 100 + P[1].d.index;
        return i;
      }
      function stats() {
        const out = {
          mode: S.mode, phase: FT.phase, round: FT.round, kind: S.kind, rung: S.rung, paused: S.paused, dossier: S.dossier, storyPage: S.storyPage,
          p1: P[0] ? P[0].id : "", p2: P[1] ? P[1].id : "", hp: P[0] ? [P[0].hp, P[1].hp] : [0, 0], wins: P[0] ? [P[0].wins, P[1].wins] : [0, 0],
          states: P[0] ? [P[0].s, P[1].s] : [0, 0],
          impacts: P[0] ? [P[0].impact, P[1].impact] : [],
          fights: STATS.fights, rounds: STATS.rounds, hits: STATS.hits, blocks: STATS.blocks, throws: STATS.throws, throwBreaks: STATS.throwBreaks, specials: STATS.specials,
          finishers: STATS.finishers, timeouts: STATS.timeouts, kos: STATS.kos, combosMax: STATS.combosMax, matches: STATS.matches, lastWinner: STATS.lastWinner,
          shots: SHOTS.length, save: { best: Array.from(SAVE.best), fin: SAVE.fin },
          setup: { p1: S.p1, p2: S.p2, stage: S.stage, level: S.vsLevel, row: S.setupRow, pick: S.pick, cursors: [S.cur[0], S.cur[1]] },
          cpuLevel: P[1] && P[1].pad.ai ? P[1].pad.ai.level : -1,
          training: { dummy: TRAIN.dummy, drill: TRAIN.drill, display: TRAIN.display, row: TRAIN.row, guarded: TRAIN.guarded,
            damage: TRAIN.damage, best: TRAIN.best, hits: TRAIN.hits, move: TRAIN.move, inputs: Array.from(TRAIN.inputs), count: TRAIN.count, head: TRAIN.head },
          finisher: FT.finName, finFx: FT.finFx,
          arcade: { appeals: S.appeals, bonusSeen: S.bonusSeen },
          bonus: { tier: BONUS.tier, time: BONUS.time, opened: BONUS.opened, power: BONUS.power, charging: BONUS.charging, started: BONUS.started, strike: BONUS.strike, done: BONUS.done }
        };
        if (S.kind === K_PRACTICE && (TRAIN.guide >= 0 || TRAIN.pick)) out.lesson = { index: TRAIN.guide, selected: TRAIN.pick, success: TRAIN.guideCount, feedback: TRAIN.guideT };
        if (S.kind === K_PRACTICE && TRAIN.pattern >= 0) out.repeat = { index: TRAIN.pattern, wait: TRAIN.patternWait, count: TRAIN.patternCount };
        if (S.kind === K_PRACTICE && TRAIN.display === 4) out.timing = {head:TRAIN.timeHead, count:TRAIN.timeCount, contact:TRAIN.contactMask,
          left:Array.from(TRAIN.time0), right:Array.from(TRAIN.time1), states:[timingState(P[0]), timingState(P[1])]};
        if (S.kind === K_PRACTICE && TRIAL.index >= 0) out.trial = { index: TRIAL.index, step: TRIAL.step, count: TRIAL.count, feedback: TRIAL.t, failure: TRIAL.fail, face: TRIAL.face };
        if (S.mode === M_GALLERY || GALLERY.replay) out.gallery = { selected: GALLERY.pick, fighter: A.fighters[PLAYABLE[GALLERY.pick]].id, cleared: galleryCleared(GALLERY.pick), reading: GALLERY.replay, ready: S.flowReady };
        if (SAVE.secret) out.save.secret = SAVE.secret;
        if (STATS.settlements) out.settlements = STATS.settlements;
        if (SAVE.settlements) out.save.settlements = SAVE.settlements;
        if (SAVE.clerk) out.save.clerk = SAVE.clerk;
        if (SAVE.arcade) { out.save.arcade = SAVE.arcade; out.arcade.difficulty = ARCADE_NAMES[SAVE.arcade]; }
        if (S.paused && S.pauseRival) out.pausedRival = P[1].id;
        if (CLERK.hits || CLERK.seen) out.clerk = { hits: CLERK.hits, remaining: CLERK.t, seen: CLERK.seen, side: CLERK.side };
        if (S.cleanAudits || S.appealed || S.secretOffered || S.secretCheated || S.secretPreview || S.devReveal || SAVE.secret) out.secret = {
          clean: S.cleanAudits, appealed: S.appealed, offered: S.secretOffered, battle: S.secretBattle, outcome: S.secretOutcome,
          assisted: S.secretCheated || S.god || S.secretPreview, revealed: !!(SAVE.secret & 1), resolved: !!(SAVE.secret & 2), preview: S.devReveal
        };
        return out;
      }
      return HOCUS.run({
        update: update, draw: draw,
        setMuted: function (m) { snd.setMuted(m); },
        destroy: function () { con.teardown(); },
        gesture: function () { snd.poke(); },
        stateDigest: stateDigest,
        key: function (e) {
          if (!con.dev) return;
          const k = e.key;
          if (k === "o" || k === "O") S.over = !S.over;
          if (S.mode !== M_FIGHT) return;
          if (S.kind === K_ARCADE && (k === "g" || k === "G" || k === "e" || k === "E" || k === "t" || k === "T" || k === "u" || k === "U")) S.secretCheated = true;
          if (k === "g" || k === "G") S.god = !S.god;
          if ((k === "e" || k === "E") && FT.phase === PH_FIGHT) P[1].hp = 1;
          if ((k === "t" || k === "T") && FT.phase === PH_FIGHT) FT.ticks = 61;
          if ((k === "u" || k === "U") && FT.phase === PH_FIGHT) { P[1].wins = 1; P[1].hp = 1; }
        }
      }, stateDigest, stats);
    }
  });
})();
