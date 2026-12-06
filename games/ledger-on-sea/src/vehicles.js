/* Ledger-on-Sea's vehicles, the source tools/build-ledger-on-sea.js reads.

   Each is a shape tools/car-model.js lofts into a body (a hull under a deck line, a cabin
   that leans in, round wheels) and the build renders from every heading at every size, and
   the numbers its handling comes from. Lengths are centimetres: x forward, z up from the road.

     rear, front   the ends; half: half the width; sill: the underside's height
     deck          the hull's top line from tail to nose: [x, z], ...
     roof          the cabin's line from its back to the windscreen's foot: [x, z, cover], ...
                   cover is what lies between this point and the next, "glass" or "paint"
     tumble        how far each side of the cabin leans in at the roof
     round         [tail, nose]: how much of the half width is rounded off each end, percent
     wheels        [x, radius], ...
     pillars       [x0, x1], ...: where the cabin's side is metal, not glass
     panel         [x0, x1]: a van's side with no glass in it at all
     doors         the seams down the side
     lampZ, grilleZ, tailZ, plateZ, plateR   bands of height at the nose and the tail
     noseDark, tailDark   below these the bumpers are black plastic
     boxes         extras: [material, x0, x1, half width at the bottom, at the top, z0, z1,
                   front inset at the top, rear inset at the top, sideways offset]

   Handling is in the game's units: a tile is 4096, a tick a sixtieth of a second, so a
   top of 512 is an eighth of a tile a tick, 30 metres a second. keep is how much sideways
   speed survives a tick, out of 256 (lower grips harder). */
"use strict";

module.exports = {
  /* the sizes every vehicle is drawn at, pixels a tile, and the headings, degrees from
     dead astern, drawn for the right-hand side and mirrored for the left */
  sizes: [8, 11, 15, 20, 27, 36, 48, 66, 100],
  headings: [0, 4, 8, 12, 16, 20, 24, 30, 38, 48, 60, 75, 90, 105, 120, 135, 150, 165, 180],
  elevation: 14,
  /* weight is how often traffic is one of these, out of the sum; mass is for who shoves whom */
  list: [
    {
      key: "hatch", name: "ACCRUAL 1.2", paint: 0, weight: 5, mass: 10,
      top: 470, accel: 7, brake: 14, turn: 150, keep: 190, radius: 1100,
      shape: {
        rear: -200, front: 200, half: 84, sill: 20, tumble: 14, round: [20, 30],
        deck: [[-200, 60], [-195, 93], [-120, 97], [60, 95], [96, 93], [165, 84], [192, 74], [200, 58]],
        roof: [[-195, 93, "glass"], [-168, 139, "paint"], [8, 145, "glass"], [96, 93, ""]],
        wheels: [[124, 30], [-122, 30]],
        pillars: [[-200, -152], [-64, -55], [10, 16]],
        doors: [-56, 14, 100],
        lampZ: [60, 76], grilleZ: [60, 70], plateZ: [40, 52], noseDark: 36,
        tailZ: [66, 90], plateR: [44, 57], tailDark: 42, tailDepth: 8
      }
    },
    {
      key: "saloon", name: "DIVIDEND 2.0", paint: 1, weight: 4, mass: 12,
      top: 520, accel: 8, brake: 15, turn: 140, keep: 196, radius: 1150,
      shape: {
        rear: -235, front: 235, half: 88, sill: 19, tumble: 15, round: [22, 28],
        deck: [[-235, 58], [-230, 90], [-150, 94], [98, 93], [200, 82], [227, 72], [235, 56]],
        roof: [[-150, 94, "glass"], [-92, 137, "paint"], [18, 141, "glass"], [100, 93, ""]],
        wheels: [[150, 32], [-140, 32]],
        pillars: [[-152, -108], [-36, -27]],
        doors: [-104, -32, 42, 104],
        lampZ: [58, 73], grilleZ: [56, 72], plateZ: [38, 50], noseDark: 34,
        tailZ: [64, 86], plateR: [42, 55], tailDark: 40, tailDepth: 8, tailY: 40
      }
    },
    {
      key: "sports", name: "LOOPHOLE SPORT", paint: 4, weight: 1, mass: 9,
      top: 640, accel: 11, brake: 18, turn: 165, keep: 178, radius: 1150,
      shape: {
        rear: -215, front: 225, half: 92, sill: 14, tumble: 20, round: [18, 40],
        deck: [[-215, 54], [-210, 82], [-120, 85], [70, 77], [150, 63], [212, 49], [225, 40]],
        roof: [[-150, 85, "glass"], [-70, 118, "paint"], [-12, 120, "glass"], [82, 76, ""]],
        wheels: [[140, 32], [-134, 35]],
        pillars: [[-152, -96]],
        doors: [-60, 60],
        lampZ: [44, 56], grilleZ: [30, 40], plateZ: [26, 36], noseDark: 30, noseDepth: 34,
        tailZ: [66, 76], tailWide: true, plateR: [42, 54], tailDark: 38, tailDepth: 8,
        boxes: [
          ["paint", -216, -186, 86, 86, 102, 106, 2, 0, 0],            // the wing
          ["dark", -206, -196, 3, 3, 84, 102, 0, 0, 62], ["dark", -206, -196, 3, 3, 84, 102, 0, 0, -62]
        ]
      }
    },
    {
      key: "van", name: "LEDGER VAN", paint: 2, weight: 2, mass: 18,
      top: 400, accel: 5, brake: 12, turn: 120, keep: 204, radius: 1250,
      shape: {
        rear: -250, front: 245, half: 95, sill: 24, tumble: 5, round: [8, 26],
        deck: [[-250, 66], [-248, 102], [150, 102], [212, 90], [237, 78], [245, 60]],
        roof: [[-248, 102, "paint"], [-245, 196, "paint"], [92, 194, "glass"], [165, 100, ""]],
        wheels: [[158, 34], [-150, 34]],
        pillars: [[60, 70], [142, 170]], panel: [-250, 60],
        doors: [-240, -40, 64, 150],
        lampZ: [64, 82], grilleZ: [62, 76], plateZ: [40, 52], noseDark: 44,
        tailZ: [72, 100], tailY: 80, plateR: [46, 60], tailDark: 44, tailDepth: 6
      }
    },
    {
      key: "cab", name: "HACKNEY ALLOWANCE", paint: 3, weight: 2, mass: 13,
      top: 450, accel: 6, brake: 14, turn: 170, keep: 198, radius: 1150,
      shape: {
        rear: -228, front: 228, half: 88, sill: 22, tumble: 9, round: [24, 30],
        deck: [[-228, 62], [-223, 95], [-160, 101], [92, 101], [188, 93], [220, 79], [228, 62]],
        roof: [[-205, 98, "glass"], [-176, 172, "paint"], [28, 176, "glass"], [96, 101, ""]],
        wheels: [[144, 32], [-140, 32]],
        pillars: [[-210, -160], [-70, -60], [6, 13]],
        doors: [-64, 10, 100],
        lampZ: [66, 84], grilleZ: [58, 86], plateZ: [42, 54], noseDark: 38,
        tailZ: [68, 92], plateR: [46, 59], tailDark: 44, tailDepth: 8,
        boxes: [["amber", -4, 26, 17, 15, 177, 189, 2, 2, 0]]                // the FOR HIRE light
      }
    },
    {
      /* the second year's collector on two wheels: weight 0, traffic never draws one, only the chase does */
      key: "bike", name: "TAX-FREE MOPED", paint: 1, weight: 0, mass: 4,
      top: 600, accel: 14, brake: 22, turn: 230, keep: 168, radius: 520,
      shape: {
        rear: -105, front: 110, half: 32, sill: 14, tumble: 6, round: [30, 36],
        deck: [[-105, 40], [-100, 66], [-30, 72], [55, 70], [92, 62], [110, 46]],
        roof: [[-75, 72, "paint"], [-45, 128, "paint"], [0, 132, "paint"], [40, 76, ""]],
        wheels: [[68, 30], [-68, 30]],
        pillars: [[-75, 40]],
        doors: [],
        lampZ: [58, 72], grilleZ: [50, 64], plateZ: [30, 42], noseDark: 30,
        tailZ: [50, 66], plateR: [34, 46], tailDark: 34, tailDepth: 6
      }
    }
  ]
};
