#!/usr/bin/env python3
# SHARED CONTROLS 3: a real page TODAY beside REBUILT, cropped to where the part moved.
# Input: two full-page pictures of ONE page at ONE width taken by the proof tool
# (rebuild-guard/tools/proofPages.mjs take), the base's and the tip's. The crop is the box of
# the pixels that differ (the part itself), grown by a margin and capped in height; with
# --at x,y,w,h the crop is given instead (for a page whose part did not move in pixels).
#   python3 -I pair.py <today.png> <rebuilt.png> <out.jpg> [--margin 160] [--cap 900] [--at x,y,w,h] [--title "..."]
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

args = sys.argv[1:]
def opt(name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
margin = int(opt('--margin', '160')); cap = int(opt('--cap', '900')); at = opt('--at'); title = opt('--title', '')
a_path, b_path, out = args[:3]
a = Image.open(a_path).convert('RGB'); b = Image.open(b_path).convert('RGB')
w = min(a.width, b.width); h = min(a.height, b.height)
if at:
    x0, y0, cw, ch = map(int, at.split(','))
    box = (x0, y0, x0 + cw, y0 + ch)
else:
    bbox = ImageChops.difference(a.crop((0, 0, w, h)), b.crop((0, 0, w, h))).getbbox()
    if not bbox:
        sys.exit(f'no pixel differs between {a_path} and {b_path}; give --at')
    x0, y0, x1, y1 = bbox
    y1 = min(y1, y0 + cap)
    box = (max(0, x0 - margin), max(0, y0 - margin), min(w, x1 + margin), min(h, y1 + margin))
    print('diff box', bbox, 'crop', box)
ca, cb = a.crop(box), b.crop(box)
label_h = 34
font = ImageFont.load_default(size=20) if hasattr(ImageFont, 'load_default') else None
gap = 24
side = ca.width < 700  # a phone crop stands side by side; a desk crop stands above and below
if side:
    canvas = Image.new('RGB', (ca.width * 2 + gap, ca.height + label_h * 2), 'white')
    canvas.paste(ca, (0, label_h * 2)); canvas.paste(cb, (ca.width + gap, label_h * 2))
    d = ImageDraw.Draw(canvas)
    d.text((8, 4), title, fill='black', font=font)
    d.text((8, label_h + 4), 'TODAY', fill='black', font=font)
    d.text((ca.width + gap + 8, label_h + 4), 'REBUILT', fill='black', font=font)
else:
    canvas = Image.new('RGB', (ca.width, ca.height * 2 + label_h * 3 + gap), 'white')
    d = ImageDraw.Draw(canvas)
    d.text((8, 4), title, fill='black', font=font)
    d.text((8, label_h + 4), 'TODAY', fill='black', font=font)
    canvas.paste(ca, (0, label_h * 2))
    d.text((8, label_h * 2 + ca.height + gap + 4), 'REBUILT', fill='black', font=font)
    canvas.paste(cb, (0, label_h * 3 + ca.height + gap))
canvas.save(out, quality=88)
print('wrote', out, canvas.size)
