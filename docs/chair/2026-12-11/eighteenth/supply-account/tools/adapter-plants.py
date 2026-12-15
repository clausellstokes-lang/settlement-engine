#!/usr/bin/env python3
"""adapter-plants.py (SUPPLY ACCOUNT 1): each plant breaks the adapter one way, runs its test by name through
scripts/gate-tail.sh, restores the file and shows its sha256 equal. Run from the repository root."""
import hashlib, subprocess, sys
F = 'src/domain/supply/supplyTownInputs.js'
T = 'tests/domain/supply/supplyTownInputs.test.js'
PLANTS = [
  ('A1 magical trade by a fragment of a name', "houses.some((h) => MAGICAL_TRADE_IDS.includes(h.id));", "houses.some((h) => MAGICAL_TRADE_IDS.includes(h.id) || /planar/i.test(h.id));"),
  ('A2 a port under siege closed', "road = route === 'port' ? 'open' : 'closed';", "road = 'closed';"),
  ('A3 the poor road ignored', "road = minorRoutesReach({ route, tier, siege }) ? 'open' : 'closed';", "road = 'closed';"),
  ('A4 magic on a spent ground ignored', "    if (magic.length === 0) return { key: g.key, state: /** @type {const} */ ('spent') };", "    if (magic.length >= 0) return { key: g.key, state: /** @type {const} */ ('spent') };"),
  ('A5 food brought in by ordinary supply ignored', "GAP_BANDS.includes(String(fr.band)) || Number(fr.normalImportPct) > 0", "GAP_BANDS.includes(String(fr.band))"),
  ('A6 an unresolved row dropped', "    const id = resolved || `unresolved:${name}`;", "    const id = resolved || '';\n    if (!id) continue;"),
  ('A7 the intended stress not read', "  const stresses = [...arr(config.stressTypes), ...arr(config.intendedStressTypes)];", "  const stresses = [...arr(config.stressTypes)];"),
  ('A8 the houses in the order given', "  const houses = [...at.keys()].sort(byCode)", "  const houses = [...at.keys()]"),
  ('A9 a stopped row read as at work', "    const stopped = effectiveStatus(row) !== STATUS_ACTIVE || houseStoppedBySiege(r, row);", "    const stopped = houseStoppedBySiege(r, row);"),
  ('A10 a record with no food record read as fed', "  if (!fr || typeof fr !== 'object') throw new Error(", "  if (false) throw new Error("),
  ('X1 the export list not read (SUPPLY 5, X (v))', "  for (const n of arr(econ.primaryExports)) {", "  for (const n of arr([])) {"),
  ('X2 a class name handed on (SUPPLY 5, X (v))', "      if (g && g.class !== true && CARRIED_KINDS.includes(g.kind)) listed.add(k);", "      if (g && CARRIED_KINDS.includes(g.kind)) listed.add(k);"),
  ('X3 a service or a condition handed on (SUPPLY 5, X (v))', "      if (g && g.class !== true && CARRIED_KINDS.includes(g.kind)) listed.add(k);", "      if (g && g.class !== true) listed.add(k);"),
  ('X4 a code\'s trailing mark not struck (SUPPLY 5, X (v))', "    for (const k of goodsOfListName(n) || []) {", "    for (const k of (/\\(/.test(n) ? null : goodsOfListName(n)) || []) {"),
  ('X5 the list unsorted (SUPPLY 5, X (v); re-anchored by SUPPLY 6 on the line list P lengthened)', "listed: [...listed].sort(byCode), factionWants }", "listed: [...listed], factionWants }"),
]
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
orig = open(F).read(); h0 = sha(F); ht = sha(T); bad = 0
for name, a, b in PLANTS:
    if orig.count(a) != 1: print(f'{name}: ANCHOR NOT FOUND ONCE'); bad += 1; continue
    open(F, 'w').write(orig.replace(a, b))
    r = subprocess.run(['sh', 'scripts/gate-tail.sh', '-n', '400', 'npx', 'vitest', 'run', T], capture_output=True, text=True)
    open(F, 'w').write(orig)
    count = next((l.strip() for l in r.stdout.splitlines() if l.strip().startswith('Tests ')), '')
    print(f'{name}: exit {r.returncode}; {count}')
    if r.returncode == 0: bad += 1
print('sha256', F, 'EQUAL' if sha(F) == h0 else 'CHANGED', h0); print('sha256', T, 'EQUAL' if sha(T) == ht else 'CHANGED', ht)
sys.exit(1 if bad else 0)
