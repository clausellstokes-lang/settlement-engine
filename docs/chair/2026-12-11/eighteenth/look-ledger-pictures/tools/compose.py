"""compose.py (LOOK LEDGER PICTURES 1): lays pane pairs out as pictures, the live pane on the left and the twin's on the
right, each row with its title. A side taller than the part's limit is cut into parts at the same offsets on both sides.
  python3 compose.py <spec.json>   spec: [{ out, title, rows: [{ title, live, twin, part }] }]  (part: max px a part, opt.)"""
import json, sys
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(sz, b=False): return ImageFont.truetype(FB if b else F, sz)
def text_h(lines, f): return sum(f.getbbox('Ay')[3] + 6 for _ in lines)
def wrap(t, f, w):
    out, cur = [], ''
    for word in t.split(' '):
        nxt = (cur + ' ' + word).strip()
        if f.getlength(nxt) > w and cur: out.append(cur); cur = word
        else: cur = nxt
    return out + [cur]
LBL = {'live': 'LEFT: the live tab (302143f90b)', 'twin': 'RIGHT: the rebuilt tab, mounted in the app in a scratch tree (live nowhere)'}
made = []
for pic in json.load(open(sys.argv[1])):
    rows = []
    for r in pic['rows']:
        a = Image.open(r['live']).convert('RGB') if r.get('live') else None; b = Image.open(r['twin']).convert('RGB') if r.get('twin') else None
        part = r.get('part')
        if part and max(a.height if a else 0, b.height if b else 0) > part:
            n = (max(a.height, b.height) + part - 1) // part
            for i in range(n):
                crop = lambda im: im.crop((0, i * part, im.width, min(im.height, (i + 1) * part))) if im and i * part < im.height else None
                rows.append({'title': f"{r['title']} (part {i + 1} of {n}: {i * part} to {min((i + 1) * part, max(a.height, b.height))} px down the tab, the same offsets on both sides)", 'a': crop(a), 'b': crop(b), 'wa': a.width, 'wb': b.width})
        else: rows.append({'title': r['title'], 'a': a, 'b': b, 'wa': a.width if a else 400, 'wb': b.width if b else 400})
    sc = pic.get('scale', 1); ft, fr, fl = font(int(20 * sc), True), font(int(16 * sc), True), font(int(14 * sc))
    groups = [rows] if not pic.get('split') else [[r] for r in rows]
    for gi, grp in enumerate(groups):
        W = max(r['wa'] + r['wb'] for r in grp) + int(72 * sc)
        tl = wrap(pic['title'], ft, W - 32); H = text_h(tl, ft) + 24
        for r in grp: r['tl'] = wrap(r['title'], fr, W - 32); H += text_h(r['tl'], fr) + text_h(['x'], fl) + max(r['a'].height if r['a'] else 0, r['b'].height if r['b'] else 0) + 40
        im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im); y = 12
        for l in tl: d.text((16, y), l, font=ft, fill='black'); y += ft.getbbox('Ay')[3] + 6
        y += 6; d.line((0, y, W, y), fill=(150, 150, 150), width=1)
        for r in grp:
            y += 10
            for l in r['tl']: d.text((16, y), l, font=fr, fill='black'); y += fr.getbbox('Ay')[3] + 6
            xb = 16 + r['wa'] + int(40 * sc)
            d.text((16, y), LBL['live'], font=fl, fill=(60, 60, 60)); d.text((xb, y), LBL['twin'], font=fl, fill=(60, 60, 60)); y += fl.getbbox('Ay')[3] + 8
            for x, p in ((16, r['a']), (xb, r['b'])):
                if p: im.paste(p, (x, y)); d.rectangle((x - 1, y - 1, x + p.width, y + p.height), outline=(140, 140, 140))
                else: d.text((x, y + 4), '(nothing: this side ends above)', font=fl, fill=(120, 120, 120))
            y += max(r['a'].height if r['a'] else 30, r['b'].height if r['b'] else 30) + 14
            d.line((0, y, W, y), fill=(200, 200, 200), width=1)
        out = pic['out'] if len(groups) == 1 else pic['out'].replace('.png', f'-part{gi + 1}.png')
        assert im.width <= 7500 and im.height <= 7500, (out, im.size)
        im.save(out, optimize=True); made.append((out, im.size))
for m in made: print(m)
