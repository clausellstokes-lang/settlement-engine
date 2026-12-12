# The shut rail's ribbon, cut out of the owner's picture: the tool that makes the two picture layers beside this file
# from the picture the owner gave (the chair's entry E-65 says what they are and where they lie). Run:
# python3 ribbon-cutout.py ribbon-source-from-the-owner.png OUTDIR [times]
# It writes ribbon-body.png (the ribbon, on a see-through ground) and ribbon-shadow.png (the shadow it throws, as one
# dark see-through layer), each the size of the ribbon's box (54 by 24) times 4 unless another number is given.
# Nothing of the picture's paper is kept: the ribbon lies on whatever paper the page has. It is the chair's tool
# for a change the owner may order; no seat runs it, and a page takes the two layers whole.
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BOX_W, BOX_H = 54, 24          # the ribbon's box on the page, in css px; the sheet's left edge stands at x = 18 of it
LEFT_AT, RIGHT_AT = 3.0, 52.0  # the box's x of the roll's left side and of the tail's farthest tip, as in the drawing
MID_AT = 11.15                 # the box's y of the middle of the ribbon's left end (the band's top to the roll's foot)
SHADE = (58.0, 28.0, 18.0)     # the shadow's one colour, a warm dark; how dark it lies is its see-through part
PAGE_PAPER = (251.0, 245.0, 230.0)
SHADE_DEPTH = 1.0              # the shadow as the picture has it is 1; less lays it lighter on the page

def gauss(a, s):
    pad = int(3 * s) + 1
    ap = np.pad(a, pad, mode='reflect')
    fy = np.fft.fftfreq(ap.shape[0])[:, None]; fx = np.fft.rfftfreq(ap.shape[1])[None, :]
    t = np.exp(-2 * (np.pi * s) ** 2 * (fx * fx + fy * fy))
    return np.fft.irfft2(np.fft.rfft2(ap) * t, s=ap.shape)[pad:-pad, pad:-pad]

def step(a, lo, hi):
    u = np.clip((a - lo) / (hi - lo), 0, 1); return u * u * (3 - 2 * u)

def lum(a):
    return .3 * a[..., 0] + .59 * a[..., 1] + .11 * a[..., 2]

def L(mask):
    return Image.fromarray((mask * 255).astype(np.uint8)).copy()   # a copy: a picture made from an array cannot be drawn in

def cut(src):
    P = np.asarray(Image.open(src).convert('RGB')).astype(np.float64)   # the whole picture is paper and ribbon
    h, w, _ = P.shape
    r, g, b = P[..., 0], P[..., 1], P[..., 2]
    # 1 THE RIBBON. Its red is strong and has little green over its blue; the paper, and the shade on the paper, have
    # green midway between red and blue; the bright of the gold thread has green near its red. What these enclose
    # (the dark of the thread's twist, the glints on it, the dark inside the roll) is ribbon too.
    q = (r - g) / np.maximum(r - b, 1.0)
    sat = (r - b) / np.maximum(r, 1.0)
    red = (q >= .76) & (r - g >= 10) & (sat >= .5)
    gold = (q <= .45) & (sat >= .38) & (r >= 110)
    m = L(red | gold).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
    ImageDraw.floodfill(m, (0, 0), 128)                              # the paper outside, from a corner
    inside = L(np.asarray(m) != 128)
    seed = (w // 2, int(np.argmax(np.asarray(inside)[:, w // 2] > 0)) + 20)
    ImageDraw.floodfill(inside, seed, 100)                           # the one piece that is the ribbon
    body = np.asarray(inside) == 100
    body = np.asarray(L(body).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))) > 0   # no hairs
    body = np.asarray(L(body).filter(ImageFilter.MinFilter(3))) > 0  # one px in: the picture's own soft rim is left out
    bf = body.astype(np.float64)
    # 2 THE PAPER under the shade: one smooth sheet fitted to the paper that is clear of the ribbon and of its shade
    yy, xx = np.mgrid[0:h, 0:w]; xn = xx / w - .5; yn = yy / h - .5
    terms = [np.ones_like(xn), xn, yn, xn * xn, xn * yn, yn * yn, xn ** 3, xn * xn * yn, xn * yn * yn, yn ** 3]
    near = gauss(bf, 6) > .02
    lp = lum(P)
    sel = ~near & ((yy < 60) | (yy > h - 60) | (xx < 40) | (xx > w - 40))
    sub = np.zeros_like(sel); sub[::3, ::3] = True
    for _ in range(6):
        k = sel & sub
        co = np.linalg.lstsq(np.stack([t[k] for t in terms], axis=1), lp[k], rcond=None)[0]
        fit = sum(c * t for c, t in zip(co, terms))
        sel = ~near & (np.abs(lp - fit) < 12)
    # 3 THE SHADE: how much of the paper's light each px keeps, smoothed; under the ribbon it is carried in from the
    # rim, so that a shadow moved a little (the lift) has no hole in it
    keep = np.clip(lp / fit, 0, 1)
    valid = (gauss(bf, 1.5) < .02).astype(np.float64)
    T = np.zeros((h, w)); have = np.zeros((h, w), bool)
    for s in (7, 16, 40, 120):
        wgt = gauss(valid, s)
        T = np.where(have, T, gauss(keep * valid, s) / np.maximum(wgt, 1e-6))
        have = have | (wgt > .05)
    dark = np.clip((1 - T) / (1 - lum(np.array(SHADE)) / lum(np.array(PAGE_PAPER))), 0, 1)
    dark = dark * step(dark, .03, .1) * step(gauss(bf, 70), .01, .08)   # no mottle of the paper; none far from the ribbon
    return P, body, np.clip(dark * SHADE_DEPTH, 0, 1)

def place(body):
    ys, xs = np.where(body)
    scale = (xs.max() + 1 - xs.min()) / (RIGHT_AT - LEFT_AT)          # px of the picture to one css px
    ox = xs.min() - LEFT_AT * scale
    rows = np.where(body[:, xs.min() + 30: xs.min() + 230].any(axis=1))[0]
    oy = (rows.min() + rows.max() + 1) / 2.0 - MID_AT * scale
    return scale, ox, oy

def down(a, box, size):
    return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize(size, Image.LANCZOS, box=box)).astype(np.float64)

def layers(src, times=4):
    P, body, dark = cut(src)
    scale, ox, oy = place(body)
    h, w, _ = P.shape
    pad = int(max(0, -ox, -oy, ox + BOX_W * scale - w, oy + BOX_H * scale - h)) + 2
    box = (ox + pad, oy + pad, ox + pad + BOX_W * scale, oy + pad + BOX_H * scale)
    size = (BOX_W * times, BOX_H * times)
    pz = lambda a: np.pad(a, pad)
    bf = body.astype(np.float64)
    a_b = np.clip(down(pz(bf), box, size), 0, 1)
    rgb = np.stack([down(pz(P[..., c] * bf), box, size) for c in range(3)], axis=2) / np.maximum(a_b, 1e-3)[..., None]
    a_s = np.clip(down(pz(dark), box, size), 0, 1)
    def rgba(rgb, a):
        out = np.concatenate([np.clip(rgb, 0, 255), a[..., None] * 255], axis=2)
        out[a < 1 / 255.0] = 0
        return Image.fromarray(np.round(out).astype(np.uint8), 'RGBA')
    return rgba(rgb, a_b), rgba(np.ones(a_s.shape + (3,)) * np.array(SHADE), a_s), (scale, ox, oy)

if __name__ == '__main__':
    src, outdir = sys.argv[1], sys.argv[2]
    times = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    tag = '' if times == 4 else '-x%d' % times
    bodyim, shadeim, where = layers(src, times)
    bodyim.save('%s/ribbon-body%s.png' % (outdir, tag), optimize=True)
    shadeim.save('%s/ribbon-shadow%s.png' % (outdir, tag), optimize=True)
    print('scale %.3f  box origin in the picture %.2f %.2f  size %s' % (where + (bodyim.size,)))
