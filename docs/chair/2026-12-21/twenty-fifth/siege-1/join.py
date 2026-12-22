# SIEGE 1: old beside new, each at 1280 and twice the density, the old one marked OLD in the picture itself.
import glob, json, os, sys
from PIL import Image, ImageDraw, ImageFont
old, new, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
FONT = next(f for f in glob.glob('/usr/share/fonts/**/*.ttf', recursive=True) if 'Serif' in f and 'Bold' in f and 'Italic' not in f)
big, small = ImageFont.truetype(FONT, 56), ImageFont.truetype(FONT, 38)
for f in sorted(glob.glob(os.path.join(new, '*.png'))):
    name = os.path.basename(f)[:-4]
    seed, page = name.rsplit('-', 1)
    was, now = (json.load(open(os.path.join(d, seed + '.json'))) for d in (old, new))
    a, b = (Image.open(os.path.join(d, name + '.png')).convert('RGB') for d in (old, new))
    top, foot, gap = 110, 190, 40
    h = max(a.height, b.height)
    im = Image.new('RGB', (a.width + gap + b.width, top + h + foot), 'white')
    d = ImageDraw.Draw(im)
    d.text((40, 24), 'OLD', font=big, fill='#111')
    d.text((a.width + gap + 40, 24), 'NEW', font=big, fill='#111')
    d.text((240, 38), f"{now['name']} ({seed}), under a siege: {page}", font=small, fill='#111')
    im.paste(a, (0, top)); im.paste(b, (a.width + gap, top))
    for k, line in enumerate([f"What the criminals take of the income in peace: {now['peace']} in a hundred.",
                              f"Under the siege by the old rule: {was['siege']} in a hundred.",
                              f"Under the siege by the new rule: {now['siege']} in a hundred."]):
        d.text((40, top + h + 20 + k * 52), line, font=small, fill='#111')
    im.save(os.path.join(out, name + '.jpg'), quality=86, optimize=True, subsampling=0)
