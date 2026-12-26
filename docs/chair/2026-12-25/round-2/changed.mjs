// node --experimental-import-meta-resolve docs/chair/2026-12-25/round-2/changed.mjs <out folder outside the tree> [key]
// Sixteen settlements forged as the forge button sends them, each then changed as its maker would change it, through the one door.
// Writes <out>/before/<key>.json and <out>/after/<key>.json; print either with FORGE-AND-PRINT.md (give it the settlement's own id).
import { mkdirSync, writeFileSync } from 'node:fs';
const OUT = process.argv[2]; const ONLY = process.argv[3];
if (!OUT) throw new Error('name a folder outside the tree');
for (const d of ['before', 'after']) mkdirSync(`${OUT}/${d}`, { recursive: true });
const { birthConfig, loadGenerationLawPayloads } = await import('../../../../src/domain/density/densityCreateBoundary.js'); await loadGenerationLawPayloads();
const { generateSettlementPipeline } = await import('../../../../src/generators/generateSettlementPipeline.js');
const { applyTownChange } = await import('../../../../src/domain/townEdit/door.js');
const { rulerChoicesOf } = await import('../../../../src/domain/townEdit/rulerChoose.js');
const { governmentChoicesOf } = await import('../../../../src/domain/townEdit/governmentChoose.js');
const { institutionChoices } = await import('../../../../src/domain/townEdit/institutionChoices.js');
const { seatCandidatesOf } = await import('../../../../src/domain/dossier/seatHolder.js').catch(() => ({}));

const BUTTON = { settType: 'town', tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0, priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [] };
const at = (settType, culture, terrainOverride, tradeRouteAccess, stress) => ({ ...BUTTON, settType, culture, terrainOverride, tradeRouteAccess, ...(stress ? { selectedStresses: [stress], selectedStressesRandom: false } : {}) });
const labels = (rows) => (rows || []).map((l) => (typeof l === 'string' ? l : l.label || l.name));
const house = (re) => (s) => (s.institutions || []).map((i) => i.name).find((n) => re.test(n));
const ground = (n) => (s) => (s.config?.nearbyResources || [])[n];
const rulerOf = (s) => { const c = seatCandidatesOf?.(s); const first = Array.isArray(c) ? c[0] : null; return first?.id ?? first?.npc?.id ?? s.npcs?.[0]?.id; };
const other = (rows) => rows.filter((r) => !r.on).at(-1)?.id;
const take = (re) => (s) => ({ kind: 'remove-institution', name: house(re)(s) });
const crisis = (type) => () => ({ kind: 'add-crisis', type }); const over = (type) => () => ({ kind: 'remove-crisis', type });
const offered = (s, category) => institutionChoices(s).groups.find((g) => g.category === category).rows.find((r) => r.fit.fits).name;
const place = (what) => () => ({ kind: 'change-place', ...what }); const spent = (n) => (s) => ({ kind: 'change-resource', key: ground(n)(s), state: 'depleted' });

/** key, the birth, the changes in their order */
const LIST = [
  ['grain-and-mill-gone', at('town', 'germanic', 'riverside', 'river'), (s) => { const l = labels(s.economicState?.primaryImports); return { kind: 'remove-import', label: l.find((n) => /grain|flour|food/i.test(n)) || l[0] }; }, take(/mill/i)],
  ['desert-to-river', at('city', 'arabic', 'desert', 'crossroads'), place({ terrain: 'riverside', route: 'river', resources: 'land' })],
  ['village-to-town', at('village', 'celtic', 'forest', 'road'), place({ size: 'town', population: 2200 })],
  ['famine-in-a-hamlet', at('hamlet', 'norse', 'coastal', 'port'), (s) => ({ kind: 'add-institution', name: offered(s, 'Economy') }), crisis('famine')],
  ['siege-laid', at('town', 'slavic', 'plains', 'road'), crisis('under_siege')],
  ['siege-lifted', at('city', 'latin', 'hills', 'road', 'under_siege'), over('under_siege')],
  ['church-gone', at('town', 'latin', 'plains', 'crossroads'), take(/church|temple|shrine|worship|chapel|cathedral/i)],
  ['other-ruler', at('town', 'east_asian', 'riverside', 'river'), (s) => ({ kind: 'choose-ruler', power: other(rulerChoicesOf(s)) })],
  ['other-government', at('village', 'greek', 'coastal', 'port'), (s) => ({ kind: 'choose-government', name: other(governmentChoicesOf(s)) })],
  ['ruler-gone', at('town', 'south_asian', 'plains', 'road'), (s) => ({ kind: 'remove-person', id: rulerOf(s) })],
  ['watch-gone', at('city', 'germanic', 'plains', 'crossroads'), take(/watch/i), take(/garrison|barracks|militia/i)],
  ['road-cut', at('town', 'steppe', 'plains', 'crossroads'), place({ route: 'isolated' })],
  ['beasts', at('town', 'norse', 'mountain', 'mountain_pass'), (s) => ({ kind: 'change-place', threat: s.config?.monsterThreat === 'plagued' ? 'frontier' : 'plagued' }), crisis('monster_pressure')],
  ['worked-out', at('village', 'slavic', 'hills', 'road'), spent(0), spent(1)],
  ['occupier-gone', at('town', 'mesoamerican', 'hills', 'road', 'occupied'), over('occupied')],
  ['city-to-village', at('city', 'celtic', 'riverside', 'river'), place({ size: 'village', population: 380 })],
];
for (const [key, config, ...changes] of LIST) {
  if (ONLY && ONLY !== key) continue;
  const born = generateSettlementPipeline(birthConfig(config), null, { seed: `round-2-${key}`, customContent: {} });
  let row = { id: 'save-1', settlement: born }; const told = [];
  for (const f of changes) {
    const change = f(row.settlement); const r = applyTownChange(row, change);
    if (r.ok) row = r.town; told.push(`${change.kind} ${change.name || change.type || change.label || change.power || change.key || ''} ${r.ok ? `(${r.delta.length} lines)` : `refused: ${r.code}`}`);
  }
  writeFileSync(`${OUT}/before/${key}.json`, JSON.stringify(born)); writeFileSync(`${OUT}/after/${key}.json`, JSON.stringify(row.settlement));
  console.log(key, '|', told.join('; '));
}
