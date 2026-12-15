#!/usr/bin/env python3
"""gw-plants.py (SUPPLY 5, lists G and W; SUPPLY 6, unit AF): each plant breaks one table one way, runs the five supply test files by name
through scripts/gate-tail.sh, restores the file and shows its sha256 equal. Run from the repository root."""
import hashlib, subprocess, sys
GOODS = 'src/data/supplyGoods.js'
REC = 'src/data/supplyRecipes.js'
ACC = 'src/domain/supply/supplyAccount.js'
TESTS = ['tests/lint/presumptionClasses.walker.test.js', 'tests/domain/supply/supplyAccount.test.js', 'tests/domain/supply/supplyLaws.test.js', 'tests/domain/supply/supplyTownInputs.test.js', 'tests/joins/supplyGoods.test.js', 'tests/joins/supplyRecipes.test.js']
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
  ('W1 incense not of the far road', GOODS, "  incense: good('Incense', 'finished', [], { farRoad: true }),", "  incense: good('Incense', 'finished', []),"),
  ('W2 a far-road good made here (the weavers make dyes)', REC, "makes: ['cloth'], toOrder: ['canvas', 'linen'],", "makes: ['cloth', 'dyes'], toOrder: ['canvas', 'linen'],"),
  ('W3 the stable master makes no draft horses', REC, "makes: ['trained_horses', 'hospitality', 'draft_horses'],", "makes: ['trained_horses', 'hospitality'],"),
  ('W4 canvas a plain make of the weavers', REC, "makes: ['cloth'], toOrder: ['canvas', 'linen'],", "makes: ['cloth', 'canvas'], toOrder: ['linen'],"),
  ('W5 the glassmakers make glass as their trade', REC, "makes: ['window_glass', 'glassware', 'mirrors'], toOrder: ['glass'],", "makes: ['window_glass', 'glassware', 'mirrors', 'glass'],"),
  ('W6 a later member back (coin blanks)', REC, "const R_MINT = recipe({ needs: [['precious_metals']],", "const R_MINT = recipe({ needs: [['precious_metals', 'coin_blanks']],"),
  ('W7 pig iron back', REC, "makes: ['bar_iron'],", "makes: ['bar_iron', 'pig_iron'],"),
  ('W8 palm products back', REC, "  date_palms: ground(['dates'], []),", "  date_palms: ground(['dates', 'palm_products'], []),"),
  ('W9 the druids use nothing of the grove', REC, "const R_DRUID_CIRCLE = recipe({ uses: [['ritual_components'], ['sacred_wood']], needs: [],", "const R_DRUID_CIRCLE = recipe({ needs: [],"),
  ('W10 mead back in the townsfolk\'s drink', ACC, "goods: Object.freeze(['ale', 'beer', 'wine'])", "goods: Object.freeze(['ale', 'beer', 'mead', 'wine'])"),
  ('W11 the woodcarver uses no sacred wood', REC, "const R_WOODCARVER = recipe({ uses: [['sacred_wood']], needs:", "const R_WOODCARVER = recipe({ needs:"),
  ('W12 refined precious metals not of the far road', GOODS, "'Precious metals (local gold and silver veins exhausted)'], { farRoad: true }),", "'Precious metals (local gold and silver veins exhausted)']),"),
  # UNIT AF (SUPPLY 6; E-123 point 2 (b), form (a)): animal feed raw, given by the four grounds.
  ('AF1 animal feed worked again', GOODS, "  animal_feed: good('Animal feed', 'raw', ['animal feed']),", "  animal_feed: good('Animal feed', 'worked', ['animal feed']),"),
  ('AF2 the grazing land gives no animal feed', REC, "'raw_hides', 'pasture', 'animal_feed'], []),", "'raw_hides', 'pasture'], []),"),
  ('AF3 the grain fields give no animal feed', REC, "  grain_fields: ground(['grain', 'flax', 'hops', 'farmland', 'animal_feed'], []),", "  grain_fields: ground(['grain', 'flax', 'hops', 'farmland'], []),"),
  ('AF4 a fifth ground gives animal feed (the hunting grounds)', REC, "'hunting_trophies', 'feathers'], ['grazing_land']),", "'hunting_trophies', 'feathers', 'animal_feed'], ['grazing_land']),"),
  ('SP1 spices not of the far road (SUPPLY 6; the chair, 18:01 UTC)', GOODS, "  spices: good('Spices', 'finished', [], { farRoad: true }),", "  spices: good('Spices', 'finished', []),"),
  ('AF5 a house makes animal feed (the farmland)', REC, "const R_FARMLAND = recipe({ wins: ['grain_fields', 'fertile_floodplain'], needs: [], makes: [],", "const R_FARMLAND = recipe({ wins: ['grain_fields', 'fertile_floodplain'], needs: [], makes: ['animal_feed'],"),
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
