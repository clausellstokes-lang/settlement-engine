# MEASURE TOOL (SERVER-VEIL 31): python3 deepcheck.py X Y  (S and STORE as for fieldcompare.py)
# Over every served record on the per-record roads and the maps' members, X against Y, tie by tie: a tie Y leaves out must be
# of the class by its stored type or one X served without its sentences (a withheld end); a tie Y keeps must equal X's less its
# tension; Y keeps no tie of the class and no tension; the lead leaves whole where its tie leaves, else loses its phrasing and
# tension alone; a pressure sentence Y leaves out must be one of X's removed lines. Prints counts only.
import json, glob, gzip, os, sys
from collections import Counter
S = os.environ.get('S'); STORE = os.environ.get('STORE', f'{S}/store'); OUT = f'{S}/out'
X, Y = sys.argv[1], sys.argv[2]
CLASS = {'debtor_creditor', 'political'}
def get(h):
    return json.loads(gzip.open(f'{STORE}/{h}.json.gz').read())
def records(ans, road):
    if ans is None or (isinstance(ans, dict) and 'refused' in ans): return []
    if road in ('gallery', 'import'): return [ans.get('data')]
    if road == 'link': return [ans.get('dossier')]
    if road in ('page', 'linkPage', 'map.page'): return [ans.get('settlement')]
    if road in ('map', 'map.import'): return [m.get('settlement') or m.get('data') for m in (ans.get('members') or [])]
    return []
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
    return out
def check(a, b, n):
    if not isinstance(a, dict) or not isinstance(b, dict): n['not a record'] += (a != b); return
    A = {t['id']: t for t in a.get('relationships') or []}; B = {t['id']: t for t in b.get('relationships') or []}
    n['ties X'] += len(A); n['ties Y'] += len(B)
    if set(B) - set(A): n['VIOLATION tie new in Y'] += 1
    gone = []
    for i, t in A.items():
        if i in B:
            want = {k: v for k, v in t.items() if k != 'tension'}
            if B[i] != want: n['VIOLATION kept tie changed beyond its tension'] += 1
            if 'tension' in t: n['kept tie: its tension gone'] += 1
            if t.get('type') in CLASS: n['VIOLATION tie of the class kept'] += 1
            if 'description' not in t and 'tension' not in t: n['VIOLATION tie with a withheld end kept'] += 1
        else:
            gone.append(t)
            if t.get('type') in CLASS: n['tie gone: of the class'] += 1
            elif 'description' not in t and 'tension' not in t: n['tie gone: a withheld end'] += 1
            else: n['VIOLATION tie gone, neither'] += 1
    lx, ly = a.get('prominentRelationship'), b.get('prominentRelationship')
    if isinstance(lx, dict):
        mine = [t for t in A.values() if t.get('npc1Name') == lx.get('npc1') and t.get('npc2Name') == lx.get('npc2') and t.get('typeName') == lx.get('type')]
        if any(t['id'] not in B for t in mine):
            n['lead gone with its tie' if ly is None else 'VIOLATION lead kept, its tie gone'] += 1
        elif ly is None: n['VIOLATION lead gone, its tie kept' if mine else 'VIOLATION lead gone, matching no tie'] += 1
        else:
            if ly != {k: v for k, v in lx.items() if k not in ('phrasing', 'tension')}: n['VIOLATION lead changed beyond its lines'] += 1
            else: n['lead kept, its lines gone'] += 1
    elif ly is not None: n['VIOLATION lead new in Y'] += 1
    # the composed rule (galleryVeil LL-8): a composed sentence leaves where it holds a removed text of 12 letters or more
    FLOOR = {'id', 'type', 'typeName', 'strength', 'from', 'to', 'npc1Name', 'npc2Name', 'npc1Role', 'npc2Role'}
    texts = {t.get('tension') for t in A.values()} | ({lx.get('tension'), lx.get('phrasing')} if isinstance(lx, dict) else set())
    texts |= {v for t in gone for k, v in t.items() if k not in FLOOR and isinstance(v, str)}
    texts = {x.lower() for x in texts if isinstance(x, str) and len(x) >= 12}
    holds = lambda v: isinstance(v, str) and any(x in v.lower() for x in texts)
    if 'pressureSentence' in a and 'pressureSentence' not in b:
        n['pressure sentence gone: it holds a removed line' if holds(a['pressureSentence']) else 'VIOLATION pressure sentence gone, holding no removed line'] += 1
    if 'pressureSentence' in b and holds(b['pressureSentence']): n['VIOLATION pressure sentence kept, holding a removed line'] += 1
    rest = lambda r: {k: v for k, v in r.items() if k not in ('relationships', 'prominentRelationship', 'pressureSentence')}
    if rest(a) != rest(b): n['VIOLATION another field differs'] += 1
    if 'pressureSentence' in b and b.get('pressureSentence') != a.get('pressureSentence'): n['VIOLATION pressure sentence changed'] += 1
for c in ('hosted', 'nodefaults'):
    for k in ('lane', 'reader'):
        a, b = load(X, c, k), load(Y, c, k); n = Counter(); recs = 0
        for key in sorted(set(a) & set(b)):
            ra, rb = records(get(a[key]), key[0]), records(get(b[key]), key[0])
            if len(ra) != len(rb): n['VIOLATION member count'] += 1; continue
            for x, y in zip(ra, rb): recs += 1; check(x, y, n)
        print(f'## {c} {k}: answers {len(set(a) & set(b))}, records read {recs}')
        for name, v in sorted(n.items()): print(f'  {name}: {v}')
