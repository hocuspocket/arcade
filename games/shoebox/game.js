/* Shoebox - a cartridge for the Hocus Pocket console.
   A tax-themed maze game: collect receipts to pay down the year's liability while four HMRC inspectors hunt you. */
ROM.register({
  id: "shoebox",
  title: "Shoebox",
  tagline: "Self Assessment, one receipt at a time",
  blurb: "Pay down the year's liability by collecting receipts before the four inspectors catch you. A deduction certificate turns the tables for a few seconds.",
  status: "playable",
  base: "games/shoebox/",
  buttons: { a: "START" },
  cover: function (ctx, x, y, w, h, tick) {
    ctx.fillStyle = "#050A07"; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#0A4A31";
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if ((r + c) % 2 === 0) ctx.fillRect(x + 4 + c * 11, y + 4 + r * 9, 8, 5);
    ctx.fillStyle = "#E7DCBE"; for (let i = 0; i < 6; i++) ctx.fillRect(x + 6 + i * 7, y + h - 8, 2, 2);
    const px = x + w / 2 - 5 + Math.round(Math.sin(tick / 30) * 8), py = y + h / 2 - 8;
    ctx.fillStyle = "#4A3220"; ctx.fillRect(px + 3, py, 5, 2); ctx.fillStyle = "#E8B98C"; ctx.fillRect(px + 3, py + 2, 5, 3);
    ctx.fillStyle = "#FFC21E"; ctx.fillRect(px + 2, py + 5, 7, 6); ctx.fillStyle = "#2F4A63"; ctx.fillRect(px + 3, py + 11, 5, 4);
    const ix = x + w / 2 + 10 - Math.round(Math.sin(tick / 30) * 6);
    ctx.fillStyle = "#2B211A"; ctx.fillRect(ix + 3, py, 5, 2); ctx.fillStyle = "#E8B98C"; ctx.fillRect(ix + 3, py + 2, 5, 3);
    ctx.fillStyle = "#A67CF0"; ctx.fillRect(ix + 2, py + 5, 7, 6); ctx.fillStyle = "#232A33"; ctx.fillRect(ix + 3, py + 11, 5, 4);
  },
  manual: function () {
    return '<section><h2 class="sec-title">Shoebox</h2>' +
      '<p><strong>Owed</strong> is the year\'s liability and the real clock. Every receipt knocks &pound;10 off it, every deduction certificate &pound;50. Reach zero and the return is filed, the tax year advances and the inspectors speed up.</p>' +
      '<p>Inspectors pay 200 / 400 / 800 / 1600 inside a single deduction window. The brown envelope is a rebate worth 100 upward by year. Catch all four in one window for a 1,000 bonus; the value of the next catch shows at the bottom. Three lives, and a fourth at 5,000 and again at 15,000. File a year without losing a life and the clean year pays 1,000. From year 3 every odd year is the filing room, a second maze.</p>' +
      '<p>When the last &pound;400 is owed a SURCHARGE starts: the Assessor stops going back to his desk and speeds up, and again at &pound;150. Each year the inspectors leave their desks a second sooner.</p></section>' +
      '<section><h2 class="sec-title">The four inspectors</h2><table>' +
      '<tr><td style="color:#A67CF0">ASSESSOR</td><td>Goes straight for you and never lets up. Faster still once the surcharge starts.</td></tr>' +
      '<tr><td style="color:#3FD0A8">ALGORITHM</td><td>The ambusher. Aims four tiles ahead of where you are heading, so cut across his path and he is on you.</td></tr>' +
      '<tr><td style="color:#C4CCD8">JUNIOR</td><td>Dawdles back at his corner while you are far away, then lunges, faster, once you come within eight tiles.</td></tr>' +
      '<tr><td style="color:#C2623E">COMPLIANCE</td><td>Patrols the lower left and only breaks off to hunt you when you come within six tiles.</td></tr></table></section>' +
      '<section><h2 class="sec-title">Controls</h2><table>' +
      '<tr><td>D-pad</td><td>Move. Turns are queued, so press early.</td></tr>' +
      '<tr><td>Start / A</td><td>Start, pause.</td></tr></table></section>' +
      '<section><h2 class="sec-title">Build notes</h2><table>' +
      '<tr><td>Grid</td><td>26 &times; 17 tiles at 12 px, 20 px status band, 16 px trim</td></tr>' +
      '<tr><td>Sprites</td><td>11 &times; 13 people, head by facing plus a two-frame walk</td></tr>' +
      '<tr><td>Speeds</td><td>player 1.45 px/tick, inspector 1.34 to 1.70, frightened 0.86, eyes 3.2</td></tr>' +
      '<tr><td>Maze</td><td>26 chars per row in <code>MAZE_SRC</code>; # wall, - door, . receipt, o deduction, space tunnel</td></tr></table></section>';
  },
  create: function (api) {
    "use strict";


  /* =====================================================================
     MAZE
     26 columns x 17 rows. Row 8 is the tunnel band and wraps left/right.
     ===================================================================== */
  const MAZE_SRC = [
    "##########################",
    "#...........##...........#",
    "#.###.####..##.#####.###.#",
    "#o###.#####.##.#####.###o#",
    "#........................#",
    "#.###.##.###..###.##.###.#",
    "#.....##.#......#.##.....#",
    "#####.##.###--###.##.#####",
    "     .   #      #   .     ",
    "#####.##.########.##.#####",
    "#...........##...........#",
    "#.###.#####.##.#####.###.#",
    "#...#....#......#..#.#...#",
    "#o..#.......##.......#..o#",
    "#.###.##.########.##.###.#",
    "#........................#",
    "##########################"
  ];

  // the filing room: from year 3, every odd year. Same office and tunnel, rows of cabinet drawers around them.
  const MAZE_B = [
    "##########################",
    "#........................#",
    "#.###.##############.###.#",
    "#o......................o#",
    "#.#.####.###..###.####.#.#",
    "#.#.#....###..###....#.#.#",
    "#.....##.#......#.##.....#",
    "#####.##.###--###.##.#####",
    "     .   #      #   .     ",
    "#####.##.########.##.#####",
    "#.....##.#......#.##.....#",
    "#.#.#....###..###....#.#.#",
    "#.#.####.###..###.####.#.#",
    "#o......................o#",
    "#.###.##############.###.#",
    "#........................#",
    "##########################"
  ];

  const COLS = 26, ROWS = 17, T = 12;
  const OX = 4, OY = 20;                    // maze origin on the 320x240 screen
  const MW = COLS * T;                      // 312
  const DOOR_X = 12 * T + T / 2;            // office door column centre
  const DOOR_Y = 6 * T + T / 2;             // tile just above the door
  const HOUSE_Y = 8 * T + T / 2;

  const UP = 0, LEFT = 1, DOWN = 2, RIGHT = 3;
  const DX = [0, -1, 0, 1], DY = [-1, 0, 1, 0];
  const OPP = [DOWN, RIGHT, UP, LEFT];

  /* =====================================================================
     PALETTE  (screen-side, fixed: it is a physical LCD, not a web page)
     ===================================================================== */
  const C = {
    bg:        "#050A07",
    wallFill:  "#0A4A31",
    wallEdge:  "#16A86C",
    wallFlash: "#EAF7EF",
    door:      "#C98BB0",
    pellet:    "#E7DCBE",
    power:     "#FFFFFF",
    powerLine: "#7E8C82",
    pac:       "#FFC21E",
    amber:     "#FFD866",
    dim:       "#6E8378",
    white:     "#EDF3EE",
    frightA:   "#2B4FD6",
    frightB:   "#E9EEF5",
    eyes:      "#EDF3EE",
    pupil:     "#2B4FD6",
    envelope:  "#9B7846",
    envFlap:   "#C39C60",
    red:       "#E4463C",
    cyan:      "#4FD2E8",
    violet:    "#A67CF0",
    teal:      "#3FD0A8",
    silver:    "#C4CCD8",
    brick:     "#C2623E"
  };

  /* =====================================================================
     CHARACTER SPRITES — 11 x 13 px people, composed from a head (by facing)
     and a body (2-frame walk cycle). Keys index into a per-character palette.
     ===================================================================== */
  const HEAD = {
    up:    ["...HHHHH...", "..HHHHHHH..", "..HHHHHHH..", "..HHHHHHH..", "...SSSSS..."],
    down:  ["...HHHHH...", "..HHHHHHH..", "..HSSSSSH..", "..SEESEES..", "...SSSSS..."],
    right: ["...HHHHH...", "..HHHHHHH..", "..HHSSSSS..", "..HSSSEES..", "...SSSSS..."],
    left:  ["...HHHHH...", "..HHHHHHH..", "..SSSSSHH..", "..SEESSSH..", "...SSSSS..."]
  };

  // the taxpayer: jumper, receipt in hand
  const BODY_PAC = [
    ["..CCCCCCC..", ".CCCCCCCCC.", "PSCCCCCCCS.", "..CCCCCCC..", "..TTTTTTT..", "..TT...TT..", "..TT...TT..", ".OO.....OO."],
    ["..CCCCCCC..", ".CCCCCCCCC.", "PSCCCCCCCS.", "..CCCCCCC..", "..TTTTTTT..", "..TTTTTTT..", "...TTTTT...", "...OOOOO..."]
  ];

  // an inspector: jacket, shirt, clipboard
  const BODY_INS = [
    ["...WWWWW...", "..JJWWWJJ..", "PJJJWWWJJJ.", "PJJJJJJJJS.", "..JJJJJJJ..", "..TTTTTTT..", "..TT...TT..", ".OO.....OO."],
    ["...WWWWW...", "..JJWWWJJ..", "PJJJWWWJJJ.", "PJJJJJJJJS.", "..JJJJJJJ..", "..TTTTTTT..", "...TTTTT...", "...OOOOO..."]
  ];

  // hands up, no clipboard: an inspector who has just been handed a deduction
  const BODY_FRIGHT = [
    [".S.HHHHH.S.", ".S.HHHHH.S.", ".S.SSSSS.S.", "..SEESEES..", "..SMMMMMS..", "...JJJJJ...", "..JJJJJJJ..", ".JJJJJJJJJ.", "..JJJJJJJ..", "..JJJJJJJ..", "..TTTTTTT..", "..TT...TT..", ".OO.....OO."],
    [".S.HHHHH.S.", ".S.HHHHH.S.", ".S.SSSSS.S.", "..SEESEES..", "..SMMMMMS..", "...JJJJJ...", "..JJJJJJJ..", ".JJJJJJJJJ.", "..JJJJJJJ..", "..JJJJJJJ..", "..TTTTTTT..", "...TTTTT...", "...OOOOO..."]
  ];

  // all that goes back to the office
  const BODY_CASE = [
    "...........", "...........", "...........", "...........",
    "....BBB....", "...B...B...", ".bbbbbbbbb.", ".BBBBBBBBB.",
    ".BBBBLBBBB.", ".BBBBBBBBB.", ".BBBBBBBBB.", "...........", "..........."
  ];

  const PAL_PAC = { H: "#4A3220", S: "#E8B98C", E: "#1E1A16", C: "#FFC21E", T: "#2F4A63", O: "#14181C", P: "#F4F0E2" };
  const PAL_INS = [
    { H: "#2B211A", S: "#E8B98C", E: "#1E1A16", J: C.violet, W: "#F2EEE0", T: "#232A33", O: "#12161A", P: "#DCD6C4" },
    { H: "#E0C271", S: "#F2C9A0", E: "#1E1A16", J: C.teal,   W: "#F2EEE0", T: "#232A33", O: "#12161A", P: "#DCD6C4" },
    { H: "#B85C2A", S: "#C98E5F", E: "#1E1A16", J: C.silver, W: "#F2EEE0", T: "#232A33", O: "#12161A", P: "#DCD6C4" },
    { H: "#9AA3A8", S: "#A9743F", E: "#1E1A16", J: C.brick,  W: "#F2EEE0", T: "#232A33", O: "#12161A", P: "#DCD6C4" }
  ];
  const PAL_FRIGHT = [
    { H: "#2B211A", S: "#E8B98C", E: "#1E1A16", M: "#6E2018", J: C.frightA, T: "#1B2E7A", O: "#12161A" },
    { H: "#2B211A", S: "#E8B98C", E: "#1E1A16", M: "#B03A2E", J: C.frightB, T: "#B7C0C8", O: "#6F787F" }
  ];
  const PAL_CASE = { B: "#4A3524", b: "#6B4E33", L: "#D8A93C" };

  const DIRNAME = ["up", "left", "down", "right"];

  /* =====================================================================
     5x7 BITMAP FONT
     ===================================================================== */
  const G = {
    "A": ["01110","10001","10001","11111","10001","10001","10001"],
    "B": ["11110","10001","10001","11110","10001","10001","11110"],
    "C": ["01110","10001","10000","10000","10000","10001","01110"],
    "D": ["11110","10001","10001","10001","10001","10001","11110"],
    "E": ["11111","10000","10000","11110","10000","10000","11111"],
    "F": ["11111","10000","10000","11110","10000","10000","10000"],
    "G": ["01110","10001","10000","10111","10001","10001","01111"],
    "H": ["10001","10001","10001","11111","10001","10001","10001"],
    "I": ["11111","00100","00100","00100","00100","00100","11111"],
    "J": ["00111","00010","00010","00010","00010","10010","01100"],
    "K": ["10001","10010","10100","11000","10100","10010","10001"],
    "L": ["10000","10000","10000","10000","10000","10000","11111"],
    "M": ["10001","11011","10101","10101","10001","10001","10001"],
    "N": ["10001","11001","10101","10011","10001","10001","10001"],
    "O": ["01110","10001","10001","10001","10001","10001","01110"],
    "P": ["11110","10001","10001","11110","10000","10000","10000"],
    "Q": ["01110","10001","10001","10001","10101","10010","01101"],
    "R": ["11110","10001","10001","11110","10100","10010","10001"],
    "S": ["01111","10000","10000","01110","00001","00001","11110"],
    "T": ["11111","00100","00100","00100","00100","00100","00100"],
    "U": ["10001","10001","10001","10001","10001","10001","01110"],
    "V": ["10001","10001","10001","10001","10001","01010","00100"],
    "W": ["10001","10001","10001","10101","10101","11011","10001"],
    "X": ["10001","10001","01010","00100","01010","10001","10001"],
    "Y": ["10001","10001","01010","00100","00100","00100","00100"],
    "Z": ["11111","00001","00010","00100","01000","10000","11111"],
    "0": ["01110","10001","10011","10101","11001","10001","01110"],
    "1": ["00100","01100","00100","00100","00100","00100","01110"],
    "2": ["01110","10001","00001","00010","00100","01000","11111"],
    "3": ["11111","00010","00100","00010","00001","10001","01110"],
    "4": ["00010","00110","01010","10010","11111","00010","00010"],
    "5": ["11111","10000","11110","00001","00001","10001","01110"],
    "6": ["00110","01000","10000","11110","10001","10001","01110"],
    "7": ["11111","00001","00010","00100","01000","01000","01000"],
    "8": ["01110","10001","10001","01110","10001","10001","01110"],
    "9": ["01110","10001","10001","01111","00001","00010","01100"],
    " ": ["00000","00000","00000","00000","00000","00000","00000"],
    ".": ["00000","00000","00000","00000","00000","01100","01100"],
    ",": ["00000","00000","00000","00000","01100","00100","01000"],
    ":": ["00000","01100","01100","00000","01100","01100","00000"],
    "/": ["00001","00010","00010","00100","01000","01000","10000"],
    "-": ["00000","00000","00000","11111","00000","00000","00000"],
    "!": ["00100","00100","00100","00100","00100","00000","00100"],
    "'": ["00100","00100","00000","00000","00000","00000","00000"],
    "£": ["00111","01000","01000","11110","01000","01000","11111"]
  };

  function textW(s, sc) { sc = sc || 1; return s.length ? (s.length * 6 - 1) * sc : 0; }

  function drawText(ctx, s, x, y, col, sc) {
    sc = sc || 1;
    ctx.fillStyle = col;
    s = String(s).toUpperCase();
    for (let i = 0; i < s.length; i++) {
      const g = G[s[i]];
      if (!g) continue;
      const gx = x + i * 6 * sc;
      for (let r = 0; r < 7; r++) {
        const row = g[r];
        let run = -1;
        for (let c = 0; c <= 5; c++) {
          const on = c < 5 && row[c] === "1";
          if (on && run < 0) run = c;
          if (!on && run >= 0) {
            ctx.fillRect(gx + run * sc, y + r * sc, (c - run) * sc, sc);
            run = -1;
          }
        }
      }
    }
  }
  function drawTextC(ctx, s, cx, y, col, sc) { drawText(ctx, s, Math.round(cx - textW(s, sc) / 2), y, col, sc); }
  function drawTextR(ctx, s, rx, y, col, sc) { drawText(ctx, s, Math.round(rx - textW(s, sc)), y, col, sc); }

  function money(n) {
    const s = String(Math.max(0, Math.round(n)));
    let out = "";
    for (let i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += ",";
      out += s[i];
    }
    return "£" + out;
  }
  function pad(n, w) { let s = String(n); while (s.length < w) s = "0" + s; return s; }

  /* =====================================================================
     AUDIO — tiny square-wave bleeper
     ===================================================================== */
  const Snd = (function () {
    let ac = null, master = null, muted = false;
    function ensure() {
      if (ac) { if (ac.state === "suspended") ac.resume(); return ac; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ac = new AC();
        master = ac.createGain();
        master.gain.value = 0.16;
        master.connect(ac.destination);
      } catch (e) { ac = null; }
      return ac;
    }
    function tone(freq, dur, type, vol, slideTo) {
      if (muted) return;
      const c = ensure(); if (!c) return;
      try {
        const o = c.createOscillator(), g = c.createGain();
        o.type = type || "square";
        o.frequency.setValueAtTime(freq, c.currentTime);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), c.currentTime + dur);
        g.gain.setValueAtTime(0.0001, c.currentTime);
        g.gain.exponentialRampToValueAtTime(vol == null ? 0.5 : vol, c.currentTime + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
        o.connect(g); g.connect(master);
        o.start(); o.stop(c.currentTime + dur + 0.02);
      } catch (e) {}
    }
    let wakaFlip = 0;
    return {
      unlock: ensure,
      waka: function () { wakaFlip ^= 1; tone(wakaFlip ? 300 : 210, 0.055, "square", 0.35); },
      power: function () { tone(180, 0.09, "square", 0.45); setTimeout(function () { tone(260, 0.09, "square", 0.45); }, 90); setTimeout(function () { tone(360, 0.12, "square", 0.45); }, 180); },
      eat: function () { tone(420, 0.1, "square", 0.5, 900); },
      bonus: function () { tone(520, 0.08, "square", 0.45); setTimeout(function () { tone(780, 0.14, "square", 0.45); }, 80); },
      die: function () { tone(440, 0.75, "sawtooth", 0.4, 70); },
      clear: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, 0.12, "square", 0.4); }, i * 110); }); },
      sting: function () { [660, 880, 660, 990].forEach(function (f, i) { setTimeout(function () { tone(f, i === 3 ? 0.2 : 0.07, "square", 0.45); }, i * 75); }); },
      hunt: function () { tone(150, 0.14, "sawtooth", 0.45); setTimeout(function () { tone(150, 0.18, "sawtooth", 0.45); }, 170); },
      filed: function () { [523, 659, 784, 1046, 784, 1046, 1318].forEach(function (f, i) { setTimeout(function () { tone(f, i === 6 ? 0.3 : 0.09, "square", 0.4); }, i * 80); }); },
      start: function () { tone(392, 0.1, "square", 0.4); setTimeout(function () { tone(523, 0.16, "square", 0.4); }, 110); },
      mute: function (m) { muted = m; if (master) master.gain.value = m ? 0 : 0.16; return muted; },
      isMuted: function () { return muted; }
    };
  })();

  /* =====================================================================
     MUSIC - one looping theme. Plays on the attract screen and through the
     maze, stops on game over, pauses with the game. Browsers only allow
     playback after a gesture, so a wanted track starts on the first key.
     ===================================================================== */
  const Bgm = (function () {
    const VOL = 0.55;
    const a = document.createElement("audio");
    a.src = api.base + "audio/theme.mp3"; a.loop = true; a.preload = "auto"; a.volume = VOL;
    document.body.appendChild(a);
    let wanted = false, fade = null;
    function tryStart() {
      if (fade) { clearInterval(fade); fade = null; }
      a.volume = VOL;
      const p = a.play(); if (p && p.catch) p.catch(function () {});
    }
    return {
      play: function () { wanted = true; tryStart(); },
      stop: function (ms) {
        wanted = false; if (a.paused) return;
        const from = a.volume, steps = Math.max(1, Math.round((ms || 600) / 40)); let i = 0;
        if (fade) clearInterval(fade);
        fade = setInterval(function () {
          i++; a.volume = Math.max(0, from * (1 - i / steps));
          if (i >= steps) { clearInterval(fade); fade = null; a.pause(); a.currentTime = 0; a.volume = VOL; }
        }, 40);
      },
      pause: function () { if (!a.paused) a.pause(); },
      resume: function () { if (wanted) tryStart(); },
      poke: function () { if (wanted && a.paused && !S.paused) tryStart(); },
      setMuted: function (m) { a.muted = m; },
      playing: function () { return !a.paused; },
      destroy: function () { if (fade) clearInterval(fade); try { a.pause(); a.src = ""; a.remove(); } catch (e) {} }
    };
  })();

  /* =====================================================================
     STATE
     ===================================================================== */
  const canvas = api.canvas, ctx = api.ctx;

  /* --- sprite compiler: rows of palette keys -> a cached offscreen canvas --- */
  const SPRITES = Object.create(null);
  function compile(rows, pal) {
    const w = rows[0].length, h = rows.length;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d");
    for (let r = 0; r < h; r++) {
      const row = rows[r];
      let key = null, run = 0;
      for (let c = 0; c <= w; c++) {
        const k = c < w ? row.charAt(c) : "\u0000";
        if (k !== key) {
          if (key && key !== "." && pal[key]) { g.fillStyle = pal[key]; g.fillRect(run, r, c - run, 1); }
          key = k; run = c;
        }
      }
    }
    return cv;
  }
  function sprite(id, rows, pal) {
    let s = SPRITES[id];
    if (!s) { s = SPRITES[id] = compile(rows, pal); }
    return s;
  }
  function pacSprite(dir, frame) {
    const dn = DIRNAME[dir];
    return sprite("p_" + dn + frame, HEAD[dn].concat(BODY_PAC[frame]), PAL_PAC);
  }
  function insSprite(idx, dir, frame) {
    const dn = DIRNAME[dir];
    return sprite("i" + idx + "_" + dn + frame, HEAD[dn].concat(BODY_INS[frame]), PAL_INS[idx]);
  }
  function frightSprite(flash, frame) {
    return sprite("f" + (flash ? 1 : 0) + frame, BODY_FRIGHT[frame], PAL_FRIGHT[flash ? 1 : 0]);
  }
  function caseSprite() { return sprite("case", BODY_CASE, PAL_CASE); }
  function blit(cv, cx, cy) { ctx.drawImage(cv, Math.round(cx) - 5, Math.round(cy) - 6); }

  let grid = [];
  const GHOST_DEFS = [
    { key: "assessor",   name: "ASSESSOR",   colour: C.violet, corner: [24, 0],  releaseDots: 0 },
    { key: "algorithm",  name: "ALGORITHM",  colour: C.teal,   corner: [1, 0],   releaseDots: 0 },
    { key: "junior",     name: "JUNIOR",     colour: C.silver, corner: [24, 16], releaseDots: 26 },
    { key: "compliance", name: "COMPLIANCE", colour: C.brick,  corner: [1, 16],  releaseDots: 62 }
  ];

  const S = {
    mode: "attract",        // attract | ready | play | dying | cleared | over
    t: 0,                   // ticks in current mode
    tick: 0,                // global ticks
    score: 0,
    best: 0,
    lives: 3,
    level: 1,
    owed: 0,
    dots: 0,                // dots remaining
    dotsEaten: 0,
    pac: null,
    ghosts: [],
    frightT: 0,
    frightChain: 0,
    lost: 0,                // 1 once this year has cost a life
    modeIdx: 0,
    modeT: 0,
    tell: 0,                // ticks left of the Assessor's warning mark after a hunt starts
    bonusT: 0,
    bonusShownAt: 0,
    bonusFlash: 0,
    popups: [],
    freeze: 0,
    flash: 0,
    paused: false
  };

  const DESK_PLAN = [10, 20, 10, 20, 7, 20, 5, 1e9]; // seconds, alternating desk time and hunting
  const FRIGHT_SECS = [7, 6, 5, 4, 3, 2, 2, 1, 1, 0];
  const BONUS_VALUE = [100, 200, 500, 700, 1000, 2000, 3000, 5000];

  function frightSecs() { return FRIGHT_SECS[Math.min(S.level - 1, FRIGHT_SECS.length - 1)]; }
  function bonusValue() { return BONUS_VALUE[Math.min(S.level - 1, BONUS_VALUE.length - 1)]; }
  function ghostSpeed() { return Math.min(1.70, 1.20 + (S.level - 1) * 0.07); }
  // the last receipts of a return carry a surcharge: the Assessor stops going back to his desk and speeds up
  function surcharge() { return S.owed <= 150 ? 2 : (S.owed <= 400 ? 1 : 0); }
  function addScore(v) {
    const was = S.score;
    S.score += v;
    if ((was < 5000 && S.score >= 5000) || (was < 15000 && S.score >= 15000)) {
      S.lives++;
      S.popups.push({ x: S.pac.x, y: S.pac.y - 10, t: 80, text: "1UP", col: C.pac });
      Snd.clear();
    }
  }
  function taxYear() { const a = 24 + (S.level - 1); return pad(a % 100, 2) + "/" + pad((a + 1) % 100, 2); }

  function wrapCol(c) { return ((c % COLS) + COLS) % COLS; }
  function at(c, r) {
    if (r < 0 || r >= ROWS) return "#";
    return grid[r][wrapCol(c)];
  }
  function isWall(c, r) { const ch = at(c, r); return ch === "#" || ch === "-"; }

  function buildGrid() {
    const src = (S.level >= 3 && S.level % 2 === 1) ? MAZE_B : MAZE_SRC;
    grid = src.map(function (row) { return row.split(""); });
    mazeCacheFlash = -1;
    grid[12][13] = " ";               // player start tile carries no receipt
    S.dots = 0; S.owed = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (grid[r][c] === ".") { S.dots++; S.owed += 10; }
      else if (grid[r][c] === "o") { S.dots++; S.owed += 50; }
    }
    S.dotsEaten = 0;
  }

  function mkPac() {
    return { x: 13 * T + T / 2, y: 12 * T + T / 2, dir: LEFT, want: LEFT, speed: 1.45, anim: 0, dead: 0 };
  }

  function mkGhosts() {
    const g = [];
    const seats = [[DOOR_X, DOOR_Y], [DOOR_X, HOUSE_Y], [10 * T + T / 2, HOUSE_Y], [15 * T + T / 2, HOUSE_Y]];
    for (let i = 0; i < 4; i++) {
      const d = GHOST_DEFS[i];
      g.push({
        idx: i, name: d.name, colour: d.colour, corner: d.corner,
        x: seats[i][0], y: seats[i][1],
        dir: i === 0 ? LEFT : UP, want: LEFT,
        state: i === 0 ? "out" : "house",
        releaseDots: d.releaseDots,
        houseT: i === 1 ? 40 : 90 + i * 70,
        bob: Math.random() * Math.PI * 2,
        fright: false, eaten: false, phase: 0
      });
    }
    return g;
  }

  function resetActors() {
    S.pac = mkPac();
    S.ghosts = mkGhosts();
    S.frightT = 0; S.frightChain = 0;
    S.modeIdx = 0; S.modeT = 0; S.tell = 0;
    S.popups = []; S.freeze = 0;
  }

  function startLevel() {
    buildGrid();
    resetActors();
    S.bonusT = 0; S.bonusShownAt = 0;
    S.lost = 0;
    S.mode = "ready"; S.t = 0;
  }

  function newGame() {
    S.score = 0; S.lives = 3; S.level = 1;
    startLevel();
    Snd.start(); Bgm.play();
  }

  /* =====================================================================
     MOVEMENT
     ===================================================================== */
  function advance(e, dist, onCentre) {
    let left = dist;
    let guard = 0;
    while (left > 1e-6 && guard++ < 64) {
      const s = Math.min(left, 0.5);
      const tc = Math.floor(e.x / T), tr = Math.floor(e.y / T);
      const cx = tc * T + T / 2, cy = tr * T + T / 2;
      if (Math.abs(e.x - cx) < 0.5 && Math.abs(e.y - cy) < 0.5) {
        e.x = cx; e.y = cy;
        if (onCentre) onCentre(e, wrapCol(tc), tr);
        if (isWall(tc + DX[e.dir], tr + DY[e.dir])) return;   // nose against a wall
      }
      left -= s;
      e.x += DX[e.dir] * s;
      e.y += DY[e.dir] * s;
      if (e.x < 0) e.x += MW;
      else if (e.x >= MW) e.x -= MW;
    }
  }

  function tileOf(e) { return [wrapCol(Math.floor(e.x / T)), Math.floor(e.y / T)]; }

  function pacCentre(e, c, r) {
    if (e.want !== e.dir && !isWall(c + DX[e.want], r + DY[e.want])) e.dir = e.want;
  }

  // a reversal takes effect at once, and a turn pressed up to 3 px late still takes the corner
  function steer() {
    const p = S.pac;
    if (p.want === p.dir) return;
    if (p.want === OPP[p.dir]) { p.dir = p.want; return; }
    const tc = Math.floor(p.x / T), tr = Math.floor(p.y / T);
    const cx = tc * T + T / 2, cy = tr * T + T / 2;
    const past = (p.x - cx) * DX[p.dir] + (p.y - cy) * DY[p.dir];
    if (past > 0 && past <= 3 && !isWall(tc + DX[p.want], tr + DY[p.want])) { p.x = cx; p.y = cy; p.dir = p.want; }
  }

  // Each inspector hunts differently, so you can tell them apart by how they move:
  // Assessor straight at you; Algorithm four tiles ahead of you (the ambush);
  // Junior dawdles back at his corner until you are close, then lunges;
  // Compliance patrols the lower left and only breaks off to chase when you come near.
  const PATROL = [[2, 11], [9, 15]];
  function farFrom(g, n) {
    const p = tileOf(S.pac), gt = tileOf(g);
    return (gt[0] - p[0]) * (gt[0] - p[0]) + (gt[1] - p[1]) * (gt[1] - p[1]) > n;
  }
  function chaseTarget(g) {
    const p = tileOf(S.pac);
    const pd = S.pac.dir;
    if (g.idx === 0) return p;
    if (g.idx === 1) { const lead = Math.min(4, S.level + 1); return [p[0] + DX[pd] * lead, p[1] + DY[pd] * lead]; }
    if (g.idx === 2) return farFrom(g, 64) ? g.corner : p;
    return farFrom(g, 36) ? PATROL[(S.modeT / 360 | 0) & 1] : p;
  }

  function atDesk() {
    let acc = 0;
    for (let i = 0; i < DESK_PLAN.length; i++) {
      // each year the inspectors leave their desks a second sooner, never below two seconds
      let secs = DESK_PLAN[i];
      if (i % 2 === 0) secs = Math.max(2, secs - (S.level - 1));
      acc += secs * 60;
      if (S.modeT < acc) return i % 2 === 0;
    }
    return false;
  }

  function ghostCentre(g, c, r) {
    if (g.state === "eyes") {
      // head for the tile directly above the house door, then drop in
      if (c === 12 && r === 6) {
        g.state = "enter"; g.phase = 0; return;
      }
      pickDir(g, [12, 6], false);
      return;
    }
    if (g.state !== "out") return;
    if (g.fright) { pickDir(g, null, true); return; }
    pickDir(g, (atDesk() && !(g.idx === 0 && surcharge() > 0)) ? g.corner : chaseTarget(g), false);
  }

  function pickDir(g, target, random) {
    const c = wrapCol(Math.floor(g.x / T)), r = Math.floor(g.y / T);
    const opts = [];
    for (let d = 0; d < 4; d++) {
      if (d === OPP[g.dir]) continue;
      if (isWall(c + DX[d], r + DY[d])) continue;
      opts.push(d);
    }
    if (!opts.length) { g.dir = OPP[g.dir]; return; }
    if (random) { g.dir = opts[(Math.random() * opts.length) | 0]; return; }
    let best = opts[0], bd = Infinity;
    for (let i = 0; i < opts.length; i++) {
      const d = opts[i];
      const nx = c + DX[d] - target[0], ny = r + DY[d] - target[1];
      const dd = nx * nx + ny * ny;
      if (dd < bd) { bd = dd; best = d; }
    }
    g.dir = best;
  }

  function stepGhost(g) {
    if (g.state === "house") {
      g.bob += 0.11;
      g.y = HOUSE_Y + Math.sin(g.bob) * 2.5;
      if (g.houseT > 0) g.houseT--;
      if (g.houseT <= 0 || S.dotsEaten >= g.releaseDots) { g.state = "leave"; g.phase = 0; }
      return;
    }
    if (g.state === "leave") {
      const sp = 1.1;
      if (Math.abs(g.x - DOOR_X) > sp) { g.x += Math.sign(DOOR_X - g.x) * sp; g.dir = g.x < DOOR_X ? RIGHT : LEFT; return; }
      g.x = DOOR_X; g.dir = UP;
      g.y -= sp;
      if (g.y <= DOOR_Y) { g.y = DOOR_Y; g.state = "out"; g.dir = Math.random() < 0.5 ? LEFT : RIGHT; }
      return;
    }
    if (g.state === "enter") {
      const sp = 1.6;
      g.dir = DOWN;
      g.x = DOOR_X;
      g.y += sp;
      if (g.y >= HOUSE_Y) {
        g.y = HOUSE_Y; g.state = "house"; g.fright = false; g.eaten = false;
        g.houseT = 50; g.releaseDots = 0; g.bob = 0;
      }
      return;
    }

    let sp;
    if (g.state === "eyes") sp = 3.2;
    else if (g.fright) sp = 0.86;
    else {
      sp = ghostSpeed();
      if (g.idx === 0) sp += surcharge() * (S.level === 1 ? 0 : 0.08);
      if (g.idx === 2) sp += farFrom(g, 64) ? -0.2 : (S.level > 1 ? 0.12 : 0);   // dawdle, then lunge (from year 2)
      const tl = tileOf(g);
      if (tl[1] === 8 && (tl[0] <= 5 || tl[0] >= 20)) sp = 0.72;
    }
    advance(g, sp, ghostCentre);
  }

  function reverseAll() {
    S.ghosts.forEach(function (g) { if (g.state === "out") g.dir = OPP[g.dir]; });
  }

  /* =====================================================================
     UPDATE
     ===================================================================== */
  function update() {
    S.tick++;
    S.t++;

    if (S.mode === "attract") return;

    if (S.mode === "ready") {
      if (S.t > 130) { S.mode = "play"; S.t = 0; }
      return;
    }

    if (S.mode === "dying") {
      S.pac.dead++;
      if (S.pac.dead > 100) {
        S.lives--;
        if (S.lives <= 0) { S.mode = "over"; S.t = 0; Bgm.stop(500); if (S.score > S.best) { S.best = S.score; saveBest(); } }
        else { resetActors(); S.mode = "ready"; S.t = 0; }
      }
      return;
    }

    if (S.mode === "cleared") {
      S.flash = Math.floor(S.t / 8) % 2;
      if (S.t > 150) { S.level++; startLevel(); }
      return;
    }

    if (S.mode === "over") {
      if (S.t > 260) { S.mode = "attract"; S.t = 0; resetActors(); buildGrid(); Bgm.play(); }
      return;
    }

    /* --- playing --- */
    S.popups = S.popups.filter(function (p) { p.t--; return p.t > 0; });
    if (S.freeze > 0) { S.freeze--; return; }

    S.modeT++;
    if (S.tell > 0) S.tell--;
    const deskBefore = atDesk();

    if (S.frightT > 0) {
      S.frightT--;
      if (S.frightT === 0) {
        S.ghosts.forEach(function (g) { g.fright = false; });
        S.frightChain = 0;
      }
    }

    // player — the walk cycle only advances while he actually moves
    const px = S.pac.x, py = S.pac.y;
    steer();
    advance(S.pac, S.pac.speed, pacCentre);
    if (S.pac.x !== px || S.pac.y !== py) S.pac.anim++;

    const pt = tileOf(S.pac);
    const cell = grid[pt[1]][pt[0]];
    if (cell === "." || cell === "o") {
      grid[pt[1]][pt[0]] = " ";
      S.dots--; S.dotsEaten++;
      const val = cell === "." ? 10 : 50;
      addScore(val);
      const sur0 = surcharge();
      S.owed = Math.max(0, S.owed - val);
      if (surcharge() > sur0) Snd.sting();
      if (cell === "o") {
        Snd.power();
        const secs = frightSecs();
        if (secs > 0) {
          S.frightT = secs * 60;
          S.frightChain = 0;
          S.ghosts.forEach(function (g) { if (g.state === "out") { g.fright = true; g.dir = OPP[g.dir]; } });
        }
      } else if (S.dotsEaten % 2 === 0) Snd.waka();

      if (S.dotsEaten === 44 || S.dotsEaten === 124) { S.bonusT = 9 * 60; }
      if (S.dots <= 0) {
        S.mode = "cleared"; S.t = 0; Snd.filed();
        if (!S.lost) addScore(1000);          // a clean year: no life lost
        return;
      }
    }

    // bonus
    if (S.bonusT > 0) {
      S.bonusT--;
      const bx = 13 * T + T / 2, by = 15 * T + T / 2;
      if (Math.abs(S.pac.x - bx) < 8 && Math.abs(S.pac.y - by) < 8) {
        const v = bonusValue();
        addScore(v); S.bonusT = 0;
        S.popups.push({ x: bx, y: by, t: 70, text: String(v), col: C.envFlap });
        Snd.bonus();
      }
    }

    // ghosts
    for (let i = 0; i < S.ghosts.length; i++) stepGhost(S.ghosts[i]);
    if (atDesk() !== deskBefore) {
      reverseAll();
      if (deskBefore) { S.tell = 75; Snd.hunt(); }   // the desks empty: a mark over the Assessor and a low buzz
    }

    // collisions
    for (let i = 0; i < S.ghosts.length; i++) {
      const g = S.ghosts[i];
      if (g.state !== "out") continue;
      if (Math.abs(g.x - S.pac.x) > 8 || Math.abs(g.y - S.pac.y) > 8) continue;
      if (g.fright) {
        S.frightChain = Math.min(3, S.frightChain);
        const v = 200 * Math.pow(2, S.frightChain);
        S.frightChain++;
        addScore(v);
        g.fright = false; g.state = "eyes"; g.eaten = true;
        S.popups.push({ x: g.x, y: g.y, t: 55, text: String(v), col: C.cyan });
        if (S.frightChain === 4) {            // all four in one deduction: a bonus
          addScore(1000);
          S.popups.push({ x: g.x, y: g.y - 11, t: 70, text: "ALL 4", col: C.pac });
        }
        S.freeze = 30;
        Snd.eat();
      } else {
        S.mode = "dying"; S.t = 0; S.pac.dead = 0; S.bonusT = 0; S.lost = 1;
        Snd.die();
        return;
      }
    }
  }

  /* =====================================================================
     DRAW
     ===================================================================== */
  let mazeCache = null, mazeCacheFlash = -1;

  function renderMaze(flash) {
    if (!mazeCache) {
      mazeCache = document.createElement("canvas");
      mazeCache.width = MW; mazeCache.height = ROWS * T;
    }
    const m = mazeCache.getContext("2d");
    m.clearRect(0, 0, MW, ROWS * T);
    const fill = flash ? "#9EDCBC" : C.wallFill;
    const edge = flash ? C.wallFlash : C.wallEdge;

    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (grid[r][c] !== "#") continue;
      m.fillStyle = fill;
      m.fillRect(c * T, r * T, T, T);
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (grid[r][c] !== "#") continue;
      m.fillStyle = edge;
      const x = c * T, y = r * T;
      const solid = function (cc, rr) {
        if (rr < 0 || rr >= ROWS) return true;
        const w = wrapCol(cc);
        return grid[rr][w] === "#";
      };
      if (!solid(c, r - 1)) m.fillRect(x, y, T, 1);
      if (!solid(c, r + 1)) m.fillRect(x, y + T - 1, T, 1);
      if (!solid(c - 1, r)) m.fillRect(x, y, 1, T);
      if (!solid(c + 1, r)) m.fillRect(x + T - 1, y, 1, T);
    }
    // office door
    m.fillStyle = C.door;
    m.fillRect(12 * T, 7 * T + 5, 2 * T, 2);
    mazeCacheFlash = flash ? 1 : 0;
  }

  function drawPellets() {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const ch = grid[r][c];
      if (ch === ".") {
        ctx.fillStyle = C.pellet;
        ctx.fillRect(OX + c * T + 5, OY + r * T + 5, 2, 2);
      } else if (ch === "o") {
        const on = Math.floor(S.tick / 14) % 2 === 0;
        const x = OX + c * T + 3, y = OY + r * T + 2;
        ctx.fillStyle = on ? C.power : "#B9C4BC";
        ctx.fillRect(x, y, 6, 8);
        ctx.fillStyle = C.powerLine;
        ctx.fillRect(x + 1, y + 2, 4, 1);
        ctx.fillRect(x + 1, y + 4, 4, 1);
        ctx.fillRect(x + 1, y + 6, 3, 1);
      }
    }
  }

  function drawPac() {
    const p = S.pac;
    const frame = Math.floor(p.anim / 5) % 2;
    blit(pacSprite(p.dir, frame), OX + p.x, OY + p.y);
  }

  // hit, stagger, fall over, gone
  function drawPacDown() {
    const p = S.pac, t = p.dead;
    const spr = pacSprite(DOWN, 0);
    if (t < 16) {
      if (Math.floor(t / 4) % 2 === 0) blit(spr, OX + p.x, OY + p.y);
      return;
    }
    const k = Math.min(1, (t - 16) / 46);
    const alpha = t > 80 ? Math.max(0, 1 - (t - 80) / 20) : 1;
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(OX + p.x), Math.round(OY + p.y) + 6);
    ctx.rotate(-k * Math.PI / 2);
    ctx.drawImage(spr, -5, -13);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawInspector(g) {
    const frame = Math.floor((S.tick + g.idx * 4) / 6) % 2;
    if (g.state === "eyes" || g.state === "enter") { blit(caseSprite(), OX + g.x, OY + g.y); return; }
    if (g.fright) {
      const flashing = S.frightT < 120 && Math.floor(S.frightT / 12) % 2 === 0;
      blit(frightSprite(flashing, frame), OX + g.x, OY + g.y);
      return;
    }
    blit(insSprite(g.idx, g.dir, frame), OX + g.x, OY + g.y);
    if (g.idx === 0 && S.tell > 0 && Math.floor(S.tell / 6) % 2 === 0) drawTextC(ctx, "!", OX + g.x + 6, OY + g.y - 9, C.red, 1);
  }

  function drawEnvelope(x, y) {
    ctx.fillStyle = C.envelope;
    ctx.fillRect(x - 6, y - 4, 12, 9);
    ctx.fillStyle = C.envFlap;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 4); ctx.lineTo(x, y + 1); ctx.lineTo(x + 6, y - 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#5C4526";
    ctx.fillRect(x - 6, y - 4, 12, 1);
    ctx.fillRect(x - 6, y + 4, 12, 1);
  }

  function drawLifeIcon(x, y) { blit(pacSprite(DOWN, 1), x, y); }

  function drawHUD() {
    const sur = S.mode === "play" && surcharge() > 0;
    drawText(ctx, "OWED", 4, 6, C.dim, 1);
    drawText(ctx, money(S.owed), 4 + textW("OWED ", 1), 6, sur ? (Math.floor(S.tick / 10) % 2 ? C.red : C.pac) : (S.owed <= 200 ? C.pac : C.amber), 1);
    if (sur) drawTextC(ctx, "SURCHARGE", 160, 6, Math.floor(S.tick / 10) % 2 ? C.red : C.dim, 1);

    drawTextR(ctx, pad(S.score, 6), 316, 6, C.white, 1);
    drawTextR(ctx, "SCORE", 316 - textW(pad(S.score, 6) + " ", 1), 6, C.dim, 1);

    if (S.mode === "play" && S.frightT > 0 && S.frightChain > 0 && S.frightChain < 4) drawTextC(ctx, "NEXT " + (200 << S.frightChain), 160, 229, Math.floor(S.tick / 8) % 2 ? C.cyan : C.white, 1);
    for (let i = 0; i < Math.max(0, S.lives - 1); i++) drawLifeIcon(10 + i * 13, 231);
    drawTextR(ctx, "YEAR " + taxYear(), 316, 229, C.dim, 1);
  }

  function draw() {
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, 320, 240);

    const flash = (S.mode === "cleared" && S.flash) ? 1 : 0;
    if (!mazeCache || mazeCacheFlash !== flash) renderMaze(flash);
    ctx.drawImage(mazeCache, OX, OY);

    if (S.mode !== "cleared") drawPellets();

    if (S.bonusT > 0 && S.mode === "play") drawEnvelope(OX + 13 * T + T / 2, OY + 15 * T + T / 2);

    if (S.mode === "attract") { drawAttract(); drawHUD(); return; }

    if (S.mode === "ready" || S.mode === "play" || S.mode === "dying") {
      if (S.mode === "dying") {
        drawPacDown();
      } else {
        for (let i = 0; i < S.ghosts.length; i++) drawInspector(S.ghosts[i]);
        drawPac();
      }
    }

    for (let i = 0; i < S.popups.length; i++) {
      const p = S.popups[i];
      drawTextC(ctx, p.text, OX + p.x, OY + p.y - 4, p.col, 1);
    }

    if (S.mode === "ready") {
      banner("DEADLINE 31 JAN", C.dim, 118);
      if (S.t > 40) banner("READY!", C.pac, 130);
    }
    if (S.mode === "cleared") {
      banner("RETURN FILED", C.pac, 124);
      if (!S.lost) banner("CLEAN YEAR +1000", C.cyan, 138);
    }
    if (S.mode === "over") {
      banner("GAME OVER", C.red, 116);
      banner("PENALTY NOTICE ISSUED", C.dim, 130);
    }
    if (S.paused && S.mode === "play") banner("PAUSED", C.white, 124);

    drawHUD();
  }

  function banner(text, col, y) {
    const w = textW(text, 1) + 8;
    ctx.fillStyle = C.bg;
    ctx.fillRect(160 - w / 2, y - 2, w, 11);
    drawTextC(ctx, text, 160, y, col, 1);
  }

  /* ---------- title logotype: 7x9 heavy display face, gold gradient, dark green outline, hard shadow ---------- */
  const LOGO_FONT = {
    S: ["0111110","1100011","1100000","1100000","0111110","0000011","0000011","1100011","0111110"],
    H: ["1100011","1100011","1100011","1100011","1111111","1100011","1100011","1100011","1100011"],
    O: ["0111110","1100011","1100011","1100011","1100011","1100011","1100011","1100011","0111110"],
    E: ["1111111","1100000","1100000","1100000","1111100","1100000","1100000","1100000","1111111"],
    X: ["1100011","1100011","0110110","0011100","0011100","0011100","0110110","1100011","1100011"],
    B: ["1111110","1100011","1100011","1100011","1111110","1100011","1100011","1100011","1111110"]
  };
  const GOLD = ["#FFF6C8", "#FFEB8A", "#FFDD55", "#FFC21E", "#F5B01A", "#E89A12", "#D3830E", "#B86A0C", "#96520A"];
  const LOGO_SC = 3, LOGO_W = 7 * 8 * LOGO_SC - LOGO_SC + 8, LOGO_H = 9 * LOGO_SC + 6;   // 2 px top margin, letters, 3 px shadow, 1 px spare
  let logoCache = null, logoPixels = [];

  function buildLogo() {
    const px = [];
    "SHOEBOX".split("").forEach(function (ch, i) {
      const g = LOGO_FONT[ch];
      for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) if (g[r][c] === "1") px.push({ x: 2 + i * 8 * LOGO_SC + c * LOGO_SC, y: 2 + r * LOGO_SC, r: r });
    });
    logoCache = document.createElement("canvas"); logoCache.width = LOGO_W; logoCache.height = LOGO_H;
    const g = logoCache.getContext("2d");
    // hard shadow down-right, then a one pixel wall-green outline, then the gold fill row by row
    px.forEach(function (p) { g.fillStyle = "#031A10"; g.fillRect(p.x + 3, p.y + 3, LOGO_SC, LOGO_SC); });
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      px.forEach(function (p) { g.fillStyle = C.wallFill; g.fillRect(p.x + dx, p.y + dy, LOGO_SC, LOGO_SC); });
    }
    px.forEach(function (p) {
      for (let k = 0; k < LOGO_SC; k++) { g.fillStyle = GOLD[Math.min(8, Math.floor((p.r * LOGO_SC + k) * 9 / (9 * LOGO_SC)))]; g.fillRect(p.x, p.y + k, LOGO_SC, 1); }
    });
    logoPixels = px;
  }

  function drawLogo(x, y) {
    if (!logoCache) buildLogo();
    ctx.drawImage(logoCache, x, y);
    // a sheen sweeps across the letters every few seconds
    const sweep = ((S.tick * 3) % 640) - 140;
    ctx.fillStyle = "rgba(255,250,225,0.85)";
    logoPixels.forEach(function (p) {
      const d = p.x - (p.y * 0.6) - sweep;
      if (d >= 0 && d < 5) ctx.fillRect(x + p.x, y + p.y, LOGO_SC, LOGO_SC);
    });
    // a line of receipts under the name, eaten left to right and then laid out again
    const n = 20, sp = 8, x0 = x + Math.round((LOGO_W - (n - 1) * sp) / 2), ly = y + LOGO_H + 2;
    const eaten = Math.floor((S.tick / 6) % (n + 8));
    for (let i = 0; i < n; i++) {
      if (i < eaten) continue;
      ctx.fillStyle = (i === eaten) ? C.power : C.pellet;
      ctx.fillRect(x0 + i * sp, ly, 2, 2);
    }
  }

  function drawAttract() {
    ctx.fillStyle = "rgba(5,10,7,0.88)";
    ctx.fillRect(OX, OY, MW, ROWS * T);

    drawLogo(Math.round(160 - LOGO_W / 2), 21);            // letters 23..50, shadow to 53, receipts at 56
    drawTextC(ctx, "SELF ASSESSMENT", 160, 64, C.dim, 1);
    if (!Bgm.playing() && !Snd.isMuted()) drawTextC(ctx, "TAP OR PRESS A KEY FOR MUSIC", 160, 212, C.dim, 1);

    const frame = Math.floor(S.tick / 9) % 2;
    const names = ["TAXPAYER", "ASSESSOR", "ALGORITHM", "JUNIOR", "COMPLIANCE"];
    const desc = ["THAT'S YOU", "BEHIND YOU", "THE MIRROR", "YOUR COLUMN", "GUARDS CORNER"];
    const cols = [C.pac, C.violet, C.teal, C.silver, C.brick];
    for (let i = 0; i < 5; i++) {
      const y = 78 + i * 19;
      blit(i === 0 ? pacSprite(RIGHT, frame) : insSprite(i - 1, RIGHT, frame), 58, y + 3);
      drawText(ctx, names[i], 74, y, cols[i], 1);
      drawText(ctx, desc[i], 174, y, C.dim, 1);
    }

    const blink = Math.floor(S.tick / 24) % 2 === 0;
    if (blink) drawTextC(ctx, "PRESS START", 160, 180, C.white, 1);
    drawTextC(ctx, "BEST  " + pad(S.best, 6), 160, 197, C.amber, 1);
  }

  /* =====================================================================
     STEP (called by the runtime at 60 Hz)
     ===================================================================== */
  let lastMode = "";
  function step() {
    readInput();
    if (!S.paused || S.mode !== "play") update(); else S.tick++;
    if (S.mode !== lastMode) { lastMode = S.mode; syncLeds(); }
  }

  /* =====================================================================
     INPUT (from the runtime)
     ===================================================================== */
  function setDir(d) {
    Snd.unlock();
    if (S.mode === "attract") { newGame(); return; }
    if (S.pac) S.pac.want = d;
  }
  function pressStart() {
    Snd.unlock();
    if (S.mode === "attract" || S.mode === "over") { newGame(); return; }
    S.paused = !S.paused;
    if (S.paused) Bgm.pause(); else Bgm.resume();
    syncLeds();
  }
  function readInput() {
    const h = api.input.held;
    if (h.up) setDir(UP); else if (h.down) setDir(DOWN); else if (h.left) setDir(LEFT); else if (h.right) setDir(RIGHT);
    if (api.input.take("start") || api.input.take("a")) pressStart();
  }
  function syncLeds() {
    api.setStatus(S.paused ? "Paused" : (S.mode === "attract" ? "Shoebox" : "Tax year " + taxYear()));
  }

  /* =====================================================================
     HIGH SCORE (per-viewer convenience only)
     ===================================================================== */
  function loadBest() {
    try { const v = localStorage.getItem("shoebox.best"); if (v) S.best = parseInt(v, 10) || 0; } catch (e) {}
  }
  function saveBest() {
    try { localStorage.setItem("shoebox.best", String(S.best)); } catch (e) {}
  }

  loadBest();
  buildGrid();
  resetActors();
  S.mode = "attract";
  syncLeds();
  Bgm.setMuted(api.muted()); Bgm.play();
  return {
    update: step,
    draw: draw,
    setMuted: function (m) { Snd.mute(m); Bgm.setMuted(m); },
    gesture: function () { Bgm.poke(); },
    destroy: function () { Bgm.destroy(); }
  };
  }
});
