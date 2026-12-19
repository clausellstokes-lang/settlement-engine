// TOWN WEIGHT 1, (W0): what the simulator does TODAY to a town's power shares and income lines.
// Run from the repository root: node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w0-measure.mjs <out.json>
// It changes no file of the product. It calls the engine's own entry (generateSettlementPipeline) with fixed seeds,
// once with a change in the town's settings and once without, and compares the powers, the incomes, the prosperity
// and the trade dependencies. Changes: an institution forced 1, 2 and 3 sizes above the town (by the forge's own
// toggle, `_institutionToggles[...] = {require:true}`); one forced below the town (its catalogue stops under the
// town's size); a siege (`selectedStresses`); the road closed or poor (`tradeRouteAccess: 'isolated'`); an
// institution marked as needing a traded good, with and without that good among the town's resources.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const imp = (p) => import(resolve(ROOT, p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { institutionalCatalog, INSTITUTION_TIERS } = await imp('src/data/institutionalCatalog.js');
const { TRADE_DEPENDENCY_NEEDS } = await imp('src/data/economicData.js');

const TIERS = INSTITUTION_TIERS;
const gen = (config, seed) => generateSettlementPipeline(config, null, { seed, customContent: {} });

// name -> { floor, ceil, shelf } from the catalogue as the forge reads it (assembleInstitutions :: fullCatalogAllTiers).
const SPAN = new Map();
for (const [ti, t] of TIERS.entries()) {
  for (const [shelf, rows] of Object.entries(institutionalCatalog[t] || {})) {
    for (const name of Object.keys(rows)) {
      const s = SPAN.get(name);
      if (!s) SPAN.set(name, { floor: ti, ceil: ti, shelf });
      else { s.ceil = Math.max(s.ceil, ti); }
    }
  }
}
const namesAt = (pred) => [...SPAN.entries()].filter(([, s]) => pred(s)).map(([n, s]) => ({ name: n, ...s }))
  .sort((a, b) => (a.name < b.name ? -1 : 1));
// a deterministic spread of up to k names
const spread = (list, k) => (list.length <= k ? list : Array.from({ length: k }, (_, i) => list[Math.floor((i * list.length) / k)]));

const TOWNS = [
  ['hamlet', 'forest', 'road'], ['village', 'hills', 'road'], ['village', 'plains', 'river'],
  ['town', 'plains', 'road'], ['city', 'coastal', 'port'], ['metropolis', 'riverside', 'road'],
].map(([settType, terrainOverride, tradeRouteAccess], i) => ({
  label: `${settType}/${terrainOverride}/${tradeRouteAccess}`, tier: settType,
  seed: `town-weight-w0-${i}`,
  config: { settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'frontier' },
}));

const powersOf = (s) => Object.fromEntries((s.powerStructure?.factions || []).map((f) => [f.faction, f.power]));
const incomeOf = (s) => Object.fromEntries((s.economicState?.incomeSources || []).map((e) => [e.source, e.percentage]));
const depsOf = (s) => (s.economicState?.tradeDependencies || []).map((d) => `${d.institution}:${d.severity}`);
const snap = (s) => ({
  powers: powersOf(s), income: incomeOf(s), prosperity: s.economicState?.prosperity ?? null,
  governing: (s.powerStructure?.factions || []).find((f) => f.isGoverning)?.faction ?? null,
  institutions: (s.institutions || []).length, npcs: (s.npcs || []).length, deps: depsOf(s),
  stresses: (Array.isArray(s.stress) ? s.stress : s.stress ? [s.stress] : []).map((x) => x.type || x.name || x),
});
const diff = (a, b) => {
  const keys = (x, y) => [...new Set([...Object.keys(x), ...Object.keys(y)])];
  const moved = (x, y) => keys(x, y).filter((k) => x[k] !== y[k]).map((k) => [k, x[k] ?? null, y[k] ?? null]);
  const pm = moved(a.powers, b.powers); const im = moved(a.income, b.income);
  const maxAbs = (m) => m.reduce((mx, [, x, y]) => Math.max(mx, Math.abs((y ?? 0) - (x ?? 0))), 0);
  return {
    powersMoved: pm, incomeMoved: im, powerMaxShift: maxAbs(pm), incomeMaxShift: maxAbs(im),
    powersAdded: keys(a.powers, b.powers).filter((k) => !(k in a.powers)),
    incomeAdded: keys(a.income, b.income).filter((k) => !(k in a.income)),
    prosperity: a.prosperity === b.prosperity ? null : [a.prosperity, b.prosperity],
    governing: a.governing === b.governing ? null : [a.governing, b.governing],
    institutions: b.institutions - a.institutions, npcs: b.npcs - a.npcs,
    depsAdded: b.deps.filter((d) => !a.deps.includes(d)), depsGone: a.deps.filter((d) => !b.deps.includes(d)),
  };
};
const force = (config, name) => ({
  ...config,
  _institutionToggles: { ...(config._institutionToggles || {}), [`${TIERS[SPAN.get(name).floor]}::${SPAN.get(name).shelf}::${name}`]: { require: true } },
});

const out = { runAt: new Date().toISOString(), towns: [] };
for (const town of TOWNS) {
  const ti = TIERS.indexOf(town.tier);
  const base = gen(town.config, town.seed);
  const again = gen(town.config, town.seed);
  const b = snap(base);
  const row = { label: town.label, seed: town.seed, base: b, deterministic: JSON.stringify(b) === JSON.stringify(snap(again)), changes: [] };
  const run = (kind, detail, config) => {
    const s = gen(config, town.seed);
    const a = snap(s);
    const present = detail?.name ? (s.institutions || []).some((i) => i.name === detail.name) : null;
    row.changes.push({ kind, ...detail, placed: present, after: a, diff: diff(b, a) });
  };
  for (const k of [1, 2, 3]) {
    if (ti + k >= TIERS.length) continue;
    for (const c of spread(namesAt((s) => s.floor === ti + k), 8)) run(`above+${k}`, { name: c.name, shelf: c.shelf }, force(town.config, c.name));
  }
  if (ti >= 3) for (const c of spread(namesAt((s) => s.ceil < ti && s.ceil >= 0), 6)) run('below', { name: c.name, shelf: c.shelf, ceil: TIERS[c.ceil] }, force(town.config, c.name));
  run('siege', {}, { ...town.config, selectedStressesRandom: false, selectedStresses: ['under_siege'] });
  run('no crisis', {}, { ...town.config, selectedStressesRandom: false, selectedStresses: [] });
  run('isolated', {}, { ...town.config, tradeRouteAccess: 'isolated' });
  out.towns.push(row);
}

// A traded good the town does not supply: an institution of the town's own size that the simulator marks as needing a
// traded good, forced into a village, with its good's resources set present and set absent.
const village = TOWNS[1];
const marked = Object.keys(TRADE_DEPENDENCY_NEEDS).filter((n) => SPAN.has(n) && SPAN.get(n).floor <= 2 && SPAN.get(n).ceil >= 2);
out.goods = [];
for (const name of spread(marked, 8)) {
  const need = TRADE_DEPENDENCY_NEEDS[name];
  const cfg = (res, route) => force({ ...village.config, tradeRouteAccess: route, nearbyResourcesRandom: false, nearbyResources: res }, name);
  const supplied = snap(gen(cfg(need.resources.slice(0, 1), 'road'), village.seed));
  const unsupplied = snap(gen(cfg([], 'road'), village.seed));
  const unsuppliedPoor = snap(gen(cfg([], 'isolated'), village.seed));
  const unsuppliedSiege = snap(gen({ ...cfg([], 'road'), selectedStressesRandom: false, selectedStresses: ['under_siege'] }, village.seed));
  out.goods.push({ name, need: need.label, supplied, unsupplied, unsuppliedPoor, unsuppliedSiege,
    suppliedVsUnsupplied: diff(supplied, unsupplied), unsuppliedVsPoor: diff(unsupplied, unsuppliedPoor) });
}
out.markedCount = Object.keys(TRADE_DEPENDENCY_NEEDS).length;
out.catalogueNames = SPAN.size;
writeFileSync(process.argv[2] || 'w0.json', JSON.stringify(out, null, 1));
console.log('written', process.argv[2] || 'w0.json');
