"""Builds public/og-image.jpg, the 1200x630 picture shown when the site link is shared.

Uses the hero lamp cut-out and the hero fonts (Manrope, Lora italic) from node_modules.
Run from the project root: python scripts/make_og_image.py
"""
import io
import os

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1200, 630
BG = (22, 17, 14)
CREAM = (241, 231, 216)
GLOW = (255, 176, 102)
MUTED = (179, 162, 140)
FONTS = "node_modules/@fontsource-variable"


def font(family, style, size, weight):
    """Fontsource splits a family by script; returns (cyrillic, latin) faces plus the latin cmap."""
    faces = []
    for subset in ("cyrillic", "latin"):
        tt = TTFont(f"{FONTS}/{family}/files/{family}-{subset}-wght-{style}.woff2")
        data = io.BytesIO()
        tt.save(data)  # woff2 -> sfnt, which FreeType reads
        data.seek(0)
        f = ImageFont.truetype(data, size)
        f.set_variation_by_axes([weight])
        faces.append((f, set(tt.getBestCmap())))
    return faces


def centered(draw, y, text, faces, fill):
    # each character goes to the first subset that has it (punctuation lives in latin)
    pick = lambda ch: next((f for f, cmap in faces if ord(ch) in cmap), faces[0][0])
    width = sum(draw.textlength(ch, font=pick(ch)) for ch in text)
    x = (W - width) / 2
    for ch in text:
        draw.text((x, y), ch, font=pick(ch), fill=fill)
        x += draw.textlength(ch, font=pick(ch))


canvas = Image.new("RGB", (W, H), BG)

# warm light falling from the lamp bar
glow = Image.new("L", (W, H), 0)
ImageDraw.Draw(glow).ellipse((150, 150, W - 150, 470), fill=120)
glow = glow.filter(ImageFilter.GaussianBlur(90))
canvas = Image.composite(Image.new("RGB", (W, H), (120, 72, 38)), canvas, glow)

lamp = Image.open("public/hero/lamp-cutout.png").convert("RGBA")
lamp_w = 640
lamp = lamp.resize((lamp_w, round(lamp.height * lamp_w / lamp.width)), Image.LANCZOS)
lamp_x, lamp_y = (W - lamp_w) // 2, 34

# a thin hot line under the bar, like the lit hero
bar_bottom = lamp_y + round(lamp.height * 0.9614)
line = Image.new("L", (W, H), 0)
ImageDraw.Draw(line).rectangle((lamp_x + 14, bar_bottom - 2, lamp_x + lamp_w - 14, bar_bottom + 2), fill=255)
canvas = Image.composite(Image.new("RGB", (W, H), GLOW), canvas, line.filter(ImageFilter.GaussianBlur(10)))
canvas = Image.composite(Image.new("RGB", (W, H), (255, 226, 190)), canvas, line.filter(ImageFilter.GaussianBlur(2)))
canvas.paste(lamp, (lamp_x, lamp_y), lamp)

draw = ImageDraw.Draw(canvas)
centered(draw, 384, "СТОЛЯРНОЕ БЮРО · КРАСНОДАР", font("manrope", "normal", 20, 500), MUTED)
centered(draw, 420, "Свет, собранный", font("manrope", "normal", 76, 500), CREAM)
centered(draw, 500, "из дерева", font("lora", "italic", 80, 400), GLOW)

os.makedirs("public", exist_ok=True)
canvas.save("public/og-image.jpg", quality=88, optimize=True, progressive=True)
assert Image.open("public/og-image.jpg").size == (W, H)
print("public/og-image.jpg", os.path.getsize("public/og-image.jpg"))
