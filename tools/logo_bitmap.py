#!/usr/bin/env python3
"""
Turn the white Hocus Pocket wordmark into pixel bitmaps for the runtime.

  python tools/logo_bitmap.py path/to/wordmark-white.png

The wordmark is "Hocus Pocket" set in Archivo Black (fonts/ in the starter, SIL
Open Font License 1.1), white on transparent.

Prints a data URI for the page shell (trimmed, 440 px wide, alpha only, used as a CSS mask
in --hocus-logo; a file would be blocked by CORS over file://) and JS objects {w, h, rows}
where each row is a string of digits 0-3, one per pixel: the pixel's coverage in four
levels, the way 16-bit consoles shaded title fonts. Shading is what keeps the edges from
looking jagged when the 320 x 240 screen is shown at 4x. Paste the output into --hocus-logo
and LOGO_S / LOGO_L in index.html.
"""
import base64, io, sys
from PIL import Image

SIZES = {"LOGO_S": 11, "LOGO_L": 18}
LEVELS = 4

src = Image.open(sys.argv[1]).convert("RGBA")
src = src.crop(src.getbbox())
shell = src.resize((440, round(src.height * 440 / src.width)), Image.LANCZOS).getchannel("A")
shell = Image.merge("LA", (Image.new("L", shell.size, 255), shell))
buf = io.BytesIO(); shell.save(buf, "PNG", optimize=True)
print("  --hocus-logo: url(data:image/png;base64,%s);" % base64.b64encode(buf.getvalue()).decode())

for name, h in SIZES.items():
    w = round(src.width * h / src.height)
    sm = src.resize((w, h), Image.LANCZOS)
    px = sm.load()
    rows = []
    for y in range(h):
        rows.append("".join(str(round(px[x, y][3] / 255 * (LEVELS - 1))) for x in range(w)))
    print("  const %s = { w: %d, h: %d, rows: [%s] };" % (name, w, h, ", ".join('"%s"' % r for r in rows)))
