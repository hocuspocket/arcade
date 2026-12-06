/* Red Tape - cartridge 01 for the Hocus Pocket console.
   A side-scrolling brawler: knock HMRC agents down, then serve them a return. Health is the calendar. */
(function () {
  let tuneForManual = null;
  ROM.register({
    id: "red-tape",
    title: "Red Tape",
    tagline: "Tally Marsh vs HMRC",
    blurb: "Knock the agents down, then serve them a return before they get up. Eighteen returns on the High Street before 31 January, then Corporation Tax in the office, a compliance check in the records basement, and 31 January itself on the roof of HMRC HQ against The Algorithm. Every hit you take costs days.",
    status: "playable",
    base: "games/red-tape/",
    buttons: { a: "HIT", b: "JUMP", c: "SERVE" },
    cover: function (ctx, x, y, w, h, tick, font) {
      ctx.fillStyle = "#0B0F1E"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#1E2433"; ctx.fillRect(x, y + h - 20, w, 20);
      ctx.fillStyle = "#3D424E"; ctx.fillRect(x, y + h - 8, w, 8);
      // neon sign
      const a = 0.85 + 0.15 * Math.sin(tick / 12);
      ctx.fillStyle = "rgba(43,240,160," + (0.14 * a).toFixed(2) + ")"; ctx.fillRect(x + 4, y + 3, w - 8, 16);
      ctx.fillStyle = "#0B1512"; ctx.fillRect(x + 8, y + 5, w - 16, 12);
      font.drawTextC(ctx, "HMRC", x + w / 2, y + 7, "#8CFFD1", 1);
      // Tally and a clerk
      const px = x + 8, py = y + h - 8;
      ctx.fillStyle = "#3B2A1E"; ctx.fillRect(px + 2, py - 16, 5, 2); ctx.fillStyle = "#E8B98C"; ctx.fillRect(px + 2, py - 14, 5, 3);
      ctx.fillStyle = "#2E4A7A"; ctx.fillRect(px + 1, py - 11, 7, 6); ctx.fillStyle = "#E8B98C"; ctx.fillRect(px + 8, py - 10, 5, 2);
      ctx.fillStyle = "#22304A"; ctx.fillRect(px + 2, py - 5, 5, 5);
      const cx = x + w - 16 + Math.round(Math.sin(tick / 20) * 2), cy = py;
      ctx.fillStyle = "#8A6A45"; ctx.fillRect(cx + 2, cy - 16, 5, 2); ctx.fillStyle = "#D9B08C"; ctx.fillRect(cx + 2, cy - 14, 5, 3);
      ctx.fillStyle = "#7A7F8C"; ctx.fillRect(cx + 1, cy - 11, 7, 6); ctx.fillStyle = "#3A3E4A"; ctx.fillRect(cx + 2, cy - 5, 5, 5);
    },
    manual: function () {
      const m = tuneForManual || {};
      const T = m.TUNE || {}, P = m.PENALTIES || [], L = m.LEVELS || [], Q = m.QUOTAS || [18, 24];
      return '<section><h2 class="sec-title">Red Tape</h2>' +
        '<ol><li><strong>Agents never die from damage.</strong> Empty their bar and they drop to one knee for two seconds.</li>' +
        '<li><strong>SERVE is its own button.</strong> Stand next to a kneeling agent and press it. That is a return filed. Miss the window and they get up on a third of their health.</li>' +
        '<li><strong>Hitting a kneeling agent resets the two seconds.</strong> Keep one down while you deal with the others.</li>' +
        '<li><strong>The date is your health.</strong> It ticks on its own and every hit costs days. File all ' + Q[0] + ' returns before 31 January to clear the High Street.</li>' +
        '<li><strong>Four seasons.</strong> Self Assessment on the High Street, then Corporation Tax in the office (' + Q[1] + ' returns by 31 March, three agents swinging at once), then a Compliance Check in the records basement (' + (Q[2] || 30) + ' evidence files by 30 April, the strip light keeps dying), then 31 January itself on the roof of HMRC HQ: the clock counts hours, the wind shoves you toward the parapet, and The Algorithm has to be served once for each of five open years. Each season is a fresh calendar; penalties carry over.</li>' +
        '<li><strong>Running out of time is a fine.</strong> Continues cost ' + P.map(function (p) { return "£" + p; }).join(", then ") + ', which is the real late filing schedule.</li></ol></section>' +
        '<section><h2 class="sec-title">Controls</h2><table>' +
        '<tr><td>D-pad</td><td>Move on the floor. Walk into an agent to grab him.</td></tr>' +
        '<tr><td>A</td><td>Hit. Three-hit combo, chains only when the previous hit landed. While grabbing: knee, third knee throws. Back + A throws behind you.</td></tr>' +
        '<tr><td>B</td><td>Jump. A in the air is a jump kick.</td></tr>' +
        '<tr><td>C</td><td>Serve a kneeling agent.</td></tr>' +
        '<tr><td>Start</td><td>Start, pause, appeal a penalty.</td></tr>' +
        '<tr><td>H / P</td><td>Hitboxes / pause (keyboard).</td></tr></table></section>' +
        '<section><h2 class="sec-title">Who turns up</h2><table>' +
        '<tr><td style="color:#7A7F8C">CLERK</td><td>Baseline. Four hits, a full combo does it. Two days if he lands one.</td></tr>' +
        '<tr><td style="color:#E8C232">FIELD OFFICER</td><td>Slow, nine health, long telegraph, knocks you flat for four days.</td></tr>' +
        '<tr><td style="color:#B59B6A">INFORMATION NOTICE</td><td>Posts paperwork from range. Two health.</td></tr>' +
        '<tr><td style="color:#19C97F">COMPLIANCE OFFICER</td><td>Office floor. Quick jab, short cooldown, six health. Three of them can swing at once from the office onwards.</td></tr>' +
        '<tr><td style="color:#B08A5A">ARCHIVIST</td><td>Basement. Lobs box files from range: slower than paperwork, three days if one lands. Five health.</td></tr>' +
        '<tr><td style="color:#F0B838">BAILIFF</td><td>Basement. Big, slow, twelve health, knocks you flat for three days. Walks over an excuse pickup and seizes it; knock him down and it drops back out.</td></tr>' +
        '<tr><td style="color:#8A8A96">COP9 INVESTIGATOR</td><td>Rooftop. Fourteen health, knockdown swing. Try to grab him and he throws you instead.</td></tr>' +
        '<tr><td style="color:#5CE39A">THE ALGORITHM</td><td>The final boss: HMRC Connect on a trolley. Steel until it overheats after three bursts of discrepancy notices; then four seconds to empty its bar and blue-screen it. Serve it once per open year, five in all, and it comes back faster each time.</td></tr></table></section>' +
        '<section><h2 class="sec-title">Tuning</h2><table>' +
        L.map(function (l) { return '<tr><td>' + l.season + '</td><td>' + (l.dayTicks / 60).toFixed(1) + ' s a day, ' + l.days + ' days, so the clock alone runs about ' + Math.round(l.days * l.dayTicks / 3600) + ' min</td></tr>'; }).join('') +
        '<tr><td>Excuse</td><td>+' + (T.excuseDays || 5) + ' days from a bin</td></tr>' +
        '<tr><td>Stagger</td><td>' + ((T.staggerTicks || 120) / 60).toFixed(0) + ' s kneeling, back up on ' + Math.round((T.staggerRecover || 0.35) * 100) + '% health</td></tr>' +
        '<tr><td>Hitstop</td><td>' + (T.hitstop || 3) + ' ticks light, ' + (T.hitstopHeavy || 6) + ' heavy</td></tr>' +
        '<tr><td>Continue</td><td>+' + (T.continueDays || 22) + ' days</td></tr></table></section>';
    },
    create: function (api) {
      "use strict";


  /* =====================================================================
     TUNING — the whole feel lives here
     ===================================================================== */
  const TUNE = {
    excuseDays: 5,          // a reasonable excuse from a bin
    continueDays: 22,       // days handed back on a continue
    speedX: 1.35, speedY: 0.85,
    jumpV: 3.5, gravity: 0.21,
    staggerTicks: 120,      // how long an emptied agent kneels
    staggerRecover: 0.35,   // fraction of health they get back up with
    serveRange: 22, serveTicks: 18, serveHitAt: 9,
    hitstop: 3, hitstopHeavy: 6,
    lull: 60,               // ticks without a swing before a waiting agent skips his cooldown
    grabBreak: 105,         // ticks before a held agent breaks free
    maxAttackers: 2,        // agents allowed to swing at once
    playerHitstun: 12, playerKnockLie: 40, playerGetup: 16, playerInvuln: 24
  };

  const ATK = [
    { startup: 3, active: 4, recover: 9,  dmg: 1, kb: 1.8, reach: 16, knock: false },
    { startup: 3, active: 4, recover: 9,  dmg: 1, kb: 1.8, reach: 16, knock: false },
    { startup: 5, active: 5, recover: 15, dmg: 2, kb: 4.2, reach: 18, knock: true  }
  ];
  const JUMPKICK = { dmg: 2, kb: 3.5, reach: 15, knock: true };
  const KNEE = { dmg: 1, kb: 0 };
  const THROW = { dmg: 3, vx: 4.4, vz: 2.6, splash: 2 };

  const TYPES = {
    clerk:   { name: "CLERK",   w: 12, h: 26, hp: 4, speed: 0.78, range: 17, reach: 14, windup: 20, strike: 6, recover: 18, dmgDays: 2, knock: false, cd: [50, 110], col: "#7A7F8C", dark: "#4E525C", head: "#D9B08C" },
    officer: { name: "FIELD OFFICER", w: 16, h: 31, hp: 9, speed: 0.55, range: 20, reach: 17, windup: 28, strike: 7, recover: 24, dmgDays: 4, knock: true,  cd: [70, 130], col: "#2F5A3A", dark: "#1D3A25", head: "#C98E5F" },
    notice:  { name: "INFORMATION NOTICE", w: 10, h: 26, hp: 2, speed: 0.95, range: 92, reach: 0, windup: 16, strike: 2, recover: 20, dmgDays: 1, knock: false, cd: [100, 150], col: "#B59B6A", dark: "#7E6A44", head: "#F0C9A0", thrower: true },
    // office floor from street 2: quick jab, short cooldown, a little tougher than a clerk
    compliance: { name: "COMPLIANCE OFFICER", w: 12, h: 26, hp: 6, speed: 0.9, range: 17, reach: 14, windup: 14, strike: 5, recover: 14, dmgDays: 2, knock: false, cd: [40, 90], col: "#23252E", dark: "#161820", head: "#F0C9A0" },
    // basement: the Archivist lobs box files (slower, heavier than paperwork); the Bailiff steals excuse pickups and drops them when he goes down
    archivist: { name: "ARCHIVIST", w: 12, h: 26, hp: 5, speed: 0.7, range: 80, reach: 0, windup: 22, strike: 2, recover: 26, dmgDays: 3, knock: false, cd: [110, 170], col: "#6B4A2E", dark: "#4A331F", head: "#E8B98C", thrower: true, projSpeed: 1.7, proj: "box" },
    bailiff:   { name: "BAILIFF", w: 16, h: 31, hp: 12, speed: 0.5, range: 20, reach: 17, windup: 26, strike: 7, recover: 26, dmgDays: 3, knock: true, cd: [70, 130], col: "#1B1B22", dark: "#101014", head: "#D9B08C", steals: true },
    // rooftop: the Investigator counters grabs; The Algorithm is the final boss, a server rack that only takes hits while it overheats
    investigator: { name: "COP9 INVESTIGATOR", w: 16, h: 31, hp: 14, speed: 0.6, range: 20, reach: 17, windup: 22, strike: 6, recover: 22, dmgDays: 3, knock: true, cd: [60, 110], col: "#2A2A32", dark: "#1B1B22", head: "#E8B98C", counters: true },
    algorithm:    { name: "THE ALGORITHM", w: 40, h: 50, hp: 16, speed: 0, range: 0, reach: 0, windup: 0, strike: 0, recover: 0, dmgDays: 2, knock: false, cd: [0, 0], col: "#2A2F3A", dark: "#171A22", head: "#5CE39A", boss: true, serves: 5, noGrab: true }
  };

  // waves: [type, spawn side, delay ticks], one wave per 320 px stretch, four stretches per level
  const STREET_WAVES = [                                                        // 18 returns
    [["clerk", 1, 0], ["clerk", 1, 150], ["clerk", -1, 300]],
    [["clerk", 1, 0], ["clerk", -1, 25], ["notice", 1, 70], ["clerk", 1, 130], ["clerk", -1, 170]],
    [["officer", 1, 0], ["clerk", -1, 30], ["clerk", 1, 85], ["officer", -1, 150]],
    [["clerk", 1, 0], ["clerk", -1, 0], ["notice", 1, 45], ["officer", 1, 95], ["clerk", -1, 160], ["officer", -1, 215]]
  ];
  const OFFICE_WAVES = [                                                        // 24 returns
    [["compliance", 1, 0], ["clerk", -1, 30], ["compliance", 1, 70], ["notice", -1, 110], ["clerk", 1, 150], ["compliance", -1, 190]],
    [["compliance", 1, 0], ["compliance", -1, 20], ["officer", 1, 60], ["notice", -1, 100], ["clerk", 1, 140], ["compliance", -1, 180]],
    [["officer", 1, 0], ["compliance", -1, 30], ["notice", 1, 60], ["compliance", -1, 110], ["officer", 1, 160]],
    [["compliance", 1, 0], ["compliance", -1, 0], ["notice", 1, 40], ["officer", 1, 80], ["compliance", -1, 130], ["notice", -1, 170], ["officer", -1, 220]]
  ];
  const BASEMENT_WAVES = [                                                      // 30 returns
    [["clerk", 1, 0], ["archivist", -1, 30], ["compliance", 1, 70], ["clerk", -1, 110], ["bailiff", 1, 150], ["archivist", -1, 200], ["compliance", 1, 240]],
    [["archivist", 1, 0], ["archivist", -1, 0], ["compliance", 1, 50], ["bailiff", -1, 90], ["clerk", 1, 140], ["compliance", -1, 190], ["officer", 1, 240]],
    [["bailiff", 1, 0], ["compliance", -1, 30], ["archivist", 1, 60], ["archivist", -1, 100], ["clerk", 1, 140], ["compliance", -1, 180], ["officer", 1, 220], ["archivist", -1, 260]],
    [["bailiff", 1, 0], ["bailiff", -1, 20], ["archivist", 1, 60], ["compliance", -1, 100], ["compliance", 1, 140], ["officer", -1, 180], ["archivist", 1, 220], ["notice", -1, 260]]
  ];
  const ROOF_WAVES = [                                                          // 21 returns, then the boss wave: Investigator + 5 serves of the rack = 6
    [["compliance", 1, 0], ["compliance", -1, 20], ["officer", 1, 60], ["clerk", -1, 100], ["notice", 1, 140], ["bailiff", -1, 190]],
    [["officer", 1, 0], ["officer", -1, 30], ["compliance", 1, 70], ["compliance", -1, 110], ["archivist", 1, 150], ["notice", -1, 190], ["clerk", 1, 230]],
    [["bailiff", 1, 0], ["bailiff", -1, 30], ["officer", 1, 70], ["compliance", -1, 110], ["compliance", 1, 150], ["archivist", -1, 190], ["notice", 1, 230], ["notice", -1, 270]],
    [["algorithm", 1, 0], ["investigator", -1, 60]]
  ];
  // One level = one filing season on its own calendar. start is [day, month index]; the deadline is start + days.
  // hours: the clock counts hours from start (an hour number) instead of days; scale multiplies every day cost.
  // dayTicks is the difficulty knob per level (60 ticks = 1 s). track null keeps whatever was playing.
  // dark: the strip light dies now and then and the floor goes to a torch cone around Tally.
  const LEVELS = [
    { name: "HIGH ST",  season: "SELF ASSESSMENT",  theme: "street",   track: "stage1", maxAttackers: 2,
      start: [14, 10], days: 78, deadline: "31 JAN", dayTicks: 300, waves: STREET_WAVES },
    { name: "OFFICE",   season: "CORPORATION TAX",  theme: "office",   track: "stage2", maxAttackers: 3,
      start: [1, 1],   days: 58, deadline: "31 MAR", dayTicks: 500, waves: OFFICE_WAVES },
    { name: "BASEMENT", season: "COMPLIANCE CHECK", theme: "basement", track: "stage3", maxAttackers: 3, dark: true,
      start: [1, 3],   days: 29, deadline: "30 APR", dayTicks: 1100, waves: BASEMENT_WAVES },
    { name: "ROOFTOP",  season: "31 JANUARY",       theme: "roof",     track: "stage4", bossTrack: "boss", maxAttackers: 3, wind: true, snow: true,
      hours: true, start: 9, days: 15, deadline: "23:59", dayTicks: 2000, scale: 0.35, waves: ROOF_WAVES }
  ];
  // a wave entry counts once, except a boss, who has to be served several times
  function quota(l) { return LEVELS[l].waves.reduce(function (n, w) { return n + w.reduce(function (m, e) { return m + (TYPES[e[0]].serves || 1); }, 0); }, 0); }
  function unitScale() { return LV().scale || 1; }
  function units(n) { return Math.max(0.5, Math.round(n * unitScale() * 2) / 2); }
  function unitName() { return LV().hours ? "HRS" : "DAYS"; }
  const PENALTIES = [100, 900, 300, 300];
  const EXCUSES = ["GATEWAY DOWN", "FLOODED OFFICE", "POSTAL STRIKE", "LOST PASSWORD", "DOG ATE P60", "PRINTER JAMMED"];

  /* =====================================================================
     WORLD GEOMETRY
     ===================================================================== */
  const W = 320, H = 240;
  const FLOOR_TOP = 152, FLOOR_BOT = 224;      // walkable depth band (feet y)
  // a stretch is wider than the screen so the locked camera can pan ZONE_W - W px with the player and show the parallax
  const ZONE_W = 400, ZONES = 4;                // stretches per level; every LEVELS[].waves has ZONES entries
  LEVELS.forEach(function (l) { if (l.waves.length !== ZONES) throw new Error("level " + l.name + " needs " + ZONES + " waves"); });
  const WORLD_W = ZONE_W * ZONES;

  const C = {
    sky: "#0B0F1E", skyline: "#182036", bld: "#1E2433", bld2: "#262D3F", win: "#E8B24A", winOff: "#2C3348",
    kerb: "#6E7482", pave: "#3D424E", paveFar: "#474C59", road: "#23272F", lamp: "#B8BCC6", glow: "rgba(255,196,96,0.10)",
    sign: "#00735A", signText: "#EAFBF3", signGlow: "rgba(40,220,160,0.14)",
    bin: "#1F4D3A", binDark: "#123324",
    player: "#2E4A7A", playerDark: "#1E3358", skin: "#E8B98C", collar: "#F2EEE0", tie: "#C0392B",
    paper: "#F4F0E2", ink: "#3C3C46",
    amber: "#FFD866", white: "#EDF3EE", dim: "#7C8290", red: "#E4463C", green: "#5CE39A", cyan: "#4FD2E8",
    flash: "#FFFFFF", hitbox: "rgba(255,70,70,0.45)", hurtbox: "rgba(80,200,255,0.25)"
  };

  /* =====================================================================
     SPRITES — one pose library, drawn facing right, recoloured per character.
     Keys: H hair  S skin  E eye  G glasses  J jacket  j jacket shade  W shirt  T tie
           P trousers  p trousers shade  O shoes  D document  d document lines  R returns bundle (player only)
     Rows are right-padded; `ax` is the column that sits on the entity's x. Anchor is the feet.
     ===================================================================== */
  const POSES = {
    idle: { ax: 6, rows: [
      "....HHHHH...",
      "...HHHHHHH..",
      "...HHHSSSS..",
      "...HHSGEGS..",
      "...HSSSSSS..",
      "....SSSSSS..",
      ".....SSS....",
      "...jJWWWJJ..",
      "..jjJWTWJJJ.",
      "..jjJWTWJJJ.",
      "..jjJJTJJJJ.",
      "..jjJJJJJJJ.",
      "..jjJJJJJJJ.",
      ".RSjJJJJJJS.",
      ".RSjJJJJJJS.",
      ".R.ppPPPPP..",
      "...ppPPPPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...OOO.OOO..",
      "..OOOO.OOOO."
    ]},
    walkA: { ax: 6, rows: [
      "....HHHHH...",
      "...HHHHHHH..",
      "...HHHSSSS..",
      "...HHSGEGS..",
      "...HSSSSSS..",
      "....SSSSSS..",
      ".....SSS....",
      "...jJWWWJJ..",
      "..jjJWTWJJJ.",
      "..jjJWTWJJJ.",
      "..jjJJTJJJJ.",
      "..jjJJJJJJJ.",
      ".SjjJJJJJJJS",
      ".R.jJJJJJJ..",
      ".R.jJJJJJJ..",
      ".R.ppPPPPP..",
      "...ppPPPPP..",
      "...ppp.PPP..",
      "..ppp..PPP..",
      "..ppp...PPP.",
      "..ppp...PPP.",
      ".ppp....PPP.",
      ".ppp.....PPP",
      ".ppp.....PPP",
      ".OOO.....OOO",
      "OOOO.....OOO"
    ]},
    walkC: { ax: 6, rows: [
      "....HHHHH...",
      "...HHHHHHH..",
      "...HHHSSSS..",
      "...HHSGEGS..",
      "...HSSSSSS..",
      "....SSSSSS..",
      ".....SSS....",
      "...jJWWWJJ..",
      "..jjJWTWJJJ.",
      "..jjJWTWJJJ.",
      "..jjJJTJJJJ.",
      "..jjJJJJJJJ.",
      "..jjJJJJJJJ.",
      ".RSjJJJJJJJS",
      ".R.jJJJJJJ..",
      ".R.ppPPPPP..",
      "...ppPPPPP..",
      "...PPP.ppp..",
      "..PPP..ppp..",
      "..PPP...ppp.",
      "..PPP...ppp.",
      ".PPP....ppp.",
      ".PPP.....ppp",
      ".PPP.....ppp",
      ".OOO.....OOO",
      "OOOO.....OOO"
    ]},
    punch1: { ax: 6, rows: [
      "....HHHHH...",
      "...HHHHHHH..",
      "...HHHSSSS..",
      "...HHSGEGS..",
      "...HSSSSSS..",
      "....SSSSSS..",
      ".....SSS....",
      "...jJWWWJJ..",
      "..jjJWTWJJJJJJJSS",
      "..jjJWTWJJJJJJJSS",
      "..jjJJTJJJJ.",
      "..jjJJJJJJJ.",
      "..jjJJJJJJJ.",
      ".RSjJJJJJJ..",
      ".RSjJJJJJJ..",
      ".R.ppPPPPP..",
      "...ppPPPPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..OOO...OOO.",
      ".OOOO...OOOO"
    ]},
    punch2: { ax: 6, rows: [
      ".....HHHHH..",
      "....HHHHHHH.",
      "....HHHSSSS.",
      "....HHSGEGS.",
      "....HSSSSSS.",
      ".....SSSSSS.",
      "......SSS...",
      "....jJWWWJJ.",
      "...jjJWTWJJJ",
      "...jjJWTWJJJJJJJJSS",
      "...jjJJTJJJJJJJJJSS",
      "...jjJJJJJJJ",
      "...jjJJJJJJJ",
      ".RSjJJJJJJJ.",
      ".R.jJJJJJJJ.",
      ".R.ppPPPPP..",
      "...ppPPPPP..",
      "...ppp.PPP..",
      "..ppp...PPP.",
      "..ppp...PPP.",
      ".ppp.....PPP",
      ".ppp.....PPP",
      ".ppp.....PPP",
      ".ppp.....PPP",
      ".OOO.....OOO",
      "OOOO.....OOOO"
    ]},
    heavy: { ax: 6, rows: [
      ".....HHHHH..",
      "....HHHHHHH.",
      "....HHHSSSS.",
      "....HHSGEGS.",
      "....HSSSSSS.",
      ".....SSSSSS....JSS",
      "......SSS.....JJSS",
      "....jJWWWJJJJJJ.",
      "...jjJWTWJJJJJ..",
      "...jjJWTWJJJ....",
      "...jjJJTJJJJ",
      "...jjJJJJJJJ",
      "...jjJJJJJJJ",
      ".RSjJJJJJJJ.",
      ".R.jJJJJJJJ.",
      ".R.ppPPPPP..",
      "...ppPPPPP..",
      "...ppp.PPP..",
      "..ppp...PPP.",
      "..ppp...PPP.",
      ".ppp.....PPP",
      ".ppp.....PPP",
      ".ppp.....PPP",
      ".ppp.....PPP",
      ".OOO.....OOO",
      "OOOO.....OOOO"
    ]},
    windup: { ax: 6, rows: [
      ".SS.HHHHH...",
      ".SSHHHHHHH..",
      ".JJHHHSSSS..",
      ".JJHHSGEGS..",
      ".JJHSSSSSS..",
      ".JJ.SSSSSS..",
      ".JJ..SSS....",
      ".JJjJWWWJJ..",
      "..jjJWTWJJJ.",
      "..jjJWTWJJJ.",
      "..jjJJTJJJJ.",
      "..jjJJJJJJJ.",
      "..jjJJJJJJJS",
      "...jJJJJJJJS",
      "...jJJJJJJ..",
      "...ppPPPPP..",
      "...ppPPPPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...OOO.OOO..",
      "..OOOO.OOOO."
    ]},
    jump: { ax: 6, rows: [
      "....HHHHH...",
      "...HHHHHHH..",
      "...HHHSSSS..",
      "...HHSGEGS..",
      "...HSSSSSS..",
      "....SSSSSS..",
      ".....SSS....",
      ".S.jJWWWJJ.S",
      ".SjjJWTWJJJS",
      "..jjJWTWJJJ.",
      "..jjJJTJJJJ.",
      "..jjJJJJJJJ.",
      "..jjJJJJJJJ.",
      "...ppPPPPP..",
      "...ppPPPPP..",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..OOO...OOO.",
      ".OOOO...OOOO"
    ]},
    kick: { ax: 5, rows: [
      "..HHHHH.....",
      ".HHHHHHH....",
      ".HHHSSSS....",
      ".HHSGEGS....",
      ".HSSSSSS....",
      "..SSSSSS....",
      "...SSS......",
      ".jJWWWJJ....",
      "jjJWTWJJJ...",
      "jjJWTWJJJ...",
      "jjJJTJJJJ...",
      "jjJJJJJJJ...",
      "SjJJJJJJJS..",
      ".ppPPPPP....",
      ".ppPPPPPPPPPPPPP..",
      ".ppp..PPPPPPPPPOOO",
      ".ppp...........OOO",
      ".OOO............",
      "OOOO............"
    ]},
    hurt: { ax: 6, rows: [
      "..HHHHH.....",
      ".HHHHHHH....",
      ".HHHSSSS....",
      ".HHSGEGS....",
      ".HSSSSSS....",
      "..SSSSSS....",
      "....SSS.....",
      "...jJWWWJJ.S",
      "..jjJWTWJJJS",
      ".SjjJWTWJJJ.",
      ".SjjJJTJJJJ.",
      "..jjJJJJJJJ.",
      "..jjJJJJJJJ.",
      "...jJJJJJJ..",
      "...jJJJJJJ..",
      "...ppPPPPP..",
      "...ppPPPPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..OOO...OOO.",
      ".OOOO...OOOO"
    ]},
    lying: { ax: 13, rows: [
      ".........SSS.............",
      "..HHHH...SJJ.............",
      ".HHHHHSjjJJJJJJJJ........",
      ".HHSGESjjJJJJJJJJPPPPPPPPOOO",
      ".HSSSSSjjJJJJJJJJPPPPPPPPOOO",
      "..SSSS.jjJJJJJJJJPPPPPPPPOOO",
      ".......jjJJJJJJJJ..........."
    ]},
    kneel: { ax: 7, rows: [
      ".....HHHHH....",
      "....HHHHHHH...",
      "....HHHSSSS...",
      "....HHSGEGS...",
      "....HSSSSSS...",
      ".....SSSSSS...",
      "......SSS.....",
      "....jJWWWJJ...",
      "...jjJWTWJJJ..",
      "...jjJWTWJJJ..",
      "...jjJJTJJJJS.",
      "...jjJJJJJJJS.",
      "..SjjJJJJJJJ..",
      "..SjjJJJJJJJ..",
      "..pppPPPPPPPPP.",
      "..ppp......PPPP",
      "..ppp......PPP.",
      "ppppp......OOO."
    ]},
    sit: { ax: 6, rows: [
      "....HHHHH.........",
      "...HHHHHHH........",
      "...HHHSSSS........",
      "...HHSGEGS........",
      "...HSSSSSS........",
      "....SSSSSS........",
      ".....SSS..........",
      "...jJWWWJJ........",
      "..jjJWTWJJJ..DDDD.",
      "..jjJWTWJJJSSDddD.",
      "..jjJJTJJJJSSDDDD.",
      "..jjJJJJJJJ..DddD.",
      "..jjJJJJJJJ..DDDD.",
      "...ppPPPPPPPPPPP..",
      "...ppPPPPPPPPPPPOO",
      "...pp...........OO"
    ]},
    // the celebration: fist straight up, then pumped back down by the head
    cheer: { ax: 6, rows: [
      "...........SS",
      "...........SS",
      "..........jJ.",
      "....HHHHH.jJ.",
      "...HHHHHHHjJ.",
      "...HHHSSSSjJ.",
      "...HHSGEGSjJ.",
      "...HSSSSSSJJ.",
      "....SSSSSSJ..",
      ".....SSS..J..",
      "...jJWWWJJJ..",
      "..jjJWTWJJJ..",
      "..jjJWTWJJJ..",
      "..jjJJTJJJJ..",
      "..jjJJJJJJJ..",
      "..jjJJJJJJJ..",
      ".RSjJJJJJJ...",
      ".RSjJJJJJJ...",
      ".R.ppPPPPP...",
      "...ppPPPPP...",
      "...ppp.PPP...",
      "...ppp.PPP...",
      "..ppp...PPP..",
      "..ppp...PPP..",
      "..ppp...PPP..",
      "..ppp...PPP..",
      "..ppp...PPP..",
      "..OOO...OOO..",
      ".OOOO...OOOO."
    ]},
    cheer2: { ax: 6, rows: [
      "....HHHHH....",
      "...HHHHHHH...",
      "...HHHSSSS.SS",
      "...HHSGEGS.SS",
      "...HSSSSSSJJ.",
      "....SSSSSSJJ.",
      ".....SSS..JJ.",
      "...jJWWWJJJ..",
      "..jjJWTWJJJ..",
      "..jjJWTWJJJ..",
      "..jjJJTJJJJ..",
      "..jjJJJJJJJ..",
      "..jjJJJJJJJ..",
      ".RSjJJJJJJ...",
      ".RSjJJJJJJ...",
      ".R.ppPPPPP...",
      "...ppPPPPP...",
      "...ppp.PPP...",
      "...ppp.PPP...",
      "..ppp...PPP..",
      "..ppp...PPP..",
      "..ppp...PPP..",
      "..ppp...PPP..",
      "..ppp...PPP..",
      "..OOO...OOO..",
      ".OOOO...OOOO."
    ]},
    serve: { ax: 6, rows: [
      "....HHHHH...",
      "...HHHHHHH..",
      "...HHHSSSS..",
      "...HHSGEGS..",
      "...HSSSSSS..",
      "....SSSSSS..",
      ".....SSS....",
      "...jJWWWJJ.......DDDDD",
      "..jjJWTWJJJJJJJSSDdddD",
      "..jjJWTWJJJJJJJSSDDDDD",
      "..jjJJTJJJJ......DdddD",
      "..jjJJJJJJJ......DDDDD",
      "..jjJJJJJJJ......DDDDD",
      ".RSjJJJJJJ..",
      ".RSjJJJJJJ..",
      ".R.ppPPPPP..",
      "...ppPPPPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..ppp...PPP.",
      "..OOO...OOO.",
      ".OOOO...OOOO"
    ]},
    grab: { ax: 6, rows: [
      "....HHHHH...",
      "...HHHHHHH..",
      "...HHHSSSS..",
      "...HHSGEGS..",
      "...HSSSSSS..",
      "....SSSSSS..",
      ".....SSS....",
      "...jJWWWJJ..",
      "..jjJWTWJJJJJSS",
      "..jjJWTWJJJJJSS",
      "..jjJJTJJJJJJSS",
      "..jjJJJJJJJJJSS",
      "..jjJJJJJJJ.",
      ".R.jJJJJJJ..",
      ".R.jJJJJJJ..",
      ".R.ppPPPPP..",
      "...ppPPPPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...ppp.PPP..",
      "...OOO.OOO..",
      "..OOOO.OOOO."
    ]},
    knee: { ax: 6, rows: [
      "....HHHHH...",
      "...HHHHHHH..",
      "...HHHSSSS..",
      "...HHSGEGS..",
      "...HSSSSSS..",
      "....SSSSSS..",
      ".....SSS....",
      "...jJWWWJJ..",
      "..jjJWTWJJJJJSS",
      "..jjJWTWJJJJJSS",
      "..jjJJTJJJJJJSS",
      "..jjJJJJJJJJJSS",
      "..jjJJJJJJJ.",
      ".R.jJJJJJJ..",
      ".R.jJJJJJJ..",
      ".R.ppPPPPPPPP.",
      "...ppPPPPPPPPP",
      "...ppp....PPPP",
      "...ppp.....OOO",
      "...ppp......",
      "...ppp......",
      "...ppp......",
      "...ppp......",
      "...ppp......",
      "...OOO......",
      "..OOOO......"
    ]}
  };

  const OUTLINE = "#0C0D12";
  const PALS = {
    player:  { H: "#3B2A1E", S: "#E8B98C", E: "#1A1A22", G: "#26262E", J: "#2E4A7A", j: "#1F3459", W: "#F2EEE0", T: "#C0392B", P: "#22304A", p: "#161F33", O: "#141418", D: "#F4F0E2", d: "#8A8A96", R: "#F4F0E2" },
    clerk:   { H: "#8A6A45", S: "#D9B08C", E: "#1A1A22", G: "#D9B08C", J: "#7A7F8C", j: "#565A66", W: "#F2EEE0", T: "#3E4350", P: "#3A3E4A", p: "#262930", O: "#141418", D: "#F4F0E2", d: "#8A8A96", R: null },
    officer: { H: "#C98E5F", S: "#C98E5F", E: "#1A1A22", G: "#C98E5F", J: "#E8C232", j: "#B8951C", W: "#2F3A2F", T: "#F08A2A", P: "#1F2A24", p: "#141C18", O: "#141418", D: "#F4F0E2", d: "#8A8A96", R: null },
    notice:  { H: "#9AA3A8", S: "#F0C9A0", E: "#1A1A22", G: "#3A5FA8", J: "#B59B6A", j: "#8D7649", W: "#F2EEE0", T: "#5A4632", P: "#5E5040", p: "#3E352A", O: "#2A2320", D: "#F4F0E2", d: "#8A8A96", R: null },
    compliance: { H: "#B5562A", S: "#F0C9A0", E: "#1A1A22", G: "#F0C9A0", J: "#23252E", j: "#161820", W: "#BFD8F0", T: "#19C97F", P: "#23252E", p: "#161820", O: "#0E0E12", D: "#F4F0E2", d: "#8A8A96", R: null },
    archivist:  { H: "#9AA3A8", S: "#E8B98C", E: "#1A1A22", G: "#3A3A40", J: "#6B4A2E", j: "#4A331F", W: "#E8E0C8", T: "#3E4350", P: "#3A3E4A", p: "#262930", O: "#2A2320", D: "#F4F0E2", d: "#8A8A96", R: null },
    bailiff:    { H: "#2A2A30", S: "#D9B08C", E: "#1A1A22", G: "#D9B08C", J: "#1B1B22", j: "#101014", W: "#2A2D36", T: "#F0B838", P: "#23252E", p: "#161820", O: "#0E0E12", D: "#F4F0E2", d: "#8A8A96", R: null },
    investigator: { H: "#8A8A96", S: "#E8B98C", E: "#1A1A22", G: "#1A1A22", J: "#2A2A32", j: "#1B1B22", W: "#F2EEE0", T: "#7A1512", P: "#1F1F26", p: "#141418", O: "#0E0E12", D: "#F4F0E2", d: "#8A8A96", R: null },
    flash:   { H: "#FFFFFF", S: "#FFFFFF", E: "#FFFFFF", G: "#FFFFFF", J: "#FFFFFF", j: "#FFFFFF", W: "#FFFFFF", T: "#FFFFFF", P: "#FFFFFF", p: "#FFFFFF", O: "#FFFFFF", D: "#FFFFFF", d: "#FFFFFF", R: "#FFFFFF" }
  };

  const SPR = Object.create(null);
  function compilePose(pose, pal) {
    const rows = pose.rows;
    let w = 0; rows.forEach(function (r) { if (r.length > w) w = r.length; });
    const h = rows.length;
    const cv = document.createElement("canvas"); cv.width = w + 2; cv.height = h + 2;
    const g = cv.getContext("2d");
    for (let r = 0; r < h; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const k = row.charAt(c); if (k === ".") continue;
        const col = pal[k]; if (!col) continue;
        g.fillStyle = col; g.fillRect(c + 1, r + 1, 1, 1);
      }
    }
    // one-pixel outline around everything opaque
    const img = g.getImageData(0, 0, cv.width, cv.height), d = img.data, cw = cv.width, ch = cv.height;
    const op = function (x, y) { return x >= 0 && y >= 0 && x < cw && y < ch && d[(y * cw + x) * 4 + 3] > 0; };
    g.fillStyle = OUTLINE;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      if (!op(x, y) && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1))) g.fillRect(x, y, 1, 1);
    }
    return { cv: cv, ax: pose.ax + 1, w: cv.width, h: cv.height };
  }
  function flipSprite(s) {
    const cv = document.createElement("canvas"); cv.width = s.w; cv.height = s.h;
    const g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    g.translate(s.w, 0); g.scale(-1, 1); g.drawImage(s.cv, 0, 0);
    return { cv: cv, ax: s.w - 1 - s.ax, w: s.w, h: s.h };
  }
  function getSprite(poseName, palName, face) {
    const key = poseName + "|" + palName + "|" + (face < 0 ? "L" : "R");
    let s = SPR[key];
    if (!s) {
      const right = SPR[poseName + "|" + palName + "|R"] || (SPR[poseName + "|" + palName + "|R"] = compilePose(POSES[poseName], PALS[palName]));
      s = face < 0 ? (SPR[key] = flipSprite(right)) : right;
    }
    return s;
  }

  /* =====================================================================
     5x7 FONT
     ===================================================================== */
  const G = {
    "A": ["01110","10001","10001","11111","10001","10001","10001"], "B": ["11110","10001","10001","11110","10001","10001","11110"],
    "C": ["01110","10001","10000","10000","10000","10001","01110"], "D": ["11110","10001","10001","10001","10001","10001","11110"],
    "E": ["11111","10000","10000","11110","10000","10000","11111"], "F": ["11111","10000","10000","11110","10000","10000","10000"],
    "G": ["01110","10001","10000","10111","10001","10001","01111"], "H": ["10001","10001","10001","11111","10001","10001","10001"],
    "I": ["11111","00100","00100","00100","00100","00100","11111"], "J": ["00111","00010","00010","00010","00010","10010","01100"],
    "K": ["10001","10010","10100","11000","10100","10010","10001"], "L": ["10000","10000","10000","10000","10000","10000","11111"],
    "M": ["10001","11011","10101","10101","10001","10001","10001"], "N": ["10001","11001","10101","10011","10001","10001","10001"],
    "O": ["01110","10001","10001","10001","10001","10001","01110"], "P": ["11110","10001","10001","11110","10000","10000","10000"],
    "Q": ["01110","10001","10001","10001","10101","10010","01101"], "R": ["11110","10001","10001","11110","10100","10010","10001"],
    "S": ["01111","10000","10000","01110","00001","00001","11110"], "T": ["11111","00100","00100","00100","00100","00100","00100"],
    "U": ["10001","10001","10001","10001","10001","10001","01110"], "V": ["10001","10001","10001","10001","10001","01010","00100"],
    "W": ["10001","10001","10001","10101","10101","11011","10001"], "X": ["10001","10001","01010","00100","01010","10001","10001"],
    "Y": ["10001","10001","01010","00100","00100","00100","00100"], "Z": ["11111","00001","00010","00100","01000","10000","11111"],
    "0": ["01110","10001","10011","10101","11001","10001","01110"], "1": ["00100","01100","00100","00100","00100","00100","01110"],
    "2": ["01110","10001","00001","00010","00100","01000","11111"], "3": ["11111","00010","00100","00010","00001","10001","01110"],
    "4": ["00010","00110","01010","10010","11111","00010","00010"], "5": ["11111","10000","11110","00001","00001","10001","01110"],
    "6": ["00110","01000","10000","11110","10001","10001","01110"], "7": ["11111","00001","00010","00100","01000","01000","01000"],
    "8": ["01110","10001","10001","01110","10001","10001","01110"], "9": ["01110","10001","10001","01111","00001","00010","01100"],
    " ": ["00000","00000","00000","00000","00000","00000","00000"], ".": ["00000","00000","00000","00000","00000","01100","01100"],
    ",": ["00000","00000","00000","00000","01100","00100","01000"], ":": ["00000","01100","01100","00000","01100","01100","00000"],
    "/": ["00001","00010","00010","00100","01000","01000","10000"], "-": ["00000","00000","00000","11111","00000","00000","00000"],
    "!": ["00100","00100","00100","00100","00100","00000","00100"], "+": ["00000","00100","00100","11111","00100","00100","00000"],
    "'": ["00100","00100","00000","00000","00000","00000","00000"], "£": ["00111","01000","01000","11110","01000","01000","11111"]
  };
  function textW(s, sc) { sc = sc || 1; return s.length ? (s.length * 6 - 1) * sc : 0; }
  function drawText(ctx, s, x, y, col, sc) {
    sc = sc || 1; ctx.fillStyle = col; s = String(s).toUpperCase();
    for (let i = 0; i < s.length; i++) {
      const g = G[s[i]]; if (!g) continue;
      const gx = x + i * 6 * sc;
      for (let r = 0; r < 7; r++) {
        const row = g[r]; let run = -1;
        for (let c = 0; c <= 5; c++) {
          const on = c < 5 && row[c] === "1";
          if (on && run < 0) run = c;
          if (!on && run >= 0) { ctx.fillRect(gx + run * sc, y + r * sc, (c - run) * sc, sc); run = -1; }
        }
      }
    }
  }
  function drawTextC(ctx, s, cx, y, col, sc) { drawText(ctx, s, Math.round(cx - textW(s, sc) / 2), y, col, sc); }
  function drawTextR(ctx, s, rx, y, col, sc) { drawText(ctx, s, Math.round(rx - textW(s, sc)), y, col, sc); }
  function money(n) {
    const s = String(Math.max(0, Math.round(n))); let out = "";
    for (let i = 0; i < s.length; i++) { if (i > 0 && (s.length - i) % 3 === 0) out += ","; out += s[i]; }
    return "£" + out;
  }
  function pad(n, w) { let s = String(n); while (s.length < w) s = "0" + s; return s; }
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const MLEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function LV() { return LEVELS[S.level]; }
  function dateStr(idx) {
    if (LV().hours) { const h = LV().start + idx; return h >= 24 ? "23:59" : pad(h, 2) + ":00"; }
    let d = LV().start[0] + idx, m = LV().start[1];
    while (d > MLEN[m]) { d -= MLEN[m]; m = (m + 1) % 12; }
    return d + " " + MONTHS[m];
  }
  // day offsets of the month ends inside the level's calendar, for the ticks on the HUD bar
  function monthTicks() {
    if (LV().hours) { const out = []; for (let h = 3; h < LV().days; h += 3) out.push(h); return out; }
    const out = []; let d = MLEN[LV().start[1]] - LV().start[0], m = LV().start[1];
    while (d < LV().days) { out.push(d); m = (m + 1) % 12; d += MLEN[m]; }
    return out;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* =====================================================================
     AUDIO
     ===================================================================== */
  const Snd = (function () {
    let ac = null, master = null, muted = false, noiseBuf = null;
    function ensure() {
      if (ac) { if (ac.state === "suspended") ac.resume(); return ac; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try {
        ac = new AC(); master = ac.createGain(); master.gain.value = 0.16; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ac = null; }
      return ac;
    }
    function tone(freq, dur, type, vol, slideTo) {
      if (muted) return; const c = ensure(); if (!c) return;
      try {
        const o = c.createOscillator(), g = c.createGain();
        o.type = type || "square"; o.frequency.setValueAtTime(freq, c.currentTime);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), c.currentTime + dur);
        g.gain.setValueAtTime(0.0001, c.currentTime);
        g.gain.exponentialRampToValueAtTime(vol == null ? 0.5 : vol, c.currentTime + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
        o.connect(g); g.connect(master); o.start(); o.stop(c.currentTime + dur + 0.02);
      } catch (e) {}
    }
    function noise(dur, vol, hp) {
      if (muted) return; const c = ensure(); if (!c || !noiseBuf) return;
      try {
        const s = c.createBufferSource(); s.buffer = noiseBuf;
        const f = c.createBiquadFilter(); f.type = hp ? "highpass" : "lowpass"; f.frequency.value = hp ? 2500 : 900;
        const g = c.createGain(); g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
        s.connect(f); f.connect(g); g.connect(master); s.start(); s.stop(c.currentTime + dur + 0.02);
      } catch (e) {}
    }
    // sampled hits from audio/sfx.js (tools/sfx.py): signed 8-bit PCM decoded into AudioBuffers on first use.
    // Each call falls back to the old bleep when the bank is missing, so the cartridge still runs without it.
    const BANK = typeof RED_TAPE_SFX !== "undefined" ? RED_TAPE_SFX : null;
    let bufs = null;
    function sample(name, vol, rate) {
      if (muted || !BANK) return false; const c = ensure(); if (!c) return false;
      try {
        if (!bufs) {
          bufs = {};
          Object.keys(BANK.samples).forEach(function (k) {
            const bin = atob(BANK.samples[k]), b = c.createBuffer(1, bin.length, BANK.rate), d = b.getChannelData(0);
            for (let i = 0; i < bin.length; i++) d[i] = ((bin.charCodeAt(i) << 24) >> 24) / 128;
            bufs[k] = b;
          });
        }
        const b = bufs[name]; if (!b) return false;
        const src = c.createBufferSource(), g = c.createGain();
        src.buffer = b; src.playbackRate.value = rate || 1; g.gain.value = (vol == null ? 1 : vol) * 3.2;   // master sits at 0.16 for the bleeps
        src.connect(g); g.connect(master); src.start();
        return true;
      } catch (e) { return false; }
    }
    function pick(n) { return 1 + Math.floor(Math.random() * n); }
    function vary() { return 0.94 + Math.random() * 0.12; }
    return {
      unlock: ensure,
      hit: function () { if (!sample("hit_light_" + pick(3), 0.9, vary())) { tone(160, 0.07, "square", 0.5, 70); noise(0.06, 0.35, false); } },
      heavy: function () { if (!sample("hit_heavy_" + pick(2), 1, vary())) { tone(110, 0.14, "sawtooth", 0.6, 40); noise(0.12, 0.5, false); } },
      whiff: function () { if (!sample("whoosh", 0.45, vary())) noise(0.05, 0.12, true); },
      hurt: function () { if (!sample("hurt", 0.8)) tone(300, 0.12, "square", 0.5, 120); },
      paper: function () { if (!sample("paper_hit", 0.8, vary())) noise(0.08, 0.3, true); },
      bin: function () { if (!sample("bin_break", 0.9)) { tone(110, 0.14, "sawtooth", 0.6, 40); noise(0.12, 0.5, false); } },
      serve: function () { if (!sample("serve", 0.9)) { noise(0.14, 0.4, true); setTimeout(function () { tone(880, 0.09, "square", 0.35); }, 60); setTimeout(function () { tone(1320, 0.12, "square", 0.35); }, 140); } },
      pickup: function () { tone(660, 0.08, "square", 0.4); setTimeout(function () { tone(990, 0.12, "square", 0.4); }, 80); },
      grab: function () { tone(240, 0.06, "square", 0.4); },
      go: function () { tone(523, 0.1, "square", 0.4); setTimeout(function () { tone(784, 0.16, "square", 0.4); }, 120); },
      down: function () { if (!sample("thud", 1)) { tone(200, 0.2, "sawtooth", 0.5, 50); noise(0.15, 0.4, false); } },
      win: function () { [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, 0.14, "square", 0.4); }, i * 110); }); },
      lose: function () { [440, 415, 392, 370, 349].forEach(function (f, i) { setTimeout(function () { tone(f, 0.22, "sawtooth", 0.4); }, i * 180); }); },
      // the story and the celebration time these from their own tick clocks, so none of them waits on a timer
      note: function (f, dur, type, vol) { tone(f, dur, type || "square", vol == null ? 0.35 : vol); },
      type: function () { tone(1900, 0.014, "square", 0.07); },
      blip: function (k) { tone(660 + (k || 0) * 60, 0.05, "square", 0.22); },
      stamp: function () { if (!sample("thud", 1)) { tone(90, 0.2, "sawtooth", 0.6, 40); } noise(0.18, 0.5, false); },
      whoosh: function () { if (!sample("whoosh", 0.6, 0.8)) noise(0.12, 0.2, true); },
      mute: function (m) { muted = m; if (master) master.gain.value = m ? 0 : 0.16; },
      isMuted: function () { return muted; }
    };
  })();

  /* =====================================================================
     MUSIC — named tracks with a short crossfade. Browsers only allow playback
     after a gesture, so a wanted track starts on the first key or tap.
     Zones without their own track keep whatever is already playing.
     ===================================================================== */
  const TRACKS = { attract: api.base + "audio/attract.mp3", stage1: api.base + "audio/stage1.mp3", stage2: api.base + "audio/stage2.mp3", stage3: api.base + "audio/stage3.mp3", stage4: api.base + "audio/stage4.mp3", boss: api.base + "audio/boss.mp3",
    filed: api.base + "audio/filed.mp3" };   // the "Return Filed" jingle (prompt in docs/AUDIO.md); plays once, never loops
  // tracks whose files are in the repo load at start; the rest load on first play and, if the file
  // is not there yet, drop out so the level falls back to the previous track (see trackForLevel)
  const EAGER = ["attract", "stage1", "stage2", "stage3"], MISSING = {};
  // which story paintings, which victory pose and which jingle exist, written by tools/story_art.py; nothing
  // missing is ever requested, so a fresh checkout logs no failed loads
  const ARTLIST = typeof RED_TAPE_ART !== "undefined" ? RED_TAPE_ART : { panels: [], heroWin: false, filed: false };
  const Bgm = (function () {
    const VOL = 0.55, els = {};
    let current = null, wanted = null, fades = {};
    function mk(k) {
      if (els[k]) return els[k];
      const a = document.createElement("audio");
      a.src = TRACKS[k]; a.loop = k !== "filed"; a.preload = "auto"; a.volume = VOL;
      a.addEventListener("error", function () {
        MISSING[k] = true; delete els[k];
        try { a.remove(); } catch (e) {}
        if (current === k) { current = null; wanted = null; const fb = trackForLevel(); if (fb) Bgm.play(fb); }
      });
      document.body.appendChild(a); els[k] = a;
      return a;
    }
    EAGER.forEach(mk);
    if (ARTLIST.filed) mk("filed");   // only when tools/story_art.py found audio/filed.mp3; otherwise the chip fanfare plays
    function fadeTo(a, target, ms, then) {
      if (fades[a.src]) clearInterval(fades[a.src]);
      const from = a.volume, steps = Math.max(1, Math.round(ms / 40)); let i = 0;
      fades[a.src] = setInterval(function () {
        i++; a.volume = Math.max(0, Math.min(1, from + (target - from) * (i / steps)));
        if (i >= steps) { clearInterval(fades[a.src]); delete fades[a.src]; if (then) then(); }
      }, 40);
    }
    function tryStart(k) {
      const a = els[k]; if (!a) return;
      if (fades[a.src]) { clearInterval(fades[a.src]); delete fades[a.src]; }
      a.volume = VOL;
      const p = a.play(); if (p && p.catch) p.catch(function () {});
    }
    return {
      play: function (k) {
        if (!k || !TRACKS[k] || MISSING[k]) return;
        if (current === k && wanted === k) return;
        mk(k);
        const prev = current; wanted = k; current = k;
        if (prev && prev !== k && els[prev] && !els[prev].paused) {
          const pa = els[prev];
          fadeTo(pa, 0, 500, function () { pa.pause(); pa.currentTime = 0; pa.volume = VOL; });
        }
        tryStart(k);
      },
      stop: function (ms) {
        wanted = null; if (!current) return;
        const a = els[current]; current = null;
        if (a.paused) return;
        fadeTo(a, 0, ms || 600, function () { a.pause(); a.currentTime = 0; a.volume = VOL; });
      },
      pause: function () { if (current && els[current] && !els[current].paused) els[current].pause(); },
      resume: function () { if (current && wanted === current) tryStart(current); },
      poke: function () { if (wanted && els[wanted] && els[wanted].paused && !S.paused) tryStart(wanted); },
      setMuted: function (m) { Object.keys(els).forEach(function (k) { els[k].muted = m; }); },
      playing: function () { return !!current && !!els[current] && !els[current].paused; },
      destroy: function () {
        Object.keys(fades).forEach(function (k) { clearInterval(fades[k]); });
        Object.keys(els).forEach(function (k) { try { els[k].pause(); els[k].src = ""; els[k].remove(); } catch (e) {} });
        current = null; wanted = null;
      }
    };
  })();

  /* =====================================================================
     STATE
     ===================================================================== */
  const canvas = api.canvas, ctx = api.ctx;

  const S = {
    mode: "attract", t: 0, tick: 0,
    level: 0, days: LEVELS[0].days, dayAcc: 0, lightT: 0, lightOff: 0, windT: 0, gust: 0, edgeT: 0,
    returns: 0, penalties: 0, continues: 0,
    zone: 0, camX: 0, camLocked: true, waveSpawned: false, waveQueue: [],
    player: null, enemies: [], served: [], projectiles: [], pickups: [], bins: [], popups: [],
    freeze: 0, shake: 0, combo: 0, comboT: 0, streakNext: 8, chain: 0, chainT: 0, lull: 0, tip: 0, tipGuard: 0, paused: false, showBoxes: false,
    hitsLanded: 0, hitsTaken: 0,
    // story, season card, celebration and the final sign-out (see STORY AND CELEBRATION)
    story: null, snap: { hitsLanded: 0, hitsTaken: 0, penalties: 0 }, season: null, papers: [], flecks: [],
    signOut: false, signT: 0, panFrom: 0, runStart: 0
  };

  function mkPlayer() {
    return {
      kind: "player", x: 60, y: 190, z: 0, vz: 0, vx: 0, face: 1, w: 13, h: 28,
      state: "idle", st: 0, atk: 0, atkHit: false, chain: false, jumpAtk: false, jumpHit: false,
      invuln: 0, flash: 0, held: null, grabHits: 0, anim: 0
    };
  }
  function mkEnemy(type, x, y) {
    const T = TYPES[type];
    return {
      kind: type, T: T, x: x, y: y, z: 0, vz: 0, vx: 0, face: -1, w: T.w, h: T.h,
      hp: T.hp, maxhp: T.hp, state: "approach", st: 0, cd: rnd(30, 60), side: x > 160 ? 1 : -1, yoff: rnd(-7, 7),
      flash: 0, stag: 0, thinkT: 0, hitDone: false, anim: Math.floor(Math.random() * 24)
    };
  }

  // a fresh season: new calendar, new quota, new streets, background rebuilt for the level's set
  function resetLevel() {
    S.days = LV().days; S.dayAcc = 0; S.returns = 0;
    S.zone = 0; S.camX = 0; S.camLocked = true; S.waveSpawned = false; S.waveQueue = [];
    S.enemies = []; S.served = []; S.projectiles = []; S.pickups = []; S.popups = [];
    S.freeze = 0; S.shake = 0; S.combo = 0; S.comboT = 0; S.streakNext = 8; S.chain = 0; S.chainT = 0; S.lull = 0;
    S.lightT = LV().dark ? 420 : 0; S.lightOff = 0;
    S.windT = LV().wind ? 360 : 0; S.gust = 0; S.edgeT = 0; SNOW.length = 0;
    S.papers.length = 0; S.flecks.length = 0; S.signOut = false; S.signT = 0; S.season = null;
    S.player = mkPlayer();
    S.bins = [];
    for (let i = 0; i < ZONES; i++) S.bins.push({ x: i * ZONE_W + 300, y: 168, alive: true, wob: 0 });
    resetLayers();
    queueWave(0);
  }
  function resetRun() {
    S.level = 0; S.penalties = 0; S.continues = 0; S.hitsLanded = 0; S.hitsTaken = 0; S.tip = 0; S.tipGuard = 0;
    resetLevel();
  }
  function queueWave(i) {
    S.waveQueue = LV().waves[i].map(function (e) { return { type: e[0], side: e[1], t: e[2] }; });
    S.waveSpawned = true; S.waveT = 0; S.lull = 0;
    if (LV().bossTrack && i === ZONES - 1 && S.mode === "play") Bgm.play(LV().bossTrack);
  }
  function newGame() {
    resetRun();
    if (START_LEVEL > 0) { S.level = START_LEVEL; resetLevel(); }   // ?dev&level=N starts a run there
    startStory();
  }
  // straight is the dev N key: no story, no card
  function nextLevel(straight) {
    if (S.level >= LEVELS.length - 1) return;
    S.level++; resetLevel();
    if (straight) { enterPlay(); return; }
    startStory();
  }
  function enterPlay() {
    S.mode = "play"; S.t = 0; S.paused = false;
    S.snap.hitsLanded = S.hitsLanded; S.snap.hitsTaken = S.hitsTaken; S.snap.penalties = S.penalties;
    Bgm.play(trackForLevel()); Snd.go(); syncPanel();
  }

  /* =====================================================================
     HELPERS
     ===================================================================== */
  function popup(x, y, text, col, life) { S.popups.push({ x: x, y: y, text: text, col: col, t: life || 50, vy: -0.35 }); }
  function hitstop(n) { S.freeze = Math.max(S.freeze, n); }
  function shake(n) { S.shake = Math.max(S.shake, n); }
  /* The shake's offsets, a + r * (b - a) as rnd() is, with r a hash of the tick in place of
     Math.random: drawn frames must not move the game's generator, or the game would play
     differently on a screen that draws more or fewer frames than it ticks (the console does,
     whenever the whole screen moves). */
  function shakeRnd(a, b, k) {
    let h = Math.imul(S.tick * 2 + k, 0x27D4EB2D);
    h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12;
    return a + ((h >>> 8) / 16777216) * (b - a);
  }

  function overlapX(a, b, extra) { return Math.abs(a.x - b.x) < (a.w + b.w) / 2 + (extra || 0); }
  function nearDepth(a, b, tol) { return Math.abs(a.y - b.y) <= tol; }

  // an attack box in world space: from attacker's leading edge outward
  function attackBox(e, reach, low) {
    const x0 = e.face > 0 ? e.x + e.w / 2 - 2 : e.x - e.w / 2 - reach + 2;
    return { x: x0, w: reach, y: e.y, z0: (low ? 0 : 6) + e.z, z1: (low ? 14 : 24) + e.z };
  }
  function boxHits(box, v, tol) {
    if (Math.abs(box.y - v.y) > tol) return false;
    const vx0 = v.x - v.w / 2, vx1 = v.x + v.w / 2;
    if (box.x + box.w < vx0 || box.x > vx1) return false;
    // vertical: victim spans z .. z+h
    return box.z1 >= v.z && box.z0 <= v.z + v.h;
  }

  function loseDays(n, why) {
    n = units(n);
    if (DEV && S.god) { popup(S.player.x, S.player.y - S.player.h - 6, "GOD", C.cyan, 20); return; }
    S.days -= n; S.hitsTaken++;
    popup(S.player.x, S.player.y - S.player.h - 6, "-" + n + " " + unitName(), C.red, 45);
    if (S.days <= 0) { S.days = 0; S.mode = "lost"; S.t = 0; Bgm.stop(400); Snd.lose(); }
  }

  /* =====================================================================
     PLAYER
     ===================================================================== */
  const held = api.input.held;
  let bufHit = 0, bufJump = 0, bufServe = 0;      // input buffers (ticks remaining)

  function startAttack(p, idx) {
    p.state = "attack"; p.st = 0; p.atk = idx; p.atkHit = false; p.chain = false;
  }

  function updatePlayer(p) {
    p.st++;
    if (p.invuln > 0) p.invuln--;
    if (p.flash > 0) p.flash--;
    const mx = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    const my = (held.down ? 1 : 0) - (held.up ? 1 : 0);
    const lo = S.camLocked ? S.zone * ZONE_W + 7 : 7;
    const hi = S.camLocked ? (S.zone + 1) * ZONE_W - 7 : WORLD_W - 7;

    switch (p.state) {
      case "idle":
      case "walk": {
        if (mx) p.face = mx;
        p.x = clamp(p.x + mx * TUNE.speedX, lo, hi);
        p.y = clamp(p.y + my * TUNE.speedY, FLOOR_TOP, FLOOR_BOT);
        p.state = (mx || my) ? "walk" : "idle";
        if (mx || my) p.anim++;
        if (bufHit) {
          bufHit = 0;
          // grab if pressed into a grabbable agent
          const g = grabbable(p);
          if (g) { beginGrab(p, g); }
          else startAttack(p, 0);
        } else if (bufJump) {
          bufJump = 0; p.state = "jump"; p.st = 0; p.vz = TUNE.jumpV; p.jumpAtk = false; p.jumpHit = false; p.vx = mx * TUNE.speedX;
        } else if (bufServe) {
          bufServe = 0; p.state = "serve"; p.st = 0; p.serveDone = false;
        } else {
          // walking into an agent also grabs
          const g = mx ? grabbable(p) : null;
          if (g && Math.abs(g.x - p.x) < (p.w + g.w) / 2 - 2) beginGrab(p, g);
        }
        break;
      }
      case "attack": {
        const a = ATK[p.atk];
        const t = p.st;
        if (t > a.startup && t <= a.startup + a.active && !p.atkHit) {
          const box = attackBox(p, a.reach, false);
          let any = false;
          // bins
          S.bins.forEach(function (b) {
            if (b.alive && Math.abs(box.y - b.y) < 14 && box.x + box.w > b.x - 6 && box.x < b.x + 6) { breakBin(b); any = true; }
          });
          S.enemies.forEach(function (e) {
            if (!targetable(e)) return;
            if (boxHits(box, e, 11)) {
              if (guarded(e)) { blockHit(e, p.face); any = true; return; }
              hurtEnemy(e, a.dmg, a.kb * p.face, a.knock, a.knock ? "heavy" : "light"); any = true;
            }
          });
          if (any) { p.atkHit = true; }
          else if (t === a.startup + 1) Snd.whiff();
        }
        if (bufHit && t > a.startup && p.atkHit && p.atk < 2) { p.chain = true; bufHit = 0; }
        if (t >= a.startup + a.active + a.recover) {
          if (p.chain) startAttack(p, p.atk + 1);
          else { p.state = "idle"; p.st = 0; }
        }
        break;
      }
      case "jump": {
        p.z += p.vz; p.vz -= TUNE.gravity;
        p.x = clamp(p.x + p.vx, lo, hi);
        if (bufHit && !p.jumpAtk) { bufHit = 0; p.jumpAtk = true; }
        if (p.jumpAtk && !p.jumpHit && p.z > 3) {
          const box = attackBox(p, JUMPKICK.reach, true);
          S.enemies.forEach(function (e) {
            if (!targetable(e)) return;
            if (boxHits(box, e, 11)) { hurtEnemy(e, JUMPKICK.dmg, JUMPKICK.kb * p.face, true, "heavy"); p.jumpHit = true; }
          });
        }
        if (p.z <= 0) { p.z = 0; p.vz = 0; p.state = "idle"; p.st = 0; }
        break;
      }
      case "serve": {
        if (p.st === TUNE.serveHitAt && !p.serveDone) {
          const e = serveTarget(p);
          if (e) serve(e); else Snd.whiff();
          p.serveDone = true;
        }
        if (p.st >= TUNE.serveTicks) { p.state = "idle"; p.st = 0; }
        break;
      }
      case "hitstun": {
        p.x = clamp(p.x + p.vx, lo, hi); p.vx *= 0.8;
        if (p.st >= TUNE.playerHitstun) { p.state = "idle"; p.st = 0; }
        break;
      }
      case "knockdown": {
        p.z += p.vz; p.vz -= TUNE.gravity; p.x = clamp(p.x + p.vx, lo, hi);
        if (p.z <= 0 && p.vz < 0) { p.z = 0; p.vz = 0; p.vx = 0; p.state = "lie"; p.st = 0; shake(2); }
        break;
      }
      case "lie": {
        if (p.st >= TUNE.playerKnockLie) { p.state = "getup"; p.st = 0; }
        break;
      }
      case "getup": {
        if (p.st >= TUNE.playerGetup) { p.state = "idle"; p.st = 0; p.invuln = TUNE.playerInvuln; }
        break;
      }
      case "grab": {
        const e = p.held;
        if (!e || e.state !== "grabbed") { p.state = "idle"; p.st = 0; p.held = null; break; }
        e.x = p.x + p.face * ((p.w + e.w) / 2 - 3); e.y = p.y; e.face = -p.face;
        if (bufHit) {
          bufHit = 0;
          const back = (p.face > 0 && held.left) || (p.face < 0 && held.right);
          if (back) { throwEnemy(e, -p.face); p.face = -p.face; p.state = "idle"; p.st = 0; p.held = null; }
          else {
            p.grabHits++;
            e.hp -= KNEE.dmg; e.flash = 4; hitstop(TUNE.hitstop); Snd.hit(); S.hitsLanded++; S.combo++; S.comboT = 90;
            popup(e.x, e.y - e.h - 4, "KNEE", C.white, 20);
            if (p.grabHits >= 3 || e.hp <= 0) { throwEnemy(e, p.face); p.state = "idle"; p.st = 0; p.held = null; }
            else { p.st = 0; }
          }
        } else if (p.st >= TUNE.grabBreak) {
          // he wriggles free and shoves you
          e.state = "approach"; e.st = 0; e.cd = 40; p.held = null;
          p.state = "hitstun"; p.st = 0; p.vx = -p.face * 2.2; p.flash = 3;
          popup(p.x, p.y - p.h - 6, "BROKE FREE", C.dim, 35);
        }
        break;
      }
    }
    // nothing may leave Tally hanging: any state that is not itself airborne falls back to the floor
    if (p.state !== "jump" && p.state !== "knockdown") {
      if (p.z > 0) { p.z += p.vz; p.vz -= TUNE.gravity; }
      if (p.z <= 0) { p.z = 0; p.vz = 0; }
    }
  }

  function grabbable(p) {
    let best = null;
    S.enemies.forEach(function (e) {
      if (e.state !== "approach" && e.state !== "idle") return;
      if (e.T.thrower || e.T.noGrab) return;
      if (!nearDepth(p, e, 8)) return;
      if (Math.abs(e.x - p.x) > (p.w + e.w) / 2 + 1) return;
      if ((e.x - p.x) * p.face < 0) return;   // must be in front
      if (!best || Math.abs(e.x - p.x) < Math.abs(best.x - p.x)) best = e;
    });
    return best;
  }
  function beginGrab(p, e) {
    if (e.T.counters) {   // the Investigator has read the manual: he turns the grab into a throw
      popup(e.x, e.y - e.h - 6, "COUNTERED", C.red, 35); e.cd = 40; e.face = p.x > e.x ? 1 : -1;
      playerHit(1, e.face, false); Snd.hit();   // a shove, not a slam: walking into him is easy to do by accident
      return;
    }
    p.state = "grab"; p.st = 0; p.held = e; p.grabHits = 0;
    e.state = "grabbed"; e.st = 0; e.vx = 0; e.z = 0;
    Snd.grab();
  }
  function throwEnemy(e, dir) {
    e.state = "thrown"; e.st = 0; e.vx = THROW.vx * dir; e.vz = THROW.vz; e.face = -dir; e.splashed = {};
    e.hp -= THROW.dmg; e.flash = 4;
    hitstop(TUNE.hitstopHeavy); shake(2); Snd.heavy(); S.hitsLanded++; S.combo++; S.comboT = 90;
    popup(e.x, e.y - e.h - 6, "THROWN", C.amber, 30);
  }

  function targetable(e) {
    return e.state !== "served" && e.state !== "thrown" && e.state !== "grabbed" && e.state !== "lie" && e.state !== "getup" && e.state !== "knockdown";
  }
  function serveTarget(p) {
    let best = null;
    S.enemies.forEach(function (e) {
      if (e.state !== "stagger") return;
      if (!nearDepth(p, e, 12)) return;
      const dx = Math.abs(e.x - p.x);
      if (dx > TUNE.serveRange) return;
      if (!best || dx < Math.abs(best.x - p.x)) best = e;
    });
    return best;
  }
  function serve(e) {
    if (!e.summoned) S.returns++;
    S.comboT = 90;   // serving keeps the flow going
    Snd.serve(); hitstop(4);
    if (e.T.boss && e.servesLeft > 1) {
      e.servesLeft--; e.phase++; e.hp = e.maxhp; e.state = "reboot"; e.st = 0; e.timer = 110; e.bursts = 0;
      popup(e.x, e.y - e.h - 8, "YEAR CLOSED  " + e.servesLeft + " OPEN", C.green, 60);
      return;
    }
    if (!e.T.boss) {   // two kneelers filed inside four seconds: a chain, and the calendar pays for it
      S.chain = S.tick - S.chainT <= 240 && S.chain > 0 ? S.chain + 1 : 1; S.chainT = S.tick;
      if (S.chain > 1) {
        const bonus = units(Math.min(S.chain - 1, 3));
        S.days = Math.min(LV().days, S.days + bonus);
        popup(S.player.x, S.player.y - S.player.h - 8, "CHAIN x" + S.chain + "  +" + bonus + " " + unitName(), C.amber, 60);
      }
    }
    e.state = "served"; e.st = 0; e.face = S.player.face * -1;
    popup(e.x, e.y - e.h - 8, e.T.boss ? "NO FURTHER ACTION" : "FILED", C.green, 55);
    if (e.T.boss) S.returns = Math.max(S.returns, quota(S.level));   // the boss is the finish line, whatever was skipped on the way
    if (S.returns >= quota(S.level)) finishSeason();
  }

  // a Compliance Officer on his feet and facing you holds his clipboard up: punches bounce off.
  // Jump kicks, grabs and throws go over it, and he is open while he swings.
  function guarded(e) { return e.kind === "compliance" && (e.state === "approach" || e.state === "idle"); }
  function blockHit(e, dir) {
    e.flash = 2; e.x += dir * 2; hitstop(2); Snd.whiff();
    popup(e.x, e.y - e.h - 4, "BLOCKED", C.dim, 22);
    if (S.tipGuard === 0) { S.tipGuard = 1; popup(e.x, e.y - e.h - 14, "JUMP KICK OR GRAB", C.cyan, 60); }
  }
  function hurtEnemy(e, dmg, kb, knock, kind) {
    if (e.T.boss) {
      if (e.state === "stagger") { e.stag = Math.max(e.stag, 60); e.flash = 3; hitstop(2); Snd.hit(); popup(e.x, e.y - e.h - 4, "STAY DOWN", C.dim, 22); return; }
      if (e.state !== "vent") { popup(e.x, e.y - e.h - 4, "REJECTED", C.dim, 22); Snd.whiff(); return; }
      e.hp -= dmg; e.flash = 4; S.hitsLanded++; S.combo++; S.comboT = 90; hitstop(TUNE.hitstop); Snd.hit();
      if (e.hp <= 0) { e.state = "stagger"; e.st = 0; e.stag = 240; hitstop(TUNE.hitstopHeavy); Snd.heavy(); shake(2); popup(e.x, e.y - e.h - 8, "BLUE SCREEN", C.cyan, 40); }
      return;
    }
    if (e.state === "stagger") {
      // keep him down, but you don't get closer to serving
      e.stag = TUNE.staggerTicks; e.flash = 3; e.vx = kb * 0.4;
      hitstop(2); Snd.hit(); popup(e.x, e.y - e.h - 4, "STAY DOWN", C.dim, 22);
      return;
    }
    e.hp -= dmg; e.flash = 4; S.hitsLanded++; S.combo++; S.comboT = 90;
    if (e.state === "windup" || e.state === "strike") popup(e.x, e.y - e.h - 4, "INTERRUPT", C.cyan, 22);
    if (e.hp <= 0) { enterStagger(e, kb); hitstop(TUNE.hitstopHeavy); Snd.heavy(); shake(1); return; }
    if (knock) { e.state = "knockdown"; e.st = 0; e.vx = kb; e.vz = 2.2; hitstop(TUNE.hitstopHeavy); shake(1); Snd.heavy(); dropLoot(e); }
    else { e.state = "hitstun"; e.st = 0; e.vx = kb; hitstop(TUNE.hitstop); Snd.hit(); }
  }
  function enterStagger(e, kb) {
    e.state = "stagger"; e.st = 0; e.stag = TUNE.staggerTicks; e.vx = kb * 0.5; e.z = 0; e.vz = 0;
    popup(e.x, e.y - e.h - 8, "DOWN", C.amber, 30);
    dropLoot(e);
  }
  // whatever the Bailiff seized comes back out when he hits the floor
  function dropLoot(e) {
    while (e.loot > 0) {
      e.loot--;
      S.pickups.push({ x: e.x + rnd(-14, 14), y: clamp(e.y + rnd(-6, 6), FLOOR_TOP, FLOOR_BOT), z: 12, vz: 2.2, text: EXCUSES[(Math.random() * EXCUSES.length) | 0], t: 0 });
    }
  }

  /* =====================================================================
     THE ALGORITHM (final boss) and the rooftop weather
     A server rack on a trolley. It cannot be hit until it overheats after three
     bursts of notices; empty its bar in that window and it blue-screens, kneeling
     in the game's terms. Serve it once per open tax year. Each reboot is faster.
     ===================================================================== */
  function bossSpeed(e) { return 1 + e.phase * 0.25; }
  // back to the reboot bar, keeping the years already closed; a crashed rack comes back up on part of its bar, as when its blue screen times out
  function rebootBoss(e) {
    if (e.hp <= 0) e.hp = Math.round(e.maxhp * TUNE.staggerRecover);
    e.state = "reboot"; e.st = 0; e.timer = 110; e.bursts = 0;
  }
  function callHelpers(e) {
    const live = S.enemies.filter(function (o) { return !o.T.boss && o.state !== "served"; }).length;
    if (live >= 2) return;
    const kinds = e.phase >= 2 ? ["compliance", "bailiff"] : ["compliance", "compliance"];
    kinds.slice(0, 2 - live).forEach(function (k, i) {
      const h = mkEnemy(k, i === 0 ? S.camX - 14 : S.camX + W + 14, rnd(FLOOR_TOP + 6, FLOOR_BOT - 6));
      h.side = i === 0 ? -1 : 1; h.summoned = true;   // called by the rack: serving them does not count toward the quota
      S.enemies.push(h);
    });
    popup(e.x, e.y - e.h - 16, "ESCALATING", C.amber, 30);
  }
  function updateBoss(e) {
    const p = S.player; e.st++;
    if (e.flash > 0) e.flash--;
    e.face = p.x < e.x ? -1 : 1;
    switch (e.state) {
      case "arrive": {   // wheeled on, screen booting
        if (--e.timer <= 0) { e.state = "scan"; e.st = 0; e.timer = 90; popup(e.x, e.y - e.h - 8, "CONNECT ONLINE", C.cyan, 45); }
        break;
      }
      case "scan": {
        if (--e.timer <= 0) {
          e.bursts++; e.timer = Math.round(110 / bossSpeed(e));
          const dir = p.x < e.x ? -1 : 1, vx = dir * (2.4 + 0.3 * e.phase);
          for (let i = 0; i < 3; i++) S.projectiles.push({ x: e.x + dir * 22, y: clamp(p.y + rnd(-8, 8), FLOOR_TOP, FLOOR_BOT), z: 26, vx: vx, life: 150, w: 8, dmg: 1, kind: "notice", delay: i * 9 });
          Snd.paper(); popup(e.x, e.y - e.h - 8, "DISCREPANCY", C.red, 30);
          if (e.bursts >= 3) { e.state = "vent"; e.st = 0; e.timer = Math.round(300 / bossSpeed(e)); e.bursts = 0; popup(e.x, e.y - e.h - 8, "OVERHEATING", C.amber, 45); Snd.heavy(); shake(1); }
        }
        if (e.st === 40) callHelpers(e);   // once per scan phase, so the rack itself is what you have to get through
        break;
      }
      case "vent": {   // the only time hits land
        if (--e.timer <= 0) { e.state = "scan"; e.st = 0; e.timer = 60; popup(e.x, e.y - e.h - 8, "COOLED", C.dim, 30); }
        break;
      }
      case "stagger": {   // blue screen: serve it now
        if (--e.stag <= 0) { e.hp = Math.round(e.maxhp * TUNE.staggerRecover); e.state = "reboot"; e.st = 0; e.timer = 90; popup(e.x, e.y - e.h - 8, "RECALCULATING", C.dim, 40); }
        break;
      }
      case "reboot": {
        if (--e.timer <= 0) { e.state = "scan"; e.st = 0; e.timer = 60; }
        break;
      }
      case "served": break;
      default: rebootBoss(e); break;   // an agent's state (approach, hitstun) would leave the rack deaf to every hit for good
    }
  }

  // wind: a gust every ten seconds or so shoves everyone down-screen toward the parapet for a second and a half.
  // Get pinned against it and you go over for an hour. Snow streaks tell you it is coming.
  function updateWind() {
    if (S.gust > 0) {
      S.gust--;
      const push = 0.32;
      const p = S.player;
      if (p.state !== "lie" && p.state !== "getup" && p.state !== "knockdown") p.y = Math.min(FLOOR_BOT, p.y + push);
      S.enemies.forEach(function (e) { if (!e.T.boss && e.state !== "served" && e.state !== "lie" && e.state !== "knockdown") e.y = Math.min(FLOOR_BOT, e.y + push); });
      if (S.edgeT >= 0) {
        if (p.y >= FLOOR_BOT - 0.5) { if (++S.edgeT > 24 && p.state !== "knockdown" && p.state !== "lie") { popup(p.x, p.y - p.h - 16, "OVER THE PARAPET", C.red, 50); playerHit(2, p.face, true); S.edgeT = -150; } }
        else S.edgeT = 0;
      } else S.edgeT++;
    } else if (--S.windT <= 0) { S.gust = 90; S.windT = 540 + ((Math.random() * 300) | 0); Snd.whiff(); }
  }
  const SNOW = [];
  function updateSnow() {
    if (SNOW.length === 0) for (let i = 0; i < 70; i++) SNOW.push({ x: Math.random() * W, y: Math.random() * H, v: 0.4 + Math.random() * 0.8, w: Math.random() * 6.28 });
    const gust = S.gust > 0 && S.gust < 80;
    SNOW.forEach(function (f) {
      f.w += 0.05; f.y += gust ? f.v * 3 : f.v; f.x += gust ? 3.2 : Math.sin(f.w) * 0.3;
      if (f.y > H) { f.y = -2; f.x = Math.random() * W; }
      if (f.x > W + 2) f.x = -2;
    });
  }
  function drawSnow() {
    const gust = S.gust > 0 && S.gust < 80;
    ctx.fillStyle = "rgba(236,242,250,0.85)";
    SNOW.forEach(function (f, i) {
      const x = Math.round(f.x), y = Math.round(f.y);
      if (gust) { ctx.fillRect(x, y, 3, 1); ctx.fillRect(x - 3, y - 1, 3, 1); }
      else ctx.fillRect(x, y, i % 3 === 0 ? 2 : 1, 1);
    });
  }

  /* =====================================================================
     ENEMIES
     ===================================================================== */
  function attackersActive() {
    let n = 0; S.enemies.forEach(function (e) { if (e.state === "windup" || e.state === "strike") n++; }); return n;
  }

  function updateEnemy(e, idx) {
    if (e.T.boss) { updateBoss(e); return; }
    const p = S.player;
    e.st++;
    if (e.flash > 0) e.flash--;
    if (e.cd > 0) e.cd--;
    const T = e.T;

    switch (e.state) {
      case "approach":
      case "idle": {
        e.face = p.x > e.x ? 1 : -1;
        e.thinkT++;
        if (e.thinkT > 100) {
          e.thinkT = 0; e.yoff = rnd(-7, 7);
          // drift toward the emptier side of the player
          let l = 0, r = 0;
          S.enemies.forEach(function (o) { if (o !== e && o.state !== "served") { if (o.x < p.x) l++; else r++; } });
          if (Math.random() < 0.5) e.side = l < r ? -1 : 1;
        }
        const tx = p.x + e.side * T.range;
        const ty = clamp(p.y + e.yoff, FLOOR_TOP, FLOOR_BOT);
        const dx = tx - e.x, dy = ty - e.y;
        const dist = Math.hypot(dx, dy);
        let moving = false;
        if (dist > 3) {
          const sp = T.speed * (dist < 12 ? 0.6 : 1);
          e.x += (dx / dist) * sp; e.y += (dy / dist) * sp * 0.75; moving = true; e.anim++;
        }
        e.state = moving ? "approach" : "idle";
        if (T.steals) {
          S.pickups = S.pickups.filter(function (k) {
            if (k.z > 0 || Math.abs(k.x - e.x) > 10 || Math.abs(k.y - e.y) > 12) return true;
            e.loot = (e.loot || 0) + 1; popup(e.x, e.y - e.h - 8, "SEIZED", C.red, 40); Snd.hit();
            return false;
          });
        }
        if (T.thrower) {
          if ((e.cd <= 0 || S.lull > TUNE.lull) && Math.abs(p.y - e.y) < 9 && Math.abs(p.x - e.x) > 50) { e.state = "windup"; e.st = 0; }
        } else if (dist <= 6 && (e.cd <= 0 || S.lull > TUNE.lull) && Math.abs(p.y - e.y) < 9 && attackersActive() < attackLimit() && p.state !== "lie" && p.state !== "getup") {
          e.state = "windup"; e.st = 0;
        }
        break;
      }
      case "windup": {
        S.lull = 0;
        e.face = p.x > e.x ? 1 : -1;
        if (e.st >= T.windup) { e.state = "strike"; e.st = 0; e.hitDone = false; }
        break;
      }
      case "strike": {
        if (T.thrower) {
          if (!e.hitDone) {
            e.hitDone = true;
            S.projectiles.push({ x: e.x + e.face * 6, y: e.y, z: 14, vx: e.face * (T.projSpeed || 2.3), life: 120, w: 8, dmg: T.dmgDays, kind: T.proj || "paper" });
          }
        } else if (!e.hitDone) {
          const box = attackBox(e, T.reach, false);
          if (p.invuln <= 0 && p.state !== "lie" && p.state !== "getup" && p.state !== "knockdown" && boxHits(box, p, 11)) {
            e.hitDone = true;
            playerHit(T.dmgDays, e.face, T.knock);
          }
        }
        if (e.st >= T.strike) { e.state = "recover"; e.st = 0; }
        break;
      }
      case "recover": {
        if (e.st >= T.recover) { e.state = "approach"; e.st = 0; e.cd = rnd(T.cd[0], T.cd[1]); }
        break;
      }
      case "hitstun": {
        e.x += e.vx; e.vx *= 0.78;
        if (e.st >= 14) { e.state = "approach"; e.st = 0; e.cd = Math.max(e.cd, 25); }
        break;
      }
      case "knockdown": {
        e.z += e.vz; e.vz -= TUNE.gravity; e.x += e.vx; e.vx *= 0.96;
        if (e.z <= 0 && e.vz < 0) { e.z = 0; e.vz = 0; e.vx = 0; e.state = "lie"; e.st = 0; Snd.down(); }
        break;
      }
      case "thrown": {
        e.z += e.vz; e.vz -= TUNE.gravity; e.x += e.vx;
        // bowl over anyone in the way
        S.enemies.forEach(function (o) {
          if (o === e || o.state === "served" || o.state === "lie" || o.state === "knockdown" || o.state === "thrown" || o.state === "stagger") return;
          if (o.T.boss || e.splashed[o.kind + S.enemies.indexOf(o)]) return;
          if (Math.abs(o.x - e.x) < 12 && Math.abs(o.y - e.y) < 12) {
            e.splashed[o.kind + S.enemies.indexOf(o)] = true;
            o.hp -= THROW.splash; o.flash = 4;
            if (o.hp <= 0) enterStagger(o, e.vx * 0.5);
            else { o.state = "knockdown"; o.st = 0; o.vx = e.vx * 0.6; o.vz = 2; }
            hitstop(3); Snd.hit(); S.combo++; S.comboT = 90;
            popup(o.x, o.y - o.h - 4, "BOWLED", C.cyan, 25);
          }
        });
        if (e.z <= 0 && e.vz < 0) {
          e.z = 0; e.vz = 0; e.vx = 0; shake(2); Snd.down();
          if (e.hp <= 0) enterStagger(e, 0); else { e.state = "lie"; e.st = 0; }
        }
        break;
      }
      case "lie": {
        if (e.st >= 46) {
          if (e.hp <= 0) enterStagger(e, 0);
          else { e.state = "getup"; e.st = 0; }
        }
        break;
      }
      case "getup": {
        if (e.st >= 16) { e.state = "approach"; e.st = 0; e.cd = rnd(30, 60); e.side = Math.random() < 0.5 ? -1 : 1; }
        break;
      }
      case "stagger": {
        e.x += e.vx; e.vx *= 0.8;
        e.stag--;
        if (e.stag <= 0) {
          e.hp = Math.max(1, Math.ceil(e.maxhp * TUNE.staggerRecover));
          e.state = "getup"; e.st = 0;
          popup(e.x, e.y - e.h - 6, "BACK UP", C.dim, 30);
        }
        break;
      }
      case "grabbed": break;
      case "served": break;
    }

    // keep to the floor, and off each other; anyone airborne or down stays on screen so he can be served
    const onScreenOnly = e.state === "thrown" || e.state === "knockdown" || e.state === "lie" || e.state === "stagger" || e.state === "getup";
    e.x = onScreenOnly ? clamp(e.x, S.camX + 10, S.camX + W - 10) : clamp(e.x, S.camX - 30, S.camX + W + 30);
    e.y = clamp(e.y, FLOOR_TOP, FLOOR_BOT);
    if (e.state === "approach" || e.state === "idle") {
      S.enemies.forEach(function (o) {
        if (o === e || o.state === "served" || o.state === "grabbed") return;
        const dx = e.x - o.x, dy = e.y - o.y;
        if (Math.abs(dx) < 12 && Math.abs(dy) < 8) { e.x += dx >= 0 ? 0.5 : -0.5; e.y += dy >= 0 ? 0.3 : -0.3; }
      });
    }
  }

  function playerHit(days, dir, knock) {
    const p = S.player;
    if (p.state === "grab" && p.held) { p.held.state = "approach"; p.held.st = 0; p.held = null; }
    p.flash = 4; S.combo = 0;
    if (p.z > 0) knock = true;   // hit out of the air: he comes down and lands flat rather than hanging in hitstun
    if (knock) { p.state = "knockdown"; p.st = 0; p.vx = dir * 2.6; p.vz = p.z > 0 ? Math.min(p.vz, 1.2) : 2.4; shake(3); Snd.heavy(); }   // grounded: the usual hop; airborne: keep falling
    else { p.state = "hitstun"; p.st = 0; p.vx = dir * 2.0; Snd.hurt(); }
    hitstop(TUNE.hitstop);
    loseDays(days);
  }

  /* =====================================================================
     BINS, PICKUPS, PROJECTILES
     ===================================================================== */
  function breakBin(b) {
    b.alive = false; shake(1); Snd.bin();
    S.pickups.push({ x: b.x + rnd(-6, 6), y: b.y, z: 10, vz: 1.6, text: EXCUSES[(Math.random() * EXCUSES.length) | 0], t: 0 });
  }
  function updatePickups() {
    const p = S.player;
    S.pickups = S.pickups.filter(function (k) {
      k.t++;
      if (k.z > 0 || k.vz > 0) { k.z += k.vz; k.vz -= 0.15; if (k.z < 0) { k.z = 0; k.vz = 0; } }
      if (k.z === 0 && Math.abs(p.x - k.x) < 10 && Math.abs(p.y - k.y) < 10 && p.state !== "lie") {
        const gain = units(TUNE.excuseDays);
        S.days = Math.min(LV().days, S.days + gain);
        popup(p.x, p.y - p.h - 8, k.text + " +" + gain + " " + unitName(), C.green, 70);
        Snd.pickup();
        return false;
      }
      return k.t < 900;
    });
  }
  function updateProjectiles() {
    const p = S.player;
    S.projectiles = S.projectiles.filter(function (q) {
      if (q.delay > 0) { q.delay--; return true; }
      q.x += q.vx; q.life--;
      q.z = 14 + Math.sin(q.life * 0.3) * 1.5;
      if (p.invuln <= 0 && p.state !== "lie" && p.state !== "getup" && p.state !== "knockdown" && p.z < 20 &&
          Math.abs(q.x - p.x) < 8 && Math.abs(q.y - p.y) < 9) {
        playerHit(q.dmg || TYPES.notice.dmgDays, q.vx > 0 ? 1 : -1, false); Snd.paper();
        popup(p.x, p.y - p.h - 14, q.kind === "box" ? "BOX FILE" : q.kind === "notice" ? "DISCREPANCY" : "PAPERWORK", C.dim, 30);
        return false;
      }
      return q.life > 0 && q.x > S.camX - 20 && q.x < S.camX + W + 20;
    });
  }

  /* =====================================================================
     WAVES AND CAMERA
     ===================================================================== */
  function updateWave() {
    const p = S.player;
    if (S.camLocked) {
      // the camera pans inside the stretch with the player
      const camMin = S.zone * ZONE_W, camMax = camMin + ZONE_W - W;
      S.camX += (clamp(p.x - W / 2, camMin, camMax) - S.camX) * 0.12;
      // spawn queue
      S.waveT++;
      S.waveQueue = S.waveQueue.filter(function (q) {
        if (S.waveT >= q.t) {
          const x = q.side > 0 ? S.camX + W + 14 : S.camX - 14;
          const e = mkEnemy(q.type, x, rnd(FLOOR_TOP + 6, FLOOR_BOT - 6));
          e.side = q.side;
          if (e.T.boss) { e.x = S.zone * ZONE_W + 262; e.y = 188; e.state = "arrive"; e.st = 0; e.timer = 120; e.bursts = 0; e.phase = 0; e.servesLeft = e.T.serves; e.face = -1; }
          S.enemies.push(e);
          return false;
        }
        return true;
      });
      const live = S.enemies.filter(function (e) { return e.state !== "served"; }).length;
      if (S.waveQueue.length === 0 && live === 0 && S.waveSpawned) {
        S.waveSpawned = false;
        if (S.zone < ZONES - 1) { S.camLocked = false; Snd.go(); }
      }
    } else {
      // camera follows until the next zone's edge, then locks and spawns
      const target = clamp(p.x - 110, S.zone * ZONE_W, (S.zone + 1) * ZONE_W);
      S.camX += (target - S.camX) * 0.12;
      if (S.camX > (S.zone + 1) * ZONE_W - 0.5) {
        S.camX = (S.zone + 1) * ZONE_W; S.zone++; S.camLocked = true;
        // served agents from the last street stay behind
        S.enemies = S.enemies.filter(function (e) { return e.state !== "served"; });
        queueWave(S.zone);
        syncPanel();
      }
    }
  }

  /* =====================================================================
     UPDATE
     ===================================================================== */
  function update() {
    S.tick++; S.t++;
    if (S.signOut) S.signT++;
    if (S.mode !== "play") {
      // nothing in the world moves off the pitch, but a shake and the popups still die away
      if (S.shake > 0) S.shake = Math.max(0, S.shake - 0.25);
      S.popups = S.popups.filter(function (q) { q.t--; q.y += q.vy; return q.t > 0; });
      if (S.mode === "story") updateStory();
      else if (S.mode === "card") updateCard();
      else if (S.mode === "cleared" || S.mode === "won") updateCelebrate();
      else if (S.mode === "final") updateFinal();
      updatePapers();
      return;
    }

    S.popups = S.popups.filter(function (q) { q.t--; q.y += q.vy; return q.t > 0; });
    if (S.comboT > 0) { S.comboT--; if (S.comboT === 0) S.combo = 0; }
    if (S.combo === 0) S.streakNext = 8;
    else if (S.combo >= S.streakNext) {   // every eighth hit of a streak hands back a day
      S.streakNext += 8;
      const gain = units(1);
      S.days = Math.min(LV().days, S.days + gain);
      popup(S.player.x, S.player.y - S.player.h - 8, S.combo + " HIT STREAK  +" + gain + " " + unitName(), C.cyan, 60);
      Snd.pickup(); shake(1);
    }
    if (S.shake > 0) S.shake = Math.max(0, S.shake - 0.25);

    if (S.freeze > 0) { S.freeze--; return; }
    S.lull++;
    if (S.tip === 0 && S.hitsLanded >= 3) S.tip = 1;
    else if (S.tip === 1 && (S.returns >= 1 || S.level > 0)) S.tip = 2;

    // calendar
    S.dayAcc++;
    if (LV().dark) {
      if (S.lightOff > 0) S.lightOff--;
      else if (--S.lightT <= 0) { S.lightOff = 120; S.lightT = 480 + ((Math.random() * 360) | 0); Snd.hit(); }
    }
    if (LV().wind) updateWind();
    if (S.dayAcc >= LV().dayTicks) { S.dayAcc = 0; S.days -= 1; if (S.days <= 0) { S.days = 0; S.mode = "lost"; S.t = 0; Bgm.stop(400); Snd.lose(); return; } }

    if (bufHit > 0) bufHit--; if (bufJump > 0) bufJump--; if (bufServe > 0) bufServe--;

    updatePlayer(S.player);
    if (S.mode !== "play") return;
    for (let i = 0; i < S.enemies.length; i++) updateEnemy(S.enemies[i], i);
    if (LV().snow) updateSnow();
    updateProjectiles();
    updatePickups();
    updateWave();
    S.bins.forEach(function (b) { if (b.wob > 0) b.wob--; });
  }

  /* =====================================================================
     DRAW
     ===================================================================== */
  function sx(x) { return Math.round(x - S.camX); }

  /* ---------- the street: two prerendered layers plus live neon and lamps ---------- */
  // three prerendered layers: far skyline at 0.45x, building fronts at MID_F, kerbside furniture and interiors at 1x.
  // Because the mid layer moves slower than the floor, each stretch owns MID_ZONE px of facade (one full screen of
  // street at ZONE_W 400) and the camera's 80 px pan inside the stretch reveals the next building's first 64 px.
  const MID_F = 0.8, MID_ZONE = Math.round(ZONE_W * MID_F);
  let farLayer = null, midLayer = null, frontLayer = null;
  function resetLayers() {
    farLayer = midLayer = frontLayer = null;
    [NEON, BLINK_FAR, BLINK_NEAR, LAMPS, FAIRY, STRIPS, BACKSIGN, HELI].forEach(function (a) { a.length = 0; });
  }
  const NEON = [], BLINK_FAR = [], BLINK_NEAR = [], LAMPS = [], FAIRY = [], STRIPS = [], BACKSIGN = [], HELI = [];
  let seed = 20260131;
  function r() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  function mkLayer(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  const SKY = ["#070A14", "#080C18", "#0A0F1E", "#0C1224", "#0E152A", "#111A30", "#131D35", "#151F3A"];
  const B = {
    stone: "#39404F", stoneDark: "#313847", stoneLight: "#4A5266", stoneDeep: "#2B3140", frame: "#0F141E", ledge: "#1E2330",
    warm: "#E8B24A", warmHi: "#F4D6A0", cool: "#6C8FBF", dark: "#1A2030", darker: "#111826",
    glass: "#7FB3D8", glassHi: "#A8D4EE", glassLo: "#243040",
    brick: "#4A3634", mortar: "#3E2C2B", sill: "#5A4442", slate: "#262B36", slateHi: "#31374A", chimney: "#3B2A29",
    office: "#1A2130", officeHi: "#2B3446", pane: "#4E6E96", lobby: "#2E4460",
    shutter: "#4C525E", shutterLine: "#3A3F49", alley: "#070A10", ironwork: "#2A3040",
    red: "#B8231E", redDark: "#7A1512", cream: "#F2EEE0", gold: "#D8A93C", metal: "#8A93AB", green: "#2F5A3A",
    neonBoard: "#0B1512", neonFrame: "#2A3A34"
  };

  function fillCircle(g, cx, cy, rad, col) {
    g.fillStyle = col;
    for (let dy = -rad; dy <= rad; dy++) { const hw = Math.floor(Math.sqrt(rad * rad - dy * dy)); g.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1); }
  }

  function buildFar() {
    const fw = Math.ceil(WORLD_W * 0.45) + W + 64;
    farLayer = mkLayer(fw, FLOOR_TOP);
    const g = farLayer.getContext("2d");
    const band = FLOOR_TOP / SKY.length;
    SKY.forEach(function (c, i) { g.fillStyle = c; g.fillRect(0, Math.floor(i * band), fw, Math.ceil(band) + 1); });
    if (LV().theme === "basement") { g.fillStyle = "#07080B"; g.fillRect(0, 0, fw, FLOOR_TOP); return; }   // no sky underground
    for (let i = 0; i < 90; i++) { g.fillStyle = i % 6 === 0 ? "#D9E2F5" : "#6B7590"; g.fillRect((r() * fw) | 0, (r() * 80) | 0, 1, 1); }
    // moon, a crescent
    fillCircle(g, 118, 30, 8, "#E8E4D0"); fillCircle(g, 122, 28, 7, SKY[1]);
    // skyline silhouettes
    let x = -10;
    while (x < fw) {
      const t = r(), bw = 18 + ((r() * 40) | 0), bh = 26 + ((r() * 66) | 0), top = FLOOR_TOP - bh;
      g.fillStyle = "#131827";
      if (t < 0.12) {                                     // church tower and spire
        g.fillRect(x, FLOOR_TOP - 44, 12, 44);
        for (let i = 0; i < 16; i++) g.fillRect(x + Math.floor(i * 6 / 16), FLOOR_TOP - 44 - 16 + i, 12 - 2 * Math.floor(i * 6 / 16), 1);
        g.fillStyle = "#3E4A66"; g.fillRect(x + 5, FLOOR_TOP - 36, 2, 3);
        x += 22;
      } else if (t < 0.22) {                              // tower crane
        g.fillStyle = "#1A2033"; g.fillRect(x + 8, FLOOR_TOP - 92, 2, 92); g.fillRect(x - 6, FLOOR_TOP - 92, 44, 2); g.fillRect(x + 30, FLOOR_TOP - 90, 1, 10);
        BLINK_FAR.push({ x: x + 9, y: FLOOR_TOP - 94 });
        x += 46;
      } else {                                            // block of flats or offices
        g.fillRect(x, top, bw, bh);
        g.fillStyle = "#3E4A66";
        for (let wy = top + 4; wy < FLOOR_TOP - 6; wy += 6) for (let wx = x + 3; wx < x + bw - 3; wx += 5) if (r() < 0.22) g.fillRect(wx, wy, 2, 2);
        if (bh > 70 && r() < 0.6) BLINK_FAR.push({ x: x + (bw >> 1), y: top - 2 });
        x += bw + ((r() * 8) | 0);
      }
    }
    // low haze at the horizon
    g.fillStyle = "rgba(20,26,44,0.55)"; g.fillRect(0, FLOOR_TOP - 12, fw, 12);
  }

  function drawWindow(g, wx, wy, w, h, lit, warmish) {
    g.fillStyle = lit ? (warmish ? B.warm : B.cool) : B.dark; g.fillRect(wx, wy, w, h);
    if (lit && warmish && r() < 0.5) { g.fillStyle = B.warmHi; g.fillRect(wx, wy, w, 2); }
    g.fillStyle = B.frame; g.fillRect(wx + (w >> 1), wy, 1, h); g.fillRect(wx, wy + (h >> 1), w, 1);
  }

  function drawHMRC(g, x, w) {
    const top = 36, bot = FLOOR_TOP, gf = bot - 30;
    g.fillStyle = B.stone; g.fillRect(x, top, w, bot - top);
    g.fillStyle = B.stoneDark; for (let y = top + 8; y < gf; y += 8) g.fillRect(x, y, w, 1);
    // parapet, cornice, roof clutter
    g.fillStyle = B.stoneLight; g.fillRect(x - 2, top, w + 4, 3); g.fillStyle = B.ledge; g.fillRect(x - 2, top + 3, w + 4, 1);
    g.fillStyle = "#232A38"; g.fillRect(x + 10, top - 5, 16, 5); g.fillRect(x + w - 30, top - 4, 12, 4);
    g.fillStyle = B.metal; g.fillRect(x + w - 14, top - 16, 1, 16); g.fillRect(x + w - 17, top - 12, 7, 1);
    BLINK_NEAR.push({ x: x + w - 14, y: top - 17 });
    // flagpole
    g.fillStyle = B.metal; g.fillRect(x + 6, top - 22, 1, 22); g.fillStyle = "#1F2A44"; g.fillRect(x + 7, top - 21, 9, 5);
    // pilasters and two rows of tall windows
    g.fillStyle = "#454D60"; for (let px = x + 4; px < x + w - 2; px += 24) g.fillRect(px, top + 4, 3, gf - top - 4);
    for (let row = 0; row < 2; row++) {
      const wy = top + 10 + row * 22;
      for (let px = x + 4; px < x + w - 24; px += 24) {
        drawWindow(g, px + 9, wy, 10, 14, r() < 0.6, r() < 0.35);
        g.fillStyle = B.stoneLight; g.fillRect(px + 8, wy + 14, 12, 1);
        g.fillStyle = B.stoneDark; g.fillRect(px + 8, wy - 2, 12, 1);
      }
    }
    // sign band with the neon backing board
    const sw = 68, sx0 = x + (w >> 1) - (sw >> 1);
    g.fillStyle = B.stoneDeep; g.fillRect(x + 7, 88, w - 14, 30);
    g.fillStyle = B.neonBoard; g.fillRect(sx0, 91, sw, 25);
    g.fillStyle = B.neonFrame; g.fillRect(sx0, 91, sw, 1); g.fillRect(sx0, 115, sw, 1); g.fillRect(sx0, 91, 1, 25); g.fillRect(sx0 + sw - 1, 91, 1, 25);
    g.fillStyle = "#3A4A44"; g.fillRect(sx0 + 4, 116, 2, 3); g.fillRect(sx0 + sw - 6, 116, 2, 3);   // brackets
    NEON.push({ x: x + w / 2, y: 97, text: "HMRC", sc: 2, phase: r() * 6 });
    // small brass plaque and CCTV
    g.fillStyle = B.gold; g.fillRect(x + 12, 100, 8, 6); g.fillStyle = "#6B4E14"; g.fillRect(x + 13, 102, 6, 1); g.fillRect(x + 13, 104, 4, 1);
    g.fillStyle = "#0F141E"; g.fillRect(x + w - 12, 92, 5, 3); g.fillRect(x + w - 9, 95, 1, 3); g.fillStyle = "#FF3B3B"; g.fillRect(x + w - 11, 93, 1, 1);
    // ground storey: string course, lit lobby, steps, barriers
    g.fillStyle = B.stoneDeep; g.fillRect(x, gf, w, 30);
    g.fillStyle = B.stoneLight; g.fillRect(x - 2, gf, w + 4, 2);
    const ex = x + (w >> 1) - 16;
    g.fillStyle = B.ledge; g.fillRect(ex - 7, gf + 2, 46, 3);                    // canopy
    g.fillStyle = B.frame; g.fillRect(ex - 2, gf + 5, 36, 25);
    g.fillStyle = B.glass; g.fillRect(ex, gf + 7, 32, 23);
    g.fillStyle = B.glassHi; g.fillRect(ex + 1, gf + 8, 30, 4);
    g.fillStyle = B.glassLo; g.fillRect(ex + 2, gf + 18, 12, 12); g.fillRect(ex + 18, gf + 18, 12, 12);   // lower panels
    g.fillStyle = B.frame; g.fillRect(ex + 15, gf + 7, 2, 23); g.fillRect(ex, gf + 17, 32, 1);
    g.fillStyle = "#D8E8F4"; g.fillRect(ex + 12, gf + 20, 2, 1); g.fillRect(ex + 18, gf + 20, 2, 1);      // door handles
    // side windows with blinds
    [x + 10, x + w - 26].forEach(function (wx) {
      g.fillStyle = B.frame; g.fillRect(wx - 1, gf + 7, 18, 16);
      g.fillStyle = "#3C4E68"; g.fillRect(wx, gf + 8, 16, 14);
      g.fillStyle = "#2A3648"; for (let y = gf + 9; y < gf + 22; y += 2) g.fillRect(wx, y, 16, 1);
    });
    // steps
    g.fillStyle = B.stoneLight; g.fillRect(ex - 6, bot - 2, 44, 2); g.fillStyle = B.stone; g.fillRect(ex - 3, bot - 4, 38, 2);
    // queue barrier posts
    g.fillStyle = B.metal; [ex - 14, ex + 44].forEach(function (bx) { g.fillRect(bx, bot - 12, 1, 12); g.fillStyle = "#3A4A44"; g.fillRect(bx, bot - 12, 2, 2); g.fillStyle = B.metal; });
  }

  function drawShop(g, x, w, o) {
    const top = 62, bot = FLOOR_TOP, gf = bot - 26;
    g.fillStyle = B.slate; g.fillRect(x, top, w, 6); g.fillStyle = B.slateHi; g.fillRect(x, top, w, 1);
    g.fillStyle = B.chimney; g.fillRect(x + w - 11, top - 8, 6, 9); g.fillStyle = "#2A1F1E"; g.fillRect(x + w - 12, top - 9, 8, 2);
    g.fillStyle = B.brick; g.fillRect(x, top + 6, w, gf - 10 - (top + 6));
    g.fillStyle = B.mortar;
    for (let y = top + 6, k = 0; y < gf - 10; y += 4, k++) { g.fillRect(x, y, w, 1); for (let bx = x + (k % 2 ? 3 : 7); bx < x + w; bx += 8) g.fillRect(bx, y, 1, 4); }
    for (let fl = 0; fl < 2; fl++) {
      const wy = top + 12 + fl * 21;
      [x + 8, x + w - 16].forEach(function (wx) {
        const lit = r() < 0.45;
        drawWindow(g, wx, wy, 8, 10, lit, true);
        if (lit && r() < 0.5) { g.fillStyle = "#8A2F2F"; g.fillRect(wx, wy, 2, 10); g.fillRect(wx + 6, wy, 2, 10); }   // curtains
        g.fillStyle = B.sill; g.fillRect(wx - 1, wy + 10, 10, 1);
      });
    }
    // fascia and sign
    g.fillStyle = o.colour; g.fillRect(x, gf - 10, w, 10);
    g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(x, gf - 10, w, 1);
    g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(x, gf - 1, w, 1);
    drawTextC(g, o.sign, x + w / 2, gf - 8, B.cream, 1);
    if (o.awning) { g.fillStyle = o.colour; g.fillRect(x + 1, gf, w - 2, 4); g.fillStyle = B.cream; for (let ax = x + 1; ax < x + w - 1; ax += 6) g.fillRect(ax, gf, 3, 4); }
    // ground floor
    g.fillStyle = B.frame; g.fillRect(x, gf, w, 26);
    if (o.lit) {
      g.fillStyle = "#FFB84A"; g.fillRect(x + 3, gf + 4, w - 6, 22);
      g.fillStyle = "#FFD98A"; g.fillRect(x + 3, gf + 4, w - 6, 3);
      const cols = ["#C0392B", "#2F6E4A", "#F2EEE0", "#2F5A8A", "#8A4A1E"];
      for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(x + 6 + i * 5, gf + 12 + ((i * 7) % 5), 3, 4); }
      g.fillStyle = "#3A2A1A"; g.fillRect(x + w - 13, gf + 8, 8, 18); g.fillStyle = "#FFB84A"; g.fillRect(x + w - 11, gf + 10, 4, 6);   // door
      g.fillStyle = "rgba(255,184,74,0.10)"; g.fillRect(x - 6, gf, w + 12, 26);
    } else {
      g.fillStyle = B.shutter; g.fillRect(x + 3, gf + 5, w - 6, 21);
      g.fillStyle = B.shutterLine; for (let y = gf + 7; y < bot; y += 3) g.fillRect(x + 3, y, w - 6, 1);
      if (r() < 0.5) { g.fillStyle = o.tag || "#C94FA8"; g.fillRect(x + 8, gf + 12, 6, 2); g.fillRect(x + 12, gf + 14, 5, 2); g.fillRect(x + 15, gf + 11, 3, 2); }
    }
  }

  function drawOffice(g, x, w) {
    const top = 40, bot = FLOOR_TOP;
    g.fillStyle = B.office; g.fillRect(x, top, w, bot - top);
    g.fillStyle = B.officeHi; g.fillRect(x, top, w, 2);
    for (let y = top + 5; y < bot - 22; y += 8) {
      const floorLit = r() < 0.3;
      for (let px = x + 2; px < x + w - 4; px += 7) { g.fillStyle = floorLit ? (r() < 0.85 ? B.pane : B.office) : (r() < 0.07 ? B.pane : B.darker); g.fillRect(px, y, 6, 6); }
    }
    g.fillStyle = B.frame; g.fillRect(x, bot - 22, w, 22);
    g.fillStyle = B.lobby; g.fillRect(x + 4, bot - 20, w - 8, 18);
    g.fillStyle = "#4A6A90"; g.fillRect(x + 4, bot - 20, w - 8, 2);
    g.fillStyle = B.frame; g.fillRect(x + (w >> 1) - 1, bot - 20, 2, 18);
    g.fillStyle = "#232A38"; g.fillRect(x + 6, top - 6, 14, 6);
    g.fillStyle = B.metal; g.fillRect(x + w - 8, top - 14, 1, 14);
    BLINK_NEAR.push({ x: x + w - 8, y: top - 15 });
  }

  function drawAlley(g, x, w) {
    g.fillStyle = B.alley; g.fillRect(x, 58, w, FLOOR_TOP - 58);
    g.fillStyle = B.ironwork; g.fillRect(x + 3, 70, 1, 62); for (let y = 74; y < 132; y += 12) g.fillRect(x + 1, y, w - 2, 1);
    g.fillStyle = "#1C2A22"; g.fillRect(x + 1, FLOOR_TOP - 10, w - 2, 10);
  }

  function drawPhoneBox(g, x) {
    const b = FLOOR_TOP - 1;
    g.fillStyle = B.redDark; g.fillRect(x - 1, b - 25, 12, 2);
    g.fillStyle = B.red; g.fillRect(x, b - 23, 10, 23);
    g.fillStyle = "#F4D6A0"; for (let k = 0; k < 3; k++) g.fillRect(x + 2, b - 20 + k * 5, 6, 4);
    g.fillStyle = B.red; for (let k = 0; k < 3; k++) g.fillRect(x + 5, b - 20 + k * 5, 1, 4);
    g.fillStyle = B.redDark; g.fillRect(x, b - 5, 10, 5);
    g.fillStyle = "rgba(244,214,160,0.10)"; g.fillRect(x - 4, b - 24, 18, 24);
  }
  function drawPostBox(g, x) {
    const b = FLOOR_TOP - 1;
    g.fillStyle = "#0F141E"; g.fillRect(x, b - 15, 6, 2); g.fillRect(x + 1, b - 16, 4, 1);
    g.fillStyle = B.red; g.fillRect(x, b - 13, 6, 13);
    g.fillStyle = B.redDark; g.fillRect(x + 1, b - 10, 4, 1); g.fillRect(x, b - 3, 6, 3);
  }
  function drawBench(g, x) {
    const b = FLOOR_TOP - 1;
    g.fillStyle = B.green; g.fillRect(x, b - 8, 16, 2); g.fillRect(x, b - 5, 16, 2);
    g.fillStyle = "#1A3020"; g.fillRect(x + 1, b - 3, 2, 3); g.fillRect(x + 13, b - 3, 2, 3); g.fillRect(x, b - 13, 16, 1); g.fillRect(x + 1, b - 12, 1, 4); g.fillRect(x + 14, b - 12, 1, 4);
  }
  function drawBusStop(g, x) {
    const b = FLOOR_TOP - 1;
    g.fillStyle = B.metal; g.fillRect(x, b - 34, 1, 34);
    g.fillStyle = B.cream; g.fillRect(x - 10, b - 36, 22, 10);
    g.fillStyle = B.red; g.fillRect(x - 10, b - 36, 22, 1);
    drawTextC(g, "BUS", x + 1, b - 34, "#B8231E", 1);
  }
  function drawLamp(g, x) {
    g.fillStyle = B.metal; g.fillRect(x, FLOOR_TOP - 62, 2, 62); g.fillRect(x - 6, FLOOR_TOP - 62, 8, 2);
    g.fillStyle = "#FFE7B0"; g.fillRect(x - 6, FLOOR_TOP - 60, 3, 2);
    g.fillStyle = "rgba(255,196,96,0.09)"; g.fillRect(x - 24, FLOOR_TOP - 58, 42, 58);
    LAMPS.push(x - 5);
  }

  /* ---------- Open Plan Office, street 2. Interior drawn into the near layer; the windows stay
     transparent so the far skyline shows through them with its parallax ---------- */
  const OF = {
    ceil: "#1C2231", ceilLine: "#151A27", strip: "#E6F0FF", stripGlow: "rgba(200,220,255,0.07)",
    wall: "#3E4658", wallHi: "#4A5368", dado: "#2B3140", wallLo: "#353C4E", pillar: "#2E3546", pillarHi: "#3A4256",
    frame: "#1A2030", sill: "#2B3140", blind: "#6B7386", blindLine: "#59606F",
    desk: "#8A7A5E", deskHi: "#A08E6E", deskFront: "#4A4030", deskLeg: "#3A3226",
    monitor: "#1A1D26", screenOn: "#3F7FD6", screenHi: "#8FB8F0", screenOff: "#202634", keys: "#D8D8E0", chair: "#2A2F3C", chairHi: "#3A4050",
    paper: "#F4F0E2", copier: "#C9CCD4", copierDark: "#8E939E", copierTop: "#5E6470", copierLed: "#5CE39A",
    cooler: "#D8DCE4", coolerBlue: "#6FB6E8", coolerDark: "#8E939E",
    cabinet: "#5C6470", cabinetLine: "#454C57", cabinetHandle: "#B8BCC6",
    tree: "#1E5A34", treeHi: "#2F7A48", trunk: "#4A3220", star: "#FFD866", tinsel: ["#C0392B", "#2F7A48", "#D8A93C"],
    exit: "#1F7A45", exitHi: "#5CE39A", clock: "#F2EEE0", clockHand: "#1A1A22",
    lift: "#8A93AB", liftDark: "#5E6675", liftFrame: "#2B3140", liftLight: "#FFB84A",
    glass: "#243040", glassHi: "#3A5068", door: "#8A93AB"
  };

  function drawStripLight(g, x) {
    g.fillStyle = OF.strip; g.fillRect(x, 24, 40, 2);
    g.fillStyle = OF.stripGlow; g.fillRect(x - 4, 26, 48, 40);
    STRIPS.push(x + 20);
  }
  function drawOfficeWindow(g, x, y, w, h) {
    g.clearRect(x, y, w, h);                                   // the far layer shows through
    g.fillStyle = OF.frame; g.fillRect(x - 2, y - 2, w + 4, 2); g.fillRect(x - 2, y + h, w + 4, 2);
    g.fillRect(x - 2, y - 2, 2, h + 4); g.fillRect(x + w, y - 2, 2, h + 4);
    for (let mx = x + 20; mx < x + w - 2; mx += 20) g.fillRect(mx, y, 1, h);
    g.fillStyle = OF.sill; g.fillRect(x - 4, y + h + 2, w + 8, 3);
    g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(x, y, 1, h);            // reflection line
    if (r() < 0.6) {                                            // a blind, part drawn
      const bh = 8 + ((r() * (h * 0.6)) | 0);
      g.fillStyle = OF.blind; g.fillRect(x, y, w, bh);
      g.fillStyle = OF.blindLine; for (let by = y + 2; by < y + bh; by += 3) g.fillRect(x, by, w, 1);
      g.fillStyle = OF.frame; g.fillRect(x, y + bh, w, 1);
    }
  }
  function drawPillar(g, x) {
    g.fillStyle = OF.pillar; g.fillRect(x, 30, 8, FLOOR_TOP - 30);
    g.fillStyle = OF.pillarHi; g.fillRect(x, 30, 2, FLOOR_TOP - 30);
  }
  function drawClock(g, cx, cy) {
    fillCircle(g, cx, cy, 5, OF.clockHand); fillCircle(g, cx, cy, 4, OF.clock);
    g.fillStyle = OF.clockHand; g.fillRect(cx, cy - 3, 1, 3); g.fillRect(cx, cy, 3, 1);      // ten past twelve, still at the desk
  }
  function drawExitSign(g, x, y) {
    g.fillStyle = OF.exit; g.fillRect(x, y, 16, 8);
    g.fillStyle = OF.exitHi; g.fillRect(x + 2, y + 2, 2, 4); g.fillRect(x + 5, y + 2, 1, 4); g.fillRect(x + 8, y + 3, 2, 1); g.fillRect(x + 11, y + 2, 3, 1); g.fillRect(x + 11, y + 5, 3, 1); g.fillRect(x + 11, y + 2, 1, 4);
    g.fillStyle = "rgba(92,227,154,0.10)"; g.fillRect(x - 4, y - 3, 24, 14);
  }
  function drawNoticeboard(g, x, y) {
    g.fillStyle = "#4A3A2A"; g.fillRect(x, y, 14, 16);
    g.fillStyle = "#7A6A50"; g.fillRect(x + 1, y + 1, 12, 14);
    [[2, 2], [8, 3], [3, 9], [8, 9]].forEach(function (o) { g.fillStyle = OF.paper; g.fillRect(x + o[0], y + o[1], 4, 4); g.fillStyle = "#C0392B"; g.fillRect(x + o[0] + 1, y + o[1], 1, 1); });
  }
  function drawWallPlaque(g, x, y) {
    g.fillStyle = B.neonFrame; g.fillRect(x - 1, y - 1, 26, 11);
    g.fillStyle = B.neonBoard; g.fillRect(x, y, 24, 9);
    drawTextC(g, "HMRC", x + 12, y + 1, B.cream, 1);
  }
  function drawCalendar(g, x, y) {
    g.fillStyle = OF.paper; g.fillRect(x, y, 10, 12);
    g.fillStyle = "#C0392B"; g.fillRect(x, y, 10, 3);
    g.fillStyle = "#8A8A96"; for (let k = 0; k < 3; k++) g.fillRect(x + 1, y + 5 + k * 2, 8, 1);
    g.fillStyle = "#C0392B"; g.fillRect(x + 7, y + 9, 2, 2);                       // the 31st ringed
  }
  function drawDesk(g, x, o) {
    const top = 128;
    // chair back behind the desk
    g.fillStyle = OF.chair; g.fillRect(x + 14, top - 9, 12, 9); g.fillStyle = OF.chairHi; g.fillRect(x + 14, top - 9, 12, 1);
    // monitor
    const mx = x + 6, my = top - 12;
    g.fillStyle = OF.monitor; g.fillRect(mx, my, 14, 10); g.fillRect(mx + 6, my + 10, 2, 2); g.fillRect(mx + 3, my + 12, 8, 1);
    g.fillStyle = o.on ? OF.screenOn : OF.screenOff; g.fillRect(mx + 1, my + 1, 12, 8);
    if (o.on) { g.fillStyle = OF.screenHi; g.fillRect(mx + 2, my + 2, 5, 1); g.fillRect(mx + 2, my + 4, 8, 1); g.fillRect(mx + 2, my + 6, 3, 1); g.fillStyle = "rgba(63,127,214,0.10)"; g.fillRect(mx - 4, my + 9, 22, 6); }
    // desk top and front
    g.fillStyle = OF.desk; g.fillRect(x, top, 40, 3); g.fillStyle = OF.deskHi; g.fillRect(x, top, 40, 1);
    g.fillStyle = OF.deskFront; g.fillRect(x + 1, top + 3, 38, 17);
    g.fillStyle = OF.deskLeg; g.fillRect(x + 1, top + 3, 2, 17); g.fillRect(x + 37, top + 3, 2, 17); g.fillRect(x + 3, top + 12, 34, 1);
    // keyboard, in-tray, mug
    g.fillStyle = OF.keys; g.fillRect(x + 7, top - 2, 12, 2);
    g.fillStyle = OF.paper; g.fillRect(x + 26, top - 4, 9, 4); g.fillStyle = "#8A8A96"; g.fillRect(x + 26, top - 2, 9, 1);
    if (o.mug) { g.fillStyle = o.mug; g.fillRect(x + 22, top - 4, 3, 4); }
    if (o.gift) { g.fillStyle = "#C0392B"; g.fillRect(x + 27, top - 9, 7, 5); g.fillStyle = OF.star; g.fillRect(x + 30, top - 9, 1, 5); g.fillRect(x + 27, top - 7, 7, 1); }
  }
  function drawCopier(g, x) {
    const b = FLOOR_TOP - 2;
    g.fillStyle = OF.copierDark; g.fillRect(x, b - 30, 24, 30);
    g.fillStyle = OF.copier; g.fillRect(x + 1, b - 29, 22, 20);
    g.fillStyle = OF.copierTop; g.fillRect(x, b - 32, 24, 3); g.fillRect(x + 14, b - 36, 9, 4);
    g.fillStyle = OF.paper; g.fillRect(x + 3, b - 34, 8, 2);                        // tray with paper
    g.fillStyle = OF.copierDark; g.fillRect(x + 3, b - 24, 18, 1); g.fillRect(x + 3, b - 16, 18, 1);
    g.fillStyle = OF.copierLed; g.fillRect(x + 19, b - 35, 2, 1);
    g.fillStyle = "rgba(92,227,154,0.08)"; g.fillRect(x - 2, b - 40, 28, 6);      // the scan light
  }
  function drawCooler(g, x) {
    const b = FLOOR_TOP - 2;
    g.fillStyle = OF.cooler; g.fillRect(x, b - 22, 8, 22);
    g.fillStyle = OF.coolerDark; g.fillRect(x, b - 4, 8, 4); g.fillRect(x + 1, b - 14, 6, 1);
    g.fillStyle = OF.coolerBlue; g.fillRect(x + 1, b - 30, 6, 8); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x + 2, b - 29, 1, 6);
    g.fillStyle = OF.paper; g.fillRect(x + 9, b - 12, 2, 3);                          // a cup on the side
  }
  function drawCabinets(g, x) {
    const b = FLOOR_TOP - 2;
    for (let k = 0; k < 2; k++) {
      const cx = x + k * 11;
      g.fillStyle = OF.cabinet; g.fillRect(cx, b - 30, 10, 30);
      g.fillStyle = OF.cabinetLine; for (let dy = 0; dy < 3; dy++) g.fillRect(cx, b - 30 + dy * 10, 10, 1);
      g.fillStyle = OF.cabinetHandle; for (let dy = 0; dy < 3; dy++) g.fillRect(cx + 3, b - 25 + dy * 10, 4, 1);
    }
    g.fillStyle = OF.paper; g.fillRect(x + 2, b - 34, 8, 4); g.fillRect(x + 12, b - 32, 6, 2);    // stacks on top
  }
  function drawTree(g, x) {
    const b = FLOOR_TOP - 2, cx = x + 12;
    g.fillStyle = OF.trunk; g.fillRect(cx - 2, b - 6, 4, 6);
    g.fillStyle = "#3A2A1A"; g.fillRect(cx - 6, b - 2, 12, 2);
    const tiers = [[b - 6, 12], [b - 16, 9], [b - 25, 6]];
    tiers.forEach(function (t) {
      for (let i = 0; i < 10; i++) { const hw = Math.max(1, Math.round(t[1] * (i / 10))); g.fillStyle = OF.tree; g.fillRect(cx - hw, t[0] - 10 + i, hw * 2, 1); }
      g.fillStyle = OF.treeHi; g.fillRect(cx - 1, t[0] - 9, 1, 7);
    });
    g.fillStyle = OF.star; g.fillRect(cx - 1, b - 37, 3, 3); g.fillRect(cx, b - 38, 1, 5); g.fillRect(cx - 2, b - 36, 5, 1);
    // baubles and fairy lights (lights cycle live)
    [[-4, 9], [3, 12], [-6, 14], [5, 5], [-2, 20], [4, 18]].forEach(function (o, i) { g.fillStyle = OF.tinsel[i % 3]; g.fillRect(cx + o[0], b - o[1], 2, 2); });
    for (let i = 0; i < 9; i++) FAIRY.push({ x: cx - 7 + ((i * 5) % 14) + (i % 2), y: b - 8 - i * 3, c: i % 4 });
    // presents
    g.fillStyle = "#C0392B"; g.fillRect(cx - 12, b - 6, 7, 6); g.fillStyle = OF.star; g.fillRect(cx - 9, b - 6, 1, 6);
    g.fillStyle = "#2F5A8A"; g.fillRect(cx + 6, b - 5, 6, 5); g.fillStyle = OF.paper; g.fillRect(cx + 8, b - 5, 1, 5);
  }
  function drawEntrance(g, x) {
    // glass entrance with a revolving door, the way in from the street
    g.fillStyle = OF.frame; g.fillRect(x, 30, 24, FLOOR_TOP - 30);
    g.fillStyle = OF.glass; g.fillRect(x + 2, 32, 20, FLOOR_TOP - 34);
    g.fillStyle = OF.glassHi; g.fillRect(x + 3, 34, 1, FLOOR_TOP - 40); g.fillRect(x + 12, 34, 1, FLOOR_TOP - 40);
    g.fillStyle = OF.frame; g.fillRect(x + 2, 96, 20, 2); g.fillRect(x + 11, 98, 2, FLOOR_TOP - 100);
    g.fillStyle = OF.door; g.fillRect(x + 5, 100, 6, 1); g.fillRect(x + 13, 100, 6, 1); g.fillRect(x + 4, 112, 4, 1); g.fillRect(x + 16, 112, 4, 1);
    g.fillStyle = "rgba(255,196,96,0.08)"; g.fillRect(x + 2, 98, 20, FLOOR_TOP - 100);
    g.fillStyle = OF.paper; g.fillRect(x + 6, 40, 12, 6); g.fillStyle = OF.exit; g.fillRect(x + 8, 42, 8, 2);   // a small sign over the door
  }
  function drawLift(g, x) {
    g.fillStyle = OF.liftFrame; g.fillRect(x, 34, 24, FLOOR_TOP - 34);
    g.fillStyle = OF.lift; g.fillRect(x + 2, 38, 20, FLOOR_TOP - 40);
    g.fillStyle = OF.liftDark; g.fillRect(x + 11, 38, 2, FLOOR_TOP - 40); g.fillRect(x + 2, 38, 20, 1);
    g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(x + 4, 40, 1, FLOOR_TOP - 44);
    // call panel and floor indicator
    g.fillStyle = OF.liftFrame; g.fillRect(x + 6, 24, 12, 8); g.fillStyle = OF.liftLight; g.fillRect(x + 9, 27, 2, 2); g.fillRect(x + 13, 27, 2, 2);
    g.fillStyle = "rgba(255,184,74,0.08)"; g.fillRect(x + 2, 32, 20, 8);
  }
  function drawOfficeInterior(g, bx) {
    // ceiling: tiles and strip lights, tinsel along the edge
    g.fillStyle = OF.ceil; g.fillRect(bx, 0, ZONE_W, 30);
    g.fillStyle = OF.ceilLine; for (let x = bx; x < bx + ZONE_W; x += 16) g.fillRect(x, 0, 1, 24); for (let y = 8; y < 24; y += 8) g.fillRect(bx, y, ZONE_W, 1);
    g.fillStyle = OF.frame; g.fillRect(bx, 28, ZONE_W, 2);
    for (let k = 0; k < 6; k++) drawStripLight(g, bx + 12 + k * 64);
    for (let x = bx; x < bx + ZONE_W; x += 4) { g.fillStyle = OF.tinsel[((x - bx) / 4) % 3]; g.fillRect(x, 30, 4, 2); }
    // wall with a dado rail
    g.fillStyle = OF.wall; g.fillRect(bx, 32, ZONE_W, FLOOR_TOP - 32);
    g.fillStyle = OF.wallHi; g.fillRect(bx, 32, ZONE_W, 1);
    g.fillStyle = OF.dado; g.fillRect(bx, 112, ZONE_W, 2);
    g.fillStyle = OF.wallLo; g.fillRect(bx, 114, ZONE_W, FLOOR_TOP - 114);
    // windows onto the night city (the mid layer is clear on this level), pillars and fittings between them
    drawOfficeWindow(g, bx + 80, 40, 64, 64);
    drawOfficeWindow(g, bx + 168, 40, 72, 64);
    drawOfficeWindow(g, bx + 308, 40, 60, 64);
    drawPillar(g, bx + 240); drawPillar(g, bx + 296);
    drawNoticeboard(g, bx + 30, 58);
    drawClock(g, bx + 156, 50); drawWallPlaque(g, bx + 144, 66);
    drawExitSign(g, bx + 272, 40); drawCalendar(g, bx + 254, 68);
    // furniture in front of the wall, desks first so props overlap them
    const mugs = ["#C0392B", "#2F5A8A", "#2F7A48", null];
    drawDesk(g, bx + 36, { on: r() < 0.7, mug: mugs[(r() * 4) | 0] });
    drawDesk(g, bx + 92, { on: r() < 0.5, mug: mugs[(r() * 4) | 0] });
    drawDesk(g, bx + 176, { on: r() < 0.8, gift: r() < 0.6, mug: mugs[(r() * 4) | 0] });
    drawDesk(g, bx + 318, { on: r() < 0.7, mug: mugs[(r() * 4) | 0] });
    drawCooler(g, bx + 26);
    drawCopier(g, bx + 144);
    drawTree(g, bx + 246);
    drawCabinets(g, bx + 272);
    drawEntrance(g, bx);
    drawLift(g, bx + ZONE_W - 24);
  }

  /* ---------- Records Basement, level 3. Back wall and pipes on the mid layer, shelving on the front ---------- */
  const BS = {
    wall: "#2A2D33", wallLine: "#222428", stain: "rgba(0,0,0,0.18)", pipe: "#4A4E58", pipeHi: "#5E6370", pipeDark: "#33363E", bracket: "#1E2026",
    upright: "#4A4E58", uprightHi: "#5E6370", shelf: "#3A3E48", box: "#7A5A3A", boxHi: "#8C6A45", boxDark: "#5A4128", label: "#E8E0C8",
    backShelf: "#1E2026", backBox: "#3A3128", stencil: "#B8BCC6", board: "#1A1C22", fuse: "#3E4350", fuseLed: "#5CE39A", fire: "#B8231E",
    tube: "#F4F0DC", tubeGlow: "rgba(244,240,220,0.08)", chain: "#5E6370", cage: "#5E6370", cageDark: "#2A2D33",
    concrete: "#2B2E36", concreteLine: "rgba(0,0,0,0.16)", puddle: "#343B4A", puddleHi: "rgba(255,255,255,0.10)", drain: "#15171C", hazard: "#C9A227", hazardDark: "#1A1A1A",
    trolley: "#6E7482", trolleyDark: "#454C57"
  };
  const STENCILS = ["TAX RECORDS", "ARCHIVE B", "COP9", "DO NOT REMOVE"];

  function drawBackShelving(g, x, w) {
    // a run of shelving far back in the room, dark and dim
    g.fillStyle = BS.backShelf; g.fillRect(x, 64, w, FLOOR_TOP - 64);
    g.fillStyle = "#16181D"; for (let y = 76; y < FLOOR_TOP; y += 18) g.fillRect(x, y, w, 2);
    for (let y = 66; y < FLOOR_TOP - 10; y += 18) for (let bx = x + 2; bx < x + w - 6; bx += 9) if (r() < 0.8) { g.fillStyle = BS.backBox; g.fillRect(bx, y, 7, 9); }
  }
  function drawStencil(g, x, y, text) {
    const tw = textW(text, 1);
    g.fillStyle = BS.board; g.fillRect(x - 4, y - 3, tw + 8, 13);
    g.fillStyle = BS.stencil; drawText(g, text, x, y, BS.stencil, 1);
    g.fillStyle = "rgba(0,0,0,0.25)"; for (let sy = y; sy < y + 7; sy += 2) g.fillRect(x, sy, tw, 1);   // stencil breaks
  }
  function drawPipes(g, x, w) {
    g.fillStyle = BS.pipe; g.fillRect(x, 8, w, 5); g.fillStyle = BS.pipeHi; g.fillRect(x, 8, w, 1); g.fillStyle = BS.pipeDark; g.fillRect(x, 12, w, 1);
    g.fillStyle = BS.pipe; g.fillRect(x, 18, w, 3); g.fillStyle = BS.pipeDark; g.fillRect(x, 20, w, 1);
    for (let bx = x + 14; bx < x + w; bx += 40) { g.fillStyle = BS.bracket; g.fillRect(bx, 6, 3, 9); g.fillRect(bx, 17, 3, 5); }
    if (r() < 0.5) { const vx = x + 30 + ((r() * (w - 60)) | 0); g.fillStyle = BS.pipe; g.fillRect(vx, 13, 4, 40); g.fillStyle = BS.pipeDark; g.fillRect(vx + 3, 13, 1, 40); g.fillStyle = BS.bracket; g.fillRect(vx - 1, 50, 6, 3); }
  }
  function drawFuseBox(g, x, y) {
    g.fillStyle = BS.fuse; g.fillRect(x, y, 14, 18); g.fillStyle = "#2A2D36"; g.fillRect(x + 1, y + 1, 12, 16);
    g.fillStyle = BS.fuseLed; g.fillRect(x + 3, y + 4, 2, 2); g.fillStyle = "#FF3B3B"; g.fillRect(x + 9, y + 4, 2, 2);
    g.fillStyle = BS.stencil; g.fillRect(x + 3, y + 10, 8, 1); g.fillRect(x + 3, y + 13, 8, 1);
  }
  function drawFirePoint(g, x, y) {
    g.fillStyle = BS.fire; g.fillRect(x, y, 12, 10); g.fillStyle = BS.label; g.fillRect(x + 2, y + 2, 8, 6); g.fillStyle = BS.fire; g.fillRect(x + 4, y + 3, 4, 4);
    g.fillStyle = "#8A1512"; g.fillRect(x + 3, y + 14, 6, 14); g.fillStyle = BS.fire; g.fillRect(x + 4, y + 15, 4, 12); g.fillStyle = BS.pipeDark; g.fillRect(x + 5, y + 12, 2, 3);
  }
  function drawCageLift(g, x) {
    g.fillStyle = BS.cageDark; g.fillRect(x, 24, 40, FLOOR_TOP - 24);
    g.fillStyle = BS.cage; for (let cy = 28; cy < FLOOR_TOP; cy += 6) g.fillRect(x + 2, cy, 36, 1); for (let cx = x + 2; cx < x + 40; cx += 6) g.fillRect(cx, 26, 1, FLOOR_TOP - 26);
    g.fillStyle = BS.pipe; g.fillRect(x, 24, 40, 3); g.fillRect(x, 24, 2, FLOOR_TOP - 24); g.fillRect(x + 38, 24, 2, FLOOR_TOP - 24); g.fillRect(x + 19, 24, 2, FLOOR_TOP - 24);
    g.fillStyle = "#FFB84A"; g.fillRect(x + 17, 30, 6, 2);
  }
  function drawBasementWall(g, bx, z) {
    g.fillStyle = BS.wall; g.fillRect(bx, 0, MID_ZONE, FLOOR_TOP);
    g.fillStyle = BS.wallLine; for (let y = 0; y < FLOOR_TOP; y += 12) g.fillRect(bx, y, MID_ZONE, 1);
    for (let y = 0, k = 0; y < FLOOR_TOP; y += 12, k++) for (let x = bx + (k % 2 ? 0 : 16); x < bx + MID_ZONE; x += 32) g.fillRect(x, y, 1, 12);
    for (let i = 0; i < 6; i++) { g.fillStyle = BS.stain; g.fillRect(bx + ((r() * MID_ZONE) | 0), 20 + ((r() * 60) | 0), 6 + ((r() * 30) | 0), 20 + ((r() * 60) | 0)); }
    drawPipes(g, bx, MID_ZONE);
    drawBackShelving(g, bx + 60, 110); drawBackShelving(g, bx + 196, 96);
    drawStencil(g, bx + 172 - (textW(STENCILS[z % STENCILS.length], 1) >> 1), 40, STENCILS[z % STENCILS.length]);
    drawFuseBox(g, bx + 300, 36); drawFirePoint(g, bx + 24, 60);
    if (z === 0) drawCageLift(g, bx);
    g.fillStyle = BS.pipeDark; g.fillRect(bx, FLOOR_TOP - 3, MID_ZONE, 3);   // base of the wall
  }
  function drawShelfUnit(g, x, cols) {
    const top = 84, bot = FLOOR_TOP - 1, w = cols * 11 + 4;
    g.fillStyle = BS.upright; g.fillRect(x, top, 3, bot - top); g.fillRect(x + w - 3, top, 3, bot - top);
    g.fillStyle = BS.uprightHi; g.fillRect(x, top, 1, bot - top); g.fillRect(x + w - 3, top, 1, bot - top);
    for (let k = 0; k < 4; k++) {
      const sy = top + k * 17;
      g.fillStyle = BS.shelf; g.fillRect(x, sy, w, 2);
      for (let c = 0; c < cols; c++) {
        if (r() < 0.12) continue;                                   // a gap where a box was taken
        const bx = x + 3 + c * 11, tall = r() < 0.5;
        g.fillStyle = tall ? BS.box : BS.boxHi; g.fillRect(bx, sy + 2, 10, 14);
        g.fillStyle = BS.boxDark; g.fillRect(bx, sy + 2, 10, 1); g.fillRect(bx, sy + 2, 1, 14);
        g.fillStyle = BS.label; g.fillRect(bx + 3, sy + 6, 4, 3);
        if (r() < 0.3) { g.fillStyle = "#C0392B"; g.fillRect(bx + 3, sy + 6, 1, 1); }
      }
    }
    g.fillStyle = BS.shelf; g.fillRect(x, bot - 2, w, 2);
  }
  function drawTrolley(g, x) {
    const b = FLOOR_TOP - 1;
    g.fillStyle = BS.trolleyDark; g.fillRect(x + 2, b - 3, 3, 3); g.fillRect(x + 17, b - 3, 3, 3);
    g.fillStyle = BS.trolley; g.fillRect(x, b - 6, 22, 3); g.fillRect(x + 20, b - 26, 2, 20);
    g.fillStyle = BS.boxHi; g.fillRect(x + 2, b - 16, 10, 10); g.fillStyle = BS.box; g.fillRect(x + 4, b - 24, 9, 8); g.fillStyle = BS.label; g.fillRect(x + 5, b - 13, 4, 2);
  }
  function drawFloorStack(g, x) {
    const b = FLOOR_TOP - 1;
    g.fillStyle = BS.box; g.fillRect(x, b - 12, 14, 12); g.fillStyle = BS.boxDark; g.fillRect(x, b - 12, 14, 1);
    g.fillStyle = BS.boxHi; g.fillRect(x + 2, b - 22, 12, 10); g.fillStyle = BS.boxDark; g.fillRect(x + 2, b - 22, 12, 1);
    g.fillStyle = BS.label; g.fillRect(x + 5, b - 9, 5, 3); g.fillRect(x + 6, b - 19, 5, 3);
  }
  function drawStripTube(g, x) {
    g.fillStyle = BS.chain; g.fillRect(x + 6, 0, 1, 10); g.fillRect(x + 41, 0, 1, 10);
    g.fillStyle = BS.pipeDark; g.fillRect(x, 10, 48, 3);
    g.fillStyle = BS.tube; g.fillRect(x + 2, 13, 44, 2);
    g.fillStyle = BS.tubeGlow; g.fillRect(x - 10, 15, 68, 60);
    STRIPS.push(x + 24);
  }
  function drawBasementFront(g, bx) {
    drawStripTube(g, bx + 176);
    drawShelfUnit(g, bx + 30, 5);
    drawTrolley(g, bx + 104);
    drawShelfUnit(g, bx + 140, 6);
    drawFloorStack(g, bx + 222);
    drawShelfUnit(g, bx + 250, 5);
    drawShelfUnit(g, bx + 330, 4);
  }

  /* ---------- HMRC HQ roof, level 4. Far parapet and plant on the mid layer, vents and the helipad up front ---------- */
  const RF = {
    parapet: "#4A4E58", parapetHi: "#5E6370", parapetLo: "#3A3F4C", coping: "#6E7482", snow: "#D9DEE6", snowLo: "#B8C2D0",
    unit: "#5E6370", unitHi: "#7A8090", unitLo: "#454C57", grille: "#2A2D33", duct: "#6E7482", ductLo: "#4A4E58",
    tank: "#3A3F4C", tankHi: "#4A4E58", dish: "#B8BCC6", dishLo: "#8A93AB", mast: "#8A93AB",
    stair: "#3A3F4C", stairHi: "#4A4E58", door: "#2A2D33", doorLight: "#FFB84A",
    sign: "#1E2026", signHi: "#2E3138", signBrace: "#3A4050", signTube: "#19C97F",
    felt: "#2E3038", feltHi: "#353842", grit: "rgba(255,255,255,0.03)", heli: "#C9A227", heliLo: "#8A6E14",
    skylight: "#3A5068", skylightHi: "#5A7898", hose: "#B8231E", vent: "#5E6370"
  };
  function snowCap(g, x, y, w) { g.fillStyle = RF.snow; g.fillRect(x, y - 2, w, 2); g.fillStyle = RF.snowLo; g.fillRect(x, y, w, 1); }
  function drawAirCon(g, x, w, h) {
    const b = FLOOR_TOP - 4;
    g.fillStyle = RF.unitLo; g.fillRect(x, b - h, w, h);
    g.fillStyle = RF.unit; g.fillRect(x + 1, b - h + 1, w - 2, h - 2);
    g.fillStyle = RF.unitHi; g.fillRect(x + 1, b - h + 1, w - 2, 1);
    g.fillStyle = RF.grille; for (let y = b - h + 5; y < b - 4; y += 3) g.fillRect(x + 4, y, w - 8, 1);
    fillCircle(g, x + (w >> 1), b - (h >> 1), Math.min(8, (h >> 2)), RF.grille); fillCircle(g, x + (w >> 1), b - (h >> 1), 2, RF.unitHi);
    g.fillStyle = RF.unitLo; g.fillRect(x + 2, b - 2, 3, 2); g.fillRect(x + w - 5, b - 2, 3, 2);
    snowCap(g, x, b - h, w);
  }
  function drawDish(g, x) {
    const b = FLOOR_TOP - 4;
    g.fillStyle = RF.mast; g.fillRect(x + 6, b - 18, 2, 18);
    g.fillStyle = RF.dishLo; g.fillRect(x, b - 30, 14, 12); g.fillStyle = RF.dish; g.fillRect(x + 1, b - 29, 12, 10); g.fillStyle = RF.dishLo; g.fillRect(x + 3, b - 27, 8, 6);
    g.fillStyle = RF.mast; g.fillRect(x + 12, b - 26, 6, 1); g.fillRect(x + 17, b - 27, 1, 3);
    snowCap(g, x, b - 30, 14);
  }
  function drawTank(g, x) {
    const b = FLOOR_TOP - 4;
    g.fillStyle = RF.tank; g.fillRect(x, b - 26, 30, 26); g.fillStyle = RF.tankHi; g.fillRect(x, b - 26, 30, 1); g.fillRect(x, b - 14, 30, 1);
    g.fillStyle = RF.unitLo; g.fillRect(x + 3, b - 22, 1, 20); g.fillRect(x + 26, b - 22, 1, 20);
    g.fillStyle = RF.duct; g.fillRect(x + 30, b - 8, 10, 3);
    snowCap(g, x, b - 26, 30);
  }
  function drawDuct(g, x, w) {
    const y = FLOOR_TOP - 16;
    g.fillStyle = RF.duct; g.fillRect(x, y, w, 8); g.fillStyle = RF.ductLo; g.fillRect(x, y + 6, w, 2);
    g.fillStyle = RF.ductLo; for (let k = x + 6; k < x + w; k += 14) g.fillRect(k, y, 2, 8);
    snowCap(g, x, y, w);
  }
  function drawMast(g, x) {
    g.fillStyle = RF.mast; g.fillRect(x, 20, 2, FLOOR_TOP - 24); g.fillRect(x - 5, 40, 12, 1); g.fillRect(x - 3, 70, 8, 1);
    g.fillStyle = RF.dishLo; g.fillRect(x - 6, 30, 1, 60); g.fillRect(x + 7, 30, 1, 60);
    BLINK_NEAR.push({ x: x + 1, y: 18 });
  }
  function drawStairwell(g, x) {
    const b = FLOOR_TOP - 4, h = 60, w = 44;
    g.fillStyle = RF.stair; g.fillRect(x, b - h, w, h); g.fillStyle = RF.stairHi; g.fillRect(x, b - h, w, 2); g.fillRect(x, b - h, 1, h);
    g.fillStyle = RF.door; g.fillRect(x + 14, b - 34, 16, 34); g.fillStyle = RF.doorLight; g.fillRect(x + 17, b - 30, 10, 5);
    g.fillStyle = "rgba(255,184,74,0.10)"; g.fillRect(x + 10, b - 36, 24, 36);
    g.fillStyle = RF.snow; g.fillRect(x + 4, b - h - 6, 12, 5); g.fillStyle = RF.unitLo; g.fillRect(x + 5, b - h - 5, 10, 3);   // a lamp box
    snowCap(g, x, b - h, w);
  }
  // the back of one giant sign letter: a dark steel frame with bracing; the green glow is live (BACKSIGN)
  function drawSignBack(g, x, letterW) {
    const top = 30, h = 60;
    g.fillStyle = RF.sign; g.fillRect(x, top, letterW, h);
    g.fillStyle = RF.signHi; g.fillRect(x, top, letterW, 1); g.fillRect(x, top, 1, h);
    g.fillStyle = RF.signBrace; g.fillRect(x + 3, top + 3, 1, h - 6); g.fillRect(x + letterW - 4, top + 3, 1, h - 6);
    for (let y = top + 8; y < top + h - 4; y += 12) { g.fillRect(x + 3, y, letterW - 6, 1); }
    g.fillRect(x + 3, top + 3, letterW - 6, 1);
    g.fillStyle = RF.mast; g.fillRect(x + (letterW >> 1), top + h, 2, FLOOR_TOP - 4 - top - h); g.fillRect(x + 4, top + h, 2, FLOOR_TOP - 4 - top - h);
    snowCap(g, x, top, letterW);
    BACKSIGN.push({ x: x, y: top, w: letterW, h: h });
  }
  function drawRoofMid(g, bx, z) {
    // far parapet with the city beyond it (the far layer shows above)
    const pt = 98;
    g.fillStyle = RF.parapetLo; g.fillRect(bx, pt, MID_ZONE, FLOOR_TOP - pt);
    g.fillStyle = RF.parapet; g.fillRect(bx, pt + 3, MID_ZONE, FLOOR_TOP - pt - 3);
    g.fillStyle = RF.coping; g.fillRect(bx, pt, MID_ZONE, 3);
    g.fillStyle = RF.snow; g.fillRect(bx, pt - 2, MID_ZONE, 2);
    for (let x = bx; x < bx + MID_ZONE; x += 24) { g.fillStyle = RF.parapetLo; g.fillRect(x, pt + 3, 1, FLOOR_TOP - pt - 3); }
    for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(bx + ((r() * MID_ZONE) | 0), pt + 6 + ((r() * 30) | 0), 4 + ((r() * 20) | 0), 8 + ((r() * 30) | 0)); }
    // roof plant, varying per stretch
    if (z === 0) { drawStairwell(g, bx + 6); drawAirCon(g, bx + 70, 40, 28); drawDuct(g, bx + 110, 60); drawDish(g, bx + 186); drawAirCon(g, bx + 220, 48, 34); drawMast(g, bx + 300); }
    else if (z === 1) { drawTank(g, bx + 10); drawAirCon(g, bx + 62, 44, 30); drawDuct(g, bx + 106, 90); drawAirCon(g, bx + 200, 40, 24); drawDish(g, bx + 256); drawAirCon(g, bx + 280, 36, 30); }
    else if (z === 2) { drawAirCon(g, bx + 4, 40, 26); drawSignBack(g, bx + 60, 44); drawSignBack(g, bx + 116, 44); drawSignBack(g, bx + 172, 44); drawSignBack(g, bx + 228, 44); drawDish(g, bx + 290); }
    else { drawMast(g, bx + 14); drawAirCon(g, bx + 30, 44, 30); drawDuct(g, bx + 74, 70); drawTank(g, bx + 160); drawAirCon(g, bx + 220, 48, 34); drawAirCon(g, bx + 276, 40, 26); }
  }
  function drawVent(g, x) {
    const b = FLOOR_TOP - 1;
    g.fillStyle = RF.vent; g.fillRect(x + 2, b - 10, 6, 10); g.fillStyle = RF.unitLo; g.fillRect(x, b - 13, 10, 4); g.fillStyle = RF.unitHi; g.fillRect(x, b - 13, 10, 1);
    snowCap(g, x, b - 13, 10);
  }
  function drawSkylight(g, x) {
    const b = FLOOR_TOP - 1;
    g.fillStyle = RF.unitLo; g.fillRect(x, b - 12, 30, 12); g.fillStyle = RF.skylight; g.fillRect(x + 2, b - 10, 26, 8); g.fillStyle = RF.skylightHi; g.fillRect(x + 3, b - 9, 10, 2);
    g.fillStyle = RF.unitLo; g.fillRect(x + 14, b - 10, 2, 8);
    g.fillStyle = "rgba(90,120,152,0.12)"; g.fillRect(x - 4, b - 14, 38, 14);
  }
  function drawHoseBox(g, x) {
    const b = FLOOR_TOP - 1;
    g.fillStyle = RF.hose; g.fillRect(x, b - 18, 12, 14); g.fillStyle = "#8A1512"; g.fillRect(x + 1, b - 17, 10, 12); g.fillStyle = RF.snow; g.fillRect(x + 3, b - 14, 6, 6); g.fillStyle = RF.hose; g.fillRect(x + 5, b - 12, 2, 2);
    g.fillStyle = RF.unitLo; g.fillRect(x + 4, b - 4, 4, 4);
  }
  function drawCableTray(g, x, w) {
    const y = FLOOR_TOP - 5;
    g.fillStyle = RF.ductLo; g.fillRect(x, y, w, 3); g.fillStyle = RF.duct; g.fillRect(x, y, w, 1);
    g.fillStyle = "#1A1D26"; for (let k = x + 4; k < x + w; k += 10) g.fillRect(k, y + 1, 1, 2);
  }
  function drawRoofFront(g, bx, z) {
    drawVent(g, bx + 44); drawVent(g, bx + 236);
    if (z === 0) { drawCableTray(g, bx + 120, 140); drawHoseBox(g, bx + 300); }
    if (z === 1) { drawSkylight(g, bx + 150); drawVent(g, bx + 330); }
    if (z === 2) { drawCableTray(g, bx + 20, 100); drawSkylight(g, bx + 280); }
    if (z === 3) { drawHoseBox(g, bx + 24); for (let k = 0; k < 6; k++) HELI.push({ x: bx + 120 + k * 32, y: FLOOR_TOP + 2 }); }
  }

  const SHOPS = [
    [{ sign: "NEWS", colour: "#2F5A8A" }, { sign: "CHIPS", colour: "#8A2F2F", lit: true }, { sign: "TO LET", colour: "#5A5F6A", tag: "#4FC9A8" }],
    [{ sign: "CAFE", colour: "#7A5A1E", awning: true }, { sign: "BOOKIES", colour: "#2F6E4A" }, { sign: "BARBER", colour: "#5A2F7A" }],
    [{ sign: "KEBAB", colour: "#8A2F2F", lit: true }, { sign: "PHONES", colour: "#2F5A8A" }, { sign: "VAPES", colour: "#5A2F7A", tag: "#F0B838" }],
    [{ sign: "PUB", colour: "#2F6E4A", lit: true }, { sign: "NEWS", colour: "#2F5A8A" }, { sign: "TO LET", colour: "#5A5F6A" }]
  ];

  function buildMid() {
    midLayer = mkLayer(MID_ZONE * ZONES + W, FLOOR_TOP);
    const g = midLayer.getContext("2d");
    // sky shows through above the buildings: leave transparent, the far layer sits behind
    for (let z = 0; z < ZONES; z++) {
      const bx = z * MID_ZONE, sh = SHOPS[z % SHOPS.length];
      if (LV().theme === "office") continue;    // interiors live on the front layer; the clear mid lets the windows see the skyline
      if (LV().theme === "basement") { drawBasementWall(g, bx, z); continue; }
      if (LV().theme === "roof") { drawRoofMid(g, bx, z); continue; }
      drawShop(g, bx, 48, sh[0]);
      drawShop(g, bx + 48, 48, sh[1]);
      drawAlley(g, bx + 96, 8);
      drawHMRC(g, bx + 104, 112);
      drawShop(g, bx + 216, 48, sh[2]);
      drawOffice(g, bx + 264, 56);
      g.fillStyle = "#0F141E"; [48, 96, 104, 216, 264].forEach(function (px) { g.fillRect(bx + px, 34, 1, FLOOR_TOP - 34); });   // party walls
    }
    if (LV().theme === "street") drawOffice(g, ZONES * MID_ZONE, ZONE_W - MID_ZONE);   // end cap past the last street
    if (LV().theme === "basement") { g.fillStyle = BS.wall; g.fillRect(ZONES * MID_ZONE, 0, ZONE_W - MID_ZONE, FLOOR_TOP); drawPipes(g, ZONES * MID_ZONE, ZONE_W - MID_ZONE); }
    if (LV().theme === "roof") { const cx = ZONES * MID_ZONE; g.fillStyle = RF.parapetLo; g.fillRect(cx, 98, ZONE_W - MID_ZONE, FLOOR_TOP - 98); g.fillStyle = RF.parapet; g.fillRect(cx, 101, ZONE_W - MID_ZONE, FLOOR_TOP - 101); g.fillStyle = RF.coping; g.fillRect(cx, 98, ZONE_W - MID_ZONE, 3); g.fillStyle = RF.snow; g.fillRect(cx, 96, ZONE_W - MID_ZONE, 2); drawAirCon(g, cx + 20, 40, 26); }
  }

  function buildFront() {
    frontLayer = mkLayer(WORLD_W, FLOOR_TOP);
    const g = frontLayer.getContext("2d");
    for (let z = 0; z < ZONES; z++) {
      const bx = z * ZONE_W;
      if (LV().theme === "office") { drawOfficeInterior(g, bx); continue; }
      if (LV().theme === "basement") { drawBasementFront(g, bx); continue; }
      if (LV().theme === "roof") { drawRoofFront(g, bx, z); continue; }
      drawLamp(g, bx + 30); drawLamp(g, bx + 230);
      if (z % 2 === 0) drawPhoneBox(g, bx + 110); else drawBusStop(g, bx + 118);
      drawPostBox(g, bx + 300);
      drawBench(g, bx + 360);
    }
  }

  function drawNeon(s) {
    const x = Math.round(s.x - S.camX * MID_F);
    if (x < -80 || x > W + 80) return;
    const t = S.tick;
    let a = 0.86 + 0.14 * Math.sin(t * 0.05 + s.phase);
    const fl = (t + Math.floor(s.phase * 40)) % 263;
    if (fl < 3 || (fl > 8 && fl < 10)) a *= 0.3;          // the tube stutters now and then
    const tw = textW(s.text, s.sc), th = 7 * s.sc;
    ctx.fillStyle = "rgba(43,240,160," + (0.09 * a).toFixed(3) + ")"; ctx.fillRect(x - tw / 2 - 16, s.y - 13, tw + 32, th + 26);
    ctx.fillStyle = "rgba(43,240,160," + (0.14 * a).toFixed(3) + ")"; ctx.fillRect(x - tw / 2 - 7, s.y - 6, tw + 14, th + 12);
    ctx.globalAlpha = 0.42 * a;
    drawTextC(ctx, s.text, x + 1, s.y, "#19C97F", s.sc); drawTextC(ctx, s.text, x - 1, s.y, "#19C97F", s.sc);
    drawTextC(ctx, s.text, x, s.y + 1, "#19C97F", s.sc); drawTextC(ctx, s.text, x, s.y - 1, "#19C97F", s.sc);
    ctx.globalAlpha = a;
    drawTextC(ctx, s.text, x, s.y, "#8CFFD1", s.sc);
    ctx.globalAlpha = 1;
    // spill onto the stone below the sign
    ctx.fillStyle = "rgba(43,240,160," + (0.05 * a).toFixed(3) + ")"; ctx.fillRect(x - 40, s.y + th + 6, 80, FLOOR_TOP - (s.y + th + 6));
  }

  function drawBackground() {
    if (!midLayer) { seed = 20260131 + S.level * 7919; buildFar(); buildMid(); buildFront(); }
    const farX = Math.round(S.camX * 0.45);
    ctx.drawImage(farLayer, farX, 0, W, FLOOR_TOP, 0, 0, W, FLOOR_TOP);
    if (Math.floor(S.tick / 32) % 2 === 0) {
      ctx.fillStyle = "#FF3B3B";
      BLINK_FAR.forEach(function (b) { const px = b.x - farX; if (px >= 0 && px < W) ctx.fillRect(px, b.y, 1, 1); });
    }
    const midX = Math.round(S.camX * MID_F), nx = Math.round(S.camX);
    ctx.drawImage(midLayer, midX, 0, W, FLOOR_TOP, 0, 0, W, FLOOR_TOP);
    if (Math.floor((S.tick + 16) / 28) % 2 === 0) {
      ctx.fillStyle = "#FF3B3B";
      BLINK_NEAR.forEach(function (b) { const px = b.x - midX; if (px >= 0 && px < W) ctx.fillRect(px, b.y, 1, 1); });
    }
    NEON.forEach(drawNeon);
    ctx.drawImage(frontLayer, nx, 0, W, FLOOR_TOP, 0, 0, W, FLOOR_TOP);
    // the backs of the HMRC letters: a green halo that breathes, and goes out letter by letter once the run is won
    BACKSIGN.forEach(function (b, i) {
      const px = b.x - midX; if (px < -80 || px > W + 80) return;
      let a = 0.8 + 0.2 * Math.sin(S.tick * 0.05 + i);
      if (S.signOut) {
        /* the last letter goes first; each one flickers for half a second before it dies */
        const at = SIGN_OUT_AT + SIGN_OUT_GAP * (BACKSIGN.length - 1 - i);
        if (S.signT > at) a = 0;
        else if (S.signT > at - 30) a = a * (Math.floor(S.tick / 3) % 2 ? 0.25 : 1);
      }
      if (a <= 0) return;
      ctx.fillStyle = "rgba(43,240,160," + (0.05 * a).toFixed(3) + ")"; ctx.fillRect(px - 10, b.y - 10, b.w + 20, b.h + 20);
      ctx.fillStyle = "rgba(43,240,160," + (0.14 * a).toFixed(3) + ")";   // light leaking round the frame, not through it
      ctx.fillRect(px - 4, b.y - 4, b.w + 8, 4); ctx.fillRect(px - 4, b.y + b.h, b.w + 8, 4); ctx.fillRect(px - 4, b.y, 4, b.h); ctx.fillRect(px + b.w, b.y, 4, b.h);
      ctx.fillStyle = "rgba(140,255,209," + (0.55 * a).toFixed(3) + ")"; ctx.fillRect(px - 1, b.y - 1, b.w + 2, 1); ctx.fillRect(px - 1, b.y + b.h, b.w + 2, 1); ctx.fillRect(px - 1, b.y, 1, b.h); ctx.fillRect(px + b.w, b.y, 1, b.h);
    });
    // fairy lights on the office tree cycle through four colours
    const FC = ["#FF5A5A", "#5CE39A", "#FFD866", "#6FB6E8"], fph = Math.floor(S.tick / 14);
    FAIRY.forEach(function (f) { const px = f.x - nx; if (px < 0 || px >= W) return; ctx.fillStyle = FC[(f.c + fph) % 4]; ctx.fillRect(px, f.y, 1, 1); });

    // the floor is drawn per street so the surface swaps at the zone edge during the GO scroll
    const z0 = clamp(Math.floor(S.camX / ZONE_W), 0, ZONES - 1), z1 = clamp(Math.floor((S.camX + W - 1) / ZONE_W), 0, ZONES - 1);
    for (let z = z0; z <= z1; z++) {
      const x0 = Math.max(0, Math.round(z * ZONE_W - S.camX)), x1 = Math.min(W, Math.round((z + 1) * ZONE_W - S.camX));
      if (x1 <= x0) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, FLOOR_TOP - 4, x1 - x0, H - FLOOR_TOP + 4); ctx.clip();
      if (LV().theme === "office") drawOfficeFloor(nx); else if (LV().theme === "basement") drawBasementFloor(nx); else if (LV().theme === "roof") drawRoofFloor(nx, z); else drawStreetFloor(nx);
      ctx.restore();
    }
  }

  function drawOfficeFloor(nx) {
    // skirting, carpet tiles, a darker walkway strip where the road would be
    ctx.fillStyle = OF.dado; ctx.fillRect(0, FLOOR_TOP - 4, W, 4);
    ctx.fillStyle = OF.wallHi; ctx.fillRect(0, FLOOR_TOP - 4, W, 1);
    ctx.fillStyle = "#2F3A52"; ctx.fillRect(0, FLOOR_TOP, W, FLOOR_BOT - FLOOR_TOP + 6);
    const off = Math.floor(S.camX / 16);
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    for (let i = -1; i < 22; i++) for (let j = 0; j < 5; j++) {
      if ((i + off + j) % 2) continue;
      ctx.fillRect(Math.round(i * 16 - (S.camX % 16)), FLOOR_TOP + j * 16, 16, 16);
    }
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let i = -1; i < 22; i++) ctx.fillRect(Math.round(i * 16 - (S.camX % 16)), FLOOR_TOP, 1, FLOOR_BOT - FLOOR_TOP + 6);
    for (let j = 1; j < 5; j++) ctx.fillRect(0, FLOOR_TOP + j * 16, W, 1);
    // cool pools under the strip lights
    STRIPS.forEach(function (lx) {
      const px = lx - nx; if (px < -40 || px > W + 40) return;
      ctx.fillStyle = "rgba(200,220,255,0.05)"; ctx.fillRect(px - 24, FLOOR_TOP, 48, 30);
      ctx.fillStyle = "rgba(200,220,255,0.04)"; ctx.fillRect(px - 14, FLOOR_TOP, 28, 16);
    });
    ctx.fillStyle = "#1E2536"; ctx.fillRect(0, FLOOR_BOT + 6, W, H - FLOOR_BOT - 6);
    ctx.fillStyle = "#3A4560"; ctx.fillRect(0, FLOOR_BOT + 6, W, 1);
    ctx.fillStyle = "#E1B93A"; for (let i = 0; i < 12; i++) ctx.fillRect(Math.round(i * 30 - (S.camX % 30)), FLOOR_BOT + 10, 6, 1);   // cable trunking studs
  }

  function drawBasementFloor(nx) {
    // yellow line at the wall base (a striped one shimmered as the camera panned), concrete slabs, a drain and puddles, a darker walkway strip below
    ctx.fillStyle = BS.hazard; ctx.fillRect(0, FLOOR_TOP - 4, W, 4);
    ctx.fillStyle = BS.hazardDark; ctx.fillRect(0, FLOOR_TOP - 4, W, 1);
    ctx.fillStyle = BS.concrete; ctx.fillRect(0, FLOOR_TOP, W, FLOOR_BOT - FLOOR_TOP + 6);
    ctx.fillStyle = BS.concreteLine;
    for (let i = -1; i < 10; i++) ctx.fillRect(Math.round(i * 40 - (S.camX % 40)), FLOOR_TOP, 1, FLOOR_BOT - FLOOR_TOP + 6);
    ctx.fillRect(0, FLOOR_TOP + 36, W, 1);
    // puddles and a drain at fixed world spots per stretch
    for (let z = 0; z < ZONES; z++) {
      const bx = z * ZONE_W - nx;
      [[70, 8, 26], [212, 30, 34], [318, 50, 18]].forEach(function (pp, i) {
        const px = bx + pp[0]; if (px < -60 || px > W + 60) return;
        ctx.fillStyle = BS.puddle; ctx.fillRect(px, FLOOR_TOP + pp[1], pp[2], 6);
        ctx.fillRect(px + 4, FLOOR_TOP + pp[1] - 2, pp[2] - 8, 2); ctx.fillRect(px + 3, FLOOR_TOP + pp[1] + 6, pp[2] - 6, 2);
        ctx.fillStyle = BS.puddleHi; ctx.fillRect(px + 3, FLOOR_TOP + pp[1] + 1, Math.max(2, (pp[2] >> 1) - 2), 1);
      });
      const dx = bx + 150; if (dx > -20 && dx < W + 20) { ctx.fillStyle = BS.drain; ctx.fillRect(dx, FLOOR_TOP + 44, 16, 6); ctx.fillStyle = BS.concreteLine; for (let k = 0; k < 4; k++) ctx.fillRect(dx + 2 + k * 4, FLOOR_TOP + 45, 1, 4); }
    }
    // warm pools under the strip tubes
    STRIPS.forEach(function (lx) {
      const px = lx - nx; if (px < -40 || px > W + 40) return;
      ctx.fillStyle = "rgba(244,240,220,0.05)"; ctx.fillRect(px - 30, FLOOR_TOP, 60, 34);
      ctx.fillStyle = "rgba(244,240,220,0.04)"; ctx.fillRect(px - 16, FLOOR_TOP, 32, 18);
    });
    ctx.fillStyle = "#1C1E24"; ctx.fillRect(0, FLOOR_BOT + 6, W, H - FLOOR_BOT - 6);
    ctx.fillStyle = BS.hazard; ctx.fillRect(0, FLOOR_BOT + 8, W, 1);
  }

  function drawRoofFloor(nx, z) {
    // felt with grit, snow patches, the helipad on the last stretch, then the parapet and the drop
    ctx.fillStyle = RF.parapetLo; ctx.fillRect(0, FLOOR_TOP - 4, W, 4); ctx.fillStyle = RF.unitLo; ctx.fillRect(0, FLOOR_TOP - 4, W, 1);
    ctx.fillStyle = RF.felt; ctx.fillRect(0, FLOOR_TOP, W, FLOOR_BOT - FLOOR_TOP + 6);
    ctx.fillStyle = RF.grit;
    for (let i = -1; i < 22; i++) for (let j = 0; j < 5; j++) { if ((i + Math.floor(S.camX / 16) + j) % 3) continue; ctx.fillRect(Math.round(i * 16 - (S.camX % 16)), FLOOR_TOP + j * 16, 16, 16); }
    ctx.fillStyle = "rgba(0,0,0,0.12)"; for (let i = -1; i < 12; i++) ctx.fillRect(Math.round(i * 40 - (S.camX % 40)), FLOOR_TOP, 1, FLOOR_BOT - FLOOR_TOP + 6);
    const bx = z * ZONE_W - nx;
    if (z === ZONES - 1) {   // helipad: a yellow ring and an H, centred on the boss's spot
      const cx = bx + 250, cy = FLOOR_TOP + 40, rx = 60, ry = 26;
      for (let y = -ry; y <= ry; y++) {
        const hw = Math.sqrt(1 - (y / ry) * (y / ry)) * rx, hw2 = Math.sqrt(Math.max(0, 1 - (y / (ry - 4)) * (y / (ry - 4)))) * (rx - 8);
        ctx.fillStyle = RF.heli; ctx.fillRect(Math.round(cx - hw), cy + y, Math.round(hw - hw2), 1); ctx.fillRect(Math.round(cx + hw2), cy + y, Math.round(hw - hw2), 1);
      }
      ctx.fillStyle = RF.heli; ctx.fillRect(cx - 14, cy - 12, 5, 24); ctx.fillRect(cx + 9, cy - 12, 5, 24); ctx.fillRect(cx - 10, cy - 2, 20, 4);
    }
    // snow patches at fixed spots per stretch
    [[30, 6, 26, 5], [140, 44, 34, 6], [300, 20, 22, 4], [220, 62, 30, 5]].forEach(function (sp) {
      const px = bx + sp[0]; if (px < -60 || px > W + 60) return;
      ctx.fillStyle = RF.snow; ctx.fillRect(px, FLOOR_TOP + sp[1], sp[2], sp[3]); ctx.fillRect(px + 4, FLOOR_TOP + sp[1] - 1, sp[2] - 8, 1); ctx.fillRect(px + 3, FLOOR_TOP + sp[1] + sp[3], sp[2] - 6, 1);
      ctx.fillStyle = RF.snowLo; ctx.fillRect(px + 2, FLOOR_TOP + sp[1] + sp[3] - 1, sp[2] - 4, 1);
    });
    // helipad edge lights
    if (Math.floor(S.tick / 20) % 2 === 0) { ctx.fillStyle = C.amber; HELI.forEach(function (h) { const px = h.x - nx; if (px >= 0 && px < W) ctx.fillRect(px, h.y, 2, 2); }); }
    // parapet along the bottom, snow on the coping, the drop beyond
    ctx.fillStyle = RF.parapet; ctx.fillRect(0, FLOOR_BOT + 6, W, H - FLOOR_BOT - 6);
    ctx.fillStyle = RF.coping; ctx.fillRect(0, FLOOR_BOT + 6, W, 3); ctx.fillStyle = RF.snow; ctx.fillRect(0, FLOOR_BOT + 5, W, 2);
    ctx.fillStyle = RF.parapetLo; for (let i = -1; i < 14; i++) ctx.fillRect(Math.round(i * 24 - (S.camX % 24)), FLOOR_BOT + 10, 1, H - FLOOR_BOT - 10);
    ctx.fillStyle = "#0B0F1E"; ctx.fillRect(0, H - 4, W, 4);
    if (S.gust > 0 && S.gust < 80) { ctx.fillStyle = "rgba(236,242,250,0.06)"; ctx.fillRect(0, FLOOR_TOP, W, FLOOR_BOT - FLOOR_TOP + 6); }
  }

  function drawStreetFloor(nx) {
    // kerb and pavement, lighter far, darker near
    ctx.fillStyle = C.kerb; ctx.fillRect(0, FLOOR_TOP - 4, W, 4);
    ctx.fillStyle = "#8A909E"; ctx.fillRect(0, FLOOR_TOP - 4, W, 1);
    ctx.fillStyle = C.paveFar; ctx.fillRect(0, FLOOR_TOP, W, 26);
    ctx.fillStyle = C.pave; ctx.fillRect(0, FLOOR_TOP + 26, W, FLOOR_BOT - FLOOR_TOP - 26 + 6);
    // paving slabs: joints plus a faint checker so the ground has grain
    const slabOff = Math.floor(S.camX / 32);
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let i = -1; i < 12; i++) for (let j = 0; j < 3; j++) {
      if ((i + slabOff + j) % 2) continue;
      ctx.fillRect(Math.round(i * 32 - (S.camX % 32)), FLOOR_TOP + j * 26, 32, 26);
    }
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    for (let i = -1; i < 12; i++) { const jx = Math.round(i * 32 - (S.camX % 32)); ctx.fillRect(jx, FLOOR_TOP, 1, FLOOR_BOT - FLOOR_TOP + 6); }
    ctx.fillRect(0, FLOOR_TOP + 26, W, 1); ctx.fillRect(0, FLOOR_TOP + 52, W, 1);
    // pools of lamplight and neon on the pavement
    LAMPS.forEach(function (lx) {
      const px = lx - nx; if (px < -40 || px > W + 40) return;
      ctx.fillStyle = "rgba(255,196,96,0.07)"; ctx.fillRect(px - 26, FLOOR_TOP, 52, 34);
      ctx.fillStyle = "rgba(255,196,96,0.06)"; ctx.fillRect(px - 14, FLOOR_TOP, 28, 18);
    });
    NEON.forEach(function (s) { const px = Math.round(s.x - S.camX * MID_F); if (px < -60 || px > W + 60) return; ctx.fillStyle = "rgba(43,240,160,0.05)"; ctx.fillRect(px - 44, FLOOR_TOP, 88, 22); });
    ctx.fillStyle = C.road; ctx.fillRect(0, FLOOR_BOT + 6, W, H - FLOOR_BOT - 6);
    ctx.fillStyle = "#E1B93A"; for (let i = 0; i < 12; i++) ctx.fillRect(Math.round(i * 30 - (S.camX % 30)), FLOOR_BOT + 8, 14, 1);
  }

  function shadow(x, y, w) {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(sx(x) - Math.round(w / 2), Math.round(y) - 1, Math.round(w), 3);
  }

  function drawBin(b) {
    const x = sx(b.x), y = Math.round(b.y);
    const theme = themeAt(b.x), office = theme === "office", base = theme === "basement", roof = theme === "roof";
    const dark = office ? "#1E3A5C" : base ? BS.boxDark : roof ? RF.heliLo : C.binDark, body = office ? "#2F5A8A" : base ? BS.box : roof ? RF.heli : C.bin, lid = office ? "#152B45" : base ? BS.boxDark : roof ? RF.heliLo : "#0B2018";
    if (b.alive) {
      shadow(b.x, b.y, 12);
      ctx.fillStyle = dark; ctx.fillRect(x - 6, y - 16, 12, 16);
      ctx.fillStyle = body; ctx.fillRect(x - 5, y - 15, 10, 13);
      ctx.fillStyle = lid; ctx.fillRect(x - 6, y - 17, 12, 2);
      if (office) { ctx.fillStyle = C.paper; ctx.fillRect(x - 3, y - 17, 6, 1); ctx.fillRect(x - 2, y - 9, 4, 1); ctx.fillRect(x - 1, y - 11, 2, 1); ctx.fillRect(x - 1, y - 7, 2, 1); }   // paper poking out, recycle mark
      else if (base) { ctx.fillStyle = BS.label; ctx.fillRect(x - 3, y - 11, 6, 3); ctx.fillStyle = "#C0392B"; ctx.fillRect(x - 2, y - 10, 1, 1); }   // archive box label
      else if (roof) { ctx.fillStyle = "#1A1A1A"; ctx.fillRect(x - 3, y - 11, 6, 1); ctx.fillRect(x - 3, y - 8, 6, 1); ctx.fillStyle = RF.snow; ctx.fillRect(x - 5, y - 18, 10, 1); }   // grit bin, snow on the lid
      else { ctx.fillStyle = C.paper; ctx.fillRect(x - 2, y - 10, 4, 1); ctx.fillRect(x - 2, y - 8, 4, 1); }
    } else {
      ctx.fillStyle = dark; ctx.fillRect(x - 8, y - 4, 16, 3); ctx.fillRect(x - 3, y - 7, 5, 3);
    }
  }

  function drawPickup(k) {
    const x = sx(k.x), y = Math.round(k.y - k.z);
    shadow(k.x, k.y, 8);
    const bob = k.z === 0 ? Math.round(Math.sin(k.t * 0.15) * 1.5) : 0;
    ctx.fillStyle = C.paper; ctx.fillRect(x - 4, y - 10 + bob, 8, 9);
    ctx.fillStyle = C.ink; ctx.fillRect(x - 2, y - 8 + bob, 4, 1); ctx.fillRect(x - 2, y - 6 + bob, 4, 1); ctx.fillRect(x - 2, y - 4 + bob, 3, 1);
    ctx.fillStyle = C.red; ctx.fillRect(x + 1, y - 9 + bob, 2, 2);
  }

  function drawProjectile(q) {
    if (q.delay > 0) return;
    const x = sx(q.x), y = Math.round(q.y - q.z);
    shadow(q.x, q.y, 6);
    if (q.kind === "notice") {   // a discrepancy notice: red edged, spinning
      const tilt = Math.floor(q.life / 5) % 2;
      ctx.fillStyle = C.red; ctx.fillRect(x - 4, y - 6 + tilt, 8, 7);
      ctx.fillStyle = C.paper; ctx.fillRect(x - 3, y - 5 + tilt, 6, 5);
      ctx.fillStyle = C.red; ctx.fillRect(x - 2, y - 4 + tilt, 4, 1); ctx.fillRect(x - 2, y - 2 + tilt, 3, 1);
      return;
    }
    if (q.kind === "box") {   // a box file, spinning
      const tilt = Math.floor(q.life / 6) % 2;
      ctx.fillStyle = "#5A4128"; ctx.fillRect(x - 5, y - 6 + tilt, 10, 7);
      ctx.fillStyle = "#7A5A3A"; ctx.fillRect(x - 4, y - 5 + tilt, 8, 5);
      ctx.fillStyle = C.paper; ctx.fillRect(x - 2, y - 4 + tilt, 4, 2);
      return;
    }
    ctx.fillStyle = C.paper; ctx.fillRect(x - 4, y - 5, 7, 6);
    ctx.fillStyle = C.ink; ctx.fillRect(x - 3, y - 3, 4, 1); ctx.fillRect(x - 3, y - 1, 3, 1);
  }

  function walkPose(anim) { return ["walkA", "idle", "walkC", "idle"][Math.floor(anim / 6) % 4]; }
  function walkBob(anim) { return Math.floor(anim / 6) % 2 === 1 ? 1 : 0; }

  function poseFor(e) {
    const st = e.state;
    if (e.kind === "player" && (S.mode === "cleared" || S.mode === "won")) return Math.floor(S.t / 18) % 2 ? "cheer2" : "cheer";
    if (e.kind === "player") {
      switch (st) {
        case "walk": return walkPose(e.anim);
        case "attack": { const a = ATK[e.atk]; if (e.st <= a.startup) return e.atk === 2 ? "windup" : "grab"; return ["punch1", "punch2", "heavy"][e.atk]; }
        case "jump": return e.jumpAtk ? "kick" : "jump";
        case "serve": return e.st < 4 ? "grab" : "serve";
        case "hitstun": case "knockdown": return "hurt";
        case "lie": return "lying";
        case "getup": return "kneel";
        case "grab": return (e.grabHits > 0 && e.st < 8) ? "knee" : "grab";
        default: return "idle";
      }
    }
    switch (st) {
      case "approach": return walkPose(e.anim);
      case "windup": return "windup";
      case "strike": return e.T.thrower ? "heavy" : "punch1";
      case "hitstun": case "knockdown": case "grabbed": return "hurt";
      case "thrown": case "lie": return "lying";
      case "getup": case "stagger": return "kneel";
      case "served": return "sit";
      default: return "idle";
    }
  }

  function drawBoss(e) {
    const x = sx(e.x), feet = Math.round(e.y), top = feet - 50;
    shadow(e.x, e.y, 44);
    // trolley
    ctx.fillStyle = "#1A1D26"; ctx.fillRect(x - 21, feet - 6, 42, 4);
    ctx.fillStyle = "#0E0E12"; ctx.fillRect(x - 18, feet - 3, 6, 3); ctx.fillRect(x + 12, feet - 3, 6, 3);
    ctx.fillStyle = "#5E6370"; ctx.fillRect(x - 17, feet - 2, 4, 1); ctx.fillRect(x + 13, feet - 2, 4, 1);
    // rack body with rails
    ctx.fillStyle = "#171A22"; ctx.fillRect(x - 20, top, 40, 44);
    ctx.fillStyle = "#2A2F3A"; ctx.fillRect(x - 18, top + 2, 36, 40);
    ctx.fillStyle = "#3A4050"; ctx.fillRect(x - 18, top + 2, 36, 1); ctx.fillRect(x - 18, top + 2, 1, 40); ctx.fillRect(x - 17, top + 22, 34, 1);
    ctx.fillStyle = "#5E6370"; for (let k = 0; k < 5; k++) { ctx.fillRect(x - 16, top + 6 + k * 4, 1, 1); ctx.fillRect(x + 15, top + 6 + k * 4, 1, 1); }
    // screen
    const sx0 = x - 14, sy0 = top + 4, sw = 28, sh = 16;
    ctx.fillStyle = "#0B0D12"; ctx.fillRect(sx0, sy0, sw, sh);
    const st = e.state;
    if (st === "arrive" || st === "reboot") {
      const frac = 1 - (e.timer / (st === "arrive" ? 120 : 110));
      ctx.fillStyle = "#19C97F"; ctx.fillRect(sx0 + 3, sy0 + 7, Math.round((sw - 6) * clamp(frac, 0, 1)), 2);
      ctx.fillStyle = "#0F5A3A"; for (let k = 0; k < 3; k++) ctx.fillRect(sx0 + 3, sy0 + 2 + k * 2, 6 + k * 4, 1);
    } else if (st === "scan") {
      const ex = sx0 + 4 + Math.round((Math.sin(S.tick * 0.08) * 0.5 + 0.5) * (sw - 12));
      ctx.fillStyle = "#0F5A3A"; ctx.fillRect(sx0 + 2, sy0 + 7, sw - 4, 2);
      ctx.fillStyle = "#5CE39A"; ctx.fillRect(ex, sy0 + 5, 4, 6); ctx.fillStyle = "#0B0D12"; ctx.fillRect(ex + 1, sy0 + 7, 2, 2);
      if (e.timer < 30 && Math.floor(S.tick / 4) % 2 === 0) { ctx.fillStyle = C.red; ctx.fillRect(sx0 + 2, sy0 + 2, sw - 4, 1); ctx.fillRect(sx0 + 2, sy0 + sh - 3, sw - 4, 1); }
    } else if (st === "vent") {
      for (let k = 0; k < 6; k++) { ctx.fillStyle = (k + Math.floor(S.tick / 3)) % 2 ? "#F45F26" : "#FFC93C"; ctx.fillRect(sx0 + 2 + ((S.tick * (k + 1)) % 9), sy0 + 2 + k * 2, 10 + (k * 3) % 12, 1); }
      // side vents open, glowing
      ctx.fillStyle = "#F45F26"; ctx.fillRect(x - 24, top + 8, 4, 30); ctx.fillRect(x + 20, top + 8, 4, 30);
      ctx.fillStyle = "rgba(244,95,38,0.18)"; ctx.fillRect(x - 32, top + 4, 12, 40); ctx.fillRect(x + 20, top + 4, 12, 40);
      // fans spinning
      const f = Math.floor(S.tick / 2) % 2; ctx.fillStyle = "#8A93AB";
      [top + 26, top + 34].forEach(function (fy) { if (f) { ctx.fillRect(x - 6, fy, 12, 1); } else { ctx.fillRect(x - 1, fy - 5, 2, 11); } });
    } else if (st === "stagger") {
      ctx.fillStyle = "#2B4FD6"; ctx.fillRect(sx0, sy0, sw, sh);
      ctx.fillStyle = "#EDF3EE"; ctx.fillRect(sx0 + 3, sy0 + 3, 14, 1); ctx.fillRect(sx0 + 3, sy0 + 6, 20, 1); ctx.fillRect(sx0 + 3, sy0 + 9, 10, 1); ctx.fillRect(sx0 + 3, sy0 + 12, 16, 1);
    } else if (st === "served") {
      ctx.fillStyle = "#0B0D12"; ctx.fillRect(sx0, sy0, sw, sh);
      ctx.fillStyle = "#19C97F"; drawTextC(ctx, "NFA", x, sy0 + 5, "#19C97F", 1);
    }
    // LED rows
    for (let k = 0; k < 8; k++) {
      const on = st === "stagger" ? false : ((S.tick >> 3) + k * 3) % 5 !== 0;
      ctx.fillStyle = on ? (k % 3 === 0 ? C.amber : "#5CE39A") : "#1A2A22"; ctx.fillRect(x - 15 + k * 4, top + 26, 2, 1); ctx.fillRect(x - 15 + k * 4, top + 30, 2, 1);
    }
    ctx.fillStyle = "#3A4050"; ctx.fillRect(x - 14, top + 36, 28, 4); ctx.fillStyle = "#5E6370"; ctx.fillRect(x - 12, top + 37, 24, 1);
    // snow on top
    ctx.fillStyle = "#D9DEE6"; ctx.fillRect(x - 19, top - 1, 38, 2); ctx.fillRect(x - 12, top - 2, 10, 1); ctx.fillRect(x + 4, top - 2, 8, 1);
    if (e.flash > 0) { ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(x - 20, top, 40, 44); }
    // health while venting, serve timer while crashed
    if (st === "vent") {
      const bw = 40, frac = e.hp / e.maxhp;
      ctx.fillStyle = "#101318"; ctx.fillRect(x - bw / 2 - 1, top - 10, bw + 2, 4);
      ctx.fillStyle = frac < 0.3 ? C.red : C.amber; ctx.fillRect(x - bw / 2, top - 9, Math.round(bw * frac), 2);
    } else if (st === "stagger") {
      const bw = 40, frac = e.stag / 240;
      ctx.fillStyle = "#101318"; ctx.fillRect(x - bw / 2 - 1, top - 10, bw + 2, 4);
      ctx.fillStyle = frac < 0.3 ? C.red : C.cyan; ctx.fillRect(x - bw / 2, top - 9, Math.round(bw * frac), 2);
    }
    if (S.showBoxes) { ctx.fillStyle = C.hurtbox; ctx.fillRect(x - e.w / 2, feet - e.h, e.w, e.h); }
  }

  function drawFigure(e) {
    if (e.T && e.T.boss) { drawBoss(e); return; }
    const palName = e.kind === "player" ? "player" : e.kind;
    const pose = poseFor(e);
    const flash = e.flash > 0;
    const s = getSprite(pose, flash ? "flash" : palName, e.face);
    const x = sx(e.x), feet = Math.round(e.y - e.z);
    let bob = 0;
    if (pose === "walkA" || pose === "walkC" || (pose === "idle" && (e.state === "walk" || e.state === "approach"))) bob = walkBob(e.anim);

    shadow(e.x, e.y, Math.round(e.w * 1.1));
    ctx.drawImage(s.cv, x - s.ax, feet - s.h + 1 - bob);

    if (e.state === "stagger") {
      const bw = 16, frac = e.stag / TUNE.staggerTicks, top = feet - s.h - 5;
      ctx.fillStyle = "#101318"; ctx.fillRect(x - bw / 2 - 1, top, bw + 2, 4);
      ctx.fillStyle = frac < 0.3 ? C.red : C.amber; ctx.fillRect(x - bw / 2, top + 1, Math.round(bw * frac), 2);
    }
    if (guarded(e)) {   // the raised clipboard
      const gx = x + e.face * 8;
      ctx.fillStyle = C.cyan; ctx.fillRect(gx - 1, feet - e.h + 2, 3, 14);
      ctx.fillStyle = C.paper; ctx.fillRect(gx, feet - e.h + 4, 1, 10);
    }
    if (e.state === "windup") {
      // telegraph: a pulse above the raised fist
      if (Math.floor(e.st / 4) % 2 === 0) { ctx.fillStyle = C.amber; ctx.fillRect(x - e.face * 5 - 1, feet - s.h - 3, 3, 3); }
    }

    if (S.showBoxes) {
      ctx.fillStyle = C.hurtbox; ctx.fillRect(x - e.w / 2, feet - e.h - 6, e.w, e.h + 6);
      let box = null;
      const st = e.state;
      if (st === "attack") { const a = ATK[e.atk]; if (e.st > a.startup && e.st <= a.startup + a.active) box = attackBox(e, a.reach, false); }
      if (st === "jump" && e.jumpAtk && e.z > 3) box = attackBox(e, JUMPKICK.reach, true);
      if (st === "strike" && e.T && !e.T.thrower) box = attackBox(e, e.T.reach, false);
      if (box) { ctx.fillStyle = C.hitbox; ctx.fillRect(sx(box.x), Math.round(box.y - box.z1), Math.round(box.w), Math.round(box.z1 - box.z0)); }
    }
  }

  // the basement's strip light: flickers for half a second, then dies for two. Everything goes to a
  // torch cone around Tally plus the agents' eyes, so their wind-ups have to be read from the dark.
  function drawDark() {
    const off = S.lightOff > 0, flick = !off && S.lightT <= 30 && Math.floor(S.tick / 3) % 2 === 0;
    if (!off && !flick) return;
    const p = S.player, cx = sx(p.x), cy = Math.round(p.y - p.z - 14), rx = 36, ry = 26;
    ctx.fillStyle = off ? "rgba(2,3,6,0.86)" : "rgba(2,3,6,0.55)";
    for (let y = 0; y < H; y++) {
      const dy = (y - cy) / ry;
      if (off && dy > -1 && dy < 1) {
        const hw = Math.floor(Math.sqrt(1 - dy * dy) * rx);
        ctx.fillRect(0, y, cx - hw, 1); ctx.fillRect(cx + hw, y, W - cx - hw, 1);
      } else ctx.fillRect(0, y, W, 1);
    }
    if (off) {
      ctx.fillStyle = "#EDF3EE";   // the agents' eyes
      S.enemies.forEach(function (e) {
        if (e.state === "served" || e.state === "lie" || e.state === "knockdown") return;
        const ex = sx(e.x), ey = Math.round(e.y - e.z - e.h + 5);
        if (ex < -4 || ex > W + 4) return;
        ctx.fillRect(ex + (e.face > 0 ? 0 : -3), ey, 1, 1); ctx.fillRect(ex + (e.face > 0 ? 3 : 0), ey, 1, 1);
      });
    }
  }

  function drawHUD() {
    // top band
    ctx.fillStyle = "rgba(5,8,16,0.72)"; ctx.fillRect(0, 0, W, 30);
    // date + bar
    const idx = clamp(Math.floor(LV().days - S.days), 0, LV().days);
    drawText(ctx, LV().season, 6, 4, C.dim, 1);
    const late = S.days <= Math.min(14, Math.ceil(LV().days * 0.2));
    drawText(ctx, dateStr(idx), 6, 13, late && Math.floor(S.tick / 10) % 2 === 0 ? C.red : C.amber, 1);
    const bx = 6 + textW(dateStr(idx)) + 6, bw = 78, sc = bw / LV().days;   // same bar length every season
    ctx.fillStyle = "#0E121C"; ctx.fillRect(bx - 1, 13, bw + 2, 7);
    ctx.fillStyle = late ? C.red : C.amber; ctx.fillRect(bx, 14, Math.round(clamp(S.days, 0, LV().days) * sc), 5);
    ctx.fillStyle = "#3A4050"; monthTicks().forEach(function (i) { ctx.fillRect(bx + Math.round(i * sc), 14, 1, 5); });
    drawText(ctx, LV().deadline, bx + bw + 4, 13, C.dim, 1);

    // returns
    drawTextR(ctx, "RETURNS " + pad(S.returns, 2) + "/" + quota(S.level), W - 6, 4, C.white, 1);
    drawTextR(ctx, "PENALTIES " + money(S.penalties), W - 6, 13, S.penalties ? C.red : C.dim, 1);
    drawTextR(ctx, LV().name + "  " + (S.zone + 1) + "/" + ZONES, W - 6, 22, C.dim, 1);

    if (S.combo > 1 && S.mode === "play") {
      if (S.combo >= 5) drawTextR(ctx, S.combo + " HITS", W - 6, 38, C.amber, 2);
      else drawTextR(ctx, S.combo + " HITS", W - 6, 40, C.cyan, 1);
    }
    // GO prompt
    if (!S.camLocked && S.mode === "play" && Math.floor(S.tick / 16) % 2 === 0) {
      drawText(ctx, "GO", W - 34, 100, C.amber, 2);
      ctx.fillStyle = C.amber; ctx.beginPath(); ctx.moveTo(W - 8, 102); ctx.lineTo(W - 2, 107); ctx.lineTo(W - 8, 112); ctx.closePath(); ctx.fill();   // tip level with the middle of the letters
    }
    // serve prompt near a kneeling agent
    if (S.mode === "play" && S.level === 0 && S.tip === 0) banner("HIT HIM THREE TIMES", C.amber, 160, 1);
    if (S.mode === "play" && S.level === 0 && S.tip === 1) banner("HE IS DOWN: SERVE HIM", C.green, 160, 1);
    if (S.mode === "play") {
      const tgt = serveTarget(S.player);
      if (tgt && Math.floor(S.tick / 8) % 2 === 0) drawTextC(ctx, "SERVE!", sx(tgt.x), Math.round(tgt.y - tgt.h - 22), C.green, 1);
    }
  }

  function banner(text, col, y, sc) {
    sc = sc || 1;
    const w = textW(text, sc) + 10;
    ctx.fillStyle = "rgba(5,8,16,0.85)"; ctx.fillRect(Math.round(W / 2 - w / 2), y - 3, w, 7 * sc + 6);
    drawTextC(ctx, text, W / 2, y, col, sc);
  }

  /* ---------- title logotype: a 7x9 heavy display face, sheared, fire gradient, hard shadow ---------- */
  const LOGO_FONT = {
    R: ["1111100","1100110","1100011","1100011","1111110","1101100","1100110","1100011","1100011"],
    A: ["0011100","0110110","1100011","1100011","1111111","1100011","1100011","1100011","1100011"],
    G: ["0111110","1100011","1100000","1100000","1101111","1100011","1100011","1100011","0111110"],
    E: ["1111111","1100000","1100000","1111110","1100000","1100000","1100000","1100000","1111111"],
    T: ["1111111","1111111","0011100","0011100","0011100","0011100","0011100","0011100","0011100"],
    X: ["1100011","1100011","0110110","0011100","0011100","0011100","0110110","1100011","1100011"],
    O: ["0111110","1100011","1100011","1100011","1100011","1100011","1100011","1100011","0111110"],
    F: ["1111111","1100000","1100000","1111110","1100000","1100000","1100000","1100000","1100000"],
    P: ["1111110","1100011","1100011","1100011","1111110","1100000","1100000","1100000","1100000"],
    D: ["1111100","1100110","1100011","1100011","1100011","1100011","1100011","1100110","1111100"],
    " ": ["0000000","0000000","0000000","0000000","0000000","0000000","0000000","0000000","0000000"]
  };
  const FIRE = ["#FFF1A8", "#FFE066", "#FFC93C", "#FFA52A", "#FF8424", "#F45F26", "#E24328", "#CC2E2A", "#B0212A"];
  let logoCache = null, logoPixels = [];

  // returns the list of on-pixels for a string in the logo face, with shear applied
  function logoPixelsFor(str, sc, shear) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const g = LOGO_FONT[str[i]]; if (!g) continue;
      for (let r = 0; r < 9; r++) {
        const sk = Math.round((8 - r) * shear);
        for (let c = 0; c < 7; c++) if (g[r][c] === "1") out.push({ x: i * 8 * sc + c * sc + sk, y: r * sc, r: r, sc: sc });
      }
    }
    return out;
  }

  function buildLogo() {
    // TAPE at 4x with shear, RED at 2x in neon above it, centred over it
    const tape = logoPixelsFor("TAPE", 4, 1.4);
    const neon = logoPixelsFor("RED", 2, 0.7);
    const cw = 4 * 8 * 4 + 24, ch = 9 * 4 + 9 * 2 + 20;
    logoCache = mkLayer(cw, ch);
    const g = logoCache.getContext("2d");
    const ox = 8, oyTop = 2, oyTape = 9 * 2 + 8;
    // neon RED: bloom then tube
    g.globalAlpha = 0.45;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { neon.forEach(function (p) { g.fillStyle = "#19C97F"; g.fillRect(ox + 40 + p.x + d[0], oyTop + p.y + d[1], 2, 2); }); });
    g.globalAlpha = 1;
    neon.forEach(function (p) { g.fillStyle = "#8CFFD1"; g.fillRect(ox + 40 + p.x, oyTop + p.y, 2, 2); });
    // TAPE: hard shadow, outline, fire fill, top highlight
    tape.forEach(function (p) { g.fillStyle = "#12060A"; g.fillRect(ox + p.x + 4, oyTape + p.y + 4, 4, 4); });
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      tape.forEach(function (p) { g.fillStyle = "#3A0C12"; g.fillRect(ox + p.x + dx, oyTape + p.y + dy, 4, 4); });
    }
    tape.forEach(function (p) {
      for (let k = 0; k < 4; k++) { g.fillStyle = FIRE[Math.min(8, Math.floor((p.r * 4 + k) * 9 / 36))]; g.fillRect(ox + p.x, oyTape + p.y + k, 4, 1); }
    });
    logoPixels = tape.map(function (p) { return { x: ox + p.x, y: oyTape + p.y }; });
  }

  function drawLogo(x, y) {
    if (!logoCache) buildLogo();
    ctx.drawImage(logoCache, x, y);
    // a sheen sweeps across TAPE every few seconds
    const sweep = ((S.tick * 3) % 520) - 120;
    ctx.fillStyle = "rgba(255,246,214,0.85)";
    logoPixels.forEach(function (p) {
      const d = p.x - (p.y * 0.6) - sweep;
      if (d >= 0 && d < 6) ctx.fillRect(x + p.x, y + p.y, 4, 4);
    });
  }

  /* ---------- Tally Marsh, cut from the key art and pixelated to 74x100 ---------- */
  const hero = new Image();
  let heroReady = false;
  hero.onload = function () { heroReady = true; };
  hero.src = api.base + "img/hero.png";

  function drawAttract() {
    ctx.fillStyle = "rgba(5,8,16,0.72)"; ctx.fillRect(0, 0, W, H);
    if (S.t < 30) { drawInfoCard(); ctx.fillStyle = "rgba(5,8,16," + (1 - S.t / 30).toFixed(2) + ")"; ctx.fillRect(0, 0, W, H); return; }
    drawInfoCard();
  }

  function drawInfoCard() {
    drawLogo(30, 30);
    // Tally Marsh from the key art. His neon rim is painted into the sprite; a lit panel behind him read as a box
    if (heroReady) {
      const hx = 230, hy = 128 - hero.height;
      ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(hx + 10, 126, hero.width - 20, 4);
      ctx.drawImage(hero, hx, hy);
    } else {
      const s = getSprite("heavy", "player", -1);
      ctx.drawImage(s.cv, 236, 118 - s.h * 3, s.w * 3, s.h * 3);
    }

    ctx.fillStyle = C.red; ctx.fillRect(30, 108, 150, 1);
    drawText(ctx, "TALLY MARSH VS HMRC", 30, 114, C.dim, 1);
    // the three lines sit midway between his feet (y=130 with the shadow) and PRESS START: 16 px above, 17 below
    drawTextC(ctx, "KNOCK THEM DOWN  THEN SERVE THE RETURN", W / 2, 146, C.white, 1);
    drawTextC(ctx, "18 RETURNS BY 31 JAN, THEN THREE MORE SEASONS", W / 2, 158, C.amber, 1);
    drawTextC(ctx, "HIT  JUMP  SERVE    WALK INTO THEM TO GRAB", W / 2, 174, C.dim, 1);
    // 14 px tall, with the music hint 10 px under it and that 11 px off the screen edge
    if (Math.floor(S.tick / 24) % 2 === 0) drawTextC(ctx, "PRESS START", W / 2, 198, C.white, 2);
    if (!Bgm.playing() && !Snd.isMuted()) drawTextC(ctx, "TAP OR PRESS A KEY FOR MUSIC", W / 2, 222, C.dim, 1);
  }

  // the penalty card; a filed season and a won run have their celebration (STORY AND CELEBRATION)
  function drawEnd() {
    ctx.fillStyle = "rgba(5,8,16,0.82)"; ctx.fillRect(0, 34, W, H - 34);
    drawTextC(ctx, LV().hours ? "23:59  31 JAN" : LV().deadline + "  23:59", W / 2, 60, C.red, 2);
    drawTextC(ctx, "LATE FILING PENALTY", W / 2, 88, C.white, 1);
    const fine = PENALTIES[Math.min(S.continues, PENALTIES.length - 1)];
    drawTextC(ctx, money(fine), W / 2, 100, C.red, 2);
    drawTextC(ctx, S.returns + " OF " + quota(S.level) + " RETURNS FILED", W / 2, 124, C.dim, 1);
    drawTextC(ctx, "TOTAL PENALTIES  " + money(S.penalties + fine), W / 2, 136, C.dim, 1);
    if (Math.floor(S.tick / 24) % 2 === 0) drawTextC(ctx, "PRESS START TO APPEAL", W / 2, 168, C.white, 1);
    drawTextC(ctx, "+" + Math.min(LV().days / 2, TUNE.continueDays * unitScale()) + " " + unitName() + "  KEEP YOUR RETURNS", W / 2, 180, C.dim, 1);
  }

  /* =====================================================================
     STORY AND CELEBRATION
     Before every season: two captioned panels, then a season card. After it: the
     celebration (the last serve, a paper storm, the FILED stamp, the tally, a grade).
     After the last season: the camera goes back to the HMRC letters as they go dark,
     the celebration, two ending panels and THE END. A panel is a painting in
     img/story/<key>.png when tools/story_art.py has made one (the prompts are in
     docs/ART.md), and the level's own backdrop with its people at 2x until then.
     Everything is timed in ticks; the paper storm has its own generator.
     ===================================================================== */
  const STORY = [
    { place: "THE HIGH STREET", scenes: [
      { key: "l1a", head: "14 NOVEMBER. MARSH AND PARTNERS, LONDON", cam: 0,
        lines: ["TALLY MARSH, PARTNER. EIGHTEEN CLIENTS WHO HAVE", "NOT FILED. ONE DEADLINE: 31 JANUARY, 23:59.", "THE ONLINE PORTAL IS DOWN AGAIN."],
        figs: [["idle", "player", 150, 172, 1]] },
      { key: "l1b", head: "THE HIGH STREET", cam: 400,
        lines: ["THE POSTBOX IS AT THE END OF THE HIGH STREET.", "EVERY HMRC CLERK IN LONDON IS BETWEEN HIM AND IT.", "HE IS NOT HERE TO HURT ANYONE. HE IS HERE TO", "HAND THEM PAPERWORK."],
        figs: [["walkA", "player", 64, 176, 1], ["idle", "clerk", 190, 168, -1], ["idle", "clerk", 226, 176, -1], ["idle", "officer", 268, 172, -1]] }
    ] },
    { place: "THE OFFICE", scenes: [
      { key: "l2a", head: "1 FEBRUARY", cam: 0,
        lines: ["SELF ASSESSMENT: FILED. HE SLEPT FOR AN HOUR.", "THEN TWENTY-FOUR COMPANIES SENT IN THEIR BOOKS.", "CORPORATION TAX, DUE 31 MARCH."],
        figs: [["sit", "player", 150, 174, 1]] },
      { key: "l2b", head: "THE OPEN-PLAN FLOOR", cam: 400,
        lines: ["HMRC HAS SENT COMPLIANCE. THEY WORK IN THREES,", "THEY WEAR LANYARDS, AND THEY HAVE READ YOUR", "ACCOUNTS. NOBODY HAS TAKEN THE TREE DOWN."],
        figs: [["idle", "player", 70, 176, 1], ["idle", "compliance", 196, 168, -1], ["idle", "compliance", 232, 176, -1], ["idle", "compliance", 268, 168, -1]] }
    ] },
    { place: "THE BASEMENT", scenes: [
      { key: "l3a", head: "1 APRIL. A BROWN ENVELOPE", cam: 0,
        lines: ["A COMPLIANCE CHECK. HMRC WANTS TO SEE THE", "RECORDS. THE RECORDS ARE IN HMRC'S OWN BASEMENT,", "AND THEY WOULD RATHER HE DID NOT FIND THEM."],
        figs: [["serve", "player", 130, 174, 1]] },
      { key: "l3b", head: "ARCHIVE B", cam: 800,
        lines: ["THE ARCHIVISTS THROW BOX FILES. THE BAILIFFS", "TAKE YOUR EXCUSES. THE STRIP LIGHT HAS SEEN", "BETTER DAYS. THIRTY RETURNS BY 30 APRIL."],
        figs: [["idle", "player", 70, 176, 1], ["windup", "archivist", 220, 168, -1], ["idle", "bailiff", 266, 176, -1]] }
    ] },
    { place: "THE ROOFTOP", scenes: [
      { key: "l4a", head: "A YEAR LATER. 31 JANUARY, 09:00", cam: 0,
        lines: ["THE LAST DAY COMES ROUND AGAIN. FIFTEEN HOURS,", "TWENTY-SEVEN RETURNS, AND NOWHERE LEFT TO FILE", "THEM BUT THE ROOF OF HMRC ITSELF."],
        figs: [["walkA", "player", 120, 176, 1]] },
      { key: "l4b", head: "THE HELIPAD", cam: 1200,
        lines: ["ON THE HELIPAD WAITS THE ALGORITHM. IT HOLDS", "FIVE OPEN YEARS AND HAS QUESTIONS ABOUT ALL OF", "THEM. ITS HANDLER HAS READ THE MANUAL."],
        figs: [["idle", "player", 70, 176, 1], ["idle", "investigator", 240, 172, -1]] }
    ] }
  ];
  const ENDING = [
    { key: "e1", head: "23:59", cam: 808,
      lines: ["NO FURTHER ACTION. ONE BY ONE THE LETTERS ON", "THE ROOF GO DARK. SOMEWHERE BELOW, A PRINTER", "STOPS."],
      figs: [["idle", "player", 160, 176, 1]] },
    { key: "e2", head: "1 FEBRUARY", cam: 808,
      lines: ["TALLY MARSH SLEPT FOR TWO DAYS.", "THEN THE POST CAME. A BROWN ENVELOPE.", "SECOND PAYMENT ON ACCOUNT, DUE 31 JULY."],
      figs: [["sit", "player", 160, 176, 1]] }
  ];
  STORY.forEach(function (st) { st.scenes.forEach(function (sc) { sc.lines.forEach(function (l) { if (l.length > 50) throw new Error("story line over 50 columns: " + l); }); }); });

  const ART_H = 176;                                   // the painting's band; the captions sit below it
  const CARD_T = 150, PANEL_T = 900, WIPE_T = 16, TYPE_RATE = 2;
  const T_BURST = 30, T_STAMP = 72, T_LAND = 78, T_PANEL = 112, T_TALLY = 150, T_STEP = 18, T_COUNT = 12, T_GRADE = 262, T_DONE = 284, T_AUTO = 1200;
  const SIGN_OUT_AT = 170, SIGN_OUT_GAP = 50, FINAL_T = 420, SIGN_CAM = 808;

  /* the paintings that exist, loaded on the title so a story never waits */
  const ART = {};
  ARTLIST.panels.forEach(function (k) {
    const a = { img: new Image(), ready: false };
    a.img.onload = function () { a.ready = true; };
    a.img.src = api.base + "img/story/" + k + ".png";
    ART[k] = a;
  });
  const heroWin = { img: null, ready: false };
  if (ARTLIST.heroWin) { heroWin.img = new Image(); heroWin.img.onload = function () { heroWin.ready = true; }; heroWin.img.src = api.base + "img/hero-win.png"; }

  /* ---------- the story ---------- */
  function sceneChars(sc) { let n = 0; for (let i = 0; i < sc.lines.length; i++) n += sc.lines[i].length; return n; }
  function startStory() {
    S.story = { scenes: STORY[S.level].scenes, i: 0, chars: 0, t: 0, wipe: 0, then: "card" };
    S.mode = "story"; S.t = 0; S.paused = false;
    Bgm.play(trackForLevel());
    if (NOSTORY) enterPlay();
  }
  function startEnding() {
    S.story = { scenes: ENDING, i: 0, chars: 0, t: 0, wipe: 0, then: "theend" };
    S.mode = "story"; S.t = 0;
    Bgm.play("attract");
  }
  function startCard() { S.mode = "card"; S.t = 0; Snd.whoosh(); }
  function toTitle() { resetRun(); S.mode = "attract"; S.t = 0; Bgm.play("attract"); }
  function storyDone() {
    if (S.story.then === "theend") { S.mode = "theend"; S.t = 0; return; }
    startCard();
  }
  function updateStory() {
    const st = S.story;
    if (st.wipe > 0) {
      st.wipe--;
      if (st.wipe === (WIPE_T >> 1)) {
        if (st.i + 1 >= st.scenes.length) { storyDone(); return; }
        st.i++; st.chars = 0; st.t = 0;
      }
      return;
    }
    st.t++;
    const total = sceneChars(st.scenes[st.i]);
    if (st.chars < total) {
      const before = st.chars;
      st.chars = Math.min(total, st.chars + TYPE_RATE);
      if ((st.chars >> 3) !== (before >> 3)) Snd.type();
    }
    if (st.t > PANEL_T) storyAdvance();
  }
  // A, B or C: the rest of the caption at once, then the next panel
  function storyAdvance() {
    const st = S.story;
    if (!st || st.wipe > 0) return;
    if (st.chars < sceneChars(st.scenes[st.i])) { st.chars = sceneChars(st.scenes[st.i]); return; }
    st.wipe = WIPE_T; Snd.whoosh();
  }
  function storySkip() { storyDone(); }
  function updateCard() {
    if (S.t === CARD_T - 50) Snd.note(784, 0.1);
    if (S.t === CARD_T - 44) Snd.note(1175, 0.24);
    if (S.t >= CARD_T) enterPlay();
  }

  function drawPanelArt(sc, t) {
    const a = ART[sc.key], k = Math.min(1, t / PANEL_T);
    if (a && a.ready) {
      // a slow pan across the painting, which is a little bigger than its band
      const px = Math.round(k * (a.img.width - W)), py = Math.round(k * (a.img.height - ART_H) * 0.5);
      ctx.drawImage(a.img, px, py, W, ART_H, 0, 0, W, ART_H);
      return;
    }
    // until the painting exists: the level's own backdrop, panning, with its people at 2x
    const cam = S.camX;
    S.camX = sc.cam + Math.round(k * 24);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, ART_H); ctx.clip();
    drawBackground();
    (sc.figs || []).forEach(function (f) {
      const sp = getSprite(f[0], f[1], f[4]);
      ctx.drawImage(sp.cv, f[2] - sp.ax * 2, f[3] - sp.h * 2, sp.w * 2, sp.h * 2);
    });
    ctx.fillStyle = "rgba(5,8,15,0.30)"; ctx.fillRect(0, 0, W, ART_H);
    ctx.restore();
    S.camX = cam;
  }
  function drawStoryScreen() {
    ctx.fillStyle = "#05080F"; ctx.fillRect(0, 0, W, H);
    if (S.mode === "card") { drawSeasonCard(); return; }
    if (S.mode === "theend") { drawTheEnd(); return; }
    const st = S.story, sc = st.scenes[Math.min(st.i, st.scenes.length - 1)];
    drawPanelArt(sc, st.t);
    ctx.fillStyle = "#05080F"; ctx.fillRect(0, ART_H, W, H - ART_H);
    ctx.fillStyle = C.red; ctx.fillRect(0, ART_H, W, 1);
    drawText(ctx, sc.head, 8, ART_H + 7, C.amber, 1);
    for (let i = 0; i < st.scenes.length; i++) { ctx.fillStyle = i === st.i ? C.amber : "#3A4050"; ctx.fillRect(W - 8 - (st.scenes.length - i) * 7, ART_H + 8, 4, 4); }
    let left = st.chars;
    for (let k = 0; k < sc.lines.length && left > 0; k++) {
      drawText(ctx, sc.lines[k].slice(0, left), 8, ART_H + 20 + k * 11, C.white, 1);
      left -= sc.lines[k].length;
    }
    if (st.chars >= sceneChars(sc) && Math.floor(S.tick / 24) % 2 === 0) {
      ctx.fillStyle = "#05080F"; ctx.fillRect(W - 116, 5, 111, 11);
      drawTextR(ctx, "A NEXT  START SKIP", W - 8, 7, C.dim, 1);
    }
    // the wipe: eight bars close over the old panel and open on the new one
    if (st.wipe > 0) {
      const half = WIPE_T >> 1, ph = st.wipe > half ? WIPE_T - st.wipe : st.wipe;
      const bh = Math.round(ph * 30 / half);
      ctx.fillStyle = "#05080F";
      for (let b = 0; b < 8; b++) ctx.fillRect(0, b * 30, W, bh);
    }
  }
  function drawSeasonCard() {
    const cam = S.camX; S.camX = 0; drawBackground(); S.camX = cam;
    ctx.fillStyle = "rgba(5,8,15,0.55)"; ctx.fillRect(0, 0, W, H);
    const t = S.t, L = LV(), slide = Math.max(0, 48 - t * 4);
    ctx.fillStyle = "#05080F"; ctx.fillRect(0, 66, W, 100);
    ctx.fillStyle = C.red; ctx.fillRect(0, 66, W, 1); ctx.fillRect(0, 165, W, 1);
    drawTextC(ctx, "SEASON " + (S.level + 1) + " OF " + LEVELS.length, W / 2 - slide, 76, C.dim, 1);
    drawTextC(ctx, L.season, W / 2 + slide, 92, C.green, L.season.length > 15 ? 2 : 3);
    drawTextC(ctx, STORY[S.level].place, W / 2, 128, C.white, 1);
    drawTextC(ctx, quota(S.level) + " RETURNS BY " + L.deadline, W / 2, 144, C.amber, 1);
    if (t > CARD_T - 50 && Math.floor(t / 4) % 4 !== 3) drawTextC(ctx, "FILE!", W / 2, 186, C.amber, 4);
  }

  /* ---------- the celebration ---------- */
  function gradeFor(frac, pens) { return pens > 0 ? "SCRAPED IT" : frac > 0.38 ? "PARTNER MATERIAL" : frac > 0.15 ? "SOLID YEAR" : "CUT IT FINE"; }
  function finishSeason() {
    const L = LV(), spare = Math.max(0, S.days);
    S.season = {
      returns: S.returns, quota: quota(S.level), spare: spare, frac: spare / L.days,
      landed: S.hitsLanded - S.snap.hitsLanded, taken: S.hitsTaken - S.snap.hitsTaken, pens: S.penalties - S.snap.penalties,
      date: dateStr(clamp(Math.floor(L.days - S.days), 0, L.days)), unit: unitName()
    };
    Bgm.stop(400);
    S.papers.length = 0; S.flecks.length = 0;
    S.t = 0;
    if (S.level < LEVELS.length - 1) S.mode = "cleared";
    else { S.mode = "final"; S.signOut = true; S.signT = 0; S.panFrom = S.camX; }
    shake(2);
  }
  function tallyRows() {
    const se = S.season;
    if (S.mode === "won") {
      let total = 0; for (let i = 0; i < LEVELS.length; i++) total += quota(i);
      return [["RETURNS FILED", total, ""], ["FILED AT", -1, se.date], [se.unit + " TO SPARE", Math.floor(se.spare), ""],
        ["PUNCHES LANDED", S.hitsLanded, ""], ["HITS TAKEN", S.hitsTaken, ""], ["PENALTIES", -1, money(S.penalties)]];
    }
    return [["RETURNS FILED", se.returns, " / " + se.quota], [se.unit + " TO SPARE", Math.floor(se.spare), ""],
      ["PUNCHES LANDED", se.landed, ""], ["HITS TAKEN", se.taken, ""], ["PENALTIES", -1, money(se.pens)]];
  }
  function gradeNow() { return S.mode === "won" ? gradeFor(S.season.frac, S.penalties) : gradeFor(S.season.frac, S.season.pens); }
  function updateCelebrate() {
    const t = S.t;
    if (t === T_BURST) { burstPapers(); Snd.whoosh(); }
    if (t === T_STAMP) Snd.whoosh();
    if (t === T_LAND) {
      shake(3); Snd.stamp(); inkFlecks(W / 2, 44);
      if (ARTLIST.filed && !MISSING.filed) Bgm.play("filed");
    }
    if (!(ARTLIST.filed && !MISSING.filed)) {
      /* the chip fanfare, until there is a jingle: four notes up, then a held chord */
      const f = t - T_LAND - 4, NOTES = [523, 659, 784, 1046];
      if (f >= 0 && f < 24 && f % 6 === 0) Snd.note(NOTES[f / 6], 0.12, "square", 0.3);
      if (f === 30) { Snd.note(784, 0.7, "square", 0.22); Snd.note(1046, 0.7, "square", 0.22); Snd.note(1318, 0.7, "triangle", 0.3); }
    }
    if (t === T_PANEL) Snd.whoosh();
    const rows = tallyRows();
    for (let i = 0; i < rows.length; i++) {
      const at = T_TALLY + i * T_STEP;
      if (t === at) Snd.blip(i);
      if (rows[i][1] > 0 && t > at && t <= at + T_COUNT && (t & 1) === 0) Snd.blip(i + 2);
    }
    if (t === T_GRADE) { Snd.stamp(); shake(2); inkFlecks(240, 206); }
    if (t > T_BURST && t < T_DONE + 900 && t % 7 === 0) dropPaper();
    if (t >= T_DONE + T_AUTO) celebrateAdvance(true);
  }
  // Start, or any button: the whole tally at once, then on
  function celebrateAdvance(start) {
    if (S.t < T_DONE) { if (S.t < T_BURST) burstPapers(); S.t = T_DONE; return; }
    if (S.mode === "won") startEnding(); else nextLevel();
  }
  function updateFinal() {
    const t = S.t;
    if (t > 30 && t <= 150) { const k = (t - 30) / 120, e = k * k * (3 - 2 * k); S.camX = S.panFrom + (SIGN_CAM - S.panFrom) * e; }
    for (let j = 0; j < 4; j++) if (S.signT === SIGN_OUT_AT + SIGN_OUT_GAP * j) Snd.note(98, 0.3, "sawtooth", 0.35);
    if (t >= FINAL_T) { S.mode = "won"; S.t = 0; }
  }
  function finalSkip() { S.camX = SIGN_CAM; S.signT = Math.max(S.signT, SIGN_OUT_AT + SIGN_OUT_GAP * 4); S.mode = "won"; S.t = 0; }

  /* the paper storm: returns burst from Tally and flutter down the screen */
  let pseed = 20260131;
  function prand() { pseed = (Math.imul(pseed, 1103515245) + 12345) & 0x7fffffff; return pseed / 0x7fffffff; }
  function burstPapers() {
    const p = S.player, x0 = p ? sx(p.x) : W / 2, y0 = p ? Math.round(p.y - p.h) : 120;
    for (let i = 0; i < 60; i++) S.papers.push({ x: x0, y: y0, vx: (prand() - 0.5) * 6, vy: -1.5 - prand() * 3.5, ph: prand() * 6.3, mark: prand() < 0.2 });
  }
  function dropPaper() { if (S.papers.length < 110) S.papers.push({ x: prand() * W, y: -6, vx: (prand() - 0.5) * 0.6, vy: 0.4 + prand() * 0.4, ph: prand() * 6.3, mark: prand() < 0.15 }); }
  function inkFlecks(x, y) { for (let i = 0; i < 16; i++) S.flecks.push({ x: x + (prand() - 0.5) * 110, y: y + (prand() - 0.5) * 34, t: 26 + ((prand() * 20) | 0) }); }
  function updatePapers() {
    S.papers = S.papers.filter(function (q) {
      q.vy = Math.min(q.vy + 0.07, 0.95); q.vx *= 0.97; q.ph += 0.12;
      q.x += q.vx + Math.sin(q.ph) * 0.55; q.y += q.vy;
      return q.y < H + 8;
    });
    S.flecks = S.flecks.filter(function (f) { return --f.t > 0; });
  }
  function drawPapers() {
    S.papers.forEach(function (q) {
      const x = Math.round(q.x), y = Math.round(q.y), face = Math.cos(q.ph * 2) > -0.3;
      if (face) {
        ctx.fillStyle = C.paper; ctx.fillRect(x - 2, y - 3, 5, 6);
        ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y - 2, 3, 1); ctx.fillRect(x - 1, y, 2, 1);
        if (q.mark) { ctx.fillStyle = C.red; ctx.fillRect(x, y + 1, 2, 1); }
      } else { ctx.fillStyle = "#C9C4B4"; ctx.fillRect(x, y - 3, 1, 6); }
    });
    ctx.fillStyle = C.red;
    S.flecks.forEach(function (f) { if (f.t > 4 || (f.t & 1)) ctx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1); });
  }

  /* a rubber stamp, built once: a ruled border, the words and seeded gaps where the ink missed, square to the screen */
  const STAMPS = {};
  function stampCanvas(text, col, sc) {
    const key = text + "|" + col + "|" + sc;
    if (STAMPS[key]) return STAMPS[key];
    const tw = textW(text, sc), w = tw + 14, h = 7 * sc + 12;
    const flat = document.createElement("canvas"); flat.width = w; flat.height = h;
    const g = flat.getContext("2d");
    g.fillStyle = col; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h);
    g.fillRect(3, 3, w - 6, 1); g.fillRect(3, h - 4, w - 6, 1);
    drawText(g, text, 7, 6, col, sc);
    let sd = 97 + text.length * 31;
    // where the ink missed: sparse on a big stamp, sparser on a small one so the words still read
    const gaps = (w * h) >> (sc > 1 ? 6 : 8);
    for (let i = 0; i < gaps; i++) { sd = (Math.imul(sd, 1103515245) + 12345) & 0x7fffffff; g.clearRect(sd % w, (sd >> 8) % h, 1, 1); }
    STAMPS[key] = flat;
    return flat;
  }
  function drawStamp(cv, cx, cy, t0) {
    const t = S.t - t0, scale = t < 2 ? 3 : t < 4 ? 2 : t < 6 ? 2 : 1;
    if (t < 0) return;
    const w = cv.width * scale, h = cv.height * scale;
    ctx.drawImage(cv, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
  }
  function drawCelebrate() {
    const t = S.t, fin = S.mode === "final", won = S.mode === "won";
    if (fin) {
      if (t > 40 && Math.floor(S.tick / 24) % 4 !== 3) banner("NO FURTHER ACTION", C.green, 206);
      return;
    }
    if (!won && t < 30) { ctx.save(); ctx.translate(0, -t); drawHUD(); ctx.restore(); }
    if (!won && t < 4) { ctx.fillStyle = "rgba(255,255,255," + (0.7 - t * 0.18).toFixed(2) + ")"; ctx.fillRect(0, 0, W, H); }
    const dim = clamp((t - T_PANEL + 30) / 40, 0, 1) * 0.62;
    if (dim > 0) { ctx.fillStyle = "rgba(5,8,15," + dim.toFixed(2) + ")"; ctx.fillRect(0, 0, W, H); }
    drawPapers();
    // the stamp, and the season it filed
    if (t >= T_STAMP) {
      const cv = won ? stampCanvas("ALL RETURNS FILED", C.red, 2) : stampCanvas("FILED", C.red, 3);
      drawStamp(cv, W / 2, 40, T_STAMP);
      if (t >= T_LAND) drawTextC(ctx, won ? "HMRC: NO FURTHER ACTION" : LV().season, W / 2, 64, C.white, 1);
    }
    if (t < T_PANEL) return;
    // the panel slides in from the right, Tally from the left
    const k = clamp((t - T_PANEL) / 30, 0, 1), e = 1 - (1 - k) * (1 - k);
    const px = Math.round(W + (128 - W) * e), hx = Math.round(-130 + (14 + 130) * e);
    ctx.fillStyle = "#0B0F1E"; ctx.fillRect(px, 78, 184, 150);
    ctx.fillStyle = C.green; ctx.fillRect(px, 78, 184, 1); ctx.fillRect(px, 227, 184, 1);
    ctx.fillStyle = "rgba(43,240,160,0.07)"; ctx.fillRect(hx - 6, 104, 118, 124);
    if (heroWin.ready) ctx.drawImage(heroWin.img, hx + Math.round((106 - heroWin.img.width) / 2), 226 - heroWin.img.height);
    else { const sp = getSprite(Math.floor(t / 18) % 2 ? "cheer2" : "cheer", "player", 1); ctx.drawImage(sp.cv, hx + 53 - sp.ax * 3, 226 - sp.h * 3, sp.w * 3, sp.h * 3); }
    ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.fillRect(hx + 20, 225, 66, 3);
    // the tally, line by line, each figure counting up
    const rows = tallyRows();
    for (let i = 0; i < rows.length; i++) {
      const at = T_TALLY + i * T_STEP; if (t < at) break;
      const y = 88 + i * 16, r = rows[i];
      let val = r[2];
      if (r[1] >= 0) { const n = t >= at + T_COUNT ? r[1] : Math.floor(r[1] * (t - at) / T_COUNT); val = n + r[2]; }
      drawText(ctx, r[0], px + 8, y, C.dim, 1);
      drawTextR(ctx, val, px + 176, y, r[0] === "PENALTIES" && (won ? S.penalties : S.season.pens) > 0 ? C.red : C.white, 1);
    }
    if (t >= T_GRADE) drawStamp(stampCanvas(gradeNow(), C.green, 1), px + 92, 206, T_GRADE);
    if (t >= T_DONE) {
      const next = won ? "" : "NEXT: " + LEVELS[S.level + 1].season + "   ";
      if (Math.floor(S.tick / 24) % 2 === 0 || !won) drawTextC(ctx, next + (Math.floor(S.tick / 24) % 2 === 0 ? "PRESS START" : ""), W / 2, 231, C.white, 1);
    }
  }
  function drawTheEnd() {
    const sc = ENDING[ENDING.length - 1];
    drawPanelArt(sc, PANEL_T);
    ctx.fillStyle = "rgba(5,8,15,0.55)"; ctx.fillRect(0, 0, W, H);
    drawTextC(ctx, "THE END", W / 2, 70, C.amber, 4);
    drawTextC(ctx, "TALLY MARSH VS HMRC", W / 2, 110, C.dim, 1);
    if (S.season) drawTextC(ctx, gradeFor(S.season.frac, S.penalties), W / 2, 130, C.green, 2);
    drawTextC(ctx, "PENALTIES " + money(S.penalties) + "   HITS TAKEN " + S.hitsTaken, W / 2, 156, C.white, 1);
    if (Math.floor(S.tick / 24) % 2 === 0) drawTextC(ctx, "PRESS START", W / 2, 204, C.white, 2);
  }

  function draw() {
    if (S.mode === "story" || S.mode === "card" || S.mode === "theend") { drawStoryScreen(); return; }
    ctx.save();
    if (S.shake > 0.3) ctx.translate(Math.round(shakeRnd(-S.shake, S.shake, 0)), Math.round(shakeRnd(-S.shake, S.shake, 1) * 0.5));

    drawBackground();

    // depth sort everything on the floor
    const items = [];
    S.bins.forEach(function (b) { items.push({ y: b.y, d: function () { drawBin(b); } }); });
    S.pickups.forEach(function (k) { items.push({ y: k.y, d: function () { drawPickup(k); } }); });
    S.projectiles.forEach(function (q) { items.push({ y: q.y, d: function () { drawProjectile(q); } }); });
    S.enemies.forEach(function (e) { items.push({ y: e.y + (e.state === "served" ? -0.1 : 0), d: function () { drawFigure(e); } }); });
    if (S.mode !== "attract") {
      const p = S.player;
      const blink = p.invuln > 0 && Math.floor(S.tick / 3) % 2 === 0;
      if (!blink) items.push({ y: p.y, d: function () { drawFigure(p); } });
    }
    items.sort(function (a, b) { return a.y - b.y; });
    items.forEach(function (it) { it.d(); });

    S.popups.forEach(function (q) { drawTextC(ctx, q.text, sx(q.x), Math.round(q.y), q.col, 1); });
    if (LV().snow && S.mode !== "attract") drawSnow();
    if (LV().dark && S.mode !== "attract") drawDark();

    ctx.restore();

    if (S.mode === "attract") { drawAttract(); return; }
    if (S.mode === "cleared" || S.mode === "won" || S.mode === "final") { drawCelebrate(); return; }
    drawHUD();
    if (S.paused && S.mode === "play") banner("PAUSED", C.white, 116);
    if (S.mode === "lost") drawEnd();
  }

  /* =====================================================================
     STEP (called by the runtime at 60 Hz)
     ===================================================================== */
  let lastMode = "";
  function readInput() {
    if (api.input.take("a")) press("hit");
    if (api.input.take("b")) press("jump");
    if (api.input.take("c")) press("serve");
    if (api.input.take("start")) pressStart();
    if (S.mode === "attract" && (held.up || held.down || held.left || held.right)) newGame();
  }
  function step() {
    readInput();
    if (!S.paused || S.mode !== "play") update(); else S.tick++;
    if (S.mode !== lastMode) {
      lastMode = S.mode; syncPanel();
      bufHit = 0; bufJump = 0; bufServe = 0;   // a press on a card never becomes a punch in the level
    }
  }

  /* =====================================================================
     INPUT
     ===================================================================== */
  function press(k) {
    Snd.unlock();
    if (S.mode === "attract") { newGame(); return; }
    if (S.mode === "story") { storyAdvance(); return; }
    if (S.mode === "card") { if (S.t > 20) enterPlay(); return; }
    if (S.mode === "cleared" || S.mode === "won") { celebrateAdvance(false); return; }
    if (S.mode === "final") { finalSkip(); return; }
    if (S.mode === "theend") return;
    if (k === "hit") bufHit = 8;
    if (k === "jump") bufJump = 8;
    if (k === "serve") bufServe = 8;
  }
  function pressStart() {
    Snd.unlock();
    if (S.mode === "attract") { newGame(); return; }
    if (S.mode === "story") { storySkip(); return; }
    if (S.mode === "card") { enterPlay(); return; }
    if (S.mode === "cleared" || S.mode === "won") { celebrateAdvance(true); return; }
    if (S.mode === "final") { finalSkip(); return; }
    if (S.mode === "theend") { toTitle(); return; }
    if (S.mode === "lost") {
      // appeal: take the fine, get some days back, keep progress
      const fine = PENALTIES[Math.min(S.continues, PENALTIES.length - 1)];
      S.penalties += fine; S.continues++;
      S.days = Math.min(LV().days / 2, TUNE.continueDays * unitScale()); S.dayAcc = 0;
      S.player = mkPlayer(); S.player.x = S.camX + 40; S.player.y = 190;
      S.enemies.forEach(function (e) {
        if (e.state === "served") return;
        if (e.T.boss) { rebootBoss(e); return; }   // the rack has no "approach": it would never overheat again
        e.state = "approach"; e.st = 0; e.cd = rnd(60, 120); e.z = 0;
      });
      S.projectiles = [];
      S.mode = "play"; S.t = 0; Bgm.play(trackForLevel()); Snd.go();
      return;
    }
    setPaused(!S.paused);
  }
  function setPaused(v) {
    S.paused = v; syncPanel();
    if (v) Bgm.pause(); else Bgm.resume();
  }
  function trackForLevel() {
    for (let i = S.level; i >= 0; i--) { const k = LEVELS[i].track; if (k && !MISSING[k]) return k; }
    return null;
  }
  function themeAt(worldX) { return LV().theme; }
  function attackLimit() { return LV().maxAttackers || TUNE.maxAttackers; }

  function syncPanel() {
    api.setStatus(S.paused ? "Paused" : S.mode === "attract" ? "Red Tape" : S.mode === "won" ? "Filed" : S.mode === "lost" ? "Penalty notice" : S.mode === "cleared" ? "Season filed" :
      S.mode === "story" ? "Story" : S.mode === "card" ? "Season " + (S.level + 1) + " of " + LEVELS.length : S.mode === "final" ? "No further action" : S.mode === "theend" ? "The end" :
      stageLabel(LV().name) + " " + (S.zone + 1) + "/" + ZONES);
  }
  function stageLabel(n) { return n.toLowerCase().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }); }
  // dev warp: with ?dev in the page URL, keys 1-4 jump to a street so a set can be checked without playing through
  const DEV = /dev/.test(String(location.search));
  if (DEV) window.TOR_STATE = S;   // dev only: lets a test script read positions and states
  const NOSTORY = DEV && /nostory=1/.test(String(location.search));   // dev only: straight to the level, for bots
  const START_LEVEL = DEV ? clamp((parseInt((/level=(\d)/.exec(String(location.search)) || [])[1] || "1", 10) || 1) - 1, 0, LEVELS.length - 1) : 0;
  function warpTo(z) {
    if (S.mode !== "play" || z < 0 || z >= ZONES) return;
    S.zone = z; S.camX = z * ZONE_W; S.camLocked = true;
    S.enemies = []; S.projectiles = []; S.pickups = [];
    let credit = 0; for (let i = 0; i < z; i++) LV().waves[i].forEach(function (w) { credit += TYPES[w[0]].serves || 1; });
    S.returns = Math.max(S.returns, credit);
    S.player = mkPlayer(); S.player.x = S.camX + 40; S.player.y = 190;
    queueWave(z); const tk = trackForLevel(); if (tk) Bgm.play(tk); syncPanel();
  }

  tuneForManual = { TUNE: TUNE, PENALTIES: PENALTIES, TYPES: TYPES, LEVELS: LEVELS, QUOTAS: LEVELS.map(function (l, i) { return quota(i); }), ZONES: ZONES };
  resetRun();
  S.mode = "attract";
  Bgm.play("attract");
  syncPanel();
  return {
    update: step,
    draw: draw,
    setMuted: function (m) { Snd.mute(m); Bgm.setMuted(m); },
    gesture: function () { Bgm.poke(); },
    key: function (e) {
      if (e.key === "h" || e.key === "H") { S.showBoxes = !S.showBoxes; }
      if (e.key === "p" || e.key === "P") { if (S.mode === "play") setPaused(!S.paused); }
      if (DEV && e.key >= "1" && e.key <= "4") warpTo(parseInt(e.key, 10) - 1);
      if (DEV && (e.key === "n" || e.key === "N") && S.mode === "play") nextLevel(true);
      if (DEV && (e.key === "o" || e.key === "O") && S.mode === "play" && LV().dark) { S.lightT = 30; }   // bring the outage forward
      if (DEV && (e.key === "g" || e.key === "G")) { S.god = !S.god; popup(S.player.x, S.player.y - S.player.h - 6, S.god ? "GOD ON" : "GOD OFF", C.cyan, 40); }   // no time loss, for watching a fight
      if (DEV && (e.key === "e" || e.key === "E") && S.mode === "play") { S.returns = quota(S.level); finishSeason(); }   // fake a filed season, celebration and all (E, since V is the D button)
    },
    destroy: function () { Bgm.destroy(); }
  };
    }
  });
})();
