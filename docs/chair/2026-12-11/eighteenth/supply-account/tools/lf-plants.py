#!/usr/bin/env python3
"""lf-plants.py (SUPPLY 3, units L and F, the tables): each plant breaks src/data/supplyRecipes.js one way, runs the
recipes' join test by name through scripts/gate-tail.sh, restores the file and shows its sha256 equal. Run from the root."""
import hashlib, subprocess, sys
F = 'src/data/supplyRecipes.js'
T = 'tests/joins/supplyRecipes.test.js'
PLANTS = [
  ('LF1 the ley line a need again (unit L undone)', "uses: [['ley_line']], needs: [], makes: ['magic'],", "uses: [], needs: [['ley_line']], makes: ['magic'],"),
  ('LF2 the place gives no fish (unit F undone)', "  fish: Object.freeze(['route:port', 'route:river']),\n", ""),
  ('LF3 the place gives fish by a route the engine does not name', "  fish: Object.freeze(['route:port', 'route:river']),", "  fish: Object.freeze(['route:port', 'route:river', 'route:road']),"),
  ('LF4 the place gives a second carried good', "  fish: Object.freeze(['route:port', 'route:river']),", "  fish: Object.freeze(['route:port', 'route:river']),\n  timber: Object.freeze(['route:river']),"),
]
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
orig = open(F).read(); h0 = sha(F); ht = sha(T); bad = 0
for name, a, b in PLANTS:
    if orig.count(a) != 1: print(f'{name}: ANCHOR NOT FOUND ONCE'); bad += 1; continue
    open(F, 'w').write(orig.replace(a, b))
    r = subprocess.run(['sh', 'scripts/gate-tail.sh', '-n', '400', 'npx', 'vitest', 'run', T], capture_output=True, text=True)
    open(F, 'w').write(orig)
    failed = [l.strip() for l in r.stdout.splitlines() if l.strip().startswith('×')]
    count = next((l.strip() for l in r.stdout.splitlines() if l.strip().startswith('Tests ')), '')
    print(f'{name}: exit {r.returncode}; {count}: ' + ' | '.join(failed[:2]))
    if r.returncode == 0: bad += 1
print('sha256', F, 'EQUAL' if sha(F) == h0 else 'CHANGED', h0); print('sha256', T, 'EQUAL' if sha(T) == ht else 'CHANGED', ht)
sys.exit(1 if bad else 0)
