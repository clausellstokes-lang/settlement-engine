#!/usr/bin/env python3
"""a1-plants.py (SUPPLY ACCOUNT 1, A1): each plant breaks the account one way, runs the test by name through
scripts/gate-tail.sh, restores the file and shows its sha256 equal. Run from the repository root."""
import hashlib, subprocess, sys
F = 'src/domain/supply/supplyAccount.js'
T = 'tests/domain/supply/supplyAccount.test.js'
PLANTS = [
  ('P1 home first broken: the road tried before home', "    if (taken.length > 0) return { met: 'home', taken, marks };", "    if (taken.length > 0 && !roadOpen) return { met: 'home', taken, marks };"),
  ('P2 the first member only taken', "    for (const g of need) for (const src of homeSources(g, self, sound)) {", "    for (const g of need.slice(0, 1)) for (const src of homeSources(g, self, sound)) {"),
  ('P3 a condition carried', "const carried = (g) => CARRIED_KINDS.includes(/** @type {any} */ (kindOf(g)));", "const carried = (g) => CARRIED_KINDS.includes(/** @type {any} */ (kindOf(g))) || kindOf(g) === 'condition';"),
  ('P4 a closed road still brings in', "    if (roadOpen) {\n      const first", "    if (true) {\n      const first"),
  ('P5 a short house still hands on', "      if (needsOf(id, sound).some((n) => n.met === 'unmet' && !notCarried(n))) { sound.delete(id); changed = true; }", "      if (false) { sound.delete(id); changed = true; }"),
  ('P6 a house making only services stops a sale', "sound.has(id) && makesHere(id).some(carried));", "sound.has(id) && makesHere(id).length > 0);"),
  ('P7 a class not refused', "const isClass = (g) => own(goods, g) && goods[g].class === true;", "const isClass = (g) => false && own(goods, g);"),
  ('P8 the order of houses kept as given', "  const houseIds = sorted(input.houses.map((h) => h.id));", "  const houseIds = input.houses.map((h) => h.id);"),
  ('P9 an input changed', "  const place = new Set(input.place);", "  const place = new Set(input.place); /** @type {any} */ (input).houses.sort?.();"),
  ('P10 a stand-in ground unmarked', "standsIn ? 'groundStandIn' : null", "null"),
  ('P11 a service over the road brought in', "      const first = need.find(carried);", "      const first = need.find((g) => carried(g) || kindOf(g) === 'service');"),
  ('P12 the no-recipe house a source', "  const sound = new Set(houseIds.filter((id) => recipeOf.has(id) && at.get(id) === 'work'));", "  const sound = new Set(houseIds.filter((id) => at.get(id) === 'work'));"),
  ('P13 a use makes its house a worker', "        if (!n.use && !n.want) a.needTakers.add(id);", "        if (!n.want) a.needTakers.add(id);"),
  ('P14 a winner makes nothing of its ground', "    return sorted([...r.makes, ...r.wins.filter(groundUsable).flatMap((k) => givesOf(k).filter(carried))]);", "    return sorted([...r.makes]);"),
  ('P15 the food goods not held (re-anchored by SUPPLY 5 on unit X\'s bar of food, which replaces the held line)', "        } else if (roadOpen && carried(g) && eaten.has(g) && input.food !== 'over') heldBecause = 'barFood';\n", "        }\n"),
  ('P16 a town short of food brings no grain', "  const foodShort = input.food === 'short';", "  const foodShort = false;"),
  ('P18 the households drink nothing (re-anchored by SUPPLY 5: list W struck mead)', "goods: Object.freeze(['ale', 'beer', 'wine'])", "goods: Object.freeze([])"),
  ('P19 meat held', "'mead', 'preserved_meat']);", "'meat', 'mead', 'preserved_meat']);"),
  ('P20 a held food with no taker leaves no end', "        if (ends.length === 0) ends.push('kept');", ""),
  ('P21 the crop of a town over held as worked', "        else if (roadOpen && input.food === 'over' && FOOD_CROP.includes(g)) {", "        else if (false) {"),
  ('P22 the food input not required', "  if (!input || !FOOD_INPUTS.includes(/** @type {any} */ (input.food))) throw", "  if (!input) throw"),
  ('P23 the households\' grain twice', "        if (!n.taken.some((t) => t.good === 'grain' && t.from.kind === 'road')) n.taken", "        n.taken"),
  ('P24 the townsfolk take no finished good', "  if (finishedHere.length > 0) {", "  if (false) {"),
  ('P25 a need not carried stops its house (K1 undone)', "  const notCarried = (n) => !n.wins", "  const notCarried = (n) => false && !n.wins"),
  ('P26 a strained house reads sound', "      state: strained ? 'strained' : isSound ? 'sound' : 'short',", "      state: isSound ? 'sound' : 'short',"),
  ('P27 the living land never worked unnamed (K2 undone)', "    if (!r || r.wins.length === 0 || r.deposit) return false;", "    if (!r || r.wins.length >= 0 || r.deposit) return false;"),
  ('P28 the unnamed land wins every good of its ground', "    return row ? row.gives.filter((g) => !isClass(g) && takenHere.has(g)) : [];", "    return row ? row.gives.filter((g) => !isClass(g)) : [];"),
  ('P29 a good of the unnamed land sold', "        if (unnamedOnly) heldBecause = 'unnamedLand';\n        else if", "        if"),
  ('P30 a deposit worked unnamed', "    if (!r || r.wins.length === 0 || r.deposit) return false;", "    if (!r || r.wins.length === 0) return false;"),
  ('P31 the own-use mark not read (K3 undone)', "        else if (ownUseOnly) heldBecause = 'ownUse';", ""),
  ('P32 the own-use mark holds a good another house makes', "    const ownUseOnly = madeHere && makers.every(", "    const ownUseOnly = madeHere && makers.some("),
  ('P33 a want read as a need (K5 undone)', "    if (opt.want) {", "    if (false) {"),
  ('P34 a want never brought in', "      const first = roadOpen && (input.tier !== 'thorp' || self === HOUSEHOLDS) ? need.find(carried) : undefined;", "      const first = undefined;"),
  ('P35 a want makes a worker', "        if (!n.use && !n.want) a.needTakers.add(id);", "        if (!n.use) a.needTakers.add(id);"),
  ('P36 a want names nothing for the living land', "      return [...r.needs.flat(), ...r.uses.flat(), ...r.wants.flat()];", "      return [...r.needs.flat(), ...r.uses.flat()];"),
  ('P37 a want brought in to a thorp (unit T undone; SUPPLY 3)', "      const first = roadOpen && (input.tier !== 'thorp' || self === HOUSEHOLDS) ? need.find(carried) : undefined;", "      const first = roadOpen ? need.find(carried) : undefined;"),
  ('P38 a want done without in a hamlet (unit T too wide; SUPPLY 3)', "      const first = roadOpen && (input.tier !== 'thorp' || self === HOUSEHOLDS) ? need.find(carried) : undefined;", "      const first = roadOpen && (input.tier !== 'thorp' || self === HOUSEHOLDS) && input.tier !== 'hamlet' ? need.find(carried) : undefined;"),
  ('P39 a need of a thorp not brought in (unit T moves a need; SUPPLY 3)', "    if (roadOpen) {\n      const first", "    if (roadOpen && input.tier !== 'thorp') {\n      const first"),
  ('P40 the place gives a carried good no maker (unit F undone in the goods; SUPPLY 3)', "if (carried(g)) for (const fact of facts) if (place.has(fact)) goodAcc(g).makers.push", "if (false) for (const fact of facts) if (place.has(fact)) goodAcc(g).makers.push"),
  ('P41 the place a source of conditions only (unit F undone at home; SUPPLY 3)', "    else for (const fact of (own(placeGives, g) ? placeGives[g] : [])) if (place.has(fact))", "    else if (kindOf(g) === 'condition') for (const fact of (own(placeGives, g) ? placeGives[g] : [])) if (place.has(fact))"),
  ('P43 a stand-in ground not taken by a wins need (unit S undone; SUPPLY 3)', "      if (taken.length === 0) for (const key of standInsOf(self))", "      if (false) for (const key of standInsOf(self))"),
  ('P44 a stand-in taken beside its own usable ground (unit S too wide; SUPPLY 3)', "      if (taken.length === 0) for (const key of standInsOf(self))", "      for (const key of standInsOf(self))"),
  ('P45 a winner on a stand-in makes every good of it (unit S too wide; SUPPLY 3)', "givesOf(k).filter((g) => carried(g) && ownGives.has(g))", "givesOf(k).filter((g) => carried(g))"),
  ('P46 a spent stand-in taken (unit S too wide; SUPPLY 3)', "return groundKeys.filter((k) => !r.wins.includes(k) && groundUsable(k) && own(groundTable, k)", "return groundKeys.filter((k) => !r.wins.includes(k) && own(groundTable, k)"),
  ('P42 a condition the place gives made a maker (unit F too wide; SUPPLY 3)', "if (carried(g)) for (const fact of facts) if (place.has(fact)) goodAcc(g).makers.push", "if (true) for (const fact of facts) if (place.has(fact)) goodAcc(g).makers.push"),
  ('P47 unit D undone: a deposit ground gives with no house (SUPPLY 4)', "    && (!depositGrounds.has(key) ||", "    && (true ||"),
  ('P48 the living land gated too (SUPPLY 4)', "    && (!depositGrounds.has(key) ||", "    && (false ||"),
  ('P49 only a winner marked deposit opens a deposit ground (SUPPLY 4)', "houseIds.some((id) => sound.has(id) && /** @type {any} */ (recipeOf.get(id)).wins.includes(key)));", "houseIds.some((id) => sound.has(id) && /** @type {any} */ (recipeOf.get(id)).deposit && /** @type {any} */ (recipeOf.get(id)).wins.includes(key)));"),
  ('P50 a stopped winner opens it (SUPPLY 4)', "houseIds.some((id) => sound.has(id) && /** @type {any} */ (recipeOf.get(id)).wins.includes(key)));", "houseIds.some((id) => (sound.has(id) || at.get(id) === 'stopped') && /** @type {any} */ (recipeOf.get(id)).wins.includes(key)));"),
  ('P51 the goods\' makers ungated (SUPPLY 4)', "  for (const key of groundKeys) if (groundGives(key, sound)) for (const g of givesOf(key))", "  for (const key of groundKeys) if (groundUsable(key)) for (const g of givesOf(key))"),
  ('P52 the grounds\' use ungated (SUPPLY 4)', "    else if (!groundGives(key, sound)) use = 'unworked';\n", ""),
  ('P53 a good made to order no home source (SUPPLY 4, K2)', "      if (makesHere(id).includes(g) || r.toOrder.includes(g)) out.push", "      if (makesHere(id).includes(g)) out.push"),
  ('P54 a good made to order sold (SUPPLY 4, K2)', "        else if (toOrderOnly) heldBecause = 'toOrder';\n", ""),
  ('P55 a good made to order said made where no one takes it (SUPPLY 4, K2)', "goodsOut[g]?.makers.some((/** @type {Source} */ m) => m.kind === 'house' && m.key === id));", "true);"),
  ('P56 the townsfolk take a good made to order as a finished good (SUPPLY 4, K2)', "    ...houseIds.filter((id) => sound.has(id)).flatMap((id) => makesHere(id)),", "    ...houseIds.filter((id) => sound.has(id)).flatMap((id) => [...makesHere(id), .../** @type {any} */ (recipeOf.get(id)).toOrder]),"),
  ('P57 unit S2 undone: a spent stand-in reads noGround (SUPPLY 4)', "        else if (spentStandIns.length > 0) for (const k of spentStandIns)", "        else if (false) for (const k of spentStandIns)"),
  ('P58 the spent stand-in\'s cause names the house\'s own ground (SUPPLY 4)', "for (const k of spentStandIns) causes.push({ house: id, need: i, kind: 'groundSpent', good: k, from: k, chain: [id] });", "for (const k of spentStandIns) causes.push({ house: id, need: i, kind: 'groundSpent', good: n.goods[0], from: k, chain: [id] });"),
  ('P59 a ground that stands in for nothing of its own counted (SUPPLY 4)', "          && own(groundTable, k) && groundTable[k].standsInFor.some((w) => n.goods.includes(w)));", "          && own(groundTable, k));"),
  ('P60 the sold list names a maker to order (SUPPLY 4, the chair 13:09 UTC)', "    const tradeMakers = sorted(makers.filter((m) => !(m.kind === 'house'", "    const tradeMakers = sorted(makers.filter((m) => true || !(m.kind === 'house'"),
  ('P61 unit C undone: a need on its own ground carries no cause (SUPPLY 4)', "        /** @type {any} */ (n).causes = causes.slice(before).map((_, k) => before + k);\n        return;", "        return;"),
  ('P62 the townsfolk\'s wants kept out of a thorp too (SUPPLY 4, H)', "(input.tier !== 'thorp' || self === HOUSEHOLDS)", "(input.tier !== 'thorp')"),
  ('P63 a want of the townsfolk read as a use (SUPPLY 4, H)', "h.want ? { want: true } : { buys: h.buys }", "{ buys: h.buys }"),
  ('P64 fuel below a town not gathered (SUPPLY 4, H)', "    if (h.gather && n.met === 'without') { n.met = 'gathered'; n.marks = [...n.marks, 'gathered']; }\n", ""),
  ('P65 fuel bought below a town (SUPPLY 4, H)', "buys: false, gather: true, tiers: BELOW_TOWN", "buys: true, gather: true, tiers: BELOW_TOWN"),
  ('P66 fuel a use from the town up (SUPPLY 4, H)', "'coal']), buys: true, tiers: TOWN_UP })", "'coal']), buys: false, tiers: TOWN_UP })"),
  ('P67 a hamlet\'s wear fine cloth again (SUPPLY 4, H corrected)', "goods: Object.freeze(['cloth']), buys: false, want: true, tiers: only('hamlet')", "goods: Object.freeze(['fine_cloth']), buys: false, want: true, tiers: only('hamlet')"),
  ('P68 a village\'s wear fine cloth again (SUPPLY 4, H corrected)', "goods: Object.freeze(['cloth', 'clothing']), buys: false, want: true, tiers: only('village')", "goods: Object.freeze(['fine_cloth', 'clothing']), buys: false, want: true, tiers: only('village')"),
  ('P69 a MAY good sold off the list (SUPPLY 5, X)', "          if (listed.has(g)) {", "          if (true) {"),
  ('P70 a good someone takes sold as MUST (SUPPLY 5, X)', "        } else if (roadOpen && carried(g) && takers.length === 0) {", "        } else if (roadOpen && carried(g) && takers.length >= 0) {"),
  ('P71 the townsfolk\'s use of a finished good no taker (SUPPLY 5, X (a))', "        a.takers.add(id);", "        if (!(id === HOUSEHOLDS && n.key === 'finished')) a.takers.add(id);"),
  ('P72 the bar of food on a town over too (SUPPLY 5, X (iv))', "eaten.has(g) && input.food !== 'over') heldBecause = 'barFood';", "eaten.has(g)) heldBecause = 'barFood';"),
  ('P73 alsoEat not counted eaten (SUPPLY 5, X (b))', "h.key === 'eat' || h.key === 'alsoEat'", "h.key === 'eat'"),
  ('P74 the held foods not counted eaten (SUPPLY 5, X (b))', "  const eaten = new Set([...FOOD_HELD, ...households", "  const eaten = new Set([...households"),
  ('P75 the MAY pool not named (SUPPLY 5, X (vi))', "    if (pool === 'may') may.push(g);\n", ""),
  ('P76 the MUST pool not named (SUPPLY 5, X (vi))', "    if (pool === 'must') must.push(g);\n", ""),
  ('P77 the crop of a town over not MUST (SUPPLY 5, X)', "          pool = 'must';\n          ends.push('sold');\n          soldBecause = 'foodOver';", "          ends.push('sold');\n          soldBecause = 'foodOver';"),
  ('P78 a listed sale without its own cause (SUPPLY 5, X (iii))', "            soldBecause = 'listed';", "            soldBecause = 'noTaker';"),
  ('P79 a MAY good not held as taken (SUPPLY 5, X)', "          } else heldBecause = 'taken';", "          }"),
]
# P17 (a label added to a predicate of src/domain/foodSurplus.js) touches another file: run by hand, in STATE.
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
orig = open(F).read(); h0 = sha(F); ht = sha(T)
bad = 0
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
