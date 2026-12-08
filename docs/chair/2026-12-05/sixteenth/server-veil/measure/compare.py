# python3 compare.py X Y  -> per chain, per record set, per road: same / differ (and the first few differing keys)
import json, glob, os, sys
S=os.environ.get('S', '/tmp/claude-0/s/817779232702/scratchpad') + '/out'
X, Y = sys.argv[1], sys.argv[2]
def load(t, c, k):
    out = {}; done = 0; files = 0
    for f in sorted(glob.glob(f'{S}/{t}-{c}-{k}-*.jsonl')):
        per = f.endswith('-per.jsonl'); files += 1
        for l in open(f):
            o = json.loads(l)
            if o.get('done'): done += 1
            if per and 'seed' in o:
                for r in ('gallery', 'link', 'import', 'page', 'linkPage'): out[(r, o['role'], o['seed'])] = o[r]
            elif not per and 'map' in o:
                out[('map', o['role'], o['map'])] = o['map_sha']; out[('map.import', o['role'], o['map'])] = o['import']
                out[('map.pages', o['role'], o['map'])] = o['pages']
            elif not per and 'listing' in o: out[('listing', o['role'], o['listing'], o['page'])] = (o['rows'], o['sha'])
            elif not per and 'mine' in o: out[('owner_list', o['role'], o['mine'])] = (o['rows'], o['sha'])
            elif not per and 'more' in o: out[('creator_works', o['role'], o['more'])] = (o['rows'], o['sha'])
    return out, done, files
for c in ('hosted', 'nodefaults'):
    for k in ('lane', 'reader'):
        a, da, fa = load(X, c, k); b, db, fb = load(Y, c, k)
        print(f'## {c} {k}: files {X} {fa} done {da}; {Y} {fb} done {db}; keys {len(a)} / {len(b)}')
        roads = {}
        for key in set(a) | set(b):
            r = roads.setdefault(key[0], [0, 0, 0, []])
            if key not in a or key not in b: r[2] += 1; r[3].append(key); continue
            if a[key] == b[key]: r[0] += 1
            else: r[1] += 1; r[3].append(key)
        for name in sorted(roads):
            s, d, m, ks = roads[name]
            print(f'  {name}: same {s} differ {d} missing {m}' + (f'  e.g. {sorted(map(str, ks))[:4]}' if ks else ''))
