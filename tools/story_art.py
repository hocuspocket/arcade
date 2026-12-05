#!/usr/bin/env python3
"""
Story art for cartridge 01, Red Tape.

  python3 tools/story_art.py

Pixelates every painting in art/source/story/<key>.png (keys l1a to l4b, e1 and e2,
generated in Nano Banana Pro from the prompts in docs/ART.md) into
games/red-tape/img/story/<key>.png: 336 x 184, a 4x4 ordered dither, 40 colours with
the sign's neon, the tie's red and the hi-vis kept. It keys the victory pose out of the flat grey
background of art/source/red-tape-victory.png into games/red-tape/img/hero-win.png, 110 px tall,
flat, 22 colours, like the title hero. Then it writes games/red-tape/story.js, the
generated list of which panels, which pose and which jingle (audio/filed.mp3) exist, so
the cartridge only ever asks for files that are there. Run it again after adding art;
never edit story.js by hand. A source that is missing keeps its in-game stand-in.

Needs pillow, numpy and scipy.
"""
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "art", "source", "story")
GAME = os.path.join(ROOT, "games", "red-tape")
OUT = os.path.join(GAME, "img", "story")
PIXELATE = os.path.join(ROOT, "tools", "pixelate.py")
KEYS = ["l1a", "l1b", "l2a", "l2b", "l3a", "l3b", "l4a", "l4b", "e1", "e2"]
RESERVE = "2BF0A0,8CFFD1,C0392B,E8C232"
VICTORY_SRC = os.path.join(ROOT, "art", "source", "red-tape-victory.png")
VICTORY_OUT = os.path.join(GAME, "img", "hero-win.png")
MANIFEST = os.path.join(GAME, "story.js")


def run(args):
    print("  " + " ".join(os.path.relpath(a, ROOT) if os.path.isabs(a) else a for a in args[1:]))
    subprocess.run([sys.executable, PIXELATE] + args[1:], check=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    panels = []
    for key in KEYS:
        src = os.path.join(SRC, key + ".png")
        dst = os.path.join(OUT, key + ".png")
        if os.path.exists(src):
            run(["pixelate", src, dst, "--size", "336x184", "--colors", "40", "--bayer", "--reserve", RESERVE, "--no-outline"])
        if os.path.exists(dst):
            panels.append(key)
    hero_win = False
    if os.path.exists(VICTORY_SRC):
        run(["pixelate", VICTORY_SRC, VICTORY_OUT, "--key", "24", "--height", "110", "--colors", "22", "--reserve", "C0392B"])
    hero_win = os.path.exists(VICTORY_OUT)
    filed = os.path.exists(os.path.join(GAME, "audio", "filed.mp3"))
    body = json.dumps({"panels": panels, "heroWin": hero_win, "filed": filed})
    with open(MANIFEST, "w") as f:
        f.write("// GENERATED FILE. DO NOT EDIT. Produced by tools/story_art.py.\n")
        f.write("// Which story paintings, which victory pose and which jingle exist for cartridge 01.\n")
        f.write("var RED_TAPE_ART = " + body + ";\n")
    missing = [k for k in KEYS if k not in panels]
    print("story_art: %d of %d panels, victory pose %s, jingle %s. Wrote %s"
          % (len(panels), len(KEYS), "yes" if hero_win else "no", "yes" if filed else "no", os.path.relpath(MANIFEST, ROOT)))
    if missing:
        print("  still drawn in-game until their paintings exist: " + ", ".join(missing))


if __name__ == "__main__":
    main()
