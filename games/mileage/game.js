/* Mileage Allowance - cartridge 03 for the Hocus Pocket console.

   Top-down racing against the HMRC fleet. The camera follows the leader, every lap banks
   business miles at the approved rate, and the last screen of a championship is a tax
   computation that ends in a refund or an amount payable.

   Console shaped. Every pixel goes through con.gfx, every sound through con.snd, every
   position and speed is an int32 in 24.8 fixed point, every colour is a palette index.
   No browser API is named in this file. The console surface is runtime/console-shim.js,
   which this cartridge reaches through the HOCUS global and which Phase 1 deletes.

   Banners in load order: COPY, MANUAL, COVER, TUNING, STATE, PHYSICS, CAMERA, AI,
   UPDATE, DRAW, STEP. */
(function () {
  "use strict";

  /* runtime/console-shim.js and games/mileage/assets.js both load before this file.
     Without the shim there is no console to draw on, so the cartridge registers nothing
     and slot 03 stays empty rather than throwing at page load. */
  if (typeof HOCUS !== "function" || typeof MILEAGE_ASSETS === "undefined") return;

  /* =====================================================================
     COPY
     Menu text. The blurb is the source string; the shell wraps it to four lines of 48.
     Nothing here uses a percent sign or a hash, because the shared 5x7 font has neither.
     ===================================================================== */
  const TITLE = "MILEAGE ALLOWANCE";
  const TAGLINE = "45p a mile for the first ten thousand";
  const BLURB = "Race the HMRC fleet across the desk, the kitchen table and a spreadsheet. " +
    "Stay on screen, bank your miles and fill the meter toward a refund before it fills toward a penalty.";

  /* =====================================================================
     MANUAL
     Authored as plain lines on a 48 column grid, hard limit 53, which is what a 320 px
     screen fits at the shared font's 6 px advance. manual() wraps them into the HTML the
     shell expects; Phase 1 returns the array itself.
     ===================================================================== */
  const MANUAL_HEADS = ["MILEAGE ALLOWANCE", "CONTROLS", "THE CLAIM", "THE PICKUPS", "FALLING OFF", "THE RIVALS", "THE ASSESSMENT"];
  const MANUAL = [
    "MILEAGE ALLOWANCE",
    "THE CAMERA FOLLOWS THE LEADER. IF YOU ARE NOT ON",
    "THE SCREEN, YOU ARE NOT IN THE RACE.",
    "CONTROLS",
    "LEFT RIGHT   STEER. TURNS TIGHTEN WITH SPEED.",
    "UP OR A      ACCELERATE. PRESS IT IN THE LAST SECOND",
    "             BEFORE GO FOR A GOOD START. SIT IN A",
    "             CAR'S WAKE TO BE PULLED ALONG.",
    "DOWN OR B    BRAKE, THEN REVERSE. HOLD IT INTO A",
    "             TURN FOR THE HANDBRAKE. SPARKS MEAN A",
    "             TURBO WHEN YOU LET GO.",
    "C            USE THE PICKUP YOU ARE HOLDING.",
    "SELECT       SHOW OR HIDE THE RACING LINE.",
    "THE CLAIM",
    "EVERY LAP IS 600 BUSINESS MILES. A CAR CLAIMS THE",
    "FIRST 10,000 MILES AT 45P AND THE REST AT 25P, SO",
    "THE FIRST EVENTS OF THE YEAR ARE WORTH THE MOST.",
    "THE MOPED AND THE BICYCLE CLAIM 24P AND 20P FLAT",
    "WITH NO STEP. THEY WIN RACES AND LOSE MONEY.",
    "BENEFIT IN KIND IS CHARGED ON YOUR VEHICLE AT THE",
    "END OF THE GRAND PRIX. THE FAST CAR IS THE",
    "EXPENSIVE ONE. A SPEED CAMERA COSTS 10000P, WHICH",
    "IS A THIRD OF A LAP. ITS LENS BLINKS RED WHILE YOU",
    "ARE OVER ITS LIMIT. LIFT OFF OR PAY.",
    "THE PICKUPS",
    "SIX ON EVERY TRACK, BACK FIVE SECONDS AFTER THEY",
    "ARE TAKEN. HOLD ONE AT A TIME. C USES IT.",
    "FUEL CARD, VAT RECEIPT   A BURST OF SPEED.",
    "TAX DISC                 IGNORES ONE HAZARD.",
    "MILEAGE LOG              300 MILES ON THE SPOT.",
    "BROWN ENVELOPE           OPEN IT AND SEE. A LAP OF",
    "                         MILES, A 4000P PENALTY, A",
    "                         SLOW FIELD, A SLOW YOU, A",
    "                         BOOST OR A DISC.",
    "THE RIVALS PICK UP AND USE THEIRS TOO.",
    "FALLING OFF",
    "OFF THE EDGE AND YOU RESTART AT THE LAST",
    "CHECKPOINT. OFF THE SCREEN AND YOU ARE PUT DOWN",
    "BEHIND THE LEADER, AND THE STRETCH YOU SKIPPED",
    "COMES OFF THAT LAP'S MILES. YOU KEEP EVERY LAP",
    "AND MILE ALREADY BANKED. NOBODY CRASHES. THIS IS",
    "PAPERWORK.",
    "THE RIVALS",
    "AUDITOR              BEST LINE, NO MISTAKES.",
    "FIELD OFFICER        SLOW AND IMMOVABLE.",
    "INFORMATION NOTICE   FASTEST, LEAST CONTROLLED.",
    "COMPLIANCE OFFICER   AIMS AT YOU.",
    "THE ASSESSMENT",
    "ONE RIVAL, ONE TRACK, NO LAPS. EIGHT LIGHTS START",
    "LEVEL. PUT THE RIVAL OFF THE SCREEN AND A LIGHT",
    "GOES YOUR WAY. GO OFF IT AND ONE GOES THEIRS.",
    "THE RIVAL DRIVES A CAR AS GOOD AS YOURS. BEAT IT",
    "IN A GRAND PRIX EVENT TO OPEN THE GRUDGE MATCH."
  ];
  const PRE_STYLE = 'margin:0 0 4px;font-family:"IBM Plex Mono",monospace;font-size:12.5px;' +
    "line-height:1.55;color:var(--muted);white-space:pre-wrap;";

  /* Heading lines open a section, the lines under them keep their authored column
     alignment in a preformatted block. No line carries a character that needs escaping. */
  function manualHTML() {
    let html = "", body = "", open = false;
    for (let i = 0; i < MANUAL.length; i++) {
      const line = MANUAL[i];
      if (MANUAL_HEADS.indexOf(line) >= 0) {
        if (open) html += "<pre style='" + PRE_STYLE + "'>" + body + "</pre></section>";
        html += '<section><h2 class="sec-title">' + line + "</h2>";
        body = ""; open = true;
      } else {
        body += (body ? "\n" : "") + line;
      }
    }
    if (open) html += "<pre style='" + PRE_STYLE + "'>" + body + "</pre></section>";
    return html;
  }

  /* =====================================================================
     PALETTE
     Indices only, never colours. The bank comes from src/palette.js through the
     generated file, and the names are the ones the tool emits. Band 1 to 15 is
     the UI, 16 to 63 the tiles, 64 up the vehicles. The shim resets to its own
     default bank on every launch, so the cartridge loads its own bank twice: at
     the first cover draw, which happens on the menu before any launch, and again
     at the top of create().
     ===================================================================== */
  const A = MILEAGE_ASSETS;
  const PAL = (A && A.ui) || {
    ink: 1, white: 2, mint: 3, amber: 4, dim: 5, bg: 6, red: 7, green: 8,
    greyL: 9, greyM: 10, greyD: 11, blue: 12, orange: 13, shadow: 14, panel: 15
  };
  let palDone = false;
  function loadPalette(g) {
    if (!A || !A.palette) { palDone = true; return; }
    const p = A.palette;
    let idx = 0;
    for (let i = 0; i + 2 < p.length && idx < 256; i += 3) { g.palSet(idx, p[i], p[i + 1], p[i + 2]); idx++; }
    palDone = true;
  }

  /* =====================================================================
     THE CLAIM
     Everything is pence and whole miles. A car claims the first ten thousand
     cumulative miles at 45p and the rest at 25p; a motorcycle claims 24p and a
     bicycle 20p flat, with no step, which is the real tax position and not a
     worse car. Every rate comes from the tool. These three are pure and are
     handed to the unit test through the registration, because a money rule that
     nothing can call directly is a money rule nobody checks.
     ===================================================================== */
  const RATES = A.rates;                       // every money figure, in pence, and the only copy
  const R_FIRST = RATES.mileFirst, R_AFTER = RATES.mileAfter;
  const R_STEP = RATES.taperAt, R_BIK = RATES.bikUnit;

  function claim(miles, rate) {
    if (rate) return miles * rate;                        // flat, no taper
    const first = miles < R_STEP ? miles : R_STEP;
    return first * R_FIRST + (miles - first) * R_AFTER;
  }

  /* Benefit in kind, charged once at the end: band times 400p times events. The
     van pays a flat cash amount per event, because the van benefit is an amount
     and not a band, and the pool car and the two-wheelers pay nothing. */
  function charge(V, events) {
    if (!V) return 0;
    if (V.flat) return V.flat * events;
    return V.band * R_BIK * events;
  }

  /* The rate the next mile earns, for the HUD. */
  function liveRate(V, miles) {
    if (V && V.rate) return V.rate;
    return miles < R_STEP ? R_FIRST : R_AFTER;
  }

  /* =====================================================================
     THE PURE RULES
     Module scope, outside create, so tools/test-mileage.js can load the
     cartridge under node and check them against the tool that produced the
     figures. The shell ignores the key. claim and charge above are the game's
     own and are handed over as they are, never copied.
     ===================================================================== */

  /* con.fx.asr under another name. At module scope there is no console yet, and
     the negative case is exactly what these rules turn on, so the shift is
     named here too rather than left to whatever C does with it. */
  function asr(a, n) { return (a | 0) >> (n | 0); }

  /* Would this claim be accepted as filed? Measured against what this vehicle
     could have earned, never against a fixed figure, so the top rank is
     reachable on a bicycle and is not handed to a saloon for turning up. */
  function rankOf(net, veh, champion) {
    if (net <= 0) return 3;
    if (champion && net >= veh.rankClean) return 0;
    if (net >= veh.rankAccepted) return 1;
    if (net >= veh.rankEnquiry) return 2;
    return 3;
  }

  /* A checkpoint counts only forward, in band order: a band behind the last
     one taken, or the last one again, does nothing, so driving backwards
     through one or reversing over the line adds nothing. A band ahead counts
     whether or not the ones between were taken, and the line judges: it needs
     three quarters of the bands since the last line, which tolerates one miss
     on an eight band circuit as sloppy driving, and it must be crossed forward,
     which the caller says. The order used to be strict, so one missed band
     left a car unable to take any band until the next lap, the line never
     ruled on it, and the tolerance could never fire by driving. The caller
     owns the lap counter; this says when to move it. */
  function lapStep(state, cpIndex, cpCount, forward) {
    if (cpIndex !== 0) {
      if (cpIndex <= state.cp) return false;
      state.cp = cpIndex;
      state.cpRun++;
      return false;
    }
    if (forward === false || state.cp === 0) return false;   // backwards, or the line again without a band between
    state.cp = 0;
    /* Whatever the line decides, the circuit after it is a fresh one, so a
       carry costs the lap it happened on and never the ones after it, and
       neither does the run of bands: left in place after a denial it made the
       same sloppy driving refused on one lap and credited on the next. */
    const run = state.cpRun + 1, carried = state.ported | 0;
    state.cpRun = 0;
    state.ported = 0;
    if (state.lap < 0) { state.lap = 0; state.carried = 0; return false; }   // the start line, not a lap
    /* Three quarters of the bands tolerates one miss, which is sloppy driving
       and not cheating. ported counts the bands the rules carried the car past
       on this lap without it driving them: a rescue that put a trailing car
       back in view, which is the camera working. Those bands count toward the
       three quarters, because the car is charged for them in miles instead:
       the lap is credited and it banks the miles of the bands it drove, so a
       rescue costs exactly the stretch it skipped and nothing more. The rule
       used to deny the lap on any carry, then on two, and measured over forty
       AI races the slowest car in a field was dropped twice a lap and banked
       nothing all race under either. A car must still have driven at least
       half the bands itself, the line included: without that floor a car that
       never moved off the grid was carried round behind the leader, credited
       three laps of nothing, and classified first. The caller reads carried
       from the state it was handed. */
    state.carried = carried;
    /* every band taken, none carried: the lap board's idea of a whole lap */
    state.whole = carried === 0 && run === cpCount ? 1 : 0;
    if (run * 2 < cpCount || (run + carried) * 4 < cpCount * 3) return false;
    return true;
  }

  /* The miles a lap banks once the distance the rules carried the car is
     charged. keep is the fraction of the lap the car drove itself, 24.8, so
     256 is the whole lap and 0 none of it; the caller works it out from the
     carried progress with the console's divide, and this is a multiply and
     a shift. Progress rather than bands, so a rescue that moved a car eight
     pixels past a band costs about eight pixels of miles and not a quarter
     of the lap. */
  function carryMiles(lapMiles, keep) {
    const k = keep < 0 ? 0 : (keep > 256 ? 256 : keep | 0);
    return (lapMiles * k) >> 8;
  }
  /* What the line does to a car's pending wrap and its lap coordinates once
     it has ruled, credited or denied. The path turns a tick or two before or
     after the band rules, so the crossing is held as a pending wrap and the
     path pays it off when it turns: a turn already taken (ahead) is dropped
     because the lap counter takes it over, a turn still to come on the last
     half of the path is held (back) so that it does not add a lap. A denial
     applies the same hold without the lap, a lap down from there; without
     it a car denied before the turn ran a lap ahead in the standings until
     its next line. The furthest point restarts at the line either way, from
     a prog the path has not yet re-based, so it follows the hold: a turn
     paid off or held keeps prog where it is and the new coordinate is a lap
     lower; nothing pending on a low segment, prog moves up a lap on the next
     step, and the coordinate stands as it is. A denied lap takes its carry
     charge with it, because left in place it was added to the next lap's
     and a clean lap after two denied ones could bank nothing. c.lap is the
     lap after the ruling: one more on a credit, the same on a denial. */
  function lineHold(c, ruled, atLine, segHigh, len) {
    /* One hold per turn still to come. A credit cannot repeat before the
       turn, a denial can: a car shoved back out of the line band and in
       again is ruled on again, and a second hold would cost it a lap of
       progress each time with no turn to pay it off. */
    const hold = segHigh && c.back === 0;
    if (ruled) {
      if (c.ahead > 0) { c.ahead = 0; c.far = c.prog - c.lap * len; }
      else if (hold) { c.back++; c.far = c.prog - c.lap * len; }
      else c.far = c.prog - (c.lap - 1) * len;
    } else if (atLine) {
      if (c.ahead > 0) { c.ahead = 0; c.far = c.prog - (c.lap + 1) * len; }
      else if (hold) { c.back++; c.far = c.prog - (c.lap + 1) * len; }
      else c.far = c.prog - c.lap * len;
      c.carriedLen = 0;
    }
  }
  /* Whether car a ranks ahead of car b. A classified place, one or more, is
     final and ranks ahead of any car still racing, which is placed by its
     progress. */
  function ranksAhead(aPlace, aProg, bPlace, bProg) {
    if (aPlace > 0 && bPlace > 0) return aPlace < bPlace;
    if (aPlace > 0) return true;
    if (bPlace > 0) return false;
    return aProg > bProg;
  }
  /* The progress a placement carries a car past the furthest point it had
     reached on the lap. Ground the car drove and then gave up, by reversing
     or by a respawn to its last band, is its own to drive again and is not
     charged when a rescue puts it back there; only the stretch beyond far is
     new. A move backwards is nothing. */
  function carryPast(far, p) { return p > far ? p - far : 0; }

  /* The pool car carries no benefit charge, and the price of that is that a lap
     crossed in last place was not a business journey at all. */
  function poolVoid(position) { return position >= 4; }

  /* Symmetric and clamped, so a rival behind the player is helped exactly as
     much as one ahead is held back, and never by more than the clamp. */
  function rubberBand(progGap) {
    const v = ONE + asr(progGap, BAND_SHIFT);
    return v < BAND_LO ? BAND_LO : (v > BAND_HI ? BAND_HI : v);
  }

  /* A respawn rewrites the within lap part of progress and nothing else, so a
     car a lap down stays a lap down and no mile is ever credited by it. */
  function respawnProg(lap, leaderProg, pathLen) {
    let p = (leaderProg % pathLen) - (SEG >> 1);
    if (p < 0) p = 0;
    return lap * pathLen + p;
  }

  /* =====================================================================
     COVER
     46 x 40 through the console blit path, so the menu exercises the renderer on
     every boot and this file never names a canvas.
     ===================================================================== */
  /* The player's company car and an HMRC van, on the ribbon, sliding across on a
     ninety tick loop. Three shapes and a colour contrast, which is all that reads
     at 46 by 40. The cars are drawn in their own vehicle palette slots, so the
     menu card and the race agree on what each car looks like. */
  const COVER_LOOP = 90;
  function carBase(key) {
    if (!A || !A.vehicles) return 0;
    for (let i = 0; i < A.vehicles.length; i++) if (A.vehicles[i].key === key) return A.vehicles[i].palBase;
    return 0;
  }
  const COVER_YOU = carBase("electric"), COVER_THEM = carBase("diesel");

  function drawCover(g, w, h, tick) {
    if (!palDone) loadPalette(g);
    const t = tick | 0;
    g.clear(PAL.panel);

    /* two gridlines running back to a vanishing gap at the top */
    const midX = w >> 1;
    for (let y = 0; y < 14; y++) {
      const spread = y + 1;                     // they meet at the top, which is the distance
      g.pixel(midX - spread, y, PAL.greyD);
      g.pixel(midX + spread - 1, y, PAL.greyD);
    }

    /* the ribbon of track, with the chequered strip at the finish */
    g.rect(0, 15, w, 13, PAL.greyD);
    g.hline(0, 15, w, PAL.greyM);
    g.hline(0, 27, w, PAL.greyM);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 2; r++) {
        g.rect(w - 8 + ((c & 1) << 2), 16 + r * 6, 4, 6, ((c + r) & 1) ? PAL.white : PAL.ink);
      }
    }

    /* the two cars, the van half a length back and off the line */
    const loop = t % COVER_LOOP;
    const lead = -10 + ((loop * (w + 16)) >> 6);
    coverCar(g, lead, 17, COVER_YOU, 0);
    coverCar(g, lead - 11, 21, COVER_THEM, (t % 20) < 10 ? 1 : 0);

    /* the meter along the bottom, five toward a refund and three toward a penalty */
    for (let i = 0; i < 8; i++) {
      let col = i < 5 ? PAL.green : PAL.red;
      if (i === 4 && ((t >> 4) & 1)) col = PAL.white;
      g.rect(3 + i * 5, h - 5, 4, 3, col);
    }
  }

  function coverCar(g, x, y, base, lamps) {
    if (x < -10 || x > 60) return;
    g.rect(x, y, 8, 6, PAL.ink);
    g.rect(x + 1, y + 1, 6, 4, base + 1);
    g.rect(x + 2, y + 2, 3, 2, base + 4);
    if (lamps) { g.pixel(x + 7, y + 1, base + 8); g.pixel(x + 7, y + 4, base + 8); }
  }

  /* =====================================================================
     TUNING
     Constants that are not vehicle specific. Every vehicle number lives in
     src/vehicles.js and reaches this file through assets.js, never retyped here.
     Values are 24.8 unless the name says ticks, and one pixel is 256 units.
     ===================================================================== */
  const ONE = 256;

  /* World. 64 x 48 tiles of 16 px is 1024 x 768, which is 3.2 screens each way. */
  const TILE = 16, MAP_W = 64, MAP_H = 48;
  const WORLD_W = MAP_W * TILE, WORLD_H = MAP_H * TILE;
  const SCR_W = 320, SCR_H = 240;

  /* Tile attribute flag bits. The tool writes the same bits into assets.js. */
  const F_WALL = 1, F_FALL = 2, F_JUMP = 4, F_ROUGH = 8;
  const F_SLICK = 16, F_HAZARD = 32, F_SPAWN = 64, F_CHECK = 128;

  /* Steering. TURN_REF is a power of two so the speed scaling is a shift, never a
     divide, and a stopped car cannot spin on the spot. */
  const TURN_SHIFT = 10, TURN_REF = 1 << TURN_SHIFT;
  const HANDBRAKE_TURN = 427;                  // 1.67, the only drift mechanic
  const HANDBRAKE_GRIP = 85;                   // 0.33
  const REVERSE_CAP = 85;                      // 0.33 of top speed, backwards
  const CORNER_KICK = 128;                     // half a pixel a tick back out of a corner

  /* Height. GRAV is per tick squared, JUMP_V the launch impulse off a ramp. */
  const GRAV = 24;                             // 0.09 px/tick^2
  /* A ramp is there to clear what is behind it, so the launch is worked out from
     the speed rather than fixed: airtime is 2 vz over gravity, so vz of span
     times gravity over twice the speed covers the span whatever the car. A fast
     car takes a flat arc and a slow one a high one, and both land past the gap.
     The clamps stop a crawling car being fired into orbit. */
  const JUMP_SPAN = 88 * ONE;                  // the distance a ramp is meant to cover
  const JUMP_V_MIN = 300, JUMP_V_MAX = 900;
  const JUMP_MIN = 320;                        // 1.25 px/tick forward to trigger a ramp

  /* Collisions. The wall bounce keeps a quarter of the incoming speed, reversed. */
  const WALL_BOUNCE_SHIFT = 2;
  const CAR_RADIUS = 12 * ONE;                 // centre to centre, car to car
  const KNOCK_MIN = 60;                        // the closing speed a knock has to have to be heard

  /* Pickups, as 24.8 multipliers and tick counts. */
  const BOOST_TOP = 333, BOOST_ACC = 384, BOOST_TICKS = 90;

  /* Play rounds. A drift held for DRIFT_CHARGE ticks at speed pays a short
     turbo when the handbrake is let go; a good start (the throttle first
     pressed in the last START_WINDOW ticks of the countdown) pays one at
     GO; and a car that sits behind another, in its wake, is pulled along. */
  const DRIFT_MIN = 128, DRIFT_CHARGE = 36, DRIFT_BOOST = 54;
  const START_WINDOW = 40, START_BOOST = 70;
  /* skill pays: miles added to the claim for a good start, a drift turbo (the
     first five a race) and a clean lap, itemised on the result card */
  const SK_START = 50, SK_DRIFT = 10, SK_DRIFT_MAX = 5, SK_CLEAN = 50;
  const DRAFT_RANGE = 64 * ONE, DRAFT_WIDTH = 9 * ONE, DRAFT_TOP = 288, DRAFT_ACC = 320, DRAFT_HOLD = 8;

  /* Surfaces. ROUGH and the red tape act on the loss, not on the survivor, so
     doubling the drag really does double what a tick takes away. SLICK_KEEP is
     what a puddle leaves of the sideways speed, which is nearly all of it. */
  const ROUGH_DRAG = 384, ROUGH_TOP = 205, RED_TAPE_DRAG = 512;
  const SLICK_KEEP = 252, SLICK_TICKS = 30;

  /* Car states. */
  const ST_RACE = 0, ST_FALL = 1, ST_DONE = 2;

  /* Camera. The bias is shifted before it is clamped, so 48 px is really 48 px,
     and it saturates at 96 px behind, which is where rule 2 takes over. */
  const CAM_LERP_SHIFT = 3;                    // one eighth per tick
  const BIAS_SHIFT = 1;
  const BIAS_X_MAX = 48 * ONE, BIAS_Y_MAX = 36 * ONE;
  const CAM_X_MAX = (WORLD_W - SCR_W) * ONE, CAM_Y_MAX = (WORLD_H - SCR_H) * ONE;

  /* Rules. Ticks fully off screen before rule 2 fires, and the fall recovery. */
  const OFFSCREEN_TICKS = 12, FALL_TICKS = 45;
  const SAFE_TICKS = 20;                       // grace after a respawn, so a marginal spot cannot loop
  const MARK_TICKS = 90;                       // the YOU marker after a placement, a second and a half
  const POS_HOLD = 12;                         // a place must hold this long before the bar shows it
  const POS_FLASH = 40;                        // and the bar flashes this long when it does
  const CAMERA_FLASH = 3;                      // frames of white when the player trips a speed camera
  const CAMERA_WARN = 96;                      // pixels from a camera within which its lens warns the player
  const MARK_START = 120;                      // and for two seconds after GO, on top of the countdown
  const STALL_TICKS = 150;                     // the rescue runs on half the criterion's window
  const STUCK_WINDOW = 300;                    // and the criterion's own window is measured beside it
  const CLOSE_TICKS = 1800;                    // how long the track stays open after the first car home
  const EDGE_MARGIN = 16;                      // how close to an edge counts as pinned
  const OFF_MARGIN = 8;                        // screen box outside -8 to 328, -8 to 248

  /* Progress. SEG units per path segment, so a 256 segment path fits int32 with
     room for five laps and no overflow path. */
  const SEG_SHIFT = 12, SEG = 1 << SEG_SHIFT;
  /* The tool scales each segment's reciprocal so that distance times reciprocal
     shifts down by this much and lands in 0 to SEG. */
  const RECIP_SHIFT = 16;

  /* The rubber band, clamped symmetrically around the neutral 256. At most 5.86
     either way, which is what "about 6 percent" means everywhere in the plan. */
  const BAND_LO = 241, BAND_HI = 271;

  /* Race flow. The countdown is three notes a second apart and then GO. The grid
     is two by two, staggered back from the line and offset either side of it. */
  /* The AI, all of it. STEER_DEAD is four heading units expressed as a fraction
     of the distance to the target, CORNER_SCALE how much of the top speed one
     heading unit of bend takes away, and BAND_SHIFT how quickly the rubber band
     reaches its clamp: fifteen units of band at about two segments of gap. */
  const STEER_DEAD = 12, AVOID_TICKS = 8, MISTAKE_TICKS = 8;
  /* Turning scales with speed, so a car stopped against a wall cannot steer out
     of it: with the throttle down it would sit there for the rest of the race.
     A rival that has made no progress for AI_STUCK ticks reverses for AI_BACK,
     which gives it the speed it needs to turn, the same thing a person does. */
  const AI_STUCK = 20, AI_BACK = 40, AI_CREEP = 48;   // 0.19 px/tick counts as not moving
  const CAR_LOOK = 30 * ONE, CAR_CLOSE = 18 * ONE;   // how far a rival reads the car in front
  const SHUNT_RANGE = 24 * ONE, SHUNT_TICKS = 12;
  const AI_DRIFT_BEND = 30;
  const AI_PICK_HOLD = 45, AI_PICK_BEND = 16;  // a rival holds a pickup this long, and boosts only on a straight
  const CORNER_SCALE = 4, CORNER_MIN = 96, BAND_SHIFT = 9;
  const AGILE_MAX = 384;                       // the most grip alone adds in a corner
  /* The turn rate a bend is priced against: a vehicle that turns at this rate
     pays the bend as written, one that turns at half of it pays twice. */
  const TURN_BASE = 1024;

  /* Pickups. Held one at a time, C uses the held one, driving over a second
     swaps it. The Mileage Log is the exception and banks itself on contact. */
  const PU_NONE = 0, PU_FUEL = 1, PU_LOG = 2, PU_DISC = 3, PU_VAT = 4, PU_ENV = 5;
  const PU_LETTER = [" ", "F", "M", "T", "V", "E"];
  const PU_NAME = ["", "FUEL CARD", "MILEAGE LOG", "TAX DISC", "VAT RECEIPT", "BROWN ENVELOPE"];
  const PICKUPS_ON_TRACK = 6, PICKUP_BACK = 300, PICKUP_R = 10 * ONE;
  /* A car takes one pickup a pass. The spawn tiles come in blocks of four
     and the spread puts two pickups in each block a tile apart, so a car
     driving through took the first and was made to swap it for the second
     a few pixels on, losing a disc for an envelope it never asked for. For
     three quarters of a second after a take the car takes nothing more, and
     the car behind gets the other one. */
  const PICKUP_COOL = 45;

  /* The brown envelope's six outcomes, in the order the plan lists them. */
  const ENV_MILES = 0, ENV_PENALTY = 1, ENV_RIVALS = 2, ENV_YOU = 3, ENV_BOOST = 4, ENV_DISC = 5;
  const ENV_MILES_WON = RATES.lapMiles;        // a lap of the claim, won in one envelope
  const SLOW_MUL = 205, SLOW_TICKS = 120;      // a fifth off the top speed

  /* Hazards that are not a surface. The tool writes the id into the tile's aux
     byte: 1 is a hard stop, 2 spins you. */
  const HAZ_STOP = 1, HAZ_SPIN = 2;
  const HAZARD_COOLDOWN = 45;                  // ticks before the same car can be caught again
  const SPIN_TICKS = 40, SPIN_RATE = 4 << 8;   // four heading units a tick
  const STOP_KICK = 192;                       // three quarters of a pixel a tick, backwards

  /* Exempt bits on a vehicle: 1 is the ULEZ, 2 is the congestion charge. */
  const EX_ULEZ = 1, EX_ZONE = 2;
  const PROP_CAMERA = 0, PROP_GANTRY = 1, PROP_ZONE = 2;
  const ZONE_R = 24 * ONE;

  const RS_COUNT = 0, RS_RACE = 1, RS_DONE = 2;
  const COUNT_TICKS = 180;
  const FINISH_HOLD = 150;                     // ticks the rivals keep running after you finish
  const STAMP_TICKS = 30;                      // how long the counter says the rate changed

  /* The engine voice, in hertz, and the skid. ENG_LO is the idle note and ENG_HI
     the note at the vehicle's own top speed, so every vehicle uses the same
     range against its own maximum. */
  const ENG_LO = 60, ENG_HI = 320, ENG_VOL = 52;
  const SKID_MIN = 90, SKID_HZ = 240, SKID_VOL = 90;

  /* Particles. A fixed pool, so a race allocates nothing, and lifetimes in ticks.
     PART_DRAG is what a puff of dust keeps of its speed each tick. */
  const PART_MAX = 32, PART_DRAG = 236;
  const SKID_LIFE = 90, DUST_LIFE = 40, SPARK_LIFE = 18, FLUTTER_LIFE = 70;
  const FLUTTER_RISE = 40;                     // the receipt drifts up as it goes
  const DUST_MIN = 128;                        // half a pixel a tick before anything is thrown up
  const DEMO_RESULT_HOLD = 420;                // ticks the attract loop leaves the result up
  const MUSIC_FADE = 30;                       // ticks the track takes to fade out
  const IDLE_ATTRACT = 720;                    // idle ticks on the title before the demonstration race
  const STUCK_MIN = SEG >> 3;                  // and the progress a car must make inside it
  const STUCK_HALF = SEG >> 4;                 // half of it, for the rescue's half window

  /* Screens. M1 runs the race and the bare results; the select screens, the event
     card and the computation arrive with their own tasks. */
  const MODE_TITLE = 0, MODE_RACE = 1, MODE_RESULT = 2;
  const MODE_MODE = 3, MODE_VEH = 4, MODE_TRACK = 5;
  const MODE_EVENT = 6, MODE_TABLE = 7, MODE_COMP = 8, MODE_RIVAL = 9;
  /* Assessment: eight lights, four each way to start, and the first side to hold
     all eight ends it. */
  const LIGHTS = 8, LIGHTS_START = 4;
  /* The save blob: a mark so an empty one is not read as progress, the rivals
     beaten in a championship and the tracks that have been raced. */
  const SAVE_MARK = 0x4D, SV_MARK = 0, SV_RIVALS = 1, SV_TRACKS = 2;
  /* The best championship claim: the net in pence as four little endian bytes,
     then the vehicle it was filed in plus one, so zero means no claim yet, and
     the rank it earned. Shown on the title once a championship has been run. */
  const SV_BEST = 3, SV_BESTV = 7, SV_BESTR = 8;
  /* The best lap on each of the eight tracks, in ticks, two bytes each, zero
     for none yet. Only a lap the player drove whole counts: credited at the
     line and never carried by a rescue. */
  const SV_LAPS = 9;
  const LAP_SHOW = 150;                        // ticks the lap time stays under the bar
  /* Points for a finish, and the ranks a championship can end on. */
  const POINTS = [4, 3, 2, 1];
  const RANKS = ["CLEAN CLAIM", "ACCEPTED AS FILED", "ENQUIRY OPENED", "DISCOVERY ASSESSMENT"];
  /* The three race modes. Grand Prix and Assessment light up with their own
     tasks; until then the row is drawn dim and will not take a press. */
  const RACE_GP = 0, RACE_SINGLE = 1, RACE_ASSESS = 2;
  const MODE_ROWS = ["GRAND PRIX", "SINGLE RACE", "ASSESSMENT"];

  ROM.register({
    id: "mileage",
    title: TITLE,
    tagline: TAGLINE,
    blurb: BLURB,
    status: "playable",
    base: "games/mileage/",
    buttons: { a: "GO", b: "BRAKE", c: "CLAIM" },
    cover: HOCUS.cover(drawCover),
    manual: manualHTML,

    /* Pure money maths, exposed for tools/test-mileage.js. The shell ignores it. */
    money: { claim: claim, charge: charge, liveRate: liveRate },

    /* The rules that are pure arithmetic, in the shape the contract at the top
       of tools/test-mileage.js asks for. claim and charge are the game's own,
       adapted to the contract's argument list rather than copied. */
    pure: {
      claim: claim,
      charge: function (band, flatPerEvent, events) { return charge({ band: band, flat: flatPerEvent }, events); },
      rankOf: rankOf, lapStep: lapStep, poolVoid: poolVoid,
      rubberBand: rubberBand, respawnProg: respawnProg, carryMiles: carryMiles, carryPast: carryPast,
      manualLines: MANUAL, manualHeads: MANUAL_HEADS, lineHold: lineHold, ranksAhead: ranksAhead
    },

    create: function (api) {
      "use strict";
      const con = HOCUS(api);
      const gfx = con.gfx, snd = con.snd;

      /* HOCUS has just reset the palette to the shim's default bank, so the
         cartridge's own bank goes back in before anything is drawn. */
      palDone = false;
      loadPalette(gfx);

      /* =================================================================
         ASSETS
         Every read out of the generated file goes through this block, so the
         shape of assets.js is bound in one place. Names marked provisional are
         agreed with the tool owner and change here and nowhere else.
         ================================================================= */
      const VEH = (A && A.vehicles) || [];      // top, accel, brake, turn, latKeep, mass, colW, colH, money
      const TILES = (A && A.tiles) || null;     // attr four bytes per id, pix 256 bytes per id
      const TRACKS = (A && A.tracks) || [];
      const TILE_ATTR = TILES ? TILES.attr : null;

      /* One sprite per tile id, pointing into the atlas rather than copying it. */
      const TILE_SPR = [];
      if (TILES && TILES.pix) {
        for (let i = 0; i < TILES.count; i++) {
          TILE_SPR.push({ w: TILE, h: TILE, ax: 0, ay: 0, data: TILES.pix.subarray(i << 8, (i + 1) << 8) });
        }
      }

      /* A track as the cartridge uses it. The tool emits flat typed arrays: the
         path as interleaved x and y in 24.8, one heading, length and reciprocal
         per segment, the checkpoint bands as a cell list with a parallel index of
         which checkpoint each cell belongs to, and the four grid slots. The only
         thing built here is the cell to checkpoint lookup, because a lookup is
         cheaper per tick than a search. */
      function loadTrack(key) {
        let t = null;
        for (let i = 0; i < TRACKS.length; i++) if (TRACKS[i].key === key) t = TRACKS[i];
        if (!t) return null;
        const checkOf = new Int16Array(MAP_W * MAP_H).fill(-1);
        for (let i = 0; i < t.checkTiles.length; i++) checkOf[t.checkTiles[i]] = t.checkIndex[i];
        return {
          key: t.key, name: t.name, date: t.date, event: t.event, surface: t.surface,
          laps: t.laps | 0, map: t.map, attr: TILE_ATTR,
          path: t.path, head: t.segHead, len: t.segLen, recip: t.segRecip,
          segs: t.segHead.length, pathLen: t.pathLen,
          checkOf: checkOf, checkProg: t.checkProg, checkCount: t.checkCount,
          spawn: t.spawn, props: t.props || [],
          /* the pickup spawn tiles. Left out of this record when it was first
             written, so TR.t.spawnTiles read undefined and no pickup ever
             appeared on any track: five pickups, the envelope, the boost
             meter and the C button were dead for every race the cartridge
             had run. The counters below are what would have caught it. */
          spawnTiles: t.spawnTiles || []
        };
      }

      /* The path, read through four accessors so the flat arrays stay flat. */
      function segX(i) { return TR.t.path[i << 1]; }
      function segY(i) { return TR.t.path[(i << 1) + 1]; }
      function segH(i) { return TR.t.head[i]; }
      function segL(i) { return TR.t.len[i]; }

      /* =================================================================
         STATE
         ================================================================= */
      const S = {
        tick: 0, mode: MODE_TITLE, presses: 0, paused: false, line: false,
        banText: "", banT: 0, idle: 0, demo: false, over: false, seed: 0, pence: 0,
        /* the mode screen opens on the Grand Prix: it is the mode that opens
           every track and every rival, and the one the computation waits at
           the end of; a fresh cartridge offers Single Race one track */
        modeRow: RACE_GP, veh: 0, track: 0, gp: false, events: 1, event: 0, gpTicks: 0,
        assess: false, rival: 0, lights: LIGHTS_START,
        miles: 0, penalty: 0, gantry: 0, zone: 0, stampT: 0, demoBack: 0,
        lastLap: 0, lapShowT: 0, lapBest: 0, raceBest: 0,
        /* the place readout: the place it shows, the place the race says
           and how long it has said it, and the flash when the shown one
           changes. Draw side only, like the lap board timers. */
        posShown: 0, posCand: 0, posHold: 0, posT: 0, posUp: 0, ovShown: 0, ovCand: 0, ovHold: 0, skStart: 0, skDrift: 0, skClean: 0,
        flashT: 0,                                    // the speed camera's flash, frames left
        assessEnd: 0,                                 // the duel's racing ticks to its last light
        /* The draw side owns stampT, lapShowT, lapBest, the pos fields and
           flashT, and each car's markT: they are set by the rules or by the
           draw, counted down by the draw or by the car step, and read by the
           draw alone. None of them is in the digest and nothing in update()
           or aiStep() reads one, which is what keeps draw() pure with
           respect to the state the replay hashes; a new timer of this kind
           goes on this list. banT is different: the rules set it and the
           race update counts it down, and the results clear it. */
        auto: false
      };
      S.auto = con.dev && con.arg("auto") === "1";
      S.profile = 0;
      if (con.dev) { const pk = con.arg("profile"); if (pk === "0" || pk === "1" || pk === "2" || pk === "3") S.profile = pk.charCodeAt(0) - 48; }
      S.over = con.dev && con.arg("over") === "1";     // the dev overlay from the URL, for a replay that cannot press O

      /* Progress across launches, in the console's save blob. In the emulator it
         is RAM, so it survives a return to the menu and not a reload; the device
         writes the same 256 bytes to flash and the cartridge cannot tell. */
      const SAVE = con.save.read();
      if (SAVE[SV_MARK] !== SAVE_MARK) { SAVE[SV_MARK] = SAVE_MARK; SAVE[SV_RIVALS] = 0; SAVE[SV_TRACKS] = 0; }
      function saveNow() { con.save.write(SAVE); }
      function bestClaim() {
        if (!SAVE[SV_BESTV]) return null;
        const net = (SAVE[SV_BEST] | (SAVE[SV_BEST + 1] << 8) | (SAVE[SV_BEST + 2] << 16) | (SAVE[SV_BEST + 3] << 24)) | 0;
        return { net: net, veh: SAVE[SV_BESTV] - 1, rank: SAVE[SV_BESTR] & 3 };
      }
      /* Called once, on the way to the computation screen. A championship that
         nets more than the one on record replaces it, and the first one filed
         is the record whatever it netted, so the title has something to say. */
      function recordBest() {
        const c = computation(), had = bestClaim();
        if (had && had.net >= c.net) return;
        const n = c.net | 0;
        SAVE[SV_BEST] = n & 255; SAVE[SV_BEST + 1] = (n >> 8) & 255;
        SAVE[SV_BEST + 2] = (n >> 16) & 255; SAVE[SV_BEST + 3] = (n >> 24) & 255;
        SAVE[SV_BESTV] = (cars.length ? cars[0].veh : 0) + 1;
        SAVE[SV_BESTR] = c.rank & 3;
        saveNow();
      }
      function bestLap(i) { return SAVE[SV_LAPS + (i << 1)] | (SAVE[SV_LAPS + (i << 1) + 1] << 8); }
      function setBestLap(i, ticks) {
        const t = ticks > 65535 ? 65535 : ticks;
        SAVE[SV_LAPS + (i << 1)] = t & 255;
        SAVE[SV_LAPS + (i << 1) + 1] = (t >> 8) & 255;
      }
      /* Ticks as minutes, seconds and tenths, the way a lap board prints them. */
      function lapTime(ticks) {
        const tenths = fx.floor(fx.div(ticks, 6)), m = fx.floor(fx.div(tenths, 600));
        const sec = fx.floor(fx.div(tenths, 10)) - m * 60, t = tenths - fx.floor(fx.div(tenths, 10)) * 10;
        return m + ":" + (sec < 10 ? "0" : "") + sec + "." + t;
      }
      function rivalBeaten(k) { return con.dev || (SAVE[SV_RIVALS] & (1 << k)) !== 0; }
      function anyRivalBeaten() { return con.dev || SAVE[SV_RIVALS] !== 0; }
      function trackSeen(i) { return con.dev || (SAVE[SV_TRACKS] & (1 << i)) !== 0 || i === 0; }

      /* The championship: points for the player and for each rival driver, and a
         row per event for the table. Miles and charges live on S and carry. */
      const PTS = [0, 0, 0, 0, 0];             // four rival drivers, then the player
      const YOU = 4;
      const EVENT_ROWS = [];

      /* The seven the player can pick. The eighth is the rival only van, and the
         tool marks it, so the list is read rather than counted. */
      const PICKABLE = [];
      for (let i = 0; i < VEH.length; i++) if (!VEH[i].rival) PICKABLE.push(i);

      /* The rival roster, in the order of the personalities in the AI banner:
         the Auditor in the saloon, the Compliance Officer in the pickup, the
         Field Officer in the HMRC van and the Information Notice on the moped.
         Looked up by key so a reordered vehicle table cannot silently repair it. */
      function vehOf(key) {
        for (let i = 0; i < VEH.length; i++) if (VEH[i].key === key) return i;
        return 0;
      }
      const RIVAL_ORDER = [vehOf("diesel"), vehOf("pickup"), vehOf("hmrcvan"), vehOf("moped")];
      const TR = { t: null };                   // the loaded track, null until a race starts

      /* Tile lookups. x and y are 24.8 world coordinates. Attributes are four
         bytes per tile id: grip and drag as 24.8 retention multipliers, the flag
         bits, and one spare. */
      function cellOf(x, y) {
        const tx = fx.asr(fx.asr(x, 8), 4), ty = fx.asr(fx.asr(y, 8), 4);
        if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return -1;
        return ty * MAP_W + tx;
      }
      function idAt(cell) { return (cell < 0 || !TR.t) ? 0 : TR.t.map[cell]; }
      function aGrip(id) { return TR.t ? TR.t.attr[id << 2] : 0; }
      function aDrag(id) { return TR.t ? TR.t.attr[(id << 2) + 1] : 0; }
      function aFlags(id) { return TR.t ? TR.t.attr[(id << 2) + 2] : 0; }
      function aAux(id) { return TR.t ? TR.t.attr[(id << 2) + 3] : 0; }
      function flagsAt(x, y) {
        const cell = cellOf(x, y);
        return cell < 0 ? F_FALL : aFlags(TR.t.map[cell]);
      }

      /* =================================================================
         PHYSICS
         Grip and drag are kept the way the tool emits them: 24.8 multipliers
         that say how much of the sideways and forward speed survives a tick.
         A grippy surface keeps little sideways speed, so a low latKeep is a lot
         of grip. scaleGrip works on the loss rather than on the survivor, which
         is what lets the handbrake take a third of the grip without inverting.
         ================================================================= */
      const fx = con.fx;

      function scaleGrip(keep, k) {
        let loss = 256 - keep;
        loss = fx.mul(loss, k);
        let v = 256 - loss;
        if (v < 0) v = 0;
        if (v > 255) v = 255;
        return v;
      }
      function scaleDrag(keep, k) { return scaleGrip(keep, k); }

      function makeCar(vi, x, y, h) {
        const V = VEH[vi];
        return {
          /* veh is the body: sprite, palette, collision box, mass, the tax
             position. perf is the vehicle whose top, acceleration, brake, turn
             and grip drive it, and it is the same vehicle except in a head to
             head, where the rival is given the player's. */
          veh: vi, perf: vi, x: x, y: y, vx: 0, vy: 0, h: h, z: 0, vz: 0,
          mass: V ? V.mass : 5,
          slickT: 0, boostT: 0, shield: 0, driftT: 0, draftT: 0,
          lap: 0, cp: 0, cpRun: 0, seg: 0, prog: 0, miles: 0,
          state: ST_RACE, stateT: 0, offT: 0, lastCell: -1,
          band: ONE, held: PU_NONE, place: 0, ai: null, corner: 0, lat: 0, fwd: 0,
          slowT: 0, spinT: 0, hazT: 0, safeT: 0, markT: 0, pickCool: 0, propMask: 0, lastWithin: 0,
          /* back counts line crossings made in reverse and not yet driven
             forward again; ahead is a forward turn of the path the line has
             not yet ruled on. Both keep progress continuous across the line. */
          back: 0, ahead: 0,
          moved: 0,                                   // the rules placed it during this lap: no lap record
          carriedLen: 0,                              // progress units the rules carried it this lap, charged in miles
          far: 0,                                     // the furthest progress it has reached this lap, on the lap's own basis
          whole: 0,                                   // the line found every band taken, set by the rule
          lastProg: 0, prevProg: 0, lapStart: 0, still: 0, stillMax: 0, stuck: 0, winT: 0, winProg: 0,
          bestProg: 0, stallT: 0, ported: 0, winPorted: 0
        };
      }

      /* One car, one tick, in the order the plan sets out. ctl is
         {steer: -1, 0 or 1, throttle, brake}, from the pad or from the AI. */
      function stepCar(c, ctl) {
        const V = VEH[c.veh], P = VEH[c.perf];
        if (!V || !P || !TR.t) return;
        if (c.state === ST_FALL) { stepFall(c); return; }

        /* 1. the surface under the car centre */
        const cell = cellOf(c.x, c.y);
        const id = idAt(cell);
        const fl = cell < 0 ? F_FALL : aFlags(id);
        let keep = fx.mul(aGrip(id), P.latKeep), drag = aDrag(id);
        if (fl & F_ROUGH) drag = scaleDrag(drag, ROUGH_DRAG);
        if (c.slickT > 0) { c.slickT--; keep = SLICK_KEEP; }
        if (c.hazT > 0) c.hazT--;
        if (fl & F_SLICK) c.slickT = SLICK_TICKS;

        /* 2. steering, scaled by speed so a stopped car cannot spin */
        const speed = fx.dist(c.vx, c.vy);
        const ref = speed < TURN_REF ? speed : TURN_REF;
        let turn = (P.turn * ref) >> TURN_SHIFT;
        /* A car with its nose in a corner has no speed, and turning scales with
           speed, so without this it could never point anywhere else: the throttle
           or the brake is being held and the wheels are turning, so the car
           shuffles round at a crawl. An idle car still cannot spin on the spot. */
        if (ctl.brake && ctl.steer !== 0) {
          turn = fx.mul(turn, HANDBRAKE_TURN);
          keep = scaleGrip(keep, HANDBRAKE_GRIP);
        }
        /* the drift turbo: a person's car only, so the rivals' corners stay as
           they were. Held long enough it throws sparks (carParts) and the
           release pays. */
        if (!c.ai) {
          if (ctl.brake && ctl.steer !== 0 && speed > fx.mul(P.top, DRIFT_MIN)) {
            if (++c.driftT === DRIFT_CHARGE) play(SFX.ready);
          } else {
            if (c.driftT >= DRIFT_CHARGE) {
              if (c.boostT < DRIFT_BOOST) c.boostT = DRIFT_BOOST;
              play(SFX.turbo);
              if (c === cars[0] && !S.demo && S.skDrift < SK_DRIFT_MAX) { S.skDrift++; bankMiles(c, SK_DRIFT); }
              spawnPart(P_SPARK, c.x, c.y, -fx.asr(c.vx, 1), -fx.asr(c.vy, 1), SPARK_LIFE);
            }
            c.driftT = 0;
          }
        }
        if (c.spinT > 0) { c.spinT--; c.h = (c.h + SPIN_RATE) & 65535; }
        else if (ctl.steer !== 0) c.h = (c.h + turn * ctl.steer) & 65535;
        const hh = (c.h >> 8) & 255;

        /* 3. decompose into forward and lateral */
        const s = fx.sin(hh), co = fx.cos(hh);
        let fwd = fx.asr(c.vx * co + c.vy * s, 8);
        let lat = fx.asr((-c.vx) * s + c.vy * co, 8);

        /* 4. throttle and brake, both bounded by the surface and the boost */
        let top = P.top, acc = P.accel;
        if (fl & F_ROUGH) top = fx.mul(top, ROUGH_TOP);
        if (c.boostT > 0) { c.boostT--; top = fx.mul(top, BOOST_TOP); acc = fx.mul(acc, BOOST_ACC); }
        /* the wake: a car in front, close and near enough dead ahead */
        let wake = 0;
        for (let i = 0; i < cars.length; i++) {
          const o = cars[i];
          if (o === c || o.state !== ST_RACE || o.z > 0) continue;
          const wx = o.x - c.x, wy = o.y - c.y;
          if (fx.dist(wx, wy) >= DRAFT_RANGE) continue;
          if (fx.asr(co * wx + s * wy, 8) <= 0) continue;
          const side = fx.asr(co * wy - s * wx, 8);
          if ((side < 0 ? -side : side) < DRAFT_WIDTH) wake = 1;
        }
        if (wake) c.draftT = DRAFT_HOLD; else if (c.draftT > 0) c.draftT--;
        if (c.draftT > 0 && ctl.throttle) { top = fx.mul(top, DRAFT_TOP); acc = fx.mul(acc, DRAFT_ACC); }
        if (c.slowT > 0) { c.slowT--; top = fx.mul(top, SLOW_MUL); }
        top = fx.mul(top, c.band);
        if (ctl.throttle) fwd += acc;
        /* a slide with the foot still down is a drift, not a stop: the brake
           bites a quarter as hard, so a person can hold the slide long enough
           for it to charge. Without it the car is at a crawl in ten ticks. */
        if (ctl.brake) fwd -= (!c.ai && ctl.throttle && ctl.steer !== 0) ? fx.asr(P.brake, 2) : P.brake;
        if (fwd > top) fwd = top;
        const rev = -fx.mul(top, REVERSE_CAP);
        if (fwd < rev) fwd = rev;

        /* 5. friction, then 6. recombine */
        lat = fx.mul(lat, keep);
        fwd = fx.mul(fwd, drag);
        c.lat = lat;
        c.fwd = fwd;
        c.vx = fx.asr(fwd * co - lat * s, 8);
        c.vy = fx.asr(fwd * s + lat * co, 8);

        /* 7. height. A ramp only launches a car that is going fast enough. */
        if (c.z > 0 || c.vz !== 0) {
          c.vz -= GRAV;
          c.z += c.vz;
          if (c.z <= 0) { c.z = 0; c.vz = 0; if (c === cars[0]) play(SFX.bump); }
        } else if ((fl & F_JUMP) && fwd > JUMP_MIN) {
          c.vz = fx.clamp(fx.div(JUMP_SPAN * GRAV, fwd << 1) >> 8, JUMP_V_MIN, JUMP_V_MAX);
          c.z = 1;
        }

        /* 8. move and hit the world, one axis at a time so a car slides along a
           wall instead of sticking to it. A car in the air clears walls. */
        const ox = c.x;
        let hit = 0;
        c.x += c.vx;
        if (c.z === 0 && boxWall(c, V)) { c.x = ox; c.vx = fx.asr(-c.vx, WALL_BOUNCE_SHIFT); hit++; }
        const oy = c.y;
        c.y += c.vy;
        if (c.z === 0 && boxWall(c, V)) { c.y = oy; c.vy = fx.asr(-c.vy, WALL_BOUNCE_SHIFT); hit++; }
        /* Both axes blocked is the inside of a corner. Sliding cannot help there
           and a car with no speed cannot steer, so it would sit in the corner for
           the rest of the race. It gets a nudge straight back out instead, which
           is what hitting a corner does to a toy car anyway. */
        if (hit === 2) {
          c.vx = -fx.mul(co, CORNER_KICK);
          c.vy = -fx.mul(s, CORNER_KICK);
          c.corner = 1;                            // the AI reverses out without waiting
        }

        if (c.markT > 0) c.markT--;                    // read by the draw only
        if (c.pickCool > 0) c.pickCool--;
        /* 9. nothing under the car and no height left */
        if (c.safeT > 0) c.safeT--;
        else if (c.z === 0 && boxFall(c, V)) {
          /* A classified car is driving for the crowd, not for a place, so it is
             lifted straight back onto the path. Forty five ticks of falling
             would leave it off the board when the results come up, and a car
             with a place on the board has to be on the board. */
          if (c.place > 0) { placeAtCheckpoint(c, c.cp); return; }
          c.state = ST_FALL; c.stateT = FALL_TICKS; return;
        }

        /* 10. tile effects fire once, on the tick the car enters the cell */
        const now = cellOf(c.x, c.y);
        if (now !== c.lastCell) { c.lastCell = now; enterCell(c, now); }
      }

      /* The four corners of the collision box, which is not the sprite box. */
      function boxWall(c, V) {
        const hw = (V.colW * ONE) >> 1, hh = (V.colH * ONE) >> 1;
        return ((flagsAt(c.x - hw, c.y - hh) | flagsAt(c.x + hw, c.y - hh) |
                 flagsAt(c.x - hw, c.y + hh) | flagsAt(c.x + hw, c.y + hh)) & F_WALL) !== 0;
      }
      function boxFall(c, V) {
        const hw = (V.colW * ONE) >> 1, hh = (V.colH * ONE) >> 1;
        return ((flagsAt(c.x - hw, c.y - hh) & flagsAt(c.x + hw, c.y - hh) &
                 flagsAt(c.x - hw, c.y + hh) & flagsAt(c.x + hw, c.y + hh)) & F_FALL) !== 0;
      }

      /* Off the edge: forty five ticks of recovery, then back on the path at the
         last checkpoint the car passed, facing along it. Nothing is credited. */
      function stepFall(c) {
        c.vx = 0; c.vy = 0; c.z = 0; c.vz = 0;
        if (--c.stateT > 0) return;
        c.state = ST_RACE;
        placeAtCheckpoint(c, c.cp);
      }

      function enterCell(c, cell) {
        if (cell < 0) return;
        const id = idAt(cell);
        const fl = aFlags(id);
        if (fl & F_CHECK) crossCheck(c, cell);
        if (fl & F_HAZARD) hitHazard(c, aAux(id));
      }

      /* A hazard fires once, on the tick the car enters the cell. A tax disc is
         spent to ignore one, which is the whole of what the disc does. */
      function hitHazard(c, id) {
        /* A hard stop that can fire on every tile of a hazard patch would hold a
           car against it for the rest of the race, which is what happens when a
           patch sits on the racing line. One hit, then the car is through it. */
        if (c.hazT > 0) return;
        c.hazT = HAZARD_COOLDOWN;
        if (c.shield) {
          c.shield = 0;
          if (c === cars[0]) banner("TAX DISC SPENT", 50);
          return;
        }
        if (id === HAZ_STOP) {
          const hh = (c.h >> 8) & 255;
          c.vx = -fx.mul(fx.cos(hh), STOP_KICK);
          c.vy = -fx.mul(fx.sin(hh), STOP_KICK);
          if (c === cars[0]) { banner("REF ERROR", 50); play(SFX.collide); }
        } else if (id === HAZ_SPIN) {
          c.spinT = SPIN_TICKS;
          if (c === cars[0]) banner("CIRCULAR REFERENCE", 60);
        }
      }

      /* The one place miles are added. A lap adds six hundred, a mileage log three
         hundred and an envelope six hundred; a respawn adds nothing, which is the
         whole point of rule 2. */
      function bankMiles(c, n) {
        if (S.assess) return;                          // the duel has no miles: a log pickup is nothing there
        const V = VEH[c.veh];
        c.miles += n;
        if (c !== cars[0]) return;
        const before = S.miles;
        S.miles += n;
        play(SFX.miles);
        /* the taper crosses in play, so the counter says so for half a second */
        const step = R_STEP;
        if (!(V && V.rate) && before < step && S.miles >= step) { S.stampT = STAMP_TICKS; play(SFX.rate); }
      }

      /* Car to car, resolved in index order after every car has moved, so the
         outcome does not depend on who was looked at first. Mass decides who
         moves and nothing is ever destroyed. */
      function bumpCars() {
        for (let i = 0; i < cars.length; i++) {
          for (let j = i + 1; j < cars.length; j++) {
            const a = cars[i], b = cars[j];
            if (a.state === ST_FALL || b.state === ST_FALL) continue;
            const dx = b.x - a.x, dy = b.y - a.y;
            const d = fx.dist(dx, dy);
            if (d >= CAR_RADIUS || d === 0) continue;
            const push = CAR_RADIUS - d, tot = a.mass + b.mass;
            const ax = fx.div(dx, d), ay = fx.div(dy, d);       // unit normal in 24.8
            const sa = fx.div(b.mass, tot), sb = ONE - sa;
            a.x -= fx.mul(fx.mul(ax, push), sa);
            a.y -= fx.mul(fx.mul(ay, push), sa);
            b.x += fx.mul(fx.mul(ax, push), sb);
            b.y += fx.mul(fx.mul(ay, push), sb);
            const rel = fx.mul(b.vx - a.vx, ax) + fx.mul(b.vy - a.vy, ay);
            if (rel >= 0) continue;                              // already separating
            const imp = fx.asr(-rel, 2);                             // a quarter of the closing speed
            a.vx -= fx.mul(fx.mul(ax, imp), sa); a.vy -= fx.mul(fx.mul(ay, imp), sa);
            b.vx += fx.mul(fx.mul(ax, imp), sb); b.vy += fx.mul(fx.mul(ay, imp), sb);
            if (imp > KNOCK_MIN) {
              const mx = a.x + fx.asr(dx, 1), my = a.y + fx.asr(dy, 1);
              spawnPart(P_SPARK, mx, my, fx.asr(ax, 1), fx.asr(ay, 1), SPARK_LIFE);
              if (a === cars[0] || b === cars[0]) play(SFX.collide);
            }
          }
        }
      }

      /* =================================================================
         AUDIO
         Every effect is data: rows of [dt, channel, frequency, length, volume,
         envelope], where dt is the delay in ticks since the row before it. The
         console holds a schedule and never a name for any of this, so the whole
         sound of the game lives in the cartridge where it belongs.
         Channels: 0 and 1 pulse, 2 the bright voice, 3 the percussive one.
         ================================================================= */
      const SFX = {
        count:   [[0, 1, 220, 8, 120, 1]],
        go:      [[0, 1, 440, 14, 150, 1]],
        lap:     [[0, 2, 523, 8, 130, 1], [6, 2, 698, 10, 130, 1]],
        final:   [[0, 2, 523, 6, 130, 1], [5, 2, 587, 6, 130, 1], [5, 2, 659, 6, 130, 1], [5, 2, 784, 12, 140, 1]],
        miles:   [[0, 2, 784, 6, 110, 1]],
        pickup:  [[0, 1, 880, 4, 120, 1], [4, 1, 1174, 4, 120, 1], [4, 1, 1568, 6, 130, 1]],
        boost:   [[0, 0, 330, 4, 120, 0], [0, 1, 494, 4, 100, 0], [4, 0, 392, 4, 120, 0],
                  [0, 1, 587, 4, 100, 0], [4, 0, 466, 4, 120, 0], [0, 1, 698, 4, 100, 0],
                  [4, 0, 554, 4, 120, 0], [0, 1, 831, 4, 100, 0], [4, 0, 659, 8, 130, 0],
                  [0, 1, 988, 8, 110, 0]],
        penalty: [[0, 1, 110, 12, 150, 0], [12, 1, 104, 12, 150, 0]],
        charge:  [[0, 1, 147, 8, 120, 0], [8, 1, 139, 10, 120, 0]],
        collide: [[0, 3, 90, 2, 120, 1], [0, 1, 196, 3, 140, 1], [3, 1, 147, 3, 140, 1]],
        bump:    [[0, 3, 120, 4, 110, 1]],
        rate:    [[0, 1, 659, 6, 130, 1], [8, 1, 622, 8, 130, 1]],
        finish:  [[0, 0, 523, 6, 140, 1], [6, 1, 659, 6, 140, 1], [6, 0, 784, 6, 140, 1],
                  [6, 1, 1047, 6, 140, 1], [6, 2, 880, 8, 140, 1], [8, 0, 1047, 20, 150, 1]],
        ready:   [[0, 1, 1047, 3, 110, 1], [3, 1, 1319, 4, 110, 1]],
        turbo:   [[0, 0, 330, 4, 120, 0], [0, 1, 659, 4, 110, 0], [4, 0, 494, 4, 120, 0], [0, 1, 988, 6, 110, 0]],
        light:   [[0, 0, 523, 10, 130, 1], [0, 0, 784, 10, 130, 1]],
        lost:    [[0, 0, 784, 10, 130, 1], [0, 0, 523, 10, 130, 1]],
        pass:    [[0, 1, 784, 3, 120, 1], [3, 1, 1047, 3, 120, 1], [3, 1, 1568, 5, 130, 1]],
        passed:  [[0, 1, 392, 4, 120, 0], [4, 1, 294, 6, 120, 0]],
        /* the two ways a computation ends: a refund climbs, a payable sinks */
        refund:  [[0, 0, 523, 6, 130, 1], [6, 1, 659, 6, 130, 1], [6, 0, 784, 6, 130, 1],
                  [6, 1, 1047, 10, 140, 1], [10, 2, 1319, 16, 140, 1]],
        payable: [[0, 1, 330, 8, 140, 0], [8, 1, 311, 8, 140, 0], [8, 1, 294, 8, 140, 0],
                  [8, 0, 220, 18, 150, 0], [0, 3, 80, 6, 110, 1]],
        move:    [[0, 1, 660, 3, 80, 1]],
        confirm: [[0, 1, 880, 3, 100, 1], [4, 1, 1320, 5, 110, 1]]
      };
      function play(rows) { snd.seq(rows); }

      /* The engine is one continuous voice, retuned every tick from the car's own
         forward speed, with the duty stepping at three thresholds so a van and a
         bicycle do not sound the same. */
      function engineVoice() {
        const you = cars.length ? cars[0] : null;
        const V = you ? VEH[you.veh] : null;
        if (!you || !V || S.paused || S.mode !== MODE_RACE) { snd.silence(0); snd.silence(3); return; }
        const sp = fx.dist(you.vx, you.vy);
        const hz = ENG_LO + (fx.div((ENG_HI - ENG_LO) * sp, V.top) >> 8);
        const q = V.top >> 2;
        const duty = sp > q * 3 ? 3 : (sp > q * 2 ? 2 : (sp > q ? 1 : 0));
        snd.engine(0, hz, ENG_VOL, duty);

        /* the tyres, gated on how far sideways the car is travelling */
        const lat = fx.abs(you.lat);
        if (lat < SKID_MIN || you.z > 0) { snd.silence(3); return; }
        const over = fx.clamp((lat - SKID_MIN) >> 2, 0, SKID_VOL);
        snd.engine(3, SKID_HZ + (over << 2), over, 0);
      }

      /* =================================================================
         MUSIC
         A chip loop, as data. Sixty four steps of seven ticks is four bars at
         about 129 beats a minute, one pattern per voice, each entry a rest or
         [hertz, steps, volume, envelope]. It plays only while the cartridge has
         no stream track, so a generated race.mp3 replaces it and nothing else
         changes. In a race the engine holds channel 0 and the tyres channel 3,
         so the loop there is the bass on the triangle and the hook on pulse 1;
         on the title the stabs and the hats join in on the other two. Effects
         share the channels and cut a note that is sounding, as on a chip.
         ================================================================= */
      const MUS_STEP = 7, MUS_STEPS = 64;
      /* the pitches used, in hertz, rounded to what the synth is given */
      const G2 = 98, A2 = 110, C3 = 131, D3 = 147, E3 = 165, F3 = 175, G3 = 196, A3 = 220, B3 = 247;
      const D4 = 294, E4 = 330, F4 = 349, G4 = 392, A4 = 440, B4 = 494, C5 = 523, E5 = 659;
      const F2 = 87;
      /* A pattern is a sparse list of [step, hertz, steps, volume, envelope],
         unrolled into a table of sixty four once at create, so a tick reads a
         slot and never searches. */
      function unroll(rows) {
        const t = new Array(MUS_STEPS).fill(null);
        for (let i = 0; i < rows.length; i++) t[rows[i][0]] = rows[i];
        return t;
      }
      /* Bass: root, octave, fifth, octave, bouncing in eighths. A minor twice, then F, then G. */
      function bassBar(bar, root, oct, fifth, last) {
        const b = bar << 4;
        return [[b, root, 1, 84, 0], [b + 2, oct, 1, 72, 0], [b + 4, fifth, 1, 84, 0], [b + 6, oct, 1, 72, 0],
                [b + 8, root, 1, 84, 0], [b + 10, oct, 1, 72, 0], [b + 12, fifth, 1, 84, 0], [b + 14, last, 1, 72, 0]];
      }
      const MUS_BASS = unroll([].concat(
        bassBar(0, A2, A3, E3, G3), bassBar(1, A2, A3, E3, G3),
        bassBar(2, F2, F3, C3, E3), bassBar(3, G2, G3, D3, B3)));
      /* The hook: skips up a fourth, answers, and repeats over the second half a step down. */
      const MUS_LEAD = unroll([
        [0, E4, 2, 62, 2], [2, A4, 2, 62, 2], [6, E4, 1, 56, 2], [7, G4, 1, 56, 2], [8, A4, 4, 62, 2], [13, G4, 1, 50, 2], [14, E4, 2, 56, 2],
        [16, C5, 2, 62, 2], [18, B4, 2, 58, 2], [20, A4, 2, 58, 2], [22, G4, 2, 58, 2], [24, E4, 6, 62, 2],
        [32, D4, 2, 62, 2], [34, G4, 2, 62, 2], [38, D4, 1, 56, 2], [39, F4, 1, 56, 2], [40, G4, 4, 62, 2], [45, F4, 1, 50, 2], [46, D4, 2, 56, 2],
        [48, A4, 2, 62, 2], [50, G4, 2, 58, 2], [52, F4, 2, 58, 2], [54, E4, 2, 58, 2], [56, D4, 4, 62, 2], [60, E4, 2, 56, 2], [62, G4, 2, 56, 2]
      ]);
      /* Title only: offbeat chord stabs on pulse 0 and hats with a snare on the noise. */
      function stabBar(bar, a, b, c) {
        const s = bar << 4;
        return [[s + 2, a, 1, 40, 1], [s + 6, b, 1, 40, 1], [s + 10, c, 1, 40, 1], [s + 14, b, 1, 40, 1]];
      }
      const MUS_STAB = unroll([].concat(
        stabBar(0, A4, C5, E5), stabBar(1, A4, C5, E5), stabBar(2, F4, A4, C5), stabBar(3, G4, B4, D4 << 1)));
      const MUS_HAT = unroll((function () {
        const rows = [];
        for (let s = 0; s < MUS_STEPS; s += 2) rows.push([s, (s & 15) === 4 || (s & 15) === 12 ? 90 : 900, 1, (s & 15) === 4 || (s & 15) === 12 ? 70 : 30, 1]);
        return rows;
      })());
      const MUS_ROW = [0, 0, 0, 0, 0, 0];         // one row, reused: no allocation per note
      const MUS_STEP_LAST = 6;                     // the final lap runs a sixth faster
      let musTick = 0, musStep = 0, musLen = MUS_STEP;
      function musVoice(table, ch) {
        const n = table[musStep];
        if (!n) return;
        MUS_ROW[0] = 0; MUS_ROW[1] = ch; MUS_ROW[2] = n[1];
        MUS_ROW[3] = n[2] * musLen - 1; MUS_ROW[4] = n[3]; MUS_ROW[5] = n[4];
        snd.seq([MUS_ROW]);
      }
      /* Called once a tick. on says whether music belongs on this screen, full
         whether all four voices are free (the title) or only two (a race). On
         the player's final lap the step shortens, the oldest trick a racing
         game has, and it is read at each step so the change lands on a beat. */
      function chipMusic(on, full) {
        if (MUSIC || !on) { musTick = 0; musStep = 0; musLen = MUS_STEP; return; }
        if (musTick === 0) {
          const last = S.mode === MODE_RACE && race.limit > 0 && cars.length && cars[0].lap + 1 >= race.limit;
          musLen = last ? MUS_STEP_LAST : MUS_STEP;
          musVoice(MUS_BASS, 2);
          musVoice(MUS_LEAD, 1);
          if (full) { musVoice(MUS_STAB, 0); musVoice(MUS_HAT, 3); }
        }
        if (++musTick >= musLen) { musTick = 0; if (++musStep >= MUS_STEPS) musStep = 0; }
      }

      /* =================================================================
         PROGRESS, CHECKPOINTS AND LAPS
         prog is lap * pathLen + seg * SEG + the distance into the segment, all
         int32. It is the leader test and the position sort, computed once a tick.
         ================================================================= */
      function segCount() { return TR.t ? TR.t.segs : 1; }
      function pathLen() { return TR.t ? TR.t.pathLen : SEG; }

      /* Walk the car onto the segment it is actually on, forwards or back, then
         scale the distance into it with the tool's reciprocal so no tick divides.
         The reciprocal is scaled so that the product shifts down by RECIP_SHIFT.
         The line is where the path wraps, and a car that reverses over it has
         given up a few pixels, not gained a lap: without the back count its
         progress jumped to the end of the lap, which made a player idling
         behind the line the leader by a lap, dragged every rival in front of
         it back by rule 2, and charged it every camera on the circuit in one
         tick. A backward crossing is paid off by the next forward one, so a
         lap is still only ever credited by checkpoint zero in order. The path
         also turns a tick or two before or after the line band rules on the
         lap, so a forward turn the line has not ruled on yet is carried as
         ahead until it does: credited, the lap counter takes it over; denied,
         it is dropped and the car is a lap down from that tick, as the rule
         intends. Without it the leader read a lap behind for those ticks on
         every crossing and the camera flicked toward the second car. */
      function updateProgress(c) {
        const n = segCount();
        let guard = 4, along = 0, i = c.seg;
        while (guard-- > 0) {
          along = fx.asr((c.x - segX(i)) * fx.cos(segH(i)) + (c.y - segY(i)) * fx.sin(segH(i)), 8);
          if (along >= segL(i)) {
            if (i + 1 >= n) { i = 0; if (c.back > 0) c.back--; else c.ahead = 1; } else i = i + 1;
            continue;
          }
          if (along < 0) {
            if (i === 0) { i = n - 1; if (c.ahead > 0) c.ahead = 0; else c.back++; } else i = i - 1;
            continue;
          }
          break;
        }
        c.seg = i;
        if (along < 0) along = 0;
        if (along > segL(i)) along = segL(i);
        let within = fx.asr(along * TR.t.recip[i], RECIP_SHIFT);
        if (within > SEG - 1) within = SEG - 1;
        if (within < 0) within = 0;
        c.prog = (c.lap + c.ahead - c.back) * pathLen() + i * SEG + within;
        /* the furthest the car has been on this lap, measured from the lap's
           own line: a carry is charged only past it */
        const fw = c.prog - c.lap * pathLen();
        if (fw > c.far) c.far = fw;
      }

      /* Rule 5. A checkpoint counts only forward in band order, the line only
         crossed forward, and checkpoint zero closes a lap once three quarters of
         the bands have been taken since the last one, the carried ones paid for
         in miles. */
      function crossCheck(c, cell) {
        if (c.state === ST_DONE) return;              // a car that has finished banks nothing more
        const k = TR.t.checkOf[cell];
        if (k < 0) return;
        /* Read before the step, because the step rewrites them: a line crossed
           in order on a real lap that banks nothing is a circuit denied, and
           which rule denied it is what the tuning pass wants to know. */
        const n = TR.t.checkCount;
        /* the line counts only crossed forward, read from the velocity against
           the path's first segment, so reversing over it adds nothing */
        let forward = true;
        if (k === 0) {
          const h0 = segH(0);
          forward = (c.vx * fx.cos(h0) + c.vy * fx.sin(h0)) > 0;
        }
        const atLine = k === 0 && forward && c.cp !== 0 && c.lap >= 0;
        const carried = c.ported, lapBefore = c.lap;
        const credited = lapStep(c, k, n, forward);
        if (credited) completeLap(c, carried);
        else if (atLine) {
          if (carried) FAIR.deniedCarried++; else FAIR.deniedShort++;
          if (c === cars[0]) FAIR.deniedYou++;
          c.moved = 0;                                 // the next circuit is a fresh one for the lap board too
        }
        /* The line band is a few tiles wide and the path wraps at one point
           inside it, so a car can take the line while it is still on the last
           segment. Left alone, its progress is then a whole lap ahead of the
           car beside it that has already turned the path, which made a car
           idling on the grid the leader by a lap and dragged every rival in
           front of it back. Such a crossing is held as a pending wrap, and the
           path pays it off when it turns. The grid is inside the band too, so
           this is what keeps four cars on the line level at the start. */
        const ruled = credited || (lapBefore < 0 && c.lap === 0);
        if (lapBefore < 0 && c.lap === 0) c.lapStart = race.tick;   // the lap board starts at the line
        lineHold(c, ruled, atLine, c.seg > (segCount() >> 1), pathLen());
      }

      /* A lap is six hundred business miles, and only a legitimate crossing of
         checkpoint zero banks them. Nothing else in the game adds a lap's miles,
         which is what makes the respawn rule safe. */
      function completeLap(c, carried) {
        c.lap++;
        c.propMask = 0;                                // every charge is per pass
        const carriedLen = c.carriedLen;
        c.carriedLen = 0;
        /* The Assessment is scored in lights and has no laps to count or
           miles to bank, so the line keeps the car's progress straight and
           says nothing: no lap board, no miles, no banner, no sound. It used
           to call FINAL LAP in a duel with no final lap and bank miles no
           screen would ever show. */
        if (S.assess) { c.lapStart = race.tick; c.moved = 0; return; }
        /* The lap board: a lap the player drove whole, credited, never carried
           and never placed by a rescue, is timed, shown under the bar for a
           while, and kept if it is the best on this track. The attract loop
           keeps nothing. */
        const lapT = race.tick - c.lapStart;
        c.lapStart = race.tick;
        const clean = !carried && !c.moved && c.whole;  // never carried, never placed, no band missed
        c.moved = 0;
        if (c === cars[0] && clean && !S.demo && !S.assess && lapT > 0) {
          S.lastLap = lapT; S.lapShowT = LAP_SHOW;
          if (!S.raceBest || lapT < S.raceBest) S.raceBest = lapT;
          const had = bestLap(S.track);
          S.lapBest = (!had || lapT < had) ? 1 : 0;
          if (S.lapBest) { setBestLap(S.track, lapT); saveNow(); }
        }
        /* The pool car escapes the charge only if it is not normally kept at an
           employee's home overnight. The office is the start and finish tile, so
           crossing it in last place voids that lap's miles, and only that lap's. */
        const V = VEH[c.veh];
        /* the miles of the distance the car drove: the carried progress is
           charged off the lap, so a rescue costs the stretch it skipped and
           nothing more, to the pixel */
        const len = pathLen();
        /* rounded to the nearest 256th rather than cut down, so a carry of a
           few units, which is a pixel or two, costs nothing rather than the
           three miles a cut cost it */
        const keepRaw = carriedLen <= 0 ? ONE : (carriedLen >= len ? 0 : fx.div(len - carriedLen + (len >> 9), len));
        const keep = keepRaw > ONE ? ONE : keepRaw;
        const amt = carryMiles(RATES.lapMiles, keep);
        let voided = false;
        if (V && V.pool && poolVoid(placeOf(c))) {
          voided = true;
          if (c === cars[0]) banner("NOT RETURNED", 80);
        } else {
          if (amt < RATES.lapMiles) FAIR.partialLaps++;  // banked short: the measure the AI check reports
          bankMiles(c, amt);
        }
        const skill = c === cars[0] && !c.ai && !S.demo && !S.assess && clean && !voided && amt >= RATES.lapMiles;
        if (skill) { S.skClean++; bankMiles(c, SK_CLEAN); }
        if (c === cars[0]) {
          /* a lap banked short says how much it banked, so the counter's
             jump is explained on the spot */
          const text = c.lap + 1 === TR.t.laps ? "FINAL LAP" : "LAP " + c.lap;
          banner(amt < RATES.lapMiles && !voided ? text + " " + amt + " MI" : skill ? text + " CLEAN +" + SK_CLEAN : text, 70);
          play(c.lap + 1 === TR.t.laps ? SFX.final : SFX.lap);
        }
        if (race.limit > 0 && c.lap >= race.limit) finishCar(c);
      }

      /* Some paths cross a gap the cars are meant to jump, so the point a car is
         owed is not always ground it can stand on. Putting it down in the gap
         would drop it straight back into the hole it just came out of, so the
         placement walks back along the lap until the ground holds. */
      function solidProgress(p) {
        const n = segCount(), len = pathLen();
        const p0 = p < 0 ? p + len : (p >= len ? p - len : p);
        /* back along the lap first, then forward, and never across the line:
           a walk that wrapped to the end of the lap put a car owed a spot
           just past the line down before it, a lap of progress lost and,
           under the distance charge, a lap of miles */
        for (let dir = -1; dir <= 1; dir += 2) {
          let q = dir < 0 ? p0 : p0 + SEG;           // the back walk has already tried p0 itself
          for (let tries = 0; tries < 8; tries++) {
            if (q < 0 || q >= len) break;
            let seg = q >> SEG_SHIFT;
            if (seg >= n) seg = n - 1;
            const within = q & (SEG - 1);
            const d = (segL(seg) * within) >> SEG_SHIFT;
            const h = segH(seg);
            const x = segX(seg) + fx.mul(fx.cos(h), d);
            const y = segY(seg) + fx.mul(fx.sin(h), d);
            if (solidAt(x, y)) return q;
            q += dir * SEG;
          }
        }
        return p0;
      }

      /* Ground a car can be put down on: the whole box, not just the centre, or a
         car lands with three wheels over the edge and falls again on the next
         tick, for ever. */
      function solidAt(x, y) {
        const r = 6 * ONE;
        const bad = F_FALL | F_WALL;
        return !((flagsAt(x - r, y - r) | flagsAt(x + r, y - r) |
                  flagsAt(x - r, y + r) | flagsAt(x + r, y + r)) & bad);
      }

      function placeAtProgress(c, p0) {
        const n = segCount();
        const p = solidProgress(p0);
        let seg = fx.asr(p, SEG_SHIFT);
        if (seg < 0) seg = 0;
        if (seg >= n) seg = n - 1;
        const within = p & (SEG - 1);
        const d = (segL(seg) * within) >> SEG_SHIFT;
        const h = segH(seg);
        c.x = segX(seg) + fx.mul(fx.cos(h), d);
        c.y = segY(seg) + fx.mul(fx.sin(h), d);
        c.h = h << 8;
        c.vx = 0; c.vy = 0; c.z = 0; c.vz = 0;
        c.seg = seg;
        c.slickT = 0;
        /* A car that has been classified stays classified. The rules can put it
           back on the path so it is not left in the void, but they cannot
           un-finish it and let it take a second place off somebody else. */
        c.state = c.place > 0 ? ST_DONE : ST_RACE;
        c.safeT = SAFE_TICKS;
        c.markT = MARK_TICKS;                          // the marker finds the car for the player after a move
        c.stallT = 0;
        /* Two flags for two rules from one move. The stuck window reads
           winPorted and clears it three hundred ticks later, because a teleport
           distorts only the window it lands in, and every move sets it. */
        c.winPorted = 1;                               // the rules moved it, not the driver
        c.lastCell = cellOf(c.x, c.y);
        const cpHere = checkBefore(p);
        /* The distance the move carries the car past the furthest point it
           has reached on this lap, in progress units, for the miles; the
           bands are for the lap rule. Measured from the furthest point and not
           from where the car stands, because a car put back to its last band
           by a lost receipt and then lifted to the leader had driven most of
           that stretch itself, and charging it again took whole laps of miles
           off the tape driver. */
        const len0 = pathLen();
        const fw = c.prog - c.lap * len0;
        const far = c.far > fw ? c.far : fw;
        /* The lap rule reads ported and keeps it until the next line, because a
           carry is a fact about the lap it happened on. Only a move onto a band
           the car had not reached counts, by the bands it skipped: that is a
           stretch of circuit it never drove. A rescue that puts a car back on
           the band it had already taken skipped nothing, and a move backwards
           gives the ground up rather than taking it, so neither counts. */
        if (c.lap < 0) {
          /* A car dropped before its first line crossing is put down inside
             the first lap, so it has crossed the line by the rules' hand: it
             is on lap zero from here with the bands behind it carried, and
             pays for them in miles like any other carry. */
          c.lap = 0; c.cpRun = 0; c.ported = cpHere;
          /* the stretch from where it had got to, on the grid's own lap a lap
             below this one, to here: nothing banks the grid lap, so the
             ground before the line is charged here, and ground it had
             already driven past the line is not */
          const farGrid = far - len0;
          c.carriedLen = carryPast(farGrid, p);
          c.far = p > farGrid ? p : farGrid;
          if (cpHere > 0) { FAIR.carries++; if (cpHere === 1) FAIR.carry1++; else if (cpHere === 2) FAIR.carry2++; else FAIR.carryMore++; }
        } else if (cpHere < c.cp) {
          /* Carried over the line. Rule 2 only ever moves a car toward the
             leader, so a band index that went down means the leader is on the
             next lap and the car has been lifted across the line without
             crossing it: the bands from its own to the end of the lap, the
             line, and the bands to where it is put were all skipped. The line
             is ruled on here as it would have been at the crossing, with
             those bands carried, and the new lap starts with the bands behind
             the car carried. Without this the slowest car in a field, dropped
             every time the leader lapped, was put past the line all race and
             never credited a lap at all. The stretch to the line is charged
             to the lap being ruled on, the stretch from the line to here to
             the new one. */
          c.carriedLen += carryPast(far, len0);
          lineByHand(c, cpHere);
          /* the new lap: charged from the ground the car had already driven
             past the turn, if it had, and from the line if it had not; the
             rest of the old lap was charged to the old lap just above */
          const farNew = far > len0 ? far - len0 : 0;
          c.carriedLen = carryPast(farNew, p);
          c.far = p > farNew ? p : farNew;
        } else {
          /* forward on the same lap: charged by the distance whether or not a
             band lies in it, and the bands only counted when one does. The
             furthest point stays where it was on a move backwards, so the
             ground the car is put back on is not charged when a later lift
             carries it over that ground again. */
          c.carriedLen += carryPast(far, p);
          c.far = p > far ? p : far;
          if (cpHere > c.cp) {
            const skipped = cpHere - c.cp;
            c.ported += skipped;                       // the lap rule reads the total at the line
            FAIR.carries++;
            if (skipped === 1) FAIR.carry1++; else if (skipped === 2) FAIR.carry2++; else FAIR.carryMore++;
          }
        }
        c.cp = cpHere;
        /* A car cannot claim more checkpoints than lie between the line and the
           spot the rules just put it on, so the run is cut to that count: the
           bands after the line up to here, the line itself being counted at the
           end of the lap. It is the half of rule 5 the pure function cannot
           see: without it a car moved forward carries a run it earned somewhere
           else over the line and banks a lap it never drove. Cutting it rather
           than clearing it keeps the ground the car really did cover, which
           matters because a rescue puts a car back on its own last checkpoint,
           and clearing the run there costs a lap the car had fairly driven. */
        if (c.cpRun > cpHere) c.cpRun = cpHere;
        c.back = 0; c.ahead = 0;                       // the path point is on the lap proper
        c.moved = 1;                                   // placed this lap, so its time is no record
        updateProgress(c);
        c.lastWithin = c.prog - c.lap * pathLen();
        /* Both stuck measurements restart here, together. Restarting only one of
           them walks their windows out of step, and then a window can close on a
           stretch neither half ever looked at. */
        c.bestProg = c.prog;
        c.winT = 0;
        c.winProg = c.prog;
      }
      /* The line ruled on for a car the rules lifted across it. cpRun is the
         bands it took in order this lap, carried the bands it skipped
         including the line; the same three quarters applies and the miles
         are banked for the bands it drove, then the new lap opens with the
         bands to the placement carried. */
      function lineByHand(c, cpHere) {
        const n = TR.t.checkCount;
        const carried = (c.ported | 0) + (n - 1 - c.cp) + 1;
        const cpRun = c.cpRun;
        c.ported = cpHere; c.cpRun = 0;
        FAIR.carries++;
        const skipped = carried + cpHere;
        if (skipped === 1) FAIR.carry1++; else if (skipped === 2) FAIR.carry2++; else FAIR.carryMore++;
        if (cpRun * 2 >= n && (cpRun + carried) * 4 >= n * 3) completeLap(c, carried);
        else { FAIR.deniedCarried++; if (c === cars[0]) FAIR.deniedYou++; c.moved = 0; }
      }
      function placeAtCheckpoint(c, k) {
        placeAtProgress(c, TR.t.checkProg[k]);
        c.cp = k;
      }
      /* The last checkpoint at or before a point on the lap, which is the furthest
         a car put back on the path can honestly claim to have reached. */
      function checkBefore(p) {
        const cp = TR.t.checkProg;
        let k = 0;
        for (let i = 0; i < cp.length; i++) if (cp[i] <= p) k = i;
        return k;
      }

      /* =================================================================
         CAMERA
         Leader follow with a bias toward the player, both axes, shifted before
         the clamp so 48 px really is 48 px. It saturates at 96 px behind, which
         is exactly where rule 2 takes over.
         ================================================================= */
      const cam = { x: 0, y: 0 };

      function leaderCar() {
        let best = cars[0];
        for (let i = 1; i < cars.length; i++) if (cars[i].prog > best.prog) best = cars[i];
        return best;
      }

      function stepCamera() {
        const lead = leaderCar(), you = cars[0];
        let bx = fx.asr(you.x - lead.x, BIAS_SHIFT), by = fx.asr(you.y - lead.y, BIAS_SHIFT);
        bx = fx.clamp(bx, -BIAS_X_MAX, BIAS_X_MAX);
        by = fx.clamp(by, -BIAS_Y_MAX, BIAS_Y_MAX);
        cam.x += fx.asr(lead.x + bx - ((SCR_W >> 1) * ONE) - cam.x, CAM_LERP_SHIFT);
        cam.y += fx.asr(lead.y + by - ((SCR_H >> 1) * ONE) - cam.y, CAM_LERP_SHIFT);
        cam.x = fx.clamp(cam.x, 0, CAM_X_MAX);
        cam.y = fx.clamp(cam.y, 0, CAM_Y_MAX);
      }
      function snapCamera() {
        const lead = leaderCar();
        cam.x = fx.clamp(lead.x - ((SCR_W >> 1) * ONE), 0, CAM_X_MAX);
        cam.y = fx.clamp(lead.y - ((SCR_H >> 1) * ONE), 0, CAM_Y_MAX);
      }

      /* =================================================================
         RULE 2: OFF THE SCREEN
         Twelve consecutive ticks fully outside the screen box and the car is put
         back on the path just behind the leader. The leader cannot trigger it,
         because the camera is on the leader by construction. A respawn rewrites
         only the within lap part of prog, so a car a lap down stays a lap down,
         and it never credits a lap or a mile.
         ================================================================= */
      function offScreen(c) {
        const sx = fx.asr(c.x - cam.x, 8), sy = fx.asr(c.y - cam.y, 8);
        return sx < -OFF_MARGIN || sx > SCR_W + OFF_MARGIN || sy < -OFF_MARGIN || sy > SCR_H + OFF_MARGIN;
      }
      /* Rule 3 covers a car that falls off the world and rule 2 a car that is off
         the screen, but neither covers a car that is on the screen, on the track
         and going nowhere: wedged against a hazard, spinning against a wall, or
         nose to nose with a rival. Five seconds without gaining ground is the
         same kind of trouble and gets the same answer, a restart at the last
         checkpoint, so nothing in this game can stop for ever. */
      /* The measure here is deliberately the same one acceptance criterion 6
         uses, a gain of less than SEG over eight in three hundred ticks, so the
         rule and the criterion cannot disagree about what stuck means. A car
         that trips it is put back on the path at its last checkpoint with its
         laps and its miles untouched, exactly as a fall does. */
      /* A loss bigger than this in one window is the lap counter wrapping, not a
         car driving backwards: half a lap in a hundred and fifty ticks is faster
         than anything on the grid goes forwards. */
      function wrapped() { return -(pathLen() >> 1); }

      function checkStalled() {
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          if (c.state !== ST_RACE) {
            c.stallT = 0; c.winT = 0;
            c.bestProg = c.prog; c.winProg = c.prog;
            continue;
          }

          /* The rescue runs on half the criterion's window and half its distance,
             so a car in trouble is back on the path before any full window can
             close below the bar. Ground made up in the first half still counts
             toward the second, which is why the halves are measured separately. */
          if (++c.stallT >= STALL_TICKS) {
            const half = c.prog - c.bestProg;
            c.stallT = 0;
            c.bestProg = c.prog;
            /* Losing most of a lap in half a window is the lap counter wrapping,
               which no car can do by driving, so the rescue leaves it alone and
               the window is rebased. Losing a little is a car pointing the wrong
               way, which is a car in trouble and gets the same answer as one that
               is not moving at all. Both measurements use this one test, or a car
               can be counted against for a wrap the rescue ignored. */
            if (half <= wrapped()) c.winPorted = 1;
            else if (half < 0 && c === cars[0]) banner("WRONG WAY", 40);
            /* The rules having moved this car is a reason not to count the
               window against it, never a reason to leave it stuck: a car put
               back by rule 2 into a blocked spot needs the rescue most. */
            if (half < STUCK_HALF && half > wrapped()) {
              placeAtCheckpoint(c, c.cp);              // its own band: no line to rule on
              c.bestProg = c.prog;
              FAIR.respawns++; FAIR.stalls++;
              /* The criterion's own stuck window could never close: the stall
                 rescue runs on half of it and either moves the car, which
                 restarts the window, or the two halves add up to the whole.
                 So a stall rescue is the stuck event, counted on the car. */
              c.stuck++;
              spawnPart(P_FLUTTER, c.x, c.y, 0, -FLUTTER_RISE, FLUTTER_LIFE);
              if (c === cars[0]) banner("LOST RECEIPT", 90);
            }
          }

          /* The measurement acceptance criterion 6 is written in: a gain of less
             than SEG over eight across three hundred consecutive ticks. A window
             the rules moved the car in is rebased rather than counted, because a
             rule 2 respawn drags a lapped car backwards by most of a lap and that
             is the rules working, not a car in trouble. */
          if (++c.winT < STUCK_WINDOW) continue;
          const gained = c.prog - c.winProg;
          /* A gain of nearly minus one lap is a car crossing the line without the
             lap being credited, which is the wrong way rule working. It is not a
             car that failed to move, so it is rebased like a teleport. */
          if (!c.winPorted && gained > wrapped() && gained < STUCK_MIN) c.stuck++;
          c.winPorted = 0;
          c.winT = 0;
          c.winProg = c.prog;
        }
      }

      function checkOffScreen() {
        const lead = leaderCar();
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          if (c === lead || c.state !== ST_RACE) { c.offT = 0; continue; }
          if (!offScreen(c)) { c.offT = 0; continue; }
          if (++c.offT < OFFSCREEN_TICKS) continue;
          c.offT = 0;
          if (S.assess) moveLight(c === cars[0] ? -1 : 1);
          /* Recorded before the respawn rewrites prog: a car put back while it
             was beating somebody is the unfair case in its purest form, and it
             is the number the camera valve is judged by. */
          const wasAhead = (c === cars[0]) && aheadOfAny(c);
          /* The placement keeps the car's laps and miles itself, and rules on
             the line when it lifts the car across it. The lap and the miles
             used to be saved here and put back afterwards, which undid that
             ruling and left the slowest car in a field on lap zero all race. */
          placeAtProgress(c, respawnProg(0, lead.prog, pathLen()));
          FAIR.respawns++; FAIR.rule2++;
          spawnPart(P_FLUTTER, c.x, c.y, 0, -FLUTTER_RISE, FLUTTER_LIFE);
          if (c === cars[0]) {
            banner("LOST RECEIPT", 90);
            if (wasAhead) FAIR.unfairRespawns++;
          }
        }
      }

      function banner(text, ticks) { S.banText = text; S.banT = ticks; }

      /* =================================================================
         PARTICLES
         Eight by eight sprites from the tool, a fixed pool so nothing is ever
         allocated in a race, and two layers: a skid mark is a mark on the road
         and goes under the cars, everything else goes over them. All of it is
         decoration and none of it is read by the simulation, so the gameplay
         digest does not carry it.
         ================================================================= */
      const PSPR = (A.sprites && A.sprites.particles) || [];
      const P_DUST = 0, P_SKID = 1, P_SPLASH = 2, P_SPARK = 3, P_FLUTTER = 4;
      const PARTS = [];
      for (let i = 0; i < PART_MAX; i++) PARTS.push({ kind: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0 });
      let partNext = 0;

      function spawnPart(kind, x, y, vx, vy, life) {
        const p = PARTS[partNext];
        partNext = partNext + 1 >= PARTS.length ? 0 : partNext + 1;
        p.kind = kind; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.t = life;
      }

      function stepParts() {
        for (let i = 0; i < PARTS.length; i++) {
          const p = PARTS[i];
          if (p.t <= 0) continue;
          p.t--;
          p.x += p.vx;
          p.y += p.vy;
          p.vx = fx.mul(p.vx, PART_DRAG);
          p.vy = fx.mul(p.vy, PART_DRAG);
        }
      }

      /* What a car throws up, from what it is doing and what it is driving on. */
      function carParts(c) {
        if (c.state !== ST_RACE || c.z > 0) return;
        const fl = flagsAt(c.x, c.y);
        const lat = fx.abs(c.lat);
        if (c.driftT >= DRIFT_CHARGE && (S.tick & 3) === 0) {
          spawnPart(P_SPARK, c.x, c.y, -fx.asr(c.vx, 2), -fx.asr(c.vy, 2), SPARK_LIFE);
        }
        if (lat > SKID_MIN && (S.tick & 3) === 0) {
          spawnPart(P_SKID, c.x, c.y, 0, 0, SKID_LIFE);
        }
        if ((fl & F_ROUGH) && fx.abs(c.fwd) > DUST_MIN && (S.tick & 7) === 0) {
          spawnPart(P_DUST, c.x, c.y, -fx.asr(c.vx, 2), -fx.asr(c.vy, 2), DUST_LIFE);
        }
        if ((fl & F_SLICK) && fx.abs(c.fwd) > DUST_MIN && (S.tick & 7) === 4) {
          spawnPart(P_SPLASH, c.x, c.y, -fx.asr(c.vx, 2), -fx.asr(c.vy, 2), DUST_LIFE);
        }
      }

      function drawParts(ground) {
        for (let i = 0; i < PARTS.length; i++) {
          const p = PARTS[i];
          if (p.t <= 0) continue;
          if ((p.kind === P_SKID) !== ground) continue;
          const spr = PSPR[p.kind];
          if (!spr) continue;
          const x = fx.asr(p.x - cam.x, 8), y = fx.asr(p.y - cam.y, 8);
          if (x < -8 || x > SCR_W + 8 || y < -8 || y > SCR_H + 8) continue;
          gfx.blit(spr, x, y, false, null);
        }
      }

      /* The two numbers the camera valve is judged by, and the one that says
         whether the judging was possible at all. Feel sets the valve and the
         owner signs it off; these stop a later change undoing that quietly.
         The camera numbers are gathered under con.dev only; the lap rule
         counters below are kept on every build, since they cost an increment
         each, and read only by the tools. A device build can drop the block. */
      /* Counted for the tools and for nothing else. None of it reaches the
         digest, so a race hashes the same whether or not anybody is reading. */
      const FAIR = { edgeTicks: 0, unfairRespawns: 0, trailTicks: 0, respawns: 0,
        /* the carried lap rule, counted: moves that carried a car past a band
           it had not taken, and circuits denied at the line, split by whether
           the lap was carried or merely short of bands, and the player's own */
        carries: 0, deniedCarried: 0, deniedShort: 0, deniedYou: 0,
        carry1: 0, carry2: 0, carryMore: 0, partialLaps: 0,
        pickTaken: 0, pickYou: 0, pickUsed: 0,          // pickups taken by anybody, by the player, used by a rival
        rule2: 0, stalls: 0,                            // respawns split: put back behind the leader, and moved out of a stall
        /* lead changes, and the ones that undo themselves inside six ticks,
           which is what a progress glitch at the line looks like from the camera */
        leadChanges: 0, leadBlips: 0, leadFar: 0, leadFarRuled: 0, leadFarBack: 0, leadFarJump: 0, lastLead: -1, prevLead: -1, leadTick: 0, lastLeadProg: 0 };

      function aheadOfAny(c) {
        for (let i = 0; i < cars.length; i++) if (cars[i] !== c && c.prog > cars[i].prog) return true;
        return false;
      }

      function fairness() {
        const you = cars[0];
        if (!you) return;
        const lead = leaderCar();
        if (you !== lead) FAIR.trailTicks++;
        const li = cars.indexOf(lead);
        if (li !== FAIR.lastLead) {
          if (FAIR.lastLead >= 0) {
            FAIR.leadChanges++;
            if (li === FAIR.prevLead && race.tick - FAIR.leadTick <= 6) FAIR.leadBlips++;
            /* a change between cars far apart is the camera jolting, which
               two neighbours trading the projection through a bend is not */
            const o = cars[FAIR.lastLead];
            if (fx.dist(lead.x - o.x, lead.y - o.y) > 96 * ONE) {
              FAIR.leadFar++;
              /* the old leader losing most of a lap in one tick is the line
                 ruling a lap off, which is the rule working, not a glitch */
              const fell = o.prog - FAIR.lastLeadProg;
              if (fell <= -(pathLen() >> 1)) FAIR.leadFarRuled++;
              else if (fell <= -SEG) FAIR.leadFarBack++;               // put back at a checkpoint: a fall or a stall
              else if (lead.prog - lead.prevProg > SEG) FAIR.leadFarJump++;   // the new leader leapt: a glitch
            }
          }
          FAIR.prevLead = FAIR.lastLead; FAIR.lastLead = li; FAIR.leadTick = race.tick;
        }
        FAIR.lastLeadProg = lead.prog;
        for (let i = 0; i < cars.length; i++) cars[i].prevProg = cars[i].prog;
        const V = VEH[you.veh];
        const hw = V ? (V.colW >> 1) : 8, hh = V ? (V.colH >> 1) : 8;
        const sx = fx.asr(you.x - cam.x, 8), sy = fx.asr(you.y - cam.y, 8);
        if (sx - hw < EDGE_MARGIN || sx + hw > SCR_W - EDGE_MARGIN ||
            sy - hh < EDGE_MARGIN || sy + hh > SCR_H - EDGE_MARGIN) FAIR.edgeTicks++;
      }

      /* One light either way, and eight of them ends the match. */
      function moveLight(d) {
        S.lights = fx.clamp(S.lights + d, 0, LIGHTS);
        play(d > 0 ? SFX.light : SFX.lost);
        banner(d > 0 ? "REFUND" : "PENALTY", 60);
        if (S.lights > 0 && S.lights < LIGHTS) return;
        if (S.lights >= LIGHTS) markRivalBeaten(S.rival);
        race.state = RS_DONE;
        race.hold = FINISH_HOLD >> 1;
        S.assessEnd = race.tick - COUNT_TICKS;         // racing ticks to the last light, for the tool
      }

      function markRivalBeaten(k) {
        SAVE[SV_RIVALS] |= 1 << k;
        saveNow();
      }

      /* Criterion 6 defines stuck as a car whose prog gains less than SEG over
         eight in three hundred ticks. These counters measure exactly that, and
         they are the numbers the dev overlay prints. They run under con.dev only,
         so the device build carries none of it. */
      function trackStuck() {
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          /* Stuck means not moving. Measuring it as progress instead counts a
             lapped car and a car that has just been put back on the path, which
             are the rules working rather than a car in trouble. */
          if (c.state === ST_DONE) { c.still = 0; continue; }
          if (fx.dist(c.vx, c.vy) > AI_CREEP || race.state !== RS_RACE) c.still = 0;
          else if (++c.still > c.stillMax) c.stillMax = c.still;
          if (c.prog > c.lastProg) c.lastProg = c.prog;
        }
      }

      /* =================================================================
         RACE
         Four cars, the track's lap count, the camera on the leader. The
         countdown is three low notes and a high one, sixty ticks apart.
         ================================================================= */
      const cars = [];
      const pickups = [];                       // {cell, x, y, kind, backT}
      const race = { state: RS_COUNT, count: COUNT_TICKS, tick: 0, order: [], done: 0, hold: 0, limit: 3, closeT: 0, closeNow: 0, gasAt: 0 };

      /* Assessment: one rival, one track, no laps. The meter starts level and the
         first side to hold all eight lights ends it. This is where the tug of war
         lives, because a tug of war between four cars is not a tug of war. */
      function startAssessment() { startAssessNow(); }

      /* The menu passes nothing and the seed is the player's own timing. The dev
         entry ?dev&start=assess&rival=K&track=key&seed=N names all three, which
         is what lets a tool run the same head to head from a fixed seed. */
      function startAssessNow(rival, idx, seedArg) {
        if (!TRACKS.length) return;
        S.assess = true; S.gp = false; S.demo = false; S.paused = false;
        if (rival !== undefined) S.rival = rival % AI_KIND.length;
        if (idx !== undefined) S.track = idx % TRACKS.length;
        const veh = PICKABLE.length ? PICKABLE[S.veh] : 0;
        const seed = seedArg === undefined
          ? (((con.tick * 2654435761) ^ (veh << 13) ^ S.presses) | 0)
          : (seedArg | 0);
        S.seed = seed;
        S.lights = LIGHTS_START; S.assessEnd = 0;
        S.miles = 0; S.penalty = 0; S.gantry = 0; S.zone = 0; S.events = 1;
        if (!startRace(TRACKS[S.track].key, veh, [S.rival], seed, 1)) return;
        api.setStatus(AI_KIND[S.rival].name);
      }

      function startRace(key, vehIdx, rivalKinds, seed, headToHead) {
        const t = loadTrack(key);
        if (!t) return false;
        TR.t = t;
        con.rng.seed(seed | 0);
        cars.length = 0;
        FAIR.edgeTicks = 0; FAIR.unfairRespawns = 0; FAIR.trailTicks = 0; FAIR.respawns = 0;
        FAIR.carries = 0; FAIR.deniedCarried = 0; FAIR.deniedShort = 0; FAIR.deniedYou = 0;
        FAIR.carry1 = 0; FAIR.carry2 = 0; FAIR.carryMore = 0; FAIR.partialLaps = 0;
        FAIR.pickTaken = 0; FAIR.pickYou = 0; FAIR.pickUsed = 0; FAIR.rule2 = 0; FAIR.stalls = 0;
        FAIR.leadChanges = 0; FAIR.leadBlips = 0; FAIR.leadFar = 0; FAIR.leadFarRuled = 0; FAIR.leadFarBack = 0; FAIR.leadFarJump = 0;
        FAIR.lastLead = -1; FAIR.prevLead = -1; FAIR.leadTick = 0; FAIR.lastLeadProg = 0;
        const grid = headToHead ? 2 : 4;
        for (let i = 0; i < grid; i++) {
          const sl = i * 3;
          const kind = i === 0 ? -1 : rivalKinds[i - 1];
          const vi = i === 0 ? vehIdx : RIVAL_ORDER[kind];
          const c = makeCar(vi, t.spawn[sl], t.spawn[sl + 1], t.spawn[sl + 2] << 8);
          /* The head to head is a duel, and a rival in a slower vehicle than
             the player's loses it before the meter has moved: measured with the
             AI at the player's wheel on The Desk, every rival lost eight lights
             to nil in under a minute without once putting the player off, and
             lifting its top speed alone changed nothing because what drops a
             van is the corners. So in an Assessment the rival drives with the
             player's own figures, top, acceleration, brake, turn and grip, in
             its own body: same sprite, same box, same mass, and the profile
             behind the wheel is what differs. It also drives at its full cap
             and makes a quarter of its mistakes, see aiStep. */
          if (headToHead && i > 0) c.perf = vehIdx;
          /* The grid is behind the line, so a car starts on the lap before the
             first one. Crossing checkpoint zero opens lap one and banks nothing. */
          c.lap = -1;
          c.cp = t.checkCount - 1;
          c.seg = t.segs - 1;
          /* The attract loop and the duration check both hand the player car to
             the AI. Everything else about the race is unchanged, which is what
             makes a full championship measurable without a person driving it. */
          /* under auto the player's car takes the Auditor's profile, or the
             one ?dev&profile=K names, so a check can ask what a sloppier
             driver than the Auditor gets out of the same race */
          c.ai = (i === 0 && !(S.demo || S.auto)) ? null : aiFor(i === 0 ? S.profile : kind);
          c.lastCell = cellOf(c.x, c.y);
          cars.push(c);
          updateProgress(c);
          c.lastWithin = c.prog - c.lap * pathLen();
        }
        spawnPickups();
        race.state = RS_COUNT; race.count = COUNT_TICKS; race.tick = 0; race.done = 0; race.hold = 0; race.closeT = 0; race.closeNow = 0; race.gasAt = 0;
        race.limit = headToHead ? 0 : TR.t.laps;      // no lap limit in a head to head
        S.raceBest = 0; S.lapShowT = 0; S.lapBest = 0;
        S.posShown = 0; S.posCand = 0; S.posHold = 0; S.posT = 0; S.posUp = 0; S.flashT = 0;
        S.ovShown = 0; S.ovCand = 0; S.ovHold = 0;
        S.skStart = 0; S.skDrift = 0; S.skClean = 0;
        race.order = [];
        for (let i = 0; i < grid; i++) race.order.push(i);
        snapCamera();
        S.banT = 0;
        S.mode = MODE_RACE;
        return true;
      }

      /* =================================================================
         PICKUPS
         One per spawn tile, drawn from the seeded generator, back after a while
         when taken. Nothing here uses a clock: PICKUP_BACK is ticks.
         ================================================================= */
      function spawnPickups() {
        pickups.length = 0;
        const tiles = TR.t ? TR.t.spawnTiles : null;
        if (!tiles || !tiles.length) return;
        const want = tiles.length < PICKUPS_ON_TRACK ? tiles.length : PICKUPS_ON_TRACK;
        /* spread them round the spawn tiles rather than bunching at the start */
        let step = fx.floor(fx.div(tiles.length, want));
        if (step < 1) step = 1;
        for (let i = 0; i < want; i++) {
          const cell = tiles[(i * step) % tiles.length];
          const tx = cell % MAP_W, ty = fx.floor(fx.div(cell - tx, MAP_W));
          pickups.push({
            cell: cell,
            x: (((tx << 4) + 8) * ONE),
            y: (((ty << 4) + 8) * ONE),
            kind: rollPickup(),
            backT: 0
          });
        }
      }
      function rollPickup() { return PU_FUEL + con.rng.range(5); }

      function stepPickups() {
        for (let i = 0; i < pickups.length; i++) {
          const p = pickups[i];
          if (p.backT > 0) { if (--p.backT === 0) p.kind = rollPickup(); continue; }
          for (let j = 0; j < cars.length; j++) {
            const c = cars[j];
            /* a rival keeps what it holds until it has used it: with the
               cooldown and the hold the same length, a boost it was saving
               for a straight was swapped away by the next pickup it met */
            if (c.state !== ST_RACE || c.pickCool > 0 || (c.ai && c.held)) continue;
            if (fx.dist(c.x - p.x, c.y - p.y) > PICKUP_R) continue;
            takePickup(c, p.kind);
            p.backT = PICKUP_BACK;
            break;
          }
        }
      }

      function takePickup(c, kind) {
        c.pickCool = PICKUP_COOL;
        if (c.ai) c.ai.pickT = 0;                       // a swap is a fresh receipt to read
        FAIR.pickTaken++;
        if (c === cars[0]) FAIR.pickYou++;
        if (kind === PU_LOG) { bankMiles(c, RATES.pickupMiles); return; }
        c.held = kind;
        if (c === cars[0]) { banner(PU_NAME[kind], 60); play(SFX.pickup); }
      }

      /* C uses what you are holding. The envelope is the only one that rolls. */
      function usePickup(c) {
        const k = c.held;
        if (!k) return;
        c.held = PU_NONE;
        if (k === PU_FUEL) { c.boostT = BOOST_TICKS; if (c === cars[0]) play(SFX.boost); return; }
        if (k === PU_DISC) { c.shield = 1; return; }
        if (k === PU_VAT) { c.boostT = BOOST_TICKS; if (c === cars[0]) play(SFX.boost); return; }
        if (k === PU_ENV) openEnvelope(c);
      }

      function openEnvelope(c) {
        const roll = con.rng.range(6);
        /* In the Assessment there are no miles to win and no money to lose,
           so those two rolls open an empty envelope: the same roll, so the
           duel's odds are untouched, and nothing in it. */
        if (S.assess && (roll === ENV_MILES || roll === ENV_PENALTY)) {
          if (c === cars[0]) banner("EMPTY ENVELOPE", 70);
          return;
        }
        if (roll === ENV_MILES) {
          bankMiles(c, ENV_MILES_WON);
          if (c === cars[0]) banner(ENV_MILES_WON + " MILES", 70);   // a rival's miles are its own
          return;
        }
        if (roll === ENV_PENALTY) {
          if (c === cars[0]) { S.penalty += RATES.envelopePenalty; banner("PENALTY " + RATES.envelopePenalty + "P", 70); }
          return;
        }
        if (roll === ENV_RIVALS) {
          for (let i = 0; i < cars.length; i++) if (cars[i] !== c) cars[i].slowT = SLOW_TICKS;
          if (c === cars[0]) banner("RIVALS SLOWED", 70);
          else banner("YOU ARE SLOWED", 70);           // a rival's envelope, and the player is a rival to it
          return;
        }
        if (roll === ENV_YOU) { c.slowT = SLOW_TICKS; if (c === cars[0]) banner("YOU ARE SLOWED", 70); return; }
        if (roll === ENV_BOOST) { c.boostT = BOOST_TICKS; return; }
        c.shield = 1;
      }

      /* =================================================================
         CHARGES AND PENALTIES
         A camera and a gantry sit on the racing line, so a pass is a crossing of
         the prop's own point on the lap. A zone sits off the line by at least the
         distance the tool enforces, so entering one is a position. All three are
         once per lap, which is what per pass means.
         ================================================================= */
      function stepProps() {
        const props = TR.t.props;
        if (!props.length || S.assess) return;         // the duel has no money to charge
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          if (c.state !== ST_RACE) continue;
          const within = c.prog - c.lap * pathLen();
          for (let j = 0; j < props.length; j++) {
            const p = props[j], bit = 1 << j;
            if (c.propMask & bit) continue;
            if (p.type === PROP_ZONE) {
              if (fx.dist(c.x - ((((p.x << 4) + 8) * ONE)), c.y - ((((p.y << 4) + 8) * ONE))) > ZONE_R) continue;
            } else if (!(c.lastWithin <= p.prog && within > p.prog)) continue;
            c.propMask |= bit;
            fireProp(c, p);
          }
          c.lastWithin = within;
        }
      }

      function fireProp(c, p) {
        const V = VEH[c.veh];
        if (p.type === PROP_CAMERA) {
          if (fx.dist(c.vx, c.vy) <= p.speed) return;           // lifted off in time
          if (c !== cars[0]) return;
          S.penalty += RATES.camera;
          S.flashT = CAMERA_FLASH;                       // the flash, read by the draw only
          banner("PENALTY " + RATES.camera + "P", 80);
          play(SFX.penalty);
          return;
        }
        if (p.type === PROP_GANTRY) {
          if (V.exempt & EX_ULEZ) return;
          if (c !== cars[0]) return;
          S.gantry += RATES.gantry;
          banner("CHARGE " + RATES.gantry + "P", 60);
          play(SFX.charge);
          return;
        }
        if (V.exempt & EX_ZONE) return;
        if (c !== cars[0]) return;
        S.zone += RATES.zone;
        banner("CHARGE " + RATES.zone + "P", 60);
        play(SFX.charge);
      }

      /* A race ends when the player crosses the line, because nobody waits at an
         arcade cabinet to watch three computers finish. When the AI is driving
         the player's car, in the attract loop and in the checks, there is no
         player to wait for, so the race runs until every car is home: that is
         what makes acceptance criterion 6 measurable as it is written. */
      function finishCar(c) {
        if (c.state === ST_DONE) return;
        c.state = ST_DONE;
        c.place = ++race.done;
        const waitForAll = S.auto || S.demo;
        /* The first car home starts the clock on the rest, in every race. Thirty
           seconds later the track closes and whoever is still out there is
           classified where they stand. A lapped car can be carried backwards by
           rule 2 faster than it drives forwards, so without a closing time a race
           has no guaranteed end at all, and a race that cannot end is one no
           check can measure. */
        if (race.done === 1) {
          race.closeT = CLOSE_TICKS;
          /* the player still out there is told the clock has started; the
             countdown itself sits under the bar until the track closes */
          if (c !== cars[0] && cars[0].state === ST_RACE) banner("30 SECONDS TO FILE", 90);
        }
        /* the finishing bonus, 900, 600, 300 and nothing */
        if (c === cars[0]) play(SFX.finish);
        const bonus = RATES.posBonus;
        bankMiles(c, bonus[c.place - 1 < bonus.length ? c.place - 1 : bonus.length - 1]);
        /* The player crossing the line ends the race, and whoever is still out
           there is classified where they stand rather than left without a place.
           A results board with a blank line on it is a board that cannot be read,
           and a car with no place is a car no check can count. */
        /* after this tick's progress and order, not on last tick's: from
           here the other cars' progress is a tick stale, and a rival that
           passed another this tick was classified behind it, with the
           smaller bonus, when the closing ran at once */
        if (c === cars[0] && !waitForAll) race.closeNow = 1;
        else if (race.done >= cars.length) { race.state = RS_DONE; race.hold = 0; }
      }

      /* Whoever is still out there when the track closes is classified where
         they stand, in the order they stand in, and banks the finishing bonus
         of that place like a car that crossed the line: the clock is how a
         race ends, not a penalty, and a car running second when it closes
         had earned second. It used to classify without the bonus. */
      function closeTrack() {
        race.closeT = 0;                               // the clock has done its work, or the line did it first
        const bonus = RATES.posBonus;
        for (let i = 0; i < race.order.length; i++) {
          const c = cars[race.order[i]];
          if (c.state !== ST_DONE) {
            c.state = ST_DONE; c.place = ++race.done;
            bankMiles(c, bonus[c.place - 1 < bonus.length ? c.place - 1 : bonus.length - 1]);
            /* the player classified by the clock hears the finish and is told
               why the race ended under them; a crossing has its own sound */
            if (c === cars[0]) { banner("TRACK CLOSED", 70); play(SFX.finish); }
          }
        }
        race.state = RS_DONE;
        race.hold = 0;
      }

      /* Position: a classified car holds the place it was classified in, and
         a car still racing is placed by its progress behind every classified
         one. It used to be progress alone, which kept moving through the
         finish hold: a classified car drives on for the crowd, a rival still
         on the line could pass its progress during the hold, and the board,
         the points and the place readout then named that rival the winner
         while the unlock went to nobody. The pure rule is ranksAhead. */
      function sortOrder() {
        const o = race.order;
        for (let i = 0; i < o.length; i++) o[i] = i;
        for (let i = 1; i < o.length; i++) {
          const v = o[i];
          let j = i - 1;
          while (j >= 0 && ranksAhead(cars[v].place, cars[v].prog, cars[o[j]].place, cars[o[j]].prog)) { o[j + 1] = o[j]; j--; }
          o[j + 1] = v;
        }
      }
      function placeOf(c) {
        for (let i = 0; i < race.order.length; i++) if (cars[race.order[i]] === c) return i + 1;
        return race.order.length;
      }

      /* =================================================================
         AI
         No search and no pathfinding. A rival aims at a waypoint a little way
         ahead, brakes for the corner it can see coming, steps around what it is
         about to hit, and makes the odd mistake. The mistake rate is the whole
         difference between the Auditor and the Information Notice.
         ================================================================= */
      const CTL = { steer: 0, throttle: 0, brake: 0 };
      const AI_KIND = [
        { name: "AUDITOR", short: "AUDITOR", look: 3, cap: 250, gain: 34, avoid: 32, mistake: 2, bias: -6 * ONE, shunt: 0, drift: 0, tag: "CLEAN LINE, NO MISTAKES" },
        { name: "COMPLIANCE OFFICER", short: "COMPLIANCE", look: 2, cap: 244, gain: 30, avoid: 24, mistake: 6, bias: 6 * ONE, shunt: 1, drift: 0, tag: "HITS BACK WHEN YOU PASS" },
        { name: "FIELD OFFICER", short: "FIELD OFFICER", look: 2, cap: 224, gain: 24, avoid: 30, mistake: 4, bias: -10 * ONE, shunt: 0, drift: 0, tag: "SLOW AND IMMOVABLE" },
        { name: "INFORMATION NOTICE", short: "INFO NOTICE", look: 1, cap: 250, gain: 40, avoid: 16, mistake: 14, bias: 10 * ONE, shunt: 0, drift: 1, tag: "DRIFTS THE BENDS" }
      ];
      function aiFor(i) {
        return {
          k: AI_KIND[i % AI_KIND.length], kind: i % AI_KIND.length,
          misT: 0, misDir: 0, avoidT: 0, avoidDir: 0,
          shuntT: 0, aheadPrev: 0, stillT: 0, lastProg: 0, backT: 0, backDir: 1,
          pickT: 0                                     // ticks the held pickup has been held
        };
      }

      /* Which way to turn to face a point. This is the plan's delta test written
         with a cross product, because the console has a sine table and no atan2:
         the cross product is the sine of the angle between the two, scaled by the
         distance, so comparing it against a fraction of the distance is the same
         decision as comparing an angle against four heading units. */
      function steerToward(c, tx, ty, gain) {
        const hh = (c.h >> 8) & 255;
        const fxc = fx.cos(hh), fys = fx.sin(hh);
        const dx = tx - c.x, dy = ty - c.y;
        const cross = fx.asr(fxc * dy - fys * dx, 8);
        const dot = fx.asr(fxc * dx + fys * dy, 8);
        if (dot < 0) return cross >= 0 ? 1 : -1;          // it is behind us, commit to a side
        const dead = fx.mul(fx.dist(dx, dy), STEER_DEAD);
        const mag = cross < 0 ? -cross : cross;
        if (mag < dead && gain < 48) return 0;
        return cross > 0 ? 1 : -1;
      }

      /* Which way out: sample a body length to each side and take the clear one.
         With both clear or both blocked it is a coin from the seeded generator,
         so the choice is still reproducible. */
      function freeSide(c) {
        const h = (c.h >> 8) & 255;
        const rr = (h + 64) & 255, ll = (h - 64) & 255;
        const bad = F_WALL | F_FALL;
        const right = flagsAt(c.x + fx.cos(rr) * 14, c.y + fx.sin(rr) * 14) & bad;
        const left = flagsAt(c.x + fx.cos(ll) * 14, c.y + fx.sin(ll) * 14) & bad;
        if (right && !left) return -1;
        if (left && !right) return 1;
        return con.rng.range(2) === 0 ? -1 : 1;
      }

      /* The closest car in front of this one, inside the reaction box. */
      function nearestAhead(c, range) {
        const hh = (c.h >> 8) & 255;
        const hx = fx.cos(hh), hy = fx.sin(hh);
        let best = null, bestD = range;
        for (let i = 0; i < cars.length; i++) {
          const o = cars[i];
          if (o === c || o.state !== ST_RACE) continue;
          const dx = o.x - c.x, dy = o.y - c.y;
          const d = fx.dist(dx, dy);
          if (d >= bestD) continue;
          if (fx.asr(hx * dx + hy * dy, 8) <= 0) continue;        // behind us
          best = o; bestD = d;
        }
        return best;
      }

      /* A pass is an event. The place has to hold for twelve ticks, as the bar
         does, so a bump and a swap back make no noise; then a banner names the
         rival and a chip sound goes up for a place won or down for one lost. */
      function watchOvertakes() {
        const you = cars[0];
        if (you.ai || race.state !== RS_RACE || race.tick <= COUNT_TICKS + 60) return;
        const place = placeOf(you);
        if (place !== S.ovCand) { S.ovCand = place; S.ovHold = 0; return; }
        if (S.ovHold < POS_HOLD) { S.ovHold++; return; }
        if (place === S.ovShown) return;
        const was = S.ovShown;
        S.ovShown = place;
        if (was === 0 || you.state !== ST_RACE) return;
        const gained = place < was;
        const o = gained ? race.order[place] : race.order[place - 2];
        const other = o === undefined ? null : cars[o];
        const who = other && other.ai ? other.ai.k.short : "";
        play(gained ? SFX.pass : SFX.passed);
        if (S.banT <= 0) banner((gained ? "PASSED " : "PASSED BY ") + who, 40);
      }

      function aiStep(c) {
        const a = c.ai;
        CTL.steer = 0; CTL.throttle = 1; CTL.brake = 0;
        if (!a || !TR.t) return CTL;
        const k = a.k, n = segCount();

        /* stuck against something: back out of it before doing anything else.
           The test is speed rather than progress, because progress legitimately
           drops to nearly nothing every time a car crosses the line. */
        if (c.corner) { c.corner = 0; a.stillT = AI_STUCK + 1; }
        else if (fx.dist(c.vx, c.vy) > AI_CREEP) a.stillT = 0;
        else a.stillT++;
        if (a.stillT > AI_STUCK) {
          a.stillT = 0;
          a.backT = AI_BACK;
          a.backDir = freeSide(c);
        }
        if (a.backT > 0) {
          a.backT--;
          /* Reversing turns the car too, so it backs out swinging its nose toward
             whichever side is clear. The steer is fixed for the whole reverse,
             because changing it every tick is how a car saws itself into a corner. */
          CTL.throttle = 0; CTL.brake = 1; CTL.steer = a.backDir;
          if (a.backT === 0) { a.avoidT = AVOID_TICKS; a.avoidDir = a.backDir; }
          return CTL;
        }

        /* the point to aim at, pushed off the line so two rivals do not share it */
        const speedNow = fx.dist(c.vx, c.vy);
        const ti = (c.seg + k.look) % n;
        const side = (segH(ti) + 64) & 255;
        let tx = segX(ti) + fx.mul(fx.cos(side), k.bias);
        let ty = segY(ti) + fx.mul(fx.sin(side), k.bias);

        /* the shunt: alongside the player and close, aim at the player instead.
           Never for the player's own car under auto, which would be aiming at
           itself and drove in circles when the check put this profile there. */
        if (k.shunt && c !== cars[0]) {
          const you = cars[0];
          /* it hits back: the tick the player gets past it, and close, it aims
             at the player for a longer burst than the old alongside shove */
          const ah = c.prog > you.prog ? 1 : 0;
          if (a.aheadPrev && !ah && fx.dist(you.x - c.x, you.y - c.y) < (SHUNT_RANGE << 1)) a.shuntT = SHUNT_TICKS << 1;
          a.aheadPrev = ah;
          if (a.shuntT > 0) { a.shuntT--; tx = you.x; ty = you.y; }
        }

        let steer = steerToward(c, tx, ty, k.gain);

        /* what is ahead: two samples along the heading, the near one at the
           rival's own reaction distance and the far one at twice it. A wall or a
           hazard is steered around; a hole is steered around and braked for,
           because the desk edge does not forgive a late lift. */
        let hole = 0;
        if (a.avoidT > 0) { a.avoidT--; steer = a.avoidDir; }
        const hh = (c.h >> 8) & 255;
        const fxh = fx.cos(hh), fyh = fx.sin(hh);
        const near = flagsAt(c.x + fxh * k.avoid, c.y + fyh * k.avoid);
        const far = flagsAt(c.x + fxh * (k.avoid << 1), c.y + fyh * (k.avoid << 1));
        /* A ramp is the way over the gap behind it, so a rival aims at it and
           keeps its foot down rather than treating the hole as something to
           avoid. Braking here is how a car ends up in the gap. */
        const ramp = (near | far) & F_JUMP;
        const block = ramp ? 0 : ((near | far) & (F_WALL | F_FALL | F_HAZARD));
        if (block) {
          if (a.avoidT <= 0) {
            /* turn toward the path, not at random: the inside of the next bend */
            a.avoidDir = steerToward(c, tx, ty, 64);
            if (a.avoidDir === 0) a.avoidDir = 1;
            a.avoidT = AVOID_TICKS;
          }
          steer = a.avoidDir;
          /* brake only for a hole that is close: one two tiles away is a thing to
             steer around, and braking for it is how four cars end up shuffling
             along a corridor beside the desk edge */
          if (near & F_FALL) hole = 1;
        }

        /* the car in front. Four rivals aiming at the same waypoint converge on
           the same piece of road, and without this they shuffle along in a scrum
           rather than overtaking. The steer is away from whichever side the other
           car is on, and a car right in front is also a reason to lift. */
        const ahead = nearestAhead(c, CAR_LOOK);
        if (ahead) {
          const hx = fx.cos(hh), hy = fx.sin(hh);
          const cx = ahead.x - c.x, cy = ahead.y - c.y;
          const side = fx.asr(hx * cy - hy * cx, 8);
          steer = side > 0 ? -1 : 1;
          if (fx.dist(cx, cy) < CAR_CLOSE) CTL.throttle = 0;
        } else {
          /* a car further ahead, inside the wake's reach: tuck in behind it,
             and the steer away above takes over once the gap has closed, which
             is the slingshot a person plays by hand */
          const lure = nearestAhead(c, DRAFT_RANGE);
          if (lure && a.avoidT <= 0 && steer === 0 && !block) {
            const lx = lure.x - c.x, ly = lure.y - c.y;
            const lside = fx.asr(fx.cos(hh) * ly - fx.sin(hh) * lx, 8);
            if (lside > (DRAFT_WIDTH >> 1)) steer = 1;
            else if (lside < -(DRAFT_WIDTH >> 1)) steer = -1;
          }
        }

        /* mistakes, the only source of rival imperfection */
        if (a.misT > 0) { a.misT--; steer = a.misDir; }
        else if (con.rng.range(256) < (S.assess ? (k.mistake >> 2) : k.mistake)) { a.misT = MISTAKE_TICKS; a.misDir = con.rng.range(2) === 0 ? -1 : 1; }

        /* brake for the next three segments of bend, not just the one after next,
           so the lift happens before the corner instead of inside it */
        let bend = 0;
        for (let j = 1; j <= 3; j++) {
          let d = ((segH((c.seg + j + 1) % n) - segH((c.seg + j) % n) + 128) & 255) - 128;
          bend += d < 0 ? -d : d;
        }
        const V = VEH[c.perf];
        /* In a head to head the rival drives at the whole of its top speed,
           not at its profile's fraction of it. */
        const cap = fx.mul(V.top, S.assess ? ONE : k.cap);
        /* Two things decide how fast a rival can take a bend, and the vehicle
           table sets both. Grip is how much sideways speed the car kills, so a
           grippy one carries more speed through the same corner. Turn rate is
           how quickly it can point somewhere else, and a car that turns like a
           filing cabinet has to brake earlier for the same corner, because it
           cannot correct once it has run wide. So the bend is charged against
           the car's own steering first. The deficit is charged at half weight,
           because a bend the car cannot take at all is a bend it never reaches:
           at the reference turn rate a bend costs what it says, at half that it
           costs about a third more. */
        const effBend = fx.floor(fx.div(bend * ((TURN_BASE + V.turn) >> 1), V.turn));
        const grip = fx.clamp(ONE + ((ONE - V.latKeep) << 1), ONE, AGILE_MAX);
        let allow = fx.mul(fx.mul(cap, grip), fx.clamp(ONE - effBend * CORNER_SCALE, CORNER_MIN, ONE));
        const speed = speedNow;
        if (hole) allow = allow >> 1;
        /* the drifter: through a hard bend it keeps its speed up in a slide
           (sparks from carParts once it has held it a while) and the exit pays
           a half turbo, which is how it gets round faster and looser */
        if (k.drift) {
          if (bend >= AI_DRIFT_BEND && speed > (cap >> 1) && !hole) { c.driftT++; allow += allow >> 2; }
          else {
            if (c.driftT >= DRIFT_CHARGE && c.boostT < (DRIFT_BOOST >> 1)) c.boostT = DRIFT_BOOST >> 1;
            c.driftT = 0;
          }
        }
        if (speed > allow) { CTL.throttle = 0; CTL.brake = 1; }
        else if (speed > cap) CTL.throttle = 0;

        /* the rubber band, symmetric and clamped, applied to top speed only */
        c.band = bandFor(c);
        CTL.steer = steer;
        /* What it is holding, it uses. A rival used to keep a pickup for the
           rest of the race, so a boost it drove over was a boost denied to
           the player and nothing more. It reads the receipt for three quarters
           of a second first, then opens an envelope or shows a disc where it
           stands, and saves a boost for a straight it is not braking into. */
        /* the hold counts while the pickup is held, a fall included, and
           only a car still racing opens one: a classified car is driving
           for the crowd, and a rival that fell every few seconds never
           reached the boost cap while its count restarted */
        if (c.held) {
          if (++a.pickT >= AI_PICK_HOLD && c.state === ST_RACE) {
            const boost = c.held === PU_FUEL || c.held === PU_VAT;
            /* a boost waits for a straight, but not for ever: a circuit
               of nothing but bends would leave it held all race */
            if (!boost || (bend < AI_PICK_BEND && CTL.throttle > 0) || a.pickT >= AI_PICK_HOLD * 8) { FAIR.pickUsed++; usePickup(c); }
          }
        } else a.pickT = 0;
        return CTL;
      }

      /* A rival behind the player is helped exactly as much as a rival ahead is
         held back, and never by more than the clamp. The unit test walks the whole
         range of gaps and asserts the result never leaves it. */
      function bandFor(c) {
        return rubberBand(cars[0].prog - c.prog);
      }

      /* =================================================================
         UPDATE
         ================================================================= */
      function playerCtl() {
        const h = con.input.held;
        CTL.steer = h.left ? -1 : (h.right ? 1 : 0);
        CTL.throttle = (h.up || h.a) ? 1 : 0;
        CTL.brake = (h.down || h.b) ? 1 : 0;
        return CTL;
      }

      function updateRace() {
        race.tick++;
        if (race.state === RS_COUNT) {
          const hd = con.input.held;
          if (hd.up || hd.a) { if (race.gasAt === 0) race.gasAt = race.count; } else race.gasAt = 0;
          if (--race.count <= 0) {
            race.state = RS_RACE; banner("GO", 40); play(SFX.go);
            if (!cars[0].ai && race.gasAt > 0 && race.gasAt <= START_WINDOW) {
              cars[0].boostT = START_BOOST; play(SFX.turbo);
              if (!S.demo && !S.assess) { S.skStart = 1; bankMiles(cars[0], SK_START); banner("GOOD START +" + SK_START, 50); }
              else banner("GOOD START", 50);
            }
          }
          else if (race.count % 60 === 0) {
            banner(race.count >= 120 ? "3" : (race.count >= 60 ? "2" : "1"), 50);
            play(SFX.count);
          }
          stepCamera();
          return;
        }
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          if (c.state === ST_DONE) { stepCar(c, aiStep(c)); continue; }
          stepCar(c, c.ai ? aiStep(c) : playerCtl());
        }
        bumpCars();
        for (let i = 0; i < cars.length; i++) updateProgress(cars[i]);
        stepPickups();
        stepProps();
        checkStalled();
        stepParts();
        for (let i = 0; i < cars.length; i++) carParts(cars[i]);
        if (con.dev) trackStuck();
        sortOrder();
        watchOvertakes();
        if (race.closeNow) { race.closeNow = 0; closeTrack(); }
        else if (race.closeT > 0 && --race.closeT === 0) closeTrack();
        stepCamera();
        checkOffScreen();
        if (con.dev) fairness();
        if (S.banT > 0) S.banT--;
        if (S.lapShowT > 0) S.lapShowT--;
      }

      api.setStatus("Mileage Allowance");

      /* =================================================================
         UPDATE
         ================================================================= */
      /* One looped track, on the console's stream channel. The path is relative to
         the cartridge's own assets, not a key, because a key would mean a table
         inside the console. It plays only once the tool has produced the file:
         asking for a track that is not there is a broken request in the log. */
      const MUSIC = (A && A.meta && A.meta.music) || null;
      let musicOn = false, engineOn = false;
      function wantMusic(on) {
        if (!MUSIC || on === musicOn) return;
        musicOn = on;
        if (on) snd.music(MUSIC); else snd.musicStop(MUSIC_FADE);
      }

      function update() {
        S.tick++;
        if (S.gp) S.gpTicks++;                  // what criterion 11 is asserted against
        const take = con.input.take;
        if (take("start")) startPressed();
        if (take("b")) backPressed();
        if (take("select")) S.line = !S.line;
        if (take("c") && S.mode === MODE_RACE && !S.paused && cars.length && cars[0].state === ST_RACE) usePickup(cars[0]);   // not from the pause plaque, not after the line
        if (S.mode === MODE_RACE) {
          if (!S.paused) updateRace();
          if (race.state === RS_DONE && ++race.hold > FINISH_HOLD) showResults();
        } else if (S.mode === MODE_TITLE) {
          if (++S.idle > IDLE_ATTRACT) startRaceNow(true, 0);   // the attract loop
        } else if (S.mode === MODE_RESULT && S.demo) {
          if (--S.demoBack <= 0) { S.demo = false; S.mode = MODE_TITLE; S.idle = 0; api.setStatus(TITLE); }
        } else if (S.mode === MODE_MODE) {
          if (take("up")) { S.modeRow = S.modeRow === 0 ? MODE_ROWS.length - 1 : S.modeRow - 1; play(SFX.move); }
          if (take("down")) { S.modeRow = S.modeRow + 1 >= MODE_ROWS.length ? 0 : S.modeRow + 1; play(SFX.move); }
        } else if (S.mode === MODE_VEH) {
          if (take("left")) { S.veh = S.veh === 0 ? PICKABLE.length - 1 : S.veh - 1; play(SFX.move); }
          if (take("right")) { S.veh = S.veh + 1 >= PICKABLE.length ? 0 : S.veh + 1; play(SFX.move); }
        } else if (S.mode === MODE_TRACK) {
          if (take("up")) { S.track = S.track === 0 ? TRACKS.length - 1 : S.track - 1; play(SFX.move); }
          if (take("down")) { S.track = S.track + 1 >= TRACKS.length ? 0 : S.track + 1; play(SFX.move); }
        } else if (S.mode === MODE_RIVAL) {
          if (take("up")) { S.rival = S.rival === 0 ? AI_KIND.length - 1 : S.rival - 1; play(SFX.move); }
          if (take("down")) { S.rival = S.rival + 1 >= AI_KIND.length ? 0 : S.rival + 1; play(SFX.move); }
        }
        /* The stream track, when the cartridge has one, runs through the title
           and the race, pauses with the game and fades on the way to a results
           screen. The chip loop stands in for it until then and plays through
           the select screens too, on every voice the race is not using. The
           engine and the tyres are continuous voices and are silenced once, the
           tick the race stops running, so the loop can have their channels. */
        wantMusic(S.mode === MODE_TITLE || S.mode === MODE_RACE);
        const racing = S.mode === MODE_RACE && !S.paused;
        if (racing) { engineVoice(); engineOn = true; }
        else if (engineOn) { snd.silence(0); snd.silence(3); engineOn = false; }
        const quiet = S.mode === MODE_RESULT || S.mode === MODE_TABLE || S.mode === MODE_COMP;
        chipMusic(!quiet && !S.paused, S.mode !== MODE_RACE);
        snd.tick();
      }

      /* Start moves forward through the screens, B moves back. The race screens
         keep Start for pause and for continuing off the results. */
      function startPressed() {
        S.presses++;
        if (S.mode !== MODE_RACE) play(SFX.confirm);
        if (S.demo) { S.demo = false; S.mode = MODE_TITLE; S.idle = 0; return; }
        if (S.mode === MODE_TITLE) { S.mode = MODE_MODE; return; }
        if (S.mode === MODE_MODE) {
          if (S.modeRow === RACE_ASSESS && !anyRivalBeaten()) return;
          S.gp = S.modeRow === RACE_GP;
          S.assess = S.modeRow === RACE_ASSESS;
          S.mode = MODE_VEH;
          return;
        }
        if (S.mode === MODE_VEH) {
          if (S.gp) { startGrandPrix(); return; }
          S.mode = S.assess ? MODE_RIVAL : MODE_TRACK;
          return;
        }
        if (S.mode === MODE_RIVAL) {
          if (!rivalBeaten(S.rival)) return;
          S.mode = MODE_TRACK;
          return;
        }
        if (S.mode === MODE_TRACK) {
          if (!trackSeen(S.track)) return;
          if (S.assess) { startAssessment(); return; }
          startRaceNow(false);
          return;
        }
        if (S.mode === MODE_EVENT) { startEvent(); return; }
        if (S.mode === MODE_RESULT) {
          if (!S.gp) { S.mode = MODE_MODE; return; }
          S.mode = MODE_TABLE;
          return;
        }
        if (S.mode === MODE_TABLE) {
          S.mode = S.event >= S.events ? MODE_COMP : MODE_EVENT;
          if (S.mode === MODE_COMP) { recordBest(); play(computation().net < 0 ? SFX.payable : SFX.refund); }
          return;
        }
        if (S.mode === MODE_COMP) { S.gp = false; S.mode = MODE_TITLE; S.idle = 0; return; }
        S.paused = !S.paused;
        if (S.paused) snd.musicPause(); else snd.musicResume();
        api.setStatus(S.paused ? "Paused" : TITLE);
      }

      /* =================================================================
         GRAND PRIX
         Eight events on the eight dates, in the tool's order, which is the order
         of the tax year. Three rivals of the four in each event, so each of them
         sits two out, and the one whose vehicle the player has taken swaps with
         whoever was resting.
         ================================================================= */
      function startGrandPrix() {
        S.gp = true;
        S.gpTicks = 0;
        S.event = 0;
        S.events = TRACKS.length;
        /* ?dev&events=N shortens the championship, so the last screen can be
           reached in a test without driving the whole tax year. */
        if (con.dev) {
          const want = con.arg("events") | 0;
          if (want > 0 && want < S.events) S.events = want;
        }
        S.miles = 0; S.penalty = 0; S.gantry = 0; S.zone = 0;
        for (let i = 0; i < PTS.length; i++) PTS[i] = 0;
        EVENT_ROWS.length = 0;
        S.mode = MODE_EVENT;
      }

      function eventRivals(e, veh) {
        const n = RIVAL_ORDER.length;
        const out = [e % n, (e + 1) % n, (e + 2) % n];
        const resting = (e + 3) % n;
        for (let i = 0; i < out.length; i++) if (RIVAL_ORDER[out[i]] === veh) out[i] = resting;
        return out;
      }

      function startEvent() {
        const veh = PICKABLE.length ? PICKABLE[S.veh] : 0;
        const seed = ((con.tick * 2654435761) ^ (veh << 13) ^ S.presses) | 0;
        S.seed = seed;
        S.paused = false;
        S.demo = false;
        S.track = S.event % TRACKS.length;
        if (!startRace(TRACKS[S.track].key, veh, eventRivals(S.event, veh), seed)) return;
        api.setStatus(TR.t.name);
      }

      /* Points, and the row the table prints. */
      function closeEvent() {
        const V = VEH[cars[0].veh];
        for (let i = 0; i < race.order.length; i++) {
          const c = cars[race.order[i]];
          const p = POINTS[i < POINTS.length ? i : POINTS.length - 1];
          /* The player's car is the player's whoever is driving it: under
             auto=1 it carries an AI, and its points went to the Auditor. */
          PTS[c === cars[0] ? YOU : c.ai.kind] += p;
        }
        const place = placeOf(cars[0]);
        EVENT_ROWS.push({
          track: S.track,
          place: place,
          pts: POINTS[place - 1 < POINTS.length ? place - 1 : POINTS.length - 1],
          claim: claim(S.miles, V ? V.rate : 0) - S.penalty - S.gantry - S.zone
        });
        S.event++;
      }

      /* The final three lines: the refund, the placing and the rank. */
      function computation() {
        const V = VEH[cars.length ? cars[0].veh : 0];
        const gross = claim(S.miles, V ? V.rate : 0);
        const bik = charge(V, S.events);
        const ded = S.penalty + S.gantry + S.zone;
        const net = gross - bik - ded;
        let place = 1;
        for (let i = 0; i < PTS.length; i++) if (i !== YOU && PTS[i] > PTS[YOU]) place++;
        const rank = rankOf(net, V, place === 1);
        return { gross: gross, bik: bik, ded: ded, net: net, place: place, rank: rank, V: V };
      }

      function backPressed() {
        if (S.mode === MODE_MODE) { S.mode = MODE_TITLE; S.idle = 0; }
        else if (S.mode === MODE_VEH) S.mode = MODE_MODE;
        else if (S.mode === MODE_RIVAL) S.mode = MODE_VEH;
        else if (S.mode === MODE_TRACK) S.mode = S.assess ? MODE_RIVAL : MODE_VEH;
      }

      /* idx names the track; the attract loop passes 0 because the demonstration
         race is always The Desk, and everything else uses the chosen one. */
      function startRaceNow(demo, idx, seedArg) {
        if (!TRACKS.length) return;
        S.paused = false;
        /* Miles and charges run across a whole Grand Prix on one counter. A single
           race is its own championship of one, so it starts them at zero. */
        if (!S.gp) { S.miles = 0; S.penalty = 0; S.gantry = 0; S.zone = 0; S.events = 1; }
        S.demo = !!demo;
        S.assess = false;                              // a race, whatever screen was left behind
        S.track = (idx === undefined ? S.track : idx) % TRACKS.length;
        S.gp = S.gp && !S.demo;
        const veh = PICKABLE.length ? PICKABLE[S.veh] : 0;
        /* No clock and no Math.random, so the seed is the player's own timing:
           the launch tick, the vehicle and the number of presses seen so far.
           A dev seed argument overrides it, which is what lets the AI check run
           the same race from a fixed seed. */
        const seed = seedArg === undefined
          ? (((con.tick * 2654435761) ^ (veh << 13) ^ S.presses) | 0)
          : (seedArg | 0);
        S.seed = seed;
        const key = TRACKS[S.track].key;
        if (!startRace(key, veh, rivalsFor(veh), seed)) return;
        api.setStatus(S.demo ? "Attract" : TR.t.name);
      }

      /* Three of the four rivals, by personality. A rival is a driver and a
         vehicle together, so the return is the roster slot and not a vehicle: the
         Auditor is always in the saloon and the Field Officer always in the van.
         The one whose vehicle the player has taken sits the race out. */
      function rivalsFor(veh) {
        const out = [];
        for (let k = 0; k < RIVAL_ORDER.length && out.length < 3; k++) {
          if (RIVAL_ORDER[k] === veh) continue;
          out.push(k);
        }
        while (out.length < 3) out.push(out.length);
        return out;
      }

      function showResults() {
        /* A banner is a race element and its clock only runs in a race: one
           set in the last ticks before the results, a LOST RECEIPT as the
           duel's last light moved, stayed up over the result and over the
           menu after it until the next race started. */
        S.banT = 0;
        for (let i = 0; i < race.order.length; i++) {
          const c = cars[race.order[i]];
          if (!c.place) c.place = i + 1;
        }
        if (S.gp && !S.demo) closeEvent();
        if (!S.demo && TRACKS.length) { SAVE[SV_TRACKS] |= 1 << S.track; saveNow(); }
        /* beating a rival in a championship event is what unlocks the grudge match */
        if (S.gp && !S.demo) {
          for (let i = 1; i < cars.length; i++) {
            const c = cars[i];
            if (c.ai && placeOf(cars[0]) < placeOf(c)) markRivalBeaten(c.ai.kind);
          }
        }
        S.mode = MODE_RESULT;
        S.tick = 0;
        if (S.assess) play(S.lights >= LIGHTS ? SFX.refund : SFX.payable);
        /* the attract loop shows the result too, then hands the screen back */
        if (S.demo) S.demoBack = DEMO_RESULT_HOLD;
      }

      /* =================================================================
         DRAW
         Tiles, then shadows, then cars by world y so a car lower on the screen
         is in front, then the HUD, then the banner. No clear before the tiles:
         they cover the screen.
         ================================================================= */
      const ATLAS = (TILES && TILES.pix) ? { w: TILE, h: TILE * TILES.count, data: TILES.pix } : null;

      function drawTiles() {
        const cx = cam.x >> 8, cy = cam.y >> 8;
        const ox = cx & 15, oy = cy & 15, tx0 = cx >> 4, ty0 = cy >> 4;
        for (let ty = 0; ty < 16; ty++) {
          const my = ty0 + ty;
          const row = my * MAP_W;
          for (let tx = 0; tx < 21; tx++) {
            const mx = tx0 + tx;
            const id = (mx < 0 || my < 0 || mx >= MAP_W || my >= MAP_H) ? 0 : TR.t.map[row + mx];
            gfx.layer(ATLAS, 0, id << 4, tx * TILE - ox, ty * TILE - oy, TILE, TILE);
          }
        }
      }

      /* The racing line overlay, on SELECT. It is the waypoint path itself, so it
         shows the route the AI reads rather than a drawn ribbon. */
      /* The racing line, a dot every eight pixels along each segment of the
         path. It used to be a dot at each waypoint only, forty to sixty
         pixels apart, which read as scattered marks and not as a line. The
         segment's own heading and length walk it, so the dots sit on the
         path the AI drives and not on a chord between the waypoints. */
      function drawLine() {
        const n = segCount();
        for (let i = 0; i < n; i++) {
          const x0 = segX(i) - cam.x, y0 = segY(i) - cam.y, h = segH(i);
          const dx = fx.cos(h) << 3, dy = fx.sin(h) << 3;        // eight pixels along, 24.8
          const steps = segL(i) >> 11;                            // segL is 24.8, so 24.8 >> 8 >> 3
          for (let k = 0; k <= steps; k++) {
            const x = fx.asr(x0 + dx * k, 8), y = fx.asr(y0 + dy * k, 8);
            if (x < -2 || x >= SCR_W + 2 || y < -2 || y >= SCR_H + 2) continue;
            gfx.rect(x - 1, y - 1, 3, 3, k === 0 ? PAL.white : PAL.mint);
          }
        }
      }

      /* One vehicle, from the sixteen headings the tool baked. The heading is
         24.8, so the sprite is chosen by rounding the whole heading to the
         nearest sixteenth, which wraps without a branch. Nothing is flipped or
         rotated here: the tool owns every flip so a runtime one cannot disagree
         with it by a pixel. The shadow goes down first, on the ground, which is
         the only cue that a car is in the air. */
      const VSPR = (A.sprites && A.sprites.veh) || null;
      const SHADOW = (A.sprites && A.sprites.shadow) || null;
      function drawCar(c) {
        const V = VEH[c.veh];
        const gy = fx.asr(c.y - cam.y, 8), lift = c.z >> 8;
        const sx = fx.asr(c.x - cam.x, 8), sy = gy - lift;
        const set = VSPR ? VSPR[c.veh] : null;
        const spr = set ? set[(((c.h >> 8) + 8) >> 4) & 15] : null;
        if (SHADOW) gfx.blit(SHADOW, sx, gy + 1, false, null);
        if (spr) { gfx.blit(spr, sx, sy, false, null); return; }
        /* the fallback, for a build whose sprites have not been generated yet */
        const hw = V.colW >> 1, hh2 = V.colH >> 1, b = V.palBase;
        gfx.rect(sx - hw - 1, sy - hh2 - 1, V.colW + 2, V.colH + 2, PAL.ink);
        gfx.rect(sx - hw, sy - hh2, V.colW, V.colH, b + 1);
      }

      /* The YOU marker: a plaque and a chevron over the player's car through
         the countdown and the first two seconds, and for a moment after any
         placement by the rules, because four cars put down in a bunch behind
         the leader look alike for the half second it takes to find your own,
         and that half second is the race. Read from race.tick and a timer the
         placement sets and nothing else reads, so it is rendering, not rule.
         Never in the attract loop, where nobody is you. */
      function drawMarker() {
        const you = cars[0];
        if (S.demo || S.auto || you.state !== ST_RACE) return;   // nobody is you when the AI drives
        if (race.tick >= COUNT_TICKS + MARK_START && you.markT <= 0) return;
        const bob = (S.tick >> 3) & 1;
        const sx = fx.asr(you.x - cam.x, 8), sy = fx.asr(you.y - cam.y, 8) - (you.z >> 8);
        const w = gfx.textW("YOU", 1) + 6, x0 = sx - (w >> 1), y0 = sy - 27 - bob;
        gfx.rect(x0, y0, w, 11, PAL.ink);
        gfx.rect(x0 + 1, y0 + 1, w - 2, 9, PAL.panel);
        gfx.text("YOU", x0 + 3, y0 + 2, PAL.white, 1);
        /* the chevron, three rows narrowing to a point above the roof */
        gfx.rect(sx - 3, y0 + 11, 7, 1, PAL.ink);
        gfx.rect(sx - 2, y0 + 12, 5, 1, PAL.white);
        gfx.rect(sx - 1, y0 + 13, 3, 1, PAL.white);
        gfx.rect(sx, y0 + 14, 1, 1, PAL.white);
      }

      /* A vehicle's sprite facing right, beside a name on a list, so the names
         on the results, the event card and the standings connect to the cars
         on the track. x and y are the row's text origin; the icon's centre
         sits eight pixels in and level with the text. */
      function drawCarIcon(vi, x, y) {
        const set = VSPR ? VSPR[vi] : null;
        const spr = set ? set[0] : null;
        if (spr) gfx.blit(spr, x + 8, y + 3, false, null);
        else { const V = VEH[vi]; if (V) gfx.rect(x + 3, y, 10, 7, V.palBase + 1); }
      }

      /* A sprite at twice its size, for the menus only: every pixel that is not
         transparent becomes a 2 by 2 block through the console's own rect. The
         race never needs a scaled blit, so the console API does not grow one for
         the sake of a menu; the loop is over the cartridge's own asset rows. */
      function blit2x(spr, x, y) {
        const w = spr.w, h = spr.h, d = spr.data;
        const x0 = x - (spr.ax << 1), y0 = y - (spr.ay << 1);
        for (let j = 0; j < h; j++) {
          const row = j * w;
          for (let i = 0; i < w; i++) {
            const v = d[row + i];
            if (v) gfx.rect(x0 + (i << 1), y0 + (j << 1), 2, 2, v);
          }
        }
      }

      /* The pickup fallback for a build whose sheet has no pickup sprites: a
         boxed initial in the pickup's own colour, bobbing on the tick so it
         reads as a thing to collect. The sheet has them, so this never draws. */
      const PU_COL = [0, PAL.orange, PAL.green, PAL.blue, PAL.white, PAL.red];
      /* The five pickups, in the tool's own order, so the sprite and the rule
         cannot drift apart. The same sprite is used on the track and in the HUD
         slot, which is what makes the slot readable at a glance. */
      const PU_SPR = [
        null,
        (A.sprites.pickups && A.sprites.pickups.fuel) || null,
        (A.sprites.pickups && A.sprites.pickups.log) || null,
        (A.sprites.pickups && A.sprites.pickups.disc) || null,
        (A.sprites.pickups && A.sprites.pickups.vat) || null,
        (A.sprites.pickups && A.sprites.pickups.envelope) || null
      ];

      /* The three props, from the tool's sheet: the camera and the gantry
         stand on the racing line and are drawn tall, the zone is a ring off
         it. They had sprites, tracks and a rule that charged for them from the
         first day, and no draw call, so every camera the player paid for was
         invisible and the manual's "lift off or pay" was a decision nobody
         could make by sight. Drawn under the cars, like the pickups, so a car
         passing a post is never hidden by it. */
      const PROP_SPR = [
        (A.sprites.props && A.sprites.props.camera) || null,
        (A.sprites.props && A.sprites.props.gantry) || null,
        (A.sprites.props && A.sprites.props.zone) || null
      ];
      function drawProps() {
        const props = TR.t.props;
        for (let i = 0; i < props.length; i++) {
          const p = props[i];
          /* the tiles' rounding, not the cars': a post stands on the ground
             and slides with it, and the road markings under a gantry are
             tiles; the cars are a pixel off the tiles already */
          const x = ((p.x << 4) + 8) - fx.asr(cam.x, 8), y = ((p.y << 4) + 8) - fx.asr(cam.y, 8);
          if (x < -40 || x > SCR_W + 40 || y < -40 || y > SCR_H + 40) continue;
          const spr = PROP_SPR[p.type];
          if (spr) gfx.blit(spr, x, y, false, null);
          else gfx.rect(x - 4, y - 4, 8, 8, p.type === PROP_CAMERA ? PAL.amber : (p.type === PROP_GANTRY ? PAL.green : PAL.red));
          /* A camera the player is closing on above its limit blinks red at
             the lens, and stops the moment the car is under it, so lifting
             off has something to watch. The game has no speedometer and the
             limit is the camera's own, so this is the only way to read it. */
          if (p.type === PROP_CAMERA && !S.assess && cars.length && cars[0].state === ST_RACE && ((S.tick >> 2) & 1)) {
            /* only a camera still to be passed this lap, and only one ahead
               on the path within three segments: a camera on the next
               straight of a tight circuit is near in pixels and far in the
               lap, and a camera already paid for warns of nothing */
            const you = cars[0];
            const ahead = p.prog - (you.prog - (you.lap + you.ahead - you.back) * pathLen());   // the lap the car is on, whatever the line has yet to rule
            if (!(you.propMask & (1 << i)) && ahead >= 0 && ahead < 3 * SEG) {
              const dx = fx.asr(you.x, 8) - ((p.x << 4) + 8), dy = fx.asr(you.y, 8) - ((p.y << 4) + 8);
              if (dx * dx + dy * dy < CAMERA_WARN * CAMERA_WARN && fx.dist(you.vx, you.vy) > p.speed) {
                gfx.rect(x + 3, y - 10, 2, 3, PAL.red);   // over the lens pixels of the sheet's camera
              }
            }
          }
          /* The zone charges a car within ZONE_R of its centre, and its sprite
             is a sixteen pixel ring, a third of that, so the boundary a car is
             charged at is drawn as a dotted ring at the true radius: sixteen
             dots from the console's own sine table, one every sixteenth of a
             turn, in the ring's colour. */
          if (p.type === PROP_ZONE && !S.assess) {       // the duel charges nothing, so it draws no boundary
            for (let k = 0; k < 16; k++) {
              const h = k << 4;
              const dx = fx.asr(fx.cos(h) * ZONE_R, 16), dy = fx.asr(fx.sin(h) * ZONE_R, 16);
              gfx.rect(x + dx - 1, y + dy - 1, 2, 2, PAL.red);
            }
          }
        }
      }

      function drawPickup(kind, x, y) {
        const spr = PU_SPR[kind];
        if (spr) { gfx.blit(spr, x, y, false, null); return; }
        gfx.rect(x - 6, y - 6, 12, 12, PAL.ink);
        gfx.rect(x - 5, y - 5, 10, 10, PU_COL[kind]);
        gfx.text(PU_LETTER[kind], x - 2, y - 3, PAL.ink, 1);
      }

      function drawPickups() {
        for (let i = 0; i < pickups.length; i++) {
          const p = pickups[i];
          if (p.backT > 0) continue;
          const x = fx.asr(p.x - cam.x, 8), y = fx.asr(p.y - cam.y, 8);
          if (x < -12 || x > SCR_W + 12 || y < -12 || y > SCR_H + 12) continue;
          drawPickup(p.kind, x, y - (((S.tick + i * 7) >> 3) & 1));
        }
      }

      function drawCars() {
        const o = [];
        for (let i = 0; i < cars.length; i++) o.push(cars[i]);
        for (let i = 1; i < o.length; i++) {            // insertion sort, stable and tiny
          const v = o[i];
          let j = i - 1;
          while (j >= 0 && o[j].y > v.y) { o[j + 1] = o[j]; j--; }
          o[j + 1] = v;
        }
        for (let i = 0; i < o.length; i++) if (o[i].z === 0) drawCar(o[i]);
        for (let i = 0; i < o.length; i++) if (o[i].z > 0) drawCar(o[i]);
        for (let i = 0; i < o.length; i++) if (o[i].draftT > 0 && o[i].state === ST_RACE) drawWake(o[i]);
      }

      /* Streaks beside a car in another's wake: a decoration, not read by the
         simulation. */
      function drawWake(c) {
        const hh = (c.h >> 8) & 255;
        const bx = fx.cos(hh), by = fx.sin(hh);
        const sx = fx.asr(c.x - cam.x, 8), sy = fx.asr(c.y - cam.y, 8) - (c.z >> 8);
        for (let k = 0; k < 3; k++) {
          const back = 9 + ((k * 7 + S.tick) % 14);
          const off = (k & 1) ? 6 : -6;
          const px = sx - fx.asr(bx * back + by * off, 8);
          const py = sy - fx.asr(by * back - bx * off, 8);
          gfx.rect(px, py, 2, 1, PAL.white);
        }
      }

      /* The eight light meter, filled from the middle outward: red toward a
         penalty on the left, green toward a refund on the right. Level is
         empty; every light the player wins lights the next green cell out
         from the middle, every one lost the next red cell. It used to light
         all four red cells at level, which read as already losing. */
      function drawMeter() {
        const half = LIGHTS >> 1;
        for (let i = 0; i < LIGHTS; i++) {
          const x = 6 + i * 11;
          const lit = i < half ? (i >= S.lights) : (S.lights > i);
          gfx.rect(x, 3, 10, 10, lit ? (i < half ? PAL.red : PAL.green) : PAL.greyD);
          gfx.frame(x, 3, 10, 10, PAL.ink);
        }
      }

      function drawHud() {
        const you = cars[0];
        gfx.rect(0, 0, SCR_W, 16, PAL.panel);
        gfx.hline(0, 16, SCR_W, PAL.ink);
        if (S.assess) {
          drawMeter();
        } else {
          const shown = fx.clamp(you.lap + 1, 1, race.limit);
          gfx.text("LAP " + shown + "/" + race.limit, 6, 5, PAL.white, 1);
          /* The place flashes when it changes, white for a place gained and
             red for one lost, so an overtake either way is read off the bar
             and not only off the road. A change has to hold for twelve
             ticks before it shows: a third of lead changes are undone
             inside six, and those would only flicker it. */
          const place = placeOf(you);
          if (place !== S.posCand) { S.posCand = place; S.posHold = 0; }
          else if (S.posHold < POS_HOLD) S.posHold++;
          if (S.posHold >= POS_HOLD && place !== S.posShown) {
            /* not for the sort out off the grid, where every place is new */
            if (S.posShown > 0 && race.state === RS_RACE && race.tick > COUNT_TICKS + 60) {
              S.posT = POS_FLASH; S.posUp = place < S.posShown ? 1 : 0;
            }
            S.posShown = place;
          }
          const flash = S.posT > 0 && ((S.posT >> 2) & 1);
          if (S.posT > 0) S.posT--;
          gfx.text("POS " + (S.posShown || place) + "/" + cars.length, 74, 5,
            flash ? (S.posUp ? PAL.white : PAL.red) : PAL.mint, 1);
        }
        /* the counter, and the rate the next mile earns. The rate flashes for
           thirty ticks when the taper crosses, which happens mid championship.
           The Assessment has no miles, so its bar carries the meter alone. */
        if (!S.assess) {
          const V = VEH[you.veh];
          const rate = liveRate(V, S.miles);
          const stamp = S.stampT > 0 && ((S.stampT >> 2) & 1);
          gfx.textR(rate + "P", SCR_W - 6, 5, stamp ? PAL.white : PAL.dim, 1);
          gfx.textR(miles(S.miles) + " MI", SCR_W - 30, 5, PAL.amber, 1);
          if (S.stampT > 0) S.stampT--;
        }

        /* what you are holding, the same sprite the track shows, in the slot */
        gfx.frame(152, 1, 14, 14, PAL.greyD);
        if (you.held) {
          gfx.clip(153, 2, 12, 12);
          drawPickup(you.held, 159, 8);
          gfx.clipOff();
          gfx.text("C", 169, 5, PAL.dim, 1);            // the button that uses it, for a first race
        }
        /* The rival's name goes under the bar rather than beside the meter,
           because the longer names ran into the pickup slot at 152. */
        if (race.closeT > 0 && you.state === ST_RACE) {
          /* the deadline: whole seconds, red and blinking for the last ten */
          const secs = fx.floor(fx.div(race.closeT + 59, 60)), late = race.closeT < 600;
          if (!late || ((S.tick >> 3) & 1)) {
            underBar("DEADLINE 0:" + (secs < 10 ? "0" : "") + secs, late ? PAL.red : PAL.amber);
          }
        } else if (S.lapShowT > 0) {
          underBar((S.lapBest ? "BEST LAP " : "LAP ") + lapTime(S.lastLap), S.lapBest ? PAL.green : PAL.greyL);
        } else if (S.demo) underBar("DEMONSTRATION", PAL.greyL);
        else if (S.auto) underBar("AUTO", PAL.greyL);
        else if (S.assess) underBar("VS " + AI_KIND[S.rival].name, PAL.greyL);
        else if (race.state === RS_RACE && you.state === ST_RACE) {
          /* The camera follows the leader, and when that is not you the
             line says who it is following, so the screen's drift has a name
             on it; the genre's whole tension, said out loud. */
          const lead = leaderCar();
          if (lead && lead !== you && lead.ai) underBar("CAMERA ON " + lead.ai.k.short, PAL.greyL);
        }

        /* the boost meter, six segments, bottom right */
        const segs = fx.floor(fx.div(you.boostT * 6, BOOST_TICKS));
        for (let i = 0; i < 6; i++) {
          gfx.rect(SCR_W - 56 + i * 9, SCR_H - 10, 7, 6, i < segs ? PAL.orange : PAL.greyD);
        }
        if (you.shield) gfx.text("DISC", 6, SCR_H - 11, PAL.blue, 1);
      }

      /* The line under the bar, on its own small plaque: dim text straight
         over the road vanished on the light tiles, the blotter and the
         paper, and this line carries the deadline. */
      function underBar(text, colour) {
        const w = gfx.textW(text, 1) + 8;
        gfx.rect(160 - (w >> 1), 17, w, 11, PAL.ink);
        gfx.textC(text, 160, 19, colour, 1);
      }

      /* Thousands are grouped with a comma, which the shared font has. */
      function miles(n) {
        const s = String(n | 0);
        let out = "", k = 0;
        for (let i = s.length - 1; i >= 0; i--) {
          out = s.charAt(i) + out;
          if (++k === 3 && i > 0) { out = "," + out; k = 0; }
        }
        return out;
      }

      /* The banner sits under the bar, not across the middle: the camera
         holds the leader at the centre and puts a rescued car just behind
         it, so a plaque there covered the very cars the words were about,
         LOST RECEIPT over the car that had just been put down and the count
         over the grid. */
      function drawBanner() {
        if (S.banT <= 0 || !S.banText) return;
        const w = gfx.textW(S.banText, 2) + 16;
        gfx.rect(160 - (w >> 1), 30, w, 20, PAL.ink);
        gfx.textC(S.banText, 160, 35, PAL.white, 2);
      }

      /* Pence, grouped and with the P the game counts in. */
      function pence(n) { return miles(n) + "P"; }

      /* A head to head ends on the meter, so it gets its own result. */
      function drawAssessResult() {
        gfx.clear(PAL.bg);
        const won = S.lights >= LIGHTS;
        gfx.textC("ASSESSMENT", 160, 20, PAL.mint, 2);
        /* the rival's car beside its name, as on every other list of rivals */
        const rn = AI_KIND[S.rival].name, rw = gfx.textW(rn, 1);
        drawCarIcon(RIVAL_ORDER[S.rival], 160 - (rw >> 1) - 22, 48);
        gfx.text(rn, 160 - (rw >> 1), 48, PAL.dim, 1);
        gfx.textC(won ? "REFUND" : "PAYABLE", 160, 88, won ? PAL.green : PAL.red, 2);
        gfx.textC(won ? "THE CLAIM IS ACCEPTED" : "THE CLAIM IS NOT ACCEPTED", 160, 120, PAL.white, 1);
        gfx.textC(S.lights + " LIGHTS TO " + (LIGHTS - S.lights), 160, 140, PAL.greyM, 1);
        if ((S.tick >> 4) & 1) gfx.textC("PRESS START", 160, 200, PAL.white, 1);
      }

      function drawResults() {
        if (S.assess) { drawAssessResult(); return; }
        gfx.clear(PAL.bg);
        gfx.textC("RESULT", 160, 10, PAL.mint, 2);
        gfx.textC(TR.t.name, 160, 30, PAL.dim, 1);
        for (let i = 0; i < race.order.length; i++) {
          const c = cars[race.order[i]];
          const y = 48 + i * 12;
          const you = c === cars[0];                   // whoever is driving it, under auto too
          gfx.text(String(i + 1), 40, y, PAL.amber, 1);
          drawCarIcon(c.veh, 50, y);
          gfx.text(you ? "TALLY MARSH" : c.ai.k.name, 70, y, you ? PAL.white : PAL.dim, 1);
          gfx.textR(miles(c.miles) + " MI", 280, y, you ? PAL.green : PAL.greyM, 1);
        }

        /* the claim for this race, the way a computation reads */
        const you = cars[0], V = VEH[you.veh];
        const step = R_STEP;
        const at45 = S.miles < step ? S.miles : step;
        const at25 = S.miles - at45;
        const gross = claim(S.miles, V ? V.rate : 0);
        const ded = S.penalty + S.gantry + S.zone;
        gfx.hline(30, 100, 260, PAL.greyD);
        let y = 105;
        /* the skill miles, itemised: these are already inside the miles below */
        if (S.skStart) { row(y, "GOOD START", "+" + SK_START + " MI", PAL.mint); y += 11; }
        if (S.skClean) { row(y, S.skClean + (S.skClean === 1 ? " CLEAN LAP" : " CLEAN LAPS"), "+" + S.skClean * SK_CLEAN + " MI", PAL.mint); y += 11; }
        if (S.skDrift) { row(y, S.skDrift + (S.skDrift === 1 ? " DRIFT TURBO" : " DRIFT TURBOS"), "+" + S.skDrift * SK_DRIFT + " MI", PAL.mint); y += 11; }
        if (V && V.rate) {
          row(y, miles(S.miles) + " MILES AT " + V.rate + "P", pence(gross)); y += 11;
        } else {
          row(y, miles(at45) + " MILES AT " + R_FIRST + "P", pence(at45 * R_FIRST)); y += 11;
          if (at25 > 0) { row(y, miles(at25) + " MILES AT " + R_AFTER + "P", pence(at25 * R_AFTER)); y += 11; }
        }
        row(y, "MILEAGE CLAIM", pence(gross)); y += 13;
        if (S.gantry) { row(y, "LESS ULEZ GANTRIES", pence(S.gantry)); y += 11; }
        if (S.penalty) { row(y, "LESS SPEED CAMERAS", pence(S.penalty)); y += 11; }
        if (S.zone) { row(y, "LESS CONGESTION CHARGE", pence(S.zone)); y += 11; }
        gfx.hline(30, y - 3, 260, PAL.greyD);
        row(y + 1, "CLAIM SO FAR", pence(gross - ded));
        if (S.raceBest) row(y + 13, "BEST LAP", lapTime(S.raceBest));
        if ((S.tick >> 4) & 1) gfx.textC("PRESS START", 160, 231, PAL.white, 1);
      }

      function row(y, label, value, col) {
        gfx.text(label, 30, y, PAL.dim, 1);
        gfx.textR(value, 290, y, col === undefined ? PAL.white : col, 1);
      }

      /* The dev overlay: the seed, and per car the place, the lap, the progress
         and the two stuck numbers criterion 6 is written in terms of. */
      function drawDev() {
        gfx.rect(0, 176, SCR_W, 64, PAL.ink);
        gfx.text("SEED " + S.seed + (S.demo ? "  DEMO" : ""), 4, 180, PAL.amber, 1);
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i], y = 192 + i * 10;
          gfx.text((i + 1) + " L" + c.lap + " P" + (c.prog >> SEG_SHIFT) +
            " STILL " + c.still + "/" + c.stillMax + " STUCK " + c.stuck, 4, y,
            i === 0 ? PAL.white : PAL.dim, 1);
        }
      }

      /* The gameplay digest, for the replay and the duration check. Pure: it
         reads state and writes nothing. Per car x, y, heading, velocity, progress
         and lap, then the camera and the money counters. The console adds its own
         RNG state around this. */
      const DIGEST = new Int32Array(4 * 7 + 12);
      function stateDigest() {
        let n = 0;
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          DIGEST[n++] = c.x; DIGEST[n++] = c.y; DIGEST[n++] = c.h;
          DIGEST[n++] = c.vx; DIGEST[n++] = c.vy; DIGEST[n++] = c.prog; DIGEST[n++] = c.lap;
        }
        while (n < 28) DIGEST[n++] = 0;
        DIGEST[28] = cam.x; DIGEST[29] = cam.y;
        DIGEST[30] = S.miles; DIGEST[31] = S.penalty; DIGEST[32] = S.gantry; DIGEST[33] = S.zone;
        DIGEST[34] = cars.length ? cars[0].held : 0;
        DIGEST[35] = cars.length ? cars[0].boostT : 0;
        DIGEST[36] = cars.length ? cars[0].veh : -1;
        DIGEST[37] = S.mode;
        DIGEST[38] = S.demo ? 1 : 0;
        DIGEST[39] = S.lights;
        return DIGEST;
      }

      /* The driver names, player last, for the standings. */
      function driverName(i) { return i === YOU ? "TALLY MARSH" : AI_KIND[i].short; }

      /* The event card: the date large, the track, the deadline it sits on, who
         is in this one and where the championship stands. */
      function drawEventCard() {
        gfx.clear(PAL.bg);
        const t = TRACKS[S.event % TRACKS.length];
        gfx.text("EVENT " + (S.event + 1) + " OF " + S.events, 14, 12, PAL.dim, 1);
        gfx.text(t.date, 14, 30, PAL.amber, 2);
        gfx.text(t.name, 14, 56, PAL.white, 1);
        gfx.text(t.event, 14, 70, PAL.mint, 1);
        gfx.text(t.surface + ", " + t.laps + " LAPS", 14, 84, PAL.greyM, 1);

        const veh = PICKABLE.length ? PICKABLE[S.veh] : 0;
        const riv = eventRivals(S.event, veh);
        gfx.text("IN THIS EVENT", 14, 108, PAL.dim, 1);
        for (let i = 0; i < riv.length; i++) {
          drawCarIcon(RIVAL_ORDER[riv[i]], 14, 122 + i * 20);
          gfx.text(AI_KIND[riv[i]].name, 34, 122 + i * 20, PAL.greyL, 1);
          gfx.text(AI_KIND[riv[i]].tag, 34, 131 + i * 20, PAL.dim, 1);
        }

        gfx.vline(178, 100, 96, PAL.greyD);
        gfx.text("STANDINGS", 190, 108, PAL.dim, 1);
        const order = [0, 1, 2, 3, 4];
        for (let i = 1; i < order.length; i++) {
          const v = order[i];
          let j = i - 1;
          while (j >= 0 && PTS[order[j]] < PTS[v]) { order[j + 1] = order[j]; j--; }
          order[j + 1] = v;
        }
        for (let i = 0; i < order.length; i++) {
          const k = order[i], y = 122 + i * 13;
          drawCarIcon(k === YOU ? veh : RIVAL_ORDER[k], 184, y);
          gfx.text(driverName(k), 204, y, k === YOU ? PAL.white : PAL.dim, 1);
          gfx.textR(String(PTS[k]), 306, y, k === YOU ? PAL.amber : PAL.greyM, 1);
        }
        if ((S.tick >> 4) & 1) gfx.textC("PRESS START", 160, 210, PAL.white, 1);
      }

      /* A name cut to fit a column, without the comma or space the cut can
         leave hanging: "THE KITCHEN TABLE, 11PM" ends at TABLE, not at the
         comma. */
      function shortName(name, n) {
        let end = name.length < n ? name.length : n;
        while (end > 0 && (name.charAt(end - 1) === "," || name.charAt(end - 1) === " ")) end--;
        return name.slice(0, end);
      }

      /* The championship table: a row per event, the done ones bright. */
      function drawTable() {
        gfx.clear(PAL.bg);
        gfx.textC("THE TAX YEAR", 160, 10, PAL.mint, 2);
        gfx.text("DATE", 14, 32, PAL.dim, 1);
        gfx.text("EVENT", 74, 32, PAL.dim, 1);
        gfx.text("POS", 196, 32, PAL.dim, 1);
        gfx.text("PTS", 232, 32, PAL.dim, 1);
        gfx.textR("CLAIM", 306, 32, PAL.dim, 1);
        gfx.hline(14, 42, 292, PAL.greyD);
        for (let i = 0; i < TRACKS.length; i++) {
          const y = 48 + i * 20, done = i < EVENT_ROWS.length;
          const t = TRACKS[i], r = done ? EVENT_ROWS[i] : null;
          gfx.text(t.date, 14, y, done ? PAL.amber : PAL.greyD, 1);
          gfx.text(shortName(t.name, 19), 74, y, done ? PAL.white : PAL.greyD, 1);
          if (!done) continue;
          gfx.text(String(r.place), 202, y, PAL.mint, 1);
          gfx.text(String(r.pts), 238, y, PAL.mint, 1);
          gfx.textR(pence(r.claim), 306, y, PAL.green, 1);
        }
        if ((S.tick >> 4) & 1) {
          gfx.textC(S.event >= S.events ? "PRESS START FOR THE COMPUTATION" : "PRESS START", 160, 222, PAL.white, 1);
        }
      }

      /* The last screen of a championship, laid out as a computation. It is the
         win screen and the lose screen, which is the joke. */
      function drawComputation() {
        gfx.clear(PAL.bg);
        const c = computation();
        gfx.textC("TAX COMPUTATION", 160, 8, PAL.mint, 2);
        gfx.text(c.V.name, 14, 30, PAL.dim, 1);
        gfx.hline(14, 40, 292, PAL.greyD);
        const step = R_STEP;
        const at45 = S.miles < step ? S.miles : step;
        const at25 = S.miles - at45;
        let y = 48;
        row(y, "BUSINESS MILES", miles(S.miles)); y += 12;
        if (c.V.rate) {
          row(y, miles(S.miles) + " MILES AT " + c.V.rate + "P", pence(c.gross)); y += 12;
        } else {
          row(y, miles(at45) + " AT 45P", pence(at45 * R_FIRST)); y += 12;
          row(y, miles(at25) + " AT 25P", pence(at25 * R_AFTER)); y += 12;
        }
        row(y, "MILEAGE CLAIM", pence(c.gross)); y += 14;
        row(y, c.V.flat ? "LESS VAN BENEFIT CHARGE" : "LESS BENEFIT IN KIND", pence(c.bik)); y += 12;
        row(y, "LESS CHARGES AND PENALTIES", pence(c.ded)); y += 12;
        gfx.hline(14, y - 3, 292, PAL.greyD);
        const payable = c.net < 0;
        row(y + 2, payable ? "PAYABLE BY 31 JANUARY" : "REFUND DUE", pence(payable ? -c.net : c.net));
        y += 22;
        gfx.text("CHAMPIONSHIP", 14, y, PAL.dim, 1);
        gfx.textR(c.place === 1 ? "CHAMPION" : "PLACED " + c.place, 306, y, PAL.white, 1);
        y += 14;
        gfx.text("THE CLAIM", 14, y, PAL.dim, 1);
        gfx.textR(RANKS[c.rank], 306, y, c.rank === 0 ? PAL.green : (c.rank === 3 ? PAL.red : PAL.amber), 1);
        /* what the next rank up would have taken, in this vehicle, so the
           screen names a target and not only a verdict */
        y += 14;
        if (c.rank === 1) {
          gfx.text(c.place === 1 ? "CLEAN CLAIM FROM " + pence(c.V.rankClean)
            : "CLEAN CLAIM NEEDS THE CHAMPIONSHIP AND " + pence(c.V.rankClean), 14, y, PAL.greyM, 1);
        } else if (c.rank === 2) {
          gfx.text("ACCEPTED AS FILED FROM " + pence(c.V.rankAccepted), 14, y, PAL.greyM, 1);
        } else if (c.rank === 3) {
          gfx.text("ENQUIRY OPENED FROM " + pence(c.V.rankEnquiry), 14, y, PAL.greyM, 1);
        }
        if ((S.tick >> 4) & 1) gfx.textC("PRESS START", 160, 228, PAL.dim, 1);
      }

      function drawTitle() {
        gfx.clear(PAL.bg);
        gfx.textC(TITLE, 160, 88, PAL.mint, 2);
        gfx.textC("45P A MILE FOR THE FIRST TEN THOUSAND", 160, 112, PAL.amber, 1);
        /* the seven you can drive, in convoy across the screen behind the type,
           on a loop from the tick, each with its shadow on the ground */
        for (let i = 0; i < PICKABLE.length; i++) {
          const x = (((S.tick >> 1) + i * 44) % 440) - 60;
          const set = VSPR ? VSPR[PICKABLE[i]] : null;
          const spr = set ? set[0] : null;
          if (!spr) { gfx.rect(x - 7, 140, 14, 10, PAL.amber); continue; }
          if (SHADOW) gfx.blit(SHADOW, x, 147, false, null);
          gfx.blit(spr, x, 146, false, null);
        }
        if ((S.tick >> 4) & 1) {
          gfx.textC(TRACKS.length ? "PRESS START" : "NO TRACK IN THE CARTRIDGE YET", 160, 180, PAL.white, 1);
        }
        /* the best claim on record, once a championship has been filed */
        const best = bestClaim();
        if (best && VEH[best.veh]) {
          /* three short lines: the longest vehicle name on one line with the
             figure ran past both edges of the screen */
          const payable = best.net < 0;
          gfx.textC("BEST CLAIM " + (payable ? "PAYABLE " : "") + pence(payable ? -best.net : best.net), 160, 199, PAL.dim, 1);
          gfx.textC(VEH[best.veh].name, 160, 211, PAL.dim, 1);
          gfx.textC(RANKS[best.rank], 160, 223, best.rank === 0 ? PAL.green : (best.rank === 3 ? PAL.red : PAL.amber), 1);
        }
      }

      /* Mode select. Assessment is a grudge match, so it opens once a rival has
         been beaten in a championship event; until then the row is drawn dim,
         refuses a press, and the footer says what opens it. */
      function drawModeSelect() {
        gfx.clear(PAL.bg);
        gfx.textC("CHOOSE A MODE", 160, 30, PAL.mint, 2);
        const open = anyRivalBeaten();
        for (let i = 0; i < MODE_ROWS.length; i++) {
          const on = i === S.modeRow, live = i !== RACE_ASSESS || open;
          const y = 80 + i * 34;
          if (on) gfx.frame(60, y - 8, 200, 26, live ? PAL.mint : PAL.greyD);
          gfx.textC(MODE_ROWS[i], 160, y, live ? (on ? PAL.white : PAL.dim) : PAL.greyD, 2);
        }
        if (open) gfx.textC("ASSESSMENT: ONE RIVAL, EIGHT LIGHTS", 160, 200, PAL.greyM, 1);
        else gfx.textC("BEAT A RIVAL IN A GRAND PRIX TO OPEN ASSESSMENT", 160, 200, PAL.greyM, 1);
        gfx.textC("START TO CHOOSE", 160, 216, PAL.dim, 1);
      }

      /* Vehicle select. Every number on this screen comes out of the generated
         table: the bars, the tax reference and the charge line. */
      function drawVehSelect() {
        gfx.clear(PAL.bg);
        const V = VEH[PICKABLE[S.veh]];
        if (!V) return;
        gfx.textC("CHOOSE A VEHICLE", 160, 12, PAL.mint, 1);
        gfx.textC(V.name, 160, 30, PAL.white, 2);
        gfx.frame(16, 52, 288, 132, PAL.greyD);

        /* the vehicle itself on a turntable: the tool's sixteen headings in
           turn, one step every eight ticks, at 2x with its shadow under it */
        const set = VSPR ? VSPR[PICKABLE[S.veh]] : null;
        const spr = set ? set[(S.tick >> 3) & 15] : null;
        if (spr) {
          if (SHADOW) blit2x(SHADOW, 64, 112);
          blit2x(spr, 64, 110);
        } else {
          /* the fallback, for a build whose sprites have not been generated yet */
          const b = V.palBase, bw = V.colW << 1, bh = V.colH << 1;
          const bx = 64 - (bw >> 1), by = 110 - (bh >> 1);
          gfx.rect(bx - 2, by - 2, bw + 4, bh + 4, PAL.ink);
          gfx.rect(bx, by, bw, bh, b + 1);
          gfx.rect(bx + 3, by + 4, bw - 6, bh - 10, b + 4);
          gfx.rect(bx + (bw >> 1) - 2, by - 2, 4, 3, b + 8);
        }

        const BARS = ["TOP", "ACC", "GRIP", "TURN"];
        for (let i = 0; i < BARS.length; i++) {
          const y = 66 + i * 16;
          gfx.text(BARS[i], 124, y, PAL.dim, 1);
          for (let c = 0; c < 10; c++) {
            gfx.rect(158 + c * 12, y, 10, 7, c < V.bars[i] ? PAL.mint : PAL.greyD);
          }
        }
        gfx.text(V.taxRef, 24, 138, PAL.dim, 1);
        gfx.text(V.chargeLine, 24, 152, PAL.amber, 1);
        gfx.text("CLAIMS " + (V.rate ? V.rate + "P FLAT" : "45P THEN 25P"), 24, 166, PAL.green, 1);

        /* The shared font has no angle brackets, so the carousel arrows are three
           rectangles each, which is what the console draws them with anyway. */
        arrow(24, 104, -1);
        arrow(296, 104, 1);
        gfx.textC((S.veh + 1) + " OF " + PICKABLE.length, 160, 192, PAL.dim, 1);
        gfx.textC("START TO CONFIRM   B TO GO BACK", 160, 216, PAL.dim, 1);
      }

      /* A solid triangle, pointing left for dir -1 and right for dir 1. */
      function arrow(x, y, dir) {
        for (let i = 0; i < 5; i++) gfx.rect(x + dir * i, y - 4 + i, 1, 9 - (i << 1), PAL.white);
      }

      /* Rival select, Assessment only. A rival stays dim until a championship
         event has been won against it, which is what makes a grudge match one. */
      function drawRivalSelect() {
        gfx.clear(PAL.bg);
        gfx.textC("CHOOSE A RIVAL", 160, 12, PAL.mint, 1);
        for (let i = 0; i < AI_KIND.length; i++) {
          const on = i === S.rival, open = rivalBeaten(i), y = 44 + i * 30;
          if (on) gfx.frame(30, y - 8, 260, 26, open ? PAL.mint : PAL.greyD);
          /* An open rival shows its car beside the name and its vehicle's
             name on the right. A locked one says what opens it on the line
             below, because the label is wider than the room beside the longer
             names and ran into them. Nothing is ever locked with the dev flag
             on, which is how that went unseen. */
          if (open) drawCarIcon(RIVAL_ORDER[i], 40, y);
          gfx.text(AI_KIND[i].name, open ? 60 : 44, y, open ? (on ? PAL.white : PAL.dim) : PAL.greyD, 1);
          if (open) gfx.textR(VEH[RIVAL_ORDER[i]].name, 276, y, PAL.greyM, 1);
          else gfx.text("BEAT IT IN A GRAND PRIX EVENT", 44, y + 10, PAL.greyD, 1);
        }
        gfx.textC("EIGHT LIGHTS. PUT IT OFF THE SCREEN, OR GO OFF IT", 160, 196, PAL.greyM, 1);
        gfx.textC("START TO CHOOSE   B TO GO BACK", 160, 216, PAL.dim, 1);
      }

      /* Track select. Single Race and Assessment only: the Grand Prix has a fixed running order
         and skips this screen. */
      function drawTrackSelect() {
        gfx.clear(PAL.bg);
        gfx.textC("CHOOSE A TRACK", 160, 12, PAL.mint, 1);
        for (let i = 0; i < TRACKS.length; i++) {
          const t = TRACKS[i], on = i === S.track, y = 32 + i * 21, seen = trackSeen(i);
          if (on) gfx.rect(10, y - 4, 300, 20, PAL.panel);
          gfx.text(t.name, 18, y, seen ? (on ? PAL.white : PAL.dim) : PAL.greyD, 1);
          gfx.text(t.date, 186, y, seen ? (on ? PAL.amber : PAL.greyM) : PAL.greyD, 1);
          /* A locked track says so on its second line, where the surface goes,
             because the label is wider than the lap column and ran into the
             date when it sat there. Nothing in dev mode is ever locked, which
             is how that went unseen. */
          if (seen) gfx.textR(t.laps + " LAPS", 302, y, on ? PAL.green : PAL.greyM, 1);
          gfx.text(seen ? t.surface : "RACE IT IN A GRAND PRIX TO OPEN IT", 18, y + 9,
            seen ? (on ? PAL.greyL : PAL.greyD) : PAL.greyD, 1);
          if (seen && bestLap(i)) gfx.textR("BEST LAP " + lapTime(bestLap(i)), 302, y + 9, on ? PAL.green : PAL.greyM, 1);
        }
        gfx.textC("START TO RACE   B TO GO BACK", 160, 216, PAL.dim, 1);
      }

      function draw() {
        if (S.mode === MODE_RACE) {
          drawTiles();
          drawProps();
          drawParts(true);
          if (S.line) drawLine();
          drawPickups();
          drawCars();
          drawParts(false);
          drawMarker();
          if (S.flashT > 0) { S.flashT--; gfx.rect(0, 16, SCR_W, SCR_H - 16, PAL.white); }
          drawHud();
          if (S.paused) {
            /* the plaque holds the word and, under it, the button that
               resumes, for a first race on the device; inside the plaque
               because dim text over a checkered flag could not be read */
            const hint = "START TO RESUME";
            const w1 = gfx.textW("PAUSED", 2), w2 = gfx.textW(hint, 1);
            const w = (w1 > w2 ? w1 : w2) + 16;
            gfx.rect(160 - (w >> 1), 140, w, 32, PAL.ink);
            gfx.textC("PAUSED", 160, 145, PAL.white, 2);
            gfx.textC(hint, 160, 162, PAL.greyL, 1);
          }
        } else if (S.mode === MODE_RESULT) {
          drawResults();
        } else if (S.mode === MODE_MODE) {
          drawModeSelect();
        } else if (S.mode === MODE_VEH) {
          drawVehSelect();
        } else if (S.mode === MODE_TRACK) {
          drawTrackSelect();
        } else if (S.mode === MODE_RIVAL) {
          drawRivalSelect();
        } else if (S.mode === MODE_EVENT) {
          drawEventCard();
        } else if (S.mode === MODE_TABLE) {
          drawTable();
        } else if (S.mode === MODE_COMP) {
          drawComputation();
        } else {
          drawTitle();
        }
        if (S.mode === MODE_RACE) drawBanner();     // a race element, on no other screen
        if (con.dev && S.over) drawDev();
        gfx.present();
      }

      /* =================================================================
         STEP
         ================================================================= */
      /* The dev entries. ?dev&start=race drops straight into a race; the track
         and seed arguments let tools/ai-check-mileage.js measure criterion 6 one
         track at a time from a fixed seed. */
      function argTrack() {
        const key = con.arg("track");
        if (!key) return undefined;
        for (let i = 0; i < TRACKS.length; i++) if (TRACKS[i].key === key) return i;
        return undefined;
      }
      function argSeed() {
        const v = con.arg("seed");
        if (!v) return undefined;
        let n = 0;
        for (let i = 0; i < v.length; i++) {
          const d = v.charCodeAt(i) - 48;
          if (d < 0 || d > 9) return undefined;
          n = (n * 10 + d) | 0;
        }
        return n;
      }
      function argInt(name) {
        const v = con.arg(name);
        if (!v) return undefined;
        let n = 0;
        for (let i = 0; i < v.length; i++) {
          const d = v.charCodeAt(i) - 48;
          if (d < 0 || d > 9) return undefined;
          n = (n * 10 + d) | 0;
        }
        return n;
      }
      if (con.dev) {
        /* veh=N picks the player's vehicle by its place in the select screen */
        const v = argInt("veh");
        if (v !== undefined && PICKABLE.length) S.veh = v % PICKABLE.length;
        if (con.arg("start") === "race") startRaceNow(con.arg("demo") === "1", argTrack(), argSeed());
        else if (con.arg("start") === "assess") startAssessNow(argInt("rival"), argTrack(), argSeed());
      }

      /* Read once when a replay finishes: by tools/replay-mileage.js for the
         camera fairness baseline, by tools/ai-check-mileage.js for criterion 6
         and by tools/gp-check.js for the championship. The championship fields
         are zero until the computation is on screen. */
      /* The championship, as three numbers a tool can assert on. They are only
         meaningful once the computation is on screen, and gpDone says when. */
      function gpMoney() { return cars.length && S.mode === MODE_COMP ? computation().net : 0; }
      function gpPlacing() { return cars.length && S.mode === MODE_COMP ? computation().place : 0; }
      function gpRank() { return cars.length && S.mode === MODE_COMP ? computation().rank : 0; }

      function stats() {
        /* finished counts every classified car and the closing clock classifies
           them all, so it reads whole in any race one car finishes; crossed is
           the cars that reached the lap limit themselves. stuck is the cars
           the stall rescue had to move five times or more in a race: over
           forty AI races it fired 24 times in all and at most three times
           on one car, on the spreadsheet's corners, so five is a car that
           is not getting round. */
        let finished = 0, crossed = 0, stuck = 0, stalls = 0, maxStalls = 0, maxStill = 0, laps = 0, banked = 0, zeroLaps = 0, lapsEach = "";
        for (let i = 0; i < cars.length; i++) {
          const c = cars[i];
          if (c.state === ST_DONE) finished++;
          if (race.limit > 0 && c.lap >= race.limit) crossed++;
          stalls += c.stuck;
          if (c.stuck > maxStalls) maxStalls = c.stuck;
          if (c.stuck > 4) stuck++;
          if (c.stillMax > maxStill) maxStill = c.stillMax;
          if (c.lap > laps) laps = c.lap;
          if (c.lap > 0) banked += c.lap; else zeroLaps++;    // a car the closing clock sent home with no lap
          lapsEach += (i ? "/" : "") + (c.lap > 0 ? c.lap : 0);
        }
        return {
          edgeTicks: FAIR.edgeTicks, unfairRespawns: FAIR.unfairRespawns, trailTicks: FAIR.trailTicks,
          respawns: FAIR.respawns,
          carries: FAIR.carries, deniedCarried: FAIR.deniedCarried, deniedShort: FAIR.deniedShort,
          deniedYou: FAIR.deniedYou, banked: banked, zeroLaps: zeroLaps, lapsEach: lapsEach,
          place: cars.length ? cars[0].place : 0,          // the player's finishing place, 0 while racing
          carry1: FAIR.carry1, carry2: FAIR.carry2, carryMore: FAIR.carryMore, partialLaps: FAIR.partialLaps,
          pickTaken: FAIR.pickTaken, pickYou: FAIR.pickYou, pickUsed: FAIR.pickUsed,
          leadChanges: FAIR.leadChanges, leadBlips: FAIR.leadBlips, leadFar: FAIR.leadFar, leadFarRuled: FAIR.leadFarRuled, leadFarBack: FAIR.leadFarBack, leadFarJump: FAIR.leadFarJump,
          stuck: stuck, stalls: stalls, maxStalls: maxStalls, rule2: FAIR.rule2, maxStill: maxStill,
          finished: finished, crossed: crossed, cars: cars.length, laps: laps,
          gpDone: S.mode === MODE_COMP ? 1 : 0, gpTicks: S.gpTicks,
          money: gpMoney(), placing: gpPlacing(), rank: gpRank(),
          /* the head to head: where the meter stands, whether it has ended, and
             the tick it ended on, so a tool can say who won and how quickly */
          lights: S.lights, assess: S.assess ? 1 : 0,
          assessDone: (S.assess && S.mode === MODE_RESULT) ? 1 : 0, raceTick: race.tick, assessEnd: S.assessEnd
        };
      }

      /* HOCUS.run is the emulator's replay wrapper and nothing else. Outside a
         replay it hands this object straight back, so the shell, the player and
         the smoke test see an ordinary cartridge. Phase 1 deletes the call. */
      return HOCUS.run({
        update: update,
        draw: draw,
        setMuted: function (m) { snd.setMuted(m); },
        destroy: function () { con.teardown(); },
        gesture: function () { snd.poke(); },
        stateDigest: stateDigest,
        key: function (e) {
          if (!con.dev) return;
          if (e.key === "r" || e.key === "R") startRaceNow(S.demo);
          if (e.key === "d" || e.key === "D") { S.auto = !S.auto; startRaceNow(false); }
          if (e.key === "o" || e.key === "O") S.over = !S.over;
          if (e.key === "l" || e.key === "L") S.line = !S.line;
        }
      }, stateDigest, stats);
    }
  });
})();
