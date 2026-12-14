#!/usr/bin/env python3
"""g2b-build1-plants.py (SUPPLY 2, the arm on the look's move): each plant applied, its test run by name through
scripts/gate-tail.sh, the red named, the file restored and its sha256 shown equal. Run from the repository root."""
import hashlib, re, subprocess, sys
G, R = 'src/data/supplyGoods.js', 'src/data/supplyRecipes.js'
TG, TR = 'tests/joins/supplyGoods.test.js', 'tests/joins/supplyRecipes.test.js'
L, C = 'src/data/supplyLineTables.js', 'src/generators/computeActiveChains.js'
P = [
  ('M1 a carried good among the needs that cannot be carried', L, "  'Magical ley lines', 'Ley line access', 'Arcane energy',", "  'Magical ley lines', 'Ley line access', 'Arcane energy', 'Grain',", TG, 'resolves, and to conditions only'),
  ('M2 a feeder label that resolves to nothing', L, "'Iron ore',", "'Iron ores',", TG, 'resolves by its exact name'),
  ('M3 a label of access to trade no longer walked', C, "'Trade access + harbour', 'Trade route access',", "'Trade access + harbour',", TG, 'the five labels of access to trade'),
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
