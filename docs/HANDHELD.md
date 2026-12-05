# Handheld notes

The browser ROM is the emulator; the ESP32-S3 handheld is the product. The plan, budgets and open decisions are in `ROADMAP.md`; this file is the inventory of what ports and the early porting notes, written before there was firmware. Where a note has since been decided or measured it says so; what was built is in `firmware/README.md` and `PORTS.md`. Everything about the browser build was chosen to port to a 320x240 device without redesign.

## What ports directly

- **The shell is the firmware.** Boot, slot scan, menu, input, mute, per-game launch and teardown are already separated from the games. On a device, the shell is the one binary; cartridges are the game modules it loads.
- **Resolution and layout.** All coordinates are screen pixels. Both games size themselves to 320x240 with fixed bands.
- **Tick rate.** Fixed 60 Hz with an accumulator. On a 30 Hz panel run two updates per frame; do not change constants.
- **Sprites.** `POSES` (Red Tape) and the head/body grids (Shoebox) are plain string grids. A short script turns them into indexed PNGs or C arrays with the outline baked in. Four palettes x 16 poses x 2 facings is a few KB.
- **Font.** `G` is a 5x7 bitmap font, 6 px advance. Export as a 1-bit strip.
- **Backgrounds.** Deterministic from a seed, so either port the drawing code or run once in the browser and save the two Red Tape layer canvases as PNGs (1280x152 near, ~900x152 far). Shoebox's maze cache is 312x204.
- **Tuning.** `TUNE`, `ATK`, `TYPES`, `WAVES`, `MAZE_SRC` are data. Keep them in one header per game.

## Decisions for the device

- **Audio.** Decided 2026-10-02 (ROADMAP D3): IMA ADPCM in a WAV file, mono, 22.05 kHz, full length, on the console's microSD card and not in flash, made from the emulator's MP3s by `tools/build-music.js`. The eight tracks that exist are about 19 minutes and 11.8 MB. Effects are the chip synth.
- **Input mapping.** D-pad, four face buttons in a diamond (A bottom, B right, C left, D top; in Red Tape A hit, B jump, C serve), Start, Select mute, a Home or Menu button to exit a game. Keep the 8-tick press buffers; they matter more on a laggy panel.
- **Scaling.** 320x240 panel is 1x. 640x480 is 2x. Anything else letterboxes at 1x rather than stretching. The browser build's mobile mode is the one exception, by the owner's choice: on a phone it fills the height at whatever fractional scale that takes, since a 1x letterbox would waste half the screen. The device does not do this.
- **Persistence.** Shoebox keeps a best score in localStorage. On the device it is one 256 byte save blob per cartridge in NVS (`firmware/main/hal_save.c`).

## Suggested runtimes

- **Linux handhelds** (RG35XX family, Miyoo, Anbernic with PortMaster), not the path taken (ROADMAP section 8): a kiosk browser or webview pointed at `index.html` is the zero-effort path. If too heavy, Love2D or SDL2 in C; the code is data plus state machines and ports mechanically. PortMaster already ships Love2D.
- **ESP32 / RP2040 class** with a 320x240 SPI TFT: no browser, but the sprite and font data fit trivially and the game state is tiny. Music needs a DAC and a streaming decoder. This is the path taken: an ESP32-S3, with all five cartridges in C in `firmware/`.

## Performance envelope

Worst case per frame: 2 layer blits, ~200 sprite blits, ~30 text glyphs, a few hundred 1-pixel rects for neon and lights. A 2010-era phone runs it at 60 fps. Anything that can blit a 320x240 frame at 60 Hz can run this. Measured on the ES3N28P on 2026-10-02: the tick holds 60, but its SPI panel takes about 30 ms for a whole frame at 40 MHz, so a game that moves the whole screen shows about 30 frames a second and one that changes little of it shows 60 (ROADMAP D5).
