# pixDiff.py <a.png> <b.png> [diff.png]: the two pictures' sizes, the count of differing pixels (any channel), and the
# box that holds them; optionally a picture of where they lie (SITE-PAGE LANDING 7, unit C). Run with python3 -I.
import sys
from PIL import Image, ImageChops
a = Image.open(sys.argv[1]).convert('RGB'); b = Image.open(sys.argv[2]).convert('RGB')
print('sizes', a.size, b.size)
w, h = min(a.size[0], b.size[0]), min(a.size[1], b.size[1])
d = ImageChops.difference(a.crop((0, 0, w, h)), b.crop((0, 0, w, h)))
m = d.convert('L').point(lambda v: 255 if v > 0 else 0)
n = sum(1 for v in m.getdata() if v)
print('differing', n, 'of', w * h, 'box', m.getbbox(), 'largest channel', max(max(c) for c in [x for x in d.getextrema()]))
if len(sys.argv) > 3: m.save(sys.argv[3])
