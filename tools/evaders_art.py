#!/usr/bin/env python3
"""Paper Storm' painted art: a painting on flat magenta to an indexed sprite.

    python3 -I tools/evaders_art.py sprite boss-glider art/source/paper-storm/glider-a.png --w 88 --colors 28
    python3 -I tools/evaders_art.py sprite logo art/source/paper-storm/logo-a.png --w 236 --colors 40
    python3 -I tools/evaders_art.py sheet scheme- art/source/paper-storm/schemes-a.png --cols 4 --rows 2 \
        --names shell,yacht,crypto,umbrella,van,loan,nudge,carousel --size 22 --colors 8

The bosses, the title logo and the menu cover of cartridge 02 are painted (Nano Banana,
through the owner's Higgsfield account; every prompt is in art/source/paper-storm/PROMPTS.md
and the paintings stay out of git). This turns one into the file the build reads,
games/paper-storm/src/art/<name>.png: an 8 bit indexed PNG, index 0 clear, index 1 the ink
of the outline, the rest the painting's own colours from dark to light. The build
(tools/build-paper-storm.js) places those colours in the cartridge's boss band and loads
them when the sprite is about to be drawn, so each painting has its own palette.

The steps are tools/fighter_art.py's, whose helpers this imports: key the magenta out,
pull its spill off the edges, shrink by area on premultiplied colour so no magenta bleeds
into the rim, choose the colours by k-means in Lab with no dither (a dithered sprite
crawls when it moves), drop stray pixels, draw a one pixel outline. A picture of the
result at six times the size goes to tools/evaders-preview/.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import numpy as np
from PIL import Image

from fighter_art import cleanup, despill, key_mask, kmeans_palette, nearest, outline, save_indexed, srgb_to_lab

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "games", "paper-storm", "src", "art")
PREVIEW = os.path.join(ROOT, "tools", "evaders-preview")
INK = np.array([12, 13, 18], dtype=np.uint8)


def cut(path):
    """The painting's subject: (rgb, mask) cropped to its bounding box."""
    rgb = np.asarray(Image.open(path).convert("RGB"))
    mask = key_mask(rgb)
    rgb = despill(rgb, mask)
    ys, xs = np.where(mask)
    if not len(ys):
        sys.exit("evaders_art: " + path + " is all background")
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    return rgb[y0:y1, x0:x1], mask[y0:y1, x0:x1]


def shrink(rgb, mask, w, h):
    """Area shrink on premultiplied colour: (rgb, solid) at w by h."""
    a = mask.astype(np.float64)
    pre = rgb.astype(np.float64) * a[..., None]
    big = (w * 3, h * 3)

    def down(arr):
        im = Image.fromarray(arr.astype(np.float32), "F")
        if im.size[0] > big[0]:
            im = im.resize(big, Image.Resampling.BOX)
        return np.asarray(im.resize((w, h), Image.Resampling.BOX), dtype=np.float64)

    cover = down(a)
    chans = [down(pre[..., c]) for c in range(3)]
    out = np.stack(chans, axis=-1) / np.maximum(cover, 1e-6)[..., None]
    return np.clip(np.round(out), 0, 255).astype(np.uint8), cover >= 0.5


def gain(rgb, g):
    """Lift a painting that would sit too dark on the game's ground: scale toward white in linear light."""
    if g == 1.0:
        return rgb
    c = (rgb.astype(np.float64) / 255.0) ** 2.2
    return np.clip(np.round(255.0 * np.clip(c * g, 0, 1) ** (1 / 2.2)), 0, 255).astype(np.uint8)


def cmd_sprite(args):
    rgb, mask = cut(args.src)
    rgb = gain(rgb, args.gain)
    sh, sw = mask.shape
    w = args.w
    h = args.h if args.h else max(1, int(round(sh * w / sw)))
    small, solid = shrink(rgb, mask, w, h)
    k = args.colors
    pal = kmeans_palette(small[solid], k)
    idx = np.zeros((h, w), dtype=np.uint8)
    idx[solid] = nearest(small[solid], srgb_to_lab(pal)) + 2
    idx = cleanup(idx)
    canvas = np.zeros((h + 2, w + 2), dtype=np.uint8)      # room for the outline
    canvas[1:-1, 1:-1] = idx
    canvas = outline(canvas)
    full = np.vstack([np.array([[255, 0, 255]], dtype=np.uint8), INK[None, :], pal])
    path = os.path.join(OUT, args.name + ".png")
    save_indexed(path, canvas, full, transparent0=True)
    os.makedirs(PREVIEW, exist_ok=True)
    shown = np.zeros((h + 2, w + 2, 3), dtype=np.uint8)
    shown[...] = (40, 44, 56)
    shown[canvas > 0] = full[canvas[canvas > 0]]
    Image.fromarray(shown, "RGB").resize(((w + 2) * 6, (h + 2) * 6), Image.Resampling.NEAREST).save(os.path.join(PREVIEW, "art-" + args.name + ".png"))
    print("evaders_art: %s is %d by %d in %d colours and the ink, from %s" % (os.path.relpath(path, ROOT), w + 2, h + 2, len(pal), os.path.relpath(args.src, ROOT)))


def quantise(small, solid, k, w, h):
    """An indexed sprite on a canvas two bigger than the subject: 0 clear, 1 ink, the colours from 2."""
    pal = kmeans_palette(small[solid], k)
    idx = np.zeros((h, w), dtype=np.uint8)
    idx[solid] = nearest(small[solid], srgb_to_lab(pal)) + 2
    idx = cleanup(idx)
    canvas = np.zeros((h + 2, w + 2), dtype=np.uint8)
    canvas[1:-1, 1:-1] = idx
    return outline(canvas), np.vstack([np.array([[255, 0, 255]], dtype=np.uint8), INK[None, :], pal])


def cmd_sheet(args):
    """A sheet of subjects in a grid, cut into one sprite each. A subject is every painted
    piece whose middle falls in its cell, so a wing that strays over the line still belongs."""
    from scipy import ndimage
    rgb = np.asarray(Image.open(args.src).convert("RGB"))
    mask = key_mask(rgb)
    rgb = despill(rgb, mask)
    H, W = mask.shape
    names = args.names.split(",")
    if len(names) != args.cols * args.rows:
        sys.exit("evaders_art: %d names for a sheet of %d by %d" % (len(names), args.cols, args.rows))
    lab, n = ndimage.label(ndimage.binary_dilation(mask, iterations=6))
    boxes = [None] * len(names)
    for i, sl in enumerate(ndimage.find_objects(lab)):
        part = (lab[sl] == i + 1) & mask[sl]
        if part.sum() < 60:
            continue
        cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2
        cell = min(args.rows - 1, int(cy * args.rows / H)) * args.cols + min(args.cols - 1, int(cx * args.cols / W))
        b = boxes[cell]
        box = [sl[0].start, sl[0].stop, sl[1].start, sl[1].stop]
        boxes[cell] = box if b is None else [min(b[0], box[0]), max(b[1], box[1]), min(b[2], box[2]), max(b[3], box[3])]
    os.makedirs(PREVIEW, exist_ok=True)
    strip = []
    for name, b in zip(names, boxes):
        if b is None:
            sys.exit("evaders_art: nothing painted in the cell of " + name)
        sub, m = rgb[b[0]:b[1], b[2]:b[3]], mask[b[0]:b[1], b[2]:b[3]]
        ys, xs = np.where(m)
        sub, m = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1], m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        sh, sw = m.shape
        scale = args.size / max(sh, sw)
        w, h = max(1, int(round(sw * scale))), max(1, int(round(sh * scale)))
        small, solid = shrink(sub, m, w, h)
        canvas, full = quantise(small, solid, args.colors, w, h)
        box = np.zeros((args.size + 2, args.size + 2), dtype=np.uint8)       # every sprite of the sheet on the same canvas, centred
        oy, ox = (args.size - h) // 2, (args.size - w) // 2
        box[oy:oy + h + 2, ox:ox + w + 2] = canvas
        save_indexed(os.path.join(OUT, args.prefix + name + ".png"), box, full, transparent0=True)
        shown = np.zeros((args.size + 2, args.size + 2, 3), dtype=np.uint8)
        shown[...] = (40, 44, 56)
        shown[box > 0] = full[box[box > 0]]
        strip.append(shown)
    Image.fromarray(np.hstack(strip), "RGB").resize((len(strip) * (args.size + 2) * 6, (args.size + 2) * 6), Image.Resampling.NEAREST).save(os.path.join(PREVIEW, "art-" + args.prefix + "sheet.png"))
    print("evaders_art: %d sprites of %d by %d in %d colours and the ink, %s*.png, from %s" % (len(names), args.size + 2, args.size + 2, args.colors, os.path.join("games/paper-storm/src/art", args.prefix), os.path.relpath(args.src, ROOT)))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sp = sub.add_parser("sprite", help="a painting on magenta to one indexed sprite")
    sp.add_argument("name", help="the file's name under games/paper-storm/src/art, without .png")
    sp.add_argument("src", help="the painting")
    sp.add_argument("--w", type=int, required=True, help="the subject's width in pixels, before the outline")
    sp.add_argument("--h", type=int, default=0, help="its height; left out, the painting's proportions decide")
    sp.add_argument("--colors", type=int, default=32, help="how many colours besides the ink (at most 62)")
    sp.add_argument("--gain", type=float, default=1.0, help="brighten (above 1) or darken the painting before its colours are chosen")
    sp.set_defaults(fn=cmd_sprite)
    sh = sub.add_parser("sheet", help="a grid of subjects on magenta to one sprite each, all on the same square canvas")
    sh.add_argument("prefix", help="the files are <prefix><name>.png under games/paper-storm/src/art")
    sh.add_argument("src", help="the painting")
    sh.add_argument("--cols", type=int, required=True)
    sh.add_argument("--rows", type=int, required=True)
    sh.add_argument("--names", required=True, help="the subjects in reading order, comma separated")
    sh.add_argument("--size", type=int, default=22, help="the longer side of a subject in pixels, before the outline")
    sh.add_argument("--colors", type=int, default=8, help="colours a sprite besides the ink")
    sh.set_defaults(fn=cmd_sheet)
    args = ap.parse_args()
    if not 2 <= args.colors <= 62:
        sys.exit("evaders_art: --colors must be 2 to 62")
    args.fn(args)


if __name__ == "__main__":
    main()
