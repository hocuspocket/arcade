// Goal Seek surfaces, weather and venues. Read by tools/build-goal-seek.js only.
//
// Surface numbers are out of 256, applied per tick:
//   roll    the ball's ground speed kept each tick       air     the same in the air
//   bounce  vertical speed kept on a bounce              accel   a player's acceleration toward his wish
//   top     a player's top speed                          slide   how far a slide tackle carries
//   puddle  the ball's ground speed kept in a puddle
// Weather: rain and snow are particle counts, wind a strength range in steps of 0 to 4
// (gust 1 means it comes and goes), puddles how many the pitch is painted with, bolt the
// [min, max] ticks between lightning strikes or 0, tint the scenery colours kept per channel.
// A venue's backdrop is one of crowd, office, sea, marquee, towers, trees, flats, palace,
// fair and skyline; stripes is the width of a mowing stripe in px, 0 for none.
module.exports = {
  surfaces: {
    grass:  { roll: 250, air: 255, bounce: 128, accel: 64, top: 256, slide: 256, puddle: 222 },
    tarmac: { roll: 252, air: 255, bounce: 176, accel: 64, top: 264, slide: 208, puddle: 226 },
    sand:   { roll: 238, air: 255, bounce: 56,  accel: 44, top: 216, slide: 176, puddle: 220 },
    mud:    { roll: 236, air: 255, bounce: 40,  accel: 40, top: 212, slide: 320, puddle: 214 },
    ice:    { roll: 254, air: 255, bounce: 144, accel: 14, top: 256, slide: 512, puddle: 240 },
    snow:   { roll: 244, air: 255, bounce: 80,  accel: 40, top: 228, slide: 288, puddle: 230 }
  },

  weathers: {
    clear:    { rain: 0,  snow: 0,  windMin: 0, windMax: 0, gust: 0, puddles: 0,  bolt: 0,           tint: [256, 256, 256] },
    wind:     { rain: 0,  snow: 0,  windMin: 2, windMax: 3, gust: 1, puddles: 0,  bolt: 0,           tint: [248, 248, 252] },
    rain:     { rain: 56, snow: 0,  windMin: 0, windMax: 1, gust: 0, puddles: 9,  bolt: 0,           tint: [212, 220, 236] },
    storm:    { rain: 72, snow: 0,  windMin: 1, windMax: 2, gust: 1, puddles: 11, bolt: [900, 1500], tint: [180, 188, 212] },
    snow:     { rain: 0,  snow: 44, windMin: 0, windMax: 1, gust: 0, puddles: 0,  bolt: 0,           tint: [236, 240, 252] },
    blizzard: { rain: 0,  snow: 80, windMin: 2, windMax: 4, gust: 1, puddles: 0,  bolt: 0,           tint: [204, 212, 236] }
  },

  venues: [
    { key: "carpark",    name: "THE CAR PARK",     surface: "tarmac", backdrop: "office",  weather: "clear",    stripes: 0 },
    { key: "sandbanks",  name: "SANDBANKS",        surface: "sand",   backdrop: "sea",     weather: "wind",     stripes: 0 },
    { key: "hurlingham", name: "HURLINGHAM LAWN",  surface: "grass",  backdrop: "marquee", weather: "clear",    stripes: 32 },
    { key: "canary",     name: "CANARY WHARF",     surface: "tarmac", backdrop: "towers",  weather: "wind",     stripes: 0 },
    { key: "richmond",   name: "RICHMOND MEADOWS", surface: "grass",  backdrop: "trees",   weather: "storm",    stripes: 64 },
    { key: "hackney",    name: "HACKNEY MARSHES",  surface: "mud",    backdrop: "flats",   weather: "rain",     stripes: 0 },
    { key: "somerset",   name: "SOMERSET HOUSE",   surface: "ice",    backdrop: "palace",  weather: "clear",    stripes: 0 },
    { key: "hydepark",   name: "HYDE PARK",        surface: "snow",   backdrop: "fair",    weather: "snow",     stripes: 0 },
    { key: "roof",       name: "THE HMRC ROOF",    surface: "snow",   backdrop: "skyline", weather: "blizzard", stripes: 0 }
  ]
};
