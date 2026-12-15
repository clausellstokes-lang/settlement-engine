#!/usr/bin/env python3
"""g2b-build1-plants.py (SUPPLY 2, G2b batch 1's build): each plant applied, its test run by name through
scripts/gate-tail.sh, the red named, the file restored and its sha256 shown equal. Run from the repository root."""
import hashlib, re, subprocess, sys
G, R = 'src/data/supplyGoods.js', 'src/data/supplyRecipes.js'
TG, TR = 'tests/joins/supplyGoods.test.js', 'tests/joins/supplyRecipes.test.js'
P = [
  ('G1 an invented good, not ruled in', G, "  tallow: good('Tallow', 'raw', ['Tallow']),\n", "  tallow: good('Tallow', 'raw', ['Tallow']),\n  tallow_two: good('Tallow two', 'raw', ['Tallow two']),\n", TG, 'no invented name'),
  ('G2 a class mark on an unlisted good', G, "  timber: good('Timber', 'raw', ['timber',", "  timber: good('Timber', 'raw', ['timber', 'zz class'], { class: true }), timber_x: good('Timber', 'raw', ['timber x',", TG, 'class: true on exactly'),
  ('G3 a service without reach', G, "'Poor relief'], { reach: 'here' }),", "'Poor relief']),", TG, 'reach on every service'),
  ('G4 reach on a raw good', G, "  tallow: good('Tallow', 'raw', ['Tallow']),", "  tallow: good('Tallow', 'raw', ['Tallow'], { reach: 'here' }),", TG, 'reach on every service'),
  ('R1 a class in a need', R, "needs: [['flour', 'grain']], makes: ['bread']", "needs: [['flour', 'grain'], ['fuel']], makes: ['bread']", TR, 'no recipe names a class'),
  ('R2 a ground gives a class', R, "  stone_quarry: ground(['stone'], []),", "  stone_quarry: ground(['stone', 'building_materials'], []),", TR, 'no recipe names a class'),
  ('R3 a house uses what it makes', R, "needs: [['herbs'], ['precious_metals', 'bar_iron']]", "uses: [['reagents']], needs: [['herbs'], ['precious_metals', 'bar_iron']]", TR, 'no house needs or uses what it makes'),
  ('R4 a house of trade makes a carried good', R, "makes: ['commerce'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5: a market of the town", "makes: ['commerce', 'grain'], doesWorkOf: [], tradeHouse: true, facts: 'ruled', ruling: 'E-94 point 5: a market of the town", TR, 'a house of trade gives a service only'),
  ('R5 a house of crime makes a carried good', R, "needs: [], makes: ['crime'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a market of crime", "needs: [], makes: ['crime', 'forged_documents'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5: a market of crime", TR, 'no house of crime makes a carried good'),
  ('R6 an empty stand-in pair restored', R, "  coal_deposits: ground(['coal', 'peat'], []),", "  coal_deposits: ground(['coal', 'peat'], ['iron_deposits']),", TR, 'share a good'),
  ('R7 four needs, winning counted', R, "wins: ['stone_quarry'], needs: [],", "wins: ['stone_quarry'], needs: [['tools'], ['rope'], ['timber']],", TR, 'stone_quarry'),
  ('R8 a built id still owed', R, "export const SUPPLY_RECIPES_OWED = Object.freeze([\n", "export const SUPPLY_RECIPES_OWED = Object.freeze([\n  'mill',\n", TR, 'never both'),
  ('R9 the sawmill makes nothing', R, "needs: [['timber', 'ship_timber']], makes: ['sawn_timber'], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });", "needs: [['timber', 'ship_timber']], makes: [], doesWorkOf: [], facts: 'ruled', ruling: 'E-94 point 5' });", TR, '(vii) timber'),
  ('R10 the walls take cut stone only', R, "const R_CITY_WALLS_AND_GATES = recipe({ needs: [['cut_stone', 'stone']]", "const R_CITY_WALLS_AND_GATES = recipe({ needs: [['cut_stone']]", TR, "(vi) the sample city"),
  ('R11 a ley line given by a road', R, "  water_power: Object.freeze(['water:river']),", "  water_power: Object.freeze(['water:river']),\n  ley_line: Object.freeze(['route:road']),", TR, "(v) the wizard"),
  ('R12 the tannery makes boots, not leather', R, "needs: [['raw_hides'], ['fresh_water']], makes: ['leather']", "needs: [['raw_hides'], ['fresh_water']], makes: ['boots']", TR, '(i) hides to boots'),
  ('R13 the mill makes nothing carried', R, "const R_MILL = recipe({ needs: [['grain']], makes: ['flour']", "const R_MILL = recipe({ needs: [['grain']], makes: ['bread']", TR, '(iii) grain to bread'),
  ('R14 the garrison provisioned by trade alone', R, "needs: [['grain', 'bread', 'meat'], ['arms', 'bar_iron'], ['charcoal', 'coal']], makes: ['defence']", "needs: [['grain'], ['arms', 'bar_iron'], ['charcoal', 'coal']], makes: ['defence']", TR, '(iv) the garrison'),
  ('R15 a place fact of no closed form', R, "  water_power: Object.freeze(['water:river']),", "  water_power: Object.freeze(['water:lake']),", TR, "the place's facts"),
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
