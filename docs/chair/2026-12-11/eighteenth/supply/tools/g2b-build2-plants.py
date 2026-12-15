#!/usr/bin/env python3
"""g2b-build1-plants.py (SUPPLY 2, G2b batch 2's build): each plant applied, its test run by name through
scripts/gate-tail.sh, the red named, the file restored and its sha256 shown equal. Run from the repository root."""
import hashlib, re, subprocess, sys
G, R = 'src/data/supplyGoods.js', 'src/data/supplyRecipes.js'
TG, TR = 'tests/joins/supplyGoods.test.js', 'tests/joins/supplyRecipes.test.js'
P = [
  ('B1 a winner lists its ground\'s good as made', R, "wins: ['iron_deposits', 'coal_deposits', 'stone_quarry'], needs: [], makes: []", "wins: ['iron_deposits', 'coal_deposits', 'stone_quarry'], needs: [], makes: ['iron_ore']", TR, 'a house that wins a ground'),
  ('B2 the smugglers make contraband', R, "const R_SMUGGLING_NETWORK = recipe({ needs: [['trade_access']], makes: ['crime']", "const R_SMUGGLING_NETWORK = recipe({ needs: [['trade_access']], makes: ['crime', 'contraband']", TR, 'no house of crime makes a carried good'),
  ('B3 an id still owed', R, "export const SUPPLY_RECIPES_OWED = Object.freeze(/** @type {string[]} */ ([]));", "export const SUPPLY_RECIPES_OWED = Object.freeze(/** @type {string[]} */ (['vintner']));", TR, 'ceiling 0'),
  ('B4 a house uses what it makes', R, "uses: [['charcoal', 'coal', 'firewood']], needs: [['glass_sand', 'sand']], makes: ['window_glass', 'glassware', 'mirrors']", "uses: [['charcoal', 'coal', 'firewood'], ['glassware']], needs: [['glass_sand', 'sand']], makes: ['window_glass', 'glassware', 'mirrors']", TR, 'no house needs or uses what it makes'),
  ('B5 a class in a use', R, "const R_THEATERS = recipe({ uses: [['candles'], ['cloth', 'fine_cloth']]", "const R_THEATERS = recipe({ uses: [['candles'], ['luxury_goods']]", TR, 'no recipe names a class'),
  ('B6 equal recipes of one family written twice', R, "  alehouse: R_ALE_HOUSE,", "  alehouse: recipe({ needs: [['ale', 'beer', 'malt', 'grain']], makes: ['hospitality'], doesWorkOf: [], facts: 'ruled', ruling: 'the chair\\'s ruling of batch 2 (06:59 UTC on 2026-12-12)' }),", TR, 'two equal recipes of one family'),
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
