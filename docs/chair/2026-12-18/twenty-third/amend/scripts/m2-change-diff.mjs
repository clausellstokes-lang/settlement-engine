// AMEND 1, measure (M2): one change at a time on a generated town, the record compared part by part.
// Run from the repository root: node docs/chair/2026-12-18/twenty-third/amend/scripts/m2-change-diff.mjs [out.json]
// It changes no file of the product. It calls the engine's own entry (generateSettlementPipeline) and,
// for the pinned path, the edit layer's own rederive (src/domain/edit/dmLayer.js) with the runner's
// own step roster (src/generators/pipeline.js :: getStepMeta) and the declaration table the store
// injects (src/domain/edit/fieldDeclarations.js).
//
// PATH A, REBUILD FROM SETTINGS: the town's config is changed and the whole pipeline is run again
//   with the same seed: an institution by `_institutionToggles` (require / allow:false), a trade good
//   by `_goodsToggles` (force / false), a crisis by `selectedStresses` (selectedStressesRandom:false).
//   A person has no settings path.
// PATH B, PINNED RE-DERIVATION: the record's own collection is held (pinned) with the one item
//   added or removed, through the same pin closure `pinsFrom` computes, and the pipeline is run
//   again with the same seed and those pins: a person by the layer's own add-npc mint
//   (rederive), an institution by add-institution (rederive), and each removal by the same closure
//   with the item taken out of the held collection (no remove op exists in the layer).
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const imp = (p) => import(resolve(ROOT, p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { getStepMeta } = await imp('src/generators/pipeline.js');
const { rederive, pinsFrom, applyEdit, mintDmId } = await imp('src/domain/edit/dmLayer.js');
const { declarationsFor, isEditableCard } = await imp('src/domain/edit/fieldDeclarations.js');
const { STRESS_TYPE_MAP } = await imp('src/data/stressTypes.js');

const DECL = Object.freeze({ isEditableCard, declarationsFor });
const ENGINE = { run: (c, n, o) => generateSettlementPipeline(c, n, { ...o, customContent: {} }), getStepMeta };
const gen = (config, seed) => generateSettlementPipeline(config, null, { seed, customContent: {} });

// Twelve towns and more: sizes x terrains x routes, fixed seeds.
const TOWNS = [
  ['thorp', 'plains', 'road'], ['hamlet', 'forest', 'isolated'], ['village', 'hills', 'river'],
  ['village', 'coastal', 'port'], ['town', 'riverside', 'road'], ['town', 'mountain', 'mountain_pass'],
  ['town', 'desert', 'crossroads'], ['city', 'plains', 'crossroads'], ['city', 'coastal', 'port'],
  ['city', 'forest', 'river'], ['metropolis', 'riverside', 'port'], ['metropolis', 'hills', 'road'],
  ['village', 'mountain', 'isolated'], ['town', 'plains', 'port'],
].map(([settType, terrainOverride, tradeRouteAccess], i) => ({
  label: `${settType}/${terrainOverride}/${tradeRouteAccess}`,
  seed: `amend-m2-${i}`,
  config: { settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' },
}));

const J = (v) => JSON.stringify(v);
const instOf = (n) => (n?.institution && typeof n.institution === 'object' ? n.institution.key : n?.institution);
const arr = (v) => (Array.isArray(v) ? v : (v ? [v] : []));
const byKey = (arr, key) => new Map((arr || []).map((x) => [x?.[key], x]));
const npcName = (s) => new Map((s.npcs || []).map((n) => [n.id, n.name]));

// THE PART-BY-PART COMPARISON. Returns counts and examples; `causedInst` names what the change touches.
function compare(a, b, touched = {}) {
  const out = {};
  // top-level parts
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !['simulationTrace', 'generationCoherenceReceipt', 'id'].includes(k));
  out.partsChanged = keys.filter((k) => J(a[k]) !== J(b[k]));
  out.nameChanged = a.name !== b.name;
  out.populationChanged = a.population !== b.population;
  // institutions by name (the register's join)
  const ia = byKey(a.institutions, 'name'); const ib = byKey(b.institutions, 'name');
  out.instAdded = [...ib.keys()].filter((k) => !ia.has(k));
  out.instRemoved = [...ia.keys()].filter((k) => !ib.has(k));
  out.instDescChanged = [...ia.keys()].filter((k) => ib.has(k) && J(ia.get(k).desc) !== J(ib.get(k).desc)).length;
  // factions by name
  const fa = byKey(a.powerStructure?.factions, 'faction'); const fb = byKey(b.powerStructure?.factions, 'faction');
  out.factionsAdded = [...fb.keys()].filter((k) => !fa.has(k));
  out.factionsRemoved = [...fa.keys()].filter((k) => !fb.has(k));
  out.factionPowerMoved = [...fa.keys()].filter((k) => fb.has(k) && fa.get(k).power !== fb.get(k).power).length;
  out.governmentChanged = J(a.powerStructure?.governingName ?? a.powerStructure?.government) !== J(b.powerStructure?.governingName ?? b.powerStructure?.government);
  // people by id, and by name
  const na = byKey(a.npcs, 'id'); const nb = byKey(b.npcs, 'id');
  const touchedInst = new Set(touched.institutions || []);
  const touchedNpc = new Set(touched.npcs || []);
  const commonIds = [...na.keys()].filter((k) => nb.has(k));
  out.npcBefore = na.size; out.npcAfter = nb.size;
  out.npcIdsKept = commonIds.length;
  out.npcIdsGone = [...na.keys()].filter((k) => !nb.has(k)).length;
  out.npcIdsNew = [...nb.keys()].filter((k) => !na.has(k)).length;
  const namesA = new Set([...na.values()].map((n) => n.name)); const namesB = new Set([...nb.values()].map((n) => n.name));
  out.npcNamesKept = [...namesA].filter((n) => namesB.has(n)).length;
  // same id, different person
  const FIELDS = ['name', 'role', 'personality', 'physical', 'goal', 'secret', 'institution', 'plotHooks', 'memberships', 'importance'];
  const fieldMoves = Object.fromEntries(FIELDS.map((f) => [f, 0]));
  let untouchedMoved = 0; let untouchedCommon = 0; let goalRedrawnPowersStanding = 0; let temperamentRedrawn = 0;
  for (const id of commonIds) {
    const x = na.get(id); const y = nb.get(id);
    const inTouched = touchedInst.has(instOf(x)) || touchedInst.has(instOf(y)) || touchedNpc.has(id);
    let moved = false;
    for (const f of FIELDS) if (J(x[f]) !== J(y[f])) { fieldMoves[f] += 1; moved = true; }
    if (!inTouched) {
      untouchedCommon += 1; if (moved) untouchedMoved += 1;
      // a goal redrawn although every power its old words name still stands, under the same name
      if (J(x.goal) !== J(y.goal)) {
        const named = [...fa.keys()].filter((f) => J(x.goal).includes(f));
        if (named.every((f) => fb.has(f))) goalRedrawnPowersStanding += 1;
      }
      if (J(x.personality) !== J(y.personality)) temperamentRedrawn += 1;
    }
  }
  out.npcFieldMovesOnKeptIds = fieldMoves;
  out.untouchedPeopleMoved = `${untouchedMoved}/${untouchedCommon}`;
  out.goalRedrawnPowersStanding = goalRedrawnPowersStanding; out.temperamentRedrawn = temperamentRedrawn;
  // people matched by name: is the same person still the same (role, personality, goal)?
  const nameA = byKey(a.npcs, 'name'); const nameB = byKey(b.npcs, 'name');
  let sameNameRedrawn = 0; let sameNameIdMoved = 0;
  for (const [nm, x] of nameA) {
    const y = nameB.get(nm); if (!y) continue;
    if (x.id !== y.id) sameNameIdMoved += 1;
    if (J(x.personality) !== J(y.personality) || J(x.goal) !== J(y.goal) || J(x.secret) !== J(y.secret)) sameNameRedrawn += 1;
  }
  out.sameNameIdMoved = sameNameIdMoved; out.sameNameRedrawn = sameNameRedrawn;
  // ties, by the pair of names (ids may move)
  const tie = (s) => { const nm = npcName(s); return new Set((s.relationships || []).map((r) => `${nm.get(r.from) ?? r.from}|${nm.get(r.to) ?? r.to}|${r.type}`)); };
  const ta = tie(a); const tb = tie(b);
  out.tiesBefore = ta.size; out.tiesKept = [...ta].filter((t) => tb.has(t)).length; out.tiesAfter = tb.size;
  out.tieTextRedrawn = (() => { const m = new Map((a.relationships || []).map((r) => [`${npcName(a).get(r.from)}|${npcName(a).get(r.to)}|${r.type}`, r.description])); let c = 0; const nmb = npcName(b); for (const r of b.relationships || []) { const k = `${nmb.get(r.from)}|${nmb.get(r.to)}|${r.type}`; if (m.has(k) && m.get(k) !== r.description) c += 1; } return c; })();
  // other parts named
  out.conflictsKept = (() => { const s = new Set((a.conflicts || []).map((c) => J([c.parties, c.issue]))); return `${(b.conflicts || []).filter((c) => s.has(J([c.parties, c.issue]))).length}/${s.size}`; })();
  out.historyEventsKept = (() => { const ev = (s) => (s.history?.historicalEvents || []).map((e) => e.name || e.title || J(e)); const s = new Set(ev(a)); return `${ev(b).filter((e) => s.has(e)).length}/${s.size}`; })();
  out.exportsA = a.economicState?.primaryExports; out.exportsB = b.economicState?.primaryExports;
  out.stressA = arr(a.stressors).map((s) => s.type); out.stressB = arr(b.stressors).map((s) => s.type);
  out.arrivalChanged = J(a.arrivalScene) !== J(b.arrivalScene);
  return out;
}

const results = [];
const roster = getStepMeta();
const tierCatalog = (await imp('src/data/institutionalCatalog.js')).institutionalCatalog;

for (const town of TOWNS) {
  const base = gen(town.config, town.seed);
  const tier = base.tier;
  const row = { town: town.label, seed: town.seed, tier, npcs: base.npcs.length, institutions: base.institutions.length, changes: {} };
  const again = gen(town.config, town.seed);
  row.deterministic = J(again) === J(base);

  // ── the candidates ────────────────────────────────────────────────────────
  const present = new Set(base.institutions.map((i) => i.name));
  const catalog = tierCatalog[tier] || {};
  const absent = []; const removable = [];
  for (const [cat, insts] of Object.entries(catalog)) for (const [name, inst] of Object.entries(insts)) {
    if (!present.has(name) && !inst.required && !inst.exclusiveGroup) absent.push([cat, name]);
    if (present.has(name) && !inst.required) removable.push([cat, name]);
  }
  // the institution whose people are most numerous among the removable, so a removal touches people
  const peopleOf = (name) => base.npcs.filter((n) => instOf(n) === name).length;
  removable.sort((x, y) => peopleOf(y[1]) - peopleOf(x[1]) || (x[1] < y[1] ? -1 : 1));
  const addInst = absent[Math.floor(absent.length / 2)];
  const remInst = removable[0];

  const A = (label, cfg, touched, check) => {
    try {
      const after = gen({ ...town.config, ...cfg }, town.seed);
      const c = compare(base, after, touched);
      row.changes[`A ${label}`] = { path: 'A', applied: check(after), ...c };
    } catch (e) { row.changes[`A ${label}`] = { path: 'A', error: String(e.message).slice(0, 200) }; }
  };
  if (addInst) A('add institution', { _institutionToggles: { [`${tier}::${addInst[0]}::${addInst[1]}`]: { allow: true, require: true } } },
    { institutions: [addInst[1]] }, (s) => s.institutions.some((i) => i.name === addInst[1]));
  if (remInst) A('remove institution', { _institutionToggles: { [`${tier}::${remInst[0]}::${remInst[1]}`]: { allow: false, require: false, forceExclude: true } } },
    { institutions: [remInst[1]] }, (s) => !s.institutions.some((i) => i.name === remInst[1]));
  row.addInst = addInst?.[1]; row.remInst = remInst?.[1]; row.remInstPeople = remInst ? peopleOf(remInst[1]) : 0;

  // trade goods: the tier's goods table
  const exportsNow = base.economicState?.primaryExports || [];
  const goodsMod = (await imp('src/data/goods/chains.js'));
  const goodsTable = goodsMod.GOODS_MODIFIERS_BY_TIER?.[tier] || null;
  const goodNames = goodsTable ? Object.keys(goodsTable) : [];
  const has = (list, g) => list.some((x) => String(x).toLowerCase().includes(g.toLowerCase()));
  const addGood = goodNames.find((g) => !has(exportsNow, g) && g !== 'Enslaved persons');
  const remGood = goodNames.find((g) => has(exportsNow, g));
  row.addGood = addGood; row.remGood = remGood;
  if (addGood) A('add trade good', { _goodsToggles: { [`${tier}_good_${addGood}`]: { force: true } } }, {}, (s) => has(s.economicState?.primaryExports || [], addGood));
  if (remGood) A('remove trade good', { _goodsToggles: { [`${tier}_good_${remGood}`]: false } }, {}, (s) => !has(s.economicState?.primaryExports || [], remGood));

  // crises
  const stressNow = arr(base.stressors).map((s) => s.type);
  const addStress = Object.keys(STRESS_TYPE_MAP).find((k) => !stressNow.includes(k) && !['slave_revolt'].includes(k));
  row.stressNow = stressNow; row.addStress = addStress;
  A('add crisis', { selectedStressesRandom: false, selectedStresses: [...stressNow, addStress] }, {}, (s) => arr(s.stressors).some((x) => x.type === addStress));
  if (stressNow.length > 0) A('remove crisis', { selectedStressesRandom: false, selectedStresses: stressNow.slice(1) }, {}, (s) => !arr(s.stressors).some((x) => x.type === stressNow[0]));
  // the control: the same crises named explicitly, nothing else changed
  A('control: crises named as they are', { selectedStressesRandom: false, selectedStresses: stressNow }, {}, () => true);

  // ── PATH B: pinned re-derivation ──────────────────────────────────────────
  const B = (label, run, touched, check) => {
    try {
      const { record, unapplied } = run();
      if (!record) { row.changes[`B ${label}`] = { path: 'B', error: `no record; unapplied ${J(unapplied)}` }; return; }
      const c = compare(base, record, touched);
      row.changes[`B ${label}`] = { path: 'B', applied: check(record), unapplied: (unapplied || []).map((u) => u.reason), ...c };
    } catch (e) { row.changes[`B ${label}`] = { path: 'B', error: String(e.message).slice(0, 200) }; }
  };
  // add person: the layer's own add-npc mint
  const npcId = mintDmId(town.seed, 'minted', 0);
  const someInst = base.institutions.find((i) => peopleOf(i.name) > 0)?.name;
  const mintNpc = applyEdit(undefined, { type: 'add-npc', target: { kind: 'npc', id: npcId }, payload: { name: 'Amend Newcomer', role: 'a ferryman', status: 'active' } }, DECL);
  B('add person', () => (mintNpc.ok ? rederive(base, base._config || base.config, mintNpc.layer, ENGINE, DECL) : { record: null, unapplied: [mintNpc.reason] }),
    { npcs: [npcId] }, (s) => s.npcs.some((n) => n.name === 'Amend Newcomer'));
  // add institution: the layer's own add-institution mint
  const instId = mintDmId(town.seed, 'minted', 1);
  if (addInst) {
    const mintInst = applyEdit(undefined, { type: 'add-institution', target: { kind: 'institution', id: instId }, payload: { name: addInst[1], category: addInst[0], state: 'active' } }, DECL);
    B('add institution', () => (mintInst.ok ? rederive(base, base._config || base.config, mintInst.layer, ENGINE, DECL) : { record: null, unapplied: [mintInst.reason] }),
      { institutions: [addInst[1]] }, (s) => s.institutions.some((i) => i.name === addInst[1]));
  }
  // removals: the same closure as an add, the item taken out of the held collection
  const pinnedWithout = (collection, drop) => () => {
    const probe = applyEdit(undefined, collection === 'npcs'
      ? { type: 'add-npc', target: { kind: 'npc', id: npcId }, payload: { name: 'probe' } }
      : { type: 'add-institution', target: { kind: 'institution', id: instId }, payload: { name: 'probe' } }, DECL);
    const { pins, unapplied } = pinsFrom(base, probe.layer, DECL, ENGINE);
    if (!pins[collection]) return { record: null, unapplied };
    pins[collection] = pins[collection].filter((x) => !drop(x) && x.name !== 'probe');
    return { record: ENGINE.run(base._config || base.config, null, { seed: base._seed, pins }), unapplied };
  };
  const remNpc = base.npcs.find((n) => instOf(n) === someInst);
  row.remNpc = remNpc?.name;
  if (remNpc) B('remove person', pinnedWithout('npcs', (n) => n.id === remNpc.id), { npcs: [remNpc.id] }, (s) => !s.npcs.some((n) => n.id === remNpc.id));
  if (remInst) B('remove institution', pinnedWithout('institutions', (i) => i.name === remInst[1]), { institutions: [remInst[1]] }, (s) => !s.institutions.some((i) => i.name === remInst[1]));
  // the control: everything held as it is
  B('control: pins as they are', pinnedWithout('npcs', () => false), {}, () => true);

  results.push(row);
  process.stderr.write(`${town.label} done\n`);
}

const outPath = process.argv[2] || 'm2-results.json';
writeFileSync(outPath, J({ roster: roster.map((s) => ({ name: s.name, provides: s.provides, choosers: s.choosers, transient: s.transient })), results }, null, 1));
console.log(`wrote ${outPath}`);
