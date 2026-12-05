// A hand-written stand-in for a generated asset file, for tools/jsc/test only.
var JSC_TEST_ASSETS = (function () {
  "use strict";
  function U8(a) { return Uint8Array.from(a); }
  return {
    lim: { lo: 3, hi: 250, name: "TEST" },
    table: Int16Array.from([-32768, -1, 0, 1, 32767, 1000]),
    words: ["ALPHA", "BRAVO", "CHARLIE"],
    spr: { w: 3, h: 2, ax: 1, ay: 1, data: U8([1, 2, 3, 4, 0, 6]) },
    sprs: [
      { w: 2, h: 2, ax: 0, ay: 0, data: U8([7, 7, 7, 7]) },
      { w: 1, h: 3, ax: 0, ay: 2, pts: [1, -2], data: U8([8, 9, 10]) }
    ],
    rows: [[1, 2], [3, 4], [5, 6]],
    /* dictionaries (named in cart.json): records of two shapes, strings, string pairs, numbers, and one per unit */
    kinds: { a: { hp: 1, name: "AY" }, b: { hp: 2, name: "BE", extra: 7 }, c: { hp: 3, name: "SEE" } },
    sounds: { lo: "LOW", hi: "HIGH" },
    pairs: { "a:b": ["AB ONE", "AB TWO"], "b:c": ["BC", "BC TWO"] },
    costs: { a: 5, b: 9 },
    units: [
      { id: "u0", moves: { jab: { d: 1, f: [1, 2] }, kick: { d: 2, f: [3] } } },
      { id: "u1", moves: { jab: { d: 4, f: [5] }, sweep: { d: 6, f: [7, 8, 9] } } }
    ]
  };
})();
if (typeof module !== "undefined") module.exports = JSC_TEST_ASSETS;
