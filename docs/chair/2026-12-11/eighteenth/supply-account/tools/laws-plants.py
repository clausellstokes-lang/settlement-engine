#!/usr/bin/env python3
"""laws-plants.py (SUPPLY ACCOUNT 1, A2): a plant for each law, run by name through scripts/gate-tail.sh, the file
restored and its sha256 shown equal. Run from the repository root."""
import hashlib, subprocess, sys
F = 'src/domain/supply/supplyLaws.js'
T = 'tests/domain/supply/supplyLaws.test.js'
PLANTS = [
  ('L1 an import the record lacks not counted', "  for (const i of account.imports) if (!imports.has(i.good)) out.push(breach(1, i.good));", ""),
  ('L2 a sale off the list not counted', "    if (ends.includes('sold') && !exports.has(g)) out.push(breach(2, g));", ""),
  ('L3 an import with no taker passes', "    if (!a || !a.ends.includes('broughtIn')) out.push(breach(3, g));", ""),
  ('L4 an export with no maker passes (re-anchored by SUPPLY 5: the line now heads an else)', "    if (!a || a.makers.length === 0) out.push(breach(4, g));", "    if (false) out.push(breach(4, g));"),
  ('L5 a ground lying unworked not said', "    if (use === 'unworked') out.push(breach(5, k, 'groundUnworkable'));", "    if (use === 'unworked') out.push(breach(5, k));"),
  ('L6 a silent house passes', "    if ((!takes || !gives) && !(typeof r.ruling === 'string' && r.ruling !== '')) out.push(breach(6, id));", ""),
  ('L7 home first not held', "    if (!shortGrain) out.push(breach(7, g));", ""),
  ('L8 a missing middle step on one list passes', "      if (!exports.has(raw) || !imports.has(worked)) out.push(", "      if (!exports.has(raw) && !imports.has(worked)) out.push("),
  ('L9 a false reason passes', "      if (homeTaken) out.push(breach(9, `${id}:${g}`));", ""),
  ('L10 a list cut short passes', "  for (const e of account.exports) if (!exports.has(e.good)) out.push(breach(10, `export:${e.good}`));", ""),
  ('L11 a service exported that no house here gives', "        if (side === 'export') return !givenHere(k) || !roadOpen;", "        if (side === 'export') return false;"),
  ('L11b a service imported that a house here gives', "        return givenHere(k) || !reachRoad(k) || !neededHere(k) || !roadOpen;", "        return false;"),
  ('L11c a condition on a list passes', "        if (kind === 'condition') return true;", "        if (kind === 'condition') return false;"),
  ('L12 a name matched by likeness', "  const whole = supplyGoodsOfName(name);", "  const whole = supplyGoodsOfName(name) || supplyGoodsOfName(String(name).split(',')[0]);"),
  ('C1 a spent ground of its own back in condition (SUPPLY 4, unit C)', "if (need.wins && kinds.some((/** @type {any} */ c) => c.kind === 'groundSpent')) return 'groundSpent';", "if (need.wins && kinds.some((/** @type {any} */ c) => c.kind === 'groundSpent')) return 'condition';"),
  ('C2 no ground a lawful class (SUPPLY 4, unit C)', "if (need.wins && kinds.some((/** @type {any} */ c) => c.kind === 'noGround')) return null;", "if (need.wins && kinds.some((/** @type {any} */ c) => c.kind === 'noGround')) return 'condition';"),
  ('C3 no ground unlabelled (SUPPLY 4, unit C)', "    out.push(noGround ? { ...breach(1, `${id}:${n.goods[0]}`), label: /** @type {'noGround'} */ ('noGround') } : breach(1, `${id}:${n.goods[0]}`, cls));", "    out.push(breach(1, `${id}:${n.goods[0]}`, cls));"),
  ('X1 a refused good unlabelled (SUPPLY 5, X (c))', "out.push({ ...breach(4, g), label: /** @type {'refused'} */ ('refused') });", "out.push(breach(4, g));"),
  ('X2 a refused good counted with the road closed (SUPPLY 5, X (c))', "    else if (roadOf(account) === 'open' && REFUSED.includes(a.heldBecause))", "    else if (REFUSED.includes(a.heldBecause))"),
  ('X3 a good made to order not refused (SUPPLY 5, X (c))', "const REFUSED = Object.freeze(['barFood', 'barShort', 'toOrder', 'ownUse', 'unnamedLand']);", "const REFUSED = Object.freeze(['barFood', 'barShort', 'ownUse', 'unnamedLand']);"),
  ('X4 the bar of food not refused (SUPPLY 5, X (c))', "const REFUSED = Object.freeze(['barFood', 'barShort', 'toOrder', 'ownUse', 'unnamedLand']);", "const REFUSED = Object.freeze(['barShort', 'toOrder', 'ownUse', 'unnamedLand']);"),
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
