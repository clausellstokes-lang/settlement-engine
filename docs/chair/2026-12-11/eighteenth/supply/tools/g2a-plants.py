# g2a-plants.py (SUPPLY 1, G2a's plants): python3 docs/chair/2026-12-11/eighteenth/supply/tools/g2a-plants.py, from the root.
# Each plant edits src/data/supplyRecipes.js (or adds one file under src), runs tests/joins/supplyRecipes.test.js by name,
# restores the file and shows its sha256 equal.
import subprocess, hashlib, os
M = 'src/data/supplyRecipes.js'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def run():
    r = subprocess.run(['npx', 'vitest', 'run', 'tests/joins/supplyRecipes.test.js'], capture_output=True, text=True)
    return r.returncode, [l.strip()[:110] for l in r.stdout.split('\n') if '×' in l][:2]
G = "const GLASSBLOWER = recipe({ needs: [['glass_sand']], makes: ['window_glass', 'glassware', 'decorative_glass'], doesWorkOf: [], facts: 'tables' });"
P = [
 ('R1 four needs', G, G.replace("needs: [['glass_sand']]", "needs: [['glass_sand'], ['fuel'], ['sand'], ['clay']]")),
 ('R2 an empty need', G, G.replace("needs: [['glass_sand']]", "needs: [['glass_sand'], []]")),
 ('R9 a good not of the table', G, G.replace("'decorative_glass']", "'decorative_glass', 'crystal']")),
 ('R4 its own work', G, G.replace("doesWorkOf: []", "doesWorkOf: ['glassblower']")),
 ('R6 a source written', G, G.replace("facts: 'tables' })", "facts: 'tables', sources: ['glass_sand'] })")),
 ('R10 a tables fact not on its row', G, G.replace("'decorative_glass']", "'decorative_glass', 'mirrors']")),
 ('R10 ruled with no ruling', G, G.replace("facts: 'tables'", "facts: 'ruled'")),
 ('R8 nothing made, no ruling', G, G.replace("makes: ['window_glass', 'glassware', 'decorative_glass']", "makes: []")),
 ('coverage: a house neither entered nor owed', " 'mill',", ""),
 ('coverage: a house both entered and owed', " 'mill',", " 'mill', 'glassblower',"),
 ('owed: a stranger', " 'mill',", " 'mill', 'no_such_house',"),
 ('family: two equal recipes of one family written twice', "  glassblower: GLASSBLOWER,", "  glassblower: GLASSBLOWER,\n  tanners: recipe({ needs: [['raw_hides']], makes: ['leather'], doesWorkOf: [], facts: 'ruled', ruling: 'x' }),\n  tannery: recipe({ needs: [['raw_hides']], makes: ['leather'], doesWorkOf: [], facts: 'ruled', ruling: 'x' }),"),
 ('R5 a stand-in no line names', "  hunting_grounds: ground(['grazing_land']),", "  hunting_grounds: ground(['grazing_land', 'managed_forest']),"),
 ('R8 givesOf reads no kind', "  if (sorts.size === 0) return 'nothing';", "  if (sorts.size >= 0) return 'carried';"),
 ('reads: a second import', "import { SUPPLY_GOODS, CARRIED_KINDS } from './supplyGoods.js';", "import { SUPPLY_GOODS, CARRIED_KINDS } from './supplyGoods.js';\nimport { RESOURCE_DATA } from './goods/identity.js';"),
]
base = sha(M); s = open(M).read()
for lab, a, b in P:
    if s.count(a) != 1:
        print(lab, 'PLANT SITE COUNT', s.count(a)); continue
    s2 = s.replace(a, b)
    if lab.startswith('family'):
        s2 = s2.replace(" 'tannery',", "", 1).replace(" 'tanners',", "", 1)
    open(M, 'w').write(s2); code, fails = run(); open(M, 'w').write(s)
    print(f'{lab}\texit {code}\t{fails}\trestored {sha(M) == base}')
p = 'src/data/zzRecipesPlant.js'; open(p, 'w').write("import { SUPPLY_RECIPES } from './supplyRecipes.js';\nexport const X = SUPPLY_RECIPES;\n")
code, fails = run(); os.remove(p); print(f'(h) a file under src imports the recipes\texit {code}\t{fails}\tremoved {not os.path.exists(p)}')
print('module sha256', sha(M))
