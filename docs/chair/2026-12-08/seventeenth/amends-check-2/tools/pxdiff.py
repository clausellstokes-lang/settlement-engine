# pxdiff.py: AMENDS CHECK 2. Count the pixels that differ between two PNG pictures of the same size (any channel);
# prints "<a> vs <b>: <n> px differ of <total>" or "size differs". Run with python3 -I.
import sys, warnings
warnings.simplefilter("ignore")
from PIL import Image, ImageChops
a, b = Image.open(sys.argv[1]).convert('RGBA'), Image.open(sys.argv[2]).convert('RGBA')
if a.size != b.size:
    print('%s vs %s: size differs %s %s' % (sys.argv[1].split('/')[-1], sys.argv[2].split('/')[-1], a.size, b.size)); sys.exit(0)
d = ImageChops.difference(a, b); n = sum(1 for px in d.getdata() if any(px))
print('%s vs %s: %d px differ of %d' % (sys.argv[1].split('/')[-1], sys.argv[2].split('/')[-1], n, a.size[0] * a.size[1]))
