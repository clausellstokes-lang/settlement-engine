#!/usr/bin/env python3
"""g2b-build1-plants.py (SUPPLY 2, K-tables 1): each plant applied, its test run by name through
scripts/gate-tail.sh, the red named, the file restored and its sha256 shown equal. Run from the repository root."""
import hashlib, re, subprocess, sys
G, R = 'src/data/supplyGoods.js', 'src/data/supplyRecipes.js'
TG, TR = 'tests/joins/supplyGoods.test.js', 'tests/joins/supplyRecipes.test.js'
P = [
  ('K1 the mills\' water power back among the needs', R, "const R_MILLS_2_5 = recipe({ uses: [['water_power']], needs: [['grain']],", "const R_MILLS_2_5 = recipe({ needs: [['grain'], ['water_power']],", TR, 'the K-rulings'),
  ('K2 deposit on a house that wins nothing', R, "const R_MILL = recipe({ needs: [['grain']],", "const R_MILL = recipe({ deposit: true, needs: [['grain']],", TR, 'mill'),
  ('K3 ownUse false', R, "doesWorkOf: ['mill'], ownUse: true,", "doesWorkOf: ['mill'], ownUse: false,", TR, 'access_to_external_mill'),
  ('K4 the beekeeper lists its ground\'s honey as made', R, "wins: ['foraging_areas', 'ancient_grove', 'marshlands'], needs: [], makes: []", "wins: ['foraging_areas', 'ancient_grove', 'marshlands'], needs: [], makes: ['honey']", TR, 'a house that wins a ground'),
  ('K5 a fifth deposit (the beekeeper)', R, "wins: ['foraging_areas', 'ancient_grove', 'marshlands'], needs: []", "wins: ['foraging_areas', 'ancient_grove', 'marshlands'], deposit: true, needs: []", TR, 'the K-rulings'),
]
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
ok = True
for name, f, old, new, test, want in P:
    src = open(f).read(); before = sha(f)
    if src.count(old) != 1: print(f'{name}: anchor found {src.count(old)} times'); ok = False; continue
    open(f, 'w').write(src.replace(old, new))
    out = subprocess.run(['sh', 'scripts/gate-tail.sh', 'npx', 'vitest', 'run', test], capture_output=True, text=True).stdout
    log = re.search(r'/tmp/gate-tail\.\d+\.log', out); full = open(log.group(0)).read() if log else out
    fails = sorted({l.split('>')[-1].strip() for l in full.splitlines() if l.startswith(' FAIL ')})
    open(f, 'w').write(src); after = sha(f)
    red = 'exit: 1' in out and any(want in x for x in fails)
    ok = ok and red and before == after
    print(f"{name}: {'RED' if red else 'NOT RED'} on '{want}' ({len(fails)} red); restored sha256 {'EQUAL' if before == after else 'DIFFERS'} {after[:12]}")
sys.exit(0 if ok else 1)
