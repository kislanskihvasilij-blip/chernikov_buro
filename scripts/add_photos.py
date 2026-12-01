"""Adds extra product photos: frames from the public Yandex Disk shoot plus the square lamp shots.

Photos 1 and 2 of a product stay the square card pictures; photos 3+ keep their own shape and are
shown whole in the product dialog. Run from the project root:
  python scripts/add_photos.py <folder with the chat photos 38..50.webp>
"""
import io
import json
import os
import sys
import urllib.parse
import urllib.request

from PIL import Image, ImageOps

DISK = "https://disk.yandex.ru/d/81S0X7GLt-Xi7w"
API = "https://cloud-api.yandex.net/v1/disk/public/resources"
OUT = "public/products"
LG, SM = 1280, 700

# DSC numbers per product, in display order; photos 1 and 2 already exist for these
DISK_EXTRA = {
    "lam": [5268, 5272, 5286, 5304, 5358],
    "oro": [5321, 5324, 5340, 5350, 5348],
    "osnova-600": [5364, 5386, 5380, 5375],
    "sloi": [5402, 5405, 5415, 5425, 5411],
    "vertikal": [5447, 5444, 5458, 5472, 5451],
    "mid-century-black-plywood-1000": [5079, 5089, 5099, 5108, 5115],
    "simplex-black-plywood-1000": [5489, 5493, 5494, 5507, 5525],
    "simplex-plywood-1000": [5130, 5146, 5150, 5159, 5136],
    "mid-century-plywood-800": [5170, 5172, 5177, 5185],
    "simplex-plywood-800": [5215, 5220, 5225, 5231, 5236],
}
# square lamp: chat photos; the first two (white background) become the square card pictures
SQUARE = {"slug": "mid-century-square", "card": ["44.webp", "47.webp"], "extra": ["43.webp", "45.webp", "48.webp", "50.webp", "46.webp"]}


def save(im, slug, n):
    im = ImageOps.exif_transpose(im).convert("RGB")
    for size, suffix in ((LG, ""), (SM, "-sm")):
        copy = im.copy()
        copy.thumbnail((size, size), Image.LANCZOS)
        copy.save(f"{OUT}/{slug}-{n}{suffix}.webp", quality=80, method=6)


def squared(im):
    """Pads to a square with the photo's own corner colour, so the whole lamp stays in the card."""
    im = ImageOps.exif_transpose(im).convert("RGB")
    side = max(im.size)
    bg = im.getpixel((2, 2))
    canvas = Image.new("RGB", (side, side), bg)
    canvas.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    return canvas


def disk_frame(dsc):
    q = urllib.parse.urlencode({"public_key": DISK, "path": f"/DSC_{dsc}.jpg", "preview_size": "1600x", "preview_crop": "false"})
    item = json.load(urllib.request.urlopen(f"{API}?{q}", timeout=60))
    return Image.open(io.BytesIO(urllib.request.urlopen(item["preview"], timeout=120).read()))


counts = {}
for slug, frames in DISK_EXTRA.items():
    assert os.path.exists(f"{OUT}/{slug}-2.webp"), slug
    for k, dsc in enumerate(frames, start=3):
        save(disk_frame(dsc), slug, k)
    counts[slug] = 2 + len(frames)

chat = sys.argv[1]
for n, name in enumerate(SQUARE["card"], start=1):
    save(squared(Image.open(f"{chat}/{name}")), SQUARE["slug"], n)
for n, name in enumerate(SQUARE["extra"], start=3):
    save(Image.open(f"{chat}/{name}"), SQUARE["slug"], n)
counts[SQUARE["slug"]] = 2 + len(SQUARE["extra"])

for slug, total in counts.items():
    for n in range(1, total + 1):
        assert os.path.exists(f"{OUT}/{slug}-{n}.webp") and os.path.exists(f"{OUT}/{slug}-{n}-sm.webp"), (slug, n)
print(json.dumps(counts))
