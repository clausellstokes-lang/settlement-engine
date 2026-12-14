#!/usr/bin/env python3
"""p-plants.py (SUPPLY 6, list P; the chair's rulings of 18:01 and 18:28 UTC): each plant breaks one joint of the build one
way, runs the walker and the five supply test files by name through scripts/gate-tail.sh, restores the file and shows its
sha256 equal. Run from the repository root."""
import hashlib, subprocess, sys
GOODS = 'src/data/supplyGoods.js'
PASS = 'src/generators/steps/economyReconcilePass.js'
ADAPT = 'src/domain/supply/supplyTownInputs.js'
ACC = 'src/domain/supply/supplyAccount.js'
LAWS = 'src/domain/supply/supplyLaws.js'
TESTS = ['tests/lint/presumptionClasses.walker.test.js', 'tests/domain/supply/supplyAccount.test.js', 'tests/domain/supply/supplyLaws.test.js', 'tests/domain/supply/supplyTownInputs.test.js', 'tests/joins/supplyGoods.test.js', 'tests/joins/supplyRecipes.test.js']
PLANTS = [
  ('P1 a criminal label wants a good', GOODS, "  'Undeclared cattle': Object.freeze([]),", "  'Undeclared cattle': Object.freeze(['livestock']),"),
  ('P2 an amended row as first proposed', GOODS, "  'Dried and salted provisions': Object.freeze(['meat', 'salted_fish']),", "  'Dried and salted provisions': Object.freeze(['salted_fish']),"),
  ('P3 a label of the packs missing from the table', GOODS, "  'Exotic incense': Object.freeze(['incense']),\n", ""),
  ('P4 the pass writes no field', PASS, "      economicState.factionWants = [...demandImports];\n", ""),
  ('P5 the pass writes the cut list, not its choice', PASS, "      economicState.factionWants = [...demandImports];", "      economicState.factionWants = [...demandImports].slice(0, 1);"),
  ('P6 the adapter reads the import list for wants', ADAPT, "arr(econ.factionWants)", "arr(econ.factionWants ?? econ.primaryExports)"),
  ('P7 the account makes no want of a label', ACC, "  for (const w of factionRows) {\n    hhNeeds.push(", "  for (const w of factionRows.slice(0, 0)) {\n    hhNeeds.push("),
  ('P8 the wants\' goods not taken here', ACC, "    ...factionRows.flatMap((w) => w.goods),\n", ""),
  ('P9 a label that goes read as a plain breach', LAWS, "      if (l.wantRefused.includes(n)) out.push({ ...breach(12, n), label: /** @type {'wantRefused'} */ ('wantRefused') });", "      if (l.wantRefused.includes(n)) out.push(breach(12, n));"),
  ('P10 a label names its last good, not its first', LAWS, "    else if (want && want.length > 0) keys.add(want[0]);", "    else if (want && want.length > 0) keys.add(want[want.length - 1]);"),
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
