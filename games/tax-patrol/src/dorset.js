/* The Jurassic Coast, Tax Patrol's third world, as numbers for tools/build-tax-patrol.js.
   Real ground: Purbeck from Durdle Door and Lulworth Cove in the west, past Kimmeridge,
   St Aldhelm's Head, Swanage and Old Harry Rocks, to Studland, Sandbanks and Poole
   Harbour with Brownsea Island in it. tools/patrol-terrain.js fetches it once (heights
   from the Terrarium elevation tiles, land cover, roads and the coastline from
   OpenStreetMap) and rasterises it into src/dorset/, which the build reads offline.

   The world is 512 texels a side and wraps, so the edges fade into the sea. Heights are
   metres turned into height units over the water (92), stretched upward so the chalk
   stands up on a small screen. Fractions are out of 256. */
"use strict";
module.exports = {
  /* the square on the ground, its centre and its side in metres (about 57 m a texel) */
  centre: { lat: 50655, lon: -2105 },    // thousandths of a degree
  span: 29000,
  zoom: 12,                              // the elevation tiles' zoom (about 24 m a pixel here)
  /* metres to height units: one unit is about ten metres at true scale; this is out of 256 per metre */
  stretch: 120,
  seaDepth: 40,                          // the deepest sea, in height units below the surface
  edge: 40,                              // the margin, in texels, over which the land sinks into the sea at the edges
  sand: 3,                               // beach within this many height units of the water, where the map says sand
  cliff: 7,                              // a drop over one texel above this is a rock face
  chalk: { west: 0, east: 512 },         // the faces are chalk white unless the map's cover says otherwise
  seed: 20261129,
  mips: [[1, 40], [2, 110]],
  mipTallest: false,
  /* the famous places, in thousandths of a degree, and what the build does at each.
     Most are a few texels across at this scale, so they are drawn a little larger than life. */
  places: {
    durdleDoor:   { lat: 50621, lon: -2277, arch: true },
    lulworthCove: { lat: 50618, lon: -2248, cove: 7 },
    kimmeridge:   { lat: 50608, lon: -2128 },
    stAldhelms:   { lat: 50578, lon: -2058 },
    swanage:      { lat: 50609, lon: -1955 },
    oldHarry:     { lat: 50643, lon: -1925, stacks: true },
    studland:     { lat: 50650, lon: -1950 },
    sandbanks:    { lat: 50684, lon: -1946 },
    brownsea:     { lat: 50690, lon: -1975 },
    corfeCastle:  { lat: 50639, lon: -2059, castle: true }
  }
};
