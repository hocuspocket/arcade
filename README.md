# Hocus Pocket Arcade

Eight games for the Hocus Pocket console, playable in the browser at [hocuspocket.com](https://hocuspocket.com/games/).

A multi-game ROM for a 320 x 240 handheld. The handheld is an ESP32-S3 console whose firmware is in `firmware/`; the web page is its emulator, a single page that runs in any browser or as a claude.ai artifact, and where the games are built first. One runtime, a wheel of cartridges, eight games installed. The games are written in JavaScript and compiled to C for the console by `tools/jsc`: **to build the firmware, see [Building the console firmware](docs/BUILDING-FIRMWARE.md)**.

| Slot | Game | What it is |
|---|---|---|
| 01 | **Red Tape** | A brawler. Tally Marsh, accountant, must file 18 returns before 31 January. Knock agents down, then serve them. Health is the calendar. |
| 02 | **Paper Storm** | A vertical shooter over London, the Thames and Poole Bay. Four quarters, eight bosses, nothing dies: a hit files the scheme. |
| 03 | **Mileage Allowance** | A top-down racer across a desk, a kitchen table and a spreadsheet. The camera follows the leader, every lap banks 600 business miles at the approved rate, speed cameras and a ULEZ gantry take their cut, pickups from a fuel card to a brown envelope change a race, and the last screen is a tax computation that ends in a refund or does not. Eight events make a tax year; the Assessment is a duel in lights. |
| 04 | **Tax Patrol** | A flying game: the patrol jet over autumn lake country, a harbour city and the real Jurassic Coast in Dorset, collecting the year's returns before the sun sets. A voxel chase view and a top view, missiles that fetch returns, a jet that cannot crash. |
| 05 | **Final Demand** | A one-on-one fighting game in the style of the 1990s arcade fighters, with original fighters and bloodless finishers. Excel Marlow, Audit, The Bailiff, Shell, Hodl and Lady Non-Dom fight up a ladder of HMRC's letters to VAT and The Algorithm, with painted fighters lit by each stage's lamps. In development. |
| 06 | **Shoebox** | A maze game. Collect receipts to pay down the year's liability while four HMRC inspectors hunt you. |
| 07 | **Ledger-on-Sea** | An open town to drive round in 3D: Ledger-on-Sea, a rainy seaside town that thinks it is a tax haven, and you a struck-off accountant with a hatchback. The first district is alive: traffic that keeps left, people who dive clear, any car to borrow and to write off. HMRC's brown envelopes and the missions are being built. |
| 08 | **Goal Seek** | Six-a-side football against the schemes: a season of matches in weather, super shots and penalties. It held slot 05 until Final Demand took it, and came back as the eighth card. |

Each picture is the game in the middle of its attract tape; click one to play it.

<table>
<tr><td><a href="https://hocuspocket.com/games/red-tape/"><img src="https://hocuspocket.com/cards/red-tape.png" width="400" alt="Red Tape, playing"></a></td><td><a href="https://hocuspocket.com/games/paper-storm/"><img src="https://hocuspocket.com/cards/paper-storm.png" width="400" alt="Paper Storm, playing"></a></td></tr>
<tr><td><a href="https://hocuspocket.com/games/mileage/"><img src="https://hocuspocket.com/cards/mileage.png" width="400" alt="Mileage Allowance, playing"></a></td><td><a href="https://hocuspocket.com/games/tax-patrol/"><img src="https://hocuspocket.com/cards/tax-patrol.png" width="400" alt="Tax Patrol, playing"></a></td></tr>
<tr><td><a href="https://hocuspocket.com/games/final-demand/"><img src="https://hocuspocket.com/cards/final-demand.png" width="400" alt="Final Demand, playing"></a></td><td><a href="https://hocuspocket.com/games/shoebox/"><img src="https://hocuspocket.com/cards/shoebox.png" width="400" alt="Shoebox, playing"></a></td></tr>
<tr><td><a href="https://hocuspocket.com/games/ledger-on-sea/"><img src="https://hocuspocket.com/cards/ledger-on-sea.png" width="400" alt="Ledger-on-Sea, playing"></a></td><td><a href="https://hocuspocket.com/games/goal-seek/"><img src="https://hocuspocket.com/cards/goal-seek.png" width="400" alt="Goal Seek, playing"></a></td></tr>
</table>

## Run it

Open `index.html`. That is the whole build. For a local server (needed only if your browser blocks `file://` audio): `npx serve .` and open the printed URL.

Keyboard: arrows or WASD for the D-pad, J/K/L/; for A/B/C/D (also Z/X/C/V), Enter for Start, Backspace for Select, Esc for Home, M mute, F full screen. The on-screen pad works on touch.

## Build the console firmware

```
npm install
npm run firmware                      # compile the games to C, check them against the browser, build (about 35 s)
npm run firmware -- --flash <port>    # and flash the board
```

You need ESP-IDF v6.0.2 in `~/esp/esp-idf`, Node.js and a C compiler. The step-by-step guide, the board setup, the music on the SD card and what to do when a build stops are in **[docs/BUILDING-FIRMWARE.md](docs/BUILDING-FIRMWARE.md)**. The compiler's rules are in `tools/jsc/README.md`.

## Layout

```
index.html                  runtime + shell (menu, input, audio, full screen)
runtime/console-shim.js     the console adapter cartridges 02, 03 and 05 speak to, deleted at Phase 1
games/<id>/game.js          one cartridge per folder, with its own assets beside it
games/mileage/src/          the sources cartridge 03's assets are generated from
games/mileage/assets.js     generated. Never hand edited
games/final-demand/src/       the sources cartridge 05's assets and banks are generated from, by tools/build-final-demand.js; tools/fighter_art.py makes its art
firmware/                   the console's firmware (ESP-IDF) and the cartridges in C; firmware/README.md
tools/jsc/                  the compiler: a cartridge's JavaScript to C for the console; tools/firmware.js is npm run firmware
docs/                       the roadmap, the console spec, the port notes, and design, art, audio, handheld and cartridge API notes
tools/                      the asset tools, the unit checks, the lint, the replays, the AI, head to head and timing checks, and the smoke test
art/source/                 painted key art and cut-outs (not loaded by the game)
CLAUDE.md                   project context for AI-assisted work
```

Cartridge 03 is the first one written against the console API rather than against a canvas, so it is the pattern to copy. Its assets are all produced by `tools/build-mileage.js` from text and string-grid sources under `games/mileage/src/`: the palette bands, the tile atlas, eight track layouts, the vehicle table and every sprite heading. Edit a source and run the tool. `games/mileage/assets.js` carries a do not edit header and a hand edit is overwritten by the next build.

## Develop

The web page is the emulator for an ESP32-S3 handheld, which is the actual product. Read `CLAUDE.md` (prime directive) and `docs/ROADMAP.md` before adding anything to a game: cartridges may only use what the console can do.

There is no build step. Edit a file, refresh. To add a game, read `docs/CARTRIDGE-API.md`, drop `games/<id>/game.js` in, and add one `<script src>` line to `index.html`.

Optional checks need Playwright:

```
npm install
npx playwright install chromium
npm test              # lint, shim golden frame, the C goldens, then boots the ROM and every cartridge
npm run sheet         # renders the Red Tape sprite sheet to tools/sprite-sheet.png
```

Cartridge 03 has its own tools. These need no browser:

```
npm run build-mileage   # sources to games/mileage/assets.js, with a budget report
npm run test-mileage    # 375 unit checks: the money model, the tracks, the assets, the pure rules, the manual
node tools/fixtures.js  # eight deliberately broken tracks, each rejected by name
node tools/sheet-mileage.js   # every sprite heading, and all eight tracks, as PNGs
```

These drive the page in headless Chromium and measure the game as played:

```
npm run replay        # the desk race golden and the camera fairness baseline; --write to remint
npm run gp-check      # a whole championship on a fixed tape, its golden and the computation it must reach
npm run ai-check      # forty AI races: laps banked, rescues, carries, pickups, lead changes, who wins
npm run assess-check  # the head to head against every rival, from fixed seeds; --profile K for the driver
npm run timing        # update and draw times in the browser, indicative only
npm run tour          # a first-time championship with an idle player at real speed, every screen photographed; add "assess" for the duel or "single" for a single race
```

`build-mileage` is deterministic: the same sources produce a byte identical `assets.js`, and it exits non zero with a named error rather than writing something wrong. It also refuses a track whose speed camera, ULEZ gantry or congestion zone count disagrees with the table in `docs/DESIGN.md`, which is what stops the championship arithmetic drifting.

Cartridge 05's art is painted rather than drawn as grids: every fighter, stage and effect is a Nano Banana Pro painting (the prompts are in `art/source/final-demand/PROMPTS.md`, the paintings stay out of git) that `tools/fighter_art.py` keys, shrinks and gives a palette. Anyone picking the cartridge up should start with `docs/DESIGN.md`.

```
npm run final-demand-art -- fighter excel   # a fighter's pose sheets -> its indexed atlas; also stage, fx, cover, logo, idlebase, idlevideo
npm run build-final-demand              # src -> assets.js and the fighter and stage banks, with each fight's working set against the console's 1 MB
npm run test-final-demand               # the generated files, the tables, the pure rules and headless matches
npm run arcade-difficulty-check-final-demand # saved Story/Standard/Expert ladders, legacy records and earned endings
npm run pause-rival-check-final-demand  # paused rival files, boss counters and frozen combat
npm run heavy-check-final-demand        # all six fighters: heavy contact, guard, range and punish windows
npm run heavy-clearance-check-final-demand # Shell: rising and falling rivals clear the pincer
npm run fight-check                   # every pairing AI against AI; --quick is part of npm test
```

The firmware's C runs on the laptop too (`firmware/README.md`). These need make and a C compiler, and no board or browser; the host checks skip with a note where there is no compiler:

```
npm run host-check                    # the C console's menu and test frame against their goldens
npm run host-replay-evaders           # the C Paper Storm against the golden it was ported to (frozen while the web version is reworked)
npm run host-replay-evaders -- --wide # and against the JS run headless, twelve setups, every quarter and boss
npm run host-replay-mileage           # the C Mileage Allowance against both goldens
npm run host-replay-mileage -- parity # and against the JS run headless, seven scenarios the goldens do not reach
npm run host-replay-shoebox            # the C Shoebox against its JS run headless, ten tapes, 78,400 ticks (no golden)
npm run host-replay-red-tape       # the C Red Tape against its JS run headless, ten tapes, 112,900 ticks (no golden);
                                      # fails until the C has the story screens, see docs/PORTS.md
npm run sim-evaders                   # cartridge 02 headless under node with the real shim (sim-mileage for 03, sim-shoebox for 04)
npm run build-shoebox                  # cartridge 04's tables, taken out of the running game.js, to firmware/cartridges/shoebox
npm run build-red-tape             # the same for cartridge 01, to firmware/cartridges/red-tape; not until the C has the story screens
npm run hid-test                      # the keyboard host's report map reader against three kinds of keyboard
npm run snd-test                      # the chip synth rendered and measured: pitch, level, decay, sequence timing
npm run adpcm-test                    # builds the music decoder's check against ffmpeg, which build-music runs
npm run build-music                   # the emulator's MP3s -> the console's music (IMA ADPCM WAV) in firmware/sdcard; needs ffmpeg
```

`npm test` runs the host check and the first two replays. The Shoebox replay takes two to three minutes and the Red Tape one about fifteen, so each is its own script and not part of `npm test`; run one after touching the console core or that cartridge on either side.

With the board on the desk:

```
python3 tools/board-shot.py /dev/ttyACM0 shot.png   # the frame the console prints on F12, as a PNG
python3 tools/fake-ble-keyboard.py "right:200 wait:300 enter:200"   # a Linux machine posing as a Bluetooth LE keyboard;
                                                    # needs BlueZ and the adapter unblocked (rfkill unblock bluetooth) and powered
python3 tools/serial-pad.py --log board.log        # this keyboard as the console's pad over the USB cable: arrows, and A S D F or Z X C V
make -C tools/windows-pad                          # the same on Windows: Hocus Pad, an .exe with remappable keys (needs mingw-w64)
npm run sd-sync                                    # firmware/sdcard onto the console's microSD card over the USB cable
```

## Credits and rights

The games are by socreative and komsky, with the engine's battery, power and button drivers by graemejob. Each game's `games/<id>/cart.json` names its makers and the AI models that helped make it, and `CREDITS.md` gathers them.

Licence: CC BY-NC 4.0 (`LICENSE`), code, pixel art, paintings and music alike. You may share and adapt the games for non-commercial use if you credit the authors, link to the licence and say what you changed. The few files that come from the Hocus Pocket starter keep its Apache License 2.0; `NOTICE` lists them.

Final Demand has an original, sample-free score generated from its own note and arrangement tables with `npm run compose-final-demand`. The other music was made with Suno on a paid plan. The painted art of Final Demand, Paper Storm and Red Tape was made with Nano Banana image models (prompts under `art/source/`).

Streets of Rage, Verytex, Micro Machines, Pac-Man, Kunio-kun no Nekketsu Soccer League and the 1990s arcade fighters inspired the genres. No assets, names, sprite designs, mazes or track layouts from any of them are used.
