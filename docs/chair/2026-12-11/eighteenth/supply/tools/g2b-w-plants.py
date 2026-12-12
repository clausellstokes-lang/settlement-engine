#!/usr/bin/env python3
"""g2b-w-plants.py (SUPPLY 2, unit W): each plant applied, its walker run by name through scripts/gate-tail.sh, the red
named, the file restored (or the planted file removed) and its sha256 shown equal. Run from the repository root."""
import hashlib, os, re, subprocess, sys
G, R, PCS = 'src/data/supplyGoods.js', 'src/data/supplyRecipes.js', 'tests/lint/presumptionClasses.shared.mjs'
PCW, PTW = 'tests/lint/presumptionClasses.walker.test.js', 'tests/lint/presumedThings.walker.test.js'
DECL = "  { file: 'src/data/supplyGoods.js', pool: 'SUPPLY_GOODS',"
P = [
  ('W1 the declaration struck: the seven return', PCS, 'strike', DECL, PCW, 'no NEW undeclared line'),
  ('W2 a size word in the declared pool', G, "  tallow: good('Tallow', 'raw', ['Tallow']),", "  tallow: good('Tallow', 'raw', ['Tallow', 'Tallow for every quarter of the city']),", PCW, 'no NEW undeclared line'),
  ('W3 one of the seven in another file', 'src/lib/zzPlant.js', 'new', "export const ZZ = ['Quality weapons and armour'];\n", PCW, 'no NEW undeclared line'),
  ('W4 one more thing-naming name in the goods (the count arm)', G, "  tallow: good('Tallow', 'raw', ['Tallow']),", "  tallow: good('Tallow', 'raw', ['Tallow', 'Fine glass sand (local quarry)']),", PTW, 'the admitted instruments'),
  ('W5 a ruling sentence that names a thing', R, "PRISON_ANCHOR", None, PTW, 'every source literal'),
]
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
ok = True
for name, f, old, new, test, want in P:
    if old == 'new':
        open(f, 'w').write(new); before = None
    else:
        src = open(f).read(); before = sha(f)
        if old == 'strike':
            lines = src.split('\n'); hit = [i for i, l in enumerate(lines) if l.startswith(new)]
            if len(hit) != 1: print(f'{name}: anchor {len(hit)}'); ok = False; continue
            open(f, 'w').write('\n'.join(l for i, l in enumerate(lines) if i != hit[0]))
        elif old == 'PRISON_ANCHOR':
            m = re.search(r"(const R_LARGE_PRISON = recipe\(\{.*ruling: '(?:[^'\\]|\\.)*)(' \}\);)", src)
            open(f, 'w').write(src[:m.start()] + m.group(1) + ": a prison: its work depends on no supply" + m.group(2) + src[m.end():])
        else:
            if src.count(old) != 1: print(f'{name}: anchor found {src.count(old)} times'); ok = False; continue
            open(f, 'w').write(src.replace(old, new))
    out = subprocess.run(['sh', 'scripts/gate-tail.sh', 'npx', 'vitest', 'run', test], capture_output=True, text=True).stdout
    log = re.search(r'/tmp/gate-tail\.\d+\.log', out); full = open(log.group(0)).read() if log else out
    fails = sorted({l.split('>')[-1].strip() for l in full.splitlines() if l.startswith(' FAIL ')})
    if before is None: os.remove(f); restored = not os.path.exists(f); after = 'removed'
    else: open(f, 'w').write(src); after = sha(f); restored = before == after
    red = 'exit: 1' in out and any(want in x for x in fails)
    ok = ok and red and restored
    print(f"{name}: {'RED' if red else 'NOT RED'} on '{want}' ({len(fails)} red); {'restored sha256 EQUAL ' + after[:12] if before else 'planted file removed'}")
sys.exit(0 if ok else 1)
