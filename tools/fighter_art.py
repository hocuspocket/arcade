#!/usr/bin/env python3
"""Final Demand's art tool: generated paintings in, console-native indexed art out.

    python3 tools/fighter_art.py stage <id> <painting.png> [--x 0.5]
        A 21:9 stage painting -> games/final-demand/src/stages/<id>.png, 480 x 240,
        128 colours (indices 0 to 127), the build tool adds 128 for the stage band.
        --x picks where the 480-wide window sits across the painting (0 left, 1 right).

    python3 tools/fighter_art.py logo <painting.png> [--width 210]
        The title logo, painted on magenta -> games/final-demand/src/logo.png, at most 16
        colours (the FX band, which the title screen borrows for it).

    python3 tools/fighter_art.py cover <painting.png> [--x 0.5 --y 0.5 --zoom 1]
        The menu card's painting -> games/final-demand/src/cover.png, 46 x 40, at most 44
        colours (a card's band of the console's palette).

    python3 -I tools/fighter_art.py grid <id> <pose-grid.png>
        A transparent boss grid and src/fighters/<id>.grid.json -> the same atlas
        and metadata as fighter. Cell boundaries and semantic aliases are explicit.
    python3 -I tools/fighter_art.py fxgrid <id> <sheet.png> --names <comma-list>
        A transparent prop grid -> indexed FX art, anchored at the base of each prop.
    python3 -I tools/fighter_art.py portraits
        src/portraits.source.json -> eight 40 x 48 portraits in one 127-colour atlas.
    python3 -I tools/fighter_art.py patch <id> <patch-id> <sheet.png>
        A transparent action grid -> supplemental frames in the original fighter palette.
    python3 -I tools/fighter_art.py projectiles <id> <sheet.png>
        A transparent VFX grid -> separate flight and burst loops in the fighter palette.

    python3 tools/fighter_art.py fighter <id>
        Every source the fighter's manifest lists -> games/final-demand/src/fighters/<id>.png
        (an indexed atlas, index 0 transparent, 1 to 48 the fighter's colours) and
        <id>.frames.json (each frame's rectangle and feet anchor, and the mirror palette).
        games/final-demand/src/fighters/<id>.fix.json, if there is one, mends what the
        model got wrong in a sheet without painting it again (see FIX_HELP below).
        See the FIGHTERS section below.

Why it works the way it does, in short: a painting shrunk to sprite size reads best
when it is downscaled by area from far bigger than it lands (no nearest-neighbour
blockiness), sharpened a touch, and given one palette chosen over every frame of the
fighter at once, in a perceptual colour space, so the frames do not shimmer against
each other. Stages are static and take error-diffusion dither; fighters move and do
not, because dither crawls when a sprite animates.

Needs Pillow, numpy and scipy. Run with python3 -I when reading downloaded images.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SRC = os.path.join(ROOT, "games", "final-demand", "src")
ART = os.path.join(ROOT, "art", "source", "final-demand")


# ===== COLOUR =====
def srgb_to_lab(rgb):
    """rgb: (..., 3) uint8 -> (..., 3) float Lab (D65)."""
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T
    xyz = xyz / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16.0 / 116.0)
    return np.stack([116.0 * f[..., 1] - 16.0, 500.0 * (f[..., 0] - f[..., 1]), 200.0 * (f[..., 1] - f[..., 2])], axis=-1)


def kmeans_palette(pixels, k, seed=7, samples=120000):
    """pixels: (n, 3) uint8. A k-colour palette chosen in Lab, each colour the mean RGB of
    its cluster, sorted dark to light so the palette reads in order in a pixel editor."""
    from scipy.cluster.vq import kmeans2
    rng = np.random.default_rng(seed)
    px = pixels if len(pixels) <= samples else pixels[rng.choice(len(pixels), samples, replace=False)]
    uniq = np.unique(px, axis=0)
    if len(uniq) <= k:
        pal = uniq
    else:
        lab = srgb_to_lab(px)
        np.random.seed(seed)
        cent, lab_idx = kmeans2(lab, k, minit="++", iter=30, seed=seed)
        pal = []
        for i in range(k):
            members = px[lab_idx == i]
            if len(members):
                pal.append(members.mean(axis=0))
        pal = np.array(pal)
    pal = np.clip(np.round(pal), 0, 255).astype(np.uint8)
    lum = srgb_to_lab(pal)[:, 0]
    return pal[np.argsort(lum)]


def palette_image(pal):
    """A P-mode image carrying pal, for Image.quantize(palette=...)."""
    p = Image.new("P", (1, 1))
    flat = list(pal.reshape(-1))
    flat += list(pal[-1]) * (256 - len(pal))
    p.putpalette(flat[:768])
    return p


def save_indexed(path, idx, pal, transparent0=False):
    """idx: (h, w) uint8 indices into pal (n, 3). Written as an 8-bit indexed PNG."""
    im = Image.fromarray(idx.astype(np.uint8), "P")
    flat = list(pal.reshape(-1))
    flat += [0] * (768 - len(flat))
    im.putpalette(flat[:768])
    kw = {"transparency": 0} if transparent0 else {}
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, bits=8, optimize=False, **kw)


def area_downscale(im, size):
    """Shrink by area in two steps (to about twice the target, then the target), which keeps
    painted detail crisp without the ringing a single big Lanczos step can leave."""
    w, h = im.size
    tw, th = size
    if w > tw * 3:
        im = im.resize((tw * 2, th * 2), Image.Resampling.BOX)
    return im.resize((tw, th), Image.Resampling.LANCZOS)


# ===== FIGURES =====
KEY = np.array([255, 0, 255])


def key_mask(rgb, tol=110):
    """True where a pixel is not the magenta background. Keyed on the colour's shape rather
    than its distance from one exact magenta, so a darker or lighter patch of background
    (the models shade it near the floor) still counts as background. No fighter wears
    magenta or pink, so nothing of theirs matches."""
    c = rgb.astype(int)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    bg = (r - g > 70) & (b - g > 70) & (np.abs(r - b) < 80)
    return ~bg


def despill(rgb, mask):
    """Pull magenta out of the edge pixels: where red and blue both beat green by a lot
    on a foreground pixel next to the background, bring them down to the green level."""
    from scipy import ndimage
    edge = mask & ~ndimage.binary_erosion(mask, iterations=2)
    out = rgb.astype(int).copy()
    r, g, b = out[..., 0], out[..., 1], out[..., 2]
    spill = edge & (r > g + 40) & (b > g + 40)
    m = np.minimum(r, b)
    out[..., 0] = np.where(spill, np.maximum(g, r - (m - g) // 2), r)
    out[..., 2] = np.where(spill, np.maximum(g, b - (m - g) // 2), b)
    return np.clip(out, 0, 255).astype(np.uint8)


def drop_ground_line(mask):
    """Rows near the bottom where the foreground spans most of the width and is thin (much
    less of it six rows above and below) are a drawn floor line, not a figure: clear them.
    The thinness matters: five wide robed figures side by side also fill most of a row."""
    h, w = mask.shape
    out = mask.copy()
    counts = mask.sum(axis=1)
    for y in range(int(h * 0.75), h):
        if counts[y] > w * 0.55:
            above, below = counts[max(0, y - 6)], counts[min(h - 1, y + 6)]
            if above < counts[y] * 0.6 and below < counts[y] * 0.6:
                out[max(0, y - 2):min(h, y + 3)] = False
    return out


def figures(rgb, min_area=None, expect=None):
    """The figures in a sheet, left to right: a list of (x0, y0, x1, y1) boxes over the
    keyed foreground. Pieces that overlap a bigger figure's columns join it. With `expect`,
    a run of figures that touch is split at its emptiest column, and stray effects (sparks,
    pixels breaking off) are folded into their nearest figure, until the count is right."""
    from scipy import ndimage
    mask = drop_ground_line(key_mask(rgb))
    mask = ndimage.binary_opening(mask, iterations=1)
    lab, n = ndimage.label(mask)
    if n == 0:
        return [], mask
    objs = ndimage.find_objects(lab)
    areas = ndimage.sum(mask, lab, index=range(1, n + 1))
    min_area = min_area or max(400, int(mask.sum() * 0.01))
    big = [(objs[i], areas[i]) for i in range(n) if areas[i] >= min_area]
    small = [(objs[i], areas[i]) for i in range(n) if 40 <= areas[i] < min_area]
    boxes = [[sl[1].start, sl[0].start, sl[1].stop, sl[0].stop, a] for sl, a in big]
    boxes.sort(key=lambda b: b[0])
    for sl, a in small:
        cx = (sl[1].start + sl[1].stop) // 2
        best = min(boxes, key=lambda b: 0 if b[0] - 30 <= cx <= b[2] + 30 else min(abs(cx - b[0]), abs(cx - b[2])), default=None)
        if best is not None and (best[0] - 120 <= cx <= best[2] + 120):
            best[0] = min(best[0], sl[1].start); best[1] = min(best[1], sl[0].start)
            best[2] = max(best[2], sl[1].stop); best[3] = max(best[3], sl[0].stop); best[4] += a
    if expect:
        # too many: fold the smallest into its nearest neighbour
        while len(boxes) > expect:
            boxes.sort(key=lambda b: b[0])
            k = min(range(len(boxes)), key=lambda i: boxes[i][4])
            cx = (boxes[k][0] + boxes[k][2]) / 2.0
            others = [i for i in range(len(boxes)) if i != k]
            j = min(others, key=lambda i: abs((boxes[i][0] + boxes[i][2]) / 2.0 - cx))
            b, c = boxes[j], boxes[k]
            boxes[j] = [min(b[0], c[0]), min(b[1], c[1]), max(b[2], c[2]), max(b[3], c[3]), b[4] + c[4]]
            del boxes[k]
        # too few: figures touch. The sheets ask for five evenly spaced figures, so a merged
        # run is cut near where the even slots meet, at the emptiest column within reach.
        W = mask.shape[1]
        slot = W / float(expect)
        smooth = np.convolve(mask.sum(axis=0).astype(float), np.ones(15) / 15.0, mode="same")
        reach = int(slot * 0.3)
        bounds = [int(slot * (i + 1)) for i in range(expect - 1)]
        used = set()
        while len(boxes) < expect:
            cands = []
            for k, (x0, y0, x1, y1, a) in enumerate(boxes):
                for i, bd in enumerate(bounds):
                    if i not in used and x0 + slot * 0.3 < bd < x1 - slot * 0.3:
                        cands.append((x1 - x0, k, i, bd))
            if not cands:
                break
            _, k, i, bd = max(cands)
            used.add(i)
            x0, y0, x1, y1, a = boxes[k]
            lo, hi = max(x0 + int(slot * 0.3), bd - reach), min(x1 - int(slot * 0.3), bd + reach)
            if hi <= lo:
                continue
            cut = lo + int(np.argmin(smooth[lo:hi]))
            parts = []
            for px0, px1 in ((x0, cut), (cut, x1)):
                rows = np.nonzero(mask[y0:y1, px0:px1].sum(axis=1))[0]
                if len(rows):
                    parts.append([px0, y0 + rows[0], px1, y0 + rows[-1] + 1, int(mask[y0:y1, px0:px1].sum())])
            if len(parts) == 2:
                boxes[k:k + 1] = parts
                boxes.sort(key=lambda b: b[0])
    # left to right; figures stacked in one column (a fall above a body on the floor) top to bottom
    boxes.sort(key=lambda b: (b[0] + b[2]) / 2.0)
    for i in range(len(boxes) - 1):
        p, q = boxes[i], boxes[i + 1]
        ov = min(p[2], q[2]) - max(p[0], q[0])
        if ov > 0.5 * min(p[2] - p[0], q[2] - q[0]) and q[1] < p[1]:
            boxes[i], boxes[i + 1] = q, p
    return [tuple(b[:4]) for b in boxes], mask


def cmd_stance(args):
    """Cut figure N (default the first) out of a sheet onto magenta, for AutoSprite."""
    im = Image.open(args.sheet).convert("RGB")
    rgb = np.asarray(im)
    boxes, mask = figures(rgb, expect=args.expect or None)
    if not boxes:
        sys.exit("stance: no figures found")
    x0, y0, x1, y1 = boxes[args.n]
    pad = 40
    crop = im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))
    crop.save(args.out)
    print("stance: %d figures, kept number %d at %s, %d x %d -> %s" % (len(boxes), args.n, (x0, y0, x1, y1), crop.width, crop.height, args.out))


def cmd_idlebase(args):
    """The image an idle video starts and ends on: figure N of a sheet (its stance), cut
    clean (a drawn floor line under the boots and scraps of neighbours dropped) and set on a
    3:4 magenta canvas with room round it, the figure 64 per cent of the height and its feet
    at 82 per cent, so the video model keeps the whole figure in frame. Writes
    art/source/final-demand/<id>/idle-base.png, the start image for `idlevideo`."""
    from scipy import ndimage
    im = np.asarray(Image.open(args.sheet).convert("RGB"))
    boxes, _ = figures(im, expect=args.expect or None)
    if not boxes:
        sys.exit("idlebase: no figures found")
    x0, y0, x1, y1 = boxes[args.n]
    pad = 60
    X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(im.shape[1], x1 + pad), min(im.shape[0], y1 + pad)
    sub = im[Y0:Y1, X0:X1]
    fg = key_mask(sub)
    # a thin floor line is what a tall opening removes near the bottom
    op = ndimage.binary_opening(fg, structure=np.ones((9, 1)))
    rows = np.nonzero(fg.any(axis=1))[0]
    thin = fg & ~op
    thin[:rows[-1] - 30] = False
    fg &= ~thin
    lab, k = ndimage.label(fg)
    sizes = np.bincount(lab.ravel()); sizes[0] = 0
    main = lab == sizes.argmax()
    near = ndimage.binary_dilation(main, iterations=6)
    low = np.nonzero(main.any(axis=1))[0][-1]
    keep = main.copy()
    for c in range(1, k + 1):
        comp = lab == c
        if c != sizes.argmax() and sizes[c] > 20 and (comp & near).any() and np.nonzero(comp)[0].mean() < low - 60:
            keep |= comp
    rr, cc = np.nonzero(keep.any(axis=1))[0], np.nonzero(keep.any(axis=0))[0]
    fig = sub[rr[0]:rr[-1] + 1, cc[0]:cc[-1] + 1].copy()
    fig[~keep[rr[0]:rr[-1] + 1, cc[0]:cc[-1] + 1]] = (255, 0, 255)
    fh, fw = fig.shape[:2]
    H = int(round(fh / 0.64)); W = int(round(H * 3 / 4))
    if W < fw + 200:
        W = fw + 200; H = int(round(W * 4 / 3))
    canvas = np.zeros((H, W, 3), np.uint8); canvas[:] = (255, 0, 255)
    top = int(H * 0.82) - fh; left = (W - fw) // 2
    canvas[top:top + fh, left:left + fw] = fig
    out = os.path.join(ART, args.id, "idle-base.png")
    Image.fromarray(canvas).save(out)
    print("idlebase %s: figure %d of %d, %d x %d on %d x %d -> %s" % (args.id, args.n, len(boxes), fw, fh, W, H, os.path.relpath(out, ROOT)))


# ===== FIGHTERS =====
INK = np.array([12, 13, 18], dtype=np.uint8)
COLOURS = 46            # chosen by k-means; index 1 is the outline ink, 2 to 47 these, 48 spare


def hip_anchor_x(mask, x0, y_lo, y_hi):
    """The x of the hips: the centre of the foreground in a band of rows, so an extended
    leg or arm does not drag the anchor and the sprite does not slide between frames."""
    band = mask[max(0, y_lo):max(0, y_hi)]
    ys, xs = np.nonzero(band)
    if len(xs) < 50:
        ys, xs = np.nonzero(mask)
    return float(xs.mean()) + x0


def sheet_frames(path, names, air, stance_h, keep_height=()):
    """Cut one pose sheet into frames at full resolution: each an RGBA crop with its feet
    anchor, in the sheet's own scale, plus the factor that scales it to the game."""
    im = Image.open(path).convert("RGB")
    rgb = np.asarray(im)
    boxes, mask = figures(rgb, expect=len(names))
    if len(boxes) != len(names):
        print("  %s: found %d figures, the sheet wants %d; skipped" % (os.path.basename(path), len(boxes), len(names)))
        return [], None
    from scipy import ndimage
    glab, _ = ndimage.label(mask)
    totals = np.bincount(glab.ravel())
    sx0, sy0, sx1, sy1 = boxes[0]
    ground = sy1                         # the stance's feet are the sheet's ground
    h0 = sy1 - sy0
    scale = stance_h / float(h0)
    clean = despill(rgb, key_mask(rgb))
    out = []
    for (x0, y0, x1, y1), name in zip(boxes, names):
        pad = 6
        X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(rgb.shape[1], x1 + pad), min(rgb.shape[0], y1 + pad)
        # only the shapes that mostly belong to this figure: a neighbour's outstretched fist
        # or foot inside this rectangle is part of a shape that mostly lies outside it
        sub = glab[Y0:Y1, X0:X1]
        inside = np.bincount(sub.ravel(), minlength=len(totals))
        keep = np.zeros(len(totals), bool)
        keep[1:] = inside[1:] * 2 >= np.maximum(totals[1:], 1)
        keep[1:] |= inside[1:] > 0.5 * max(1, inside[1:].max())
        m = keep[sub] & mask[Y0:Y1, X0:X1]
        # a neighbour's fist or boot cut off by the split lies wholly in this rectangle; such
        # scraps are small and touch the rectangle's left or right edge, the figure's own
        # effects (sparks, the green glow) sit inside it
        flab, fn = ndimage.label(m)
        if fn > 1:
            sizes = np.bincount(flab.ravel())
            main = int(np.argmax(sizes[1:])) + 1
            for c in range(1, fn + 1):
                if c == main or sizes[c] >= sizes[main] * 0.25:
                    continue
                cols = np.nonzero((flab == c).any(axis=0))[0]
                if cols.min() <= pad + 8 or cols.max() >= m.shape[1] - pad - 8:
                    m[flab == c] = False
        # a cast shadow or a scrap of a drawn floor line under the boots is small, flat and at
        # or below the figure's lowest row; kept, the frame would stand on it, a few pixels up
        flab, fn = ndimage.label(m)
        if fn > 1:
            sizes = np.bincount(flab.ravel())
            main = int(np.argmax(sizes[1:])) + 1
            low = np.nonzero((flab == main).any(axis=1))[0][-1]
            for c in range(1, fn + 1):
                if c == main or sizes[c] >= sizes[main] * 0.05:
                    continue
                rr, cc = np.nonzero((flab == c).any(axis=1))[0], np.nonzero((flab == c).any(axis=0))[0]
                if rr[0] >= low - 3 and (rr[-1] - rr[0] + 1) * 2 < (cc[-1] - cc[0] + 1):
                    m[flab == c] = False
        # the model never keeps every figure's feet exactly on the stance's line, so a frame
        # stands on its own lowest pixel; only the poses drawn off the floor without the
        # physics lifting them (keepHeight) keep their height above the stance's feet
        rows = np.nonzero(m.any(axis=1))[0]
        own = Y0 + (rows[-1] if len(rows) else (y1 - Y0))
        if name in air:
            feet = own
            ax = hip_anchor_x(m, X0, int((y0 + (y1 - y0) * 0.35) - Y0), int((y0 + (y1 - y0) * 0.65) - Y0))
        else:
            feet = max(ground, own) if name in keep_height else own      # a rising frame never sinks below the floor
            ax = hip_anchor_x(m, X0, int(feet - h0 * 0.62 - Y0), int(feet - h0 * 0.42 - Y0))
        rgba = np.dstack([clean[Y0:Y1, X0:X1], (m * 255).astype(np.uint8)])
        out.append({"name": name, "rgba": rgba, "ax": ax - X0, "ay": feet - Y0, "scale": scale})
    return out, scale


def shrink(fr, cover=0.5):
    """Full-resolution RGBA crop -> game-size RGBA (premultiplied, so no magenta halo),
    with the anchor carried across."""
    rgba = fr["rgba"].astype(np.float64)
    a = rgba[..., 3:4] / 255.0
    pre = np.dstack([rgba[..., :3] * a, a * 255.0]).astype(np.float32)
    h, w = rgba.shape[:2]
    s = fr["scale"]
    tw, th = max(1, int(round(w * s))), max(1, int(round(h * s)))
    chans = [np.asarray(area_downscale(Image.fromarray(pre[..., c], "F"), (tw, th))) for c in range(4)]
    al = np.clip(chans[3], 0, 255) / 255.0
    rgb = np.dstack([np.where(al > 0.001, chans[c] / np.maximum(al, 0.001), 0) for c in range(3)])
    small = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), "RGB").filter(ImageFilter.UnsharpMask(radius=0.8, percent=40, threshold=2))
    return np.asarray(small), al > cover, fr["ax"] * s, fr["ay"] * s


def nearest(px, pal_lab):
    lab = srgb_to_lab(px)
    d = ((lab[:, None, :] - pal_lab[None, :, :]) ** 2).sum(axis=-1)
    return d.argmin(axis=1)


def outline(idx):
    """A one-pixel ink outline round the figure, outside it (index 1)."""
    from scipy import ndimage
    solid = idx > 0
    ring = ndimage.binary_dilation(solid, structure=np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]])) & ~solid
    out = idx.copy()
    out[ring] = 1
    return out


def cleanup(idx):
    """Drop lone pixels with no opaque neighbour (scraps of the key)."""
    from scipy import ndimage
    solid = idx > 0
    n = ndimage.convolve(solid.astype(int), np.ones((3, 3), int), mode="constant") - solid
    out = idx.copy()
    out[solid & (n == 0)] = 0
    return out


def mirror_palette(pal):
    """The mirror match's colours: clothes and effects turned round the colour wheel by
    150 degrees, skin, hair and near-greys kept."""
    import colorsys
    out = []
    for r, g, b in pal:
        h, l, s = colorsys.rgb_to_hls(r / 255.0, g / 255.0, b / 255.0)
        skin = 0.0 <= h <= 0.11 and 0.15 <= s <= 0.75 and 0.25 <= l <= 0.88
        if skin or l < 0.08 or l > 0.9:
            out.append([int(r), int(g), int(b)])
            continue
        if s < 0.12:
            # greys (armour, a white shirt's shadows) get a cool blue tint, or a grey-clad
            # fighter would look the same in the mirror match
            h, s = 0.6, 0.38
        else:
            h = (h + 150.0 / 360.0) % 1.0
        rr, gg, bb = colorsys.hls_to_rgb(h, l, s)
        out.append([int(round(rr * 255)), int(round(gg * 255)), int(round(bb * 255))])
    return out


def breathing_idle(base, stance_h, phases=8, dip_amp=4.0, dx_amp=1.0, dy_amp=1.0):
    """An idle loop from one painted frame, the whole body moving: the hips sink dip_amp
    pixels and rise again on a smooth curve (a gentle squat into the stance), the legs
    compressing to match with the feet planted, and the upper body riding down with the
    hips while it also drifts on a small circle (dx_amp across, dy_amp up and down at the
    head). Every frame is the same painting, so nothing twitches; it loops round."""
    import math
    idx, ax, ay = base["idx"], base["ax"], base["ay"]
    pad = 4
    src = np.pad(idx, pad)
    ax2, ay2 = ax + pad, ay + pad
    H, W = src.shape
    rows = np.nonzero(src.any(axis=1))[0]
    top = rows[0] if len(rows) else 0
    feet = min(ay2, H - 1)
    waist = feet - int(stance_h * 0.48)
    legs = max(1, feet - waist)
    out = []
    for p in range(phases):
        th = 2.0 * math.pi * p / phases
        dip = int(round(dip_amp * (1.0 - math.cos(th)) / 2.0))
        frame = np.zeros_like(src)
        new_waist = waist + dip
        for y in range(H):
            if y > feet:
                frame[y] = src[y]
            elif y >= new_waist:
                # legs: the new, shorter leg span sampled from the full one
                t_ = (feet - y) / float(max(1, legs - dip))
                sy = feet - int(round(t_ * legs))
                frame[y] = src[min(max(sy, 0), H - 1)]
            else:
                # the upper body rides down with the hips and drifts on a small circle,
                # more at the head than at the waist
                fct = (waist - (y - dip)) / float(max(1, waist - top))
                fct = min(max(fct, 0.0), 1.0)
                ddy = int(round(-dy_amp * fct * math.sin(th)))
                dx = int(round(dx_amp * fct * math.cos(th)))
                sy = min(max(y - dip - ddy, 0), H - 1)
                row = src[sy]
                if dx > 0:
                    frame[y, dx:] = row[:W - dx]
                elif dx < 0:
                    frame[y, :W + dx] = row[-dx:]
                else:
                    frame[y] = row
        out.append({"name": "idle%d" % (p + 1), "idx": frame, "ax": ax2, "ay": ay2})
    return out


def pack(frames, width=1024):
    """Shelf-pack frames into an atlas: tallest first, rows left to right."""
    order = sorted(range(len(frames)), key=lambda i: -frames[i]["idx"].shape[0])
    x = y = rowh = 0
    pos = [None] * len(frames)
    for i in order:
        h, w = frames[i]["idx"].shape
        if x + w > width:
            x, y, rowh = 0, y + rowh + 1, 0
        pos[i] = (x, y)
        x += w + 1
        rowh = max(rowh, h)
    return pos, y + rowh


FIX_HELP = """<id>.fix.json, per fighter, keyed by the sheet a frame is cut from (its file key,
"08a" for sheet-08a.png), so a fix lapses with the painting it was made for:
  "flip":     {"08a": ["jab"]}     the figure was painted facing left: mirror it
  "onePiece": {"10a": ["sweep"]}   keep only the figure's own body; detached scraps go
  "nudge":    {"jab": [dx, dy]}    move a frame's anchor by whole game pixels
When a sheet is painted again, delete its entries."""


def apply_fixes(frs, key, fix):
    """Mirror the figures fix.json says were painted facing left, and drop detached scraps
    from the ones it says are one piece, at full size before the shrink."""
    from scipy import ndimage
    for f in frs:
        if f["name"] in fix.get("flip", {}).get(key, []):
            w = f["rgba"].shape[1]
            f["rgba"] = f["rgba"][:, ::-1].copy()
            f["ax"] = (w - 1) - f["ax"]
        if f["name"] in fix.get("onePiece", {}).get(key, []):
            solid = f["rgba"][..., 3] > 0
            lab, n = ndimage.label(solid, structure=np.ones((3, 3)))
            if n > 1:
                sizes = np.bincount(lab.ravel()); sizes[0] = 0
                f["rgba"][..., 3][(lab > 0) & (sizes[lab] < sizes.max() * 0.25)] = 0
    return frs


def cmd_fighter(args):
    meta = json.load(open(os.path.join(SRC, "sheets.json")))
    air = set(meta["airFrames"])
    keep = set(meta.get("keepHeight", []))
    props = set(meta.get("props", []))
    stance_h = args.height or meta["stanceHeight"]
    srcdir = os.path.join(ART, args.id)
    fix_path = os.path.join(SRC, "fighters", args.id + ".fix.json")
    fix = json.load(open(fix_path)) if os.path.exists(fix_path) else {}
    full = []
    files = meta.get("files") or ["%02d" % (i + 1) for i in range(len(meta["sheets"]))]
    for key, names in zip(files, meta["sheets"]):
        p = os.path.join(srcdir, "sheet-%s.png" % key)
        if not os.path.exists(p):
            if len(key) == 2:
                print("  sheet-%s.png missing" % key)
            continue
        frs, _ = sheet_frames(p, names, air, stance_h, set(meta.get("keepHeight", [])))
        full.extend(apply_fixes(frs, key, fix))
    if not full:
        sys.exit("fighter: no sheets for " + args.id)
    finish_fighter(args, meta, full, stance_h, fix)


def cmd_grid(args):
    """Compile transparent pose grids with explicit semantic aliases.

    A boss reuses its authored body poses for equivalent state-machine actions.
    Aliases are declared in src/fighters/<id>.grid.json, never guessed from a
    missing file. The shared bank encoder deduplicates their pixel payloads.
    """
    spec = json.load(open(os.path.join(SRC, "fighters", args.id + ".grid.json")))
    meta = json.load(open(os.path.join(SRC, "sheets.json")))
    meta["aliases"] = spec["aliases"]
    meta["strict"] = True
    meta["keepHeight"] = []  # grid poses are grounded; jump physics supplies their lift
    full = read_pose_grid(args.sheet, spec, spec["height"])
    sources = [os.path.relpath(args.sheet, ROOT)]
    for extra in spec.get("extraSheets", []):
        sheet = os.path.join(os.path.dirname(args.sheet), extra["file"])
        full += read_pose_grid(sheet, extra, spec["height"])
        sources.append(os.path.relpath(sheet, ROOT))
    meta["source"] = "tools/fighter_art.py grid from " + ", ".join(sources)
    finish_fighter(args, meta, full, spec["height"], {})


def read_pose_grid(sheet, spec, stance_height):
    """Each sheet starts with a stance so its scale is independently calibrated."""
    rgba = np.asarray(Image.open(sheet).convert("RGBA"))
    if rgba[..., 3].min() == 255:
        sys.exit("grid: expected a transparent RGBA source: " + sheet)
    rows, cols = spec["rows"], spec["columns"]
    height, width = rgba.shape[:2]
    if len(spec["cells"]) != rows * cols:
        sys.exit("grid: cell names do not match the grid")
    if spec["cells"][0] != "stance":
        sys.exit("grid: the first cell must be a standing scale reference")
    full = []
    scale = None
    ycuts = spec.get("yCuts", [r * height // rows for r in range(rows + 1)])
    if len(ycuts) != rows + 1 or ycuts[0] != 0 or ycuts[-1] != height or any(a >= b for a, b in zip(ycuts, ycuts[1:])):
        sys.exit("grid: yCuts must partition the full sheet into rows")
    for i, name in enumerate(spec["cells"]):
        row, col = divmod(i, cols)
        cuts = spec.get("xCuts", {}).get(str(row), [c * width // cols for c in range(cols + 1)])
        cell = rgba[ycuts[row]:ycuts[row + 1], cuts[col]:cuts[col + 1]]
        solid = cell[..., 3] >= 128
        yy, xx = np.nonzero(solid)
        if not len(yy):
            sys.exit("grid: empty cell " + name)
        # Refuse clipped or merged poses, rather than silently cutting limbs off.
        if xx.min() == 0 or yy.min() == 0 or xx.max() == cell.shape[1] - 1 or yy.max() == cell.shape[0] - 1:
            sys.exit("grid: " + name + " touches a cell edge; inspect the source")
        x0, x1, y0, y1 = xx.min(), xx.max() + 1, yy.min(), yy.max() + 1
        crop = cell[y0:y1, x0:x1].copy()
        if name in spec.get("flip", []):
            crop = crop[:, ::-1].copy()
        if scale is None:
            scale = stance_height / float(y1 - y0)
        h = crop.shape[0]
        mask = crop[..., 3] >= 128
        ax = hip_anchor_x(mask, 0, int(h * .38), int(h * .65))
        full.append({"name": name, "rgba": crop, "ax": ax, "ay": h - 1, "scale": scale})
    return full


def cmd_patch(args):
    """Replace selected poses without needing or requantizing the original paintings."""
    spec = json.load(open(os.path.join(SRC, "fighters", args.patch_id + ".grid.json")))
    full = read_pose_grid(args.sheet, spec, spec["height"])
    base = Image.open(os.path.join(SRC, "fighters", args.id + ".png"))
    if base.mode != "P":
        sys.exit("patch: base fighter must be indexed")
    pal = np.asarray(base.getpalette(), dtype=np.uint8).reshape(-1, 3)[:49]
    lab = srgb_to_lab(pal[2:])
    frames = []
    for fr in full[1:]:  # The standing pose calibrates scale; it never replaces the idle.
        rgb, solid, ax, _ = shrink(fr)
        idx = np.zeros(solid.shape, np.uint8)
        idx[solid] = nearest(rgb[solid], lab) + 2
        idx = outline(np.pad(cleanup(idx), 1))
        yy, xx = np.nonzero(idx)
        if not len(yy):
            sys.exit("patch: empty native frame " + fr["name"])
        y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        idx = idx[y0:y1, x0:x1]
        dx, dy = spec.get("nudge", {}).get(fr["name"], [0, 0])
        frames.append({"name": fr["name"], "idx": idx,
                       "ax": int(round(ax + 1 - x0)) + dx, "ay": idx.shape[0] - 1 + dy})
    pos, height = pack(frames, width=256)
    atlas = np.zeros((height + 1, 256), np.uint8)
    rects = {}
    for fr, (x, y) in zip(frames, pos):
        h, w = fr["idx"].shape
        atlas[y:y + h, x:x + w] = fr["idx"]
        rects[fr["name"]] = {"x": int(x), "y": int(y), "w": int(w), "h": int(h), "ax": fr["ax"], "ay": fr["ay"]}
    stem = os.path.join(SRC, "fighters", args.patch_id)
    save_indexed(stem + ".png", atlas, pal, transparent0=True)
    json.dump({"source": "tools/fighter_art.py patch from " + os.path.relpath(args.sheet, ROOT),
               "basePalette": args.id + ".png", "stanceHeight": spec["height"], "frames": rects},
              open(stem + ".frames.json", "w"), indent=1)
    preview(args.patch_id, frames, pal)
    print("patch %s: %d frames in %s's unchanged palette" % (args.patch_id, len(frames), args.id))


def cmd_projectiles(args):
    """Small boss effects, keeping the dense flight core on the collision anchor."""
    stem = os.path.join(SRC, "fighters", args.id + "-projectiles")
    spec = json.load(open(stem + ".grid.json"))
    rgba = np.asarray(Image.open(args.sheet).convert("RGBA"))
    if rgba[..., 3].min() == 255:
        sys.exit("projectiles: expected actual alpha transparency")
    base = Image.open(os.path.join(SRC, "fighters", args.id + ".png"))
    pal = np.asarray(base.getpalette(), dtype=np.uint8).reshape(-1, 3)[:49]
    lab = srgb_to_lab(pal[1:])
    height, width = rgba.shape[:2]
    frames, groups = [], []
    for group in spec["groups"]:
        entry = {"id": group["id"]}
        for phase in ["flight", "burst"]:
            row = group[phase + "Row"]
            crops = []
            for col in range(4):
                cell = rgba[row * height // spec["rows"]:(row + 1) * height // spec["rows"],
                            col * width // 4:(col + 1) * width // 4]
                mask = cell[..., 3] >= 128
                yy, xx = np.nonzero(mask)
                if not len(yy) or xx.min() == 0 or yy.min() == 0 or xx.max() == cell.shape[1] - 1 or yy.max() == cell.shape[0] - 1:
                    sys.exit("projectiles: empty or clipped cell %d,%d" % (row, col))
                crop = cell[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
                mask = crop[..., 3] >= 128
                cf, rf = mask.sum(axis=0), mask.sum(axis=1)
                cd, rd = np.nonzero(cf >= cf.max() * .6)[0], np.nonzero(rf >= rf.max() * .6)[0]
                if group.get("low") and phase == "flight":
                    # The last block is the core. Earlier fins may become just
                    # as tall while animating, but must not drag its anchor left.
                    cd = cd[cd >= int(crop.shape[1] * .65)]
                crops.append((crop, cd, rd))
            maxw, maxh = group[phase + "Size"]
            scale = min(maxw / max(c.shape[1] for c, _, _ in crops), maxh / max(c.shape[0] for c, _, _ in crops))
            if phase == "flight":
                # Wisps may extend behind, but the solid core stays close to the
                # game's existing 18 by 14 projectile collision rectangle.
                scale = min(scale, 18 / max(cd[-1] - cd[0] + 1 for _, cd, _ in crops),
                            14 / max(rd[-1] - rd[0] + 1 for _, _, rd in crops))
            entry[phase] = []
            for i, (crop, cd, rd) in enumerate(crops):
                h, w = crop.shape[:2]
                ax, ay = ((cd[0] + cd[-1]) / 2.0, (rd[0] + rd[-1]) / 2.0) if phase == "flight" else ((w - 1) / 2.0, (h - 1) / 2.0)
                rgb, solid, ax, ay = shrink({"rgba": crop, "ax": ax, "ay": ay, "scale": scale}, cover=.3)
                idx = np.zeros(solid.shape, np.uint8)
                idx[solid] = nearest(rgb[solid], lab) + 1
                idx = cleanup(idx)
                if phase == "flight":
                    # A one-pixel dark edge keeps green cores visible against
                    # both the furnace sludge and the core's green machinery.
                    idx = outline(np.pad(idx, 1))
                    ax += 1
                    ay += 1
                yy, xx = np.nonzero(idx)
                if not len(yy):
                    sys.exit("projectiles: empty native effect")
                y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
                idx = idx[y0:y1, x0:x1]
                name = group["id"] + "-" + phase + str(i + 1)
                # A low effect is centred eight pixels above the floor. Its
                # bottom stays one pixel above the floor, including the burst.
                frames.append({"name": name, "idx": idx, "ax": int(round(ax - x0)),
                               "ay": idx.shape[0] - 8 if group.get("low") else int(round(ay - y0))})
                entry[phase].append(name)
            entry["low"] = bool(group.get("low"))
        groups.append(entry)
    pos, height = pack(frames, width=256)
    atlas = np.zeros((height + 1, 256), np.uint8)
    rects = {}
    for fr, (x, y) in zip(frames, pos):
        h, w = fr["idx"].shape
        atlas[y:y + h, x:x + w] = fr["idx"]
        rects[fr["name"]] = {"x": int(x), "y": int(y), "w": int(w), "h": int(h), "ax": fr["ax"], "ay": fr["ay"]}
    save_indexed(stem + ".png", atlas, pal, transparent0=True)
    json.dump({"source": "tools/fighter_art.py projectiles from " + os.path.relpath(args.sheet, ROOT),
               "basePalette": args.id + ".png", "groups": groups, "frames": rects}, open(stem + ".frames.json", "w"), indent=1)
    preview(args.id + "-projectiles", frames, pal)
    print("projectiles %s: %d flight/burst frames in the unchanged fighter palette" % (args.id, len(frames)))


def cmd_portraits(args):
    """One small shared portrait palette; each source keeps its authored close-up."""
    spec = json.load(open(os.path.join(SRC, "portraits.source.json")))
    size = (40, 48)
    small = []
    for fid, entry in spec["portraits"].items():
        im = Image.open(os.path.join(ART, entry["file"])).convert("RGB")
        if "crop" in entry:
            im = im.crop(tuple(entry["crop"]))
        w, h = im.size
        # Fit the card without stretching. By default retain the whole crown of
        # the head and trim excess chest below; individual crops live in the spec.
        if w * size[1] > h * size[0]:
            cw = h * size[0] // size[1]
            x = (w - cw) // 2
            im = im.crop((x, 0, x + cw, h))
        else:
            ch = w * size[1] // size[0]
            y = int(round((h - ch) * entry.get("y", 0)))
            im = im.crop((0, y, w, y + ch))
        im = area_downscale(im, size).filter(ImageFilter.UnsharpMask(radius=0.6, percent=80, threshold=2))
        small.append((fid, np.asarray(im)))
    pixels = np.concatenate([rgb.reshape(-1, 3) for _, rgb in small])
    pal = kmeans_palette(pixels, 127)
    lab = srgb_to_lab(pal)
    columns = 4
    atlas = np.zeros((((len(small) + columns - 1) // columns) * size[1], columns * size[0]), np.uint8)
    rects = {"_source": "tools/fighter_art.py portraits from portraits.source.json"}
    for i, (fid, rgb) in enumerate(small):
        x, y = (i % columns) * size[0], (i // columns) * size[1]
        atlas[y:y + size[1], x:x + size[0]] = nearest(rgb.reshape(-1, 3), lab).reshape(size[1], size[0]) + 1
        rects[fid] = {"x": x, "y": y, "w": size[0], "h": size[1]}
    save_indexed(os.path.join(SRC, "portraits.png"), atlas, np.vstack([np.zeros((1, 3), np.uint8), pal]), transparent0=True)
    json.dump(rects, open(os.path.join(SRC, "portraits.json"), "w"), indent=1)
    outdir = os.path.join(ROOT, "tools", "final-demand-preview")
    os.makedirs(outdir, exist_ok=True)
    Image.open(os.path.join(SRC, "portraits.png")).resize((atlas.shape[1] * 5, atlas.shape[0] * 5), Image.Resampling.NEAREST).save(os.path.join(outdir, "portraits.png"))
    print("portraits: %d cards at 40 x 48, %d shared colours" % (len(small), len(pal)))


def cmd_portrait(args):
    """An additional portrait in the existing cards' exact shared palette."""
    base = Image.open(os.path.join(SRC, "portraits.png"))
    if base.mode != "P":
        sys.exit("portrait: expected the existing indexed portrait atlas")
    pal = np.asarray(base.getpalette(), dtype=np.uint8).reshape(-1, 3)[:128]
    src = Image.open(args.painting).convert("RGB")
    w, h = src.size
    if w * 48 > h * 40:
        cw = h * 40 // 48
        x = (w - cw) // 2
        src = src.crop((x, 0, x + cw, h))
    else:
        ch = w * 48 // 40
        src = src.crop((0, 0, w, ch))
    small = area_downscale(src, (40, 48)).filter(ImageFilter.UnsharpMask(radius=.6, percent=80, threshold=2))
    # Index zero remains transparent; a painted card is fully opaque.
    idx = nearest(np.asarray(small).reshape(-1, 3), srgb_to_lab(pal[1:])).reshape(48, 40) + 1
    out = os.path.join(SRC, "fighters", args.id + ".portrait.png")
    save_indexed(out, idx, pal, transparent0=True)
    print("portrait %s: 40 x 48, unchanged shared portrait palette" % args.id)


def finish_fighter(args, meta, full, stance_h, fix):
    props = set(meta.get("props", []))
    keep = set(meta.get("keepHeight", []))
    nudges = fix.get("nudge", {})
    vid = video_idle_frames(args.id, stance_h)
    if vid:
        full = [f for f in full if not f["name"].startswith("idle")] + vid
        print("  idle: %d frames from the video loop" % len(vid))
    small = []
    for fr in full:
        rgb, solid, ax, ay = shrink(fr)
        small.append({"name": fr["name"], "rgb": rgb, "solid": solid, "ax": ax, "ay": ay})
    pixels = np.concatenate([f["rgb"][f["solid"]] for f in small])
    pal = kmeans_palette(pixels, COLOURS)
    pal_lab = srgb_to_lab(pal)
    full_pal = np.vstack([np.zeros((1, 3), np.uint8), INK[None, :], pal])          # 0 transparent, 1 ink, 2.. colours
    # the first stance is kept (the others only scaled their sheets); any other frame that
    # comes twice is taken from the later sheet, so a three-figure sheet replaces a crowded one
    last = {}
    for k, f in enumerate(small):
        if f["name"] == "stance" and "stance" in last:
            continue
        last[f["name"]] = k
    frames, seen = [], set()
    for k, f in enumerate(small):
        if last.get(f["name"]) != k or f["name"] in seen:
            continue
        seen.add(f["name"])
        h, w = f["solid"].shape
        idx = np.zeros((h, w), np.uint8)
        ys, xs = np.nonzero(f["solid"])
        idx[ys, xs] = nearest(f["rgb"][ys, xs], pal_lab) + 2
        idx = cleanup(idx)
        idx = np.pad(idx, 1)
        idx = outline(idx)
        rows, cols = np.nonzero(idx)
        if len(rows) == 0:
            continue
        r0, r1, c0, c1 = rows.min(), rows.max() + 1, cols.min(), cols.max() + 1
        idx = idx[r0:r1, c0:c1]
        ax = int(round(f["ax"] + 1 - c0))
        ay = int(round(f["ay"] + 1 - r0))
        if f["name"] in props:
            # a projectile flies by the middle of its body: thin columns at either end (a
            # tail one frame has and the next has not, a stray bolt of lightning) are cut
            # first, so the body holds still from frame to frame as it turns
            fill = (idx > 0).sum(axis=0)
            dense = np.nonzero(fill >= fill.max() * 0.35)[0]
            idx = idx[:, dense[0]:dense[-1] + 1]
            rr = np.nonzero(idx.any(axis=1))[0]
            idx = idx[rr[0]:rr[-1] + 1]
            # and the anchor is the middle of its densest columns and rows, so what trails
            # behind the body (a stub of tail in one frame) does not move it
            cf, rf = (idx > 0).sum(axis=0), (idx > 0).sum(axis=1)
            cd, rd = np.nonzero(cf >= cf.max() * 0.6)[0], np.nonzero(rf >= rf.max() * 0.6)[0]
            ax, ay = int(cd[0] + cd[-1] + 1) // 2, int(rd[0] + rd[-1] + 1) // 2
        elif f["name"] not in keep:
            # a frame that stands on its own feet stands on its lowest pixel after the
            # shrink (the outline row under the soles), not on the rounded full-size anchor,
            # which can leave a sole a pixel under the floor
            ay = idx.shape[0] - 1
        dx, dy = nudges.get(f["name"], [0, 0])
        frames.append({"name": f["name"], "idx": idx, "ax": ax + dx, "ay": ay + dy})
    if vid:
        loop = sorted([f for f in frames if f["name"].startswith("idle")], key=lambda f: int(f["name"][4:]))
        if loop:
            frames = [f for f in frames if f["name"] != "stance"] + [dict(loop[0], name="stance")]
    elif meta.get("proceduralIdle"):
        base = next((f for f in frames if f["name"] == "idle1"), None) or next((f for f in frames if f["name"] == "stance"), None)
        if base is not None:
            loop = breathing_idle(base, stance_h)
            # the stance that starts and ends some moves is the idle's first frame, so a move
            # settling back into the idle does not pop to a different painting
            frames = [f for f in frames if not f["name"].startswith("idle") and f["name"] != "stance"] + loop + [dict(loop[0], name="stance")]
    for name, origin in meta.get("aliases", {}).items():
        base = next((f for f in frames if f["name"] == origin), None)
        if base is None:
            sys.exit("fighter: alias " + name + " has no source " + origin)
        frames = [f for f in frames if f["name"] != name]
        frames.append(dict(base, name=name))
    names_all = [n for row in meta["sheets"] for n in row] + list(meta.get("generated", []))
    have = {f["name"] for f in frames}
    stance = next((f for f in frames if f["name"] == "stance"), None) or next((f for f in frames if f["name"] == "idle1"), None)
    for n in names_all:
        if n not in have and stance is not None and n not in props:
            if meta.get("strict"):
                sys.exit("fighter: grid manifest is missing " + n)
            print("  %s missing: the stance stands in" % n)
            frames.append({"name": n, "idx": stance["idx"], "ax": stance["ax"], "ay": stance["ay"]})
            have.add(n)
    pos, height = pack(frames)
    atlas = np.zeros((height + 1, 1024), np.uint8)
    rects = {}
    for f, (x, y) in zip(frames, pos):
        h, w = f["idx"].shape
        atlas[y:y + h, x:x + w] = f["idx"]
        rects[f["name"]] = {"x": int(x), "y": int(y), "w": int(w), "h": int(h), "ax": int(f["ax"]), "ay": int(f["ay"])}
    out_png = os.path.join(SRC, "fighters", args.id + ".png")
    save_indexed(out_png, atlas, full_pal, transparent0=True)
    alt = mirror_palette([list(INK)] + pal.tolist())
    json.dump({"source": meta.get("source", "tools/fighter_art.py from art/source/final-demand/%s/sheet-NN.png" % args.id), "stanceHeight": stance_h,
               "frames": rects, "alt": alt}, open(os.path.join(SRC, "fighters", args.id + ".frames.json"), "w"), indent=1)
    print("fighter %s: %d frames from %d figures, %d colours, atlas 1024 x %d -> %s" % (args.id, len(rects), len(full), len(full_pal) - 1, height + 1, os.path.relpath(out_png, ROOT)))
    preview(args.id, frames, full_pal)


def preview(fid, frames, pal):
    """tools/final-demand-preview/<id>-frames.png, every frame at 3x on a mid grey with its feet
    anchor marked, and a GIF per animation, for looking before it goes in the game."""
    outdir = os.path.join(ROOT, "tools", "final-demand-preview")
    os.makedirs(outdir, exist_ok=True)
    # Size around the shared feet anchor, not just the widest rectangle. A long
    # forward sweep otherwise has its toe cut off by the preview cell itself.
    def bounds(group):
        left = max(max(f["ax"], 0) for f in group)
        right = max(max(f["idx"].shape[1] - f["ax"], 0) for f in group)
        top = max(max(f["ay"], 0) for f in group)
        bottom = max(max(f["idx"].shape[0] - f["ay"], 0) for f in group)
        return left + right + 4, top + bottom + 4, left + 2, top + 2
    sc = 3
    cell_w, cell_h, anchor_x, anchor_y = bounds(frames)
    cols = min(8, len(frames))
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell_w * sc, rows * cell_h * sc), (70, 74, 80))
    lut = pal.copy()
    for i, f in enumerate(frames):
        rgb = lut[f["idx"]]
        img = Image.fromarray(rgb, "RGB")
        msk = Image.fromarray(((f["idx"] > 0) * 255).astype(np.uint8), "L")
        cx, cy = (i % cols) * cell_w, (i // cols) * cell_h
        tile = Image.new("RGB", (cell_w, cell_h), (70, 74, 80))
        tile.paste(img, (anchor_x - f["ax"], anchor_y - f["ay"]), msk)
        tile.putpixel((anchor_x, anchor_y + 1), (255, 60, 60))
        sheet.paste(tile.resize((cell_w * sc, cell_h * sc), Image.Resampling.NEAREST), (cx * sc, cy * sc))
    sheet.save(os.path.join(outdir, fid + "-frames.png"))
    groups = {"idle": ["idle1", "idle2", "idle3", "idle4", "idle5", "idle6", "idle7", "idle8"], "walk": ["walk1", "walk2", "walk3", "walk4", "walk5", "walk6"],
              "punches": ["stance", "pchamber", "jab", "pchamber", "cross", "pchamber", "stance"], "kicks": ["stance", "kchamber", "frontkick", "kchamber", "roundhouse", "kchamber", "stance"],
              "uppercut": ["stance", "coil", "uppercut", "uppertop", "uppertop", "stance"], "knockdown": ["hithigh", "knockback", "fall", "floor", "floor", "getup1", "getup2", "stance"],
              "low": ["stance", "crouch", "lowpunch", "crouch", "lowkick", "crouch", "sweep", "crouch", "stance"],
              "air": ["jumpcrouch", "jumpup", "jumppunch", "jumpup", "jumpkick", "jumpcrouch"],
              "heavy": ["stance", "heavywind", "heavywind", "heavy", "heavywind", "stance"]}
    byname = {f["name"]: f for f in frames}
    for g, seq in groups.items():
        fr = [byname[n] for n in seq if n in byname]
        if not fr:
            continue
        W2, H2, ax2, ay2 = bounds(fr)
        imgs = []
        for f in fr:
            canvas = Image.new("RGB", (W2, H2), (70, 74, 80))
            msk = Image.fromarray(((f["idx"] > 0) * 255).astype(np.uint8), "L")
            canvas.paste(Image.fromarray(lut[f["idx"]], "RGB"), (ax2 - f["ax"], ay2 - f["ay"]), msk)
            imgs.append(canvas.resize((W2 * 3, H2 * 3), Image.Resampling.NEAREST))
        imgs[0].save(os.path.join(outdir, "%s-%s.gif" % (fid, g)), save_all=True, append_images=imgs[1:], duration=110, loop=0)


# ===== IDLE FROM VIDEO =====
def cmd_idlevideo(args):
    """A looping idle from an image-to-video clip of the stance (start and end frame the
    same image): cut the clip into frames, key them, find one bounce from the head's
    height, and keep `frames` evenly spaced frames of it as RGBA crops in
    art/source/final-demand/<id>/idle/, which `fighter` then uses instead of the generated
    loop. The video keeps the painting from frame to frame, so the idle is keyframed motion
    of the knees, shoulders and arms without the twitch of separately painted figures."""
    import subprocess
    import tempfile
    from scipy import ndimage
    tmp = tempfile.mkdtemp(prefix="final-demand-idle-")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", args.video, os.path.join(tmp, "f%04d.png")], check=True)
    names = sorted(n for n in os.listdir(tmp) if n.endswith(".png"))
    tops, boxes, masks = [], [], []
    for nme in names:
        rgb = np.asarray(Image.open(os.path.join(tmp, nme)).convert("RGB"))
        m = key_mask(rgb)
        m = ndimage.binary_opening(m, iterations=1)
        lab, k = ndimage.label(m)
        if k == 0:
            tops.append(None); boxes.append(None); masks.append(None)
            continue
        sizes = np.bincount(lab.ravel()); sizes[0] = 0
        main = lab == sizes.argmax()
        rows, cols = np.nonzero(main.any(axis=1))[0], np.nonzero(main.any(axis=0))[0]
        tops.append(rows[0]); boxes.append((cols[0], rows[0], cols[-1] + 1, rows[-1] + 1)); masks.append(main)
    ys = np.array([t if t is not None else np.nan for t in tops], dtype=float)
    good = ~np.isnan(ys)
    ys[~good] = np.nanmean(ys)
    sm = np.convolve(np.pad(ys, 2, mode="edge"), np.ones(5) / 5.0, mode="valid")    # padded, so the ends are not pulled to 0
    n = len(sm)
    # the highest moments of the head (smallest y) bound each bounce; a flat top counts once, at its middle
    tops = [i for i in range(3, n - 3) if sm[i] <= sm[i - 1] and sm[i] <= sm[i + 1] and sm[i] == sm[max(0, i - 6):i + 7].min()]
    peaks = []
    for i in tops:
        if peaks and i - peaks[-1][-1] <= 2:
            peaks[-1].append(i)
        else:
            peaks.append([i])
    peaks = [run[len(run) // 2] for run in peaks]
    # a bounce is judged by its depth against the figure's height: the target dip (3 per
    # cent, Excel's first idle, about 4 pixels in the game) or the nearest deeper one; a
    # deeper bounce is cut where it reaches the target, on the way down and on the way
    # back up, so the loop keeps the clip's keyframed motion without sinking too far
    fig_h = float(np.median([bx[3] - bx[1] for bx in boxes if bx is not None]))
    want = args.dip * fig_h
    seq = None
    if len(peaks) >= 2:
        cands = []
        for j in range(len(peaks) - 1):
            pa, pb = peaks[j], peaks[j + 1]
            if pb - pa < 12:
                continue
            t = pa + int(np.argmax(sm[pa:pb + 1]))
            depth = sm[t] - max(sm[pa], sm[pb])
            cands.append((depth >= want * 0.8, -abs(depth - want) if depth < want * 1.25 else -(depth - want) * 0.5, -abs(pb - pa - 24), pa, pb, t, depth))
        if cands:
            _, _, _, a, b, t, depth = max(cands)
            if depth > want * 1.25:
                c1 = next(i for i in range(a, t + 1) if sm[i] - sm[a] >= want)
                c2 = next(i for i in range(b, t - 1, -1) if sm[i] - sm[b] >= want)
                seq = list(range(a, c1 + 1)) + list(range(c2, b))
                print("  the bounce dips %.0f px of %.0f, cut at %.0f: frames %d to %d, then %d to %d" % (depth, fig_h, want, a, c1, c2, b))
            else:
                seq = list(range(a, b))
    if seq is None:
        a, b = 0, max(1, n // 4)
        seq = list(range(a, b))
    pick = [seq[min(len(seq) - 1, int(round(len(seq) * i / float(args.frames))))] for i in range(args.frames)]
    a, b = seq[0], seq[-1]
    # a clip that moved the camera in is no use: the figure must stay whole in the frame
    # (clear of every edge) with its feet on one line, or the idle is cropped and rescaled
    fh, fw = masks[next(i for i in range(len(masks)) if masks[i] is not None)].shape
    for fi in pick:
        bx = boxes[fi]
        if bx is None or bx[0] <= 2 or bx[1] <= 2 or bx[2] >= fw - 2 or bx[3] >= fh - 2:
            sys.exit("idlevideo: frame %d of the clip crops the figure at the frame's edge (did the camera zoom in?): %s" % (fi, bx))
    feet = [boxes[fi][3] for fi in pick]
    if max(feet) - min(feet) > max(3, fh // 100):
        sys.exit("idlevideo: the feet move between %d and %d in the kept frames: the camera or the figure is not planted" % (min(feet), max(feet)))
    outdir = os.path.join(ART, args.id, "idle")
    os.makedirs(outdir, exist_ok=True)
    for f in os.listdir(outdir):
        if f.startswith("idle") and f.endswith(".png"):
            os.remove(os.path.join(outdir, f))
    for i, fi in enumerate(pick):
        rgb = np.asarray(Image.open(os.path.join(tmp, names[fi])).convert("RGB"))
        m = masks[fi]
        if m is None:
            continue
        clean = despill(rgb, m)
        rgba = np.dstack([clean, (m * 255).astype(np.uint8)])
        Image.fromarray(rgba, "RGBA").save(os.path.join(outdir, "idle%d.png" % (i + 1)))
    json.dump({"video": os.path.relpath(args.video, ROOT), "frames": len(names), "cycle": [int(a), int(b)], "picked": [int(p) for p in pick],
               "head": [None if np.isnan(v) else int(v) for v in sm.tolist()]}, open(os.path.join(outdir, "idle.json"), "w"))
    print("idlevideo %s: %d video frames, a bounce from %d to %d, kept %s -> %s" % (args.id, len(names), a, b, pick, os.path.relpath(outdir, ROOT)))


def video_idle_frames(fid, stance_h):
    """The idle frames idlevideo saved, cut like sheet figures: scaled so the highest of
    them stands stance_h tall, each standing on its own feet."""
    d = os.path.join(ART, fid, "idle")
    paths = [os.path.join(d, "idle%d.png" % i) for i in range(1, 17)]
    paths = [p for p in paths if os.path.exists(p)]
    if not paths:
        return []
    rgbas = [np.asarray(Image.open(p).convert("RGBA")) for p in paths]
    heights = []
    for rgba in rgbas:
        rows = np.nonzero((rgba[..., 3] > 127).any(axis=1))[0]
        heights.append(rows[-1] - rows[0] + 1 if len(rows) else 1)
    scale = stance_h / float(max(heights))
    out = []
    for i, rgba in enumerate(rgbas):
        m = rgba[..., 3] > 127
        rows, cols = np.nonzero(m.any(axis=1))[0], np.nonzero(m.any(axis=0))[0]
        Y0, Y1, X0, X1 = max(0, rows[0] - 6), rows[-1] + 7, max(0, cols[0] - 6), cols[-1] + 7
        sub = rgba[Y0:Y1, X0:X1]
        sm = sub[..., 3] > 127
        feet = rows[-1] - Y0
        ax = hip_anchor_x(sm, 0, int(feet - max(heights) * 0.62), int(feet - max(heights) * 0.42))
        out.append({"name": "idle%d" % (i + 1), "rgba": sub, "ax": ax, "ay": feet, "scale": scale})
    return out


# ===== SHARED EFFECTS =====
def fx_colours(names):
    """The named FX colours from src/palette.js, as an (n, 3) array in the order asked."""
    import re
    src = open(os.path.join(SRC, "palette.js")).read()
    block = src[re.search(r"\bfx:\s*\{", src).start():]
    block = block[:block.index("}")]
    found = dict(re.findall(r'(\w+):\s*"#([0-9A-Fa-f]{6})"', block))
    out = []
    for n in names:
        if n not in found:
            sys.exit("fx: palette.js has no fx colour " + n)
        h = found[n]
        out.append([int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)])
    return np.array(out, dtype=np.uint8)


def cmd_fx(args):
    """A shared effect (the hit spark): a sheet of moments of one painted effect, left to
    right, cut, scaled so the largest is `size` pixels across, and drawn in a few of the
    FX band's named colours (no outline: a flash has none). Writes
    games/final-demand/src/fx-<id>.png, indexed 1.. in the order of `colours`, and
    fx-<id>.json with each frame's rectangle, its centre as the anchor, and the colour
    names, which the build maps into the FX band."""
    names = args.names.split(",")
    cols = args.colours.split(",")
    pal = fx_colours(cols)
    pal_lab = srgb_to_lab(pal)
    rgb = np.asarray(Image.open(args.sheet).convert("RGB"))
    mask = key_mask(rgb)
    # an effect is scattered pieces (shards, sparks), not one body: the sheet is cut at runs
    # of empty columns, for each boundary of an even split the nearest such run (a frame of
    # scattered sparks has wide gaps of its own, so the widest runs are not always the
    # frames' edges), or at the columns --cuts gives
    used = mask.sum(axis=0) >= 2
    runs, x = [], 0
    while x < len(used):
        if not used[x]:
            x0 = x
            while x < len(used) and not used[x]:
                x += 1
            if x0 > 0 and x < len(used):
                runs.append((x - x0, x0, x))
        else:
            x += 1
    if args.cuts:
        mids = sorted(int(v) for v in args.cuts.split(","))
    else:
        cand = [(a + b) // 2 for wdt, a, b in runs if wdt >= 12]
        mids = []
        for k in range(1, len(names)):
            want = len(used) * k // len(names)
            left = [c for c in cand if c not in mids]
            if not left:
                sys.exit("fx: not enough gaps between pieces for %d frames; give --cuts" % len(names))
            mids.append(min(left, key=lambda c: abs(c - want)))
        mids.sort()
    if len(mids) != len(names) - 1:
        sys.exit("fx: %d cuts for %d frames" % (len(mids), len(names)))
    edges = [0] + mids + [len(used)]
    boxes = []
    for i in range(len(names)):
        sl = mask[:, edges[i]:edges[i + 1]]
        rr, cc = np.nonzero(sl.any(axis=1))[0], np.nonzero(sl.any(axis=0))[0]
        boxes.append((edges[i] + cc[0], rr[0], edges[i] + cc[-1] + 1, rr[-1] + 1))
    clean = despill(rgb, mask)
    big = max(max(x1 - x0, y1 - y0) for x0, y0, x1, y1 in boxes)
    scale = args.size / float(big)
    frames = []
    for (x0, y0, x1, y1), name in zip(boxes, names):
        X0, Y0, X1, Y1 = max(0, x0 - 4), max(0, y0 - 4), min(rgb.shape[1], x1 + 4), min(rgb.shape[0], y1 + 4)
        m = mask[Y0:Y1, X0:X1]
        rgba = np.dstack([clean[Y0:Y1, X0:X1], (m * 255).astype(np.uint8)])
        cx, cy = (x0 + x1) / 2.0 - X0, (y0 + y1) / 2.0 - Y0
        # a pixel a quarter covered is kept: a spark's shards are thin and bright
        small, solid, ax, ay = shrink({"rgba": rgba, "ax": cx, "ay": cy, "scale": scale}, cover=0.25)
        h, w = solid.shape
        idx = np.zeros((h, w), np.uint8)
        ys, xs = np.nonzero(solid)
        idx[ys, xs] = nearest(small[ys, xs], pal_lab) + 1
        idx = cleanup(idx)
        rows, cc = np.nonzero(idx)
        if len(rows) == 0:
            sys.exit("fx: frame %s came out empty" % name)
        r0, r1, c0, c1 = rows.min(), rows.max() + 1, cc.min(), cc.max() + 1
        frames.append({"name": name, "idx": idx[r0:r1, c0:c1], "ax": int(round(ax - c0)), "ay": int(round(ay - r0))})
    write_fx_atlas(args, frames, cols, pal, "fx")


def cmd_fxgrid(args):
    """Painted props in a transparent grid, fitted to native limits."""
    names = args.names.split(",")
    if len(names) != args.columns * args.rows:
        sys.exit("fxgrid: names do not match the grid")
    cols = args.colours.split(",")
    pal = fx_colours(cols)
    lab = srgb_to_lab(pal)
    rgba = np.asarray(Image.open(args.sheet).convert("RGBA"))
    if rgba[..., 3].min() == 255:
        sys.exit("fxgrid: expected actual alpha transparency")
    height, width = rgba.shape[:2]
    frames = []
    crops = []
    for i, name in enumerate(names):
        row, col = divmod(i, args.columns)
        cell = rgba[row * height // args.rows:(row + 1) * height // args.rows,
                    col * width // args.columns:(col + 1) * width // args.columns]
        yy, xx = np.nonzero(cell[..., 3] >= 128)
        if not len(yy):
            sys.exit("fxgrid: empty cell " + name)
        if xx.min() == 0 or yy.min() == 0 or xx.max() == cell.shape[1] - 1 or yy.max() == cell.shape[0] - 1:
            sys.exit("fxgrid: " + name + " touches a cell edge")
        crop = cell[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
        crops.append((name, crop))
    shared_scale = min(min(args.size / float(c.shape[0]), args.width / float(c.shape[1])) for _, c in crops)
    if args.palette_colours:
        if args.palette_colours < 2 or args.palette_colours > 48:
            sys.exit("fxgrid: a separate palette needs 2 to 48 colours")
        pixels = np.concatenate([c[..., :3][c[..., 3] >= 128] for _, c in crops])
        pal = kmeans_palette(pixels, args.palette_colours)
        lab = srgb_to_lab(pal)
        cols = []  # The scene bank loads this palette instead of remapping FX names.
    for name, crop in crops:
        h, w = crop.shape[:2]
        scale = shared_scale if args.shared_scale else min(args.size / float(h), args.width / float(w))
        rgb, solid, ax, ay = shrink({"rgba": crop, "ax": w / 2.0, "ay": h - 1, "scale": scale})
        idx = np.zeros(solid.shape, np.uint8)
        idx[solid] = nearest(rgb[solid], lab) + 1
        idx = cleanup(idx)
        frames.append({"name": name, "idx": idx, "ax": int(round(ax)), "ay": idx.shape[0] - 1})
    write_fx_atlas(args, frames, cols, pal, "fxgrid")


def write_fx_atlas(args, frames, cols, pal, command):
    pos, height = pack(frames, width=256)
    atlas = np.zeros((height + 1, 256), np.uint8)
    rects = {}
    for f, (x, y) in zip(frames, pos):
        h, w = f["idx"].shape
        atlas[y:y + h, x:x + w] = f["idx"]
        rects[f["name"]] = {"x": int(x), "y": int(y), "w": int(w), "h": int(h), "ax": f["ax"], "ay": f["ay"]}
    out_png = os.path.join(SRC, "fx-%s.png" % args.id)
    save_indexed(out_png, atlas, np.vstack([np.zeros((1, 3), np.uint8), pal]), transparent0=True)
    json.dump({"source": "tools/fighter_art.py " + command + " from " + os.path.relpath(args.sheet, ROOT), "colours": cols, "frames": rects},
              open(os.path.join(SRC, "fx-%s.json" % args.id), "w"), indent=1)
    outdir = os.path.join(ROOT, "tools", "final-demand-preview")
    os.makedirs(outdir, exist_ok=True)
    lut = np.vstack([np.array([[70, 74, 80]], np.uint8), pal])
    Image.fromarray(lut[atlas], "RGB").resize((256 * 4, (height + 1) * 4), Image.Resampling.NEAREST).save(os.path.join(outdir, "fx-%s.png" % args.id))
    palette_name = "/".join(cols) if cols else "%d-colour scene palette" % len(pal)
    print("fx %s: %d frames, %s, the largest %d px -> %s" % (args.id, len(frames), palette_name, args.size, os.path.relpath(out_png, ROOT)))


# ===== CAMPAIGN PANELS =====
def cmd_scenes(args):
    """Paintings -> separate 320 x 144 panels, each with its own 128-colour band.
    The source manifest owns framing; no character or narrative painting is
    synthesized here. Only crop, downsample and native palette conversion."""
    spec = json.load(open(os.path.join(SRC, "scenes.source.json")))
    if args.id and args.id not in spec["scenes"]:
        sys.exit("scenes: unknown panel " + args.id)
    outdir = os.path.join(SRC, "scenes")
    preview = os.path.join(ROOT, "tools", "final-demand-preview", "scenes")
    os.makedirs(outdir, exist_ok=True)
    os.makedirs(preview, exist_ok=True)
    for sid, entry in spec["scenes"].items():
        if args.id and sid != args.id:
            continue
        im = Image.open(os.path.join(ART, entry["file"])).convert("RGB")
        if "crop" in entry:
            im = im.crop(tuple(entry["crop"]))
        w, h = im.size
        # Largest 20:9 crop, without stretching. Optional focus is a fraction of
        # the excess width/height rather than an unbounded point in the painting.
        if w * 144 > h * 320:
            cw = h * 320 // 144
            x = int(round((w - cw) * entry.get("x", 0.5)))
            im = im.crop((x, 0, x + cw, h))
        else:
            ch = w * 144 // 320
            y = int(round((h - ch) * entry.get("y", 0.5)))
            im = im.crop((0, y, w, y + ch))
        small = area_downscale(im, (320, 144)).filter(ImageFilter.UnsharpMask(radius=0.7, percent=60, threshold=2))
        rgb = np.asarray(small)
        pal = kmeans_palette(rgb.reshape(-1, 3), 128)
        idx = nearest(rgb.reshape(-1, 3), srgb_to_lab(pal)).reshape(144, 320)
        dest = os.path.join(outdir, sid + ".png")
        save_indexed(dest, idx, pal)
        Image.open(dest).resize((960, 432), Image.Resampling.NEAREST).save(os.path.join(preview, sid + ".png"))
        print("scene %s: 320 x 144, %d colours -> %s" % (sid, len(pal), os.path.relpath(dest, ROOT)))


# ===== STAGES =====
def cmd_stage_full(args):
    """A complete tall arena painting -> base and ceiling in one shared palette."""
    src = Image.open(args.painting).convert("RGB")
    w, h = src.size
    if w * 304 > h * 480:
        cw = h * 480 // 304
        x = (w - cw) // 2
        src = src.crop((x, 0, x + cw, h))
    else:
        ch = w * 304 // 480
        y = h - ch  # Preserve the authored floor when trimming excess ceiling.
        src = src.crop((0, y, w, y + ch))
    small = area_downscale(src, (480, 304)).filter(ImageFilter.UnsharpMask(radius=1.0, percent=45, threshold=2))
    pal = kmeans_palette(np.asarray(small).reshape(-1, 3), 128)
    idx = np.asarray(small.quantize(palette=palette_image(pal), dither=Image.Dither.FLOYDSTEINBERG))
    if idx.max() > 127:
        sys.exit("stage-full: quantised past 128 colours")
    for suffix, pixels in [("", idx[64:]), ("-ceiling", idx[:64])]:
        save_indexed(os.path.join(SRC, "stages", args.id + suffix + ".png"), pixels, pal)
    print("stage-full %s: 480 x 240 base + 480 x 64 ceiling, %d shared colours" % (args.id, len(np.unique(idx))))


def cmd_stage_ceiling(args):
    """An upward outpainting -> a separate 64-pixel band in the unchanged stage palette."""
    base = Image.open(os.path.join(SRC, "stages", args.id + ".png"))
    if base.mode != "P" or base.size != (480, 240):
        sys.exit("stage-ceiling: expected the existing indexed 480 x 240 arena")
    src = Image.open(args.painting).convert("RGB")
    small = src.resize((480, 304), Image.Resampling.LANCZOS).crop((0, 0, 480, 64))
    small = small.filter(ImageFilter.UnsharpMask(radius=1.0, percent=45, threshold=2))
    join = args.join_rows
    if join and not 2 <= join <= 32:
        sys.exit("stage-ceiling: --join-rows must be 0 or 2..32")
    if join:
        # Constrain only the new band to the existing native top edge. A repaint
        # can match the composition but still leave a colour step after reduction.
        rgb = np.asarray(small).astype(np.int32)
        edge = np.asarray(base.convert("RGB"))[0].astype(np.int32)
        for y in range(64 - join, 64):
            weight = (y - (64 - join)) * 256 // (join - 1)
            rgb[y] = (rgb[y] * (256 - weight) + edge * weight + 128) >> 8
        small = Image.fromarray(rgb.astype(np.uint8))
    pal = np.asarray(base.getpalette(), dtype=np.uint8).reshape(-1, 3)[:128]
    idx = np.asarray(small.quantize(palette=palette_image(pal), dither=Image.Dither.FLOYDSTEINBERG)).copy()
    if join:
        # Dither error from the preceding row must not disturb this fixed edge.
        idx[-1] = np.asarray(base)[0]
    if idx.max() > 127:
        sys.exit("stage-ceiling: quantised past the existing 128 colours")
    out = os.path.join(SRC, "stages", args.id + "-ceiling.png")
    save_indexed(out, idx, pal)
    print("stage-ceiling %s: 480 x 64, unchanged arena palette" % args.id)


def cmd_stage(args):
    src = Image.open(args.painting).convert("RGB")
    w, h = src.size
    th = 240
    tw = int(round(w * th / h))
    if tw < 480:
        sys.exit("stage: the painting is too narrow for a 480 x 240 stage at its height")
    big = src.resize((tw * 2, th * 2), Image.Resampling.BOX) if w > tw * 3 else src
    small = big.resize((tw, th), Image.Resampling.LANCZOS)
    x0 = int(round((tw - 480) * args.x))
    small = small.crop((x0, 0, x0 + 480, 240))
    small = small.filter(ImageFilter.UnsharpMask(radius=1.0, percent=45, threshold=2))
    px = np.asarray(small).reshape(-1, 3)
    pal = kmeans_palette(px, 128)
    q = small.quantize(palette=palette_image(pal), dither=Image.Dither.FLOYDSTEINBERG)
    idx = np.asarray(q)
    if idx.max() > 127:
        sys.exit("stage: quantised past 128 colours")
    out = os.path.join(SRC, "stages", args.id + ".png")
    save_indexed(out, idx, pal[:128])
    print("stage %s: %s -> %s, 480 x 240, %d colours" % (args.id, os.path.relpath(args.painting, ROOT), os.path.relpath(out, ROOT), len(np.unique(idx))))


COVER_W, COVER_H = 46, 40


def cmd_cover(args):
    """A painting -> games/final-demand/src/cover.png, the menu's 46 x 40 card. On the console
    the five covers share one frame and each card gets a band of 44 palette entries, so the
    cover takes at most 44 colours (indices 0 to 43, every one opaque). The window is the
    largest 46:40 rectangle in the painting divided by --zoom, centred at (--x, --y)."""
    src = Image.open(args.painting).convert("RGB")
    w, h = src.size
    cw = min(w, h * COVER_W / COVER_H) / args.zoom
    ch = cw * COVER_H / COVER_W
    x0 = min(max(args.x * w - cw / 2, 0), w - cw)
    y0 = min(max(args.y * h - ch / 2, 0), h - ch)
    crop = src.crop((int(round(x0)), int(round(y0)), int(round(x0 + cw)), int(round(y0 + ch))))
    small = area_downscale(crop, (COVER_W, COVER_H))
    small = small.filter(ImageFilter.UnsharpMask(radius=0.7, percent=args.sharpen, threshold=1))
    px = np.asarray(small).reshape(-1, 3)
    pal = kmeans_palette(px, args.colours)
    if args.dither:
        idx = np.asarray(small.quantize(palette=palette_image(pal), dither=Image.Dither.FLOYDSTEINBERG))
    else:
        idx = nearest(px, srgb_to_lab(pal)).reshape(COVER_H, COVER_W)
    used = np.unique(idx)
    if len(used) > 44:
        sys.exit("cover: %d colours, the card's band holds 44" % len(used))
    # drop colours nothing uses, so every index the build hands the console is drawn
    remap = np.zeros(256, np.uint8); remap[used] = np.arange(len(used))
    out = os.path.join(SRC, "cover.png")
    save_indexed(out, remap[idx], pal[used])
    print("cover: %s -> %s, %d x %d, %d colours" % (os.path.relpath(args.painting, ROOT), os.path.relpath(out, ROOT), COVER_W, COVER_H, len(used)))


def cmd_logo(args):
    """The title logo, painted on magenta -> games/final-demand/src/logo.png: keyed, trimmed,
    shrunk by area to --width pixels and given at most 16 colours of its own (indices 1 to
    16, 0 transparent). The title screen draws nothing in the FX band, so the game loads
    these sixteen there while the title is up."""
    rgb = np.asarray(Image.open(args.painting).convert("RGB"))
    m = key_mask(rgb)
    ys, xs = np.nonzero(m)
    if len(xs) == 0:
        sys.exit("logo: nothing but background")
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    clean = despill(rgb, m)[y0:y1, x0:x1]
    a = m[y0:y1, x0:x1].astype(np.float32)
    tw = args.width
    th = int(round(tw * (y1 - y0) / float(x1 - x0)))
    pre = np.dstack([clean * a[..., None], a * 255.0]).astype(np.float32)
    ch = [np.asarray(area_downscale(Image.fromarray(pre[..., c], "F"), (tw, th))) for c in range(4)]
    al = np.clip(ch[3], 0, 255) / 255.0
    rgb_s = np.dstack([np.where(al > 0.001, ch[c] / np.maximum(al, 0.001), 0) for c in range(3)])
    small = Image.fromarray(np.clip(rgb_s, 0, 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(radius=0.7, percent=50, threshold=1))
    px = np.asarray(small)
    solid = al > 0.5
    pal = kmeans_palette(px[solid], args.colours)
    idx = np.zeros((th, tw), np.uint8)
    idx[solid] = nearest(px[solid], srgb_to_lab(pal)) + 1
    out = os.path.join(SRC, "logo.png")
    save_indexed(out, idx, np.vstack([np.zeros((1, 3), np.uint8), pal]), transparent0=True)
    print("logo: %s -> %s, %d x %d, %d colours" % (os.path.relpath(args.painting, ROOT), os.path.relpath(out, ROOT), tw, th, len(np.unique(idx[solid]))))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("logo")
    s.add_argument("painting")
    s.add_argument("--width", type=int, default=210, help="the logo's width on screen in pixels")
    s.add_argument("--colours", type=int, default=16, help="at most 16, the FX band it borrows")
    s.set_defaults(fn=cmd_logo)
    s = sub.add_parser("cover")
    s.add_argument("painting")
    s.add_argument("--x", type=float, default=0.5, help="the window's centre across the painting, 0 to 1")
    s.add_argument("--y", type=float, default=0.5, help="the window's centre down the painting, 0 to 1")
    s.add_argument("--zoom", type=float, default=1.0, help="1 takes the largest 46:40 window, 2 half of it")
    s.add_argument("--colours", type=int, default=40, help="at most 44, the card's band on the console")
    s.add_argument("--sharpen", type=int, default=60)
    s.add_argument("--dither", action="store_true")
    s.set_defaults(fn=cmd_cover)
    s = sub.add_parser("stage")
    s.add_argument("id")
    s.add_argument("painting")
    s.add_argument("--x", type=float, default=0.5)
    s.set_defaults(fn=cmd_stage)
    s = sub.add_parser("idlebase")
    s.add_argument("id")
    s.add_argument("sheet")
    s.add_argument("--n", type=int, default=0)
    s.add_argument("--expect", type=int, default=0)
    s.set_defaults(fn=cmd_idlebase)
    s = sub.add_parser("stance")
    s.add_argument("sheet")
    s.add_argument("out")
    s.add_argument("--n", type=int, default=0)
    s.add_argument("--expect", type=int, default=0, help="how many figures the sheet holds, so touching ones are split")
    s.set_defaults(fn=cmd_stance)
    s = sub.add_parser("fighter")
    s.add_argument("id")
    s.add_argument("--height", type=int, default=0, help="the stance height in pixels (default sheets.json, 128)")
    s.set_defaults(fn=cmd_fighter)
    s = sub.add_parser("stage-ceiling")
    s.add_argument("id")
    s.add_argument("painting")
    s.add_argument("--join-rows", type=int, default=0, help="anchor the final 2..32 new rows to the unchanged arena edge")
    s.set_defaults(fn=cmd_stage_ceiling)
    s = sub.add_parser("stage-full")
    s.add_argument("id")
    s.add_argument("painting")
    s.set_defaults(fn=cmd_stage_full)
    s = sub.add_parser("grid")
    s.add_argument("id")
    s.add_argument("sheet")
    s.set_defaults(fn=cmd_grid)
    s = sub.add_parser("fx")
    s.add_argument("id")
    s.add_argument("sheet")
    s.add_argument("--names", required=True, help="the frame names, left to right, comma separated")
    s.add_argument("--colours", default="white,spark,gold,sparkHot,sparkRed", help="the FX colours from palette.js to draw in")
    s.add_argument("--size", type=int, default=48, help="the largest frame's longest side in pixels")
    s.add_argument("--cuts", default="", help="the sheet's x positions to cut at, comma separated, instead of finding them")
    s.set_defaults(fn=cmd_fx)
    s = sub.add_parser("fxgrid")
    s.add_argument("id")
    s.add_argument("sheet")
    s.add_argument("--names", required=True)
    s.add_argument("--columns", type=int, default=2)
    s.add_argument("--rows", type=int, default=3)
    s.add_argument("--size", type=int, default=120, help="maximum native height")
    s.add_argument("--width", type=int, default=96, help="maximum native width")
    s.add_argument("--shared-scale", action="store_true", help="keep successive states at one scale")
    s.add_argument("--palette-colours", type=int, default=0, help="own palette for a separate scene bank, at most 48 colours")
    s.add_argument("--colours", default="shadow,dustLo,dust,paperLine,paper,white,stamp,sparkRed,sparkHot,gold,spark,neonLo,neon,blockDeep,block")
    s.set_defaults(fn=cmd_fxgrid)
    s = sub.add_parser("portraits")
    s.set_defaults(fn=cmd_portraits)
    s = sub.add_parser("portrait")
    s.add_argument("id")
    s.add_argument("painting")
    s.set_defaults(fn=cmd_portrait)
    s = sub.add_parser("scenes")
    s.add_argument("--id", default="", help="convert just this panel from scenes.source.json")
    s.set_defaults(fn=cmd_scenes)
    s = sub.add_parser("patch")
    s.add_argument("id")
    s.add_argument("patch_id")
    s.add_argument("sheet")
    s.set_defaults(fn=cmd_patch)
    s = sub.add_parser("projectiles")
    s.add_argument("id")
    s.add_argument("sheet")
    s.set_defaults(fn=cmd_projectiles)
    s = sub.add_parser("idlevideo")
    s.add_argument("id")
    s.add_argument("video")
    s.add_argument("--frames", type=int, default=8)
    s.add_argument("--dip", type=float, default=0.03, help="the dip to aim for, a fraction of the figure's height")
    s.set_defaults(fn=cmd_idlevideo)
    args = ap.parse_args()
    args.fn(args)


if __name__ == "__main__":
    main()
