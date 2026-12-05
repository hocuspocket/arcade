# Final Demand: image prompts

The first six fighters and their arenas were generated from these prompts through the Higgsfield MCP, Nano Banana Pro. The 2026-11-14 boss pass uses the built-in image generation tool, recorded below. Each painting is then turned into console art by `tools/fighter_art.py`. This file is the record: any image can be made again from it. The paintings themselves stay out of git (`.gitignore`); the pixelated atlases in `games/final-demand/src/` are what the game reads.

Owner approval: each character's **model sheet** is approved before its animation is generated (gate 1), and each finished fighter is approved in game (gate 2).

## How the art becomes sprites, and why the prompts read the way they do

A fighter on screen is about 128 pixels tall with 48 colours. A painting that reads at that size has a **bold silhouette, big simple shapes, strong rim light and no fine detail**. Pinstripes, small patterns, tiny text and thin dangling things turn into noise when shrunk, so the prompts avoid them.

The tool keys out a flat **magenta #FF00FF** background (a green screen would fight the style's acid green rim light), so no costume uses magenta or pink. Every pose sheet is a row of five figures and the **first figure is always the same neutral fighting stance**: the tool scales each sheet so that stance is exactly 128 pixels tall, which keeps every frame of a fighter at one scale.

Reference images: the fighter's approved model sheet on every later prompt for that fighter, plus `art/source/red-tape-key-art.png` for the house style.

Files: `art/source/final-demand/<fighter>/model.png`, `sheet-01.png` to `sheet-15.png`, `props.png`, `portrait.png`; stages as `art/source/final-demand/stages/<stage>.png`.

## Neutral lighting and the stage's light (2026-11-12)

Fighters are painted with **even, uncoloured light** and the game adds the rim light at runtime from the stage's two lamps (`stages.js` `light`, applied by `gfx.shade` to rim pixels the build tags), so a fighter is lit by the arena it stands in and the light stays on the stage's side whichever way the fighter faces. Each fighter has a neutral reference, `art/source/final-demand/<id>/model-neutral.png`, made from the approved model sheet with this prompt, and every pose sheet uses only that reference (the Red Tape key art is left out: its painted rims leak into the result):

> The same character reference sheet as the reference image, the same character with exactly the same design, face, clothes, colours and the same three poses, repainted with different lighting: soft even neutral white studio light from the front and slightly above, the same on both sides, with NO coloured rim light: no orange, red or green glow or edge light anywhere, every edge shows the true colour of {MATERIALS}. Only {EMISSIVE PARTS} glow. {STYLE} Background: one flat solid magenta colour (#FF00FF). Wide 16:9 composition.

Pose sheets end with: *Lighting exactly as in the reference: soft even neutral white light from the front, NO coloured rim light, no orange, red or green glow on any edge.* About one sheet in fifteen still comes back on white; the background is checked on download, and such a sheet is made again with the magenta line first in the prompt, or its white background is flood-filled to magenta from the border when the figure has no white at its edge. White trapped between the legs and a drawn ground line survives that fill and shows in the game as a white patch; it is filled as well (Audit's 10b, Hodl's 14a).

The style tails below are the first, lit versions, kept for the record; the stages still use theirs.

## Style tails

**Sprite tail**, appended to every model sheet and pose sheet:

> Early-1990s 16-bit arcade fighting game character art, hand-painted airbrush illustration in the style of the reference image. Bold, readable silhouette; slightly heroic proportions with strong hands; simple clothing shapes with clear folds; no fine patterns, no pinstripes, no small text. Hot orange and red rim light from the left, acid green rim light from the right, soft even key light from the front. Painterly, saturated, confident brush texture, crisp clean edges, no photorealism. No cast shadow on the ground, no motion blur, no speed lines, no effects unless described. Background: one flat solid magenta colour (#FF00FF) edge to edge, with nothing else in it. No text, no lettering, no logos anywhere in the image.

**Stage tail**, appended to every stage:

> Early-1990s 16-bit arcade fighting game background, hand-painted airbrush illustration. Side-on view, eye level about 60 per cent of the way up, a flat floor across the bottom fifth of the image. Rich detail in the upper two thirds, a calmer middle band where two fighters will stand, nothing bright or busy directly behind them. Deep midnight blues, hot orange and red rim lighting from the left, acid green neon spill from the right. Painterly, saturated, confident brush texture. Ultra-wide 21:9 panorama. No people, no characters, no animals. No text, no lettering, no logos anywhere in the image.

## The fighters (paste each description word for word)

The roster went wild on 2026-11-08 at the owner's request: heroes and monsters in the spirit of the classic fighters, all original, finishers still bloodless. The first suited designs are kept only as fallbacks.

| Id | Name | Description | Status |
|---|---|---|---|
| excel | Excel Marlow | a heroic male warrior-accountant in his thirties, lean muscular build, short dark hair, black-rimmed glasses, a torn white dress shirt with the sleeves ripped off and the collar open, a red necktie tied around his forehead as a headband with long trailing tails, glowing acid-green spreadsheet grid tattoos running up both forearms and across his chest, armoured dark leather bracers studded with brass calculator keys, navy blue combat trousers with knee guards, black boots, a fierce determined expression; his face is the accountant's in the Red Tape key art | design A approved (gate 1) |
| audit | Audit | the tax authority's deadly masked assassin, a woman in her thirties with a lean athletic build, sleek charcoal grey segmented armour over a black bodysuit, a grey cloth mask covering the lower half of her face, a single round brass magnifier lens over her left eye like a monocle, dark hair in a tight bun pierced with two long red pens like hairpins, a slim sword sheathed across her back with a red hilt, a green ID tag hanging from her belt, cold focused eyes, mature adult face | design A approved (gate 1) |
| bailiff | The Bailiff | a hulking armoured enforcer, more machine than man: a bald head with a riveted iron jaw plate and one glowing amber eye lens, a massive yellow and black hazard-striped iron chest and shoulders like a tow truck's, a huge yellow wheel clamp fused onto his right forearm as a gauntlet, a coil of heavy chain with padlocks over one shoulder, hydraulic pistons at the elbows and knees, armoured boots | design B approved (gate 1, 2026-11-11); animated 2026-11-11, gate 2 pending |
| shell | Shell | an offshore sea-sorcerer, a crustacean demon standing upright like a man, in a gold-trimmed teal robe with a huge spiral shell on its back, eyes on stalks, armoured red claw hands, barnacles and pearls on its shoulders | design A approved (gate 1, 2026-11-11); animated 2026-11-11, gate 2 pending |
| hodl | Hodl | a glitching cyber-ninja miner: a lean young fighter in a black hooded bodysuit veined with bold neon green and red price-chart lines, a wide glowing LED visor across the eyes, a crystal pickaxe holstered across the back, chunky hi-top trainers, a few large square glitch blocks breaking off one shoulder | design A approved (gate 1, 2026-11-11); animated 2026-11-11, gate 2 pending |
| nondom | Lady Non-Dom | a four-hundred-year-old vampire countess who lives nowhere: pale skin, long silver hair swept up, sharp elegant mature face, a high-collared black and deep crimson gown cut short at the front for fighting over black leggings and boots, a long black cape lined with crimson, a string of pearls, black clawed gloves, a pale silver mist curling round her boots | design A approved (gate 1, 2026-11-11); animated 2026-11-11, gate 2 pending; the first text's half-transparent edges would not key on magenta, so she has a mist instead |
| vat | VAT (sub-boss) | a giant monster of bubbling green sludge sloshing inside a cracked iron vat that forms its torso, huge dripping sludge arms, a molten-gold face in the brew, pipes and valves bolted on | to design |
| algorithm | The Algorithm (final boss) | a towering god of green code: a humanoid of glowing spreadsheet cells and falling numbers, a single bright green cursor-like eye, cable bundles trailing like a cloak, floating above the ground | to design |

Signature props appear only in special moves; in normal moves the hands are empty (Audit's sword stays sheathed on her back). Pose sheets also say "no drawn ground line": the first sheets drew one under the feet, which the tool would otherwise have to cut away.

## Gate 1: model sheets (16:9)

One per fighter. The approved one becomes the reference for everything else.

> Character reference sheet of one fighting game character: {DESCRIPTION}. Three full-body views of the same person side by side at the same scale, feet on one ground line, whole figures inside the frame with space around them: on the left and largest, a confident fighting stance in three-quarter view facing right, fists up, knees slightly bent, weight forward; in the middle, a front view standing relaxed; on the right, a side profile facing right. Consistent face, hair, clothes and colours across all three. {SPRITE TAIL} Wide 16:9 composition.

## Gate 2: pose sheets (21:9, fifteen a fighter)

> Ultra-wide 21:9 sprite sheet of the same fighting game character as the reference image: {DESCRIPTION}. Five full-body figures in a single row from left to right, evenly spaced with clear empty magenta space between them, never touching or overlapping, all at exactly the same scale, all facing right in the same three-quarter side view, feet on one common flat ground line near the bottom, every figure entirely inside the frame. Figure 1: the neutral fighting stance exactly as in the reference image. Figure 2: {POSE 2}. Figure 3: {POSE 3}. Figure 4: {POSE 4}. Figure 5: {POSE 5}. {SPRITE TAIL}

| Sheet | Figures 2 to 5 |
|---|---|
| 01 idle | the stance breathing in, shoulders a touch higher; the stance with fists shifted slightly forward; the stance breathing out, shoulders a touch lower; the stance with weight rocked slightly back |
| 02 walk | walking forward, right foot planted ahead; passing, legs together, body at its highest; walking forward, left foot planted ahead; passing again, the other arm forward |
| 03 walk, crouch | a walking step halfway between planted and passing; the opposite halfway step; dropping into a crouch, knees bending, guard up; a low fighting crouch, guard up |
| 04 jump | crouched to spring, about to jump; in the air rising straight up, knees drawn up; a forward somersault, body tucked into a ball, upright; the same somersault tucked and upside down |
| 05 guard, hit | a standing block, forearms crossed in front of the face; a crouching block, forearms crossed; hit in the face, head snapped back, staggering; hit in the stomach, doubled over |
| 06 knocked down | hit while crouching, recoiling low; knocked off the feet, flying backwards through the air; falling flat, body horizontal just above the ground; lying flat on the back on the ground |
| 07 recover | getting up, sitting up on one elbow; rising from one knee; dazed and swaying, arms hanging, eyes unfocused; dazed, swaying the other way |
| 08 punches | a fist pulled back ready to punch; a jab, the lead arm fully extended at face height; a cross, the rear arm fully extended, hips turned; a crouching punch at body height |
| 09 kicks | the knee raised to kick; a front kick, the leg fully extended at chest height; a high roundhouse kick at head height, body turned; a crouching low kick, the leg extended along the floor |
| 10 heavy | a crouching leg sweep at ankle height; a huge wind-up for a power punch; the power punch landing, whole body behind it; a crouch coiled low with the fist down by the floor |
| 11 uppercut, air | an uppercut rising, the fist driving straight up, feet leaving the floor; the top of the uppercut, the arm straight up, fully in the air; a jump punch in the air, punching down and forward; a flying kick in the air, one leg fully extended |
| 12 throw | reaching forward to grab with both hands; heaving an opponent up over the shoulder (the opponent not shown, the arms holding empty air); the follow-through of a throw; being thrown, the body horizontal in mid air, limbs flailing |
| 13 specials A | {SPECIAL 1 START}; {SPECIAL 1 RELEASE}; {SPECIAL 2 START}; {SPECIAL 2 RELEASE} |
| 14 specials B, win | {SPECIAL 3 START}; {SPECIAL 3 RELEASE}; a victory pose; a second victory pose |
| 15 finish, defeat | {FINISHER 1}; {FINISHER 2}; being thrown, tumbling the other way; beaten, down on one knee, head bowed |

The special and finisher poses for each fighter are written below when that fighter's animation starts.

**Three-figure sheets.** A bulky or caped figure does not fit five to a row: the model draws four, or lets them overlap, and the cut fails. Since the Bailiff and Shell every fighter after Audit uses three-figure sheets (the stance, then two poses, "with very wide empty magenta gaps between them") for the wide poses, and they replace the five-figure sheet's frames: `03a` walk5, walk6; `03b` crouchdown, crouch; `06a` hitcrouch, knockback; `06b` fall, floor; `07a` getup1, getup2; `07b` dizzy1, dizzy2; `08a` to `10b` the attacks; `11a` jumpkick, jumppunch; `12a` grab, heave; `12b` toss, thrown1; `13a` and `13b` the first two specials; `14a` the third special; `14b` the victory poses. Sheet 01 is not drawn: the idle comes from video (`idlebase`, then `idlevideo`). `15a` (fin1, fin2) is drawn only where a fighter's sheet 15 came out crowded (Shell, whose raised claw overlapped the next figure's shell).

**Facing.** "Facing right" is not always enough: the model sometimes paints one figure the other way round (Shell's jab) or keeps the body facing right and kicks behind it (the Bailiff's and Hodl's low kicks, 2026-11-12). A pose that reaches out names the edge of the image it reaches toward and says what is right-most, for example: *a crouching low kick toward the right: face and chest turned to the right, crouched low on the rear bent leg which stays under the body on the left, the front leg kicked out straight along the floor toward the RIGHT edge of the image at ankle height; the kicking boot is the right-most point of the whole figure, and nothing reaches out to the left.* A figure that is right in every way except its facing is not painted again: `games/final-demand/src/fighters/<id>.fix.json` mirrors it (`flip`, by sheet and frame), drops a stray scrap (`onePiece`) or moves an anchor (`nudge`). Every fighter's `06b` floor came out lying head to the right, the other way from its fall and its getting up, so every fix file flips it. A sheet that is painted again loses its entries.

## Props sheets and portraits

A fighter with a projectile has `sheet-props.png` (21:9): figure 1 the stance, for scale, then four moments of the projectile alone in flight to the right as it turns (face-on, a quarter turned, edge-on, turned the other way), each about the size of the head. They become `shot1` to `shot4` in the fighter's atlas and palette, anchored at the middle of their densest part; a fighter without one gets empty frames and the game draws its own shot.

> Ultra-wide 21:9 sprite sheet for a fighting game character's projectile, in the painted style of the reference images. Five figures in a single row from left to right, with very wide empty magenta gaps between them, never touching or overlapping, every figure entirely inside the frame, no drawn ground line. Figure 1, on the left: the same fighting game character as the first reference image, {SHORT DESCRIPTION}, standing in the neutral fighting stance facing right, full body, exactly as in the reference image. Figures 2 to 5: the projectile alone in mid flight toward the right, four moments of the same projectile as it spins, each about the size of the head and drawn at the same scale: {PROJECTILE}. Figure 2 face-on; figure 3 turned a quarter; figure 4 edge-on; figure 5 turned the other way. {SHORT STYLE TAIL}

| Fighter | Projectile | Notes |
|---|---|---|
| excel | a glowing square spreadsheet cell tile of crackling acid-green energy with bright white-hot edges and a bold red triangle in its top corner, wrapped in small green lightning | only figure 2 came with a tail of energy; it was painted out of the source so the four frames match |
| audit | a round polished brass magnifying lens with no handle, a thick brass ring round a disc of glowing glass, blazing with cold white and pale gold light, a fan of golden light streaming behind it to the left | |

A 3:4 head-and-shoulders portrait facing right for the select and VS screens is still to come.

## Title logo (redrawn 2026-12-05)

The first logo was an image-model painting styled after a famous fighting series, so it was dropped. The current `src/logo.png` is drawn by `python3 art/source/final-demand/title/make-logo.py`: no prompt, a red-stamped "FINAL" and "DEMAND" on cream paper with a gold rim, hard edges, six colours (the title lends them to the FX band, as before).

## Menu cover (5:4, 2026-11-12)

The menu's card is 46 by 40 pixels in at most 44 colours (the band each card gets of the console's palette), so the painting is made for that size: two big heads and a flash, nothing small. Three were tried with Excel's and Audit's neutral model sheets as references; the face-off (`art/source/final-demand/cover/cover-a.png`) read best when shrunk, the waist-up stare-down lost its spark and the punch at the camera turned into a green blur. Made with `python3 tools/fighter_art.py cover art/source/final-demand/cover/cover-a.png --colours 44`, no dither (it only adds noise at this size). The build cuts the flash out and flares it on the menu's beat.

> Fighting game cover art, a tight close-up face-off: on the left, the man from the first reference image (red tie tied round his head as a headband, black-rimmed glasses, torn white shirt, glowing green spreadsheet tattoos, armoured bracers) seen in profile from the chest up, facing right, fist raised; on the right, the masked woman from the second reference image (grey armour, grey face mask, dark hair with red pens through the bun, a red sword hilt over her shoulder) in profile from the chest up, facing left, fist raised. Their two fists collide in the exact centre in a big bright white and yellow impact flash. Both heads large, filling the frame left and right, eyes locked. Hot orange rim light from the left, acid green rim light from the right, deep midnight blue background, plain and dark. Designed to read as a tiny 46 by 40 pixel game icon: two big bold simple shapes, very strong contrast, large heads and fists, no small details, no background objects. Early-1990s 16-bit arcade fighting game art, hand-painted airbrush illustration in the style of the reference images. No text, no lettering, no logos.

## Shared effects

`art/source/final-demand/fx/spark.png`, cut by `python3 tools/fighter_art.py fx spark <sheet> --names spark1,...,spark5 --size 52` into `src/fx-spark.png` in five FX colours (white, spark, gold, sparkHot, sparkRed). A block plays the same frames in the block blues.

> Ultra-wide 21:9 sprite sheet of a hit spark effect for an early-1990s 16-bit arcade fighting game, in the painted style of the reference image. Five figures in a single row ... five moments of one comic-book impact flash, the flash of a punch landing, growing and then breaking apart: a small brilliant white star with four sharp points; a larger jagged starburst with a white-hot core and spiky rays in pale yellow, gold and orange; the largest burst, a big spiky star of sharp triangular rays, white at the centre, yellow then orange then a thin deep red-orange rim at the tips; the burst breaking apart into sharp shards and sparks flying outward in a ring, the centre already hollow; a few small orange sparks scattered in a ring, fading. Only white, pale yellow, gold, orange and red-orange. Bold flat readable shapes, crisp clean hard edges, no soft glow halo, no motion blur, no smoke. Flat magenta background, no text.

## Stages (21:9)

| Id | Stage | Status |
|---|---|---|
| temple | The Ledger Temple (Excel Marlow): an ancient temple at night, stone columns carved with glowing green numerals, giant stone abacus beads, green braziers, ledger tablets, a moon through a broken roof | approved, in the game |
| vault | The Vault of Arrears (Audit): iron cages stuffed with unpaid bills, chains, a giant round vault door, red lamps, candles | approved, in the game |
| pit | The Shredding Pit (The Bailiff) | first painting put the shredders behind the fighters; being repainted with them off the fighting band |
| abyss | The Offshore Abyss (Shell): a sunken grotto under a tropical sea at night, the ruined pillars and vault doors of a drowned bank, chests of gold coins, giant clams with pearls, kelp, moonlight shafts, a few glowing jellyfish | approved (2026-11-11) |
| wastes | The Mining Wastes (Hodl): a frozen wasteland of abandoned mining rigs, server racks half buried in snow, cables, cooling fans, a cracked monolith of circuit boards, steam, an aurora like a price chart | approved (2026-11-11) |
| castle | Castle Nowhere (Lady Non-Dom): the great hall of a gothic castle floating in fog, stained-glass windows of faded flags, a banquet table, candelabras, suits of armour, a balcony with a full moon over clouds | approved (2026-11-11) |
| vat | The Vat (VAT) | painted (2026-11-14, built-in image tool) |
| core | The Digital Core (The Algorithm) | painted (2026-11-14, built-in image tool) |

The prompts used are the subject line from the table followed by the stage tail; the full text of each is in the Higgsfield job history.

## Bosses and their arenas, 2026-11-14

These four assets use the built-in `image_gen` tool. The user's autonomous improvement request authorizes this production pass; the earlier per-sheet approval workflow is not a gate for this pass. Prompts follow below. Full-resolution sources remain in the local art folder as before; the native indexed assets and grid manifests are tracked.

- Vat painting: `art/source/final-demand/stages/vat.png` -> `games/final-demand/src/stages/vat.png`.
- Core painting: `art/source/final-demand/stages/core.png` -> `games/final-demand/src/stages/core.png`.
- VAT grid: `art/source/final-demand/vat/pose-grid.png` -> `games/final-demand/src/fighters/vat.png` and `vat.frames.json`.
- Algorithm grid: `art/source/final-demand/algorithm/pose-grid-v2.png` -> `games/final-demand/src/fighters/algorithm.png` and `algorithm.frames.json`.

The grid manifests describe sixteen painted poses, their cell boundaries, and explicit aliases for equivalent combat states. The existing breathing-idle generator supplies eight idle frames. Missing states fail compilation; the converter does not silently use a stance. The bank encoder shares identical pixel payloads but preserves each state's separate anchor and hit/hurt boxes. These compact first boss animation sets still need dedicated low attacks, recovery and airborne poses in a later polish pass.

Compile with `python3 -I tools/fighter_art.py grid <id> <source>`, then `npm run build-final-demand`. Isolated Python uses the compatible system NumPy/SciPy pair. The palette, area downsampling, outline, anchors, and indexed output use the same asset compiler as the six playable fighters. This is build-time asset conversion; runtime animation stays integer and console-native.

### Vat arena prompt

> Use case: stylized-concept. Production background painting for an original retro fighting game FINAL DEMAND. Asset: THE VAT, a sinister industrial cathedral where unpaid balances are melted into glowing green sludge. A completely EMPTY side-view fighting arena, NO people, creatures, text, letters, UI, logos, watermarks. Landscape wide 2:1 composition. Final native image will be 480x240 pixels, so bold readable shapes and strong painterly forms, dark detailed 1990s digitized arcade realism. Camera perfectly level, broad continuous flat stone-and-steel fighting floor occupying bottom 22 percent, no obstacles on floor, main depth plane at the top of floor. Behind it, enormous cracked black iron cauldrons embedded in gothic industrial architecture, riveted pipes feeding vivid acid green liquid, green-glowing waterfalls confined to background. Heavy chains and account books fused into stone pillars. Central huge iron vat in middle distance, cavernous smoky vaulted roof, warm amber industrial lamps left, green light right. Floor very dark grey with narrow subtle green reflected highlights. Leave central lower arena clear for two large fighters. High material detail, dramatic value separation, restrained atmospheric smoke, luxurious dark fantasy fighting game environment. Paint whole background edge to edge, no border.

### Core arena prompt

> Use case: stylized-concept. Original production background for FINAL DEMAND retro fighting game. Asset: THE DIGITAL CORE, final boss arena of an ancient sentient accounting machine. Completely empty arena, NO people or humanoids, NO lettering, text, numbers, logos or UI. Wide landscape 2:1 composition intended for a 480x240 indexed pixel-art conversion. Detailed painterly dark fantasy with 1990s digitized arcade realism. Camera level and side-on. Continuous flat black obsidian fighting platform occupies bottom 22 percent, broad clear walking surface with thin jade circuit inlays. Lower middle is unobstructed so fighters read cleanly. Vast underground cathedral made of black server monoliths and green glass. Suspended in center background is a huge broken circular calculating engine, concentric bronze and jade rings surrounding a blazing white-green aperture, many tiny intricate geometric slits instead of text. Massive pillars and stacked faceted black machines flank the central aperture, descending data cables like roots. Emerald reflected illumination left, icy cyan light right. Strong depth into the machine, dark recessed walls, volumetric green light beams high above floor. Subtle floor reflections, rich blacks, metal edges, big readable dramatic composition. Premium final confrontation, ominous awe. Entire painting edge to edge, no border.

### VAT sprite prompt (transparent background)

> Use case: stylized-concept. Production sprite atlas for original fighting game FINAL DEMAND. A strict 4 column by 4 row uniform grid containing exactly SIXTEEN separate full-body illustrations of the SAME boss, VAT. Each cell has an identical invisible rectangular boundary and generous transparent padding so figures never touch adjacent cells. Actual transparent background, no floor, shadows, text, numbers, labels, cell borders or interface. Same camera and same scale in every cell. Character faces RIGHT in every standing pose: side-on combat view, the chest and face point to the right edge, NOT toward the viewer. Original character design: a massive grotesque emerald-green sludge ogre bursting out of a cracked black iron cauldron worn around his waist, two huge muscular viscous arms, small malevolent amber eyes and a dripping heavy jaw, rivets, iron rings, bronze rim, stocky green sludge legs and large feet below the vat, NO human clothes. Dramatic painted arcade realism, crisp contours, neutral studio lighting for later game relighting, high detail but readable broad shapes. All poses are bloodless. Consistency of cauldron, face, scale, anatomy across all sixteen cells is essential. Row 1 left to right: neutral fighting guard; walking with left foot forward; walking with right foot forward; deeply crouched with arms tucked. Row 2: standing guard both forearms raised protecting face; reeling from a hit upper body leaning backward; full-body flying backward from knockdown; collapsed on side with cauldron tilted, horizontal defeated pose. Row 3: drawing back right fist to wind up; fully extended long right-facing punch at chest height; front kick extended toward right with weight on back foot; explosive rising right uppercut with fist above head. Row 4: forward charge windup hunched with shoulder leading right; right arm fully extended casting a small green glob from palm; both hands reaching forward right to grab; towering victory pose both arms raised. This is a usable game sprite sheet, precise 4x4 grid and completely isolated poses are critical. Every figure including horizontal poses must fit wholly within its own cell. Show all limbs and feet, do not crop. Square canvas.

### Algorithm sprite prompt (transparent background)

> Use case: stylized-concept. Production sprite atlas for the original retro fighting game FINAL DEMAND. EXACTLY sixteen isolated full-body poses in a strict 4-column x 4-row uniform square grid. Transparent background, no shadows, floor, lettering, UI, labels, borders. All poses fully contained within their equal cells with at least 10 percent clear padding on every side. SAME CHARACTER in every cell, SAME SCALE, SAME camera, combat side view facing RIGHT. Character: THE ALGORITHM, a towering inhuman calculating god. Angular black obsidian and dark bronze armoured humanoid body, long ragged dark geometric tabard, broad faceted shoulder armour, segmented gauntlets, narrow waist, two legs and pointed armoured feet. A floating rectangular emerald glass head with luminous white geometric eyes and no mouth, fractured green crystalline crown. Bright emerald circuit channels run through chest and arms; central white-green diamond energy core at sternum. No cape, no weapon. A precise cold mathematical silhouette, regal and menacing, entirely distinct from an ordinary human fighter. High-quality painted 1990s digitized arcade realism, crisp silhouette, neutral lighting, restrained self-luminous green accents, material detail that reads when reduced to 140 pixels tall. Body and hands must always face right, NOT front-on (victory may turn front). Row 1: neutral guarded stance; stepping forward left foot; stepping forward right foot; deep crouched guarding stance. Row 2: both forearms protecting face; reeling backward after hit; falling backward airborne; lying collapsed horizontally on side with dimmed core. Row 3: pulling right fist back to wind up; long straight right punch fully extended at chest level; long straight front kick fully extended right; rising uppercut, right fist above head. Row 4: leaning forward with one shoulder leading for charge; right arm extended palm outward casting a small green geometric bolt; both hands reaching right to seize an opponent; triumph standing tall with both fists raised and core glowing. Keep limbs and effects INSIDE each cell, keep empty gaps between all sixteen poses. Complete visible body and feet in each pose. No duplicated poses. Clean actual alpha transparency.

The Algorithm's first grid touched a cell edge. The built-in edit tool received that grid as its reference with this corrective prompt:

> Edit target: the attached Algorithm sprite atlas. Preserve exactly the same character design, materials, colors, sixteen distinct poses, right-facing orientation, and exact 4-column by 4-row grid. Correct ONLY the layout: every figure must fit fully INSIDE its own equal-size grid cell, with generous empty transparent padding of at least 8% of the cell width/height on all four edges. In particular the collapsed figure in row 2 column 4 has its toes touching the image right edge, and the crowns near the top edge have too little margin. Shrink every pose within its cell consistently by about 15 percent, keeping all poses at consistent character scale, and center them safely inside the cell. Nothing may touch or cross any cell boundary. Maintain genuine transparent alpha background, do not add borders, shadows, labels, grids or text. Keep all limbs and crowns intact. This atlas will be automatically sliced at the exact quarter lines.


## Boss action supplements, 2026-11-14

The built-in image tool used each existing boss grid as character reference to paint fifteen additional poses plus one standing scale reference. Sources are `art/source/final-demand/vat/pose-grid-actions.png` and `art/source/final-demand/algorithm/pose-grid-actions.png`; their `extraSheets` entries in the tracked grid manifests describe the cell names and transparent cuts. They compile into the existing native indexed fighter atlases. The complete 31-pose sets now include low attacks, crouched defence, jumps, airborne attacks, get-up poses, a heavy windup and strike, an uppercut coil, a fall and a dizzy pose. Equivalent states still use explicit aliases.

VAT references `vat/pose-grid.png`; the Algorithm references `algorithm/pose-grid-v2.png`. Both requests used `transparent_background: true` and this exact shared prompt:

> Create a NEW supplemental animation sheet for the exact same original fighting-game character in the reference image. Preserve its identity, face, body proportions, costume, materials, colors and realistic painted arcade rendering. This is a 4-column by 4-row grid of exactly SIXTEEN separate full-body cutouts on a truly transparent background. No text, labels, grid lines, shadows, floor, scenery, auras or detached effects. Every character faces RIGHT in the same three-quarter side view as the reference. Use one consistent anatomical scale for ALL sixteen poses. The upper-left stance is the calibration reference: leave generous empty space around it. All poses, especially outstretched legs, must fit completely within their own equal square cell, with at least 10% transparent padding on every side. No touching cells, no clipping, no extra people, no extra limbs. Do not enlarge crouched poses to fill their cells: they are SHORTER than standing. Paint readable weight shifts and specific body mechanics.
>
> Order, left to right then top to bottom:
> ROW 1:
> 1 neutral standing combat guard, matching the first reference pose exactly;
> 2 LOW PUNCH: deep squat, torso lowered, one fist extended horizontally at an opponent's waist;
> 3 LOW KICK: crouched with one leg extended forward at shin height, rear foot planted, head at crouch height;
> 4 SWEEP: very low seated rotating stance, one long leg fully extended RIGHT almost along the floor, one hand supporting the body.
> ROW 2:
> 5 CROUCH BLOCK: deep kneel, both forearms shielding face, torso curled down;
> 6 CROUCHED HIT: deep squat recoiling backward after a body blow, arms opened;
> 7 GET UP FIRST: kneeling on one knee with one hand pressed on the ground, head lowered;
> 8 GET UP SECOND: rising into a half-standing guard, bent knees, weight leaning forward.
> ROW 3:
> 9 JUMP: airborne tuck, both feet drawn up beneath torso, no ground shadow;
> 10 AIR PUNCH: airborne compact legs, extended rightward fist, punching downward slightly;
> 11 AIR KICK: airborne diagonal flying kick to the RIGHT, leading leg out, rear leg bent and tucked;
> 12 HEAVY WINDUP: feet planted wide, both hands lifted back above head ready for an overhead slam.
> ROW 4:
> 13 HEAVY STRIKE: massive downward-forward punch, crouched follow-through, leading fist at a standing opponent's chest height, rear arm balancing;
> 14 UPPERCUT COIL: deep crouch, forward shoulder lowered, striking fist down by hip;
> 15 FALL: full body horizontal, knocked backward through the air, back arched, both legs loose, facing right;
> 16 DIZZY: standing hunched and unsteady, arms dangling, knees bent, head lowered.
>
> The sheet must work as production sprite source. Crisp opaque character edges with alpha only at the silhouette. No green-screen background. The supplied image is character reference only; output the sixteen NEW poses specified above.

VAT-specific suffix:

> Keep the cracked iron cauldron attached around the waist in every pose. Its sludge limbs bend and stretch but remain the same creature.

Algorithm-specific suffix:

> Keep the emerald faceted computing head, obsidian/bronze armor and green chest crystal in every pose. Keep the figure's tall slim muscular build.


## Painted Final Demand props, 2026-11-14

Generated with the built-in image tool. The first sheet is `art/source/final-demand/fx/finale-props.png`; the padded edit used by the game is `art/source/final-demand/fx/finale-props-v2.png`. Both have actual alpha transparency. The original cabinet touched a cell edge and the compiler rejected it; the edit preserves the designs with enough margin for independent extraction. Full-resolution paintings stay outside git. The native outputs are `games/final-demand/src/fx-finales.png` and `.json`, with six base-anchored props in fifteen existing FX colours.

Generation prompt:

> Production game-art asset sheet for FINAL DEMAND, an original dark fantasy tax-accounting fighting game. Exactly SIX isolated props in a precise 2-column by 3-row uniform grid. Portrait canvas. Truly transparent background. No people, body parts, floors, cast shadows, background, text, letters, numerals, logos, watermarks, cell lines or labels. Each whole prop centered completely within its cell with at least 12% clear padding on every side. Same straight-on orthographic game camera for all props; do not tilt into isometric view. Detailed painted 1990s digitized arcade realism: sculpted forms, strong material texture, crisp contours and highlights, readable silhouette. Restrained palette: black iron, warm grey steel, bronze and gold, cream parchment, crimson red, acid green, turquoise. These will be reduced to approximately 90 x 116 pixels and share a small colour palette, so use large legible masses and enough contrast to preserve detail.
>
> Cell order left-to-right then top-to-bottom:
> 1. A towering gothic FILE CABINET, squat black iron and bronze chassis, THREE distinct closed metal drawers stacked vertically, rivets, bevelled steel edges, carved ledger details. Each drawer has a large BLANK ivory rectangular nameplate centered horizontally. The middle nameplate is especially clean and wide for a later code-rendered word. Narrow plinth, complete cabinet visible from top to bottom, front view. No paper floating around it.
> 2. An enormous CRIMSON ASSESSMENT STAMP pressed against a tall cream legal file. Red lacquered wooden handle above a wide bronze-framed rectangular rubber stamp, thick red edges, worn polished metal, parchment file behind it. The large front face of the stamp is a BLANK clean ivory rectangle for a later word. The parchment below it has faint ruled lines, with a clear blank lower panel. Entire object isolated, front view.
> 3. A heavy industrial SEIZURE CLAMP locked around a wooden freight crate. Two massive black and yellow steel jaws at the sides with visible bolts and interlocking teeth, a closed black iron chain and hook reaching above the crate. Thick splintered brown crate planks, iron reinforcing bands. A large BLANK ivory inventory plate is centered on the front at about 60% of the complete object's height. Whole hook, jaws and feet visible, front view.
> 4. An OFFSHORE REGISTER: a partly open carved turquoise seashell framing an upright old cream parchment register. Black pearl and bronze details, two curling teal ornamental edges like waves. The paper is the central majority of the shape, with a large clean blank area in its lower half for two later words. No glow outside silhouette, no water or ground. Front view.
> 5. A ruined CRYPTO MINING TERMINAL, compact black metal display housing, jagged cracked green crystals at the upper corners, small bronze cooling fins, tiny bolts. The large rectangular display takes most of the object, near-black glass with very faint dark green horizontal grid lines, BLANK with no letters, numbers, symbols or data; code will animate a chart inside it. A few attached bronze coins along the bottom chassis, nothing detached. Whole terminal front-on.
> 6. A miniature gothic ESTATE VAULT, two closed ebony doors in an ornate gold and bronze frame, pointed arched top with a small three-point crown crest, fine carved tracery. A wide BLANK cream parchment deed is stretched across both doors at about 65% of the whole object's height, with red ribbons and a small wax seal near its lower edge. Large blank central area for two later words. Whole object front-on.
>
> Six different isolated game props only. Clean transparent separation between all six. No readable writing anywhere.

Edit prompt (the first sheet attached as reference):

> Edit this exact six-prop game sprite sheet. Preserve all six prop designs, painted material detail, straight-on camera and the exact two-column by three-row order. Correct the extraction layout only: remove EVERY bit of the brown, grey and green studio background and glow between and around the objects. The background must be genuine fully transparent alpha, not a painted color or checkerboard. Keep each physical prop fully opaque, with clean edges and no leftover background haze. Reduce each complete prop uniformly within its own equal cell by 15 percent, keeping it centered, so there is generous empty transparent padding on all four sides, including above the stamp handle and the hook. Every prop must be wholly inside its own cell. Do not trim the objects, do not alter blank label panels, do not add text, shadows, floors or extra details.

Compile:

```sh
python3 -I tools/fighter_art.py fxgrid finales art/source/final-demand/fx/finale-props-v2.png --names 0excel,1audit,2bailiff,3shell,4hodl,5nondom
node tools/build-final-demand.js
```

Each fighter bank receives only its own prop. The console draws the labels, terminal chart, particles and cinematic framing; source art contains no readable writing.


## Dedicated portraits and Non-Dom's low poses, 2026-11-14

Generated with the built-in image tool. Each portrait used its fighter's committed native stance as identity reference: the frame was extracted from `src/fighters/<id>.png` using `<id>.frames.json`, converted to RGBA and enlarged 4x with nearest-neighbour sampling into `art/source/final-demand/references/<id>-stance.png`. No original playable-fighter source paintings were available in this checkout. The eight new source paintings are `art/source/final-demand/portraits/<id>.png`; they compile to `games/final-demand/src/portraits.png` and `.json` through `portraits.source.json`. Every card is 40 x 48, sharing 127 colours plus transparency. The same cards are used on selection and the ladder's next-opponent panel.

The exact portrait prompt is its group's common block, then two newlines, `Subject: `, and the corresponding subject below.

Common block for Excel, Audit, Bailiff and Shell:

> Use case: stylized-concept. Asset type: production character-select portrait for FINAL DEMAND, an original dark fantasy tax-accounting fighting game. The attached native sprite is an identity and costume reference, not the output style. Paint a dedicated dramatic close-up portrait, head and upper shoulders, in richly textured early-1990s digitized arcade realism. Portrait aspect ratio 5:6. Face turned subtly toward the viewer's right, eyes aimed at the viewer; strong readable facial structure. Keep the entire head, hair and identifying accessories inside the image, with a small dark margin above. Head dominates the upper two-thirds and shoulders fill the bottom, for recognition after reduction to only 40 by 48 pixels. Restrained warm key light from upper left, cool edge on the right, deep charcoal-blue almost-black background, crisp opaque silhouette, no cast background scenery. Dark iron, muted bronze, skin and costume colours from the reference; selectively bright signature accent. Painted modelling with bold masses, not already pixelated, not anime, not glossy modern game-render plastic. No text, letters, numerals, border, UI, logo, watermark, or extra characters. Preserve the reference character's distinctive identity and costume.

Common block for Hodl, Non-Dom, VAT and the Algorithm:

> Use case: stylized-concept. Asset type: production character-select portrait for FINAL DEMAND, an original dark fantasy tax-accounting fighting game. The attached native sprite is an identity and costume reference, not the output style. Paint a dedicated dramatic close-up portrait, head and upper shoulders, in richly textured early-1990s digitized arcade realism. Portrait aspect ratio 5:6. Face turned subtly toward the viewer's right, eyes aimed at the viewer; strong readable facial structure. Keep the entire head, hair and identifying accessories inside the image, with a small dark margin above. Head dominates the upper two-thirds and shoulders fill the bottom, for recognition after reduction to only 40 by 48 pixels. Restrained warm key light from upper left, cool edge on the right, deep charcoal-blue almost-black background, crisp opaque silhouette, no cast background scenery. Painted modelling with bold masses, not already pixelated, not anime, not glossy modern game-render plastic. No text, letters, numerals, border, UI, logo, watermark, or extra characters. Preserve the reference character's distinctive identity and costume.

**excel**

> Excel Marlow: a muscular male ledger warrior with short black hair, a tied RED cloth headband with tails, strong angular face and focused slightly weathered expression, dark brows, clean-shaven jaw. An open torn sleeveless white business shirt at the shoulders reveals luminous green spreadsheet-like tattoo lines on his upper chest; do not render readable letters or numbers. Keep the headband red, shirt white, and skin human. An accountant hardened into a fighter, composed determination rather than a screaming expression. Do not add glasses, helmet, mask, weapon or beard.

**audit**

> Audit: a masked covert assessor with sharp dark eyes, dark hair pulled into a compact high knot tied with two small red ribbons, and charcoal-grey layered close-fitting metal armour. The LOWER HALF of the face is covered by a dark steel cloth-and-metal mask; the brow and eyes are visible. A small section of the red blade's hilt or sheath may sit behind one shoulder as in the reference. Calm penetrating gaze, disciplined posture, muted steel palette with restrained crimson details. Preserve the reference face and hair arrangement; no helmet, exposed mouth, or decorative horn.

**bailiff**

> The Bailiff: a massive bald male machine-enforcer, thick neck, scarred tan scalp, a dark steel respirator integrated over the mouth and jaw, one small amber cybernetic eye lens, broad weathered brow. Black and worn industrial yellow armour over the shoulders with diagonal hazard bands, steel bolts, a heavy chain over one shoulder. A stern human face above a mechanical lower jaw, brutally practical construction. Keep the rugged bald silhouette and industrial yellow, not a full robot helmet or skull mask.

**shell**

> Shell: an unmistakably NON-HUMAN hermit-crab sorcerer. Rust-red crustacean face with two short black-tipped eyestalks, small articulated mandibles, a scalloped armoured brow, no human nose or lips. Turquoise robe with muted gold trim at the shoulders, part of the large pale warm-grey spiral shell visible behind the upper left shoulder. A hint of one red pincer may border the bottom corner without hiding the face. Regal and cunning, with readable big crustacean features. Preserve the crab identity; never turn it into a human wearing crab armour.

**hodl**

> Hodl: a human male cyber-miner in a close black hood with vivid GREEN trim around his face, an opaque thin RED luminous visor across his eyes, tan lower face and composed grim expression. Black armoured suit with thin acid-green circuit seams and small red accents. A small blue crystalline pickaxe head may appear behind one shoulder at the edge, not across the face. The hood must remain black with green piping and the visor RED, matching the supplied sprite. Compact recognisable silhouette, no glowing face, no full robot helmet.

**nondom**

> Lady Non-Dom: an aristocratic female vampire countess, pale ivory skin, sculpted cheekbones, arched dark brows, deep burgundy lips and a cold intelligent gaze. SILVER-WHITE hair swept into an elaborate high bun with a long trailing lock at the back, as in the reference. A high black collar lined in deep crimson, tailored black leather shoulders, dark burgundy bodice and a small pale throat pendant. Her pale face and silver hair contrast the black and wine-red costume. Elegant adult dignity, no exposed fangs, no horns or crown, no change of hair colour.

**vat**

> VAT, the sludge sub-boss: a huge non-human olive-green tar creature with a heavy hunched neck, irregular bubbling wet shoulders, a thick melted lumpy face, two deep yellow-green glowing eyes and an uneven dark mouth. The irregular head is grown from coagulated sludge, with drips and raised bubbles, not a human wearing a mask. A glimpse of the cracked dark iron cauldron's bronze rim can frame the very bottom. Organic, grimy, heavy, with green highlights and shadowed folds. No pointed ears, horns, hair, human skin or cartoon smile.

**algorithm**

> The Algorithm, a towering obsidian-and-code god: a sharply faceted EMERALD CRYSTAL head, angular planes like a computational mask, one bright green horizontal eye slit and a crown-like cluster of irregular crystal shards integrated into the skull. No human skin or ordinary human face. Black obsidian and aged bronze angular shoulder armour, a luminous green crystal set into the upper chest at the very bottom edge. Stark geometric authority, restrained light emerging from facets; the silhouette must match the supplied crystalline-headed armoured figure, not a humanoid robot with a screen or a hood.

Non-Dom's action sheet used the extracted `nondom-stance.png`, `nondom-crouch.png` and `nondom-lowkick.png` as references. The first generation is `art/source/final-demand/nondom/low-grid.png`. The compiler correctly rejected its clipped standing bun. The padded edit, `low-grid-v2.png`, supplies the final crouch, crouch-block and forward low kick; its stance only calibrates the scale. `src/fighters/nondom-low.grid.json` declares the cells, and the `patch` compiler writes `nondom-low.png` and `nondom-low.frames.json` in the original fighter palette. `framePatches` in `nondom.js` applies those three replacements during bank compilation, leaving the base atlas, idle and all other poses untouched.

Exact action-sheet prompt:

> Use case: identity-preserve. Production action sprite source for Lady Non-Dom in FINAL DEMAND. Attached image 1 is her existing standing sprite, image 2 her existing crouch, image 3 the defective low kick; use these only for exact character identity and costume. The low kick currently points the leg BACKWARD and must be replaced with a clear FORWARD low kick. Paint a new precise TWO-COLUMN by TWO-ROW grid of FOUR separate full-body poses on genuine transparent alpha. Every figure faces SCREEN RIGHT. No text, floor, shadows, scenery, labels or cell lines. All four figures have the same anatomy and costume scale; the first standing pose provides the scale reference. Centre each figure fully inside its equal cell with at least 10 percent clear margin on every side. All heads, hands, cape and boots fully visible. Detailed painted 1990s digitized fighting-game realism with neutral even lighting, clear silhouette, no already-pixelated edges. Preserve pale ivory skin, silver-white hair in a high bun with trailing locks, high black collar with burgundy lining, fitted black leather sleeves and leggings, burgundy bodice, split coat and black boots. Cape folds behind her to the LEFT and must not obscure the forward boot or the gap between limbs. No weapons.
>
> Cell order left-to-right then top-to-bottom:
> 1 STANCE SCALE REFERENCE: her full standing guard as in reference 1, turned right, knees slightly bent, fists raised, one boot ahead. This is the ONLY upright pose.
> 2 CROUCH: a genuinely LOW defensive squat facing right, hips sunk near rear heel, rear knee folded deeply, front boot planted ahead, torso upright but lowered, both hands in compact guard. Her head should be around 60 percent of the standing head height above the floor. No long runner's lunge and no hand on the floor.
> 3 CROUCH BLOCK: the SAME low squat, both forearms raised together to shield face and chest, elbows bent; both feet planted. Head stays at the same low height as cell 2. No upright stance.
> 4 LOW KICK: from that low squat, weight sits over the rear LEFT supporting boot and bent rear knee; the FRONT RIGHT leg extends almost horizontally toward SCREEN RIGHT, boot sole striking an opponent's SHIN, clearly above the floor but far below hip height. The extended boot must be the RIGHTMOST part of the figure, ahead of both hands, face, knee and cape. Lead leg straight, rear leg bent and supporting; the boot tip is roughly 20 percent of standing body height above the floor. Torso stays low and hands guard the face. Unmistakably a low forward kick, NOT a sliding lunge, not kneeling, and not a backward split.
>
> One character, four readable consistent full-body action poses. The crouches and kick remain visibly shorter than the stance within equal cells. The final sprite will use the existing 48-colour palette at a 128-pixel standing scale. Preserve transparency between the limbs and around each figure.

Exact padding edit (the first sheet attached):

> Edit this exact four-pose transparent sprite sheet. Preserve Lady Non-Dom's character identity, costume, anatomy, painted style, poses, right-facing direction, and exact two-column by two-row cell order. Correct ONLY the extraction layout: uniformly reduce all four complete figures to 80 percent of their current size within their own equal cells, retaining their relative standing/crouching heights, and center each figure in its cell. Complete the tiny clipped top of the standing figure's silver bun. Leave at least 10 percent genuinely transparent empty margin on every side of each cell, especially above the stance and beside the extended low-kick boot. Keep the low kick's boot pointing to SCREEN RIGHT and preserve the low squat. Clean away stray coloured edge haze outside the silhouettes. Background must remain fully transparent alpha; no floor, shadows, text, lines or added props.

Compile:

```sh
python3 -I tools/fighter_art.py portraits
python3 -I tools/fighter_art.py patch nondom nondom-low art/source/final-demand/nondom/low-grid-v2.png
node tools/build-final-demand.js
```


## Last Return campaign paintings, 2026-11-14

Fourteen original panels were generated with the built-in image generation tool using the dedicated character portraits as identity references: two shared opening events, followed by the decisive act and aftermath for each of the six fighters. Exact unabridged prompts, references and the Audit office correction are in [scenes/PROMPTS.json](scenes/PROMPTS.json). Source paintings are in `art/source/final-demand/scenes/` (ignored); Audit's selected office painting is `ending-audit-1-v2.png`. The first version placed the exterior in the wrong city, so only that background was replaced.

`games/final-demand/src/scenes.source.json` selects and crops the paintings. Compile with `python3 -I tools/fighter_art.py scenes`, then `npm run build-final-demand`. Each native image is 320 x 144 in its own 128-colour palette, without dither; no semantic painting is performed by the converter. Native panels are committed under `src/scenes`, with generated per-scene banks under `banks`.


## Boss motion and special poses, 2026-11-14

Built-in `image_gen.imagegen` reference edits produced both six-pose walk cycles, paired lift/toss poses and five Algorithm casting/teleport/dizzy poses. Exact prompts, references and both revision passes are recorded in [boss-motion-prompts.json](boss-motion-prompts.json). The selected ignored sources are `vat/motion-grid-v2.png`, `algorithm/motion-grid-v2.png` and `algorithm/special-grid-v2.png`. Native patches keep each base fighter's exact palette; no original atlas is requantized. Grid cuts follow transparent gutters so the long strides and raised toss arms remain whole.

```sh
python3 -I tools/fighter_art.py patch vat vat-motion art/source/final-demand/vat/motion-grid-v2.png
python3 -I tools/fighter_art.py patch algorithm algorithm-motion art/source/final-demand/algorithm/motion-grid-v2.png
python3 -I tools/fighter_art.py patch algorithm algorithm-special art/source/final-demand/algorithm/special-grid-v2.png
node tools/build-final-demand.js
```

## VAT attack silhouettes, 2026-11-14

The built-in image tool generated a supplemental six-cell transparent sheet using VAT's base and action grids as identity references. The first cell calibrates scale; the other five supply a shoulder rush, cupped-hand projectile preparation, open-palm release, raised-knee kick preparation and turning kick. The exact prompt and references are in [boss-strikes-prompts.json](boss-strikes-prompts.json). The selected local source is `vat/strikes-grid-v1.png`; native files are `games/final-demand/src/fighters/vat-strikes.*`. The patch retains VAT's original palette, with cuts following the transparent gaps around the extended arm and foot.

```sh
python3 -I tools/fighter_art.py patch vat vat-strikes art/source/final-demand/vat/strikes-grid-v1.png
node tools/build-final-demand.js
```

## Boss projectiles and ground release, 2026-11-14

Built-in image generation produced an eight-frame sludge sheet and a sixteen-frame Algorithm sheet with separate data-bolt and low-wave flight/impact sequences. The VAT first pass contained a partially opaque white background; a reference edit removed it, preserving the sprites. A two-pose Algorithm sheet supplies a standing scale reference and a new palm-to-floor CELL STORM release. Exact prompts, references and the background correction are in [boss-projectiles-prompts.json](boss-projectiles-prompts.json).

Selected local sources are `vat/projectiles-grid-v2.png`, `algorithm/projectiles-grid-v1.png` and `algorithm/ground-grid-v1.png`. All originals remain local; their converted indexed atlases and metadata are tracked. The converter keeps each boss's existing palette, preserves burst growth with a shared scale, and adds the same one-pixel ink edge used for native fighter silhouettes to the flying sprites. No existing body atlas is requantized.

```sh
python3 -I tools/fighter_art.py projectiles vat art/source/final-demand/vat/projectiles-grid-v2.png
python3 -I tools/fighter_art.py projectiles algorithm art/source/final-demand/algorithm/projectiles-grid-v1.png
python3 -I tools/fighter_art.py patch algorithm algorithm-ground art/source/final-demand/algorithm/ground-grid-v1.png
node tools/build-final-demand.js
```

## Algorithm normal attacks, 2026-11-14

The built-in image tool generated a four-cell supplemental sheet: a standing scale reference, rear-hand cross, raised-knee kick preparation and turning heel kick. The first kick resembled the existing front kick. A reference edit rotated its torso and led with the heel; a second edit bent the supporting knees so the kicking poses stayed near the established standing height. Exact prompts, references and generated paths for all three passes are in [algorithm-strikes-prompts.json](algorithm-strikes-prompts.json).

The selected local source is `algorithm/strikes-grid-v3.png`. Its native patch is `games/final-demand/src/fighters/algorithm-strikes.*`, in the unchanged Algorithm palette. Explicit grid cuts follow the transparent gutters; the first standing cell calibrates scale and is not used to replace the idle. The three native poses are 148, 154 and 150 pixels high. Their longer fist/heel reach is balanced in the move tables with longer startup and recovery.

```sh
python3 -I tools/fighter_art.py patch algorithm algorithm-strikes art/source/final-demand/algorithm/strikes-grid-v3.png
node tools/build-final-demand.js
```

## Excel and Audit victories, 2026-11-14

Two supplemental sheets replace the shared folded-arm celebration with gestures tied to the fighters' stories. Excel reads a completed green ledger, then closes it against his ribs and lifts a fist. Audit examines her red pen, then raises it beside her mask in a deliberate salute. The built-in image tool used each fighter's extracted native stance as the costume and scale reference, and the dedicated portrait for facial detail. Exact prompts, references, generated paths and selected sources are in [victory-prompts.json](victory-prompts.json).

Each sheet contains a standing calibration and two victory poses, in one row. Sources are `excel/victory-grid-v1.png` and `audit/victory-grid-v1.png`; native patches are `games/final-demand/src/fighters/excel-victory.*` and `audit-victory.*`. Audit's first cut follows the genuine transparent gutter at x=667 because her calibration boot extends past the equal-width cell boundary. No source pixels were changed. The compiler retains each original palette and replaces only `win1` and `win2`; the first stance is not installed. Native heights are 132/133 pixels for Excel and 130/131 for Audit. The banks grow by 1,130 and 285 bytes, leaving the largest fight estimates unchanged.

```sh
python3 -I tools/fighter_art.py patch excel excel-victory art/source/final-demand/excel/victory-grid-v1.png
python3 -I tools/fighter_art.py patch audit audit-victory art/source/final-demand/audit/victory-grid-v1.png
node tools/build-final-demand.js
```

## VAT rear-arm cross, 2026-11-14

The built-in image tool generated a two-cell transparent sheet from VAT's original base/action grids. A neutral stance calibrates the 140-pixel scale; the second figure rotates the rear shoulder, hips and cauldron into a straight punch, with the other fist pulled back beside the head. This replaces the jab alias for `cross`. The selected local source is `vat/cross-grid-v1.png`, and the complete prompt and reference paths are in [vat-cross-prompts.json](vat-cross-prompts.json).

The native `vat-cross` patch is 169 x 139 pixels in VAT's unchanged palette. The first cut follows the transparent gutter at x=775; source pixels are unedited. Its forward hit extent is 110 pixels versus the jab's 88, so the move uses eight startup, five active and eighteen recovery ticks, keeping its existing 55 damage. The patch adds 13,568 encoded bytes, leaving the maximum fight estimate at 1,044,542 of 1,048,576 bytes.

```sh
python3 -I tools/fighter_art.py patch vat vat-cross art/source/final-demand/vat/cross-grid-v1.png
node tools/build-final-demand.js
```

## Boss victories, 2026-11-14

The built-in image tool generated two transparent three-cell sheets, each using the extracted native stance for costume and scale and the painted portrait for surface detail. VAT grips its cracked vessel, then extends an open palm for more; the Algorithm joins its hands below its core, then holds both palms level like scales. Exact prompts, references, generated paths and selected sources are in [boss-victory-prompts.json](boss-victory-prompts.json).

Selected local sources are `vat/victory-grid-v1.png` and `algorithm/victory-grid-v1.png`. Both fit equal-width cells without source edits. Their standing calibration cells are not installed. The native `vat-victory` and `algorithm-victory` patches replace only `win1` and `win2` in the original palettes. VAT's poses are 130/142 pixels high; the Algorithm's are 148/149. The banks grow by 8,349 and 5,121 encoded bytes. With the six-bit codec, the largest fight estimate is 870,190 of 1,048,576 bytes.

```sh
python3 -I tools/fighter_art.py patch vat vat-victory art/source/final-demand/vat/victory-grid-v1.png
python3 -I tools/fighter_art.py patch algorithm algorithm-victory art/source/final-demand/algorithm/victory-grid-v1.png
node tools/build-final-demand.js
```

## Break the Seal, 2026-11-14

The built-in image tool generated a transparent row of four painted prop states: three sealed case-file bundles, two, one, then loose papers and broken wax on the same iron tray. Each cell keeps the tray's scale and baseline, so opening a file visibly reduces the stack. The local source is `bonus/sealed-files-v1.png`; the full prompt and generated path are recorded in [seal-prompts.json](seal-prompts.json).

The native sheet uses one shared scale and a dedicated 48-colour palette to preserve the leather, paper and crimson seals. Frames are 96 pixels wide and 89/67/48/45 pixels high. The 20,532-byte encoded prop bank borrows the unused opponent palette during the challenge, separate from fight art. The largest bonus scene estimate is 531,428 bytes; fight estimates are unchanged.

```sh
python3 -I tools/fighter_art.py fxgrid seals art/source/final-demand/bonus/sealed-files-v1.png --names 0sealed,1opened,2opened,3opened --columns 4 --rows 1 --size 94 --width 96 --shared-scale --palette-colours 48
node tools/build-final-demand.js
```

## Boss body-hit and stun reactions, 2026-11-14

Built-in `image_gen.imagegen` supplied new body-hit poses for both bosses and a second dizzy pose for VAT, using each native stance and painted portrait as references. Exact prompts, references, generated paths and compile commands are in [boss-reaction-prompts.json](boss-reaction-prompts.json).

Selected local sources are `vat/reaction-grid-v1.png` and `algorithm/reaction-grid-v1.png`. The three-cell VAT sheet shows stance, folded body recoil and a vulnerable hand-to-head sway; the two-cell Algorithm sheet shows stance and a recoil below its chest core. The standing cells calibrate scale and are not installed. Native `vat-reactions` and `algorithm-reactions` patches keep the original palettes and replace only `hitbody` and VAT's `dizzy2`. VAT's frames are 106 x 122 and 111 x 131; the Algorithm's is 92 x 128.

The lowered heads initially shortened the automatic hurtboxes enough to lose some uppercut follow-ups. Explicit `hurtboxFrom` rules retain the previous `hithigh` targets for body recoils and VAT's previous `stance` target for `dizzy2`. All existing boss hurtboxes remain identical. The patches add 15,850 and 5,680 encoded bytes, bringing the largest fight estimate to 886,040 of 1,048,576 bytes. VAT now has 45 authored poses and the Algorithm 47.

```sh
python3 -I tools/fighter_art.py patch vat vat-reactions art/source/final-demand/vat/reaction-grid-v1.png
python3 -I tools/fighter_art.py patch algorithm algorithm-reactions art/source/final-demand/algorithm/reaction-grid-v1.png
node tools/build-final-demand.js
```

## Arena Final Demands, 2026-11-14

Built-in `image_gen.imagegen` created two low machinery props using the native Shredding Pit and Vat arenas as material/perspective references. A lighting edit brightened the steel, hazard bars and liquid after the first source became too dark in the fifteen-colour FX palette. Both sources remain local; the selected painting is `fx/stage-demands-v2.png`. Full prompts, reference paths and generated originals are in [stage-demand-prompts.json](stage-demand-prompts.json).

The shredding hatch is 144 x 41 and the vat drain 144 x 44 in the native atlas. Each stage bank carries only its own prop, split into a rear surface and front rim with identical pixels. Their added working sets are 5,920 and 6,352 bytes. The selected source keeps actual alpha; no source pixels were edited outside the built-in tool.

```sh
python3 -I tools/fighter_art.py fxgrid stage-demands art/source/final-demand/fx/stage-demands-v2.png --names 0shred,1compound --columns 2 --rows 1 --size 48 --width 144
node tools/build-final-demand.js
```

## VAT captive poses, 2026-11-14

Built-in `image_gen.imagegen` painted a standing calibration cell, a seized recoil and a diagonal knees-up hoist from the native VAT stance and its recent reaction sheet. The original painting is retained as `vat/throw-grid-v1.png`; full instructions and reference paths are in [vat-throw-prompts.json](vat-throw-prompts.json). Grid cuts follow the actual transparent gutters without editing source pixels. Native poses are 118 x 139 and 154 x 121 in VAT's unchanged palette, adding 17,192 encoded bytes.

```sh
python3 -I tools/fighter_art.py patch vat vat-thrown art/source/final-demand/vat/throw-grid-v1.png
node tools/build-final-demand.js
```

## Algorithm captive poses, 2026-11-14

Built-in `image_gen.imagegen` painted a standing calibration cell, a seized recoil and a knees-up hoist using the native Algorithm stance and recent reaction sheet. The original is retained as `algorithm/throw-grid-v1.png`; full prompts and references are in [algorithm-throw-prompts.json](algorithm-throw-prompts.json). The first source fits equal-width cells without pixel edits. Native poses are 95 x 145 and 133 x 124 in the unchanged palette, adding 12,869 encoded bytes.

```sh
python3 -I tools/fighter_art.py patch algorithm algorithm-thrown art/source/final-demand/algorithm/throw-grid-v1.png
node tools/build-final-demand.js
```

## Boss uppercut recovery, 2026-11-14

Built-in `image_gen.imagegen` painted separate follow-through poses for both bosses, using each native stance and original action sheet. A standing calibration cell precedes each recovery pose. The fist returns toward the brow as the torso settles, making recovery distinct from the active punch. The original transparent paintings are retained as `vat/uppercut-grid-v1.png` and `algorithm/uppercut-grid-v1.png`; full prompts, references and generated originals are in [uppercut-prompts.json](uppercut-prompts.json).

Equal-width cells fit without editing source pixels. The native VAT pose is 118 x 143 and the Algorithm is 100 x 143, in their existing palettes. Their encoded banks grow by 9,288 and 6,495 bytes. Recovery retains the original uppercut hurtbox and timing; twelve in-arena captures show all three attack phases in both facings.

```sh
python3 -I tools/fighter_art.py patch vat vat-uppercut art/source/final-demand/vat/uppercut-grid-v1.png
python3 -I tools/fighter_art.py patch algorithm algorithm-uppercut art/source/final-demand/algorithm/uppercut-grid-v1.png
node tools/build-final-demand.js
```

## Boss airborne phases, 2026-11-14

Built-in `image_gen.imagegen` painted a controlled tuck and feet-down descent for each boss, with a standing scale reference in the first cell. The native stance and original action grid supplied character identity. Transparent sources are retained as `vat/airborne-grid-v1.png` and `algorithm/airborne-grid-v1.png`; full prompts, references, generated originals and source hashes are in [airborne-prompts.json](airborne-prompts.json).

Equal-width cells fit without source edits. VAT's native poses are 87 x 111 and 97 x 137; the Algorithm's are 72 x 108 and 83 x 140. Each uses its unchanged 48-colour palette. The tuck anchors lift the compact silhouettes by 26 and 32 pixels respectively, keeping their heads level with the extended descent poses. Their banks gain 13,288 and 10,105 encoded bytes, bringing the largest fight art estimate to 932,160 of 1,048,576 bytes.

Both bosses select `jumpAnim: "bound"`: takeoff for five ticks, tuck for fifteen, then descent held until landing. Forward, backward and vertical jumps share this order. The six playable fighters retain their existing flips. Boss hurtboxes follow the new airborne silhouettes; jump velocities, gravity, attack frames and knockdown paintings are unchanged. Twelve movement checks produce 32 native arena captures, including all three boss phases in both facings.

```sh
python3 -I tools/fighter_art.py patch vat vat-airborne art/source/final-demand/vat/airborne-grid-v1.png
python3 -I tools/fighter_art.py patch algorithm algorithm-airborne art/source/final-demand/algorithm/airborne-grid-v1.png
node tools/build-final-demand.js
```


## Upper arena extensions, 2026-11-14

Built-in `image_gen.imagegen` extended each native arena upward for jump framing. The requested composition places the unchanged 480 x 240 reference below a 64-pixel upper band. Only the new band is extracted, fitted to 480 x 64 and quantized to the existing arena palette; the original native stage pixels are never replaced. Full prompts, source paths, hashes and selected versions are in [ceiling-prompts.json](ceiling-prompts.json). Sources use `stages/<id>-ceiling-v1.png`, with `v2` selected for Mining Wastes and Offshore Abyss after a join refinement.

The native `games/final-demand/src/stages/<id>-ceiling.png` files add 30,720 decoded bytes per stage. Ground-level pictures, palettes and arena-finisher props remain identical. The largest fight art estimate is 962,880 of 1,048,576 bytes.

```sh
python3 -I tools/fighter_art.py stage-ceiling temple art/source/final-demand/stages/temple-ceiling-v1.png
# Repeat for the selected source of each arena in ceiling-prompts.json.
node tools/build-final-demand.js
```


## Remaining playable victory pairs, 2026-11-14

Built-in `image_gen.imagegen` created three-cell transparent sheets for the Bailiff, Shell, Hodl and Non-Dom. Native stances and painted portraits supplied identity references; the first cell calibrates the two victory poses to the existing 128-pixel body scale. A warrant, reclaimed contract, lowered mining pick and silver castle key connect each gesture to its campaign resolution. Props remain below the head, avoiding the smaller bodies produced by the older raised-prop poses. Non-Dom's second pass corrects a hand swap so the same hand studies and raises the key.

Full prompts, reference paths, generated originals, selected source hashes and native frame dimensions are in [roster-victory-prompts.json](roster-victory-prompts.json). Original source files remain local, including Non-Dom's first pass. The four indexed patches and generated fighter banks are committed. Only `win1` and `win2` change; every other pose, combat hitbox, palette, finisher prop and gameplay table remains identical.

```sh
python3 -I tools/fighter_art.py patch bailiff bailiff-victory art/source/final-demand/bailiff/victory-grid-v1.png
python3 -I tools/fighter_art.py patch shell shell-victory art/source/final-demand/shell/victory-grid-v1.png
python3 -I tools/fighter_art.py patch hodl hodl-victory art/source/final-demand/hodl/victory-grid-v1.png
python3 -I tools/fighter_art.py patch nondom nondom-victory art/source/final-demand/nondom/victory-grid-v2.png
node tools/build-final-demand.js
```


## Boss compression, 2026-11-14

The built-in image generation tool created three-cell transparent sheets for VAT and the Algorithm: standing calibration, halfway crouch entry, and deep planted squat for takeoff and landing. Existing airborne sheets supplied identity references. Native patch conversion preserves the original palettes and floor anchors; the compiler retains the previous crouch hurtboxes. Exact prompts, reference paths, outputs and rebuild commands are in `boss-compression-prompts.json`; selected sources are `vat/compression-grid-v1.png` and `algorithm/compression-grid-v1.png`.


### Excel rear-hand cross, 15 November 2026

Built-in `image_gen.imagegen` produced `excel/cross-grid-v1.png` from the established introduction painting. Exactly two transparent full-body figures keep a neutral calibration stance beside a rotated rear-hand cross. The second figure turns the shoulder and torn white shirt into the punch while the lead fist guards the jaw. Full prompt, reference role, source and selected output are in `excel-cross-prompts.json`. The patch uses the unchanged native palette at 128-pixel standing scale. Its added reach is reflected in the real hitbox and balanced by longer startup/recovery.


### Audit somersault, 15 November 2026

Built-in `image_gen.imagegen` used Audit's established introduction painting as an identity reference for a new transparent three-cell sheet: a standing calibration, tightly tucked clockwise quarter-turn, and the same body half a turn farther around. No runtime rotation or replacement palette is used. The complete prompt, reference role, selected source and native rebuild commands are in `audit-somersault-prompts.json`; the selected source is `audit/somersault-grid-v1.png`.


### The Bailiff's heavy bound, 15 November 2026

Built-in `image_gen.imagegen` uses `bailiff/intro-grid-v2.png` as the identity reference for three transparent cells: standing scale calibration, a compact knee tuck and a feet-down descent. The torso stays upright, the yellow clamp folds close to the chest, and the steel fist guards the jaw. Both airborne figures retain the same anatomy, chains, hazard armour and standing scale. Source, exact prompt and native compilation commands are in `bailiff-bound-prompts.json`; selected source: `bailiff/bound-grid-v1.png`.
