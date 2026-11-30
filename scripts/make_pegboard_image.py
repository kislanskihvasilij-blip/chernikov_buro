"""Draws the card picture for the made-to-order pegboard until real photos exist.

Run from the project root: python scripts/make_pegboard_image.py
"""
import random

from PIL import Image, ImageDraw, ImageFilter

S = 1200
WALL = (238, 232, 221)
BIRCH = (226, 205, 170)
HOLE = (120, 96, 70)
EDGE = (196, 168, 126)

random.seed(7)
img = Image.new("RGB", (S, S), WALL)

# soft shadow, then the board
shadow = Image.new("L", (S, S), 0)
ImageDraw.Draw(shadow).rounded_rectangle((250, 150, 970, 1080), 26, fill=90)
img.paste((150, 132, 110), (0, 0), shadow.filter(ImageFilter.GaussianBlur(28)))
board = Image.new("RGB", (700, 900), BIRCH)
grain = ImageDraw.Draw(board)
for y in range(0, 900, 6):
    shade = random.randint(-10, 8)
    grain.line((0, y + random.randint(-2, 2), 700, y + random.randint(-3, 3)), fill=tuple(c + shade for c in BIRCH), width=3)
board = board.filter(ImageFilter.GaussianBlur(1.2))
mask = Image.new("L", board.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 699, 899), 24, fill=255)
img.paste(board, (240, 140), mask)

draw = ImageDraw.Draw(img)
holes = [(300 + c * 68, 205 + r * 68) for r in range(12) for c in range(9)]
for x, y in holes:
    draw.ellipse((x - 11, y - 11, x + 11, y + 11), fill=HOLE)


def shelf(x, y, w):
    draw.rectangle((x, y + 16, x + w, y + 26), fill=(170, 150, 120))  # shadow under the shelf
    draw.rectangle((x, y, x + w, y + 16), fill=(236, 214, 178))
    draw.rectangle((x, y + 13, x + w, y + 16), fill=EDGE)


def dowel(x, y):
    draw.ellipse((x - 13, y - 13, x + 13, y + 13), fill=(214, 186, 140), outline=EDGE, width=3)


shelf(296, 300, 300)
shelf(568, 640, 300)
shelf(296, 912, 380)
for x, y in [(704, 341), (772, 341), (364, 545), (432, 545), (364, 749), (840, 885)]:
    dowel(x, y)

img.save("public/products/pegboard-1.webp", quality=82, method=6)
img.resize((600, 600), Image.LANCZOS).save("public/products/pegboard-1-sm.webp", quality=82, method=6)
assert Image.open("public/products/pegboard-1-sm.webp").size == (600, 600)
print("ok")
