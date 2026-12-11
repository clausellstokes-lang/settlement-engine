# compose.py: LOOK PICTURES 1's composer. Sets two panes shot by look-pictures.mjs side by side, the live tab on the
# left and the sample page on the right, each under a caption band, and writes:
#   <out>.jpg      the whole of both pages (deviceScaleFactor 1), the shorter pane left blank below its end
#   <out>-top.jpg  the first two screens of both pages (deviceScaleFactor 2), written only with --top
#
#   python3 -I compose.py <paneDir> <liveName> <sampleName> <out> <leftCaption> <rightCaption> [--top]
#
# The captions are printed in the site's own Nunito (public/fonts/Nunito-Bold.ttf). JPEG at quality 84: a whole city
# page is some 12,000 px tall and PNG would put tens of megabytes per picture into a public repository.
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..', '..'))
FONT = os.path.join(REPO, 'public', 'fonts', 'Nunito-Bold.ttf')
GUTTER, BAND = 24, 64
INK, GROUND, LIVE, SAMPLE = (27, 20, 8), (236, 236, 236), (214, 228, 240), (240, 226, 200)


def stitched(pane_dir, name):
    meta = json.load(open(os.path.join(pane_dir, name + '.json')))
    strips = [Image.open(os.path.join(pane_dir, f'{name}.full.{i}.png')).convert('RGB') for i in range(meta['strips'])]
    img = Image.new('RGB', (strips[0].width, sum(s.height for s in strips)), (255, 255, 255))
    y = 0
    for s in strips:
        img.paste(s, (0, y))
        y += s.height
    return img, meta


def wrap(width, text, scale):
    d = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    font = ImageFont.truetype(FONT, 17 * scale)
    # The caption wraps on words inside the pane's width; the band grows to hold every line.
    words, lines, cur = text.split(' '), [], ''
    for w in words:
        trial = (cur + ' ' + w).strip()
        if d.textlength(trial, font=font) > width - 24 * scale and cur:
            lines.append(cur)
            cur = w
        else:
            cur = trial
    lines.append(cur)
    return lines, font


def band(width, height, lines, font, fill, scale):
    img = Image.new('RGB', (width, height), fill)
    d = ImageDraw.Draw(img)
    for i, line in enumerate(lines):
        d.text((12 * scale, (8 + i * 24) * scale), line, fill=INK, font=font)
    return img


def side_by_side(left, right, lcap, rcap, scale):
    ll, font = wrap(left.width, lcap, scale)
    rl, _ = wrap(right.width, rcap, scale)
    bh = max(BAND, 16 + 24 * max(len(ll), len(rl))) * scale
    w = left.width + GUTTER * scale + right.width
    h = bh + max(left.height, right.height)
    out = Image.new('RGB', (w, h), GROUND)
    out.paste(band(left.width, bh, ll, font, LIVE, scale), (0, 0))
    out.paste(band(right.width, bh, rl, font, SAMPLE, scale), (left.width + GUTTER * scale, 0))
    out.paste(left, (0, bh))
    out.paste(right, (left.width + GUTTER * scale, bh))
    return out


def main():
    pane_dir, live, sample, out, lcap, rcap = sys.argv[1:7]
    top = '--top' in sys.argv[7:]
    L, lm = stitched(pane_dir, live)
    R, rm = stitched(pane_dir, sample)
    whole = side_by_side(L, R, f"{lcap} | {lm['height']} px tall", f"{rcap} | {rm['height']} px tall", 1)
    whole.save(out + '.jpg', quality=84, optimize=True, progressive=True)
    result = {'whole': os.path.basename(out + '.jpg'), 'size': whole.size, 'liveHeight': lm['height'], 'sampleHeight': rm['height']}
    if top:
        lt = Image.open(os.path.join(pane_dir, live + '.top.png')).convert('RGB')
        rt = Image.open(os.path.join(pane_dir, sample + '.top.png')).convert('RGB')
        t = side_by_side(lt, rt, lcap + ' | first two screens', rcap + ' | first two screens', 2)
        t.save(out + '-top.jpg', quality=88, optimize=True, progressive=True)
        result['top'] = os.path.basename(out + '-top.jpg')
    print(json.dumps(result))


main()
