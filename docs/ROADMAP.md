# Roadmap: from browser proof of concept to the Hocus Pocket console

Draft 1, 2026-09-17. This is the plan for turning the two browser games into a handheld. Read `CLAUDE.md` first: its prime directive is the short version of everything here.

## Where the phases stand (2026-10-02)

The phases below are in the order they were planned. The owner asked for the arcade on the ES3N28P on 2026-10-02, which moved the ports ahead of Phase 1, so the work has not followed that order. Details are in `firmware/README.md` and `docs/PORTS.md`.

| Phase | State |
|---|---|
| 0. Freeze the contract | `docs/CONSOLE-SPEC.md` is written. D1, D3 and D6 are resolved. D2, D4 and D5 are being worked to on their recommendations and D7 to D9 are open. |
| 1. True emulator | Not started. Red Tape and Shoebox still draw on a canvas, with floats; the three later cartridges speak the shim. |
| 2. Firmware skeleton | Done on the ES3N28P: the shell, video over SPI at 40 MHz with unchanged strips skipped, the chip synth, the music from the SD card, a Bluetooth LE keyboard or the serial pad as the ten buttons, saves in NVS. The tick is 60; a game that moves the whole screen shows about 30 frames a second (D5). The keyboard host has not met a physical keyboard yet, and nine GPIO buttons exist only on the DevKitC. |
| 3. Port Shoebox | On the device in slot 04, ahead of Phase 1: held to its JavaScript run headless and not to a golden, with its floats as doubles. Paper Storm, Mileage Allowance and Goal Seek, written for the shim, are in slots 02, 03 and 05 and the first two match the emulator's goldens in state and pixels on every tick. Goal Seek is frozen there: the web replaced it with Final Demand on 2026-11-12, which is not ported yet, and its golden left with its JavaScript. |
| 4. Port Red Tape | On the device in slot 01, on Shoebox's terms. Its draw was 11 to 12 ms against the 8 ms budget; since 2026-12-05 the see-through layers are drawn by their opaque runs, and a play second's worst draw is 7.4 ms at the median (it was 11.7). The story screens and the celebration the JavaScript gained on 2026-10-02 came to the C on 2026-12-05, held to the JavaScript on ten tapes (`docs/PORTS.md`, 01), and played through four seasons on the ES3N28P the same day at 60 ticks a second., and its story paintings and victory pose came to the console from the SD card the same evening. |
| 5. Flip the source of truth | Not started. Every cartridge but Final Demand exists in JavaScript and in C, and a change is made in both. |
| 6. Make it a product | Under way on the ES3N28P: the boot jingle, the battery read (millivolts, percent, charging and full in the log every second), deep sleep and a standby while charging (`HOCUS_SLEEP`). No case, wiring guide or parts list in the repository yet. |
| 7. New cartridges | All eight games have a slot on the console. The menu holds up to twelve (`SHELL_SLOTS`), so a new cartridge has room. |

## 1. The goal

The product is a handheld built on an **ESP32-S3**: a 320 x 240 screen, a D-pad, four face buttons A, B, C and D, Start and Select, a speaker, and the shell plus cartridges running from flash. `index.html` is the **emulator** for that machine. It is where games get built, played and reviewed (in any browser, or as a claude.ai artifact) before the hardware exists, and it stays the fastest place to develop once the hardware does.

Two rules follow from that and they drive every phase below:

- Nothing goes into a game that the console cannot do.
- Every asset is produced in a form the console can load, by a tool, from one source.

## 2. Where we are (audit of 2026-09-17)

What already ports without change, because the original design aimed at a device:

- The shell (boot, slot scan, menu, input buffers, launch and teardown) is separate from the games. On the device the shell is the firmware and the cartridges are modules it links in.
- Every coordinate is a 320 x 240 screen pixel. Sprites are blitted 1:1.
- The tick is a fixed 60 Hz accumulator; games count ticks, never wall-clock time.
- Sprites are palette-keyed string grids. The 5x7 font is a bitmap. Tuning (`TUNE`, `ATK`, `TYPES`, `WAVES`, `MAZE_SRC`) is plain data.
- Backgrounds (three parallax layers in Red Tape) are generated from a seeded RNG, so the device can either run the same generator or load a baked copy.

What does not port yet. Counts are approximate, from a grep of both cartridges:

| Browser dependency | Shoebox | Red Tape | Replacement |
|---|---|---|---|
| Canvas 2D drawing with CSS colour strings | ~50 rect calls, `drawImage` | ~260 rect calls, `drawImage` | console blits with palette indices |
| `globalAlpha`, `rotate`/`translate` | death spin, one fade | neon halos, shadows, fades | palette effects, pre-rotated frames, dither |
| `getImageData` (outline pass at compile) | no | yes | outline baked by the asset tool |
| Floats in gameplay | speeds 1.45 and 1.34 to 1.70, bob | speeds 0.55 to 1.35, gravity 0.21, friction 0.78 to 0.96 | 24.8 fixed point |
| `Math.random` | 3 sites | 6 sites | seeded xorshift from the API |
| `Math.sin`, `cos`, `sqrt`, `pow` | 4 sites | 6 sites | 256-entry tables, shifts |
| `setTimeout` for sound sequences | 4 | 6 | tick-scheduled sequences |
| WebAudio oscillators for effects | yes | yes | chip-synth channels in the API |
| `<audio>` MP3 music, `setInterval` crossfade | 1 track, 1.2 MB | 3 tracks, 6.7 MB (plus the shell's 0.6 MB menu loop) | stream channel, looped mono ADPCM |
| `localStorage` | best score | no | save API |
| `document.createElement("canvas")` | maze cache, logo, sprite compile | three layers, logo, sprite compile | surfaces owned by the API |
| `location.search` for `?dev` warp keys | no | yes | emulator-only debug flag passed through the API |
| `manual()` returns HTML, `cover()` draws on a ctx | yes | yes | plain text lines, cover via API blits |

None of this is deep. Once the API exists it is a few hundred lines of mechanical replacement, and the same replacement in both games.

## 3. Owner decisions

These are the owner's calls. Each has a recommendation so work can start on that basis; a different answer changes the phases marked.

**D1. Reference hardware. RESOLVED 2026-09-23.** The module on the desk is an ESP32-S3-WROOM-1 N16R8 on a DevKitC style board (16 MB flash, 8 MB octal PSRAM, chip revision v0.1), with a 2.0 inch 240 by 320 SPI TFT, board GMT020-02 v1.1, seven pins and no backlight pin. The bring-up firmware in `firmware/` builds under ESP-IDF v6.0.2, flashes over the native USB port and prints its banner back; `firmware/README.md` has the recipe. The recommendation it met: Recommendation: ESP32-S3 module with 8 MB octal PSRAM and 16 MB flash (WROOM-1 N16R8 class, or N32R8V if the music backlog lands in full), a 2.8 inch 320 x 240 TFT (ILI9341 or ST7789), an I2S amplifier (MAX98357A class) and a small speaker, nine buttons on GPIO (four directions, A, B, C, Start, Select) plus a Home button or Start+Select as the home chord, LiPo with charger. Owner input 2026-09-17: a microSD slot is on the table as the home for external assets (music first, see D3), which relaxes the flash figure and the per-cartridge asset budget for anything that can be streamed; it costs one SPI or SDMMC bus, a FAT driver and a boot-time mount, and it is the reason to prefer a module with the SDMMC pins free. Affects Phase 2 bring-up only; the console profile in section 4 is written so that any board meeting it works. Owner input 2026-11-08: the final console has four face buttons, A, B, C and D, in a diamond (D on top, C left, B right, A at the bottom), so ten buttons in all; the DevKitC has nine wired and D waits for a pin (`PIN_BTN_D` is -1).

Second reference board, 2026-10-02: an LCDWIKI ES3N28P, a 2.8 inch ESP32-S3 display board (16 MB flash, 8 MB octal PSRAM, chip revision v0.2) with a 240 by 320 ILI9341V IPS panel on SPI. It has what the DevKitC lacks: sound (an ES8311 codec, an amplifier, a speaker and a microphone), a microSD slot on SDIO, and a battery charger with a sense pin. It has no pins for nine buttons: the board uses every GPIO but 2, 3, 14 and 21, so its pad is a Bluetooth LE keyboard (section 8). The DevKitC with the GMT020-02 stays the first board; the firmware builds for either (`./build.sh <board>`, `firmware/README.md`). The SD slot holds the music since D3 was resolved (2026-10-02); the battery sense is not used yet.

**D2. Native pixel format.** Recommendation: **8-bit indexed** framebuffer with a 256-entry RGB565 palette. Sprites are already palette keyed, a frame is 76.8 KB so two fit in internal SRAM, and hit flashes, fades and night tints become palette writes. Cost: no true alpha. The neon halos and the 45% shadow become dither or dedicated palette entries. The alternative is RGB565 direct (153.6 KB per frame, PSRAM for the second buffer, alpha possible but slow). Affects the API in Phase 1 and the art rules from now on.

**D3. Music format. RESOLVED 2026-10-02.** The owner's decision: the music lives on the console's microSD card, full length, as IMA ADPCM in a WAV file, mono, 22.05 kHz, about 11 KB a second. The emulator keeps its MP3s; `tools/build-music.js` converts each into the console's form with ffmpeg and holds the console's decoder (`firmware/console/adpcm.c`) to ffmpeg's on every sample, eight tracks and 11.8 MB, and `tools/sd-sync.py` puts them on the card over the USB cable. The card holds `hocus/<cartridge id>/<track>.wav` and `hocus/shell/menu.wav`, and the stream channel plays them on the ES3N28P (`firmware/README.md`, The music). Flash is no longer asked to hold any music. What was weighed: Recommendation: **IMA ADPCM, 22.05 kHz mono**, looped cuts of 16 to 32 bars rather than the full 150 s Suno renders. The decoder is fifty lines, deterministic and licence free. The five tracks in the repo are 8.2 MB of MP3 today; as 30 to 60 s loops at 22 kHz mono ADPCM they are under 2.5 MB, and the whole planned soundtrack stays under 4 MB. Helix MP3 at 64 kbps mono is the fallback if flash gets tight. Owner input 2026-09-17: the alternative to converting is a microSD slot on the console (see D1) with music and other large assets loaded from the card at boot or on demand, which keeps the full-length renders and takes music out of the flash budget entirely; the stream channel in section 4 is written against a byte source, so either path fits it. Affects the stream channel in Phases 1 and 2 and the audio tool.

**D4. Source of truth for game code.** Recommendation: **C is canonical once the firmware exists; the emulator runs the same C compiled to WebAssembly.** Until then, cartridges stay JavaScript written against the console API so the port is a translation, not a redesign. The alternative (JavaScript stays canonical, every game is ported by hand and kept in sync) doubles the cost of every future change and lets the emulator drift from the device. Affects Phase 5 and everything after it; see the note on build steps in section 7.

**D5. Display link.** Recommendation: SPI at 40 MHz with dirty-tile updates (only 16 x 16 tiles that changed are pushed). Full-frame SPI at 40 MHz manages about 32 frames per second, but both games leave most of the screen static most of the time, so dirty tiles reach 60 in practice. If a custom PCB is being made anyway, the 8-bit parallel (i80) interface through the S3's LCD peripheral gives 60 full frames with no tricks. Affects Phase 2.

**D6. Music rights. RESOLVED 2026-09-17.** The Suno plan is paid and the tracks are fully licensed for distribution, including on hardware. Nothing gates Phase 6 on rights. What remains is format only (D3): the MP3 renders do not ship on the console as they are; they are either converted to the console's audio format or loaded as external assets from an SD card.

Three more from the improvement loop on cartridge 03 (2026-09-22), each measured in `docs/DESIGN.md` and none of them a lever the loop would pull on its own.

**D7. Pickup miles and the rank.** The rank is measured against a flawless net that counts laps, finishing bonuses and the deductions, and not the miles a mileage log or a brown envelope adds. With the pickups alive the championship tape, driven flat out past every camera, reconciles a clean claim where it was accepted as filed before. Recommendation: **leave the thresholds** and let the pickups be the margin a person has over the flawless line, since a person also pays for cameras the tape does not lift for; if the clean claim turns out to be easy in play, raise the flawless net by the expected pickup miles in `tools/build-mileage.js` rather than touching the pickups.

**D8. Pickups in the Assessment.** The duel is scored in lights and the rivals now use the pickups they hold, which makes its middle rungs harder for a sloppy driver than they were measured before. Recommendation: **keep them**, because a duel without pickups is a duel on a track with things on it that do nothing, and the rival's use of them is the same as the player's; the rival table is the lever if the ladder needs softening.

**D9. Where the congestion zones sit.** The build keeps a zone at least a set distance off the racing line, and on the car park, the kitchen and the counter that puts it further than half a screen off it, so a player following the line never sees the shortcut exists. Recommendation: **move each zone to within a screen of the line** in the track sources, still off it, so the ring is seen and the choice is real; the build's minimum distance stays.

## 4. The console profile

This is what the emulator emulates and what the firmware implements. The full specification is the Phase 0 deliverable (`docs/CONSOLE-SPEC.md`); the numbers here are the budget it will formalise.

**Video.** 320 x 240, 8-bit indexed, 256-colour palette in RGB565, index 0 transparent in sprites. Operations: clear, rect, horizontal and vertical lines, pixel, sprite blit (with horizontal flip and an optional palette remap), layer blit (a region of a large indexed surface, for scrolling backgrounds), text in the shared 5x7 font at integer scale, clip rectangle, palette set and palette fade. Draw is called once per displayed frame, into a back buffer that the shell swaps.

**Audio.** Four chip channels (two pulse, one triangle or saw, one noise) with note, length and volume envelope, scheduled in ticks from `update()`. One stream channel for music: play, loop, stop, fade in and out, pause with the game. Master volume and mute. Mixed to 22.05 kHz mono 16-bit.

**Input.** Ten buttons: up, down, left, right, a, b, c, d, start, select. In the `held` bitmask and on a replay tape D is bit 9, after Select, so tapes recorded with nine buttons keep their meaning. `held` bitmask sampled once per tick, plus the existing 8-tick press buffer with `take` and `peek`. Home belongs to the shell and never reaches a cartridge.

**Time and randomness.** The tick counter is the only clock. Random numbers come from a seeded 32-bit xorshift in the API. A cartridge can be replayed from a seed and an input log, and the emulator and the device must produce the same frames from the same replay.

**Numbers.** Positions, speeds and accelerations are 24.8 fixed point in 32-bit integers (one pixel is 256 units). Sine and cosine are 256-entry tables. Square root and power only in one-off initialisation, never per tick.

**Storage.** One save blob per cartridge, 256 bytes, read at launch and written on demand. Best scores and settings live there.

**Budgets per cartridge.** Code 256 KB. Static data 64 KB in internal RAM. Heap up to 1 MB in PSRAM (Red Tape's three prerendered layers, up to 1600 px wide by 152 px, are about 650 KB at 8 bits per pixel). Assets 2 MB of flash excluding music; music 8 MB shared by all cartridges (since D3 was resolved on 2026-10-02 the music is on the SD card, so it takes none of the flash). Per tick: `update` under 4 ms, `draw` under 8 ms at 240 MHz, leaving the second core for audio mixing and the display push. Browser figures for cartridge 03, measured on 2026-09-22 with `npm run timing` over 600 ticks of an AI race and indicative only, since a laptop is roughly an order of magnitude faster per integer operation than the S3 and its memory behaves differently: `update` 0.24 to 0.26 ms a tick on The Desk, The Spreadsheet and The Kitchen Table, `draw` 3.0 to 3.4 ms a frame with spikes to 17, 34 and 28 ms. The draw is the number to watch: it is the 336 tile blits of a full-screen scroll plus the present through the shim's per-pixel JavaScript, and a port that keeps a full-screen scroll must do that in C against an 8 ms budget, which is the D5 question again from the other side.

The same tool on the same laptop with nothing else running, later the same day and with the props, the marker and the plaques drawn, read `update` 0.09 to 0.11 ms and `draw` 0.56 to 0.73 ms with spikes to 3 ms, a fifth of the figures above, so the spread between a loaded and a quiet machine is larger than anything the cartridge changed; the browser number is a regression check against itself and nothing more. Cartridge 03's tables, measured the same day from `games/mileage/assets.js` as typed arrays: palette 0.8 KB, tiles 16.8 KB, the eight tracks 32.5 KB, sprites 34.6 KB, 84.6 KB in all, against the 2 MB of flash; the runtime adds a 6 KB checkpoint map for the loaded track and the console's own framebuffer.

**Menu and manual.** `cover()` draws through the same blit API. `manual()` returns an array of plain text lines; the emulator renders them as HTML under the console, the device renders them as a HOW TO PLAY screen.

## 5. Phases

Sizes are relative, not dates: S is days, M is a week or two, L is longer. Each phase has an exit test; the next one does not start until it passes.

### Phase 0. Freeze the contract

Goal: agree what the console is before any more game code is written.

- Take decisions D1 to D5.
- Write `docs/CONSOLE-SPEC.md` from section 4: pixel format, palette rules, the API in both its JavaScript and C signatures, asset file formats, budgets, the replay and golden-frame rule. Written 2026-09-23 against the first firmware; the audio's C signatures were added 2026-10-02 with the audio HAL.
- Record the decisions in the decisions log in `docs/DESIGN.md`.
- `CLAUDE.md` carries the prime directive (done with this roadmap).

Exit: the spec is reviewed by the owner and every open question in it is closed or assigned. Size S.

### Phase 1. Make the web page a true emulator

Goal: the shell implements the console API on an 8-bit framebuffer, and both cartridges use nothing else.

- Shell: framebuffer as a `Uint8Array`, palette to RGB565 to canvas via one `putImageData` per frame; chip synth on WebAudio driven by tick schedules; stream channel on a decoded buffer, which the shell's own menu loop also uses; input, RNG, save and fixed-point helpers in the API.
- Assets: `tools/build-assets.js` reads the string-grid poses, the head and body grids, the font, the palettes, `hero.png` and the music masters, and writes `games/<id>/assets.js` for the emulator and `games/<id>/assets.h` plus a flash blob for the firmware, so both sides carry identical bytes. The outline pass moves from runtime into the tool.
- Shoebox: rects and CSS colours to palette blits; death spin to four pre-rotated frames; sound sequences to tick schedules; `Math.random` to the API; best score to the save API; the maze cache and the gold logotype to API layers; the theme track to the stream channel.
- Red Tape: the same, plus neon halos and shadows as palette or dither effects, floats to 24.8, the three background layers generated into API surfaces, the `LEVELS` table and per-level tracks through the stream channel, the crossfade to the API fade, the `?dev` warp keys behind an API debug flag.
- `tools/portlint.js`: fails `npm test` if a cartridge references `ctx.`, `document`, `window`, `Math.random`, `Date`, `setTimeout`, `setInterval`, `new Audio`, `localStorage` or `fetch`. Every new cartridge inherits the gate.

Exit: `npm test` passes with the lint; both games are winnable; a replay from a fixed seed and input log produces the same frame hashes on two runs; the owner signs off the look of the palette-only effects. Size M, most of it in Red Tape.

### Phase 2. Firmware skeleton

Goal: the console API and the shell running on the reference board, with a test cartridge.

- ESP-IDF 5.x project in `firmware/` in this repo, so tuning tables and assets stay single sourced.
- `hal_video`: framebuffer, palette, blits, dirty-tile push over `esp_lcd`, double buffering.
- `hal_audio`: I2S output, mixer task pinned to core 0, chip synth, ADPCM stream.
- `hal_input`: GPIO with debounce, sampled at the tick.
- `hal_save`: NVS blob per cartridge.
- Shell in C: boot, menu with covers, HOW TO PLAY screen, launch, home, mute.
- The API also builds for the host (SDL2 window or headless) so the golden-frame tests run on a laptop and in CI.
- A test cartridge: bouncing sprite, scrolling layer, text, one tone per button. Measure and record blit throughput, frame push time, audio task headroom, free RAM.

Progress 2026-09-23: `firmware/console/` is the console API in C (video, font, layers, input buffer, save blob, RNG, 24.8 helpers), pure C99 and also built on the host by `tools/host-check.js` against a golden frame; `firmware/main/` has `hal_video` (esp_lcd ST7789 on SPI2, strips of 16 rows through two DMA buffers, unchanged strips skipped), `hal_input` (GPIO, pull-ups, two-tick debounce), `hal_save` (NVS, one 256 byte blob per cartridge, proven across resets by a boot count) and the 60 Hz loop on core 1, with large surfaces in PSRAM through `con_alloc_big`. First numbers on the board, before the panel is wired: tick 60 a second; draw of the test screen 3.1 ms, 4.7 ms with a 640 by 240 layer scrolling over the whole screen from PSRAM; a full frame push 29 to 30 ms at 40 MHz (30 to 32 frames a second, D5's estimate); the test screen with dirty strips 20 to 22 ms (40 to 44 frames a second); 172 KB internal RAM free. The shell is in C too (`firmware/console/shell.c`: boot screen, the five-slot menu with covers and blurbs, HOW TO PLAY from the cartridge's manual lines, launch through a palette fade, Start and Select together for home, an autostart for a console with no buttons yet), and a cartridge is a `cart_t` in `cart.h`; the menu runs at 60 frames a second because only its blinking strip is pushed. Not yet: the audio HAL and mute, one tone per button, and the panel itself, which is soldered next. `firmware/README.md` has the wiring and the recipe.

Progress 2026-10-02, on the ES3N28P (D1). `hal_audio` is done: the console's chip synth in C (`firmware/console/snd.c`, the shim's `con.snd` with the same channels, envelopes and levels, checked on the host by `make -C firmware/host snd-test`) mixed at 22.05 kHz mono on a task on core 0 and sent through the ES8311 to the speaker; a self test with the board's microphone settled the amplifier's polarity and proved the codec, the amplifier and the speaker. Mute is M on the keyboard. All nine inputs, plus home, mute and a frame dump, come from a Bluetooth LE keyboard through a HID host on NimBLE (`hal_kbd`, `hid_map`), run end to end against a Linux machine posing as a keyboard and not yet with a physical one, or from the computer's keyboard over the USB cable (`tools/serial-pad.py`, read by `hal_input`), played with on the board. The display is an ILI9341 through `esp_lcd` at 40 MHz SPI. 80 MHz was tried with a read-back link test and fails: about half the write transactions come back with nearly every pixel wrong (49 to 58 clean rounds of 100, whatever the SPI mode or the chip select's lead), against 40 of 40 clean at 40 MHz, so the firmware uses 80 only if 16 rounds in a row are clean, and this panel stays at 40 (on 2026-11-28 it failed only 2 rounds in 100, passed the 16 on most boots and shifted bands of lines on screen; the trial was removed and the panel runs at 40, fixed). Numbers at 240 MHz, with the tick at 60 a second throughout: a full frame push 29.5 to 31.6 ms; the menu with four covers at 60 frames a second, draw 4.9 to 5.2 ms; Paper Storm in play update 1.3 to 1.9 ms, draw 2.4 to 4.1 ms, 31 to 32 frames a second; Mileage Allowance, a race on The Desk, update 0.6 to 0.9 ms, draw 2.2 to 3.6 ms, 30 to 32 frames a second; Goal Seek, a match, update 0.8 to 1.3 ms, draw 2.5 to 3.9 ms, 28 to 29 frames a second. In play every cartridge is inside the 4 ms update and 8 ms draw budgets; the exceptions are one tick at a Paper Storm stage's start (12 to 14 ms) and Goal Seek's first draw of a match, which paints the whole pitch and took 380 ms once, a one-frame hitch at kickoff to fix later. What holds a full-screen scroller to about 30 frames a second is the 40 MHz link, not the draw: D5 again, and this board has no parallel bus to offer. Free internal RAM with Bluetooth, sound, the USB serial driver and three cartridges is 115 KB, since the present keeps two 32-bit sums per strip instead of a second framebuffer (39 KB with it). Later on 2026-10-02 the stream channel: the audio HAL plays the music from the SD card (D3, resolved), a track a block at a time into a ring in PSRAM, mixed under the chip channels at the shim's level. The right track opened in the menu, Red Tape, Paper Storm and Shoebox; the board's microphone heard it, and heard it stop on mute; half a minute of Paper Storm with every strip pushed every frame drew no shortfall from the card and left the tick and frame rates as they were. Free internal RAM with all five cartridges and the card's host, FAT and tasks is about 64 KB. Not yet: one tone per button in the test cartridge, a physical keyboard and the battery.

Exit: menu on hardware at a steady 60 Hz tick, display at 60 with dirty tiles (or 30 with the numbers recorded), sound on every button, all ten inputs, save round trip. Size L; this is the phase with the unknowns.

### Phase 3. Port Shoebox

Goal: the first real cartridge on the device, and the proof that Phase 1 made the port mechanical.

- Translate `games/shoebox/game.js` to `firmware/cartridges/shoebox/` against the C API. Tuning and `MAZE_SRC` come from the shared data files, not retyped.
- Golden frames: the host build and the emulator must produce identical frame hashes for the same replay.
- Measure `update` and `draw` time and heap on the device against the budgets.

Exit: winnable on hardware with sound, within budget, golden frames match. Record the port effort; it is the evidence for D4. Size M.

Note 2026-10-02: the first cartridges ported were the three written for the shim, Paper Storm, Mileage Allowance and Goal Seek, in `firmware/cartridges/`. All three are line by line translations, held to the emulator's goldens in state and in pixels on every tick by `tools/host-replay-paper-storm.js`, `host-replay-mileage.js` and `host-replay-goal-seek.js`, and to the JS run headless under node beyond the goldens (`--wide`, `parity`). Shoebox followed the same day and is on the device in slot 04, at 60 frames a second, update 0.4 to 0.7 ms, draw 2.2 to 2.8 ms. It predates the shim, so it has no golden: `tools/host-replay-shoebox.js` holds the C to `games/shoebox/game.js` run headless by `tools/sim-shoebox.js`, ten tapes and 78,400 ticks, every tick in state and in frames outside the death's turn and fade. It keeps the JavaScript's floats as C doubles on purpose so the two can be held together; 24.8 on both sides is still Phase 1 work, and the table in section 2 stands. Not yet: the owner's eye and ear on the port's ten visual and audible decisions, among them the death turn as five pre-rotated frames, the death fade as a 4 by 4 ordered dither, the title's veil and the logotype's sheen as baked palette entries, the envelope's hard-edged flap and the sounds on chip channels. All four run on the ES3N28P (numbers under Phase 2 and in `firmware/README.md`), and Red Tape joined them in slot 01 (Phase 4).

`docs/PORTS.md` has, for every port, what it is held to and how to run the check, the JavaScript quirks kept on purpose, what was left out, the memory it takes, the decisions waiting for the owner, and the open items.

### Phase 4. Port Red Tape

Goal: the brawler on the device.

- The three background layers generated at launch into PSRAM by the same seeded generator, per level.
- Music through the stream channel from the `LEVELS` table; fades as on the emulator. (2026-10-02: it does, from the SD card; on the board the attract track gives way to stage1.)
- Same golden-frame and budget gates as Phase 3.

Exit: both levels (eight stretches), the season cards and the rank screen on hardware, budgets met. Size M to L.

Note 2026-10-02: Red Tape is in C in slot 01 and runs on the ES3N28P, with its floats kept as doubles as Shoebox's are. Its battery against the JavaScript run headless is green: ten tapes, 112,900 ticks, every tick matching in state and in every pixel drawn without alpha. Its update is under 1 ms; its draw is 11 to 12 ms against the 8 ms budget, because the mid and front layers are blitted as sprites from PSRAM with a transparency test on every pixel. Details and open items in `docs/PORTS.md`.

### Phase 5. Flip the source of truth

Goal: one implementation per game (D4).

- Build each C cartridge to WebAssembly. The shell loads `games/<id>/cart.wasm` and hands it the framebuffer, palette, input state and audio schedule through the same API.
- `tools/bundle.js` inlines the wasm and assets as base64 into `index.bundled.html`, which is the file that runs from `file://` and as a claude.ai artifact (browsers refuse `fetch` of `.wasm` from `file://`).
- Retire the JavaScript cartridges. They stay in git history; the smoke test and the lint move to the C side.
- CI (GitHub Actions) builds the firmware, the host tests and the wasm on every push and runs the golden frames.

Exit: the emulator plays the wasm builds, frame hashes match the device, and no game logic exists in two places. Size M.

### Phase 6. Make it a product

Goal: something that can be handed to a person.

- Enclosure, battery, charging, brightness and volume, sleep on idle, boot jingle.
- Settings cartridge (volume, day length, reset saves) from the DESIGN backlog.
- D6 was resolved on 2026-09-17, so the music's rights do not gate this phase. The key art's generation terms are still to be checked.

Exit: a unit survives a week of use by someone who did not build it. Size L, mostly hardware.

### Phase 7. New cartridges for slots 03 to 05

Note 2026-10-02: this phase was written when slots 03 to 05 were empty. They are filled: Mileage Allowance in 03 and Goal Seek in 05, with Paper Storm moved to 02 and Shoebox to 04. The three new cartridges were built in the emulator against the shim and then ported, not authored in C. The next cartridge needs a sixth slot: `SLOTS` in `index.html` and in `firmware/main/main.c`.

Note 2026-11-12: slot 05 on the web is now Final Demand, a fighting game built against the shim (`docs/DESIGN.md`). Its painted art is about 3.9 MB against the 2 MB flash budget, so the owner approved (2026-11-08) that on the console each fight's two fighters and its stage load from the SD card, as the music does; one fight's working set is just under the 1 MB `con_alloc_big` limit. It added one call to the API, `gfx.shade` (`docs/CONSOLE-SPEC.md`), for the stage's rim light. Until its port the firmware keeps the C Goal Seek in slot 05.

Note 2026-11-27: the sixth slot exists on the web. `SLOTS` in `index.html` is 6 and the menu shows a row of five covers that slides along, so a seventh needs only its slot block in `tools/smoke.js`. Tax Patrol, a flying game built against the shim, took slot 04 the same day and Shoebox moved to slot 06 (the firmware keeps the old order until the port): a voxel heightmap renderer over a 512 x 512 world bank (about 690 KB of the 2 MB flash budget with its sprites). The firmware's menu is still five (`SHELL_SLOTS`, `firmware/console/shell.c`) and needs the same sliding row before Tax Patrol's port.

Goal: grow the library on the console, not the browser.

- Author in C against the API, play in the emulator through wasm, verify on the device.
- Candidates in cost order from `docs/DESIGN.md`: Double Entry (cheapest, pure tiles), Deadline, Return to Sender.
- Slot 04 is taken: Paper Storm shipped on 2026-09-18 as a fixed formation shooter and was rebuilt on 2026-09-19 as a Verytex-style vertical scroller, both designed for the shim rather than adapted to it. A shooter is the most console-shaped genre there is (a few dozen sprites, one background surface repainted a band at a time, table driven stage scripts and flight paths, chip sound), so it doubled as the proving run for the toolchain this phase depends on: `tools/build-paper-storm.js` (which simulates every flight path with the shim's own sine table before a stage may spawn it), `tools/test-paper-storm.js`, `tools/replay-paper-storm.js`, and `tools/portlint.js` treating every rule as fatal.
- Each new cartridge ships with its golden replay and inside its budget.

Exit per cartridge: the checklist in `docs/CARTRIDGE-API.md`, the lint, the budget, the golden frames. Size M each.

## 6. Rules that apply from today

These mirror `CLAUDE.md` and bind all work in every phase, including the two existing cartridges as they are touched.

1. A feature the console cannot do does not go into a cartridge. Extend the API deliberately if the device can implement it; otherwise drop the feature.
2. Cartridges call only the console API. No canvas, DOM, WebAudio, timers, wall clock, browser storage or network.
3. Assets are produced by `tools/` from a single source into both the emulator and the firmware forms. Generated files are never hand edited.
4. Gameplay is deterministic and integer: tick counts, 24.8 fixed point, seeded RNG, table trigonometry.
5. Emulator chrome (scale buttons, keyboard map, HTML manual, full screen) may use anything the browser offers, but it lives in the shell, outside the API.
6. Every cartridge stays inside the budgets in section 4 and proves it in Phase 3 style measurements once the hardware exists.

## 7. Risks and how the plan handles them

- **Build step versus "no build step".** The page shell stays vanilla and buildless. Phase 5 introduces a build for cartridges (C to wasm) and a bundler for the single-file artifact. That is a deliberate change to the old constraint, justified by D4; the artifact and `file://` cases keep working through `index.bundled.html`.
- **Display bandwidth.** Full-frame SPI is 30 frames per second at best. Dirty tiles are the plan, parallel i80 is the upgrade, and 60 Hz logic on a 30 Hz display is already accepted in `docs/HANDHELD.md`.
- **PSRAM speed for layer blits.** Prerendered layers live in PSRAM, which is slower than SRAM. The performance envelope (three layer blits, about 200 sprite blits, 30 glyphs a frame) is well under what the S3 does at 8 bits per pixel, but Phase 2 measures it before Phase 4 depends on it.
- **Alpha effects lost under 8-bit indexed colour.** The neon halo and the shadow are the two places the games use blending. Both have a palette or dither answer; Phase 1 asks the owner to sign off the result before it is final.
- **Audio jitter.** The mixer runs on its own core with a ring buffer of a few frames; music decoding is ADPCM, which is cheap and constant time.
- **Music licensing.** D6, resolved 2026-09-17: the Suno plan is paid and the tracks are licensed for distribution on hardware.
- **Two codebases in the interim.** Between Phase 1 and Phase 5 a game exists in JavaScript and, once ported, in C. The golden-frame rule keeps them honest, and Phase 5 ends it.

## 8. Deliberately out of scope

- A JavaScript engine on the device. Interpreting the cartridges on an ESP32-S3 at 60 Hz with pixel blits is not realistic, and it would let browser habits back in.
- Touch, Wi-Fi, a second player over a link, over-the-air updates. Nothing in the two games needs them; they can be added to the API later if a game does.
- Bluetooth, except as the pad: on a board with no pins for buttons (the ES3N28P, see D1) a Bluetooth LE keyboard is the pad. It is firmware, outside the API; it feeds the same ten buttons and the shell's home, and no cartridge knows it is there.
- Linux handheld builds (PortMaster, kiosk browsers). `docs/HANDHELD.md` keeps the notes; they are not on this path.
