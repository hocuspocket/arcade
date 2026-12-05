/* The filing days of Tax Patrol, one sortie each. The sun goes down as the clock runs;
   every return must be collected before it does.

   returns: how many float over the lakes that day. ticks: daylight, at 60 a second.
   spread: how far from the start they are scattered, in texels (the world is 512).
   high: out of 256, the share that float high, some inside the cloud.
   clouds: how many cumulus. seed: where everything is.
   world: which world the day is flown over (0 the lake country, 1 the harbour city, 2 the Jurassic Coast),
   where: what the day card calls it. */
"use strict";

module.exports = [
  { name: "MON 27 JAN", returns: 8,  ticks: 4500, spread: 210, high: 40,  clouds: 10, seed: 101, world: 0, where: "OVER THE LAKES" },
  { name: "TUE 28 JAN", returns: 10, ticks: 5700, spread: 230, high: 70,  clouds: 14, seed: 202, world: 1, where: "OVER THE HARBOUR CITY" },
  { name: "WED 29 JAN", returns: 12, ticks: 5400, spread: 240, high: 100, clouds: 18, seed: 303, world: 2, where: "THE JURASSIC COAST" },
  { name: "THU 30 JAN", returns: 14, ticks: 6000, spread: 250, high: 130, clouds: 22, seed: 404, world: 0, where: "OVER THE LAKES" },
  { name: "FRI 31 JAN", returns: 16, ticks: 5700, spread: 250, high: 160, clouds: 26, seed: 505, world: 0, where: "OVER THE LAKES" }
];
