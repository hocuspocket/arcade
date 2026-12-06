# The cartridges in C

Seven cartridges are in C under `firmware/cartridges/`, one per slot: Red
Tape, Paper Storm, Mileage Allowance, Tax Patrol, Ledger-on-Sea, Shoebox and
Goal Seek (slot 05 until 2026-11-29, archived, and back as slot 07 on
2026-12-03, when the menu's limit of six went). The
five before Tax Patrol run on the ES3N28P; Tax Patrol (2026-11-27) builds for
both boards and is held to the emulator on the laptop, not yet run on a board. Each is its `games/<id>/game.js` translated line
by line against `firmware/console/console.h` and `snd.h`: the same functions
under the same names in the same order, so the two files read side by side.
This page records, per cartridge, what the C is held to and how to run the
check, the JavaScript quirks the C keeps on purpose, what was left out, the
memory it takes, and the decisions that wait for the owner's eye and ear.
Open items for all of them are at the end. Written 2026-10-02 from the port
reports; the numbers measured on the board are in `firmware/README.md`.

Since 2026-11-12 the web's slot 05 is Final Demand; since 2026-12-03 the firmware's is
too, compiled by jsc with its banks on the SD card (section 05 below). Goal Seek left the web then and
came back on 2026-12-03 as its eighth card, with its JavaScript, goldens and
host replay, all restored from the commit before it left: the C still matches
all three goldens and `host-replay-goal-seek` is in `npm test` again.

## How a port is checked

Each cartridge has a host harness in `firmware/cartridges/<id>/host/`, built
with the laptop's C compiler by its replay tool. The tool plays tapes
through the C and compares, tick by tick, a state hash (FNV-1a over the
cartridge's `digest` and the generator's state) and a frame hash. Every
tool skips with a note on a machine with no C compiler.

- Paper Storm, Mileage Allowance and Goal Seek were written against the
  console shim and have browser goldens in `tools/replays/`. The C is held
  to those, in state and in pixels on every tick. Past the goldens a
  headless runner, `tools/sim-<id>.js`, runs `game.js` under node with the
  real shim, and a wider battery holds the C to it. `npm test` runs the
  two golden checks that remain (Goal Seek's left with its JavaScript).
- Shoebox and Red Tape predate the shim and have no golden. The reference
  is the headless runner: `game.js` unchanged under node with a software
  canvas, `Math.random` replaced by the console's xorshift32 so both sides
  draw the same numbers, and timers on the tick. The C is held to it in
  state on every tick and in frames everywhere the console can draw what the
  browser does. These batteries take minutes and are their own scripts.

Rules every port follows, so they are not repeated below:

- C leaves the order in which a call's arguments are evaluated open, so two
  generator calls in one JavaScript argument list are taken into locals
  first, in the JavaScript's order.
- `con.snd.tick()` is not called by a C cartridge; the shell ticks the sound
  after each update. `api.setStatus`, `gfx.present`, the `game.key` dev
  keys and the manual's HTML are emulator chrome and have no C side.
- A cover draws with the launch palette under it and may load colours of
  its own; the shell then moves them into the card's own band of the
  palette. Mileage Allowance, Shoebox and Goal Seek set only the entries they
  draw with, and only when they differ; Paper Storm loads 0 to 239.

## 01 Red Tape

**Caught up on 2026-12-05.** The C was a translation of
`games/red-tape/game.js` as it stood on 2026-10-02, before the story. It now
has what the JavaScript gained since: two captioned panels before every
season and a season card, the celebration in place of the stats overlay (the
paper storm with its own generator, the FILED stamp with its seeded gaps,
the tally counting up, the grade), the last season's sign-out with the HMRC
letters going dark, the ending's two panels and THE END, the new title
card, and the two rule changes (the input buffers are cleared on every
change of mode; the shake and the popups die away outside play). It lives in
`tor_story.c`; the captions and their figures are `TOR_STORY` and
`TOR_ENDING`, written by `tools/build-red-tape.js` from the running game, as
is everything else in `assets.h` and `assets.c`. The panels are the level's
own backdrop with its people at 2x and the victory pose is the cheer sprite
at 3x: that is what the JavaScript draws until its paintings load, and what
it draws headless. The paintings came the same evening, on the SD card (below). The filed jingle is the chip fanfare the
JavaScript falls back to. Two palette families were added for the
celebration's dimming and its white flash, and the story's colours are in
every level's palette. The battery's bot reads the story (A at ticks 40 and
80 of a panel; the idle bot lets every panel run out) and the celebration
(Start at 240 and 330). Found on the way, in the headless canvas: a
rectangle wholly off the left edge filled the whole screen, because a
negative end reached a typed array's fill; the paper storm, bursting from
Tally while the camera is at the sign, drew one.

On the ES3N28P the same day. The first flash never drew a frame and said
nothing on the serial port: the paper storm, the ink flecks and the stamp's
canvas had put 23.6 KB more into internal RAM, where the board had 25 KB
free. They come from `con_alloc_big` now, as the enemies do, and
`npm run firmware` refuses a build whose static internal RAM passes 228 KB.
Then, on a test build with the D button filing the season (a temporary line,
not in the tree), it played four seasons through: each story screen, the
three celebrations with the storm, the stamp and the tally (18/18, 24/24,
30/30), the sign-out ending in NO FURTHER ACTION and the ALL RETURNS FILED
stamp. It holds 60 ticks a second throughout. Play draws 50 to 60 frames; the
celebrations drop to about 20 while the paper storm is up, because the whole
screen changes every frame and a full push to the LCD takes 31 ms.
A few frames take about 135 ms to draw: at the launch, and as a run or a
level starts, when the level's layers are built. The pad on this board reads seven buttons
held through its expander (`held 3f8` in the board's log), so the test
builds left the expander out and the serial pad drove them.

The paintings, on the SD card. `tools/red-tape-card.js` (run by
`npm run firmware`) writes every panel `games/red-tape/story.js` lists, and
the victory pose, to `firmware/sdcard/hocus/red-tape/story/` as `<key>.tp`:
a ten-byte header, the colours, one byte a pixel; 628 KB for the eleven,
which `python3 tools/sd-sync.py` puts on the card. A panel is read into big
memory the first time it shows (21 ms, once) and pans as the JavaScript's
does. Its 40 colours borrow the top entries of the level's palette that the
story screen's own six colours do not use, for that screen only; the pose
over the celebration takes the level's nearest colours, since the play
scene is still behind it. A card without the files draws the stand-ins, and
so does the host build, which has no card: the replay holds the stand-ins on
every tick as before. On the board both panels of the first season and the
pose were checked by eye from the frame dumps, at 60 frames a second on the
story screen.

The draw budget, the same night. Timed on the board, section by section, a
play frame's background was most of its draw: the far layer 1.9 ms, the mid
layer 3.2, the front layer 3.1, the glows up to 1.8 and the floor up to 2.0.
The mid and front layers are mostly see-through, and `con_blit` read every
byte of them from PSRAM to find that out. `buildLayers` now lists each row's
opaque runs once (`spansBuild`, nothing writes a layer after it), and
`drawLayer` copies only those: the mid layer takes 1.0 to 1.9 ms and the
front 0.6 to 1.9. Over the same four seasons played through, the median of
each second's worst draw went from 11.7 ms to 7.4, and the seconds at 58
frames or more from 44 of 105 to 74 of 104. The output is the same, pixel
for pixel: the ten tapes hold on every tick. The far layer (opaque, a PSRAM
copy), the glows and the floor are what is left.

Then two more. The glows are sorted by their left edge, so a frame finds the
first that can reach the screen and stops past its right edge (the office's
worst second 1.7 ms to 1.3). And the firmware is now built at -O2, as the
laptop builds that hold the games to their goldens always were; ESP-IDF's
default had been -Og, for debugging. On the same four seasons, the median of
each second's worst draw fell from 7.8 ms to 6.7 and the 75th percentile from
14.6 to 10.9; the glows and the floor gained most, by about a quarter. A
32-bit-at-a-time tint was tried and dropped: on the board it doubled the floor's
time. What -O2 cannot help is the push. On the rooftop the snow changes all
15 strips every frame, as does any camera pan in any season, and 320 by 240
at 16 bits over SPI at 40 MHz takes 31 ms, so those frames run at 26 to 32
while the ticks hold at 60. With the push moved to core 0 the same night (see
the firmware README), those frames are no longer the draw plus the push but
the longer of the two. On the same four seasons, the celebrations went from
22 to 25 frames a second to 29 to 33, the rooftop from 26 to 28 to 29 to 30,
and the seconds at 58 or more from 23 of 61 to 29 of 62.

In slot 01 and running on the board, with the title, the key art, the High
Street's three layers, the calendar and the agents. Like Shoebox it has no
golden, so `tools/host-replay-red-tape.js` runs `games/red-tape/game.js`
headless (`tools/sim-red-tape.js` and its software canvas,
`tools/sim-red-tape-canvas.js`) and the C in lockstep, comparing every
slot of a wide digest (every field of every entity, doubles bit for bit) on
every tick and every pixel outside the alpha effects. Ten tapes, 112,900
ticks: the attract screen, each of the four levels played by a bot (the
roof to the end, 30,000 ticks), the boss, a game over, Start mashed, the
season cards and the win. State matches on every tick of all ten, and so
does every pixel the JavaScript drew without alpha; the pixels under an
alpha effect are counted per effect with the share that differs. The run
takes about fifteen minutes, so it is its own script
(`npm run host-replay-red-tape`) and not in `npm test`.

Kept on purpose, because the JavaScript does it: `Math.random` is drawn by
the hit sounds and by `draw()` while the screen shakes, not only by the
rules; the backgrounds' own generator multiplies past 2^53 as a double
before it is cut to 32 bits; `Math.round`, `Math.hypot` and `Math.sin` are
the engine's algorithms (the C library's sine differs in the last bit on
about 4 per cent of the inputs the game uses, so fdlibm's is ported); the
canvas is never cleared, so a shake leaves stale strips at the edges.

Left out, with no C side: the hit box overlay (H), the browser's "tap for
music" line, the status panel. The cartridge saves nothing, as in the
JavaScript.

On the ES3N28P its update is under 1 ms a tick, so the doubles cost little,
and its draw is 11 to 12 ms a frame against the 8 ms budget (see Open
items). Static RAM about 31 KB; `con_alloc_big` 686,976 bytes for the three
layers and the glow spans.

For the owner's eye and ear:

1. **The alpha effects** (neon halos, shadows, tints, the title's wash) are
   remap tables: each pixel under the effect goes to the palette entry
   nearest the blend. The asset tool fills each level's spare palette
   entries with the blends that level shows most, so most are exact; the
   replay prints, per effect, how many pixels differ and by how much.
2. **Glows on the front layer** over clear pixels are tinted onto what is
   behind before the layer is drawn.
3. **The title**: the street in level 1's palette, darkened through a
   second palette for the 72 per cent wash, the card drawn in that palette;
   the fade in washes the whole palette, which is exact.
4. **The hit sounds** are chip sequences in place of the samples, taking
   their variation from the same two random draws the samples took.
5. **Music** passes the JavaScript's track keys to the stream channel,
   which plays them from the SD card: `attract` on the title, `stage1` to
   `stage3` on the levels. `stage4` and `boss` have no file, so a level
   that names them keeps the last track that has one, as the JavaScript
   does once its `<audio>` fails to load. Where the browser crossfades two
   tracks over 500 ms, the console has one stream: the old track fades out
   over the 500 ms `Bgm_play` asks for, then the new one fades in.
6. **The blurb** wraps to seven lines and the menu shows four.

## 02 Paper Storm

**The console plays the jsc build since 6 December 2026.** The firmware's
slot 02 is now `firmware/cartridges/paper-storm-jsc`, written by jsc from
today's `game.js` (`tools/jsc/carts/paper-storm.json`) and held to the
browser goldens, `evaders-stage`, `evaders-boss` and four boss quarters by
`tools/host-replay-paper-storm-jsc.js`. Its four quarter backdrops are on
the SD card (`hocus/paper-storm/banks/0..3.b32`, put there by
`npm run sd-sync`). On the ES3N28P all four slots' frames were checked: draw
about 5 ms, 43 to 49 fps in play, 75 ms once at launch while the first
quarter's bank is read. The hand port below is kept, frozen, for its
evaders-c check; it is no longer built into the firmware.

**Behind the JavaScript since 2026-11-14 (the hand port).** The cartridge is being reworked
on the web first (new backdrops, sprites, light and play; `docs/DESIGN.md`,
cartridge 02), and the C stays a translation of `games/paper-storm/game.js`
as it stood at commit `5fb6a9a`, so the console plays the game as it was.
Three things keep the two apart until the port pass:

- `tools/build-paper-storm.js` writes the emulator's files only. Its
  `--firmware` output refuses while `FIRMWARE_FROZEN` is set, so `assets.h`
  and `assets.c` stay the tables the C was written for.
- The golden the C was held to is kept as `tools/replays/evaders-c.golden.json`
  and `evaders-c.tape.json`. `npm run host-replay-evaders` (in `npm test`)
  plays those, so it still says whether the C or the console core under it
  moved. The JavaScript's own golden, `evaders-stage.*`, moves with the
  rework.
- `--sim` and `--wide` compare the C with today's JavaScript and have
  nothing to match; they say so and exit 0.

What the port pass will need is listed under "For the port pass" below.
What follows describes the port as it was checked against `5fb6a9a`.

**Held to.** The browser golden `evaders-stage`
(`?dev&start=stage&stage=1&replay=1`, 3600 ticks): state and pixels match on
all 3600, both rolls equal the golden's. `--wide` holds the C to
`tools/sim-paper-storm.js` over twelve setups and 322,000 ticks: all four
quarters through every mid and end boss in god mode, the CLEAR and WON
cards, then without god mode with Start pressed now and then, so clients
are lost, all three appeals spent, the game paused, sent back to the title
and started again. Every mode is visited.

    npm run host-replay-evaders                     the golden, part of npm test
    npm run host-replay-evaders -- --wide           the twelve setups, under two minutes
    node tools/host-replay-paper-storm.js --sim "dev&start=stage&stage=3&god=1" --ticks 20000 --tape seed:7

`--sim` runs one setup and names the first digest slot that differs.

**Surprising, and kept.**

- `hashBand`'s `(h * 0x2C1B3C6D) | 0`: the product passes 2^53, so
  JavaScript rounds the double before `| 0` keeps the low 32 bits. A plain
  32-bit multiply differs on 43,200 of 44,418 sampled (band, salt) pairs,
  which is a different city. `te_scroll.c` does the double's round to
  nearest even in 64-bit integers (`jsMul32`) and matches node on all of
  them.
- `paintSnow`: `paintRoof(5 - fx.div(d - 6312, BAND_H) >> 8)` parses as
  `(5 - fx.div(...)) >> 8`. Bands start at multiples of 48 and 6312 is not
  one, so `k` ran from -1 to -6 and never 0 to 5: the HMRC roof was
  always the plain one, and its sign, vents, mast and edges never drew, in
  the emulator or here. Fixed on both sides on 5 December 2026,
  `5 - (fx.div(...) >> 8)` in `tools/evaders-scenery/legacy.js` (which
  paints quarter 4's bank) and in `te_scroll.c`; the golden's tape ends
  before the roof, so it holds unchanged.
- `crowd()`: `[...][(k >> 16) % 6]` is negative for half the hashes;
  JavaScript reads `undefined` and the typed array stores 0, so those
  people get colour 0. Kept.
- Richmond's `windows(..., h + x, ...)` passes a double that can pass 2^32,
  which JavaScript's `^` wraps; the C wraps it the same way.
- `speck`'s two generator calls in one argument list are sequenced.
- On the title the generator carries over from the last launch (the shim
  never reseeds it, and neither does the C shell); no frame depends on it and
  `startGame` reseeds.
- The save is a copy until `save.write`, as in the shim; the C commits
  where the JavaScript writes.

**Left out.** The dev warp keys (N, B, E, Y, G, O). `drawDev` is ported,
but only the O key turns it on, so it never draws in C.

**Memory.** Static RAM 5,852 bytes (`te_world`, the closure as one struct,
is 5,816). `con_alloc_big` one 153,600 byte ring, 320 by 480, taken at the
first launch and zeroed at every launch. Assets 37.7 KB of const tables and
4.3 KB of pointer tables, in flash. Code about 104 KB on the laptop.

**On the device.** `game.js` silences channel 2 on every tick the beam is
off, so up to two commands a tick go into the sound ring of 64; that is
harmless while the mixer drains it every few milliseconds, as it does.

**For the port pass.** The rework changes what the C has to do, and this
list grows as it lands:

- Play round 1 (6 December 2026) changed `game.js` only: `PITY_LOW`, `PITY_FIRST`, the shot-level-1 drop rule in `dropFrom`, `CAPTURE_BONUS` and `CAPTURE_HEAL` in `captureEnemy`, the wingman's two shots in `fire`, the `stopT` hit stop in `update`, and the chain bar in `drawHUD`. See DESIGN.md, cartridge 02.
- Play round 2 (6 December 2026) also changed `game.js` and `src/stages.js` only (still unmirrored in the C). Opening events at `at: 16` and `110` and a crypto trio at `850` in Q1, one crypto fewer and later in Q2. `rageAttack()`, the `boss.rage`/`boss.rageT` fields and the `RAGE_WARN`, `NOBOMB_BONUS`, `BK_ZEP`, `BK_HELI`, `BK_PHX2`, `BK_JET` constants add the enraged phase; the boss is told apart by its index in `bosses`, so a reorder of `src/bosses.js` breaks it (the jsc port should compare the key or add an `enrage` field). `S.bossBomb` counts D blasts and C freezes while a boss is alive (kept across the Phoenix re-form), `S.nbT` times the banner. All integer: no division by a non power of two, only `%`, shifts and a small while loop. Port notes: nothing here uses a string compare, a float or a new browser call, so it compiles the same way as the rest; `tools/bot-paper-storm.js` is a node tool and need not port.
- Play round 3 (6 December 2026) is the jsc port: `tools/jsc/carts/paper-storm.json` compiles `game.js` to `firmware/cartridges/paper-storm-jsc/` (paper_storm.c 258 KB, assets.c 305 KB, banks.c 2 KB). The hand C in `firmware/cartridges/paper-storm` stays frozen, with its evaders-c check, until the firmware slot is switched after an ESP-IDF build. The four stage backdrops (1.3 MB) are not in the C: `card` makes `PAPER_STORM_BANKS` four images on the SD card (`firmware/sdcard/hocus/paper-storm/banks/0..3.b32`, written by `npm run jsc`, ignored by git, put on the card with `tools/sd-sync.py`). `game.js` changes for jsc, all behaviour preserving (goldens unmoved): ground and boss frame lists as static-key arrays (`GROUND_FR`, `BOSS_FR`, `BOSS_NF`) instead of `SPR[GROUNDS[k].spr]`; `oldest(pool)` split in `oldestPop`/`oldestBoom`; `loadBossBand` reads `A.art.lens` (new, from the build) instead of `.length`; the menu cover blits `A.sprites` directly; `loadBank` reads `BANKS[BANK_KEY[n]]` with string keys, and `build-paper-storm.js` now writes `PAPER_STORM_BANKS` as `{}` rather than `[]` so jsc can treat it as a dictionary on the card. `capacity` gives `COVER_SRC` 32. Held by `node tools/host-replay-paper-storm-jsc.js` (add `check=1` for the int32 overflow stop): the C must match `games/paper-storm/golden.json`, `tools/replays/evaders-stage.*` and four boss quarters (each quarter started 900 px before its end boss in god mode with a fixed wandering tape, hashes taken from the JavaScript at run time) on state and pixels every sampled tick. Nothing jsc lacked; no change to `tools/jsc`.
- Play round 4 (6 December 2026): the jsc output is regenerated for the boss intro card, the filing payoff and two Q3 pickups (`S.introT`, `S.tallyT`, `S.tallyTo`, `SFX.fanfare`, no new jsc constructs). `tools/replay-paper-storm.js` now runs two scenarios, `evaders-stage` and the new `evaders-boss` (`tools/replays/evaders-boss.*`: the last 900 px of quarter 1 in god mode, 2400 ticks, through the zeppelin's arrival and its filing). `host-replay-paper-storm-jsc.js` holds the C to it as well, so a boss intro and a filing are covered by a committed golden on both sides. `games/paper-storm/golden.json` did not move (it never reaches a boss).
- Play round 5 (6 December 2026): jsc output regenerated again. New in `game.js`: `TAUNTS` (one string per boss, BOSSES order) and `RANKS` as string arrays, `S.introBig`, `S.tallyRank`, a 32 tick midboss card. `games/paper-storm/golden.json` moved on purpose (its 4500 ticks reach the Gift Aid Glider, which now holds the world for its card), and so did `evaders-stage` and `evaders-boss`; all re-blessed after the browser, the hand-C host replay and the jsc host replay agreed.
- Play round 6 (6 December 2026): jsc output regenerated. `game.js` gains `S.gift` (the rank carried into the next quarter, paid in `startStage`), `S.tabbed`, `S.tabPos` and save bytes 12 to 26 for the three-slot table (`SV_TAB`, `TAB_N`, helpers `tabScore`, `tabPut`, `tabRun`); the mark-mismatch reset now zeroes 32 bytes instead of 16. No new jsc constructs. `evaders-boss` re-blessed because the tally now shows the reward line and the next quarter starts with a shield; the other goldens did not move.
- Play round 7 (6 December 2026): jsc output regenerated. `game.js` gains `S.tallyMid`, `tabText` and a save-table checksum folded into `DIGEST[38]` (`S.cancelled + (tb << 16)`, zero until a run is saved, so the other goldens did not move). `tools/host-replay-paper-storm-jsc.js` has a `save-table` case (30000 ticks: lose, appeal three times, title, second run lost) that holds the C to the JavaScript on the table every tick and fails if no table was written. `evaders-stage` re-blessed: its quarter ends the midboss with a rank reward.
- Play round 8 (6 December 2026): jsc output regenerated. An EX cue in the HUD (x=188) shows the excuse and hits left, amber while it came from a rank reward, blinking in its last two seconds. A short NEW BEST jingle (SFX.newBest, channel 2) plays 36 ticks after the lost or won sting when the run took a table slot. Two new int state fields (rankSh, nbJ), neither in the digest. The paper-storm golden is unchanged; the evaders replay goldens were re-blessed because the EX cue draws on the HUD. A whole-game photo tour (four quarters, each opening, midboss card, end-boss card, tally and clear card, plus won) found nothing cramped, so no card moved.
- Play round 9 (6 December 2026): jsc output and assets regenerated. finishStage now removes the filed end boss in a burst (it used to sit under the clear and won cards), which moves digest slot 27, so evaders-boss.golden.json was re-blessed. The Q3 final form (phoenix2) had points 0, so the quarter ended with no tally, no rank and no quick bonus; it now pays 2000 like the other end bosses. The rocket midboss pops LOCKING ON when it rises into view and waits sixteen ticks longer before its first volley. The clear card gains a RANK line; the card's other lines moved 1 to 3 px down to fit it.
- Play round 10 (6 December 2026): jsc output regenerated; assets.js moved (event scripts only), the scenery banks did not, so no SD card resync. The save gains four bytes at 27 to 30 (best rank filed in each quarter, 0 none, 1 B, 2 A, 3 S), inside the existing 32 byte block, and the digest checksum in slot 38 now covers bytes 1 to 30. The title lost its old start-box position (y 184 now) to fit a second row. Goldens re-blessed: golden.json (title layout and Q1 events), evaders-stage and evaders-boss (Q1 event indices shifted). The bot prints the longest gap with no kill or pickup.
- Play round 11 (6 December 2026): jsc output regenerated; assets.js moved (event scripts only), banks unchanged, no SD card resync. No new save bytes. host-replay-paper-storm-jsc gains a save-rank case (Q1 from 4400 with god on, wander tape, 9000 ticks): the end boss is filed, the rank byte is written, and the case fails if the digest checksum stays zero. Goldens re-blessed: golden.json (title layout, Q1 events), evaders-stage, evaders-boss.
- Play round 12 (6 December 2026): jsc output regenerated; assets.js moved (two Q2 event lines), banks unchanged, no SD card resync. Save byte 31, the last free one, is now four first-play prompt flags (1 beam, 2 excuse, 4 freeze, 8 charge) and is folded into the digest checksum (bytes 1 to 31), so host-replay-paper-storm-jsc holds the C to the JavaScript on it; the save-table and save-rank cases still match. The prompt line is drawn at y 20 to 32 and uses no new assets. Goldens re-blessed (the digest checksum now covers byte 31, and the golden tape holds B, which writes the beam flag): golden.json, tape.json, evaders-stage and evaders-boss.
- Play round 13 (6 December 2026): jsc output regenerated; assets.js and banks unchanged, no SD card resync; goldens unchanged (loop 2 is off unless asked for). Save byte 31 bit 16 is the tax year 2 unlock (bits 32, 64, 128 still free). New S fields (`loop`, `nextLoop`, `yrT`, `yrNew`) are not in the digest. Table byte 4 gains bit 64 (run was year 2). New jsc case `loop2-q1` (dev arg `loop=1`).
- Play round 14 (6 December 2026): jsc output regenerated; assets.js and banks unchanged, no SD card resync, goldens unchanged. Rank bytes (27..30) now hold the year 1 rank in bits 0 and 1 and the year 2 rank in bits 2 and 3 (read through `rankAt`). Year 2 boss tint is a palette write in `loadBossBand` (blue and red channels swapped and lifted), so no sprite data. Year 2 flips the mirror flag of every spawner at arm time; no new data.
- Play round 15 (6 December 2026): jsc output regenerated; assets and banks unchanged. Score pops that spawn within 9 px of a live pop now stack upward (this moved year 1 pixels, state roll unchanged at 887038482, pixel roll 3461745613 to 744725065). Year 2 Q4 adds an extra enemy only to spawners with fewer than 8 enemies. Title: SEL YEAR 2 sits in a panel box. Lost card: a SO CLOSE line (boss percent left, or percent of the quarter done). All jsc cases match, including loop2-q1.
- Play round 16 (6 December 2026): sound only, no frame or state change, goldens not re-blessed (state 887038482, pixel 744725065). jsc output regenerated; banks unchanged. New: chain bells (CHAINUP table, channel 2, rising per step), chainTop, chainEnd, rankB/A/S on the tally card. Moved: heavy tone to channel 0, clink to channel 2, midboss shieldUp dropped (the rank sound covers it).
- Play round 17 (6 December 2026): jsc output and assets regenerated; banks unchanged. Boss data: heli openEvery 300/openFor 90 to 200/100, jet hp 56 to 44 and openEvery 240 to 200, so boss fights run shorter. New S field wasOpen (not in the digest) and SFX.bossOpen. Year 1 stage golden unmoved (887038482 / 744725065); boss replays re-blessed because the boss behaves differently.
- Play round 18 (6 December 2026): jsc output regenerated, assets rebuilt (no data change in banks). Two scripted tips per quarter (TIP_SEED table in updateTips, tipShow still skips learnt and already-seen tips) move Year 1 frames, so the stage and boss goldens were re-blessed on pixels only; the state roll stayed 887038482. Year 2 only: shells and one wallet fan aim letters, vans aim in Q1, Q2 and Q4 on a per-stage period (VAN_AIM), Q1 umbrellas have 1 more hp and fire a second faster letter. All use the existing aimBullet path. Host replay jsc gains loop2-q2 and loop2-q4. No new banks, no save layout change.
- Play round 19 (6 December 2026): jsc output regenerated, assets rebuilt with the new Y2 event flag (hand C port keeps its frozen assets and is unchanged), stage golden re-blessed (state roll 757014061, pixel roll 2926440856), replay goldens rewritten, all jsc cases match, 282 tests pass.
- Play round 20 (6 December 2026): quarter practice and the attract demo, both in game.js. No save bytes used: practice reads SV_STAGE (best quarter reached) and the year 2 bit already there. The demo is eight 720-tick tapes baked into game.js as run-length ints (tools/bot-paper-storm.js demo=K records, tools/bake-demo-paper-storm.js writes them), driven through a direction mask ORed into the held input, so no new C path beyond integers and arrays. jsc cases attract and practice-q3 added; the year 1 golden did not move.
- Play round 21 (6 December 2026): chain pops within 24 ticks of each other merge into one running "CHAIN X8  +520" line (new S fields cpI, cpSum and a tag on each pop; pop() now returns its pool index and climbs up to six slots), a TRY Qn hint on the title after a final loss in Q2 or later (S.hintQ, session only, no save), demo tape 7 re-recorded from start 1500. The year 1 golden pixel roll moved (the chain pop is on screen in the first 4500 ticks), state roll unchanged; re-blessed. jsc output regenerated, all cases match.
- Play round 22 (6 December 2026): the practice box on the title draws its LEFT/RIGHT arrows as small rect triangles (no font glyph, so the C is the same code). New `loadout(q)` gives practice runs and the attract demo the shot and speed upgrades a real run would carry into that quarter (Q2 beam 1, Q3 and Q4 beam 2, speed 1 from Q2). Odd demo tapes start near the Q2 and Q4 bosses (`DEMO_PX`), so the demo reaches a boss. `tipDone` returns early in a demo, because a demo pickup or boss was writing SV_TIPS and breaking the save-untouched check. The bot's `demo=K` recording now disables the baked tape's decode but still counts `demoT`, so tapes replay to the scores they were recorded at. Tapes re-baked (1350 runs). No save layout change.
- The cost of a frame is held on the web by `tools/cost-paper-storm.js`
  (tested pixels through `blit` and `shade`, capped at 16,000 in the worst
  frame and 6,000 on average). The cap is inferred from the board's 2.4 to
  4.1 ms for 2,200 to 6,400 pixels and wants measuring.
- `te_scroll.c` goes: the backdrop is no longer painted. `paintBand` unpacks
  a band out of the quarter's bank (`unpackBand` in `game.js`, LZ4's block
  format, a band at a time into the ring slot). A bank is one block of
  bytes: int32 n, int32 top, n int32 offsets, the packed bands. The build
  can write it as a file; it is 363 KB for the reworked Q1 and capped at
  800 KB a quarter.
- Where the banks live is the owner's to decide. Four detailed quarters will
  not fit the 4 MB app partition beside the other cartridges, so the plan
  is the SD card, a quarter loaded into PSRAM at its start (the ring and
  the largest bank stay under the 1 MB), as Final Demand's art will be. That
  needs a loader the firmware does not have yet.
- `con_shade` is needed (shadows and the glow of a filed asset). It is in
  the shim and in `docs/CONSOLE-SPEC.md` and not in `firmware/console`.
- The light: `applyLight` blends the scenery bank between a stage's
  keyframes with `(q - p) * k >> 5`, which shifts a negative product. Use a
  division or an explicit arithmetic shift in C.
- A painted boss loads its own colours into the boss band (144 to 191) when
  it arrives, the title logo likewise; the drone has a band of its own
  (192 to 207).
- A boss record may carry `rotor` (the helicopter: four blades of
  `gfx.pixel` spun over the painting every frame, about 200 pixels the
  cost meter does not count) and `faces` (the seaplane: the picture is
  mirrored while it flies left, through the blit's flipX).
- A boss record may carry `flame` (the rocket: rects under the painting
  while the engine burns). A ground record may carry `fan` (the pier's
  fireworks fire a fan of pellets instead of an aimed letter). The boss
  bar is clamped under the HUD.
- The ground pool is 14 where it was 10, for the speedboats in Q2's reach.
- Q2's bank is 392 KB and Q3's 438 KB (2026-11-22), rendered by the build.
- The D button charges the Penalty Notice. The DevKitC's nine GPIO buttons
  have no D; the keyboard and the serial pad do.
- The menu cover sets its own palette entries, 208 to 239, on every call.
- The digest is 40 slots where it was 32 (the charge, the notice, the
  ground targets, the arena, the assets filed, the bullets struck out and
  the distance).

**For the owner.** The HMRC roof above is fixed (5 December 2026). The blurb is longer than the menu shows (see
Open items).

## 03 Mileage Allowance

**Play rounds, 2026-12-06.** Round 1 added the drift turbo, the good start and the slipstream, round 2 the pass banners and the rivals' tuck into a wake, all in `games/mileage/game.js` and so in the C by `npm run jsc -- mileage`. No new assets and no new RAM beyond a few ints per car and in the state. `tools/test-mileage.js` holds the drift and the wake with scripted tapes as well as the goldens and `tools/host-replay-mileage.js`. Round 3 paid skill in miles (`SK_START`, `SK_DRIFT`, `SK_CLEAN`; counters `S.skStart`, `S.skDrift`, `S.skClean` reset in `startRace`), tightened the result card's rows to 11 pixels to fit them, gave the Compliance Officer a hit-back after a pass (`aheadPrev` in its AI state) and the Information Notice a bend drift (`AI_DRIFT_BEND`, its cap 256 to 250), and put each habit as a `tag` on the event card. The tape test asserts the good start and drift miles.

**Generated since 2026-11-28.** `firmware/cartridges/mileage/` is written by
`tools/jsc` from `games/mileage/game.js` and its assets (`npm run jsc -- mileage`;
settings in `tools/jsc/carts/mileage.json`, which gives `cars`, `pickups` and
`EVENT_ROWS` their capacities). It replaces the hand port of 2026-10-02 (in git
history before this date, with its notes below). The generated C passes everything
the hand port passed: both goldens, the card and the seven parity scenarios, plain
and under `-DJSC_CHECK`. It draws a championship frame in 24.3 microseconds on the
laptop against the hand port's 22.1, and takes 4.9 KB of internal RAM.
`build-mileage` no longer writes firmware files. The cover's palette, loaded once by
the JavaScript, is kept between menu frames by the shell (`COVER_PAL` in
`console/shell.c`), as the emulator keeps it. The hand port instead set its colours
on every call.

**Held to.** Both browser goldens: `desk-race`, 3600 of 3600 ticks, and
`gp-desk`, a whole championship of 72,870 ticks, checked at its 1215
samples and by the rolls, which cover every tick, in state and in pixels
(computation 683,650p, placing 1, rank 0). The menu card matches the shim's
at six shell ticks. `parity` holds the C to `tools/sim-mileage.js` on seven
scenarios the goldens do not reach: the attract loop, the Assessment duel,
a single race with the racing line, the dev overlay, pause and pickups used
with C, every select screen, a bicycle's flat rate, and the van's and the
pool car's championships.

    npm run host-replay-mileage                     both goldens and the card, part of npm test
    npm run host-replay-mileage -- parity           the seven scenarios, about two and a half minutes
    node tools/host-replay-mileage.js desk trace=out.json from=0 to=400

**Surprising, and kept.**

- `draw()` keeps state of its own (the position display's candidates and
  hold, the stamp and flash timers), so a replay must draw on exactly the
  ticks the golden drew and on no others. The harness does.
- `miles(-123)` prints `-,123`: the JavaScript groups characters with the
  sign among them. Kept.
- Every JavaScript product of two variables is formed in 64 bits and cut
  where the JavaScript cuts, with `>>` or `| 0` (`ti32`, `asr`).
- The desk golden's race seed is 0, because `con.tick` is 0 at `create`, so
  the generator starts from 0x9E3779B9 as the seed rule says.
- Two names are C keywords: `S.auto` is `S.autoDrive` and the AI table's
  `.short` is `.shortName`.

**Left out.** The `game.key` handlers, `setMuted`, `destroy` and `gesture`.

**Memory.** Static RAM 6,088 bytes. `con_alloc_big` 6,144 bytes once, the
checkpoint map. Assets 89 KB const, in flash. Code about 56 KB on the
laptop.

**For the owner.** Nothing from the port. The cartridge's open rule
questions are D7 to D9 in `docs/ROADMAP.md`.

## 06 Shoebox (firmware slot 04 until 2026-11-27, then 06 as on the web)

**Held to.** No golden: Shoebox predates the shim. `tools/sim-shoebox.js`
runs `games/shoebox/game.js` unchanged under node (one hook line added to
`create()` hands the closure's tables to the harness) with a software
canvas, `Math.random` as the console's xorshift32, timers on the tick, a
recording AudioContext and stubs for the `<audio>` theme and
`localStorage`. `tools/host-replay-shoebox.js` plays ten tapes, 78,400 ticks
(the title; clears, level 2, game overs and a new game; deaths with pause;
Start and A mashed in every mode; three inspectors caught circling; years 5,
9 and 10 through `?dev&level=N`; a saved best beaten by 20), through both
with the same seed, and compares four things on every tick:

- the state, with every double as its two 32-bit halves, so a difference in
  the last bit fails: matches on every tick;
- the RGB frame: matches on every tick outside the death's turn (dead 17 to
  61) and fade (dead 81 to 99);
- the sound and music calls: each tone the JavaScript plays, through the
  asset tool's conversion, against the rows the C hands `snd_note` and
  `snd_seq`, and each `Bgm` call against its `snd_music` call: all match;
- the saved best against the blob the C commits: matches.

The menu card matches at every shell tick from 0 to 7,199.

Play round 1 added `steer`, `surcharge` and `addScore` to the C (tm_move.c,
tm_state.c). They read existing state only, so the digest is unchanged. A
popup whose text is -1 draws "1UP"; `tools/sim-shoebox.js` digests that popup
as -1.
Play round 2 added `S.lost` (a digest slot after `paused`), popup text -2 for
"ALL 4", `farFrom` and the patrol table in tm_move.c, and `tm_maze_b`. The
runner calls `buildGrid` after it sets `?dev&level=N`, as the C builds its
grid after setting the level.
Play round 3 changed numbers only: ghostSpeed (1.28 + 0.06 a year), Algorithm's lead
(year + 1 tiles, at most 4), Junior's lunge (from year 2) and DESK_PLAN (10, 20, 10,
20, 7, 20, 5), mirrored in tm_state.c and tm_move.c. `tools/bot-shoebox.js` (with
`-run.sh` and `-sum.js`) is a scripted player that runs outside the cartridge;
`tools/sim-shoebox.js` gained `rng.set` for its lookahead.
Play round 4: ghostSpeed is now 1.20 + 0.07 a year, the Assessor's surcharge boost is 0 in year 1,
`S.tell` (not in the digest) counts down the Assessor's hunt warning, and three sounds (`sting`,
`hunt`, `filed`) join the sim's sound list, build-shoebox's table and the C's Snd_*.

    npm run host-replay-shoebox                      the battery, two to three minutes, not in npm test
    node tools/host-replay-shoebox.js --tape walker:1 --seed 7 --ticks 9000 [--level N] [--out DIR]
    npm run build-shoebox                            the assets, from the running cartridge

`--out DIR` writes one frame of each death range from both sides as PPMs,
for the owner's eye. Shoebox has no sources of its own: `tools/build-shoebox.js`
loads the cartridge through the same loader and takes every table, sprite,
colour, the death's frames and the sound rows out of the running cartridge
into `assets.h` and `assets.c`. The only literals in the C are the ones in
function bodies, as in the JavaScript, and the frame gate would catch a typo
in any of them.

**Surprising, and kept.**

- The floats stay floats: positions, speeds and the inspectors' bob are C
  doubles, every expression in the JavaScript's order, so the two can be
  held together to the last bit. The S3 does them in software, about 300
  operations a tick in play; the update measured 0.4 to 0.7 ms on the
  board. No per-pixel loop touches one.
- node's `Math.sin` is fdlibm's, not the C library's: glibc differs in the
  last bit on 3.3 per cent of the inspector bobs (199,096 of 6 million),
  and the bob decides where an inspector climbs out of the house. `tm_sin`
  ports fdlibm and matches node on 11 million values. `Math.round` is
  `js_round` (floor, then the half test), not C's `round()`, which rounds
  halves away from zero. `Math.pow(2, n)` is a shift.
- The inspectors' eyes can circle for ever: an eaten inspector heads for the
  tile above the door, never reversing, and in the 2 by 4 pocket at columns
  17 to 20, rows 12 to 13 it goes round the same four tiles. On one tape
  three of the four are stuck there from tick 1,418, and the level becomes a
  one-inspector game. The C does the same; it is in the battery.
- `game.js` draws its banners and some popups at half pixels. The stub and
  the C fill the pixels whose centres a rect covers; a browser blends the
  edge columns.
- `?dev&level=N` is a dev-only switch added to the C's `newGame()` (and to
  the runner) so the battery reaches the later years; `game.js` has none.
- Outside a replay `newGame()` mixes the title's tick into the generator,
  since a browser's `Math.random` differs every game; under `?dev`, as in
  every replay, it does not.

**Left out.** "TAP OR PRESS A KEY FOR MUSIC" is the browser's autoplay
hint; nothing blocks playback on a console, so it never shows (the line is
kept behind the same test). HOW TO PLAY is generated from `manual()`'s
HTML, 20 lines on one page, without the "Build notes" section. The pound
sign is the font's own glyph, UTF-8 C2 A3.

**Memory.** Static RAM 1,472 bytes, plus 200 of data. `con_alloc_big` one
63,648 byte maze cache, 312 by 204. Assets 17.3 KB const plus 1.1 KB of
sprite records. Code about 21 KB on the laptop.

**For the owner's eye and ear.** Ten decisions in the port:

1. The death turn: five frames (upright, 22.5, 45, 67.5 and 90 degrees,
   rotated by the asset tool) instead of a continuous rotation.
2. The death fade: a 4 by 4 ordered dither in sixteenths instead of alpha.
   It reads as a sparkle-out rather than a fade. A palette fade would not
   work, because the player can fall over walls and receipts.
3. The title's veil: `rgba(5,10,7,0.88)` over the maze becomes a remap into
   baked palette entries, one per colour the veil was seen over (8). Exact
   against the stub; a browser's blend may be off by one level in a channel.
4. The logotype's sheen: `rgba(255,250,225,0.85)` over the gold letters, the
   same way, 9 entries. The JavaScript's float test for which letter pixels
   the sweep lights is an integer test, proved equal on all 145,920 pixel
   and sweep pairs.
5. The envelope's flap is a filled triangle in `game.js`, antialiased by a
   browser; here it is a 12 by 9 sprite with hard-edged diagonals.
6. Half-pixel rects: the banners' boxes have hard edges where a browser
   blends the edge columns at 50 per cent, and a popup's text at a
   fractional y snaps to whole pixels where a browser blurs it.
7. The autoplay hint never shows (above).
8. HOW TO PLAY as generated, without the "Build notes".
9. The sound, which needs an ear on the device: the receipt's waka on pulse
   0, the death's sawtooth on the triangle, everything else on pulse 1. Each
   tone is one row: delays and lengths rounded to ticks, volume 240 times
   the tone's gain, the decay envelope. The two slides (`eat`, 420 to 900
   Hz, and `die`, 440 to 70 Hz) have no chip equivalent and are stepped, a
   tick at a time and every third tick. The rows are in
   `tools/build-shoebox.log`.
10. The menu card's own ten palette entries, 230 to 239.

And one gameplay call: the eyes that circle for ever (above). Letting eyes
reverse, or giving them a path table, is a change to `game.js`, and so to
both sides.

## 07 Goal Seek (web card 08; firmware slot 05 until 2026-11-29, archived, slot 07 since 2026-12-03)

**Held to.** The three browser goldens, `goal-seek-match`,
`goal-seek-storm` and `goal-seek-penalties`: state and pixels match on 3600
of 3600 ticks each, both rolls equal the stored ones. The menu card matches
the shim's at six shell ticks. `parity` holds the C to
`tools/sim-goal-seek.js` on seventeen scenarios the goldens do not reach:
seven AI matches (Crypto at Canary Wharf in wind, Cash in Hand on Hackney
Marshes in rain, Film Scheme at Somerset House on ice, VAT Carousel in Hyde
Park in snow, HMRC on the HMRC roof in a blizzard, Non Doms at Sandbanks in
wind, Shell Co in the car park in a storm with nine bolts), the attract
match, every menu, five league
rounds from the title, a season from round 6 to the first tribunal, a
shootout, the captain in the rain with the overlay, pause and tactics, the
Supreme Court final, a cup tie with the late appeal spent, the late appeal
taken, and a launch over a saved season. Between them they cover all nine
venues and all six weathers. A build with `-funsigned-char`, as the S3's
compiler has it, matches the three goldens too.

    npm run host-replay-goal-seek                   the goldens and the card, part of npm test
    npm run host-replay-goal-seek -- parity         the seventeen scenarios
    npm run host-replay-goal-seek -- --wide         the goldens, the card and every scenario

**Surprising, and kept.**

- `draw()` keeps state of its own on the title: the first title frame
  paints the pitch, sets the venue and the puddles and loads a kit. The C
  keeps the same state and resets it in `init`.
- `soResult` writes past mark 63 are ignored, as a typed array ignores them.

**Changed, because the JavaScript throws.** `setupSetPiece`: when all five
outfield players are signed off, `game.js` reads `PL[-1]` and throws. The C
gives the set piece to the forward slot instead, and `soSetup` guards a
missing kicker the same way. No tape reaches it.

**Faster, same pixels.** `paintPitch` tries only the puddles that reach a
row, with a bounding box, in the same order, so the answer is the same in
less than half the time on a wet ground.

**Left out.** The `game.key` dev handler and `STATS.goalLog`, a list of
diagnostic strings.

**Memory.** Static RAM 18,696 bytes. `con_alloc_big` one 430,080 byte pitch
surface, 1120 by 384, taken at the first launch and cleared at every launch.
Assets about 25 KB const plus 8.8 KB of pointer tables, in flash. Code about
98 KB on the laptop. The cover's ball shades sit at the shell's 240 to 242,
so on the card they are drawn through a remap to 236 to 238, set to the
same colours.

**For the owner.** The `setupSetPiece` change above, which `game.js` should
get too, and the kickoff pause (see Open items).

## 05 Ledger-on-Sea (web card 07; firmware slot 05 since 2026-11-29)

**Held to.** The browser golden `ledger-drive` (3000 ticks of driving: streets,
corners, walls met and slid along, the handbrake): state and pixels match on every
tick, plain and under -DJSC_CHECK. The C is written by tools/jsc from
`games/ledger-on-sea/game.js`; it compiled at the first attempt.

    npm run host-replay-ledger-on-sea                  compile into a temporary folder, the golden, the timing (in npm test)
    npm run host-replay-ledger-on-sea -- check=1       the same on a build that stops at an int32 overflow

The tool compiles its own copy rather than building `firmware/cartridges/ledger-on-sea/`,
so it checks the JavaScript as it is now, whether or not the committed C is behind.

**Memory.** Assets 849 KB in flash (the district's seven map layers 115 KB, wall
textures and their darker copies 480 KB, sprites 244 KB). `screenSurface`: its
320 x 240 surface is the framebuffer. The tile stamp map (32 KB) comes from
`con_alloc_big`; the rest of its state is a few kilobytes of statics.

**Not yet measured on the board.** Milestone 1 of the game (the town and a car) was
put in the firmware on 2026-11-29 to be timed on hardware before more is built on
it. On the laptop the C draws a frame in 68 microseconds on average against Mileage
Allowance's 25, and Mileage draws in 2.2 to 3.6 ms on the ES3N28P, so 6 to 10 ms is
expected against the 8 ms budget. What a frame is made of at worst: 47,500 pixels of
wall (two table reads each), 22,240 samples of ground (three reads each), 29,200
grid steps, 7,500 sprite pixels. The textures and map are read from flash in an
order the cache will not like; if it is slow, copying the map layers and the near
textures to PSRAM is the first thing to try, then the walls at 160 columns.

## 04 Tax Patrol (web slot 04; firmware slot 04 since 2026-11-27)

**Generated since 2026-11-28.** `firmware/cartridges/tax-patrol/` is written by
`tools/jsc` from `games/tax-patrol/game.js` and its assets (`npm run jsc -- tax-patrol`;
settings in `tools/jsc/carts/tax-patrol.json`): `tax_patrol.c` and `tax_patrol.h`, and
`assets.h`, `assets.c` and `world.c` from the asset scripts as the emulator evaluates
them. Nothing there is edited by hand, and `npm test` fails when it is not what
`game.js` compiles to now. To change Tax Patrol: edit the JavaScript, rebuild its
assets if their sources moved (`npm run build-tax-patrol`), run jsc, then run the host
replay. The hand port it replaced was written the day before and is in git history at
`ae6d19c`. The generated C passes the same golden, cover and six scenarios. On the
laptop it draws as fast as the hand port did (85.5 against 87.3 microseconds a frame,
best of five runs of the golden), and it takes 6.8 KB of internal RAM against the hand
port's 9 KB, since typed arrays of 512 bytes or more go to big memory (`bigArray`).
Shoebox moved to firmware slot 06 on 2026-11-27, as on the web.

The checks below are the ones the hand port passed. The generated C passes them too.

**Held to.** `npm run host-replay-tax-patrol` builds `host/` with the laptop's cc and runs:

- the browser golden `patrol-day` (`?dev&start=day&day=1&fly=1&replay=1`, 3600
  ticks): state and pixels match on every tick. This one is in `npm test`
  (`host-replay-tax-patrol.js golden`);
- six scenarios run under node with the real shim (`tools/sim-tax-patrol.js`),
  the tape each fed recorded and played through the C: `title` (the logo, Select
  swapping the stick, a day chosen, autopilot to sunset, back to the title, 5400
  ticks), `bot1` (the bot pilot through days 1 to 3 and into 4), `top` (the top
  view), `day5` (day 5, DAY FILED, 31 JANUARY, the title and round again, 9000
  ticks), `pause` (late light, pauses, view swaps, rolls, missiles at nothing) and
  `god`. State on every tick, pixels every second to fifth tick. About a minute;
- the menu card in RGB at six shell ticks, against the shim's cover wrapper;
- `-- check=1` runs it all again on a build with `-DJSC_CHECK`. That build stops at the
  `game.js` line of any value JavaScript keeps as a double that int32 cannot hold, and
  none of these runs stops.

**How it differs from the JavaScript, on purpose.** The JavaScript draws into a
surface of its own and lays it on the screen before the HUD. With `screenSurface` set,
the C's surface is the framebuffer. That is the same picture, because the surface is
covered edge to edge every frame, and the replays are what show it. `snd.tick()`,
`api.setStatus` and the dev keys (N, E, G, O, T) are dropped by jsc, as by every port.
The cost overlay O turns on is compiled but never shown. The query
arguments `start`, `day`, `fly`, `at`, `view` and `god` work under the harness's dev
query. The cover's table of colours is built on its first call, in the
JavaScript's order.

**Memory.** The maps are 512 KB at full size and 80 KB halved twice, `const` in
flash with the 400 KB of tables and sprites: the image is 2.1 MB of the 4 MB partition.
Static internal RAM is 6.8 KB. The occlusion bins, the billboard lists and the cover's
folded sprites come from `con_alloc_big`, once.

**On the board.** Timed on the ES3N28P on 2026-11-28, the jsc C at 40 MHz with
the tick at 60 throughout and update 0.4 to 0.7 ms. Over the lakes (day 3) the
chase view draws in 19 to 32 ms and runs at 16 to 22 frames a second, the top
view in 8.7 to 9.8 ms at 24 to 25. Over the harbour city (day 2) the chase view
draws in 19 to 31 ms at 17 to 22, the top view in 8.2 to 10.2 ms at 24 to 25:
the city's towers cost no more than the lakes. The top view is held by the
32 ms push, the chase view by the draw and the push together. The hand port it
replaced measured the same. The chase view walks at most 24,320 samples a frame (160
columns by 152 steps) over maps read from flash through the cache, at random; the
host draws a chase frame in about 0.16 ms on average and 2.5 ms at worst. The voxel
walk is what holds the chase view down. Copying the full-size maps to
PSRAM, then halving the columns to 80, are the fallbacks, and either changes the
frames on both sides together.

## 05 Final Demand (web card 05; firmware slot 05 since 2026-12-03, its banks on the SD card)

The owner asked for it on 2026-12-03, with every other game: "the more we can squeeze
on the chip, the better". It goes through jsc, like Tax Patrol, Mileage and Great Tax
Advice, so the JavaScript stays the source and the C is never edited. Measured that day:

- **Size.** `game.js` is 3,926 lines. Its assets are 101 KB; its banks (the nine
  fighters, nine stages, fourteen scenes, the bonus props) decode to 8.8 MB, against
  6.1 MB for today's whole image. They go on the SD card, as the web's `load` list
  already treats them, and a fight loads its two fighters and its stage into PSRAM:
  `build-final-demand` says the largest fight's working set is 909,584 bytes. The 17 MB
  of MP3 score goes the same way as every track, through `build-music`.
- **What jsc refuses today, in the assets.** String-keyed tables read with a key known
  only at run time: `anims`, each fighter's `moves`, `music`, `story.fighters` (records
  of three shapes), `story.rivals` (keys like `excel:bailiff`, built at run time). jsc
  needs a dictionary: such an object as an array of one struct (the union of its
  records' fields, as arrays of mixed records already are since 2026-12-03) plus its
  keys, `X[k]` a lookup that gives NULL where JavaScript gives undefined, and `X.key`
  with a constant key the element itself. Named in the cartridge's `carts/` settings
  rather than guessed.
- **Step 1 done (2026-12-03): jsc dictionaries.** `dicts` in a cartridge's settings,
  tested in `tools/jsc/test` (C against node, every tick). With the five above named,
  Final Demand's assets load as far as `logo.pal`: the logo's palette is a `Uint8Array`
  while a cover's `pal` is rows of `[index, r, g, b]`, and both sit on the one sprite
  struct. Fixed the same day: the logo's is now `band`. With that, every asset loads,
  and jsc stops in the game (step 2).
- **Step 2, the first finding: the pads.** `playerPad()` and `aiPad()` return objects of
  five inline functions (`dir`, `block`, `peek`, `take`, `start`); seventeen calls go
  through them. The rewrite is a record `{ ai }` and five named functions
  (`padDir(pad, face)` and so on), drafted and mechanical. But sixteen check scripts in
  `npm test`, and about fifty probes under `tools/final-demand-preview/`, steer a fighter by
  assigning functions to those fields (`d.pad.block = () => true`,
  `pad.take = b => ...`). They need a scripted pad instead: fields the named functions
  read (a fixed direction, block held, a button to fire once) set by the checks. Do
  that first, in its own commit, with every check still passing; then the rewrite.
- **What jsc refuses today, in the game.** `create` builds `FI`, `FIGHTER` and `STAGE`
  by id and writes `index` into the asset records (`f.index = i`); assets are flash on
  the console, so those become lookups on the dictionaries above. Six `switch`, about
  fourteen `forEach`/`some`/`filter`/`map` with inline functions, three `splice`.
  These are rewritten in the JavaScript into the subset, web first, each change held
  to the 83 golden tapes (`npm run replay-final-demand`), which must not move.
- **Order of work.** (1) jsc dictionaries, with a fixture in `tools/jsc/test`. (2) The
  JavaScript rewrites, a construct at a time, goldens unchanged. (3) The banks: the C
  reads a fighter's bank from `/sd/hocus/final-demand/` into PSRAM at the fight's
  start, as the web fetches it; `build-final-demand` writes the card's files. (4) A
  host replay like Ledger-on-Sea's, compiling into a temporary folder and holding
  the C to the goldens in state and pixels. (5) Slot 05 in `firmware/main/main.c`,
  Ledger-on-Sea back to 07 and Goal Seek to 08, the web's order exactly.
- **Steps 2 and 4 done (2026-12-03): the game compiles to C and matches every golden.**
  The pads became records (`fc23440`), then the rest of the JavaScript was rewritten into
  jsc's subset with the goldens unchanged: lookups by id (`fighterById`, `stageById`)
  and index lists (`PLAYABLE`, `PUBLIC_*`) in place of filtered copies of the assets,
  plans built a step at a time (`planStart`, `planStep`), `command` taking its fields,
  the stage bank's prop renamed `arena` (a fighter bank's `finale` has another shape),
  `shotArt` -1 for none, the menu cover split into `art` and `flash`, the view row and
  the light tables named so jsc sees them written. jsc learnt what that needed: `switch`,
  `splice(i, 1)`, typed arrays in object literals, rings for objects in objects and
  for arrays pushed into arrays, button names known at run time (`jsc_btn`),
  `gfx.shade`, constants written through a part or a parameter left unsnapshotted, asset
  records behind const pointers, and an asset record field some records leave null
  held by pointer. `con_arg` now keeps every value for the whole run (it reused one
  buffer, so a value held while the next was read changed under the game).
  `npm run host-replay-final-demand` compiles it into a temporary folder and holds the C
  to all 83 tapes, 75,786 ticks, in state, pixels and palette, plain and under
  `-DJSC_CHECK`. On the laptop an update is about 1 us and a draw 92 us on average.
- **Step 3 done (2026-12-03): the banks on the SD card.** Unpacked, the banks are 9.4 MB:
  more than the app partition (6.3 MB used of 8), the spare 8 MB of flash or the 8 MB of
  PSRAM. A cartridge's `card` setting now names an asset global that lives on the card
  (`tools/jsc/card.js`): jsc writes each of its values as an image of the very structs
  the C reads, laid out for the target's pointer size (`.b32` on the console, `.b64` on a
  laptop), with its pointers as offsets and a table of where they are, into
  `firmware/sdcard/hocus/final-demand/banks/` (out of git, like the music; `npm run
  sd-sync` puts it on the card). The generated `banks.c` keeps only the keys, and
  checks every offset the images rely on with `offsetof`, so a layout the compiler
  disagrees with stops the build. Every `BANK[key]` is `jsc_bank_get`: the first read of
  a key loads its image into a 4 MB arena of big memory and turns the offsets into
  pointers; when the arena is full, the bank read longest ago goes, never one read this
  tick or the last. The fighter record kept its bank for a whole fight, so the game now
  reads it through `fbank(f)` each time (the record's `b` stays for the checks). The
  host replay plays all 83 tapes through the card: at most 15 loads and 9 drops in a
  tape, the arena's high water 3.8 MB of 4 (2.5 MB is too small for one tape).
- **Step 5 done (2026-12-03): slot 05.** `firmware/main/main.c` has the web's order:
  Final Demand 05, Shoebox 06, Ledger-on-Sea 07, Goal Seek 08. The ES3N28P image is
  6.3 MB with 21% of the app partition free. Measured on the franken console
  (ES3N28P, panel at 40 MHz): 8189 KB of PSRAM free at boot, so the 4 MB arena fits.
  The title runs at 60 ticks a second and 51 to 59 frames, drawing in about 8 ms. A
  fight runs at 60 ticks and 25 to 32 frames, held back by the 40 MHz push of a full
  screen as in the other full-screen games; the update takes about 1 ms and the draw
  7 to 8 ms (17 ms at most). The first bank of a fight loads in about 40 ms, one
  dropped frame at the VS screen. Menus, select, the story panel, the VS screen and the
  fight all draw as on the web.

## Open items

- **Red Tape's story screens and celebration: done**, 5 December 2026:
  the story, card, celebration and ending modes are in the C, the paintings
  are on the SD card, and the ten tapes hold (01, above).
- **Red Tape's draw: done**, the same night: a median 6.7 ms on the
  ES3N28P (01, above, the draw budget).
- **Red Tape's screen shake: done**, 5 December 2026. The offsets came
  from `rnd()` inside `draw()`, so the generator moved with the frames drawn
  and a console that draws fewer frames than it ticks played a different
  game from the emulator. Both sides now take them from a hash of the tick
  (`shakeRnd`, the same 32-bit arithmetic in game.js and in C); the ten
  tapes hold, and a game plays the same at any frame rate.
- **The generator's seed on the device.** The firmware seeds the console's
  generator from the chip's random source just before every cartridge's
  init, and Red Tape and Shoebox, which came from `Math.random`, use it as
  they find it, so no two sessions draw the same numbers. Under
  `?dev&seed=N` Red Tape seeds for itself, and its host replay seeds
  20260131, where the headless runner starts `Math.random`.
- **A destination remap in the console API.** Red Tape's alpha effects
  are remap tables applied to the framebuffer inside a clip; it does this
  on `c->fb` itself (`tint_map` in `tor_gfx.c`) until the console has a
  call for it (`con_remap_rect`, and `gfx.remapRect` in the shim).
- **Goal Seek's kickoff.** `paintPitch` paints all 430,080 pixels of the
  pitch in one pass, at each kickoff inside `update` and on the first title
  frame inside `draw`. On the board the first draw of a match took 380 ms
  once, before the painter was made to try only the puddles that reach a
  row. The port report now gives 3.5 to 5 ms on the laptop on any ground
  (wet grounds took 12 to 16 ms before), and an estimate of very roughly 100
  to 200 ms on the S3. Measured there on 5 December 2026, at -O2: 196 ms
  at a kickoff in the car park, 108 of it the line test, a chain of
  geometry a pixel. The markings are the same at every venue, so they are
  now worked out once into a bit a pixel (33 KB, `buildLineMask`), with a
  cheap reject that skips the open grass when the mask is made: 148 ms a
  kickoff now, 19 of it the 64 rows behind the touchline and 130 the ground,
  about 90 cycles a pixel for its hash and its colour. All 270 paints of
  every venue, weather and five seeds hash the same as before, and the
  goldens hold. Spreading the paint over several ticks would change the
  frames and the goldens, so it is one pass. Since 6 December 2026 it uses
  both cores: `con_parallel` runs every second row on a helper task on
  core 0 while the loop paints the rest on core 1. On the board, 105 ms a
  kickoff and 142 ms for the title's first frame (175 before). It is not
  half, because core 0 also pushes the frames and mixes the sound. All 270
  paints still hash the same, sequentially and with two real threads under
  ThreadSanitizer, which found no race. The helper's stack is 2 KB, of
  which it uses about 816 bytes. Done; the next cut would be the hash
  itself.
- **Music: done.** D3 was resolved on 2026-10-02 and the stream channel
  plays each cartridge's tracks from the SD card, full length, as IMA ADPCM
  WAV (`firmware/README.md`, The music). On the board the menu plays its
  track, Red Tape `attract` then `stage1`, Paper Storm `theme` then
  `stage`, Shoebox `theme`. Mileage Allowance plays its chip loop and asks
  for no track; Goal Seek has none. A change of track is the old one out, then
  the new one in (01, item 5), heard on the board from `attract` to
  `stage1`. What remains: Red Tape's `stage4` and boss tracks, and Tax
  Evaders' boss track, have no file yet.
- **Doubles in Shoebox and Red Tape** until Phase 1 moves both sides to
  24.8 fixed point. The table in `docs/ROADMAP.md` section 2 stands.
- **Menu blurbs longer than four lines: done**, 5 December 2026. The
  closed panel still shows four lines (the host-check menu hash holds);
  where there is more, "UP: MORE" says so and Up shows the whole
  description over the row of cards, as the emulator's panel slides up to,
  and Down, a new selection, B or Start puts the row back. Checked on the
  board with Red Tape (seven lines) and Paper Storm (five).
- **Shoebox's circling eyes** (06, above).
