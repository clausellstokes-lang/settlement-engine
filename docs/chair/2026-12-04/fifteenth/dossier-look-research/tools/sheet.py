#!/usr/bin/env python3
"""Contact sheets for one bucket: 12 samples per sheet (4 x 3), each labelled with its file number.
usage: sheet.py <bucket-dir>   -> <bucket-dir>/sheets/sheet-1.jpg ..."""
import sys, os, glob
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
d = sys.argv[1]; files = sorted(glob.glob(os.path.join(d, 'view', '*.jpg')))
os.makedirs(os.path.join(d, 'sheets'), exist_ok=True)
CW, CH, PAD, COLS, ROWS = 440, 560, 14, 4, 3
per = COLS * ROWS
for i in range(0, len(files), per):
    sheet = Image.new('RGB', (COLS * (CW + PAD) + PAD, ROWS * (CH + 26 + PAD) + PAD), (236, 236, 232))
    dr = ImageDraw.Draw(sheet)
    for j, f in enumerate(files[i:i + per]):
        im = Image.open(f).convert('RGB'); w, h = im.size
        if h / w > CH / CW * 1.15: im = im.crop((0, 0, w, int(w * CH / CW * 1.15))); w, h = im.size
        s = min(CW / w, CH / h); im = im.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
        x = PAD + (j % COLS) * (CW + PAD); y = PAD + (j // COLS) * (CH + 26 + PAD)
        sheet.paste(im, (x + (CW - im.size[0]) // 2, y + 22))
        dr.text((x + 2, y + 4), os.path.basename(f)[:58], fill=(20, 20, 20))
    out = os.path.join(d, 'sheets', 'sheet-%d.jpg' % (i // per + 1)); sheet.save(out, 'JPEG', quality=84); print(out, sheet.size)
