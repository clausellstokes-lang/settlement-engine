import sys, re, html
# usage: overlap.py <bbox.html>  -> prints pages with overprinted words (word boxes overlapping > 40% of the smaller)
src = open(sys.argv[1], encoding='utf-8').read()
pages = re.split(r'<page ', src)[1:]
for pi, pg in enumerate(pages, 1):
    ws = [(float(a), float(b), float(c), float(d), html.unescape(t)) for a, b, c, d, t in
          re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', pg)]
    hits = []
    for i in range(len(ws)):
        x0, y0, x1, y1, t = ws[i]
        for j in range(i + 1, len(ws)):
            a0, b0, a1, b1, u = ws[j]
            ix = min(x1, a1) - max(x0, a0); iy = min(y1, b1) - max(y0, b0)
            if ix <= 0 or iy <= 0: continue
            inter = ix * iy
            small = min((x1 - x0) * (y1 - y0), (a1 - a0) * (b1 - b0))
            if small > 0 and inter / small > 0.4:
                hits.append((round(y0), t, u))
    if hits:
        print(f"p.{pi}: {len(hits)} overprinted pairs, e.g. " + "; ".join(f"y{h[0]} '{h[1]}'/'{h[2]}'" for h in hits[:4]))
