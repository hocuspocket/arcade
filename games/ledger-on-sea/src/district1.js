/* The Old Quay, Ledger-on-Sea's first district, as numbers for tools/build-ledger-on-sea.js.

   The map is 128 tiles a side, a tile four metres. North is up (y grows southward). The
   build lays the streets, fills each block between them with buildings by its zone, then
   the quay, the pier and the sea to the south. Everything here is a whole number. */
"use strict";

module.exports = {
  name: "THE OLD QUAY",
  size: 128,
  seed: 20261130,
  /* streets: where each begins (its first pavement tile), how many lanes, its name.
     A street is a pavement, its lanes, a pavement. Traffic keeps left. */
  streets: {
    h: [[8, 2, "NORTH RING"], [30, 2, "LEDGER LANE"], [52, 4, "HIGH STREET"], [78, 2, "FISCAL ROW"], [100, 2, "QUAY ROAD"]],
    v: [[8, 2, "WEST RING"], [30, 2, "ACCRUAL AVENUE"], [58, 4, "RECEIPTS ROW"], [88, 2, "NIL RETURN ROAD"], [116, 2, "EAST RING"]]
  },
  /* the errands' junctions are where these streets cross; this is how the game names each */
  junctionNames: { h: ["NORTH RING", "LEDGER LANE", "HIGH STREET", "FISCAL ROW", "QUAY ROAD"], v: ["WEST RING", "ACCRUAL AVE", "RECEIPTS ROW", "NIL RETURN RD", "EAST RING"] },
  /* the sea: planks from quay, open water from coast. The pier runs out from the quay. */
  quay: 104, coast: 108,
  pier: { x: 66, w: 6, to: 124 },
  /* what each block between the streets is, west to east, then north to south:
     terrace (brick houses), shops (taller, shopfronts with signs), civic (Ledger House in a
     square), park, docks (sheds and yards) */
  zones: [
    ["terrace", "terrace", "terrace", "terrace"],
    ["terrace", "shops", "civic", "shops"],
    ["park", "shops", "shops", "terrace"],
    ["docks", "docks", "docks", "docks"]
  ],
  /* storeys, lowest to highest, and the materials a lot may be built of */
  build: {
    terrace: { storeys: [2, 3], depth: 4, lot: [3, 5], mats: ["brickRed", "brickYel", "render"], gap: 20 },
    shops:   { storeys: [3, 5], depth: 5, lot: [3, 6], mats: ["brickRed", "brickYel", "stone", "render"], gap: 10 },
    docks:   { storeys: [2, 3], depth: 6, lot: [5, 9], mats: ["shed", "concrete", "brickRed"], gap: 70 },
    border:  { storeys: [3, 4], mats: ["brickRed", "brickYel", "concrete"] }
  },
  /* gap: out of 256, the lots left as open yards, so the wall of fronts is broken */
  ledgerHouse: { storeys: 14, w: 10, d: 8, mat: "stone", sign: "HMRC LEDGER HOUSE" },
  /* the shops' names, used once each where one fits its frontage (five letters a tile) */
  signs: [
    "CREATIVE ACCOUNTS", "THE VAT CAVE", "NIL RETURN CAFE", "LOOPHOLE AND SONS", "DEDUCTIBLE DONUTS",
    "WRITE-OFF MOTORS", "GROSS + NET FISH", "CAPITAL GAINS GYM", "THE OFFSHORE ARMS", "CASH ONLY",
    "BARELY LEGAL LLP", "TAXI DERMIST", "P45 PIZZA", "PETTY CASH AND CARRY", "BOOKS COOKED DAILY",
    "THE AUDIT TRAIL INN", "DOUBLE ENTRY DOORS", "FISCAL FITNESS", "ROUND IT DOWN", "ACCRUAL WORLD",
    "LIQUID ASSETS BAR", "SHELL COMPANY", "THE MARGINAL RATE", "HIDDEN FEES", "TILL DEATH",
    "DEPRECIATION STATION", "VAT'S THE WAY", "EXPENSE IT", "OFF THE BOOKS", "INVOICE CHOICE",
    "THE DIVIDEND", "RECEIPT DECEIT", "SELF ASSESSED", "TAX RELIEF MASSAGE", "LEDGER DOMAIN",
    "PAYE AS YOU GO", "GILT TRIP", "BEAR MARKET", "NET PROFIT NETS", "AMORTISED AND CO"
  ],
  /* trees, out of 256 of the park's tiles one could stand on */
  trees: 90,
  /* street furniture (src/stacks.js). A lamp stands on every sixth pavement tile; on the others,
     by the kind of block the pavement runs along, each thing out of 256. "edge" is the ring's
     outer pavement. */
  furniture: {
    terrace: [["wheelieBin", 36], ["pillarBox", 4], ["filingCabinet", 3], ["cone", 3], ["litterBin", 3]],
    shops:   [["bench", 10], ["litterBin", 10], ["planter", 10], ["phoneBox", 5], ["pillarBox", 5], ["bollard", 8]],
    civic:   [["bollard", 30], ["planter", 14], ["litterBin", 6]],
    park:    [["bench", 14], ["litterBin", 8], ["bollard", 10]],
    docks:   [["barrel", 10], ["crates", 9], ["bollard", 10], ["cone", 5], ["filingCabinet", 2]],
    edge:    [["litterBin", 4], ["pillarBox", 2], ["cone", 2]]
  },
  /* beside the park's paths, out of 256 */
  park: { bench: 40, litterBin: 14 },
  /* an open yard among the houses and shops with a skip in it, out of 256; the docks' yards keep
     crates and barrels, out of 256 of their front tiles */
  yard: { skip: 256, crates: 28, barrels: 28 },
  /* along the quay: a mooring bollard and a bench every so many tiles, crates and barrels out of 256 */
  quayside: { bollards: 4, benches: 8, crates: 7, barrels: 7 },
  /* channel markers, out of 256 of the open water */
  buoys: 2,
  /* where the day begins: a tile and a heading (0 east, 16384 south, 32768 west, 49152 north) */
  start: [40, 101, 0]
};
