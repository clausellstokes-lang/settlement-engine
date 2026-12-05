#!/usr/bin/env python3
"""Cross-bucket tallies of the inspection rubric. usage: tally.py [bucket ...]  (default: every bucket under ../img)
Groups: each bucket; and, where manifest.tsv gives them, sub-groups by medium (and by source_group for `house`)."""
import sys, os, csv, glob, statistics as st
from collections import Counter, defaultdict
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
buckets = sys.argv[1:] or sorted(b for b in os.listdir(ROOT) if os.path.exists(os.path.join(ROOT, b, 'rubric.tsv')))
def rows(path):
    with open(path, newline='', encoding='utf-8') as f:
        return list(csv.DictReader(f, delimiter='\t'))
def num(v):
    try: return float(str(v).strip().rstrip('+'))
    except Exception: return None
def share(rs, pred, base=None):
    base = [r for r in rs if (base(r) if base else True)]
    if not base: return 'n/a'
    k = sum(1 for r in base if pred(r)); return '%d/%d (%d%%)' % (k, len(base), round(100 * k / len(base)))
def med(rs, col):
    v = [num(r.get(col)) for r in rs]; v = [x for x in v if x is not None]
    return ('%g' % st.median(v)) if v else 'n/a'
def top(rs, col, n=4, split=False):
    c = Counter()
    for r in rs:
        v = (r.get(col) or '').strip()
        for part in ([p.strip() for p in v.split(',')] if split else [v]):
            if part: c[part] += 1
    return ', '.join('%s %d' % kv for kv in c.most_common(n))
has_fig = lambda r: (r.get('figures_pos') or '').strip() not in ('none', 'n/a', '?', '')
FEATURES = [
 ('no boxes',            lambda rs: share(rs, lambda r: r.get('boxes', '').strip() == '0')),
 ('3+ boxes',            lambda rs: share(rs, lambda r: r.get('boxes', '').strip() == '3+')),
 ('no shading',          lambda rs: share(rs, lambda r: r.get('shading', '').strip() == 'none')),
 ('no vertical rules',   lambda rs: share(rs, lambda r: r.get('v_rules', '').strip() == 'none')),
 ('figures at line end', lambda rs: share(rs, lambda r: r.get('figures_pos', '').strip() in ('right-column', 'both'), has_fig)),
 ('a total shown',       lambda rs: share(rs, lambda r: r.get('totals', '').strip() not in ('none', 'n/a', '?', ''), has_fig)),
 ('one or two inks',     lambda rs: share(rs, lambda r: (num(r.get('inks')) or 9) <= 2)),
 ('margin carries something', lambda rs: share(rs, lambda r: r.get('margin_use', '').strip() not in ('empty', 'n/a', '?', ''))),
 ('fixed formula yes',   lambda rs: share(rs, lambda r: r.get('fixed_formula', '').strip() == 'yes', lambda r: r.get('fixed_formula', '').strip() not in ('n/a', '?', ''))),
 ('marks used',          lambda rs: share(rs, lambda r: r.get('marks', '').strip() not in ('none', 'n/a', '?', ''))),
 ('key for the marks',   lambda rs: share(rs, lambda r: r.get('key_present', '').strip() == 'yes', lambda r: r.get('marks', '').strip() not in ('none', 'n/a', '?', ''))),
 ('median type sizes',   lambda rs: med(rs, 'type_sizes')),
 ('median inks',         lambda rs: med(rs, 'inks')),
 ('median margin share', lambda rs: med(rs, 'margin_share')),
 ('median lines',        lambda rs: med(rs, 'lines')),
 ('entry opener',        lambda rs: top(rs, 'entry_opener')),
 ('entry separator',     lambda rs: top(rs, 'entry_separator')),
 ('accent means',        lambda rs: top(rs, 'accent_meaning')),
 ('emphasis',            lambda rs: top(rs, 'emphasis', 5, True)),
 ('h rules',             lambda rs: top(rs, 'h_rules')),
 ('totals form',         lambda rs: top(rs, 'totals')),
 ('margin use',          lambda rs: top(rs, 'margin_use')),
 ('marks',               lambda rs: top(rs, 'marks', 5, True)),
 ('nav furniture',       lambda rs: top(rs, 'nav_furniture', 5, True)),
 ('phone',               lambda rs: top(rs, 'phone')),
]
for b in buckets:
    d = os.path.join(ROOT, b); rs = rows(os.path.join(d, 'rubric.tsv'))
    man = {m.get('file', '').strip(): m for m in rows(os.path.join(d, 'manifest.tsv'))} if os.path.exists(os.path.join(d, 'manifest.tsv')) else {}
    groups = defaultdict(list); groups['ALL'] = rs
    for r in rs:
        m = man.get(r.get('file', '').strip(), {})
        key = (m.get('source_group') if b == 'house' else m.get('medium')) or ''
        if key: groups[key.strip()].append(r)
    seen = len(glob.glob(os.path.join(d, 'view', '*.jpg')))
    sg = Counter((m.get('source_group') or '').strip() for m in man.values())
    print('\n=== %s: %d scored, %d view copies, %d source groups (max %d per group) ===' % (b, len(rs), seen, len(sg), max(sg.values()) if sg else 0))
    names = ['ALL'] + sorted(k for k in groups if k != 'ALL' and len(groups[k]) >= 3)
    for label, fn in FEATURES:
        print('%-26s' % label + ' | '.join('%s: %s' % (n, fn(groups[n])) for n in names))
