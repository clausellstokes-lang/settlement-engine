# READER 124b: the FIX-B2 count between two emitted graphs (graph-<a>.json, graph-<b>.json from the dump plugin) and two dists.
# python3 analyze-graph.py <dirA-tag> <dirB-tag>   (tags under r2/vite/)
import json, sys, re, hashlib, os, gzip, zlib
V = '/tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/vite'
A, B = sys.argv[1], sys.argv[2]
def load(t):
    g = json.load(open(f'{V}/graph-{t}.json'))
    by = {}
    for c in g['chunks']:
        base = re.sub(r'-[A-Za-z0-9_-]{8}\.js$', '', c['file'])
        by.setdefault(base, []).append(c)
    return g, by
ga, ba = load(A); gb, bb = load(B)
def modchunk(g):
    m = {}
    for c in g['chunks']:
        for mod in c['modules']: m.setdefault(mod, []).append(re.sub(r'-[A-Za-z0-9_-]{8}\.js$', '', c['file']))
    return m
ma, mb = modchunk(ga), modchunk(gb)
for mod in ['/src/domain/seat/formVerdicts.js', '/src/domain/factionRename.js', '/src/domain/seat/formPatterns.js', '/src/data/cultureOfficeTitles.js', '/src/data/officeTitles.js']:
    print(f'{mod}: {A} {ma.get(mod)} | {B} {mb.get(mod)}')
moved = sorted(m for m in set(ma) | set(mb) if ma.get(m) != mb.get(m))
print(f'modules that change chunk: {len(moved)}')
for m in moved: print('   ', m, ma.get(m), '->', mb.get(m))
# the lazy engine chunk: the chunk named engine (not engine-core)
def engine_file(g):
    hits = [c['file'] for c in g['chunks'] if re.match(r'^assets/engine-[A-Za-z0-9_-]{8}\.js$', c['file'])]
    return hits
ea, eb = engine_file(ga), engine_file(gb)
print('engine chunk', A, ea, '|', B, eb)
sa = sorted(re.sub(r'-[A-Za-z0-9_-]{8}\.js$', '', c['file']) for c in ga['chunks'] if any(i in ea for i in c['imports']))
sb = sorted(re.sub(r'-[A-Za-z0-9_-]{8}\.js$', '', c['file']) for c in gb['chunks'] if any(i in eb for i in c['imports']))
print(f'chunks with a STATIC import of the engine chunk: {A} {len(sa)} | {B} {len(sb)}; gained: {sorted(set(sb) - set(sa))}; lost: {sorted(set(sa) - set(sb))}')
fa = {re.sub(r'-[A-Za-z0-9_-]{8}\.js$', '', c['file']): c['file'] for c in ga['chunks']}
fb = {re.sub(r'-[A-Za-z0-9_-]{8}\.js$', '', c['file']): c['file'] for c in gb['chunks']}
dup_a = len(ga['chunks']) - len(fa); dup_b = len(gb['chunks']) - len(fb)
both = set(fa) & set(fb)
rehash = sorted(k for k in both if fa[k] != fb[k])
print(f'chunks: {A} {len(ga["chunks"])} | {B} {len(gb["chunks"])}; names on one side only: {sorted(set(fa) ^ set(fb))}; duplicate names {dup_a}|{dup_b}; RE-HASHED: {len(rehash)} of {len(both)}')
imp_changed = []
for k in both:
    ca = next(c for c in ga['chunks'] if c['file'] == fa[k]); cb = next(c for c in gb['chunks'] if c['file'] == fb[k])
    ia = sorted(re.sub(r'-[A-Za-z0-9_-]{8}\.js$', '', x) for x in ca['imports']); ib = sorted(re.sub(r'-[A-Za-z0-9_-]{8}\.js$', '', x) for x in cb['imports'])
    if ia != ib: imp_changed.append((k, sorted(set(ia) - set(ib)), sorted(set(ib) - set(ia))))
print(f'chunks whose STATIC import set changed: {len(imp_changed)}: {imp_changed}')
# first paint from each dist
def fp(t):
    D = f'{V}/dist-{t}'
    html = open(f'{D}/index.html').read()
    files = [m.lstrip('/') for m in re.findall(r'<script[^>]*type="module"[^>]*src="([^"]+)"', html)] + [m.lstrip('/') for m in re.findall(r'<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"', html)]
    raw = gz = 0; per = {}
    for f in files:
        b = open(f'{D}/{f}', 'rb').read(); raw += len(b); gz += len(gzip.compress(b, 9, mtime=0)); per[re.sub(r'-[A-Za-z0-9_-]{8}\.js$', '', f)] = (len(b), hashlib.sha1(b).hexdigest()[:12])
    return {'n': len(files), 'raw': raw, 'gz': gz, 'per': per}
for t in (A, B):
    r = fp(t); print(t, 'first paint', r['n'], 'files raw', r['raw'], 'gzip', r['gz'], {k: v for k, v in r['per'].items()})
