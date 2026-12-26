# scripts/gen-print-leaves.py [OUT] [dpi]: the sheets the printed dossier stands on. Four leaves of vellum, made by arithmetic alone (no picture
# of anybody's goes in): two of the hair side (yellower, with the hair's own marks) and two of the flesh side (paler, smoother). A bound book lays
# hair to hair and flesh to flesh; src/pdf/primitives/PageChrome.jsx :: Leaf does the same with them. Without OUT they go to public/print.
#
# WHY PYTHON, in a folder of node scripts: these four pictures were settled by eye, sheet by sheet, and this file makes them again byte for byte
# (numpy's seeded generator, one seed a leaf). scripts/lib/skinNoise.mjs draws its noise otherwise, so a port would give four other skins. Needs
# numpy and Pillow; no build step and no test runs it.
import os, sys, numpy as np
from PIL import Image, ImageDraw
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '../public/print'); dpi = float(sys.argv[2]) if len(sys.argv) > 2 else 120
W, H = round(595.28/72*dpi), round(841.89/72*dpi); K = dpi/120
hexa = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)
STOPS = [0, .34, .68, 1]; TONES = np.array([hexa(c) for c in ('#FCF6E7', '#F5EAD1', '#E3D1AB', '#C2A97F')])
def field(rng, beta, lo, hi, stretch=(1, 1)):
    """noise with waves between lo and hi (px at 120 dpi), falling off as 1/f^beta, mean 0 and spread 1; made larger than the sheet, so no edge repeats"""
    h, w = H + 260, W + 260
    fy = np.fft.fftfreq(h)[:, None]*stretch[0]; fx = np.fft.rfftfreq(w)[None, :]*stretch[1]
    f = np.hypot(fy, fx); f[0, 0] = 1
    band = (1/(1 + (1/(hi*K)/f)**8))*(1/(1 + (f*lo*K)**8))
    n = np.fft.irfft2(np.fft.rfft2(rng.standard_normal((h, w)))*f**(-beta/2)*band, s=(h, w))[130:130+H, 130:130+W]
    return (n - n.mean())/n.std()
def smooth(x, a, b): t = np.clip((x - a)/(b - a), 0, 1); return t*t*(3 - 2*t)
def leaf(seed, hair):
    rng = np.random.default_rng(seed); y, x = np.mgrid[0:H, 0:W].astype(float)
    t = np.full((H, W), .33 if hair else .21)
    t += (.052 if hair else .040)*field(rng, 2.6, 90, 900) + .024*field(rng, 1.4, 10, 80)
    # the hair's marks: small dark points in drifting rows, thick in some places and gone in others
    points = np.clip(field(rng, 0, 4.6, 8, (1, 1.7)) - 1.2, 0, 1.4); where = smooth(field(rng, 3, 160, 700), -.4, 1.2)
    middle = smooth(np.minimum(np.minimum(x, W - 1 - x)/(W*.115), np.minimum(y, H - 1 - y)/(H*.085)), .55, 1.35)  # quieter where words stand
    t += points*where*(.225 if hair else .060)*(1 - .52*middle)
    # soft pale veins, seen only here and there
    v = field(rng, 3.4, 60, 420); t -= np.exp(-(v/.045)**2)*smooth(field(rng, 3, 200, 800), .1, 1.4)*(.030 if hair else .038)
    # the edges have taken the dirt of the years: a slow, uneven darkening, strongest where a thumb turned the leaf; nothing burnt, nothing torn
    side = [y, H - 1 - y, x, W - 1 - x]; worn = [np.clip(1 + .30*field(rng, 3.2, 160, 900), .45, 1.8) for _ in side]
    near = sum(np.exp(-d/(w*17*K)) for d, w in zip(side, worn)); wide = sum(np.exp(-d/(w*74*K)) for d, w in zip(side, worn))
    thumb = np.exp(-((x - W*.985)/(95*K))**2 - ((y - H*.93)/(120*K))**2)
    t += np.clip(near, 0, 1.3)*.150*(1 + .22*field(rng, 1.8, 10, 120)) + wide*.135 + thumb*.07
    # a few small spots of age, most of them toward the margins
    for _ in range(11 if hair else 7):
        cx = rng.beta(.55, .55)*W; cy = rng.beta(.6, .6)*H; r = rng.uniform(1.0, 3.6)*K; d = np.hypot((x - cx), (y - cy)*rng.uniform(.8, 1.25))
        t += rng.uniform(.05, .15)*np.exp(-(d/r)**2) + .028*np.exp(-(d/(r*3.4))**2)
    t += .016*field(rng, 0, 2.1, 5)
    # fine hairs and fibres, a few pale and a few dark
    big = Image.new('L', (W*2, H*2), 128); pen = ImageDraw.Draw(big)
    for _ in range(1500):
        cx, cy = rng.uniform(0, W*2), rng.uniform(0, H*2); way = rng.normal(.5, .55); long = rng.uniform(10, 46)*K; bend = rng.normal(0, .5)
        line = [(cx + long*s*np.cos(way + bend*s), cy + long*s*np.sin(way + bend*s)) for s in (0, .25, .5, .75, 1)]
        pen.line(line, fill=int(128 + rng.choice((-1, 1), p=(.42, .58))*rng.uniform(16, 58)), width=2)
    t += (np.asarray(big.resize((W, H), Image.LANCZOS)).astype(float) - 128)/128*.085
    rgb = np.stack([np.interp(np.clip(t, 0, 1), STOPS, TONES[:, c]) for c in range(3)], -1)
    # a skin never lies quite flat: light falls from the upper left over its slow swell and over its fine tooth
    swell = field(rng, 4.2, 190, 760); gy, gx = np.gradient(swell); s = (gx + gy); s /= s.std()
    tooth = field(rng, 1.0, 3, 12); ty, tx = np.gradient(tooth); f = (tx + ty); f /= f.std()
    rgb *= (1 + .0090*s + .0105*f)[..., None]
    return Image.fromarray(np.clip(rgb + .5, 0, 255).astype('uint8'))
for name, seed, hair in (('hair-1', 1187, True), ('hair-2', 2411, True), ('flesh-1', 3307, False), ('flesh-2', 4519, False)):
    im = leaf(seed, hair); im.save(f'{out}/leaf-{name}.jpg', quality=74, subsampling=2, optimize=True); a = np.asarray(im).astype(float)
    m = a[int(H*.08):int(H*.92), int(W*.09):int(W*.91)]; print(name, im.size, 'mean where words stand', [round(v) for v in m.mean((0, 1))], 'darkest 0.1 percent', [round(v) for v in np.percentile(m, .1, axis=(0, 1))])
