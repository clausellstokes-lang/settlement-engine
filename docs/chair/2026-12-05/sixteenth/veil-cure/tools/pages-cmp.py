import gzip, json, sys, difflib, collections
def load(p):
    out = {}
    for l in gzip.open(p).read().decode().split('\n'):
        if not l: continue
        r = json.loads(l); out[(r['seed'], r['state'], r['road'], r['tab'])] = r
    return out
A, B = load(sys.argv[1]), load(sys.argv[2])
assert A.keys() == B.keys(), (len(A), len(B))
pages = collections.defaultdict(lambda: [0, 0])  # (seed,state,road) -> [tabs, moved tabs]
moved_lines = []; owner_diff = []; threw = 0; entries = 0
for k in sorted(A):
    a, b = A[k], B[k]
    if k[2] == 'owner':
        if a['h'] != b['h']: owner_diff.append(k)
        continue
    entries += len(a['entries'])
    threw += sum(1 for e in a['entries'] + b['entries'] if str(e).startswith('!THREW'))
    p = pages[k[:3]]; p[0] += 1
    if a['entries'] != b['entries']:
        p[1] += 1
        for d in difflib.unified_diff(a['entries'], b['entries'], lineterm='', n=0):
            if d.startswith(('---', '+++', '@@')): continue
            moved_lines.append((k, d))
campaigns = sorted({k[0] for k in A}); applied = {k[0]: A[k].get('applied') for k in A if k[2] != 'owner'}
print('campaigns', len(campaigns), 'with events on a hidden thing', sum(1 for s in campaigns if (applied.get(s) or 0) > 3))
print('players pages', len(pages), 'tab renders', sum(p[0] for p in pages.values()), 'entries', entries, 'threw', threw)
print('pages that move', sum(1 for p in pages.values() if p[1]), 'moved lines', len(moved_lines))
print('owner faces', sum(1 for k in A if k[2] == 'owner'), 'differ', len(owner_diff))
by = collections.Counter((k[2], k[3]) for k, d in moved_lines)
print(by.most_common(20))
for k, d in moved_lines[:int(sys.argv[3]) if len(sys.argv) > 3 else 0]: print(k, d[:200])
