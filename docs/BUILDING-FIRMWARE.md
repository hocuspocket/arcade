# Building the console firmware

The games are written in JavaScript and played in the browser first. When you
want them on the ESP32-S3 handheld, one command turns them into firmware:

```
npm run firmware
```

This guide covers what to install, how that command works, how to flash a board,
and what to do when it stops. For the deep detail of the firmware itself, see
`firmware/README.md`. For the compiler's own rules, see `tools/jsc/README.md`.

## How it fits together

```
games/<id>/game.js  ──►  tools/jsc (the compiler)  ──►  firmware/cartridges/<id>/*.c  ──►  ESP-IDF  ──►  firmware .bin  ──►  the board
     (you edit this)        JavaScript to C              (generated, never edited)        build            flash
```

You only edit the JavaScript. The C in `firmware/cartridges/tax-patrol/` and
`firmware/cartridges/mileage/` is written by the compiler and starts with a
"GENERATED FILE. DO NOT EDIT." header.

Before it builds anything, the command replays every compiled game through the
laptop's C compiler and compares it with a recording made in the browser (a
"golden"), tick by tick, in game state and in pixels. If the C would play or draw
a single pixel differently, the build stops and says where. The whole run takes
about 35 seconds.

## What you need

| | |
|---|---|
| A Mac or Linux machine | Windows works through WSL. |
| Node.js 20 or newer | Then `npm install` in the repo (it installs Playwright and acorn), and `npx playwright install chromium` once for the browser checks in `npm test`. |
| A C compiler | `xcode-select --install` on a Mac, `sudo apt install build-essential` on Linux. Used for the checks. |
| Python 3 | For the serial tools. Nothing to pip-install. |
| ESP-IDF v6.0.2 | Espressif's toolchain, in `~/esp/esp-idf` (see below). |
| ffmpeg | Only to convert the music for the SD card. `brew install ffmpeg` or `sudo apt install ffmpeg`. |
| A board | The LCDWIKI ES3N28P (2.8 inch, speaker, microSD), or the ESP32-S3 DevKitC with the GMT020-02 panel. Wiring is in `firmware/README.md`. |

### Installing ESP-IDF (once)

```
mkdir -p ~/esp && cd ~/esp
git clone -b v6.0.2 --recursive https://github.com/espressif/esp-idf.git
cd esp-idf && ./install.sh esp32s3
```

The firmware command finds it at `~/esp/esp-idf` by itself. If you put it
elsewhere, set `IDF_PATH` to that folder.

## Quick start

```
git clone <this repo> && cd arcade
npm install
npm run firmware                       # build for the ES3N28P
npm run firmware -- --flash <port>     # build and flash the board on <port>
```

The board's port is `/dev/cu.usbmodem…` on a Mac (`ls /dev/cu.usbmodem*`) and
`/dev/ttyACM0` on Linux. On Linux, add yourself to the `dialout` group once
(`sudo usermod -aG dialout $USER`, then log out and in) so you can open it.

A successful run ends like this:

```
== done in 41 s
   compiled from your JavaScript just now: ledger-on-sea, mileage, tax-patrol
   built from their existing C (not compiled by jsc yet): red-tape, paper-storm, shoebox
```

## The everyday flow

1. **Work on a game in the browser.** Open `index.html`, or run `npx serve .` and
   open the address it prints. Change `games/<id>/game.js`, then refresh.
2. **Check it.** `npm test` runs every check, including a compile of each game by
   jsc. While you work web first, it only warns that a game's console C is behind
   its JavaScript. A real compile error (something jsc cannot turn into C) fails it,
   with the line and what to write instead.
3. **If you changed how a game looks or plays on purpose,** record its golden again
   in the browser, so the check compares against the new behaviour:
   `node tools/replay-tax-patrol.js --write` (or `npm run replay -- --write` for
   Mileage). Do this as part of the web work. `npm test` asks for it too.
4. **When you want it on the console,** run `npm run firmware`, flash, and commit
   the regenerated C under `firmware/cartridges/` with your change.

## `npm run firmware` in detail

| Option | What it does |
|---|---|
| *(none)* | Compile, check, build for the ES3N28P. |
| `--board devkitc` | Build for the DevKitC instead. |
| `--flash <port>` | Flash the board after building. Close the serial pad or any monitor first: only one program can hold the port. |
| `--music` | Also convert the music to the console's format, in `firmware/sdcard/` (needs ffmpeg). |
| `--no-check` | Skip the comparison with the browser goldens. Faster, but you lose the guarantee. |

Its four steps, which you can also run one at a time:

```
npm run jsc -- --all                     # 1. JavaScript to C for every supported game (about 2 s)
npm run host-replay-tax-patrol           # 2. hold Tax Patrol's C to the browser (about a minute with all scenarios)
npm run host-replay-mileage              #    and Mileage's
cd firmware && source ~/esp/esp-idf/export.sh && ./build.sh es3n28p build   # 3. the ESP-IDF build
./build.sh es3n28p -p <port> flash       # 4. flash
```

## Music and the SD card

The music is not in the firmware. It lives on the board's microSD card, as IMA
ADPCM files the console streams. With the card in the board and the board on USB:

```
npm run build-music     # every MP3 in the repo to the console's format, in firmware/sdcard/ (needs ffmpeg)
npm run sd-sync         # copy firmware/sdcard onto the card over the USB cable, skipping what is already there
```

Without the card the games run silently, apart from their chip sound effects.

## Playing on the board

The easiest pad is the computer's own keyboard over the USB cable:
`python3 tools/serial-pad.py`. The arrows are the D-pad, A S D F (or Z X C V) are
A, B, C and D, Enter is Start, Esc goes home and M mutes. A Bluetooth keyboard also
pairs with the ES3N28P by itself, with the same keys. For real buttons, wire an
MCP23017 button pad to the ES3N28P's I2C bus, or nine GPIO buttons to the DevKitC
(`firmware/README.md`, Wiring).

To see how fast a game runs, read the stats line the firmware prints a stats line over USB: the tick rate, the frame rate, and the worst update and draw times. To capture one with nobody at
the desk:

```
python3 tools/serial-pad.py --script "right:150 wait:300 enter:60 wait:1200" --log board.log
```

F12 makes the console print the current frame, and
`python3 tools/board-shot.py board.log shot.png` turns it into a PNG.

## What is on the console today

| Slot | Game | Where its C comes from |
|---|---|---|
| 01 | Red Tape | hand-written C, behind the web version (no story screens yet) |
| 02 | Paper Storm | hand-written C of the game before its rework (frozen) |
| 03 | Mileage Allowance | compiled from the JavaScript by jsc |
| 04 | Tax Patrol | compiled from the JavaScript by jsc (three worlds: the lakes, the harbour city, the Jurassic Coast) |
| 05 | Ledger-on-Sea | compiled from the JavaScript by jsc. It is card 07 on the web, where slot 05 is Final Demand, which jsc cannot compile yet |
| 06 | Shoebox | hand-written C |
| 07 | Goal Seek | hand-written C, held to its three browser goldens. It is card 08 on the web |

The browser's new wheel menu is web only for now; the console shows the earlier
sliding row of cards. On the ES3N28P Tax Patrol's chase view runs at 16 to 22
frames a second and its top view at 24 to 25, the tick at 60 (`docs/PORTS.md`, 04).

## When the build stops

| What it says | What it means and what to do |
|---|---|
| `jsc <game>: … : a … is not in the subset` | The game's JavaScript uses something the compiler cannot turn into C (division with `/`, a decimal number, `switch`, a function used as a value…). The message gives the line and what to write instead. `tools/jsc/README.md` lists the subset. |
| `… does not match the browser` | The C would play or draw differently from the browser. If you changed the game on purpose, record its golden again (`node tools/replay-tax-patrol.js --write`), then rerun. If you did not, it is a compiler bug: keep the output and report it. |
| `cartridge stopped: game.js line N pushes past the room of …` | An array grew past the size jsc gave it. Give that array a `capacity` in `tools/jsc/carts/<game>.json`. |
| `jsc check: game.js line N stores …` | A number the JavaScript keeps outgrew 32 bits (shown by `npm run host-replay-tax-patrol -- check=1`). Mask it in the JavaScript, as the code around it does. |
| `ESP-IDF not found at …` | Install it as above, or set `IDF_PATH`. |
| `the firmware did not build` | The log's path is printed. Most often a stale build folder: delete `firmware/build-<board>/` and rerun. |
| `flashing failed` | Wrong port, or another program (the serial pad, a monitor) holds it. |

## Writing JavaScript the compiler accepts

A game written to the console API (`const con = HOCUS(api)`, as Tax Patrol and
Mileage are) is nearly always compilable already. The rules that matter:

- Whole numbers only: no decimals, and divide with `con.fx.div` or a shift, never `/`.
- Name your functions (`function step() { … }`). Inline functions are fine in
  set-up code, which jsc runs at compile time, but not in code that runs every tick.
- Objects keep their shape: give every field a value when you create the object.
- Arrays that grow use `push`. An array whose size jsc cannot count gets room for
  16 unless you set a `capacity`.
- Strings are for text on the screen: build them with `+`, compare them with `===`.
- No `switch`, `try`, `for…in`, template strings or `this` yet.
- Everything outside the game comes from the console API: drawing, sound, input,
  random numbers, saving.

`npm run jsc -- --check-all` compiles every game without writing anything, and
tells you at once if something is outside the rules.

## Bringing another game under the compiler

1. Add `tools/jsc/carts/<id>.json`. Copy `tax-patrol.json` and change the names,
   the source, the asset files and the output folder.
2. Run `npm run jsc -- <id>` and fix what it reports.
3. Give it a host replay: a `host/Makefile` in its firmware folder built on the
   generic harness (copy `firmware/cartridges/tax-patrol/host/Makefile`), and a
   `verify` command in its config.
4. Add its `.c` files to `firmware/main/CMakeLists.txt` with `-fwrapv`, and its
   cartridge to the slot table in `firmware/main/main.c`.
5. When its replay passes, delete its old hand-written C.

Paper Storm and Final Demand are the next candidates. Final Demand needs a few more
language features in the compiler first (`switch`, inline functions in per-tick
code, lookups by name). Red Tape and Shoebox still draw with the browser's canvas
and use decimals, so they must move to the console API before any compiler can
take them.
