#!/usr/bin/env python3
"""k-plants.py (SUPPLY 4, unit K's rows, the tables): each plant breaks src/data/supplyRecipes.js one way, a kind of row
of E-107 point 2 each, runs the recipes' join test by name through scripts/gate-tail.sh, restores the file and shows its
sha256 equal. Run from the root."""
import hashlib, subprocess, sys
F = 'src/data/supplyRecipes.js'
T = 'tests/joins/supplyRecipes.test.js'
PLANTS = [
  ('K1 the bows out of the garrisons\' need', "needs: [['grain', 'bread', 'meat'], ['arms', 'bows', 'bar_iron'], ['charcoal', 'coal']]", "needs: [['grain', 'bread', 'meat'], ['arms', 'bar_iron'], ['charcoal', 'coal']]"),
  ('K2 the bows put in the dungeon delving district\'s need', "needs: [['arms', 'bar_iron'], ['precious_metals']]", "needs: [['arms', 'bows', 'bar_iron'], ['precious_metals']]"),
  ('K3 the shipyard wants no canvas', "wants: [['rope'], ['canvas']]", "wants: [['rope']]"),
  ('K4 the adventurers\' arms a use again', "uses: [['potions', 'herbal_remedies']], wants: [['arms', 'bows', 'fine_arms']]", "uses: [['arms', 'fine_arms'], ['potions', 'herbal_remedies']]"),
  ('K5 the blacksmith makes no arms (K2: none to order)', "makes: ['tools', 'nails', 'metal_goods'], toOrder: ['arms'],", "makes: ['tools', 'nails', 'metal_goods'],"),
  ('K13 the blacksmith\'s arms its trade again (K2 undone)', "makes: ['tools', 'nails', 'metal_goods'], toOrder: ['arms'],", "makes: ['tools', 'nails', 'metal_goods', 'arms'],"),
  ('K14 a good made to order is also its trade', "makes: ['tools', 'nails', 'metal_goods'], toOrder: ['arms'],", "makes: ['tools', 'nails', 'metal_goods', 'arms'], toOrder: ['arms'],"),
  ('K6 the part-time smith shares the blacksmith again', "  resident_smith_part_time: R_RESIDENT_SMITH_PART_TIME,", "  resident_smith_part_time: R_BLACKSMITH,"),
  ('K7 the divine healer shares the small hospital again', "  healer_divine_1st_level: R_HEALER_DIVINE_1ST_LEVEL,", "  healer_divine_1st_level: R_SMALL_HOSPITAL,"),
  ('K8 the academy of magic shares the tower again', "  academy_of_magic: R_ACADEMY_OF_MAGIC,", "  academy_of_magic: R_WIZARD_S_TOWER,"),
  ('K9 the apothecary makes incense', "makes: ['herbal_remedies', 'medicines'],", "makes: ['herbal_remedies', 'medicines', 'incense'],"),
  ('K10 the alchemist quarter wants the class name', "wants: [['sulfur', 'alum', 'mineral_salts']]", "wants: [['rare_materials']]"),
  ('K11 the hospitals want no incense', "const R_MAJOR_HOSPITAL = recipe({ wants: [['candles'], ['incense']]", "const R_MAJOR_HOSPITAL = recipe({ wants: [['candles']]"),
  ('K12 the theaters\' cloth stays a use too', "uses: [['candles']], wants: [['cloth', 'fine_cloth']]", "uses: [['candles'], ['cloth', 'fine_cloth']], wants: [['cloth', 'fine_cloth']]"),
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
