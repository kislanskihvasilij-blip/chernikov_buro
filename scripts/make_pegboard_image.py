"""Draws the pegboard pictures (pegboard-1..4) until real photos of the bureau's own boards exist.

Run from the project root: python scripts/make_pegboard_image.py
"""
import math
import random

from PIL import Image, ImageDraw, ImageFilter

K = 2  # draw at twice the size, then downsample for smooth edges
OUT = "public/products"
WALL_TOP, WALL_BOTTOM = (241, 236, 227), (226, 218, 205)
BIRCH = (228, 207, 172)
WHITE = (240, 238, 232)
PLY_EDGE = [(214, 188, 146), (190, 160, 118), (220, 196, 156), (186, 156, 112)]


def wall(w, h):
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    for y in range(h):
        t = y / h
        d.line((0, y, w, y), fill=tuple(round(a + (b - a) * t) for a, b in zip(WALL_TOP, WALL_BOTTOM)))
    return img


def shadow(img, box, radius, offset, blur, strength):
    m = Image.new("L", img.size, 0)
    x0, y0, x1, y1 = box
    ImageDraw.Draw(m).rounded_rectangle((x0 + offset[0], y0 + offset[1], x1 + offset[0], y1 + offset[1]), radius, fill=strength)
    img.paste((95, 78, 58), (0, 0), m.filter(ImageFilter.GaussianBlur(blur)))


def board(img, box, color, holes_color, seed):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    r = 22 * K
    shadow(img, box, r, (18 * K, 26 * K), 30 * K, 110)
    # the board's thickness shows as a darker rim on the right and bottom
    edge = Image.new("L", img.size, 0)
    ImageDraw.Draw(edge).rounded_rectangle((x0 + 6 * K, y0 + 6 * K, x1 + 6 * K, y1 + 6 * K), r, fill=255)
    img.paste(tuple(round(c * 0.78) for c in color), (0, 0), edge)
    face = Image.new("RGB", (w, h), color)
    g = ImageDraw.Draw(face)
    if color == BIRCH:
        for _ in range(140):  # plywood grain
            y = rnd.randrange(h)
            shade = rnd.randint(-14, 9)
            phase = rnd.random() * 6
            pts = [(x, y + 7 * K * math.sin(x / (90 * K) + phase)) for x in range(0, w + 40, 40)]
            g.line(pts, fill=tuple(max(0, min(255, c + shade)) for c in color), width=rnd.randint(1, 3) * K)
        face = face.filter(ImageFilter.GaussianBlur(1.4 * K))
    light = Image.linear_gradient("L").rotate(90).resize((w, h))  # soft light from the left
    face = Image.composite(face, Image.new("RGB", (w, h), tuple(round(c * 0.93) for c in color)), light)
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    img.paste(face, (x0, y0), mask)
    d = ImageDraw.Draw(img)
    step, rad = 64 * K, 10 * K
    cols, rows = w // step, h // step
    ox, oy = x0 + (w - (cols - 1) * step) // 2, y0 + (h - (rows - 1) * step) // 2
    for row in range(rows):
        for col in range(cols):
            cx, cy = ox + col * step, oy + row * step
            d.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=holes_color)
            # lit lower lip of the hole gives it depth
            d.arc((cx - rad, cy - rad, cx + rad, cy + rad), 20, 160, fill=tuple(round(c * 0.85) for c in color), width=2 * K)
    return ox, oy, step


def shelf(img, x, y, length, color):
    depth, thick = 26 * K, 14 * K
    blur = Image.new("L", img.size, 0)
    ImageDraw.Draw(blur).rectangle((x + 6 * K, y + thick, x + length + 10 * K, y + thick + 24 * K), fill=120)
    img.paste((95, 78, 58), (0, 0), blur.filter(ImageFilter.GaussianBlur(10 * K)))
    d = ImageDraw.Draw(img)
    top = tuple(min(255, c + 12) for c in color)
    d.polygon([(x, y), (x + length, y), (x + length + 8 * K, y - depth // 3), (x + 8 * K, y - depth // 3)], fill=top)
    for i, c in enumerate(PLY_EDGE * 2):  # laminated plywood edge
        band = thick / 8
        d.rectangle((x, y + i * band, x + length, y + (i + 1) * band), fill=c)


def dowel(img, cx, cy):
    d = ImageDraw.Draw(img)
    r, length = 11 * K, 30 * K
    sh = Image.new("L", img.size, 0)
    ImageDraw.Draw(sh).ellipse((cx + 4 * K, cy + 10 * K, cx + length + 10 * K, cy + 2 * r + 8 * K), fill=110)
    img.paste((95, 78, 58), (0, 0), sh.filter(ImageFilter.GaussianBlur(7 * K)))
    d = ImageDraw.Draw(img)
    d.rectangle((cx, cy - r, cx + length, cy + r), fill=(214, 184, 138))
    d.rectangle((cx, cy - r, cx + length, cy - r // 2), fill=(232, 208, 166))
    d.ellipse((cx + length - r // 2, cy - r, cx + length + r // 2, cy + r), fill=(224, 196, 150), outline=(196, 164, 118), width=K)


def books(d, x, y, colors):
    for i, (c, hgt) in enumerate(colors):
        d.rectangle((x + i * 20 * K, y - hgt * K, x + i * 20 * K + 17 * K, y), fill=c)
        d.line((x + i * 20 * K + 3 * K, y - hgt * K + 8 * K, x + i * 20 * K + 14 * K, y - hgt * K + 8 * K), fill=(240, 232, 214), width=K)


def plant(d, x, y):
    d.polygon([(x, y - 46 * K), (x + 52 * K, y - 46 * K), (x + 44 * K, y), (x + 8 * K, y)], fill=(196, 120, 86))
    d.rectangle((x - 3 * K, y - 52 * K, x + 55 * K, y - 44 * K), fill=(206, 132, 96))
    for dx, dy, w, h in [(-14, -110, 34, 64), (14, -126, 30, 78), (34, -104, 34, 60), (2, -92, 24, 44)]:
        d.ellipse((x + dx * K, y + dy * K, x + (dx + w) * K, y + (dy + h) * K), fill=(94, 128, 86))


def cup(d, x, y):
    d.rectangle((x, y - 40 * K, x + 40 * K, y), fill=(238, 234, 226))
    d.ellipse((x, y - 46 * K, x + 40 * K, y - 34 * K), fill=(222, 216, 204))
    d.arc((x + 32 * K, y - 32 * K, x + 54 * K, y - 10 * K), 270, 90, fill=(238, 234, 226), width=5 * K)


def save(img, n, crop=None):
    if crop:
        img = img.crop(crop)
    img = img.resize((1200, 1200), Image.LANCZOS)
    img.save(f"{OUT}/pegboard-{n}.webp", quality=84, method=6)
    img.resize((600, 600), Image.LANCZOS).save(f"{OUT}/pegboard-{n}-sm.webp", quality=84, method=6)


def furnished(color, holes, seed):
    S = 1200 * K
    img = wall(S, S)
    ox, oy, step = board(img, (230 * K, 130 * K, 970 * K, 1070 * K), color, holes, seed)
    s1, s2, s3 = oy + 2 * step, oy + 6 * step, oy + 10 * step
    shelf(img, ox - 14 * K, s1, 4 * step, BIRCH)
    shelf(img, ox + 4 * step - 14 * K, s2, 4 * step + 28 * K, BIRCH)
    shelf(img, ox - 14 * K, s3, 6 * step, BIRCH)
    d = ImageDraw.Draw(img)
    books(d, ox + 8 * K, s1, [((120, 92, 70), 92), ((168, 140, 104), 80), ((84, 98, 94), 98), ((198, 176, 140), 86)])
    plant(d, ox + 5 * step + 10 * K, s2)
    cup(d, ox + 7 * step, s2)
    books(d, ox + 3 * step, s3, [((150, 120, 92), 84), ((96, 110, 104), 96)])
    cup(d, ox + 30 * K, s3)
    for col, row in [(1, 4), (2, 4), (6, 8), (7, 8), (0, 8)]:
        dowel(img, ox + col * step - 8 * K, oy + row * step)
    return img


img1 = furnished(BIRCH, (116, 92, 66), 3)
save(img1, 1)
save(furnished(WHITE, (150, 146, 138), 5), 2)
save(img1, 3, crop=(430 * K, 330 * K, 1030 * K, 930 * K))  # close-up of a shelf and the pegs

wide = wall(1200 * K, 1200 * K)
for i, x in enumerate((150, 640)):
    ox, oy, step = board(wide, (x * K, 260 * K, (x + 410) * K, 940 * K), BIRCH, (116, 92, 66), 11 + i)
    shelf(wide, ox - 12 * K, oy + 3 * step, 4 * step + 24 * K, BIRCH)
    shelf(wide, ox - 12 * K, oy + 7 * step, 3 * step, BIRCH)
    dowel(wide, ox + step, oy + 5 * step)
    dowel(wide, ox + 2 * step, oy + 5 * step)
    if i == 0:
        books(ImageDraw.Draw(wide), ox + 6 * K, oy + 3 * step, [((120, 92, 70), 80), ((84, 98, 94), 90)])
    else:
        plant(ImageDraw.Draw(wide), ox + step, oy + 3 * step)
save(wide, 4)

for n in range(1, 5):
    assert Image.open(f"{OUT}/pegboard-{n}-sm.webp").size == (600, 600)
print("ok")
