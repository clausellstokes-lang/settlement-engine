#!/usr/bin/env python3
"""gw-plants.py (SUPPLY 5, lists G and W): each plant breaks one table one way, runs the five supply test files by name
through scripts/gate-tail.sh, restores the file and shows its sha256 equal. Run from the repository root."""
import hashlib, subprocess, sys
GOODS = 'src/data/supplyGoods.js'
REC = 'src/data/supplyRecipes.js'
TESTS = ['tests/domain/supply/supplyAccount.test.js', 'tests/domain/supply/supplyLaws.test.js', 'tests/domain/supply/supplyTownInputs.test.js', 'tests/joins/supplyGoods.test.js', 'tests/joins/supplyRecipes.test.js']
PLANTS = [
  ('G1 dairy finished again', GOODS, "  dairy: good('Dairy', 'raw', [", "  dairy: good('Dairy', 'finished', ["),
  ('G2 rare texts finished again', GOODS, "  rare_texts: good('Rare texts', 'raw', [", "  rare_texts: good('Rare texts', 'finished', ["),
  ('G3 the foraging areas give beeswax again', REC, "  foraging_areas: ground(['herbs', 'honey'], []),", "  foraging_areas: ground(['herbs', 'honey', 'beeswax'], []),"),
  ('G4 the beekeeper makes no beeswax', REC, "needs: [], makes: ['beeswax'], doesWorkOf: [], facts: 'ruled'", "needs: [], makes: [], doesWorkOf: [], facts: 'ruled'"),
  ('G5 the node gives reagents again', REC, "  magical_node: ground(['ley_line', 'arcane_energy'], []),", "  magical_node: ground(['ley_line', 'arcane_energy', 'reagents'], []),"),
  ('G6 the precious ground gives refined metal again', REC, "  precious_metals: ground(['precious_ore'], []),", "  precious_metals: ground(['precious_ore', 'precious_metals'], []),"),
  ('G7 the marsh gives no feathers', REC, "'herbs', 'honey', 'feathers'], ['foraging_areas']),", "'herbs', 'honey'], ['foraging_areas']),"),
  ('G8 no house wins the gem deposits or the precious ground', REC, "'stone_quarry', 'gemstone_deposits', 'precious_metals'], deposit: true", "'stone_quarry'], deposit: true"),
  ('G9 a mine lists a deposit\'s good as made (the derivation broken)', REC, "'stone_quarry', 'gemstone_deposits', 'precious_metals'], deposit: true, needs: [], makes: []", "'stone_quarry', 'gemstone_deposits', 'precious_metals'], deposit: true, needs: [], makes: ['gems']"),
]
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
files = sorted({p[1] for p in PLANTS}); orig = {f: open(f).read() for f in files}; h0 = {f: sha(f) for f in files}
bad = 0
for name, f, a, b in PLANTS:
    if orig[f].count(a) != 1: print(f'{name}: ANCHOR NOT FOUND ONCE'); bad += 1; continue
    open(f, 'w').write(orig[f].replace(a, b))
    r = subprocess.run(['sh', 'scripts/gate-tail.sh', '-n', '400', 'npx', 'vitest', 'run', *TESTS], capture_output=True, text=True)
    open(f, 'w').write(orig[f])
    count = next((l.strip() for l in r.stdout.splitlines() if l.strip().startswith('Tests ')), '')
    print(f'{name}: exit {r.returncode}; {count}')
    if r.returncode == 0: bad += 1
for f in files: print('sha256', f, 'EQUAL' if sha(f) == h0[f] else 'CHANGED', h0[f])
sys.exit(1 if bad else 0)
