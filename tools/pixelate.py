#!/usr/bin/env python3
"""
Turn painted art into palette-limited pixel art that matches the game's sprites.

  # cut a character out of a painting, pixelate to 100 px tall, flat shading, 20 colours
  python tools/pixelate.py art/source/key-art.png games/red-tape/img/hero.png --cut --crop 470,60,1100,896 --height 100 --colors 20

  # a full-screen splash with ordered dither, 42 colours, a touch larger than the screen for panning
  python tools/pixelate.py art/source/key-art.png art/splash.png --size 336x252 --colors 42 --bayer --reserve 2BF0A0,8CFFD1,C0392B,E8C232

  # mend a sprite this tool made: clear a scrap of background the cut left on it and redraw the outline.
  # The title hero had the street between his legs (cobbles and a sheet of paper); this took it off.
  python tools/pixelate.py games/red-tape/img/hero.png games/red-tape/img/hero.png --mend --erase "34,89,48,89 33,90,48,90 32,91,48,92 31,93,48,93 30,94,48,94 29,95,48,97 28,98,48,99"

  # the same from a painting on a flat plain background, keyed out instead of cut by rembg
  python tools/pixelate.py art/source/red-tape-victory.png games/red-tape/img/hero-win.png --key 24 --height 110 --colors 22 --reserve C0392B

Needs pillow, numpy, scipy. --cut additionally needs rembg (pip install rembg).
"""
import argparse
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

BAYER4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], dtype=np.float32) / 16.0 - 0.5
OUTLINE = (12, 13, 18, 255)


def hexrgb(s):
    s = s.strip().lstrip("#")
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))


def largest_component(rgba):
    from scipy import ndimage
    alpha = rgba[..., 3] > 0
    lab, n = ndimage.label(alpha)
    if n <= 1:
        return rgba
    sizes = ndimage.sum(alpha, lab, range(1, n + 1))
    keep = lab == (int(np.argmax(sizes)) + 1)
    out = rgba.copy(); out[~keep] = 0
    return out


def key_out(rgba, tol):
    """Clear a flat background: every pixel within tol (summed RGB difference) of the
    border's median colour that is connected to the border. Pale subjects that touch
    the background survive, unlike rembg, which took a white bundle of papers with it."""
    from scipy import ndimage
    rgb = rgba[..., :3].astype(int)
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(border, axis=0)
    near = np.abs(rgb - bg).sum(axis=2) <= tol
    lab, _ = ndimage.label(near)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    out = rgba.copy(); out[np.isin(lab, edge[edge > 0]), 3] = 0
    return out


def trim(rgba):
    ys, xs = np.where(rgba[..., 3] > 0)
    return rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def erase_mask(shape, spec):
    """'x0,y0,x1,y1 x0,y0,x1,y1 ...' in output pixels, both ends inclusive -> the pixels to clear."""
    m = np.zeros(shape, dtype=bool)
    for r in (spec or "").split():
        x0, y0, x1, y1 = [int(v) for v in r.split(",")]
        m[y0:y1 + 1, x0:x1 + 1] = True
    return m


def add_outline(rgba, alpha):
    pad = np.pad(alpha, 1)
    edge = (~alpha) & (pad[:-2, 1:-1] | pad[2:, 1:-1] | pad[1:-1, :-2] | pad[1:-1, 2:])
    rgba[edge] = OUTLINE


def mend(rgba, erase, outline=True):
    """A sprite this tool already made: take its outline off, clear the erase rectangles, put the outline back."""
    rgba = rgba.copy()
    body = (rgba[..., 3] > 0) & ~(rgba == np.array(OUTLINE, dtype=rgba.dtype)).all(axis=2)
    body &= ~erase_mask(body.shape, erase)
    rgba[~body, 3] = 0
    if outline:
        add_outline(rgba, body)
    return rgba


def pixelate(img, size, colors, bayer=False, strength=14, reserve=(), posterize=True, outline=True, erase=None):
    im = img.resize((size[0] * 2, size[1] * 2), Image.LANCZOS).resize(size, Image.LANCZOS)
    rgb = im.convert("RGB")
    rgb = ImageEnhance.Contrast(rgb).enhance(1.1)
    rgb = ImageEnhance.Color(rgb).enhance(1.15)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1, percent=80, threshold=2))
    alpha = np.asarray(im.convert("RGBA"))[..., 3] > 128
    alpha = alpha & ~erase_mask(alpha.shape, erase)

    src = np.asarray(rgb).astype(np.float32)
    if posterize:
        src = (src // 32) * 36.4
    base = Image.fromarray(np.clip(src, 0, 255).astype(np.uint8))

    n_pal = max(2, colors - len(reserve))
    q = base.quantize(colors=n_pal, method=Image.MEDIANCUT, dither=Image.NONE)
    pal = q.getpalette()[: n_pal * 3]
    for c in reserve:
        pal += list(c)
    palimg = Image.new("P", (1, 1)); palimg.putpalette(pal + [0] * (768 - len(pal)))

    work = np.asarray(rgb).astype(np.float32)
    if bayer:
        h, w = work.shape[:2]
        tile = np.tile(BAYER4, (h // 4 + 1, w // 4 + 1))[:h, :w]
        work = work + tile[..., None] * strength
    work = Image.fromarray(np.clip(work, 0, 255).astype(np.uint8))
    out = np.asarray(work.quantize(palette=palimg, dither=Image.NONE).convert("RGB"))
    rgba = np.dstack([out, (alpha * 255).astype(np.uint8)])

    if outline and not alpha.all():
        add_outline(rgba, alpha)
    return rgba


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("dst")
    ap.add_argument("--crop", help="x0,y0,x1,y1 in source pixels, applied first")
    ap.add_argument("--cut", action="store_true", help="remove the background with rembg, keep the largest piece")
    ap.add_argument("--key", type=int, metavar="TOL", help="remove a flat background by flood fill from the edges, within TOL of its colour (summed RGB), keep the largest piece; instead of --cut")
    ap.add_argument("--size", help="WxH output, aspect forced by centre crop")
    ap.add_argument("--height", type=int, help="output height, width follows the source aspect")
    ap.add_argument("--colors", type=int, default=24)
    ap.add_argument("--bayer", action="store_true", help="4x4 ordered dither instead of flat shading")
    ap.add_argument("--strength", type=float, default=14)
    ap.add_argument("--reserve", default="", help="comma separated hex colours guaranteed in the palette")
    ap.add_argument("--no-outline", action="store_true")
    ap.add_argument("--erase", help="'x0,y0,x1,y1 ...' rectangles in output pixels, ends inclusive, cleared before the outline goes on: scraps of background the cut left attached")
    ap.add_argument("--mend", action="store_true", help="src is a sprite this tool made: only apply --erase and redraw the outline")
    a = ap.parse_args()

    img = Image.open(a.src).convert("RGBA")
    if a.mend:
        out = mend(np.asarray(img), a.erase, outline=not a.no_outline)
        Image.fromarray(out).save(a.dst)
        print(a.dst, out.shape[1], "x", out.shape[0], "mended, opaque pixels:", int((out[..., 3] > 0).sum()))
        return
    if a.crop:
        x0, y0, x1, y1 = [int(v) for v in a.crop.split(",")]; img = img.crop((x0, y0, x1, y1))
    if a.cut:
        from rembg import remove, new_session
        img = remove(img, session=new_session("isnet-general-use"))
        img = Image.fromarray(trim(largest_component(np.asarray(img).copy())))
    if a.key is not None:
        img = Image.fromarray(trim(largest_component(key_out(np.asarray(img).copy(), a.key))))
    if a.size:
        w, h = [int(v) for v in a.size.lower().split("x")]
        sw, sh = img.size
        if sw / sh > w / h:
            nw = int(sh * w / h); x0 = (sw - nw) // 2; img = img.crop((x0, 0, x0 + nw, sh))
        else:
            nh = int(sw * h / w); y0 = (sh - nh) // 2; img = img.crop((0, y0, sw, y0 + nh))
        size = (w, h)
    elif a.height:
        size = (round(img.size[0] * a.height / img.size[1]), a.height)
    else:
        size = img.size
    reserve = [hexrgb(s) for s in a.reserve.split(",") if s.strip()]
    out = pixelate(img, size, a.colors, bayer=a.bayer, strength=a.strength, reserve=reserve, outline=not a.no_outline, erase=a.erase)
    Image.fromarray(out).save(a.dst)
    print(a.dst, out.shape[1], "x", out.shape[0], "colours:", len({tuple(p) for p in out.reshape(-1, 4) if p[3]}))


if __name__ == "__main__":
    main()
