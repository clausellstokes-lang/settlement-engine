#!/usr/bin/env python3
"""noteranges.py: for a look-sample capture, find the builder's note blocks (grey-blue ground) and
print the y-ranges (capture px) of the note blocks and of the page segments between them."""
import sys, json, glob, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
def ranges(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    xs = [int(w * f) for f in (0.30, 0.50, 0.70)]
    px = im.load()
    rows = []
    for y in range(0, h, 2):
        n = 0
        for x in xs:
            r, g, b = px[x, y]
            if b >= r and b > 225 and r > 225:   # grey-blue note ground (cream has r > b by a wide margin)
                n += 1
        rows.append(n >= 2)
    out, start = [], None
    for i, v in enumerate(rows):
        if v and start is None: start = i
        if not v and start is not None:
            if (i - start) * 2 >= 24: out.append((start * 2, i * 2))
            start = None
    if start is not None: out.append((start * 2, h))
    return h, out
if __name__ == '__main__':
    res = {}
    for p in sorted(glob.glob(sys.argv[1])):
        h, r = ranges(p)
        res[os.path.basename(p)] = {'h': h, 'notes': r}
        print(os.path.basename(p), h, r)
    json.dump(res, open(sys.argv[2], 'w'))
