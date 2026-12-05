/* The patrol jet, an original twin-engine, twin-tail fighter, as a low-poly model the
   build renders into every sprite the game blits: the chase frames (rolls by pitches),
   the top-down frames (headings) and the menu cover's.

   Units are tenths; x forward, y right, z up. Only the right half is written; the build
   mirrors it.
   - sections: the fuselage, lofted through eight-sided rings from the nose back, so the
     light rolls round it: [x, half width, top, bottom, the middle's height, material].
   - nose: the radome's tip. tail: the rear face, closed by the nozzle.
   - plates: the flying surfaces, each a polygon given real thickness (thick, tenths), so
     none disappears when it turns edge-on to the camera: [material, thick, points...].
   - canopy: the bubble, faces on named points (mirrored).
   Materials: camo (split dark and light by a splinter pattern), radome, canopy, cap (the
   red fin tips), nozzle, intake. */
"use strict";

module.exports = {
  nose: [88, 0, 2],
  sections: [
    [72, 5, 8, -3, 2, "radome"],
    [56, 9, 12, -7, 2, "radome"],
    [40, 13, 14, -10, 2, "camo"],
    [22, 16, 15, -11, 3, "camo"],
    [-4, 19, 15, -12, 2, "camo"],
    [-30, 20, 14, -12, 2, "camo"],
    [-56, 19, 12, -10, 2, "camo"],
    [-72, 17, 10, -8, 2, "camo"]
  ],
  nozzles: { x: -77, y: 9, z: 1, r: 5 },   // the two engine exhausts behind the tail face
  intakes: { x0: 30, x1: 6, y: 17, z0: -9, z1: -1, out: 5 },  // the boxes under the wing roots, open at the front
  plates: [
    /* the cropped delta wing, thicker at the root */
    ["camo", 3, [12, 15, 1], [-58, 19, 1], [-58, 64, 0], [-40, 64, 0]],
    /* the canted fins, the red cap at the top as its own plate */
    ["camo", 2, [-38, 14, 9], [-70, 15, 9], [-77, 25, 31], [-62, 24, 31]],
    ["cap", 2, [-62, 24, 31], [-77, 25, 31], [-80, 27, 38], [-64, 26, 38]],
    /* the tailplane */
    ["camo", 2, [-56, 18, 1], [-76, 18, 1], [-82, 40, 0], [-72, 40, 0]]
  ],
  canopy: {
    points: { c0: [48, 0, 12], c1: [26, 7, 14], c2: [14, 0, 24], c3: [-6, 6, 16], c4: [-14, 0, 16], c5: [36, 5, 13] },
    faces: [["c0", "c2", "c5"], ["c5", "c2", "c1"], ["c1", "c2", "c3"], ["c3", "c2", "c4"]]
  },
  /* points the game needs on every frame: the two nozzles (flames) and the wingtips (vapour) */
  points: { nozzleR: [-79, 9, 1], wingR: [-49, 64, 0] },
  /* the chase frames: behind and a little above, as the game's camera sits. Rolls are dense
     through the banks of an ordinary turn and sparser through the rest of a barrel roll;
     pitches are the jet's pitch against the camera's. Degrees; scale in px per 100 units. */
  chase: {
    rolls: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 52, 60, 70, 80, 90, 105, 120, 135, 150, 165, 180,
            195, 210, 225, 240, 255, 270, 280, 290, 300, 308, 315, 320, 325, 330, 335, 340, 345, 350, 355],
    pitches: [-18, -9, 0, 9, 18],
    elevation: 26, scale: 46
  },
  top: { headings: 64, scale: 15 },
  cover: { scale: 17 },
  supersample: 4                          // each frame is drawn this many times larger and reduced
};
