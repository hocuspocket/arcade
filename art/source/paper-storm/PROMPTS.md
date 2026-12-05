# Paper Storm: image prompts

The painted art of cartridge 02 is generated from these prompts (through the Higgsfield MCP, model `nano_banana_2_1`, 1k) and turned into console art by `tools/evaders_art.py`. This file is the record: any image can be made again from it. The paintings stay out of git (`.gitignore`); the indexed sprites in `games/paper-storm/src/art/` are what the build reads.

What is painted: the bosses (Q1 to Q3 so far), the title logo, the drone and the eight schemes. The backdrops are not paintings; `tools/evaders-scenery/` renders them.

## Why the prompts read the way they do

A boss on screen is 90 to 120 pixels across and a scheme about 22, so a painting has to survive a shrink of ten to fifty times. What survives is a **bold silhouette, big simple shapes and flat areas of saturated colour**. Fine patterns, small text and thin struts turn to noise, so the prompts ask for none.

The tool keys out a flat **magenta #FF00FF** background, so nothing painted is magenta or pink-violet.

Bosses are seen **from directly above**, the way the game looks down on its city. One that sweeps across the screen is painted lying across the image; one that faces the player is painted nose down. The drone is painted nose up. The schemes are icons more than aircraft (an umbrella, a wallet, a van) and are painted in side or three-quarter view, where they read as what they are.

Light is **even and uncoloured**: the game's quarters each have their own hour, set by the scenery's colours, and a painted sunset on a sprite would fight it.

## Sprite tail

Appended to every boss and to the drone:

> Early-1990s 16-bit arcade shoot-em-up boss sprite art, hand-painted airbrush illustration. Strict top-down orthographic view, no perspective. Bold readable silhouette, big simple shapes, crisp clean edges, saturated colours, soft even neutral white light from above with gentle shading to show volume, no coloured rim light. No text, no lettering, no logos, no cast shadow, no ground, no clouds, no motion blur, no effects. Background: one flat solid magenta colour (#FF00FF) and nothing else.

## Q1

**Gift Aid Glider** (`glider-a.png`, 16:9, to `boss-glider.png` at `--w 88 --colors 26`):

> A sleek competition sailplane (a glider with no engine) seen from directly above, centred, its nose pointing straight DOWN toward the bottom of the image, perfectly symmetrical left and right. Very long, thin, straight white wings spanning almost the full width of the image, a slim white fuselage with a clear blue bubble canopy near the nose, a T-shaped tail at the top. Bold charity livery: a wide red band and a narrower gold band across each wing near the root, and a large solid red heart shape on each wing near the tip. A small round gold collection tin is strapped under the nose. {sprite tail}

**Film Scheme Zeppelin** (`zeppelin-a.png`, 21:9, to `boss-zeppelin.png` at `--w 116 --colors 40`):

> A huge 1930s-style rigid airship (a zeppelin) seen from directly above, lying horizontally across the image and filling its width, its rounded nose pointing to the LEFT and its tail fins at the right, perfectly symmetrical top and bottom. A silver-cream envelope with long panel seams running nose to tail. Two black film-strip bands with white sprocket holes run the full length of the hull, one along its upper edge and one along its lower edge. A large gold five-pointed star in the middle of the hull. Red and gold striped tail fins. Four small engine pods on short outriggers, two on each side, each with a brass propeller. Three round brass searchlight lenses in a row along the centreline near the nose. {sprite tail}

## Q2

Made 2026-11-22, two takes of each (6 credits); the first take of each was used.

**SDLT Seaplane** (`seaplane-a.png`, 16:9). Painted nose down like the glider, then turned a quarter to the left for the game (`seaplane-a-right.png`, made with PIL's `rotate(90, expand=True)`), because it crosses the screen low and nose first and the cartridge mirrors it when it flies left (`faces: 1` in `bosses.js`). A top-down painting under even light turns cleanly. To `boss-seaplane.png` at `--w 48 --colors 30` from the turned file (52 at first; made a tenth smaller with the others on 2026-11-22 for the draw budget):

> A chunky twin-float seaplane seen from directly above, centred, its nose pointing straight DOWN toward the bottom of the image, perfectly symmetrical left and right. Wide straight high wings spanning most of the width of the image, painted terracotta roof-tile red with cream wingtips; on each wing a large simple cream house shape with a pitched roof and a dark door. A stubby cream fuselage with a dark green bubble cockpit near the nose, a single big propeller at the nose shown as a pale grey translucent disc. Two long fat cream floats under the wings, running nose to tail, clearly visible either side of the fuselage. A tall red tail fin and small tailplane at the top. A gold key shape painted on the top of the fuselage behind the cockpit. {sprite tail, with "no water" added after "no ground"}

**Big Four Helicopter** (`heli-a.png`, 1:1, to `boss-heli.png` at `--w 44 --colors 30`, under the build's 96 px height cap). Painted without its main rotor, because a painting is one frame and painted blades would stand still: the cartridge spins four blades over the hub in code (`rotor: 40`). The four coloured squares stand for the firms without being any firm's mark:

> A large twin-engine corporate executive helicopter seen from directly above, centred, its nose pointing straight DOWN toward the bottom of the image and its long tail boom pointing straight UP, perfectly symmetrical left and right. The main rotor blades are removed: only a round dark steel rotor hub sits on top of the cabin. A glossy black fuselage with a thin gold pinstripe along each side, a wide tinted dark blue glass cockpit at the nose, two silver engine cowlings with dark exhaust vents behind the hub, short stub wings carrying a white searchlight on each side. Across the roof of the cabin, four bold solid squares in a row: green, blue, orange and red. A slim tail boom ending in a small black tail fin with the tail rotor shown as a small pale grey translucent disc. {sprite tail}

## Q3

Made 2026-11-22, two takes of each (9 credits).

**R and D Rocket** (`rocket-a.png`, 9:16, to `boss-rocket.png` at `--w 38 --colors 28`). Painted nose up because it rises from below the screen; the bell at the bottom is its weak point (rows 66 to 79 of its box), and the cartridge flickers an exhaust under it in code (`flame: 12`), so the painting has none:

> A stubby experimental research rocket seen from directly above at a steep angle, centred, standing upright with its pointed nose cone pointing straight UP toward the top of the image, perfectly symmetrical left and right. A fat glossy white body with a wide orange band around its middle and a large round laboratory flask emblem in green glass on the body, three short swept red fins spread at the bottom, and a big flared brass rocket engine bell at the very bottom, clearly visible, its dark open mouth facing down. Two small silver booster tanks strapped to its sides. Bold simple shapes. {sprite tail, without "strict top-down", with "no smoke, no exhaust flame" added}

**Phoenix Co** (`phoenix-b.png`, 16:9, to `boss-phoenix.png` at `--w 100 --colors 32`; the second take, the bolder and more mechanical one, chosen because its wings lie flat like the reborn bird's):

> A great mechanical phoenix firebird seen from directly above, centred, its hooked beak and head pointing straight DOWN toward the bottom of the image, its huge wings spread wide to the left and right filling the width of the image, its long tail fanning out at the top, perfectly symmetrical left and right. Its body is polished crimson and gold metal plates; its wing feathers are long overlapping blades of red, orange and gold like flames; a glowing amber jewel on its chest; the tail feathers end in gold tips. Bold, fierce, majestic. {sprite tail, with "no smoke, no loose flames" added}

**Phoenix Co, re-formed** (`phoenix2-a.png`, 16:9, to `boss-phoenix2.png` at `--w 100 --colors 32`). Its second phase is a second painting, so the liquidated company comes back visibly new:

> A great mechanical phoenix firebird reborn, seen from directly above, centred, its hooked beak and head pointing straight DOWN toward the bottom of the image, its huge wings spread wide to the left and right filling the width of the image, its long tail fanning out at the top, perfectly symmetrical left and right. Its body is polished silver and deep navy metal plates; its wing feathers are long overlapping blades of electric blue, cyan and white like cold flames; a glowing white-blue jewel on its chest; the tail feathers end in silver tips. Sleeker and sharper than before. {sprite tail, with "no smoke, no loose flames" added}

## The title logo

`logo-a.png`, 21:9, to `logo.png` at `--w 236 --colors 40`:

> An arcade game title logo: the two words PAPER STORM on one line, spelled exactly T-A-X space E-V-A-D-E-R-S, in bold, chunky, slightly slanted capital letters of polished chrome with a gold top edge, a thick dark navy outline and a hard red drop shadow. Behind the words, a pair of stylised silver wings spreads out to the left and right, and a small gold star sits above the middle. Early-1990s arcade shoot-em-up title art, hand-painted airbrush illustration, crisp clean edges, saturated colours, big simple shapes, no fine detail, no small text, no subtitle, no other words. The logo is centred and fills the width. Background: one flat solid magenta colour (#FF00FF) and nothing else.

## The drone

`drone-a.png`, 1:1:

> A compact armoured patrol drone aircraft seen from directly above, centred, its nose pointing straight UP toward the top of the image, perfectly symmetrical left and right. A sleek quadcopter and jet hybrid: a dark navy blue armoured body shaped like an arrowhead, a glowing mint-green glass sensor dome at the centre front, four round gunmetal-grey rotor housings at the four corners with visible fan blades inside, two short swept stub wings with white tips, twin orange thruster nozzles at the rear. Early-1990s 16-bit arcade shoot-em-up player ship sprite art, hand-painted airbrush illustration. Strict top-down orthographic view, no perspective. Bold readable silhouette, big simple chunky shapes, few details, crisp clean edges, saturated colours, soft even neutral white light from above, no coloured rim light. No text, no lettering, no logos, no cast shadow, no ground, no motion blur, no exhaust flames, no effects. Background: one flat solid magenta colour (#FF00FF) and nothing else.

## The eight schemes

One sheet, `schemes-a.png`, 16:9, cut into its eight cells in reading order (shell, yacht, crypto, umbrella, van, loan, nudge, carousel):

> A sprite sheet of eight separate small flying objects arranged in a neat grid of four columns and two rows on a flat magenta background, evenly spaced, all the same size, none touching, each centred in its cell. Each is a bold chunky early-1990s 16-bit arcade enemy sprite: big simple shapes, a thick dark outline, three or four flat shades, no fine detail. Top row, left to right: (1) a pearl-pink scallop sea shell wearing a tiny black top hat, with a small propeller on each side; (2) a white luxury motor yacht with a gold stripe, seen from the side, flying on two small jet engines; (3) a fat brown leather wallet with a big shiny gold coin poking out of it and two tiny white wings; (4) an open purple umbrella seen from the side with a small black briefcase hanging from its handle. Bottom row, left to right: (5) a small green and white delivery van seen from the side with two stubby wings; (6) a heavy riveted dark steel safe with a red dial on its door and a rocket booster on each side; (7) a white paper envelope with a red wax seal, with paper wings folded like a paper plane; (8) a small fairground carousel top with a red and yellow striped canopy and a gold ball on top. Hand-painted airbrush illustration, saturated colours, soft even neutral white light. No text, no lettering, no numbers, no logos, no cast shadows, no ground, no motion blur, no effects. Background: one flat solid magenta colour (#FF00FF) and nothing else.
