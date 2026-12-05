#!/usr/bin/env python3
"""The chair's cross-bucket matrix: one row per feature, one column per group of samples.
Unknown ('?', '', 'n/a') values are left out of each feature's base, and the base is printed.
usage: matrix.py [--md]"""
import sys, os, csv, statistics as st
from collections import Counter, OrderedDict
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
MD = '--md' in sys.argv
def rows(p):
    with open(p, newline='', encoding='utf-8') as f: return list(csv.DictReader(f, delimiter='\t'))
def load(b):
    d = os.path.join(ROOT, b); rp = os.path.join(d, 'rubric.tsv'); mp = os.path.join(d, 'manifest.tsv')
    if not os.path.exists(rp): return None
    man = {m.get('file', '').strip(): m for m in rows(mp)} if os.path.exists(mp) else {}
    out = []
    for r in rows(rp):
        m = man.get((r.get('file') or '').strip(), {})
        r = {k: (v or '').strip() for k, v in r.items() if k}
        r['_medium'] = (m.get('medium') or '').strip(); r['_group'] = (m.get('source_group') or '').strip(); r['_note'] = (m.get('note') or '').strip()
        out.append(r)
    return out
UNK = ('', '?', 'n/a')
def known(rs, col): return [r for r in rs if r.get(col, '') not in UNK]
def pct(k, n): return 'n/a' if not n else '%d/%d %d%%' % (k, n, round(100 * k / n))
def share(rs, col, pred, base=None):
    b = known(rs, col) if base is None else [r for r in rs if base(r)]
    return pct(sum(1 for r in b if pred(r)), len(b))
def num(v):
    try: return float(str(v).rstrip('+'))
    except Exception: return None
def med(rs, col):
    v = [num(r.get(col)) for r in rs]; v = [x for x in v if x is not None]
    return ('%g (n=%d)' % (st.median(v), len(v))) if v else 'n/a'
def top(rs, col, n=3, split=False):
    c = Counter()
    for r in known(rs, col):
        for part in ([p.strip() for p in r[col].split(',')] if split else [r[col]]):
            if part and part not in UNK: c[part] += 1
    return ', '.join('%s %d' % kv for kv in c.most_common(n)) or 'n/a'
hasfig = lambda r: r.get('figures_pos', '') not in UNK + ('none',)
hasmark = lambda r: r.get('marks', '') not in UNK + ('none',)
FEATS = OrderedDict([
 ('samples scored',            lambda rs: str(len(rs))),
 ('no box on the page',        lambda rs: share(rs, 'boxes', lambda r: r['boxes'] == '0')),
 ('three or more boxes',       lambda rs: share(rs, 'boxes', lambda r: r['boxes'] == '3+')),
 ('no shading',                lambda rs: share(rs, 'shading', lambda r: r['shading'] == 'none')),
 ('zebra rows',                lambda rs: share(rs, 'shading', lambda r: r['shading'] == 'zebra')),
 ('no vertical rules',         lambda rs: share(rs, 'v_rules', lambda r: r['v_rules'] == 'none')),
 ('a full ruled grid',         lambda rs: share(rs, 'v_rules', lambda r: r['v_rules'] == 'grid')),
 ('figures at the line end*',  lambda rs: share(rs, 'figures_pos', lambda r: r['figures_pos'] in ('right-column', 'both'), hasfig)),
 ('a total shown*',            lambda rs: share(rs, 'totals', lambda r: r.get('totals', '') not in UNK + ('none',), hasfig)),
 ('one or two inks',           lambda rs: share(rs, 'inks', lambda r: (num(r['inks']) or 9) <= 2)),
 ('second ink means',          lambda rs: top([r for r in rs if (num(r.get('inks')) or 0) >= 2], 'accent_meaning')),
 ('margin carries something',  lambda rs: share(rs, 'margin_use', lambda r: r['margin_use'] != 'empty')),
 ('margin holds',              lambda rs: top([r for r in rs if r.get('margin_use') not in UNK + ('empty',)], 'margin_use')),
 ('entries in one formula',    lambda rs: share(rs, 'fixed_formula', lambda r: r['fixed_formula'] == 'yes')),
 ('entry opens with',          lambda rs: top(rs, 'entry_opener')),
 ('entries parted by',         lambda rs: top(rs, 'entry_separator')),
 ('entries parted by a box',   lambda rs: share(rs, 'entry_separator', lambda r: r['entry_separator'] == 'box')),
 ('marks used',                lambda rs: share(rs, 'marks', lambda r: r['marks'] != 'none')),
 ('which marks',               lambda rs: top([r for r in rs if hasmark(r)], 'marks', 4, True)),
 ('key beside the marks**',    lambda rs: share(rs, 'key_present', lambda r: r.get('key_present') == 'yes', hasmark)),
 ('median text sizes',         lambda rs: med(rs, 'type_sizes')),
 ('median lines in view',      lambda rs: med(rs, 'lines')),
 ('median margin share %',     lambda rs: med(rs, 'margin_share')),
 ('emphasis by',               lambda rs: top(rs, 'emphasis', 4, True)),
 ('on a phone',                lambda rs: top(rs, 'phone')),
])
G = OrderedDict()
def add(name, rs):
    if rs: G[name] = rs
eu = load('european'); wo = load('world'); mo = load('modern'); cr = load('craft'); ga = load('games'); ho = load('house')
if eu: add('European records', eu)
if wo: add('Other traditions', wo)
if mo:
    add('Editions+registers: print', [r for r in mo if r['_medium'] in ('printed-scan', 'pdf-page', 'manuscript-photo')])
    add('Editions+registers: screen', [r for r in mo if r['_medium'].startswith('screen')])
if cr:
    def cg(r):
        g = r['_group'].lower()
        if 'game-book' in g or 'small-press' in g or 'rpg' in g or 'ttrpg' in g: return 'book'
        if 'video' in g or r['_medium'] == 'game-screenshot': return 'video'
        return 'essay'
    add('Craft: essays+magazines', [r for r in cr if cg(r) == 'essay'])
    add('Craft: document games', [r for r in cr if cg(r) == 'video'])
    add('Craft: small-press game books', [r for r in cr if cg(r) == 'book'])
if ga:
    add('Game books: pages', [r for r in ga if r['_group'].startswith('book-')])
    add('Game reference sites: desk', [r for r in ga if r['_group'].startswith('site-') and r['_medium'] == 'screen-desktop'])
    add('Game reference sites: phone', [r for r in ga if r['_group'].startswith('site-') and r['_medium'] == 'screen-phone'])
    add('Town generators', [r for r in ga if r['_group'].startswith('gen-')])
if ho:
    for g, n in (('approved-sample', 'OURS: approved samples'), ('live-dossier-desk', 'OURS: live dossier, desk'), ('live-dossier-phone', 'OURS: live dossier, phone'), ('live-site', 'OURS: rest of the site'), ('pdf', 'OURS: the PDF')):
        add(n, [r for r in ho if r['_group'] == g])
names = list(G)
if MD:
    print('| | ' + ' | '.join(names) + ' |'); print('|---|' + '---|' * len(names))
    for f, fn in FEATS.items(): print('| ' + f + ' | ' + ' | '.join(fn(G[n]) for n in names) + ' |')
else:
    for f, fn in FEATS.items():
        print('\n' + f)
        for n in names: print('   %-34s %s' % (n, fn(G[n])))
print('\n* of the samples that carry figures.  ** of the samples that use marks.')
