# Art

## Screen

320 x 240, drawn 1:1 into a canvas and integer-scaled by the shell (1x to 3x in the page, largest fit in full screen).

## Shared font

A 5x7 bitmap font with a 6 px advance lives in the shell as `ROM.font` and is passed to cartridges as `api.font`. Both games also carry their own copy for historical reasons; either is fine. Upper case, digits and `. , : / - ! + ' ? £`.

## Red Tape characters

One pose library, drawn **facing right**, recoloured per character. Each pose is an array of strings; `.` is transparent, any other character is a palette key. Rows are right-padded automatically. `ax` is the column that sits on the entity's x; the anchor is the bottom row (feet). A 1px outline (`#0C0D12`) is added at compile time and left-facing versions are flipped canvases. Body: 12 wide x 26 tall standing.

| Key | Meaning |
|---|---|
| H | hair |
| S | skin |
| E | eye |
| G | glasses rim (maps to skin for characters without glasses) |
| J / j | jacket / shade |
| W | shirt |
| T | tie |
| P / p | trousers / shade |
| O | shoes |
| D / d | document / lines |
| R | Excel's returns bundle (null for everyone else) |

Poses: idle, walkA, walkC (cycle A, idle, C, idle with a 1px bob on the idles), punch1, punch2, heavy, windup, jump, kick, hurt, lying (30 wide, head left), kneel, sit, serve, grab, knee. `poseFor(entity)` maps state to pose; the heavy punch shows `windup` during startup as anticipation.

| | Hair | Skin | Jacket | Shirt | Tie | Distinguishing |
|---|---|---|---|---|---|---|
| Tally Marsh | dark brown | #E8B98C | navy #2E4A7A | white | red | glasses, returns under the back arm |
| Clerk | light brown | #D9B08C | grey #7A7F8C | white | slate | plain |
| Field Officer | none (H = skin) | #C98E5F | hi-vis #E8C232 | dark | orange stripe | bald |
| Information Notice | grey | #F0C9A0 | beige #B59B6A | white | brown | blue glasses |
| Compliance Officer | ginger #B5562A | #F0C9A0 | black #23252E | pale blue #BFD8F0 | HMRC green lanyard #19C97F | no glasses; shares nothing with Excel so the two never blur in a crowd |

Hit flash is the `flash` palette (all white) with the same outline. Review new poses with `node tools/sprite_sheet.js`.

## Shoebox characters

11 x 13 sprites composed from a head by facing (up has no face) and a body with a two-frame walk. Keys H S E C (jumper) T O P W M J (jacket) B/b/L (briefcase). Inspectors caught in a deduction window use a hands-up sprite; eaten ones become a briefcase.

## Red Tape background

Three prerendered layers built once from a seeded RNG, each scrolling at its own rate so the street has depth.

**Far** (0.45x): 8-band sky, stars, crescent moon, tower blocks with sparse windows, a church spire, a crane. Red warning lights blink live.

**Mid** (0.8x, `buildMid`): the building fronts. A stretch is 400 px, wider than the screen, and the locked camera pans 80 px inside it with the player; the mid layer moves slower, so each stretch owns 320 px of facade (`MID_ZONE`), one full screen of street, and the pan reveals the next building's first 64 px. Per stretch:

```
0    shop (48)     brick terrace above, fascia sign, shutter or lit window
48   shop (48)
96   alley (8)     fire escape
104  HMRC (112)    stone civic block: pilasters, tall windows, neon sign band, lit lobby,
                   blinds, steps, queue barriers, plaque, CCTV, flag and aerial
216  shop (48)
264  office (56)   glass block, lit floors, lobby, plant room, aerial
```

On the office level the mid layer is left clear, so the interior's windows look out at the skyline. On the street level a glass block caps the layer past the last stretch. Shop signs from `SHOPS[zone]`. Lit shops spill warm light on the pavement. The HMRC neon and the blinking aerials are positioned in mid space.

**Front** (1x, `buildFront`): kerbside furniture on the streets (lamp posts at 30 and 230, a phone box or bus stop around 110, a post box at 300, a bench at 360) and the whole office interior.

**Office** (level 2, `drawOfficeInterior`, one per stretch with the seeded RNG varying monitors, mugs and blinds), on the front layer, the far skyline showing through the windows:

```
0    glass entrance (24)   revolving door, small sign
26   water cooler, noticeboard on the wall above
36   desk (40)             monitor on, red mug
80   window (64)           blinds part drawn on some
92   desk (40)             monitor off
144  HMRC wall plaque, clock above, photocopier (24) in front
168  window (72)
176  desk (40)             Secret Santa on the in-tray
240  pillar, then wall calendar and fire exit sign
246  Christmas tree (24)   baubles, fairy lights cycling live, presents
272  two filing cabinets
296  pillar
308  window (60)
318  desk (40)
376  lift (24)             call panel, floor lights
```

Ceiling 0 to 30: tiles, six strip lights (cool pools on the carpet below them via `STRIPS`), tinsel along the edge. Wall with a dado rail at 112. Floor: `drawOfficeFloor` draws skirting, 16 px carpet tiles and a darker walkway with cable trunking where the street has its road. The excuse bin becomes a blue paper bin (`drawBin` checks `themeAt`).

**Basement** (level 3): `drawBasementWall` on the mid layer, opaque, 320 px per stretch: concrete block wall with damp stains, two pipe runs along the top with brackets and the odd drop, dim back shelving far in the room, a stencilled sign per stretch (TAX RECORDS, ARCHIVE B, COP9, DO NOT REMOVE), fuse box, fire point, and a caged lift on the first stretch. The far layer is plain dark. `drawBasementFront` on the front layer, per 400 px stretch:

```
30   shelving (5 cols)   uprights, four shelves, archive boxes with labels, the odd gap
104  trolley             two boxes on it
140  shelving (6 cols)
176  strip tube          hanging on chains; warm pool below via STRIPS; this is the light that dies
222  floor stack         two boxes
250  shelving (5 cols)
330  shelving (4 cols)
```

Floor: `drawBasementFloor` draws a solid yellow line at the wall base (a black and yellow stripe shimmered as the camera panned), concrete slabs with 40 px joints, three puddles and a drain per stretch at fixed spots, and a darker walkway with a painted line. The excuse bin is an archive box. During an outage `drawDark` covers the scene at 86% and cuts a pixel ellipse (36 by 26) around Excel, then draws two white pixels for each standing agent's eyes.

| Character | Hair | Skin | Jacket | Shirt | Tie | Distinguishing |
|---|---|---|---|---|---|---|
| Archivist | grey | #E8B98C | brown cardigan #6B4A2E | cream | slate | dark glasses, throws box files |
| Bailiff | dark buzz cut | #D9B08C | black bomber #1B1B22 | dark stab vest | gold badge #F0B838 | Field Officer frame |

**Roof** (level 4): `drawRoofMid` on the mid layer: a far parapet at y 98 with coping and snow (the far skyline shows above it), then plant per stretch from `drawStairwell`, `drawAirCon`, `drawDuct`, `drawTank`, `drawDish`, `drawMast` (red light via BLINK_NEAR) and, on stretch 3, four `drawSignBack` frames, the backs of the HMRC letters, whose green glow is drawn live from `BACKSIGN` and goes out letter by letter once the run is won. `drawRoofFront`: mushroom vents, a skylight, a hose reel box, cable trays, and on stretch 4 six blinking helipad edge lights (`HELI`). Floor: `drawRoofFloor` draws felt with grit, snow patches, the helipad ring and H on the last stretch centred on the rack, then the parapet along the bottom with snow on the coping and the drop beyond. Snow is 70 live flakes; during a gust they streak. The excuse bin is a yellow grit bin.

**The Algorithm** (`drawBoss`, 40 x 50): trolley with wheels, dark steel rack with rails and two rows of LEDs, a 28 x 16 screen that shows a boot bar while arriving or rebooting, a sweeping green eye while scanning (red flashes just before a burst), orange glitch bars with the side vents open and fans spinning while venting, a blue screen with white text lines while crashed, and NFA once served. Health bar above it while venting, serve timer while crashed. Snow on top.

| Character | Hair | Skin | Jacket | Shirt | Tie | Distinguishing |
|---|---|---|---|---|---|---|
| COP9 Investigator | grey | #E8B98C | dark coat #2A2A32 | white | dark red #7A1512 | dark glasses, Field Officer frame, counters grabs |

**Live on top**: the HMRC neon (`drawNeon`: halo rects, bloom offsets in #19C97F, tube in #8CFFD1, slow breathing, occasional stutter), blinking lights, fairy lights, lamp pools, neon spill on the paving.

## Title logotype (Red Tape)

`LOGO_FONT` is a 7x9 heavy face. "TAX OF" at 2x in neon; "RAGE" at 4x with a 1.4 px/row shear, a 4 px hard shadow, a 1 px outline and a 9-step fire gradient. A sheen sweeps the letters every ~9 s.

## Title logotype (Shoebox)

Same 7x9 face with M and N added, drawn upright at 3x because maze games sit still while brawlers lean. A 9-step gold gradient (pale cream to deep amber), a 1 px outline in the maze wall green, a 3 px hard shadow, and the same sheen sweep. Under the letters a row of twenty receipts is eaten left to right and laid out again, the leading one flashing white like a deduction certificate. Built once into an offscreen canvas in `buildLogo`, drawn by `drawLogo` on the attract screen. On the console (`firmware/cartridges/shoebox/`) the logotype is the pixels `buildLogo` draws, taken out of the running cartridge by `tools/build-shoebox.js`, and the sheen and the title's veil over the maze are baked palette entries applied by two remap tables, since the console has no alpha; that, like the death's five pre-rotated frames and its dithered fade, waits for the owner's eye.

## Mileage Allowance (cartridge 03)

The first cartridge whose art is entirely generated. Nothing here is drawn into a canvas at runtime: `tools/build-mileage.js` reads the sources under `games/mileage/src/`, resolves every colour to a palette index, bakes every outline, performs every flip and writes `games/mileage/assets.js`, and in the same run `firmware/cartridges/mileage/assets.h` and `assets.c` for the C cartridge. Rebuild with `npm run build-mileage` and look at it with `node tools/sheet-mileage.js`, which writes the sprite sheet and a full size render of each of the eight tracks.

**One 256 colour palette, in fixed bands.** `src/palette.js` declares the colours and the tool places each one in its band and refuses a band that overflows. Index 0 is transparent in a blit and black in a fill; 1 to 15 are the UI colours including `ink`, the baked sprite outline; 16 to 63 are tile surfaces; 64 to 159 are the vehicles at exactly twelve indices each, so a vehicle's palette base is 64 plus twelve times its index; 160 to 191 are props and pickups; 192 to 207 are particles; 208 to 255 are spare.

**Vehicles: twelve keys, six shapes, sixteen headings from five grids.** Every vehicle uses the same twelve colour keys (A body light, B body, C body shade, D body dark, E glass, F glass shade, G tyre, H trim, I headlight, J lamp, K driver hair, L driver skin), so one shape reads for any of them and only the colours change. That is the Red Tape trick of one pose library recoloured, one level up. Six shapes cover eight vehicles: car (the electric and the pool car), saloon, van (the panel van and the HMRC van), pickup, moped, bicycle.

`src/sprites.js` holds five headings per shape, 0, 16, 32, 48 and 64, which is one quadrant from facing right round to facing down. The tool makes the other eleven:

| Headings | From | Flip |
|---|---|---|
| 0 to 64 | the grid as written | none |
| 80 to 128 | the grid at 128 minus h | mirrored across |
| 144 to 176 | the grid at h minus 128 | mirrored both ways |
| 192 to 240 | the grid at 256 minus h | mirrored down the page |

Two consequences, and they are why the grids look the way they do. The grid at heading 0 has to be symmetric top to bottom and the grid at 64 symmetric left to right, or a flip meets itself and disagrees. And a car has no driver's side, or it swaps which side the driver sits on when it turns around. Every top down racer worth copying did the same. The unit checks assert the result: the sprite at heading h is the exact 180 degree rotation of the one at h plus 128, in all 64 pairs.

**One owner for the flips.** The tool performs every flip and emits all sixteen headings as data, so nothing flips at launch and nothing flips at draw time. `blit`'s `flipX` argument is not used for vehicles at all. A tool flip and a runtime flip that disagree by one pixel is a bug nobody finds.

**The box does not grow.** Every sprite is 16 by 16 with its anchor at 8,8, the centre, so a flip cannot move it. The tool bakes a one pixel outline in `ink` and refuses any grid that draws on the border of its box, because the outline has nowhere to go. The heading to sprite index is `((h + 8) >> 4) & 15`, which rounds to the nearest of the sixteen and wraps without a branch. Heading itself is stored 24.8 and the sine table is indexed by `(h >> 8) & 255`, because a whole-unit heading truncates the turn rate and flattens the difference between the bicycle and the panel van.

The shadow is one 16 by 16 sprite in a single dark index, stored as a fifty per cent checkerboard so it reads over any surface without needing alpha. It is drawn at `y + 1` on the ground and at `y + (z >> 8)` in the air, which is the whole airborne cue.

**Tiles: 16 by 16, drawn to repeat.** `src/tiles.js` holds each tile as either a flat fill with an optional border or a 16 by 16 character grid, plus its physics written the way a person thinks about it: `grip` 0 to 255 where higher is grippier, and `drag` 0 to 255 for the forward speed lost per tick. The tool emits the two 24.8 multipliers the physics actually applies, so the cartridge multiplies and never converts. Anything with a strong diagonal does not tile, which is why the oak grain runs along the rows. Identical definitions collapse to one atlas id, so a surface shared by three tracks costs 256 bytes once, and the fourth attribute byte carries a hazard id when the HAZARD flag is set and nothing otherwise.

**Tracks are pictures, not painted roads.** Each of the eight is a text file with a legend, a 64 by 48 map, a waypoint path and a `@props` block. The Desk is drawn as a desk and the route is the gap between the monitor, the keyboard, the binders and the in tray. The Spreadsheet is drawn as a workbook and the track is a path of filled cells through a field of empty ones. The Filing Cabinet Tops is a narrow steel ribbon over a long drop on both sides. Sixty three tiles cover all eight sets.

## Paper Storm (cartridge 02)

`tools/build-paper-storm.js` reads `games/paper-storm/src/` (palette, sprites, patterns, enemies, grounds, bosses, stages and the paintings under `art/`), resolves every colour to an index, simulates every flight path and writes `games/paper-storm/assets.js` (the global `PAPER_STORM_ASSETS`) and one bank a quarter under `games/paper-storm/banks/`. The C port is frozen while the cartridge is reworked on the web, so the tool writes no firmware files (`docs/PORTS.md`, 02). The rework began on 2026-11-14 with Q1; Q2 to Q4 still use the art described at the end of this section.

**Palette bands.** Index 0 is transparent in a blit and black in a fill. 1 to 15 UI including `ink`, the outline. **16 to 63 scenery**, 48 slots, one block of colours loaded per hour. 64 to 127 the eight schemes, eight colours each, taken from their paintings. 128 to 143 the wingman, the shield and the bar's icons. **144 to 191 the boss band**: a grid boss's shared tones, or a painted boss's own block of up to 48 colours, loaded when it arrives (the title logo borrows it while the title is up). **192 to 207 the drone**: its painting's colours, then two thruster flames. 208 to 247 shots, pickups, the beam, the blast. The menu cover copies the few colours it draws with into 208 to 239 on every call, because the menu's covers share one bank and Mileage loads its whole palette over it.

**The backdrop is rendered by the build.** `tools/evaders-scenery/kit.js` paints a quarter as one strip, 320 wide and as long as the quarter; `london.js` is Q1's scene, `riverside.js` Q2's and `coast.js` Q3's (2026-11-22). The city is seen from above with its south faces showing: a building is a roof over a strip of wall, and everything tall is pushed up the screen by half its height. A scene paints the ground first (lawns, paving, tarmac and water, each with its own texture, then markings, traffic, people and lamps) and declares what stands on it; `finish()` throws every standing thing's shadow along the quarter's sun, darkens the ground under it and draws the standing things from far to near. Landmarks are drawn one by one in the scene file (the Cenotaph, Elizabeth Tower with its clock, the Eye, Nelson's Column, the Gallery's dome, the Victoria Memorial, the Palace; up the river, the Palm House and the Pagoda, Syon round its courtyard, the King's Observatory, Richmond and Kingston bridges with their piers, Marble Hill, Eel Pie Island, Ham House, the locks and the weir at Teddington, All Saints and the Market House). The riverside is laid out round `riverAt(d)`, the river's centre and width at every distance, and paints the river after the land so the banks cut everything cleanly; what lies on the water (bridges, the weir, moored boats) is queued until the water is down. Its countryside is a patchwork from a few helpers: `fields` (pasture with cattle, mown, hay and buttercup fields between hedgerows), `wood`, `allotments`. The coast is laid out round three lines, `seaAt`, `harbourAt` and `cliffAt`; its night is painted in the light slots (windows, lamps with their pools, the pier's bulbs), and its fireworks are bursts painted in the beacon and neon slots that the stage's cycles flash on and off. `npm run preview-evaders -- london londonDawn -240 4944` writes the strip as pictures to `tools/evaders-preview/`, and `npm run tour-evaders` photographs the running game.

**Colour is by ramp.** The 48 scenery slots of a reworked quarter are nine ramps from dark to light (grass, tree, road, pave, stone, brick, slate, water, earth), five accents and eight lights (`rampKeys` in `palette.js`, the order of `SLOTS` in the kit). A shadow is one step down a ramp and a lit face one step up, so the same strip serves every hour and the hour is the block that is loaded. The lights are painted where a lamp, a lit window or a glint on the water is: a daylight block gives them the colour of what they sit on and a dawn or night block makes them glow. A stage lists light keyframes (`light` in `stages.js`) and the cartridge blends the bank between them by distance in 32 steps; `cycles` step a slot through a few colours on the tick (glitter, the signs at Piccadilly). None of it redraws a pixel.

**Bands and banks.** The strip is cut into 48 row bands and each band is packed on its own with an LZ4 block codec (`tools/evaders-scenery/pack.js`). The cartridge keeps the ring it always had, ten bands of a `gfx.surface(320, 480)`, and unpacks one band every 48 pixels of scroll where it used to paint one. London packs to 363 KB; the build refuses a quarter over 800 KB, which keeps the ring and one bank inside the console's 1 MB of PSRAM. Tiles were measured first and rejected: the old flat city alone needed 1.5 MB as 8 by 8 tiles.

**Shadows and glows** are `gfx.shade` under a mask. The build makes a darken and a lighten table per stage (a ramp quarter steps along its ramps; an old quarter takes the nearest colour of its own block) and the masks: ovals in eight sizes for shadows, two discs for the glow of a filed asset. Every flyer casts an oval, sized to it, along the stage's `shadow` offset; a night stage leaves the offset out and has none. A shadow is never the flyer's own outline, because the console tests every pixel of a mask on every frame.

**Painted art.** The Q1, Q2 and Q3 bosses, the drone, the eight schemes and the title logo are paintings (Nano Banana through the owner's Higgsfield account, on flat magenta, under even uncoloured light; every prompt is in `art/source/paper-storm/PROMPTS.md` and the paintings stay out of git). `python3 -I tools/evaders_art.py sprite <name> <painting> --w N --colors K` keys the magenta out, shrinks by area on premultiplied colour, picks the colours by k-means in Lab with no dither and writes an indexed PNG to `games/paper-storm/src/art/` (index 0 clear, 1 the ink, the rest the painting's colours); `sheet` cuts a grid of subjects into one sprite each; `--gain` lifts a painting that sits too dark on the ground. `src/art/art.json` names them for the build, which trims each to what it draws.

| Sprite | Size | Source | Notes |
|---|---|---|---|
| drone | 28 x 31 | painted | four frames made from the one painting: level and banked (drawn narrower), a short and a long flame; flipX banks the other way |
| the eight schemes | up to 24 x 24 | painted, one sheet | one picture each, bobbed a pixel on alternate frames; eight colours and the ink |
| glider | 90 x 49 | painted | Gift Aid Glider; hit box 84 x 20, the wings and fuselage |
| zeppelin | 118 x 49 | painted | Film Scheme Zeppelin; hit box 108 x 38, the hull without fins and pods |
| seaplane | 50 x 81 | painted | SDLT Seaplane, painted nose down and turned a quarter (`seaplane-a-right.png`) so it crosses the screen nose first; `faces: 1` mirrors it flying left; hit box 44 x 74 |
| heli | 46 x 87 | painted | Big Four Helicopter, painted with only the rotor hub; `rotor: 36` spins four blades over it in code; hit box 32 x 62 |
| rocket | 40 x 88 | painted | R and D Rocket, nose up, the bell its weak point; `flame: 12` flickers an exhaust under it; hit box 28 x 80 |
| phoenix, phoenix2 | 102 x 57 | painted | Phoenix Co, and re-formed in blue fire for its second phase; hit boxes 84 x 28 and 80 x 28 |
| logo | 238 x 79 | painted | the title |
| kiosk, safe, desk, cashvan, speedboat | 8 to 20 px | grid, `ground: true` | ground targets, drawn in scenery ramps so the hour lights them; the speedboat's anchor is its hull, not its wake |
| superyacht | 14 x 32 | grid, `ground: true` | moored on the Thames and off Sandbanks: helipad, pool, teak |
| launcher | 12 x 11 | grid, `ground: true` | a battery of fireworks on the pier, its fuse in the lamp slot so it glows at night |
| stamp | 25 x 11 | grid, `ground: true` | FILED, written into the ring where an asset stood |
| smoke | 12 x 12, 3 frames | grid | off a boss at half its hits |
| life | 11 x 10 | grid | a client in the bar |
| balloon, jet | as before | grid, 2 frames | the Q4 bosses until they are painted |
| wing, shot, notice, letter, pellet, smallShell, pickup, aura, boom, coin | as before | grid | |

**Grids** are still text, one character per pixel, `.` for transparent, every other character named in the sprite's `chars` map as `group.colour`. Nothing may draw on the outer row or column of its box: the tool bakes a one pixel `ink` outline there. A `ground: true` grid may name the ramps as `rs.<slot>`.

**What a frame may cost.** `npm run cost-evaders` flies the game headless and counts the pixels a frame puts through `blit` and `shade`, which is what the console's draw time follows. The cap is 16,000 in the worst frame and 6,000 on average; London runs at about 5,600 and 12,300, the Thames 5,200 and 8,600, Poole Bay 4,900 and 9,400. A boss fight is counted for its first minute and then filed, because the meter's random pad can take ten minutes over a boss a player beats in one. Sprite size is paid for on every frame, so a new sprite or effect is checked against it.

**Q4 for now.** Its backdrop is the old run-time painter, moved unchanged into `tools/evaders-scenery/legacy.js` and run by the build, so they look exactly as they did: rectangles in the old 48 scenery names (`ground0..3, lane, blockA/B/C, glass, tree, water0..3` and the rest), its own block of colours (`snow`). Each is replaced by a scene file and its painter deleted as the rework reaches it.

**The cover** is the drone climbing a road past an Umbrella Co, drawn through `HOCUS.cover`.

## Final Demand (cartridge 05)

Final Demand's art is painted. The original six playable fighters, their stages, projectiles, hit spark, menu cover and title use Nano Banana Pro; the bosses, their two stages, the six finisher props, eight dedicated portraits, fourteen campaign panels, Non-Dom's replacement low poses, the new victory pairs and Break the Seal props use the built-in image generation tool. All are turned into indexed art by `tools/fighter_art.py` (`npm run final-demand-art -- <command>`). Every prompt, and why it reads as it does, is in `art/source/final-demand/PROMPTS.md`; the paintings stay out of git.

- **Fighters.** A model sheet first (the owner's gate 1), then 21:9 pose sheets on flat magenta: five figures, or three for the wide poses, all facing right, the first always the neutral stance. The tool keys the magenta (no costume uses magenta or pink), cuts the figures left to right, scales each sheet so its stance is 128 px tall, shrinks by area, finds one palette of 46 colours plus an ink outline for all of a fighter's frames by k-means in Lab (no dither: it crawls when a sprite moves), outlines each frame in ink and anchors it on its lowest pixel and its hips. `src/sheets.json` names each figure's frame, and a later sheet replaces an earlier one's frame. The idle loop is keyframed from a short video started on the stance (`idlebase`, then `idlevideo`). `src/fighters/<id>.fix.json` mirrors a figure painted facing left, drops stray scraps and nudges anchors, keyed by the sheet it mends. Out come `src/fighters/<id>.png`, an indexed atlas that any pixel editor can retouch, and `<id>.frames.json`; the mirror match turns the costume round the colour wheel and keeps the skin.
- **Light.** Fighters are painted under even, neutral light. The build tags each frame's outermost edge pixels in their top two bits (a left edge, a right edge, the pixel inside), and the game relights the screen under them with `gfx.shade` through tables that blend toward the stage's left and right lamps (`light` in `src/stages.js`), swapped when the fighter turns round.
- **Lossless fighter packing.** After deduplicating whole frames, the compiler compares ordinary RLE with `tools/final-demand-row-codec.js` and keeps the smaller form. Row command 0 is empty; 1 stores a horizontal offset and byte `(skip,count,pixels)` runs ending in `(0,0)`; 2 stores a horizontal offset and little-endian 24-bit offset to an earlier inline row payload. Command 3 packs global colour indices in six bits. Command 4 adds a count and a table of one to thirty-one distinct nonzero global colours, then packs local indices in one to five bits; index zero remains transparent. The width is the smallest number of bits that can represent the table count. Each run starts on a byte boundary with zero padding. Both colour modes reconstruct the original lighting tags from horizontal neighbours and outline pixels, and are used only when every original byte can be reproduced exactly. The encoder includes the table, headers and padding when choosing the smallest row; raw bytes remain available for arbitrary lighting or unlit props. References can reuse any inline mode and never chain. Short transparent gaps can share a packed run when their zero indices cost less than another header.

  All nine fighter banks use the codec. `npm run bank-check-final-demand` holds independent JS/C decoding to the exact streams emitted in the generated fighter banks, with hand-written bit patterns, displaced references, transparency, raw fallback, maximum dimensions and malformed inputs. The current largest fight estimate is 1,043,770 of 1,048,576 bytes. Local tables save 24,014 fighter-art bytes on the current roster; decoded frames remain identical. This trades additional integer work during decoding for smaller encoded art. The C cartridge, scene loader and board heap profiling are still outstanding.
- **Supplemental poses.** `patch <fighter> <patch-id> <sheet>` compiles a new transparent action grid into the base atlas's exact palette. `<patch-id>.grid.json` declares the cells; the first is a standing scale reference and is not installed. The fighter source lists `framePatches`, which the bank compiler checks for palette equality, known frame names and valid rectangles before replacing only those frames. Non-Dom's `nondom-low` patch replaces crouch, crouch-block and low kick with a compact squat and a forward shin-level boot strike. The original atlas and other animations remain reproducible. It is not one of the two largest fighter banks. The earlier byte-RLE pass grew by 1,259 bytes; current banks use the lossless packing described above.
- **Native cutout repairs.** A fighter source may specify `frameCrops: {frame: [x, y, width, height]}` after its supplemental patches. `build-final-demand` validates the bounds, copies existing indexed pixels without resampling or palette changes, and adjusts the anchor to preserve world positions. Shell's `walk2` uses `[0, 35, 71, 140]` to remove a detached neighbouring fragment from the existing atlas. Collision boxes are derived from the repaired body, removing the old false target above its head. Update or remove a crop when replacing that source frame; the original atlas stays intact.
- **Victory poses.** The `excel-victory` and `audit-victory` patches replace only `win1` and `win2`. Excel checks an open ledger, then closes it against his ribs and lifts a fist; Audit examines a red pen, then raises it beside her mask. Three-cell source sheets begin with a standing calibration pose. The new pairs retain both original fighter palettes and all combat frames. Their earlier byte-RLE banks grew by 1,130 and 285 bytes respectively; current banks use lossless six-bit packing. Neither bank is among the largest. Full prompts and references are in `art/source/final-demand/victory-prompts.json`. The Bailiff, Shell, Hodl and Non-Dom now also have two-pose patches, using a warrant, contract, lowered pick and castle key respectively. Standing calibration cells and props below the head keep their bodies at the existing scale. Native heights are Bailiff 134/136, Shell 130/130, Hodl 130/131 and Non-Dom 131/131 pixels. Non-Dom received a second source pass to keep the key in the same hand. Full prompts and selected sources are in `art/source/final-demand/roster-victory-prompts.json`.
- **Boss victories.** The `vat-victory` and `algorithm-victory` patches replace `win1` and `win2`, removing the old standing-pose opening. VAT clutches its cracked vessel, then opens a hand to demand more; the Algorithm joins its hands beneath its core, then holds both palms level like scales. Three-cell source sheets begin with a standing calibration pose. Native heights are VAT 130/142 and Algorithm 148/149 pixels. Both pairs keep the original palettes and all combat frames, adding 8,349 and 5,121 encoded bytes respectively. Prompts and references are in `art/source/final-demand/boss-victory-prompts.json`.
- **Boss reactions.** The `vat-reactions` patch gives VAT a folded body-hit pose and a hand-to-head stunned sway; `algorithm-reactions` adds a compact body recoil beneath its crystal core. They replace the `hitbody` face-hit aliases and VAT's `dizzy2` stance alias. Native sizes are 106 x 122 and 111 x 131 for VAT, and 92 x 128 for the Algorithm. Original palettes are retained. `hurtboxFrom` in each fighter source borrows the original pose's target geometry, preserving follow-up hits despite the lowered head. References copy the source pose's target geometry directly; attack hitboxes still use their own painted reach. The patches add 15,850 and 5,680 encoded bytes. Full prompts, references and compile commands are in `art/source/final-demand/boss-reaction-prompts.json`.
- **Captive poses.** The `vat-thrown` patch replaces reused recoil/fall art with a seized reaction at 118 x 139 and a diagonal knees-up hoist at 154 x 121. The standing cell calibrates both to the same anatomical scale; explicit column cuts follow transparent gutters in the slightly uneven generated sheet. The original palette and source pixels are retained. The patch adds 17,192 encoded bytes. All fighters now select `thrown2` when the thrower begins the lift, instead of holding `thrown1` until release. Full built-in prompts and commands are in `art/source/final-demand/vat-throw-prompts.json`.
- **Algorithm captive poses.** `algorithm-thrown` replaces the knockback/fall aliases with a 95 x 145 seized recoil and a 133 x 124 knees-up hoist. Open hands and the bent legs show lost balance, while the long armoured tabard hangs from the waist. Equal-width source cells preserve anatomical scale and the original palette. The two poses add 12,869 encoded bytes to its own bank. Full built-in prompts and conversion commands are in `art/source/final-demand/algorithm-throw-prompts.json`.
- **Uppercut recovery.** `vat-uppercut` and `algorithm-uppercut` replace the shared active/recovery silhouettes with distinct follow-through paintings. The fist returns toward the brow, the shoulder remains high and the torso settles after the punch. Standing calibration cells preserve anatomy; native poses are 118 x 143 and 100 x 143 in the existing palettes. They add 9,288 and 6,495 encoded bytes. `hurtboxFrom` can also copy an attack pose's original target geometry, using that source pose's body-width and crouch rules. Recovery borrows the old uppercut hurtbox, retaining punish reach. All active attack boxes, move timings and other frame definitions stay unchanged. Full prompts and source paths are in `art/source/final-demand/uppercut-prompts.json`.
- **Arena demands.** `fx-stage-demands.png` contains the Shredding Pit hatch at 144 x 41 and the Vat drain at 144 x 44, in the existing fifteen FX colours. Each prop is split into a back and front at compilation, with unchanged pixels and shared anchor placement. Only its own stage bank carries it, adding 5,920 and 6,352 bytes respectively. The winner launches the loser over the prop; the falling sprite is clipped behind its front rim. The first source was too dark after conversion, so a built-in lighting edit produced the selected `fx/stage-demands-v2.png`. Exact prompts, references and commands are in `art/source/final-demand/stage-demand-prompts.json`.
- **Portraits.** Eight dedicated close-ups are reduced by `portraits` to 40 x 48, in one shared 127-colour palette plus transparency. `src/portraits.source.json` identifies the source paintings and optional crops; `portraits.png` and `.json` are native generated outputs. Selection and the ladder load this palette into the stage band. The ladder shows the actual next opponent, including both bosses, and returning to the rivalry restores the correct arena palette. No extra fight art memory is required.
- **Campaign panels.** `python3 -I tools/fighter_art.py scenes` crops and downsamples the fourteen paintings listed in `src/scenes.source.json` to opaque 320 x 144 images, each in its own 128-colour palette without dither. `--id <scene>` rebuilds one. The compiler validates dimensions, opacity and palette indices and emits `banks/scene-<id>.js` with PackBits data. Story pages load the scene palette into the stage band during update; rivalry and title transitions restore their own palettes. Panels occupy 608,690 packed bytes on SD, but only 46,464 bytes for one displayed panel, separate from fights. Native pixels and every palette entry are checked against the sources. Full prompts, portrait references and the corrected Audit office edit are recorded in `art/source/final-demand/scenes/PROMPTS.json`; source PNGs stay local.
- **Break the Seal.** A transparent four-cell painting shows three, two and one sealed case-file bundles, then their opened papers on the same iron tray. `fxgrid --shared-scale --palette-colours 48` preserves the diminishing stack and creates a separate palette, instead of mapping to the shared FX colours. Native frames are 96 pixels wide and 89/67/48/45 pixels high, bottom-anchored at one scale. `src/fx-seals.png` and `.json` compile into `banks/bonus.js`, with lossless JS/C decoding checks. The 20,532-byte encoded bank loads into the unused opponent palette band before the fighter's rim-light tables are calculated. Its estimated scene uses 570,009 bytes and leaves fight working sets unchanged. The full built-in image prompt and rebuild command are in `art/source/final-demand/seal-prompts.json`.
- **Bosses.** VAT is a 140 px sludge brute in a cracked iron vessel; the Algorithm is a 146 px obsidian-and-code figure. The original base/action grids supply 31 transparent painted poses each, eight breathing-idle frames, and explicit aliases for equivalent states in `<id>.grid.json`. A base grid and an `extraSheets` action grid provide dedicated low attacks, crouched defence, jumps and air attacks, get-up poses, heavy windup/strike, uppercut coil, fall and dizzy poses. Each sheet starts with a standing scale reference. `python3 -I tools/fighter_art.py grid <id> <source>` slices both grids, rejects clipped cells, then uses the shared palette/outline/anchor compiler. Missing semantic states fail rather than falling back to a stance. Aliases share encoded pixels in the bank while retaining separate anchors and hitboxes. The preview's bounds include the full reach around the feet anchor, and its low/air/heavy GIFs show the new sequences. The `vat-motion` and `algorithm-motion` patches add six distinct walking poses and dedicated lift/toss poses to each boss; `algorithm-special` adds DATA STREAM release, CELL STORM gathering, teleport departure/arrival and a second dizzy pose. The `vat-strikes` patch adds a shoulder rush, separate projectile gather/release, a raised-knee chamber and a turning kick. The `algorithm-ground` patch replaces the old chest-level CELL STORM release with a low palm-to-floor cast. The `algorithm-strikes` patch adds a separate rear-hand cross, raised-knee chamber and rotated heel kick. The `vat-cross` patch adds a rotated rear-arm punch, compiled at 169 x 139 in the original palette; its standing reference calibrates scale and its grid cut follows the actual transparent gutter. The base atlases and palettes stay unchanged; patch metadata supersedes the old aliases. The two uppercut patches separate follow-through from the active punch. The two airborne patches replace jump/fall aliases with a compact tuck and a feet-down descent. Their compact anchors align the head with the extended pose, and the boss bound animation unfolds only once. VAT has 62 unique stored frames and the Algorithm 64, including generated idle variants. The two compression patches add a halfway crouch entry and a deeper takeoff/landing squat, replacing the old crouch aliases. Each source sheet has a standing scale reference and two new figures in the original palette. Their feet anchors sit on the floor; `hurtboxFrom` retains the previous crouch target geometry for both replacements. Built-in image prompts, references and commands are recorded in `art/source/final-demand/boss-compression-prompts.json`. Optional `xCuts` per row and `yCuts` across the sheet follow genuine transparent gutters when the generated grid is slightly uneven; edge checks still reject clipped art.
- **Stages.** 21:9 paintings of empty arenas, a flat floor across the bottom fifth and a calm band where the fighters stand, cut to 480 x 240 in 128 colours with error-diffusion dither. All nine stages are painted. A separate bounded layer animates motes, embers, snow, bubbles or data trails behind fighters, using integer arithmetic and no random calls. It freezes on pause and hit-stop; the shared UI palette keeps it independent of title-logo palette changes.
- **Effects.** Playable projectiles use frames `shot1` to `shot4` from the fighter's props sheet, anchored on the dense middle; the hit spark is a shared effect sheet (`fx`). Bosses additionally carry `shots` groups in their own banks. `python3 -I tools/fighter_art.py projectiles <boss> <sheet>` reads `<boss>-projectiles.grid.json`, cuts four flight and four burst frames per type, and quantizes into the unchanged 48-colour owner palette. A common scale per sequence preserves impact growth; flight anchors follow the dense core, and a one-pixel ink edge separates it from busy arenas. Low frames end one pixel above the floor. The compiler checks dimensions, palettes, group selection and low anchors; each special's `shotArt` name becomes its bank group index. VAT carries 4,229 bytes for sludge; the Algorithm carries 9,574 for its diamond and block wave. Their source paintings and the new `algorithm-ground` release pose are recorded in `boss-projectiles-prompts.json`. Hit bursts run on the existing effect clock, retain the projectile's facing if the owner turns, and freeze on hit-stop/pause. Blocks combine the shared blue spark with a thin guard arc in the existing FX colours. Light contacts use a compact painted core; heavy blows show the full burst immediately during hit-stop and shed four short directional trails. The original effect clock, palette and all bank pixels are unchanged; the world projection handles mirroring, camera zoom and clipping.
- **Final Demands.** Six painted props occupy a transparent 2-column by 3-row source grid: filing cabinet, assessment stamp, seizure clamp, offshore register, mining terminal and estate vault. `fxgrid` rejects clipped cells, fits each to at most 96 x 120, and quantizes to fifteen named colours in the existing FX band. The indexed atlas and metadata are `src/fx-finales.png` and `.json`. Each prop is stored only in its fighter's bank; the memory estimate includes that prop and the 5,991-byte shared hit-effect bank. Native text fills the blank labels and an integer chart animates the terminal. Stage-only palette dimming, bounded particles, a common impact tick and character-specific sound sequences complete the scenes without alpha blending or a second framebuffer.
- **Cover and logo.** The menu card (`cover`) is a painting made for 46 x 40, in at most 44 colours, the band a card gets on the console. The title logo (`logo`) is keyed and shrunk to 190 px wide in 16 colours, which the title loads into the FX band.
- **Palette bands.** 0 transparent, 1 to 15 UI, 16 to 31 FX, 32 to 79 the left fighter, 80 to 127 the right fighter or a boss, 128 to 255 the stage. A frame stores local indices and the blit's remap moves it into its band, so a mirror match reloads one band and the hit flash is a remap to white.

## Red Tape story panels and victory pose

Ten paintings for the story screens and one for the celebration, generated in Nano Banana Pro and pixelated by `tools/story_art.py`. All eleven exist since 2026-11-22: l1a to l2b from October, the rest made through Higgsfield's Nano Banana Pro at 2k, two credits each, all usable on the first take except the victory pose. A panel whose painting is missing draws the level's own backdrop with its people at 2x, so nothing waits on the art.

**Making them.** Generate at 16:9 (the victory pose at 3:4) and attach two reference images: `art/source/red-tape-key-art.png` for the look of the title, and the finished `art/source/story/l2b.png` so Excel's face matches the panels already made. The six panels after l2b and the pose open with "Keep the accountant identical to the man in the reference images." The l4a panel swaps the tail's midnight blues for cold blue morning light, because its caption is 09:00, and e1 allows the four sign letters, because the game shows HMRC going dark. The complete prompts, ready to paste, are in `art/source/story/PROMPTS.md`. Save each as `art/source/story/<key>.png` (keys `l1a`, `l1b`, `l2a`, `l2b`, `l3a`, `l3b`, `l4a`, `l4b`, `e1`, `e2`) and the victory pose as `art/source/red-tape-victory.png`, then run `python3 tools/story_art.py`. A panel becomes `games/red-tape/img/story/<key>.png`: 336 x 184 (centre-cropped, a little bigger than the 320 x 176 band so it can pan), 40 colours with a 4x4 Bayer dither and the sign's neon, the tie's red and the hi-vis reserved, no outline. The pose becomes `games/red-tape/img/hero-win.png`: the flat grey background keyed out by a flood fill from the edges (`pixelate.py --key 24`; rembg took the pale bundle of returns with it), 110 px tall, flat, 22 colours, with the 1 px outline like the title hero. The tool rewrites `games/red-tape/story.js`, the generated list the cartridge reads, so a new painting shows up on the next reload.

**Style tail**, appended to every prompt:

> Early-1990s 16-bit console box art, hand-painted airbrush illustration. Deep midnight blues, hot orange and red rim lighting from the left, acid green neon spill from the right. Painterly, saturated, slightly exaggerated anatomy, confident brush texture, no photorealism. Wide 16:9 composition with the subject inside the central 85 per cent, because the edges are cropped. No text, no lettering, no logos anywhere in the image.

**Excel** is always "a determined male accountant in his thirties, navy blue suit, white shirt, red tie, black-rimmed glasses, short dark hair".

| Key | Prompt |
|---|---|
| l1a | Late at night in a cramped London accountant's office. Excel sits at a desk buried under towers of client folders, lit by a green banker's lamp. Behind him a wall calendar has the last day of January circled in red. Rain streaks the window, and green neon light spills in from a sign outside. Weary but resolute, sleeves rolled. |
| l1b | A rain-slicked London high street at night, seen from behind Excel as he steps out with a bundle of tax return documents under his arm. Ahead, a line of grey-suited government clerks with clipboards, and one bald man in a hi-vis vest, fan out across the road under a large glowing green neon sign on a stone government building. A red pillar postbox far at the end of the street. Sodium street lamps, wet reflections. |
| l2a | Dawn in the same small office. Excel is slumped asleep in his chair, still in his suit, glasses askew, beside a neat stack of finished returns tied with red ribbon. In the doorway a courier wheels in a trolley piled high with company account boxes. Cold coffee, pale morning light against the green neon. |
| l2b | A glass-walled open-plan office floor at night, desks and monitors, a tired Christmas tree with its lights still on. Three officials step out of a lift in formation: black suits, pale blue shirts, green lanyards, one with ginger hair, all holding files. Excel faces them in the foreground, tie loosened, returns under his arm. |
| l3a | Night in a small London accountant's office. Close-up of Excel's hands holding an opened brown official envelope and a stern typed letter, the type too small and blurred to read, under a green banker's lamp. Above the hands his face is visible, glasses catching the lamplight, his expression grim. In the soft-focus background, a wall calendar with a painting of daffodils, and the edge of a rain-streaked window with green neon light outside. |
| l3b | A dark government basement archive. Long rows of grey metal shelving crammed with cardboard box files, a single flickering fluorescent strip light on the ceiling, dust hanging in the air. In the middle distance an elderly archivist with grey hair, a brown cardigan and dark glasses raises a box file over his head to throw it. Behind him looms a big bailiff in a black bomber jacket and a stab vest with a gold badge, cracking his knuckles. In the foreground, seen from behind and to one side, stands Excel, a bundle of tax returns under his arm, squaring up to them. A cold green fluorescent tint over everything. |
| l4a | Early morning in midwinter: a heavy grey sky full of snow cloud, a low pale sun just breaking through over the London skyline far below. The snow-covered flat roof of a brutalist government headquarters, with air-conditioning units, a grit bin, a low parapet, and along the roof edge the backs of four giant green neon letters on steel frames, their cables and struts facing us. Excel, tie whipping in the wind, climbs out of a roof hatch into the wind-blown snow with a thick bundle of tax returns under his arm. |
| l4b | A rooftop helipad at night in falling snow, its painted landing circle half buried. Parked in the middle of it is a towering black steel server rack on a wheeled trolley, cables trailing across the snow, rows of tiny status lights down its front, side vents glowing faintly orange, and across its top a dark screen on which a single bright green bar of light glows like one unblinking eye. Beside it stands its handler, a grey-haired investigator in a long dark coat and glasses, arms folded, unimpressed. Small in the foreground, seen from behind and to one side, Excel, faces the machine with a bundle of tax returns under his arm. Menacing and cinematic, low angle on the machine. |
| e1 | Midnight on the snowy roof of a government headquarters, the lights of London glittering far below. Along the roof edge stand four giant green neon letters on steel frames spelling HMRC; the first three have already gone dark and the last one still flickers, throwing a fading green glow across the snow. Excel, stands near them, half in silhouette against the city lights, loosening his tie, while loose papers drift down around him in the snow like confetti. Quiet triumph. |
| e2 | Late morning in a small London flat. Excel, still in his suit and tie, is fast asleep and sprawled on the sofa, his black-rimmed glasses folded on the cushion and his shoes kicked off on the rug, a cold cup of tea on the floor. Through the open door to the hallway, a single brown envelope lies on the doormat, just pushed through the letterbox, caught in a shaft of pale winter light. A faint green glow from a sign across the street. Gentle and comic. |
| victory | Full-length figure, head to feet in frame: a triumphant Excel, punching the air with his right fist, a bundle of tax return documents raised high in his left hand, feet planted wide. Low-angle hero pose. No loose papers in the air: the only papers are the bundle in his hand. A plain flat pale grey background with no scenery, no floor and no shadow. |

**In the engine.** The celebration's stamps are built once from the 5x7 font: a ruled border, the words and sparse seeded gaps where the ink missed (fewer on the small grade stamp so it still reads), set square to the screen. A lean of a pixel every eight rows was tried first and read as italic, so it went. They drop in at 3x and 2x before landing at 1x. The paper storm is 5 x 6 returns that flip to a 1 px edge as they turn, a few with a red FILED mark. The `cheer` and `cheer2` poses (fist straight up, fist pumped by the head, returns under the other arm) are in `POSES` like every other pose and stand in for the painted victory pose only if `img/hero-win.png` is missing.

## Pixelating painted art

`tools/pixelate.py` (used for `games/red-tape/img/hero.png`):

1. Optional background removal (`rembg`, isnet-general-use); keep the largest connected piece.
2. Two-pass Lanczos downscale, light sharpen, contrast and saturation nudge.
3. Posterise to 9-bit colour (the Mega Drive's depth).
4. Median-cut palette (14-48 colours) with optional reserved colours so small important hues survive (neon green, tie red, hi-vis).
5. No dither for a flat cel look (the hero) or a 4x4 Bayer ordered dither for full scenes (reads as hand crosshatching; Floyd-Steinberg reads as noise).
6. Hard alpha threshold and a 1 px outline to match the sprites.
7. `--erase "x0,y0,x1,y1 ..."` clears rectangles of the output before the outline goes on, for a scrap of background the cut left attached. `--mend` does only that to a sprite the tool already made. The title hero was mended this way on 2026-11-13: the cut had kept the street between his legs (cobbles and a sheet of paper), and the command is in the tool's header. The title draws him and the logo straight onto the backdrop: the green panel behind him and the green wash behind the logo both read as haze and went the same day.

Source art is in `art/source/`. The key art was generated in Nano Banana Pro with this prompt:

> Early-1990s 16-bit console box art, hand-painted airbrush illustration, dramatic low-angle composition. A determined male accountant in his thirties, navy blue suit, white shirt, red tie, black-rimmed glasses, short dark hair, mid-uppercut with his right fist, a bundle of tax return documents tucked under his left arm and loose papers flying through the air. Around him, three grey-suited office workers with clipboards recoil, one in a hi-vis vest. Setting: a rain-slicked London high street at night, brick terraces with shuttered shops, a stone government building with a large glowing green neon sign that reads HMRC, red telephone box, sodium street lamps, wet reflections on the pavement. Colour palette: deep midnight blues, hot orange and red rim lighting from the left, acid green neon spill from the right. Painterly, saturated, slightly exaggerated anatomy, confident brush texture, no photorealism. No text, no lettering, no logos anywhere in the image.

## App icon

A vintage arcade cabinet with a large green A on its screen, generated in Nano Banana Pro at 2048 px, no transparency. `icon/icon-1024.png` is the master; 512 and 192 feed the manifest, 180 is the Apple touch icon. The favicons (32, 16 and the .ico) are cut from a tighter square around the screen so the A still reads at 16 px. Prompt:

> App icon, square 1:1, 1024 x 1024. A vintage 1980s arcade cabinet seen straight on from the front, centred, filling most of the frame, in bold flat-colour pixel art with chunky clean outlines, no gradients, no texture. The cabinet is dark charcoal with a slightly lighter front panel and a small marquee strip at the top. Its CRT screen is the focal point: a large single capital letter A, sans serif, glowing bright mint green (#8CFFD1) on a near-black screen, with a soft green glow spilling onto the cabinet edges. Below the screen a simple control panel with a red joystick ball and two small round buttons, one amber and one blue. Background is a flat deep midnight navy (#0B0F1E), edge to edge, no vignette. Retro 16-bit console aesthetic, crisp pixel edges, strong silhouette, highly legible at small sizes. No text or letters anywhere except the single A on the screen, no logo, no watermark, no border, no rounded corners, no drop shadow.

## Hocus Pocket wordmark

The shell shows the Hocus Pocket wordmark ("Hocus Pocket" set in Archivo Black, white on transparent) in three places, all generated by `tools/logo_bitmap.py` from that PNG:

- Page heading and console top strip: an alpha-only PNG inlined as a data URI in the `--hocus-logo` CSS variable and used as a mask, so it takes the theme colour. A file would be blocked by CORS when the page opens over `file://`.
- Boot screen: `LOGO_L`, 183 x 18, drawn with `drawBitmap` in NEON.
- Menu header: `LOGO_S`, 112 x 11.

Bitmaps carry four shading levels, one digit 0 to 3 per pixel, and `drawBitmap` paints each level at a third, two thirds and full alpha. A 1-bit version looked fine at 1x but jagged once the screen was shown at 4x; the shading is the same trick 16-bit consoles used on title fonts. Rerun the tool and paste its output if the logo changes.


### Final Demand upper arena extensions, 2026-11-14

Each arena now has a separate `src/stages/<id>-ceiling.png`: 480 x 64 indexed pixels in its original 128-colour palette. Built-in imagegen outpainted the upper architecture, sky or water; the conversion tool extracts only that new band. The eight original arena surfaces and finisher props remain byte-identical. Mining Wastes and Offshore Abyss use a second source revision to refine the joins. `art/source/final-demand/ceiling-prompts.json` records all prompts, originals, source hashes and selected versions.

`python3 -I tools/fighter_art.py stage-ceiling <id> <painting>` produces the native strip. Each stage bank packs its original surface followed by the new strip, exposes separate surface views and counts the added 30,720 decoded bytes in the working-set estimate. The camera reveals at most those 64 pixels; all fight layers and diagnostics use the same world-to-screen offset.


### Redacted and the sealed archive

The witness uses original RGBA paintings generated with built-in image generation. Exact prompts and source/output paths live in `art/source/final-demand/redacted-prompts.json` and `redacted-environment-prompts.json`. Four pose sheets provide every required body pose without aliases; the shared compiler supplies the eight-frame idle. `redacted.grid.json` records transparent row and column boundaries.

Rebuild with `python3 -I tools/fighter_art.py grid redacted art/source/final-demand/redacted/pose-grid-v1.png`. The `portrait redacted` command converts the dedicated close-up into the existing 40 x 48 shared portrait palette, leaving the other eight cards unchanged. `stage-full archive` converts the complete arena painting into a 480 x 240 base and a 480 x 64 ceiling in one palette, retaining their continuous seam. Both commands take the painting path after the id. The builder derives 40 x 32 head crops for the revealed three-row opponent picker.


### Personal introduction poses

Nine transparent three-cell sheets provide a standing scale reference and two new pre-fight gestures per fighter. Sources and exact built-in image-tool prompts are recorded in `art/source/final-demand/introduction-prompts.json`. The Bailiff's second version keeps the clamp on its original forearm; the Algorithm's second version removes an unwanted white matte. `python3 -I tools/fighter_art.py patch <id> <id>-intro art/source/final-demand/<id>/intro-grid-v1.png` compiles each selected sheet into the fighter's original 48-colour palette; use v2 for the Bailiff and Algorithm. The eighteen appended frame slots preserve all 621 preceding fighter frames, their anchors and collision boxes.


### Margot Quill's margin cameo

Three original transparent painted poses show the clerk reading, raising a red stamp and stamping her file. The portrait keeps the same hand, desk and scale across the gesture. `art/source/final-demand/clerk-prompts.json` preserves the exact generation prompt and source provenance. Compile with `python3 -I tools/fighter_art.py fxgrid clerk art/source/final-demand/clerk/cameo-grid-v1.png --names 0read,1notice,2stamp --columns 3 --rows 1 --size 64 --width 60 --shared-scale`.

The resulting `src/fx-clerk.png` and `.json` hold three figures of at most 60 x 63 pixels. They use fifteen existing FX colours, with no palette change or fighter bank changes. Shared art grows by 11,182 bytes. The same figures animate the optional title file. The normal title-to-arcade replay verifies that all 2,043 painted pixels of the stamp pose remain visible at its earned appearance.


### Emissive stage palettes

All nine arenas use authored `glow.colours` lists in `src/stages.js`, addressing the original 128-colour native stage palettes. The selected lanterns, water shafts, aurora, stained glass, power and reflections were reviewed against the paintings; the animation does not replace any image or add a frame buffer. `glow.period` is in combat ticks and `glow.depth` is a fraction of 256. Optional `glow.curve: 1` selects the uneven lantern wave; other stages use the slow wave. The compiler validates the period, depth, range and uniqueness of every index before emitting the metadata. If a painting is requantised, review these lists against its new palette before rebuilding.


### Abyss and Mining Wastes upper joins

Built-in imagegen produced version-three ceiling repairs from complete native scene references. Exact prompts, generated paths, workspace source paths and hashes are recorded in `art/source/final-demand/ceiling-seam-prompts.json`. The original 480 x 240 paintings and their 128-colour palettes stay byte-identical. Only the new upper 64-pixel bands are extracted.

Compile each with `python3 -I tools/fighter_art.py stage-ceiling <id> art/source/final-demand/stages/<id>-ceiling-v3.png --join-rows 12`. After resizing and sharpening, the final twelve new rows converge to the original image's top edge; the last indexed row is fixed exactly after dithering. `ceilingJoin: 12` in the stage source makes the asset builder reject a later extension that loses this edge. The optional flag leaves other ceiling conversions unchanged.


### Excel rear-hand cross, 15 November 2026

Excel's original jab and cross used almost the same forward-arm silhouette. A new two-figure transparent painting calibrates against his standing pose, then turns the rear shoulder and torn shirt through a straight punch. The guarding fist stays beside his jaw and the rear heel drives the planted stance. `excel-cross.grid.json` and `fighter_art.py patch` reduce it to a 126 x 127 frame in his unchanged 48-colour palette; `framePatches` replaces only `cross`. All 656 other frame slots, their anchors and collision boxes remain exact.

The new punch's forward hit extent is 67 pixels, versus 53 previously. Its body target follows the wider rotated stance. Startup changes from 2 to 4 ticks and recovery from 8 to 10, with the original five active ticks and 55 damage. The runtime, all other moves, palettes, music and effects are unchanged. The cross adds 925 bytes to the estimated art working set; the largest estimated fight remains 1,036,494 of 1,048,576 bytes. These are art working-set estimates, not a hardware profile. The original generated source and full built-in imagegen prompt are recorded in `art/source/final-demand/excel-cross-prompts.json`.


### Audit somersault, 15 November 2026

The original directional jump alternated two upside-down figures. Built-in imagegen supplied a neutral scale reference and two missing quarter-turn figures in `audit/somersault-grid-v1.png`. The patch replaces `flip1` with a 78 x 61 tucked entry, keeps the original inverted `flip2`, and adds a 71 x 70 tucked exit as `flip3`. Their anchors put the visible body around the same rotation centre; the preview tool now includes anchors outside visible pixels in its canvas bounds.

The native patch uses Audit's unchanged palette. All 656 other existing frame slots retain their pixels, anchors and collision boxes. The new slot is appended, preserving existing indices, and unused `flip3` slots on the other eight fighters share their original `flip2` pixels. Estimated total fight art increases by 3,026 bytes to 4,358,800. The largest fight estimate is 1,036,546 of 1,048,576 bytes; this is not board profiling. Prompt, reference and rebuild commands are in `art/source/final-demand/audit-somersault-prompts.json`.


### The Bailiff's heavy bound, 15 November 2026

Built-in imagegen used the established introduction sheet to paint a standing calibration, compact airborne tuck and feet-down descent. `bailiff-bound.grid.json` compiles the last two into the original palette at 128-pixel standing scale: `flip1` is 77 x 99 with anchor 38,121; `flip2` is 79 x 122 with anchor 37,121. The tuck's 23-pixel anchor offset keeps its raised boots above the fighter position while the upper body aligns with the descent. The unused `flip3` alias shares the new descent pixels.

These replace two authored figures and their unused alias. The remaining 663 existing frame slots retain every pixel, anchor and collision box, and all palettes remain exact. The Bailiff's estimated art bank becomes 384,782 bytes, an increase of 2,010. Total fight art is 4,360,810 bytes; the largest playable scene is 973,051 bytes, and the largest boss scene stays 1,036,546 of 1,048,576. These are art working-set estimates, not board profiling. The generated source is `art/source/final-demand/bailiff/bound-grid-v1.png`; the exact prompt, identity reference and rebuild commands are in `bailiff-bound-prompts.json`.


### Excel somersault, 15 November 2026

Excel's two near-identical inverted figures now have distinct tucked entry and exit paintings around the preserved inverted `flip2`. Built-in imagegen used his established introduction sheet to keep the headband, torn white shirt, green ledger markings, anatomy and standing scale. The new `excel-somersault` patch replaces `flip1` with a 93 x 72 figure anchored at 47,85 and supplies `flip3` as a 99 x 71 figure anchored at 48,84. Fourteen-pixel vertical offsets place their body centres near the existing inverted pose's rotation centre. The patch preserves his original 48-colour palette.

All other 664 existing frame slots retain their pixels, anchors and collision boxes. The quarter-turn body targets use his established 28-pixel half-width and follow the painted vertical extent: [-28,-83,28,-14] and [-28,-82,28,-14]. Physics, move data, damage and recovery remain unchanged. The bank grows by 4,390 bytes to 319,342; total fight art becomes 4,365,200 bytes. The largest playable and boss estimates stay 973,051 and 1,036,546 of 1,048,576 bytes. These remain build-time art estimates, not board profiling.

Source painting: `art/source/final-demand/excel/somersault-grid-v1.png`. The exact built-in prompt, identity reference, generated path and native rebuild commands are recorded in `art/source/final-demand/excel-somersault-prompts.json`.


### Shell head and body recoil, 15 November 2026

Built-in imagegen painted a standing scale calibration and two distinct reactions from Shell's established introduction sheet. The head recoil opens the chest, throws the chin back and rocks the spiral shell with the torso. The body recoil bends forward with both claws braced across the abdomen. The source figures are unevenly spaced; explicit cuts at x=658 and x=1490 follow their transparent gaps after the equal-cell importer correctly rejected a claw crossing a boundary. The painting itself is unchanged.

`fighter_art.py patch` compiles both into Shell's original palette at 128-pixel standing scale. `hithigh` is 138 x 126 with anchor 60,125; `hitbody` is 94 x 131 with anchor 46,130. Their body targets are [-27,-120,27,0] and [-27,-125,27,0], versus the previous [-27,-108,27,0] and [-27,-110,27,0]. No runtime or move data changes. All 664 other frame slots retain their pixels, anchors and boxes, and all palettes are unchanged.

Shell's bank becomes 426,095 bytes, adding 7,655. Total fight art is 4,372,855 bytes. The largest playable estimate is 980,706; VAT is 1,044,201, Algorithm 962,927 and Redacted 854,282, each below the 1,048,576-byte art budget. The largest bonus scene is 616,456. These are build-time art estimates, not measurements of a future C port's full heap. Source: `art/source/final-demand/shell/recoil-grid-v1.png`; exact built-in prompt, identity reference and rebuild commands: `art/source/final-demand/shell-recoil-prompts.json`.


### Lady Non-Dom's upright flight, 15 November 2026

Built-in imagegen used her established introduction sheet to paint an upright airborne tuck and a feet-down descent, with her red-lined cape trailing behind. A second pass added transparent margins after the importer rejected hair at the first sheet's top edge. The original and corrected paintings and both exact prompts are preserved; no raster was edited by hand. The native `nondom-flight` patch uses her unchanged palette and 128-pixel standing scale: `flip1` is 94 x 104, anchored at 46,129; `flip2` is 106 x 130, anchored at 47,129. The tuck's 26-pixel vertical anchor offset keeps its boots raised while both poses share the same head height. The unused `flip3` alias follows the descent.

The other 663 frame slots retain their pixels, anchors and collision boxes. Non-Dom's bank becomes 358,387 bytes, an increase of 3,952; total fight art becomes 4,376,807. The largest scene estimates stay unchanged: playable 980,706, VAT 1,044,201, Algorithm 962,927 and Redacted 854,282. The largest art estimate still leaves 4,375 of 1,048,576 bytes free. These are art working-set estimates, not board profiling. Selected painting: `art/source/final-demand/nondom/flight-grid-v2.png`. Exact prompts, reference and rebuild commands: `art/source/final-demand/nondom-flight-prompts.json`.


### Hodl's complete somersault, 15 November 2026

Built-in imagegen painted two missing quarter-turns from his introduction sheet, keeping the quilted hood, red visor, market-chart markings and blue mining pick. The first exit pose kept the pick above the body and only mirrored the pose. A second built-in pass corrected the orientation: the face and chest turn upward while the strapped pick passes beneath the torso. Both painted sheets and exact prompts are preserved. The native patch keeps the original palette and inverted `flip2`: `flip1` is 88 x 59 with anchor 46,76, and `flip3` is 100 x 56 with anchor 50,75. Vertical offsets of eighteen and twenty pixels place their centres near the original inverted pose's rotation centre, about 47 pixels above the anchor.

All 664 other frame slots retain their pixels, anchors and collision boxes. Hodl's bank becomes 304,977 bytes, adding 3,389; total fight art is 4,380,196. The largest scene estimates remain playable 980,706, VAT 1,044,201, Algorithm 962,927 and Redacted 854,282, leaving 4,375 bytes in the largest art working set. These are build-time art estimates, not board profiling. Selected painting: `art/source/final-demand/hodl/somersault-grid-v2.png`; prompts, reference and native recipe: `art/source/final-demand/hodl-somersault-prompts.json`.


### Shell's shell tuck and lossless row packing, 15 November 2026

Built-in imagegen painted a compact airborne tuck and feet-down descent from Shell's introduction sheet. The same shell, red pincers, robe and anatomical scale remain visible through both poses. The native patch retains his original palette: `flip1` is 83 x 100 with anchor 41,125, and `flip2` is 109 x 126 with anchor 48,125. The tuck's 26-pixel vertical offset aligns the top of the shell with the descent and raises the gathered feet. The unused `flip3` alias follows the descent. All 663 other frame slots retain their decoded pixels, anchors and collision boxes.

The paintings initially put the largest fight 747 bytes over its art budget. The row packer now chooses whether a transparent gap costs less as six-bit zero pixels or a separate skip/count pair. It finds the smallest row representation while retaining the existing format, decoder and lighting reconstruction. All nine fighter banks save 11,116 bytes on this build without changing decoded pixels or rim flags. Shell's bank becomes 429,897 bytes, a net increase of 3,802; total fight art decreases to 4,374,202. The largest scene estimates are playable 983,728, VAT 1,046,938, Algorithm 965,534 and Redacted 857,251. The largest art working set leaves 1,638 of 1,048,576 bytes free. These remain build-time art estimates, not board profiling.

Selected source: `art/source/final-demand/shell/hop-grid-v1.png`. Exact built-in prompt, reference and native rebuild commands: `art/source/final-demand/shell-hop-prompts.json`. The source painting is preserved locally; the native atlas, metadata and prompt are tracked.


### Audit's rear-hand cross, 15 November 2026

Built-in imagegen painted a distinct rear-hand strike from Audit's introduction sheet. The rear shoulder and hip turn into the punch, the other hand guards the chin and the rear heel pivots. Her weapon stays sheathed. The native patch replaces only `cross`, preserving the original palette: 118 x 129 pixels with anchor 53,128. Its fist target becomes [24,-104,64,-92], reaching eleven pixels farther than the previous [23,-104,53,-94]. The body target follows the turned torso at [-24,-123,31,0]. All 665 other frame slots preserve decoded pixels, anchors and collision boxes.

Audit's bank becomes 291,219 bytes, adding 723; total fight art is 4,374,925. The largest scene estimates remain playable 983,728, VAT 1,046,938, Algorithm 965,534 and Redacted 857,251. The largest art estimate still leaves 1,638 bytes; these are build-time art estimates, not board profiling. Selected painting: `art/source/final-demand/audit/cross-grid-v1.png`. Exact prompt, reference and native rebuild commands: `art/source/final-demand/audit-cross-prompts.json`.


### Lady Non-Dom's turning backhand, 15 November 2026

Built-in imagegen painted a turning backhand from her introduction sheet, preserving the high silver bun, burgundy corset, charcoal tailoring, gloves and cape. Her shoulder and hip turn into the strike, the free hand guards her cheek and the cape follows behind. The native patch replaces only `cross`, using her unchanged palette: 119 x 130 pixels with anchor 49,129. The hand target becomes [29,-108,69,-91], fifteen pixels farther than the previous [25,-106,54,-96]. The turned body target is [-28,-124,36,0]. All 665 other frame slots preserve their pixels, anchors and collision boxes.

Non-Dom's bank becomes 357,678 bytes, adding 982; total fight art becomes 4,375,907. The largest scene estimates stay playable 983,728, VAT 1,046,938, Algorithm 965,534 and Redacted 857,251, leaving 1,638 bytes in the largest art working set. These are build-time art estimates, not board profiling. Selected source: `art/source/final-demand/nondom/cross-grid-v1.png`. Exact built-in prompt, reference and native rebuild commands: `art/source/final-demand/nondom-cross-prompts.json`.


### The Bailiff's steel-fist cross, 15 November 2026

Built-in imagegen painted a heavy rear-hand punch from his corrected introduction sheet. The ordinary steel fist drives forward while the single yellow clamp folds across his chest. Broad shoulder and hip rotation, a planted front boot and pivoted rear heel distinguish it from his clamp jab. The native patch replaces only `cross`, preserving his original palette: 140 x 126 pixels with anchor 64,125. Its hand target is [31,-108,75,-87], thirteen pixels farther than the previous clamp cross's [26,-114,62,-83]. The turned body target is [-30,-120,34,0]. All 665 other frame slots preserve decoded pixels, anchors and collision boxes.

The ordinary leading-third extraction also included the guarded clamp below the arm. An optional per-frame `forwardHitSpan` now limits the leading-pixel search width. The Bailiff's cross uses 45 native pixels; opaque pixels still determine the contact box. The guard at approximately -82 to -66 remains outside that box. Default extraction and existing frame boxes remain unchanged. The compiler validates the frame name and integer width, rejecting standing, movement, guard, rising and prop frames.

His bank becomes 385,190 bytes, adding 1,188; total fight art is 4,377,095. The largest playable estimate becomes 984,916. VAT remains 1,046,938, Algorithm 965,534 and Redacted 857,251, leaving 1,638 bytes in the largest art working set. These are build-time art estimates, not board profiling. Selected source: `art/source/final-demand/bailiff/cross-grid-v1.png`; exact built-in prompt, reference and native commands: `art/source/final-demand/bailiff-cross-prompts.json`.


### Hodl's rear-hand cross, 15 November 2026

Built-in imagegen painted a compact rear-hand punch from his introduction sheet, keeping the hood, red visor, chart markings and blue mining pick strapped to his back. His shoulder and hip turn into the strike while the other arm stays tucked near his cheek. The native patch replaces only `cross`, retaining his original palette: 121 x 126 pixels with anchor 51,125. The fist target is [37,-104,69,-89], nineteen pixels farther than the previous [18,-121,50,-94]. The turned body target is [-24,-120,32,0]. All 665 other frame slots preserve their pixels, anchors and collision boxes.

The existing `forwardHitSpan` option searches the leading 33 pixels of this frame, excluding the strapped pick above the punching arm. Both the old cross and the initial automatic import included part of that pick in their contact box. The corrected box follows the fist alone. The compiler, runtime, shared moves, codec and audio files remain unchanged.

Hodl's bank becomes 304,050 bytes, adding 437; total fight art becomes 4,377,532. Largest scene estimates remain playable 984,916, VAT 1,046,938, Algorithm 965,534 and Redacted 857,251, leaving 1,638 bytes in the largest art working set. These are build-time art estimates, not board profiling. Source: `art/source/final-demand/hodl/cross-grid-v1.png`; exact prompt, reference and native commands: `art/source/final-demand/hodl-cross-prompts.json`.


### Shell's rear-pincer cross, 15 November 2026

Built-in imagegen painted a rear-pincer cross from his introduction sheet. His tan spiral shell and teal-robed torso turn together; the nearly closed red claw strikes while the second pincer guards his cheek. The native patch replaces only `cross`, retaining the original palette: 125 x 125 pixels with anchor 55,124. The striking target becomes [39,-95,69,-72], six pixels farther than the previous [30,-96,63,-66]; the turned body target is [-30,-119,34,0]. The existing `forwardHitSpan` option searches the leading 31 pixels, excluding the loose sleeve beneath the arm. The unrestricted import included that sleeve down to -62. All 665 other frame slots retain pixels, anchors and boxes; compiler, runtime, shared moves, codec and audio files remain unchanged.

The initial 128-pixel standing calibration exceeded the largest art estimate by 43 bytes. A 127-pixel calibration keeps the complete figure and yields a 431,482-byte Shell bank, adding 1,585. Total fight art becomes 4,379,117 bytes. Largest scene estimates are playable 986,501, VAT 1,048,523, Algorithm 967,119 and Redacted 858,836. Only 53 bytes remain in the largest art working set; further large art additions need more space. These are build-time art estimates, not board profiling. Source: `art/source/final-demand/shell/cross-grid-v1.png`; exact prompt, reference and native recipe: `art/source/final-demand/shell-cross-prompts.json`.


### Local colour tables for fighter rows, 15 November 2026

Row command 4 stores a compact colour table when its index stream and table are smaller than both existing representations. The global palettes, transparency, rim flags and every decoded image stay identical. The JavaScript and independent C decoders validate table bounds, nonzero unique colours, local indices, padding, references and row limits. A 32-entry lookup holds the implicit transparent colour and up to thirty-one colours; the format retains the previous raw and six-bit modes.

The nine fighter banks save 24,014 encoded bytes. Largest scene estimates become playable 982,411, VAT 1,043,770, Algorithm 963,441 and Redacted 856,191. Total fight art becomes 4,355,103 bytes, with 4,806 bytes remaining in the largest art working set instead of 53. The bonus prop retains its 20,532-byte encoded payload; its generated decoder gains the same format support. These are build-time art estimates, not measurements of board heap or decode performance.

| Fighter | Previous bank bytes | Current bank bytes | Saved bytes |
| --- | ---: | ---: | ---: |
| Excel | 317,796 | 307,834 | 9,962 |
| Audit | 291,219 | 289,414 | 1,805 |
| Bailiff | 385,190 | 383,284 | 1,906 |
| Shell | 431,482 | 429,298 | 2,184 |
| Hodl | 304,050 | 300,921 | 3,129 |
| Non-Dom | 357,678 | 357,174 | 504 |
| VAT | 447,212 | 444,643 | 2,569 |
| Algorithm | 365,808 | 364,314 | 1,494 |
| Redacted | 257,525 | 257,064 | 461 |


### Excel turning roundhouse, 15 November 2026

A two-cell transparent painting gives Excel a planted, hip-driven high kick with his back turned toward the camera and his gaze on the target. The existing knee chamber leads into it and returns during recovery. The first cell calibrates the figure at 128 native pixels; the second becomes `excel-roundhouse`. The built-in image generator's exact prompt, reference and recipe are recorded in `art/source/final-demand/excel-roundhouse-prompts.json`; its original output is preserved as `art/source/final-demand/excel/roundhouse-grid-v1.png`.

`fighter_art.py patch` compiles the selected pose into Excel's unchanged palette. The resulting frame is 135 x 131 with anchor 47,130, hit box [41,-108,87,-79] and hurt box [-26,-125,48,0]. The foot gains 25 pixels of forward reach over the former extent of 62. All other 665 fighter slots, their geometry and all palettes remain exact. Excel's encoded bank grows by 1,185 bytes to 309,019; total fight art becomes 4,356,288. The largest playable and boss estimates remain 982,411 and 1,043,770 respectively, leaving 4,806 bytes in the largest estimated fight. These are encoded-art estimates, not board heap measurements.


### Audit turning roundhouse, 15 November 2026

A new two-cell transparent source gives Audit a planted rear-leg kick with her armoured back and strapped blade turned toward the camera, one fist protecting her masked face. The existing knee chamber still leads into the strike and returns during recovery. The standing reference calibrates to 128 native pixels. `art/source/final-demand/audit-roundhouse-prompts.json` records the built-in image generator's exact prompt, reference and native recipe; the original painting is preserved as `art/source/final-demand/audit/roundhouse-grid-v1.png`.

The unchanged compiler and palette produce a 117 x 131 frame with anchor 36,130, hit [41,-102,80,-81] and hurt [-24,-125,40,0]. The striking boot extends four pixels beyond the former endpoint of 76. The default forward-foot search needs no override. Audit's encoded bank becomes 289,361 bytes, 53 fewer than before; total fight art is 4,356,235. The largest playable and boss art estimates stay 982,411 and 1,043,770, leaving 4,806 bytes in the largest estimated fight. These are encoded-art estimates, not board heap measurements.


### The Bailiff's turning roundhouse, 15 November 2026

A two-cell transparent painting gives the Bailiff a grounded rear-leg kick, turning his hazard-striped shoulders and chain toward the camera. The clamp stays close to his ribs, the steel fist protects his jaw, and a plated supporting leg carries his weight. The neutral first cell calibrates to 128 native pixels. The original built-in image generator output is preserved in `art/source/final-demand/bailiff/roundhouse-grid-v1.png`; `art/source/final-demand/bailiff-roundhouse-prompts.json` records its exact prompt, identity reference and native recipe.

The unchanged patch compiler maps it into the existing palette. The native frame is 132 x 131 with anchor 50,130, hit [36,-100,81,-71] and hurt [-37,-125,44,0]. The boot extends thirteen pixels past the former endpoint of 68; default forward-foot extraction needs no override. The encoded Bailiff bank grows 535 bytes to 383,819. Total fight art becomes 4,356,770 and the largest playable art estimate becomes 982,946. The largest boss estimate stays 1,043,770 with 4,806 bytes of headroom. These are encoded-art estimates, not board heap measurements.


### Hodl's turning roundhouse, 15 November 2026

A transparent two-cell painting turns Hodl's hood, chart-marked jacket and strapped blue crystal pick through a grounded rear-leg kick. His red visor watches the target over his shoulder, both fists stay close and the supporting boot remains planted. The neutral first cell calibrates to 128 native pixels. The built-in image generator's original output is preserved as `art/source/final-demand/hodl/roundhouse-grid-v1.png`; `art/source/final-demand/hodl-roundhouse-prompts.json` records its exact prompt, identity reference and native recipe.

The unchanged compiler maps the new pose into Hodl's existing palette. The native frame is 122 x 130, anchor 42,129, hit [38,-102,79,-78] and hurt [-26,-124,42,0]. The boot extends five pixels beyond the former endpoint of 74, without a geometry override. The encoded Hodl bank grows 213 bytes to 301,134. Total fight art becomes 4,356,983; largest playable and boss art estimates remain 982,946 and 1,043,770, leaving 4,806 bytes in the largest estimated scene. These are encoded-art estimates, not board heap measurements.


### Shell's turning roundhouse, 15 November 2026

A transparent two-cell painting turns Shell's tan spiral shell and teal robe through a planted rear-leg kick. His two red pincers stay close to the face and ribs while the eyestalks follow the target; the exposed clawed foot leads the strike. The neutral first cell calibrates to 128 native pixels. The built-in image generator's original output is preserved as `art/source/final-demand/shell/roundhouse-grid-v1.png`; `art/source/final-demand/shell-roundhouse-prompts.json` records the exact prompt, identity reference and native recipe.

The unchanged compiler maps the painting into Shell's existing palette. Native geometry is 132 x 124, anchor 62,123 and hurt [-44,-119,25,0]. The default leading-third search joins the guarded pincer and robe to the foot, producing [24,-103,69,-36]. The existing per-frame `forwardHitSpan` setting of 22 isolates the exposed striking foot: [48,-84,69,-65]. Its endpoint extends twenty-one pixels beyond the former 48. No image was manually retouched and no bank was hand-edited. Shell's encoded bank grows 1,588 bytes to 430,886. Total fight art becomes 4,358,571; largest playable and boss art estimates are 984,534 and 1,045,358, leaving 3,218 bytes in the largest estimated scene. These are encoded-art estimates, not board heap measurements.


### Lady Non-Dom's turning roundhouse, 15 November 2026

A transparent two-cell painting turns Non-Dom's coat, raised collar and silver bun through a planted rear-leg heel strike. Both black-gloved hands guard her face and ribs while the split burgundy-lined cape trails behind the leg. The neutral first cell calibrates to 128 native pixels. The built-in image generator's original output is preserved as `art/source/final-demand/nondom/roundhouse-grid-v1.png`; `art/source/final-demand/nondom-roundhouse-prompts.json` records the exact prompt, identity reference and native recipe.

The unchanged compiler uses her existing palette and default contact extraction, without manual retouch or a geometry override. Native geometry is 142 x 130, anchor 45,129, hit [48,-98,96,-74] and hurt [-23,-124,41,0]. The endpoint extends twenty-eight pixels past the former 68. Her encoded bank shrinks 752 bytes to 356,422; total fight art becomes 4,357,819. Largest playable and boss art estimates remain 984,534 and 1,045,358, with 3,218 bytes of headroom. These are encoded-art estimates, not measured board heap use.


### 2026-11-15: three airborne hand strikes

New transparent two-figure sheets supply one `jumppunch` pose each for the Bailiff, Hodl and Lady Non-Dom. The first figure calibrates the existing 128-pixel standing scale; the second supplies the compact airborne pose. The compiler quantizes into each unchanged fighter palette. The Bailiff's steel fist, Hodl's free fist and Non-Dom's open palm lead the silhouette, with knees, tools and cloth behind the hand.

Sources are `art/source/final-demand/<fighter>/air-strike-grid-v1.png`. Exact prompts, input references and built-in image_gen provenance are in `art/source/final-demand/<fighter>-air-strike-prompts.json`. Native source files are `<fighter>-air-strike.grid.json`, `.frames.json` and `.png` under `games/final-demand/src/fighters/`. Rebuild each with `python3 -I tools/fighter_art.py patch <fighter> <fighter>-air-strike art/source/final-demand/<fighter>/air-strike-grid-v1.png`, then `node tools/build-final-demand.js`. The sheets contain actual alpha; the standing reference is not installed as a replacement idle pose.

Only three of 666 compiled frame slots change. Every other frame's pixels, anchor and contact geometry remain exact, as do all normal and alternate palettes. The largest playable fight working set is 989,195 bytes; the largest VAT fight stays 1,046,449 of 1,048,576 bytes. These are encoded asset budgets, not a measurement of physical-board heap or frame time.
