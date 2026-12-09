#!/usr/bin/env python3
"""pxbox.py a.png b.png: the count of differing pixels and their bounding box (8-bit RGB/RGBA, non-interlaced PNG)."""
import sys, zlib, struct
def decode(p):
    b = open(p, 'rb').read(); pos = 8; idat = []; w = h = ct = 0
    while pos < len(b):
        ln, = struct.unpack('>I', b[pos:pos+4]); t = b[pos+4:pos+8]; d = b[pos+8:pos+8+ln]
        if t == b'IHDR': w, h = struct.unpack('>II', d[:8]); ct = d[9]
        elif t == b'IDAT': idat.append(d)
        elif t == b'IEND': break
        pos += 12 + ln
    bpp = 4 if ct == 6 else 3; st = w * bpp; raw = zlib.decompress(b''.join(idat)); prev = bytearray(st); rows = []
    for y in range(h):
        f = raw[y*(st+1)]; line = raw[y*(st+1)+1:(y+1)*(st+1)]; cur = bytearray(st)
        for x in range(st):
            a = cur[x-bpp] if x >= bpp else 0; up = prev[x]; c = prev[x-bpp] if x >= bpp else 0; v = line[x]
            if f == 1: v += a
            elif f == 2: v += up
            elif f == 3: v += (a + up) >> 1
            elif f == 4:
                p = a + up - c; pa, pb, pc = abs(p-a), abs(p-up), abs(p-c)
                v += a if pa <= pb and pa <= pc else (up if pb <= pc else c)
            cur[x] = v & 255
        rows.append(bytes(cur)); prev = cur
    return w, h, bpp, rows
wa, ha, ba, ra = decode(sys.argv[1]); wb, hb, bb, rb = decode(sys.argv[2])
if (wa, ha) != (wb, hb): print('sizes differ', wa, ha, wb, hb); sys.exit(1)
n = 0; xs = []; ys = []
for y in range(ha):
    if ra[y] == rb[y]: continue
    for x in range(wa):
        if ra[y][x*ba:x*ba+3] != rb[y][x*bb:x*bb+3]: n += 1; xs.append(x); ys.append(y)
print(f'{n} pixels differ' + (f'; box x {min(xs)}..{max(xs)}, y {min(ys)}..{max(ys)}' if n else ''), f'({wa}x{ha})')
