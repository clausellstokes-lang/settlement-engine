# MEASURE TOOL (SERVER-VEIL 31): python3 fieldcompare.py X Y  (S and STORE as for jobs.sh; the run made with STORE set)
# Every answer whose hash differs between trees X and Y is read back from STORE and compared field by field: a list's element
# is matched by its id (else by its two names and its kind), indices are folded to []. Prints, per chain and record set, each
# kind of difference with the count of towns and of instances; writes the town-by-town list to $S/fieldcompare.<chain>.<set>.tsv.
import json, glob, gzip, os, sys
from collections import defaultdict
S = os.environ.get('S'); STORE = os.environ.get('STORE', f'{S}/store'); OUT = f'{S}/out'
X, Y = sys.argv[1], sys.argv[2]
def load(t, c, k):
    out = {}
    for f in sorted(glob.glob(f'{OUT}/{t}-{c}-{k}-*.jsonl')):
        per = f.endswith('-per.jsonl')
        for l in open(f):
            o = json.loads(l)
            if per and 'seed' in o:
                for r in ('gallery', 'link', 'import', 'page', 'linkPage'): out[(r, o['role'], o['seed'])] = o[r]
            elif not per and 'map' in o:
                out[('map', o['role'], o['map'])] = o['map_sha']; out[('map.import', o['role'], o['map'])] = o['import']
                for i, p in enumerate(o['pages']): out[('map.page', o['role'], f"{o['map']}#{i}")] = p
                out[('map.pages.count', o['role'], o['map'])] = str(len(o['pages']))
            elif not per and 'listing' in o: out[('listing', o['role'], f"{o['listing']}/{o['page']}")] = o['sha']
            elif not per and 'mine' in o: out[('owner_list', o['role'], o['mine'])] = o['sha']
            elif not per and 'more' in o: out[('creator_works', o['role'], o['more'])] = o['sha']
    return out
def get(h):
    try: return json.loads(gzip.open(f'{STORE}/{h}.json.gz').read())
    except FileNotFoundError: return ('NOSTORE', h)
def keyof(x):
    if not isinstance(x, dict): return None
    if 'id' in x and isinstance(x['id'], (str, int)): return ('id', x['id'])
    a, b = x.get('npc1Name', x.get('npc1')), x.get('npc2Name', x.get('npc2'))
    if isinstance(a, str) and isinstance(b, str): return ('pair', a, b, x.get('type'), x.get('typeName'))
    return None
def label(x):
    if isinstance(x, dict):
        for k in ('typeName', 'type', 'kind'):
            if isinstance(x.get(k), str): return f' ({k}={x[k]})'
    return ''
def diff(a, b, p, out):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in a.keys() - b.keys(): out.append(f'- {p}.{k}')
        for k in b.keys() - a.keys(): out.append(f'+ {p}.{k}')
        for k in a.keys() & b.keys(): diff(a[k], b[k], f'{p}.{k}', out)
    elif isinstance(a, list) and isinstance(b, list):
        ka, kb = [keyof(x) for x in a], [keyof(x) for x in b]
        if a and all(ka) and all(kb) and len(set(ka)) == len(ka) and len(set(kb)) == len(kb):
            ia, ib = dict(zip(ka, a)), dict(zip(kb, b))
            for k in ka:
                if k not in ib: out.append(f'- {p}[]{label(ia[k])}')
            for k in kb:
                if k not in ia: out.append(f'+ {p}[]{label(ib[k])}')
            for k in ka:
                if k in ib: diff(ia[k], ib[k], f'{p}[]', out)
        elif len(a) == len(b):
            for x, y in zip(a, b): diff(x, y, f'{p}[]', out)
        else: out.append(f'~ {p} (length {len(a)} -> {len(b)})')
    elif a != b: out.append(f'~ {p}')
for c in ('hosted', 'nodefaults'):
    for k in ('lane', 'reader'):
        a, b = load(X, c, k), load(Y, c, k)
        kinds = defaultdict(lambda: [set(), 0]); towns = set(); rows = []
        missing = [key for key in set(a) | set(b) if key not in a or key not in b]
        for key in sorted(set(a) & set(b)):
            if a[key] == b[key]: continue
            towns.add(key[2]); d = []
            if key[0] == 'map.pages.count': d = [f'~ member count {a[key]} -> {b[key]}']
            else: diff(get(a[key]), get(b[key]), key[0], d)
            if not d: d = ['~ (hash differs, no field differs)']
            for x in d:
                kinds[(key[0], x)][0].add(key[2]); kinds[(key[0], x)][1] += 1; rows.append(f'{key[0]}\t{key[1]}\t{key[2]}\t{x}')
        open(f'{S}/fieldcompare.{c}.{k}.tsv', 'w').write('\n'.join(rows) + '\n')
        print(f'## {c} {k}: keys {len(a)} / {len(b)}, missing {len(missing)}; differing towns or keys {len(towns)}')
        for (road, x), (ts, n) in sorted(kinds.items()):
            print(f'  {road}\t{x}\ttowns {len(ts)}\tinstances {n}')
