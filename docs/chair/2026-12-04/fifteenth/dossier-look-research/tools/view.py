#!/usr/bin/env python3
"""Make inspection copies: for every image in a bucket dir (NN-slug.png/jpg/...), write view/NN-slug.jpg
no larger than 1200 px on the long side (tall screenshots are kept whole up to 1200x2400). usage: view.py <bucket-dir>"""
import sys, os, glob
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
d = sys.argv[1]; os.makedirs(os.path.join(d, 'view'), exist_ok=True)
for f in sorted(glob.glob(os.path.join(d, '*'))):
    if not f.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.webp', '.tif', '.tiff')): continue
    out = os.path.join(d, 'view', os.path.splitext(os.path.basename(f))[0] + '.jpg')
    if os.path.exists(out): continue
    try:
        im = Image.open(f).convert('RGB'); w, h = im.size
        if h > 2.0 * w: im = im.crop((0, 0, w, int(2.0 * w))); w, h = im.size   # very long pages: the first two widths
        s = min(1200 / w, 2400 / h, 1.0)
        if s < 1: im = im.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
        im.save(out, 'JPEG', quality=82); print('view', out, im.size)
    except Exception as e: print('SKIP', f, e)
