#!/usr/bin/env python3
"""pairsheet.py: N captures side by side, top-aligned, one caption above each.

usage: pairsheet.py --out OUT.png [--title T] [--col-width W] [--max-height H]
                    --col PATH::CAPTION[::x,y,w,h] [--col ...]
Crop boxes are in the capture's own pixels. Columns are scaled to --col-width
(never upscaled past 1:1 unless --allow-up) and cut at --max-height after scaling.
"""
import argparse, sys
from PIL import Image, ImageDraw, ImageFont
Image.MAX_IMAGE_PIXELS = None

def font(size, bold=False):
    for p in (
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
        '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    ):
        try:
            return ImageFont.truetype(p, size)
        except OSError:
            continue
    return ImageFont.load_default()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--title', default='')
    ap.add_argument('--col-width', type=int, default=1200)
    ap.add_argument('--max-height', type=int, default=2600)
    ap.add_argument('--allow-up', action='store_true')
    ap.add_argument('--col', action='append', required=True)
    a = ap.parse_args()

    gutter, pad = 36, 36
    cap_f, title_f = font(26, True), font(30, True)
    cols = []
    for spec in a.col:
        parts = spec.split('::')
        path, caption = parts[0], parts[1] if len(parts) > 1 else ''
        im = Image.open(path).convert('RGB')
        if len(parts) > 2 and parts[2]:
            x, y, w, h = [int(v) for v in parts[2].split(',')]
            im = im.crop((x, y, min(im.width, x + w), min(im.height, y + h)))
        scale = a.col_width / im.width
        if scale > 1 and not a.allow_up:
            scale = 1.0
        if scale != 1.0:
            im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
        cut = im.height > a.max_height
        if cut:
            im = im.crop((0, 0, im.width, a.max_height))
        cols.append((im, caption, cut))

    title_h = 56 if a.title else 0
    cap_h = 46
    W = pad * 2 + sum(c[0].width for c in cols) + gutter * (len(cols) - 1)
    H = pad + title_h + cap_h + max(c[0].height for c in cols) + pad
    sheet = Image.new('RGB', (W, H), (255, 255, 255))
    d = ImageDraw.Draw(sheet)
    if a.title:
        d.text((pad, pad - 6), a.title, fill=(20, 20, 20), font=title_f)
    x = pad
    top = pad + title_h
    for im, caption, cut in cols:
        full = caption + ('  (cut here; the page runs on)' if cut else '')
        short = caption + ('  (cut)' if cut else '')
        text = full if d.textlength(full, font=cap_f) <= im.width else short
        f = cap_f
        size = 26
        while d.textlength(text, font=f) > im.width and size > 14:
            size -= 1; f = font(size, True)
        d.text((x, top), text, fill=(60, 60, 60), font=f)
        sheet.paste(im, (x, top + cap_h))
        d.rectangle((x - 1, top + cap_h - 1, x + im.width, top + cap_h + im.height), outline=(170, 170, 170))
        x += im.width + gutter
    sheet.save(a.out, optimize=True)
    print(a.out, sheet.size)

if __name__ == '__main__':
    sys.exit(main())
