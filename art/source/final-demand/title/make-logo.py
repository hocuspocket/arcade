# Draws src/logo.png: a red-stamped final notice on cream paper. 190x70, hard edges,
# colour 0 transparent, colours 1..6 only (the title lends them to the FX band).
from PIL import Image, ImageDraw, ImageFont
W, H = 190, 70
INK, PAPER, RED, DRED, SHADE, GOLD = 1, 2, 3, 4, 5, 6
pal = [(0,0,0), (20,14,18), (243,232,205), (214,36,36), (128,18,28), (205,190,158), (232,184,52)]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def text_mask(txt, size, width):
    f = ImageFont.truetype(FONT, size)
    m = Image.new("1", (400, 120), 0); d = ImageDraw.Draw(m)
    d.text((0, 0), txt, font=f, fill=1)
    bb = m.getbbox(); m = m.crop(bb)
    return m.resize((width, int(m.height * width / m.width * 0.78)), Image.NEAREST)
im = Image.new("P", (W, H), 0); im.putpalette(sum(([*c] for c in pal), []) + [0] * (768 - 21))
d = ImageDraw.Draw(im)
d.rectangle([0, 0, W - 1, H - 1], fill=INK)
d.rectangle([2, 2, W - 3, H - 3], fill=GOLD)
d.rectangle([4, 4, W - 5, H - 5], fill=INK)
d.rectangle([5, 5, W - 6, H - 6], fill=PAPER)
d.rectangle([8, 8, W - 9, H - 9], outline=DRED)
def paste(mask, x, y, col):
    for yy in range(mask.height):
        for xx in range(mask.width):
            if mask.getpixel((xx, yy)): im.putpixel((x + xx, y + yy), col)
fm = text_mask("FINAL", 60, 96)
paste(fm, (W - fm.width) // 2 + 1, 13, SHADE); paste(fm, (W - fm.width) // 2, 12, INK)
dm = text_mask("DEMAND", 60, 162)
x = (W - dm.width) // 2
paste(dm, x + 2, 35, INK); paste(dm, x, 33, RED)
d.rectangle([14, 58, W - 15, 59], fill=DRED)
im.save("games/final-demand/src/logo.png", transparency=0)
print(fm.size, dm.size)
