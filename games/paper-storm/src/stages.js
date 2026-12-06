// Stage scripts for cartridge 02, Paper Storm. Read by tools/build-paper-storm.js only.
//
// Four stages, one per tax quarter. Each is a list of events keyed by dist, the
// script clock in scroll pixels, which the cartridge advances with the scroll
// except while a boss is alive. Events must be in non decreasing dist order.
//
//   { at, spawn, type, count, spacing, ex, ey?, spread?, mirror?, both? }
//       count enemies of type on pattern spawn, one every spacing ticks, entering at
//       x ex (a side pattern needs ey). spread px separates the members instead of
//       time when spacing is 0 (a squad); mirror flips the pattern; both spawns the
//       mirror as well from 320 - ex (a pincer)
//   { at, midboss }  { at, boss }    the script clock holds while either is alive
//   { at, speed }                    scroll speed from here, 24.8 px per tick
//   { at, check: true }              where an appeal resumes
//   { at, text }                     a 90 tick banner
//   { at, music }                    a slot: title, q1, q2, q3, q4, boss
//   { at, palette }                  swap the scenery colour block: london, riverside, coast, coastNight, snow
//   { at, ground, x, count?, dx?, dy? }
//       a ground target of that kind (src/grounds.js) at x, coming over the top of the screen as
//       the script passes at; count of them, dx apart across the strip or dy apart along it
//
//   name, quarter, lengthPx (the end boss arrives here), baseSpeed (24.8), scenery
//   (the starting colour block), theme (which scene under tools/evaders-scenery is the ground)
//   light    [{ at, block } ...] the scenery colours at those distances, blended between; the
//            first is at 0 on the scenery block. A stage without one keeps its block.
//   cycles   [{ slot, every, colours }] a scenery slot whose colour steps on every so many ticks
//   shadow   [dx, dy] where a flyer's shadow falls on the ground; leave it out at night

module.exports = {
  ranks: [
    { min: 32000, name: "PARTNER MATERIAL" },
    { min: 18000, name: "SOLID YEAR" },
    { min: 8000,  name: "CUT IT FINE" },
    { min: 0,     name: "SCRAPED IT" }
  ],

  stages: [
    {
      name: "CENTRAL LONDON", quarter: "APR TO JUN", lengthPx: 4800, baseSpeed: 224, scenery: "londonDawn", theme: "london",
      // dawn over Whitehall and the river, full morning by the time the park opens out
      light: [{ at: 0, block: "londonDawn" }, { at: 1300, block: "londonDawn" }, { at: 3500, block: "londonDay" }],
      cycles: [
        { slot: "spark", every: 9, colours: ["#FFF0C8", "#A8B8B8", "#FFE0A0", "#C8D0C8"] },
        { slot: "neon", every: 26, colours: ["#FF6FA8", "#6FD8FF", "#FFE066", "#8CFFD1"] },
        { slot: "beacon", every: 30, colours: ["#FF3A3A", "#7A2A2A"] }
      ],
      shadow: [-13, 6],
      events: [
        { at: 0, check: true }, { at: 0, text: "Q1  APRIL TO JUNE" }, { at: 0, music: "q1" },
        { at: 16,   spawn: "hold",     type: "umbrella", count: 2, spacing: 0,  ex: 120, spread: 60 },
        { at: 52,   ground: "safe",    x: 14 },
        { at: 110,  spawn: "slant",    type: "umbrella", count: 3, spacing: 16, ex: 24, both: true },
        { at: 190,  ground: "desk",    x: 300 },
        { at: 200,  spawn: "dive",     type: "van",      count: 4, spacing: 20, ex: 96 },
        { at: 300,  ground: "kiosk",   x: 238, count: 3, dx: 16 },
        { at: 350,  spawn: "dive",     type: "van",      count: 4, spacing: 20, ex: 224 },
        { at: 400,  text: "WESTMINSTER" },
        { at: 440,  spawn: "slant",    type: "umbrella", count: 2, spacing: 16, ex: 24, both: true },
        { at: 496,  ground: "kiosk",   x: 22, count: 3, dx: 16 },
        { at: 600,  spawn: "zigzag",   type: "van",      count: 5, spacing: 18, ex: 160 },
        { at: 740,  spawn: "slant",    type: "umbrella", count: 2, spacing: 16, ex: 24, both: true },
        { at: 800,  spawn: "dive",     type: "van",      count: 4, spacing: 16, ex: 64 },
        { at: 850,  spawn: "slant",    type: "crypto",   count: 3, spacing: 16, ex: 32, both: true },
        { at: 900,  spawn: "dive",     type: "van",      count: 4, spacing: 16, ex: 256 },
        { at: 960,  text: "THE THAMES" },
        { at: 966,  ground: "kiosk",   x: 30, count: 2, dx: 20 },
        { at: 1000, spawn: "slant",    type: "umbrella", count: 4, spacing: 16, ex: 24, both: true },
        { at: 1200, spawn: "hold",     type: "umbrella", count: 3, spacing: 0,  ex: 120, spread: 40 },
        { at: 1330, spawn: "slant",    type: "umbrella", count: 2, spacing: 16, ex: 24, both: true },
        { at: 1400, spawn: "scurve",   type: "van",      count: 5, spacing: 20, ex: 160 },
        { at: 1412, ground: "safe",    x: 262 },
        { at: 1440, text: "TRAFALGAR SQUARE" },
        { at: 1590, ground: "desk",    x: 84 },
        { at: 1600, spawn: "zigzag",   type: "van",      count: 6, spacing: 16, ex: 200 },
        { at: 1700, ground: "desk",    x: 236 },
        { at: 1720, ground: "kiosk",   x: 84, count: 2, dx: 16 },
        { at: 1880, text: "REGENT STREET" },
        { at: 1900, spawn: "strafe",   type: "umbrella", count: 3, spacing: 24, ex: 40, both: true },
        { at: 2100, spawn: "circle",   type: "crypto",   count: 3, spacing: 24, ex: 160 },
        { at: 2300, spawn: "hold",     type: "umbrella", count: 3, spacing: 0,  ex: 200, spread: 40 },
        // the glider is fought over five bands of Regent Street that loop under it, 2400 to 2640
        { at: 2400, midboss: "glider" }, { at: 2400, check: true },
        { at: 2641, spawn: "pincer",   type: "umbrella", count: 3, spacing: 20, ex: 40, both: true },
        { at: 2800, spawn: "hold",     type: "crypto",   count: 3, spacing: 0,  ex: 160, spread: 40 },
        { at: 2940, spawn: "dropback", type: "umbrella", count: 4, spacing: 24, ex: 100 },
        { at: 3100, spawn: "zigzag",   type: "van",      count: 6, spacing: 14, ex: 120 },
        { at: 3300, spawn: "homer",    type: "nudge",    count: 2, spacing: 40, ex: 80 },
        { at: 3360, text: "HYDE PARK" },
        { at: 3440, ground: "kiosk",   x: 60, count: 3, dx: 18 },
        { at: 3500, spawn: "eight",    type: "yacht",    count: 2, spacing: 40, ex: 120 },
        { at: 3600, ground: "desk",    x: 250 },
        { at: 3700, spawn: "swoop",    type: "van",      count: 4, spacing: 12, ex: -16, ey: 72, both: true },
        { at: 3900, spawn: "slant",    type: "crypto",   count: 4, spacing: 16, ex: 32, both: true },
        { at: 3980, ground: "kiosk",   x: 120, count: 4, dx: 18 },
        { at: 4100, spawn: "hold",     type: "shell",    count: 3, spacing: 0,  ex: 160, spread: 40 },
        { at: 4180, spawn: "slant",    type: "umbrella", count: 3, spacing: 16, ex: 24, both: true },
        { at: 4262, ground: "safe",    x: 104 },
        { at: 4262, ground: "safe",    x: 216 },
        { at: 4300, spawn: "circle",   type: "crypto",   count: 4, spacing: 20, ex: 200 },
        { at: 4320, text: "THE MALL" },
        // the cash vans' morning round: a convoy driving up the Mall, one column each side
        { at: 4370, ground: "cashvan", x: 144, count: 4, dy: 22 },
        { at: 4430, ground: "cashvan", x: 176, count: 4, dy: 22 },
        { at: 4500, spawn: "eight",    type: "yacht",    count: 3, spacing: 30, ex: 200 },
        { at: 4600, text: "BUCKINGHAM PALACE" },
        { at: 4672, ground: "safe",    x: 96 },
        { at: 4672, ground: "safe",    x: 224 },
        { at: 4800, boss: "zeppelin" }
      ]
    },
    {
      name: "RICHMOND RIVERSIDE", quarter: "JUL TO SEP", lengthPx: 5400, baseSpeed: 256, scenery: "riversideNoon", theme: "riverside",
      // a July afternoon from Kew upstream; by Kingston the sun is low and gold
      light: [{ at: 0, block: "riversideNoon" }, { at: 2400, block: "riversideNoon" }, { at: 4800, block: "riversideGold" }],
      cycles: [
        { slot: "spark", every: 8, colours: ["#FFFFFF", "#9CC4AE", "#FFF4D0", "#BCD8C8"] }
      ],
      shadow: [-7, 9],
      events: [
        { at: 0, check: true }, { at: 0, text: "Q2  JULY TO SEPTEMBER" }, { at: 0, music: "q2" },
        { at: 150,  spawn: "scurve",   type: "crypto",   count: 5, spacing: 20, ex: 160 },
        { at: 160,  ground: "desk",    x: 62 },
        { at: 200,  text: "KEW GARDENS" },
        { at: 350,  spawn: "pincer",   type: "yacht",    count: 3, spacing: 20, ex: 40, both: true },
        { at: 430,  ground: "safe",    x: 287 },
        { at: 520,  ground: "kiosk",   x: 40, count: 3, dx: 15 },
        { at: 550,  spawn: "dive",     type: "van",      count: 6, spacing: 12, ex: 80 },
        { at: 650,  spawn: "dive",     type: "van",      count: 6, spacing: 12, ex: 240 },
        { at: 800,  spawn: "strafe",   type: "umbrella", count: 3, spacing: 24, ex: 40, both: true },
        { at: 1000, spawn: "homer",    type: "nudge",    count: 3, spacing: 40, ex: 160 },
        { at: 1200, spawn: "arcin",    type: "shell",    count: 2, spacing: 30, ex: -16, ey: 40, both: true },
        { at: 1250, text: "RICHMOND" },
        { at: 1270, ground: "safe",    x: 30 },
        { at: 1380, ground: "safe",    x: 64 },
        { at: 1400, spawn: "circle",   type: "carousel", count: 2, spacing: 40, ex: 160 },
        { at: 1440, ground: "desk",    x: 112 },
        { at: 1520, spawn: "zigzag",   type: "van",      count: 4, spacing: 14, ex: 220 },
        { at: 1580, ground: "kiosk",   x: 14, count: 3, dx: 16 },
        { at: 1600, text: "LOAN CHARGE" },
        { at: 1600, spawn: "heavy",    type: "loan",     count: 1, spacing: 0,  ex: 160 },
        { at: 1750, ground: "safe",    x: 283 },
        { at: 1800, spawn: "zigzag",   type: "van",      count: 6, spacing: 14, ex: 120 },
        { at: 2000, spawn: "hold",     type: "crypto",   count: 3, spacing: 0,  ex: 120, spread: 40 },
        { at: 2030, ground: "safe",    x: 40 },
        { at: 2030, ground: "safe",    x: 80 },
        { at: 2100, text: "PETERSHAM MEADOWS" },
        { at: 2200, spawn: "eight",    type: "yacht",    count: 2, spacing: 40, ex: 200 },
        { at: 2230, text: "EEL PIE ISLAND" },
        { at: 2280, ground: "superyacht", x: 212 },
        { at: 2430, text: "HAM HOUSE" },
        { at: 2440, ground: "desk",    x: 30 },
        { at: 2450, spawn: "pincer",   type: "umbrella", count: 4, spacing: 16, ex: 48, both: true },
        { at: 2500, ground: "safe",    x: 54 },
        // the seaplane is fought over five bands of meadow and straight river that loop under it, 2688 to 2928
        { at: 2688, midboss: "seaplane" }, { at: 2688, check: true },
        { at: 2950, spawn: "swoop",    type: "yacht",    count: 3, spacing: 14, ex: -16, ey: 72, both: true },
        { at: 3080, spawn: "eight",    type: "yacht",    count: 3, spacing: 30, ex: 120 },
        { at: 3170, text: "TEDDINGTON LOCK" },
        { at: 3200, spawn: "hold",     type: "crypto",   count: 3, spacing: 0,  ex: 80,  spread: 40 },
        { at: 3200, spawn: "hold",     type: "crypto",   count: 3, spacing: 0,  ex: 240, spread: 40 },
        { at: 3450, spawn: "dropback", type: "shell",    count: 4, spacing: 24, ex: 160 },
        { at: 3560, spawn: "slant",    type: "umbrella", count: 2, spacing: 16, ex: 24, both: true },
        { at: 3640, ground: "superyacht", x: 213 },
        { at: 3650, spawn: "pincer",   type: "umbrella", count: 3, spacing: 20, ex: 40, both: true },
        { at: 3740, spawn: "zigzag",   type: "van",      count: 4, spacing: 14, ex: 90 },
        { at: 3760, ground: "superyacht", x: 127 },
        { at: 3850, text: "KINGSTON" },
        { at: 3900, spawn: "slant",    type: "umbrella", count: 2, spacing: 16, ex: 24, both: true },
        { at: 3900, spawn: "homer",    type: "nudge",    count: 4, spacing: 30, ex: 200 },
        { at: 3990, ground: "desk",    x: 40 },
        { at: 4100, spawn: "heavy",    type: "loan",     count: 1, spacing: 0,  ex: 100 },
        { at: 4100, spawn: "circle",   type: "carousel", count: 2, spacing: 40, ex: 220 },
        { at: 4260, ground: "kiosk",   x: 104, count: 2, dy: 30 },
        { at: 4300, speed: 320 },
        { at: 4300, text: "KINGSTON REACH" },
        // the regatta nobody entered: speedboats racing up the straight reach, faster than the river scrolls
        // under them, so they stay on screen with the drone; the moored boats keep to the banks here
        { at: 4330, ground: "speedboat", x: 146, count: 3, dy: 34 },
        { at: 4350, spawn: "dive",     type: "van",      count: 6, spacing: 12, ex: 120 },
        { at: 4400, ground: "speedboat", x: 188, count: 3, dy: 34 },
        { at: 4560, ground: "speedboat", x: 166, count: 3, dy: 30 },
        { at: 4580, ground: "superyacht", x: 206 },
        { at: 4640, spawn: "slant",    type: "crypto",   count: 3, spacing: 14, ex: 24, both: true },
        { at: 4700, ground: "speedboat", x: 140, count: 2, dy: 40 },
        { at: 4750, spawn: "dive",     type: "van",      count: 8, spacing: 10, ex: 200 },
        { at: 4820, ground: "superyacht", x: 126 },
        { at: 4900, speed: 256 },
        { at: 4996, ground: "desk",    x: 90 },
        { at: 5000, spawn: "scurve",   type: "crypto",   count: 5, spacing: 16, ex: 160 },
        { at: 5000, ground: "superyacht", x: 206 },
        { at: 5040, ground: "safe",    x: 50 },
        { at: 5200, text: "KINGSTON BRIDGE" },
        { at: 5280, ground: "safe",    x: 50 },
        { at: 5300, ground: "safe",    x: 272 },
        { at: 5400, boss: "heli" }
      ]
    },
    {
      name: "POOLE BAY", quarter: "OCT TO DEC", lengthPx: 6000, baseSpeed: 288, scenery: "baySunset", theme: "coast",
      // sunset over Poole Harbour, dusk along the chines, night by Bournemouth; no flyer shadows, the sun is too low
      light: [{ at: 0, block: "baySunset" }, { at: 1300, block: "baySunset" }, { at: 2500, block: "bayDusk" }, { at: 3500, block: "bayNight" }],
      cycles: [
        { slot: "spark", every: 8, colours: ["#FFF0D8", "#C8C8E0", "#FFFFFF", "#A8B0D0"] },
        // the fireworks off the pier: bursts painted in these two slots flash on and go dark again
        { slot: "beacon", every: 5, colours: ["#FF3A3A", "#FFD866", "#FF8A3A", "#FFFFFF", "#0E162E", "#0E162E", "#0E162E", "#0E162E"] },
        { slot: "neon", every: 7, colours: ["#0E162E", "#0E162E", "#6FD8FF", "#FF6FA8", "#FFFFFF", "#0E162E", "#0E162E"] }
      ],
      events: [
        { at: 0, check: true }, { at: 0, text: "Q3  OCTOBER TO DECEMBER" }, { at: 0, music: "q3" },
        { at: 100,  spawn: "pincer",   type: "crypto",   count: 4, spacing: 16, ex: 40, both: true },
        { at: 150,  text: "POOLE QUAY" },
        { at: 300,  ground: "kiosk",   x: 104, count: 3, dx: 16 },
        { at: 300,  spawn: "arcin",    type: "shell",    count: 2, spacing: 30, ex: -16, ey: 40, both: true },
        { at: 470,  ground: "safe",    x: 120 },
        { at: 470,  ground: "superyacht", x: 270 },
        { at: 500,  spawn: "heavy",    type: "loan",     count: 1, spacing: 0,  ex: 160, spread: 128 },
        { at: 700,  ground: "desk",    x: 110 },
        { at: 700,  spawn: "scurve",   type: "carousel", count: 2, spacing: 24, ex: 160 },
        { at: 740,  ground: "safe",    x: 210 },
        { at: 920,  spawn: "homer",    type: "nudge",    count: 3, spacing: 30, ex: 120 },
        { at: 1000, ground: "superyacht", x: 290 },
        { at: 1100, spawn: "zigzag",   type: "van",      count: 8, spacing: 12, ex: 160 },
        { at: 1200, text: "SANDBANKS" },
        { at: 1300, spawn: "strafe",   type: "shell",    count: 3, spacing: 24, ex: 40, both: true },
        { at: 1450, ground: "safe",    x: 123 },
        { at: 1500, spawn: "eight",    type: "yacht",    count: 3, spacing: 30, ex: 120 },
        { at: 1500, spawn: "circle",   type: "carousel", count: 2, spacing: 40, ex: 220 },
        { at: 1540, ground: "superyacht", x: 44 },
        // the cash vans' round of the villas, up Banks Road
        { at: 1560, ground: "cashvan", x: 155, count: 3, dy: 22 },
        { at: 1600, ground: "cashvan", x: 163, count: 3, dy: 22 },
        { at: 1750, spawn: "hold",     type: "shell",    count: 3, spacing: 0,  ex: 80,  spread: 40 },
        { at: 1750, spawn: "hold",     type: "shell",    count: 3, spacing: 0,  ex: 240, spread: 40 },
        { at: 1780, ground: "superyacht", x: 40 },
        { at: 2000, spawn: "dropback", type: "umbrella", count: 6, spacing: 18, ex: 160 },
        { at: 2050, text: "BRANKSOME CHINE" },
        { at: 2075, ground: "desk",    x: 195 },
        { at: 2176, ground: "safe",    x: 46 },
        { at: 2180, spawn: "swoop",    type: "van",      count: 3, spacing: 12, ex: -16, ey: 72, both: true },
        { at: 2300, ground: "kiosk",   x: 182, count: 3, dy: 30 },
        { at: 2340, ground: "safe",    x: 150 },
        { at: 2400, spawn: "pincer",   type: "yacht",    count: 3, spacing: 16, ex: 48, both: true },
        { at: 2620, spawn: "homer",    type: "nudge",    count: 3, spacing: 30, ex: 200 },
        { at: 2700, ground: "safe",    x: 170 },
        // the rocket is fought over five bands of cliff, huts and groynes that loop under it, 2784 to 3024
        { at: 2784, midboss: "rocket" }, { at: 2784, check: true },
        { at: 3040, spawn: "strafe",   type: "shell",    count: 3, spacing: 24, ex: 40, both: true },
        { at: 3100, spawn: "pincer",   type: "yacht",    count: 4, spacing: 16, ex: 40, both: true },
        { at: 3100, spawn: "pincer",   type: "carousel", count: 2, spacing: 16, ex: 100, both: true },
        { at: 3350, spawn: "heavy",    type: "loan",     count: 2, spacing: 100, ex: 160, spread: 96 },
        { at: 3500, text: "LIGHTS ON" },
        { at: 3600, spawn: "homer",    type: "nudge",    count: 4, spacing: 28, ex: 160 },
        { at: 3650, text: "BOURNEMOUTH" },
        { at: 3720, ground: "safe",    x: 46 },
        { at: 3800, spawn: "slant",    type: "crypto",   count: 5, spacing: 14, ex: 32, both: true },
        { at: 4000, spawn: "hold",     type: "shell",    count: 3, spacing: 0,  ex: 160, spread: 40 },
        { at: 4100, ground: "kiosk",   x: 182, count: 3, dy: 26 },
        { at: 4200, ground: "safe",    x: 60 },
        { at: 4200, spawn: "eight",    type: "yacht",    count: 4, spacing: 24, ex: 200 },
        { at: 4400, spawn: "scurve",   type: "crypto",   count: 6, spacing: 16, ex: 160 },
        { at: 4500, ground: "superyacht", x: 276 },
        { at: 4600, spawn: "dropback", type: "umbrella", count: 4, spacing: 20, ex: 100 },
        { at: 4700, text: "LOWER GARDENS" },
        { at: 4800, spawn: "hold",     type: "shell",    count: 3, spacing: 0,  ex: 80,  spread: 40 },
        { at: 4800, spawn: "hold",     type: "shell",    count: 3, spacing: 0,  ex: 240, spread: 40 },
        { at: 4820, ground: "desk",    x: 150 },
        { at: 5050, spawn: "circle",   type: "carousel", count: 3, spacing: 30, ex: 160 },
        { at: 5250, spawn: "dive",     type: "van",      count: 10, spacing: 8, ex: 120 },
        { at: 5300, ground: "superyacht", x: 280 },
        { at: 5400, spawn: "zigzag",   type: "van",      count: 8, spacing: 12, ex: 200 },
        { at: 5500, ground: "safe",    x: 30 },
        { at: 5600, spawn: "pincer",   type: "crypto",   count: 4, spacing: 16, ex: 48, both: true },
        { at: 5800, text: "THE PIER" },
        // the fireworks: three batteries on the pier deck, still firing their fans while Phoenix Co is fought
        { at: 5900, ground: "launcher", x: 205, count: 3, dx: 34 },
        { at: 6000, boss: "phoenix" }
      ]
    },
    {
      name: "THE DEADLINE", quarter: "JANUARY", lengthPx: 6600, baseSpeed: 320, scenery: "snow", theme: "snow",
      events: [
        { at: 0, check: true }, { at: 0, text: "Q4  JANUARY" }, { at: 0, music: "q4" },
        { at: 100,  spawn: "pincer",   type: "shell",    count: 4, spacing: 16, ex: 40, both: true },
        { at: 300,  spawn: "arcin",    type: "carousel", count: 2, spacing: 30, ex: -16, ey: 40, both: true },
        { at: 500,  spawn: "heavy",    type: "loan",     count: 2, spacing: 0,  ex: 160, spread: 128 },
        { at: 700,  spawn: "eight",    type: "yacht",    count: 3, spacing: 24, ex: 160 },
        { at: 920,  spawn: "homer",    type: "nudge",    count: 5, spacing: 24, ex: 120 },
        { at: 1100, spawn: "hold",     type: "crypto",   count: 3, spacing: 0,  ex: 80,  spread: 40 },
        { at: 1100, spawn: "hold",     type: "crypto",   count: 3, spacing: 0,  ex: 240, spread: 40 },
        { at: 1350, spawn: "strafe",   type: "shell",    count: 3, spacing: 24, ex: 40, both: true },
        { at: 1550, spawn: "zigzag",   type: "van",      count: 8, spacing: 12, ex: 160 },
        { at: 1700, text: "BLIZZARD" }, { at: 1700, speed: 512 },
        { at: 1750, spawn: "dive",     type: "van",      count: 12, spacing: 6, ex: 120 },
        { at: 1900, spawn: "swoop",    type: "yacht",    count: 3, spacing: 14, ex: -16, ey: 72, both: true },
        { at: 2050, spawn: "slant",    type: "umbrella", count: 6, spacing: 12, ex: 24, both: true },
        { at: 2250, spawn: "homer",    type: "nudge",    count: 8, spacing: 20, ex: 160 },
        { at: 2400, spawn: "dive",     type: "van",      count: 12, spacing: 6, ex: 200 },
        { at: 2500, speed: 320 },
        { at: 2650, spawn: "scurve",   type: "crypto",   count: 6, spacing: 16, ex: 160 },
        { at: 2900, midboss: "balloon" }, { at: 2900, check: true },
        { at: 3000, spawn: "pincer",   type: "carousel", count: 3, spacing: 20, ex: 48, both: true },
        { at: 3200, spawn: "strafe",   type: "shell",    count: 3, spacing: 24, ex: 40, both: true },
        { at: 3400, spawn: "heavy",    type: "loan",     count: 4, spacing: 60, ex: 160, spread: 64 },
        { at: 3600, spawn: "dropback", type: "shell",    count: 6, spacing: 18, ex: 160 },
        { at: 3800, spawn: "scurve",   type: "crypto",   count: 8, spacing: 14, ex: 160 },
        { at: 3950, spawn: "zigzag",   type: "van",      count: 4, spacing: 12, ex: 100 },
        { at: 4000, spawn: "eight",    type: "yacht",    count: 4, spacing: 24, ex: 120 },
        { at: 4200, spawn: "zigzag",   type: "van",      count: 10, spacing: 10, ex: 200 },
        { at: 4400, spawn: "pincer",   type: "yacht",    count: 4, spacing: 16, ex: 40, both: true },
        { at: 4600, spawn: "hold",     type: "shell",    count: 3, spacing: 0,  ex: 160, spread: 40 },
        { at: 4800, spawn: "homer",    type: "nudge",    count: 8, spacing: 20, ex: 160 },
        { at: 5000, spawn: "circle",   type: "carousel", count: 3, spacing: 30, ex: 160 },
        { at: 5200, spawn: "arcin",    type: "shell",    count: 2, spacing: 30, ex: -16, ey: 40, both: true },
        { at: 5400, text: "31 JANUARY" },
        { at: 5500, spawn: "hold",     type: "shell",    count: 3, spacing: 0,  ex: 80,  spread: 40 },
        { at: 5500, spawn: "hold",     type: "shell",    count: 3, spacing: 0,  ex: 240, spread: 40 },
        { at: 5620, spawn: "zigzag",   type: "van",      count: 5, spacing: 12, ex: 200 },
        { at: 5750, spawn: "homer",    type: "nudge",    count: 6, spacing: 20, ex: 160 },
        { at: 5950, spawn: "pincer",   type: "yacht",    count: 3, spacing: 16, ex: 48, both: true },
        { at: 6150, spawn: "dropback", type: "shell",    count: 6, spacing: 16, ex: 160 },
        { at: 6350, spawn: "dive",     type: "van",      count: 10, spacing: 8, ex: 160 },
        { at: 6450, text: "THE DEADLINE" },
        { at: 6600, boss: "jet" }
      ]
    }
  ]
};
